import { readAllRehearsals, rehearsalTypes, saveRehearsal, type Rehearsal } from './rehearsals';

const FORMAT = 'mihrap-prova-yedegi';
// Base64 expands audio by roughly one third; leave room for JSON and data-URL overhead.
const MAX_BYTES = 200 * 1024 * 1024;
const MAX_RECORDINGS = 500;
const MAX_NOTES_PER_RECORDING = 500;
const MAX_NOTE_LENGTH = 2000;

function toDataUrl(blob: Blob) {
  return new Promise<string>((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result));
    reader.onerror = () => reject(reader.error);
    reader.readAsDataURL(blob);
  });
}

/** All recordings with their timed notes, as one file. */
export async function exportRehearsals() {
  const recordings = await readAllRehearsals();
  if (recordings.reduce((size, item) => size + item.audio.size, 0) > MAX_BYTES * 0.7) {
    throw new Error('Ses kayıtları tek dosya için çok büyük. Eski provaların bir kısmını silip yeniden deneyin.');
  }
  const items = await Promise.all(recordings.map(async (item) => ({ ...item, audio: await toDataUrl(item.audio) })));
  const blob = new Blob([JSON.stringify({ format: FORMAT, items })], { type: 'application/json' });
  if (blob.size > MAX_BYTES) throw new Error('Yedek dosyası 200 MB sınırını aşıyor. Eski provaların bir kısmını silip yeniden deneyin.');
  return { count: items.length, blob };
}

/** Adds the recordings this device does not have; existing ones stay as they are. */
export async function importRehearsals(file: File) {
  if (file.size > MAX_BYTES) throw new Error('Dosya çok büyük.');
  const payload = JSON.parse(await file.text());
  if (payload?.format !== FORMAT || !Array.isArray(payload.items)) throw new Error('Bu bir prova yedeği değil.');
  if (payload.items.length > MAX_RECORDINGS) throw new Error('Yedekte izin verilen kayıt sayısı aşılıyor.');

  const existing = new Set((await readAllRehearsals()).map((item) => item.id));
  let added = 0;
  for (const item of payload.items) {
    if (!item || typeof item.id !== 'string' || item.id.length > 160 || existing.has(item.id) ||
        typeof item.title !== 'string' || !item.title.trim() || item.title.length > 120 ||
        !rehearsalTypes.includes(item.type) || typeof item.audio !== 'string' ||
        !/^data:audio\/[a-z0-9.+-]+;base64,/i.test(item.audio) ||
        !Number.isFinite(item.recordedAt) || item.recordedAt < 0 ||
        !Number.isFinite(item.duration) || item.duration < 0) continue;

    const audio = await (await fetch(item.audio)).blob();
    if (!audio.size || audio.size > MAX_BYTES || !audio.type.startsWith('audio/')) continue;

    const notes = Array.isArray(item.notes)
      ? item.notes.slice(0, MAX_NOTES_PER_RECORDING).filter((note: { id?: unknown; time?: unknown; text?: unknown }) =>
          typeof note?.id === 'string' && note.id.length <= 160 &&
          typeof note.text === 'string' && note.text.length <= MAX_NOTE_LENGTH &&
          Number.isFinite(note.time) && Number(note.time) >= 0 && Number(note.time) <= item.duration)
          .map((note: { id: string; time: number; text: string }) => ({
            id: note.id,
            time: note.time,
            text: note.text,
          }))
      : [];

    await saveRehearsal({
      id: item.id,
      title: item.title.trim(),
      type: item.type,
      recordedAt: item.recordedAt,
      duration: item.duration,
      audio,
      notes,
    } as Rehearsal);
    existing.add(item.id);
    added += 1;
  }
  return added;
}
