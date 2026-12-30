import { readAllRehearsals, rehearsalTypes, saveRehearsal, type Rehearsal } from './rehearsals';

const FORMAT = 'mihrap-prova-yedegi';
// Base64 text of the audio has to fit in memory on a phone.
const MAX_BYTES = 200 * 1024 * 1024;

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
  return { count: items.length, blob: new Blob([JSON.stringify({ format: FORMAT, items })], { type: 'application/json' }) };
}

/** Adds the recordings this device does not have; existing ones stay as they are. */
export async function importRehearsals(file: File) {
  if (file.size > MAX_BYTES) throw new Error('Dosya çok büyük.');
  const payload = JSON.parse(await file.text());
  if (payload?.format !== FORMAT || !Array.isArray(payload.items)) throw new Error('Bu bir prova yedeği değil.');
  const existing = new Set((await readAllRehearsals()).map((item) => item.id));
  let added = 0;
  for (const item of payload.items) {
    if (!item || typeof item.id !== 'string' || existing.has(item.id) || typeof item.title !== 'string' ||
        !rehearsalTypes.includes(item.type) || typeof item.audio !== 'string' || !item.audio.startsWith('data:audio/') ||
        !Number.isFinite(item.recordedAt) || !Number.isFinite(item.duration)) continue;
    const audio = await (await fetch(item.audio)).blob();
    const notes = Array.isArray(item.notes) ? item.notes.filter((note: { id?: unknown; time?: unknown; text?: unknown }) =>
      typeof note?.id === 'string' && Number.isFinite(note.time) && typeof note.text === 'string') : [];
    await saveRehearsal({ id: item.id, title: item.title, type: item.type, recordedAt: item.recordedAt, duration: item.duration, audio, notes } as Rehearsal);
    existing.add(item.id);
    added += 1;
  }
  return added;
}
