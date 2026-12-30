import { rehearsalGuard } from '../rehearsalGuard';
import { useEffect, useRef, useState } from 'react';
import { Headphones, Mic, NotebookPen, Save, Square, Trash2 } from 'lucide-react';
import {
  deleteRehearsal, listRehearsals, readRehearsal, rehearsalSummary, rehearsalTypes,
  saveRehearsal, updateRehearsalNotes,
} from '../storage/rehearsals';
import type { Rehearsal, RehearsalNote, RehearsalSummary, RehearsalType } from '../storage/rehearsals';
import { useRehearsalRecorder } from './useRehearsalRecorder';

const cardClass = 'min-w-0 rounded-2xl border border-[#E5DEC9] bg-white p-4 sm:p-6';
const fieldClass = 'w-full rounded-lg border border-[#D4CBB4] bg-[#FAF7F0] px-3 py-2.5 text-base text-[#1F1C18] focus-visible:outline-2 focus-visible:outline-[#064E3B]';
const buttonClass = 'inline-flex min-h-11 items-center justify-center gap-2 rounded-lg px-3.5 py-2 text-sm font-semibold transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#064E3B] disabled:opacity-55';
const primaryClass = buttonClass + ' bg-[#064E3B] text-white hover:bg-[#053D2E]';
const secondaryClass = buttonClass + ' border border-[#D4CBB4] bg-[#FAF7F0] text-[#1F1C18] hover:bg-[#EFE9DA]';
const dangerClass = buttonClass + ' border border-[#E5C5C5] text-[#7A1830] hover:bg-[#FDF6F6]';
const dateFormat = new Intl.DateTimeFormat('tr-TR', { dateStyle: 'medium', timeStyle: 'short' });

function formatTime(seconds: number) {
  const total = Math.floor(seconds);
  return [Math.floor(total / 60), total % 60].map((part) => String(part).padStart(2, '0')).join(':');
}

interface Selection {
  recording: Rehearsal;
  saved: boolean;
}

export function RehearsalDesk({ initialType, onBack, backLabel }: {
  initialType: RehearsalType;
  onBack: () => void;
  backLabel: string;
}) {
  const [title, setTitle] = useState('');
  const [type, setType] = useState(initialType);
  const [history, setHistory] = useState<RehearsalSummary[]>([]);
  const [historyStatus, setHistoryStatus] = useState<'loading' | 'ready' | 'failed'>('loading');
  const [selection, setSelection] = useState<Selection | null>(null);
  const [audioUrl, setAudioUrl] = useState<string>();
  const [audioReady, setAudioReady] = useState(false);
  const [editor, setEditor] = useState<RehearsalNote | null>(null);
  const [error, setError] = useState('');
  const [status, setStatus] = useState('');
  const [busy, setBusy] = useState(false);
  const audio = useRef<HTMLAudioElement>(null);
  const playerHeading = useRef<HTMLHeadingElement>(null);
  const confirmation = useRef<HTMLDialogElement>(null);

  const recorder = useRehearsalRecorder(
    (recording) => {
      showRecording({ recording, saved: false });
      // Stored at once, so leaving the screen cannot lose it.
      void saveRehearsal(recording).then(() => {
        setSelection((current) => current?.recording.id === recording.id ? { ...current, saved: true } : current);
        setHistory((previous) => [rehearsalSummary(recording), ...previous.filter((item) => item.id !== recording.id)]
          .sort((a, b) => b.recordedAt - a.recordedAt));
        setHistoryStatus('ready');
        setTitle('');
        setStatus('Prova bu tarayıcıya kaydedildi.');
      }).catch(() => setError('Prova kaydedilemedi. Depolama alanını kontrol edip yeniden deneyin.'));
    },
    setError,
  );

  useEffect(() => {
    let active = true;
    listRehearsals().then((recordings) => {
      if (active) {
        setHistory(recordings);
        setHistoryStatus('ready');
      }
    }).catch(() => {
      if (active) setHistoryStatus('failed');
    });
    return () => { active = false; };
  }, []);

  const blob = selection?.recording.audio;
  const recordingId = selection?.recording.id;
  useEffect(() => {
    if (!blob) {
      setAudioUrl(undefined);
      return;
    }
    const url = URL.createObjectURL(blob);
    setAudioUrl(url);
    return () => URL.revokeObjectURL(url);
  }, [blob]);

  useEffect(() => {
    if (recordingId) playerHeading.current?.focus();
  }, [recordingId]);

  function showRecording(next: Selection) {
    setEditor(null);
    setAudioReady(false);
    setSelection(next);
  }

  async function openRecording(id: string) {
    if (selection?.recording.id === id) {
      playerHeading.current?.focus();
      return;
    }
    setError('');
    setStatus('');
    setBusy(true);
    try {
      const recording = await readRehearsal(id);
      if (!recording) {
        setHistory((previous) => previous.filter((item) => item.id !== id));
        setError('Bu kayıt artık cihazda bulunamıyor.');
        return;
      }
      showRecording({ recording, saved: true });
    } catch {
      setError('Kayıt açılamadı. Yeniden deneyin.');
    } finally {
      setBusy(false);
    }
  }

  async function persistRecording() {
    if (!selection || selection.saved || busy) return;
    setBusy(true);
    setError('');
    try {
      await saveRehearsal(selection.recording);
      setSelection({ ...selection, saved: true });
      setHistory((previous) => [rehearsalSummary(selection.recording), ...previous]
        .sort((a, b) => b.recordedAt - a.recordedAt));
      setHistoryStatus('ready');
      setTitle('');
      setStatus('Prova bu tarayıcıya kaydedildi.');
    } catch {
      setError('Prova kaydedilemedi. Tarayıcınızın depolama alanını kontrol edip yeniden deneyin.');
    } finally {
      setBusy(false);
    }
  }

  async function removeRecording() {
    if (!selection || busy) return;
    confirmation.current?.close();
    setBusy(true);
    setError('');
    try {
      if (selection.saved) await deleteRehearsal(selection.recording.id);
      setHistory((previous) => previous.filter((item) => item.id !== selection.recording.id));
      setSelection(null);
      setEditor(null);
      setStatus('Kayıt ve bağlı notları silindi.');
    } catch {
      setError('Kayıt silinemedi. Yeniden deneyin.');
    } finally {
      setBusy(false);
    }
  }

  async function changeNote(id: string, note?: RehearsalNote) {
    if (!selection || busy) return;
    setBusy(true);
    setError('');
    try {
      let notes = selection.recording.notes.filter((item) => item.id !== id);
      if (selection.saved) {
        notes = await updateRehearsalNotes(selection.recording.id, id, note);
      } else if (note) {
        notes.push(note);
        notes.sort((a, b) => a.time - b.time);
      }
      setSelection({ ...selection, recording: { ...selection.recording, notes } });
      setEditor(null);
      setStatus(note ? 'Not kaydedildi.' : 'Not silindi.');
    } catch {
      setError(note ? 'Not kaydedilemedi. Yeniden deneyin.' : 'Not silinemedi. Yeniden deneyin.');
    } finally {
      setBusy(false);
    }
  }

  const recording = selection?.recording;
  const draft = Boolean(selection && !selection.saved);
  const micBusy = recorder.state !== 'idle';
  const newRecordingDisabled = micBusy || draft || busy || Boolean(editor);
  useEffect(() => {
    rehearsalGuard.busy = micBusy || draft;
    const warn = (event: BeforeUnloadEvent) => { if (rehearsalGuard.busy) event.preventDefault(); };
    window.addEventListener('beforeunload', warn);
    return () => { rehearsalGuard.busy = false; window.removeEventListener('beforeunload', warn); };
  }, [micBusy, draft]);

  return (
    <div className="space-y-5">
      <header className={cardClass}>
        <button type="button" onClick={onBack} className="mb-3 min-h-11 text-sm font-semibold text-[#064E3B] hover:underline">
          {backLabel}
        </button>
        <h1 className="text-4xl font-bold text-[#1F1C18]">Prova Masası</h1>
        <p className="mt-2 text-base leading-relaxed text-[#575047]">
          Hutbe, vaaz ve kıraat provalarınızı kaydedin, dinleyin ve seçtiğiniz anlara not alın.
          Kişisel provalar ve notlar yalnızca bu tarayıcıda saklanır.
        </p>
      </header>

      <div className="grid items-start gap-5 lg:grid-cols-[minmax(0,2fr)_minmax(0,1fr)]">
        <div className="min-w-0 space-y-5">
          <section className={cardClass} aria-labelledby="new-rehearsal-heading">
            <h2 id="new-rehearsal-heading" className="mb-4 text-2xl font-bold">Yeni prova</h2>
            <form className="space-y-4" onSubmit={(event) => {
              event.preventDefault();
              if (!title.trim() || newRecordingDisabled) return;
              setError('');
              setStatus('');
              setSelection(null);
              setEditor(null);
              void recorder.start(title.trim(), type);
            }}>
              <div className="grid gap-3 sm:grid-cols-[minmax(0,1fr)_10rem]">
                <label className="space-y-1.5 text-sm font-semibold">
                  <span className="block">Prova başlığı</span>
                  <input className={fieldClass} required maxLength={120} value={title}
                    disabled={newRecordingDisabled} onChange={(event) => setTitle(event.target.value)} />
                </label>
                <label className="space-y-1.5 text-sm font-semibold">
                  <span className="block">Prova türü</span>
                  <select className={fieldClass} value={type} disabled={newRecordingDisabled}
                    onChange={(event) => setType(event.target.value as RehearsalType)}>
                    {rehearsalTypes.map((item) => <option key={item}>{item}</option>)}
                  </select>
                </label>
              </div>
              <div className="flex flex-wrap items-center gap-3">
                {recorder.state === 'recording' ? (
                  <>
                    <button type="button" className={dangerClass} onClick={recorder.stop}>
                      <Square size={16} aria-hidden="true" /> Kaydı Durdur
                    </button>
                    <span role="timer" aria-label="Geçen süre" className="font-mono-num text-lg font-semibold text-[#7A1830]">
                      {formatTime(recorder.seconds)}
                    </span>
                  </>
                ) : (
                  <button type="submit" className={primaryClass} disabled={newRecordingDisabled || !title.trim()}>
                    <Mic size={16} aria-hidden="true" />
                    {recorder.state === 'requesting' ? 'Mikrofon izni bekleniyor…'
                      : recorder.state === 'stopping' ? 'Kayıt hazırlanıyor…' : 'Kaydı Başlat'}
                  </button>
                )}
                {draft && <span className="text-sm text-[#645C52]">Yeni bir prova için açık kaydı kaydedin veya silin.</span>}
              </div>
            </form>
            {!recording && error && <p role="alert" className="mt-4 rounded-lg border border-[#E5C5C5] bg-[#FDF6F6] p-3 text-sm text-[#7A1830]">{error}</p>}
            {!recording && status && <p role="status" className="mt-4 text-sm font-medium text-[#064E3B]">{status}</p>}
          </section>

          {recording && (
            <section className={cardClass} aria-labelledby="rehearsal-player-heading">
              <h2 id="rehearsal-player-heading" ref={playerHeading} tabIndex={-1}
                className="scroll-mt-20 break-words text-2xl font-bold">{recording.title}</h2>
              <p className="mt-1 text-sm text-[#645C52]">
                {recording.type} · {dateFormat.format(recording.recordedAt)} · {formatTime(recording.duration)}
              </p>
              {audioUrl && <audio key={audioUrl} ref={audio} src={audioUrl} controls preload="metadata"
                aria-label="Prova kaydı oynatıcısı" className="mt-4 w-full"
                onLoadedMetadata={() => setAudioReady(true)}
                onError={() => {
                  setAudioReady(false);
                  setError('Ses kaydı oynatılamadı. Bu kaydı destekleyen bir tarayıcıyla yeniden deneyin.');
                }} />}
              <div className="mt-3 flex flex-wrap gap-2">
                {draft && <button type="button" className={primaryClass} disabled={busy} onClick={persistRecording}>
                  <Save size={16} aria-hidden="true" /> Kaydı Kaydet
                </button>}
                <button type="button" className={secondaryClass} disabled={busy || !audioReady || Boolean(editor)} onClick={() => {
                  if (!audio.current) return;
                  setEditor({ id: crypto.randomUUID(), time: audio.current.currentTime, text: '' });
                }}>
                  <NotebookPen size={16} aria-hidden="true" /> Bu Ana Not Ekle
                </button>
                <button type="button" className={dangerClass} disabled={busy} onClick={() => confirmation.current?.showModal()}>
                  <Trash2 size={16} aria-hidden="true" /> Kaydı Sil
                </button>
              </div>
              {error && <p role="alert" className="mt-3 rounded-lg border border-[#E5C5C5] bg-[#FDF6F6] p-3 text-sm text-[#7A1830]">{error}</p>}
              {status && <p role="status" className="mt-3 text-sm font-medium text-[#064E3B]">{status}</p>}
              <div className="mt-5 space-y-3 border-t border-[#E5DEC9] pt-4">
                <h3 className="text-xl font-bold">Zamanlı notlar</h3>
                {editor && (
                  <form className="space-y-3 rounded-lg border border-[#D4CBB4] bg-[#FAF7F0] p-3" onSubmit={(event) => {
                    event.preventDefault();
                    if (editor.text.trim()) void changeNote(editor.id, { ...editor, text: editor.text.trim() });
                  }}>
                    <label className="block text-sm font-semibold">
                      <span className="mb-1 block">{formatTime(editor.time)} anına not</span>
                      <textarea autoFocus className={fieldClass + ' bg-white'} rows={2} maxLength={240}
                        placeholder="Burada daha uzun durakla" value={editor.text} disabled={busy}
                        onChange={(event) => setEditor({ ...editor, text: event.target.value })} required />
                    </label>
                    <div className="flex flex-wrap gap-2">
                      <button type="submit" className={primaryClass} disabled={busy || !editor.text.trim()}>Notu Kaydet</button>
                      <button type="button" className={secondaryClass} disabled={busy} onClick={() => setEditor(null)}>Vazgeç</button>
                    </div>
                  </form>
                )}
                {!recording.notes.length && !editor && <p className="text-sm text-[#645C52]">Henüz not eklenmedi.</p>}
                <ul className="space-y-2">
                  {recording.notes.map((note) => (
                    <li key={note.id} className="flex flex-wrap items-center gap-x-2 rounded-lg border border-[#E5DEC9] px-2">
                      <button type="button" disabled={!audioReady}
                        className="min-h-11 min-w-0 flex-1 basis-40 break-words px-1 py-2 text-left text-sm font-medium text-[#064E3B] hover:underline disabled:opacity-55"
                        onClick={() => { if (audio.current) audio.current.currentTime = note.time; }}>
                        <span className="font-mono-num font-semibold">{formatTime(note.time)}</span> · {note.text}
                      </button>
                      <div className="ml-auto flex gap-1">
                        <button type="button" className="min-h-11 px-2 text-sm font-semibold text-[#064E3B] hover:underline disabled:opacity-55"
                          aria-label={'Notu düzenle: ' + note.text} disabled={busy || Boolean(editor)} onClick={() => setEditor(note)}>Düzenle</button>
                        <button type="button" className="min-h-11 px-2 text-sm font-semibold text-[#7A1830] hover:underline disabled:opacity-55"
                          aria-label={'Notu sil: ' + note.text} disabled={busy || Boolean(editor)} onClick={() => changeNote(note.id)}>Sil</button>
                      </div>
                    </li>
                  ))}
                </ul>
              </div>
            </section>
          )}
        </div>

        <section className={cardClass} aria-labelledby="previous-rehearsals-heading">
          <h2 id="previous-rehearsals-heading" className="mb-3 text-2xl font-bold">Önceki provalar</h2>
          {historyStatus === 'loading' && <p className="text-sm text-[#645C52]">Provalar yükleniyor…</p>}
          {historyStatus === 'failed' && <p role="alert" className="text-sm text-[#7A1830]">Bu tarayıcıdaki provalar açılamadı.</p>}
          {historyStatus === 'ready' && !history.length && <p className="text-sm text-[#645C52]">Henüz kaydedilmiş prova yok.</p>}
          <ul className="space-y-2">
            {history.map((item) => (
              <li key={item.id}>
                <button type="button" disabled={micBusy || draft || busy || Boolean(editor)}
                  aria-current={recording?.id === item.id ? 'true' : undefined}
                  className="flex w-full items-start gap-2 rounded-lg border border-[#E5DEC9] bg-[#FAF7F0] p-3 text-left hover:border-[#064E3B] aria-current:border-[#064E3B] disabled:opacity-55"
                  onClick={() => openRecording(item.id)}>
                  <Headphones size={16} className="mt-0.5 shrink-0 text-[#064E3B]" aria-hidden="true" />
                  <span className="min-w-0">
                    <span className="block break-words text-sm font-semibold">{item.title}</span>
                    <span className="mt-1 block text-sm text-[#645C52]">{item.type} · {dateFormat.format(item.recordedAt)}</span>
                  </span>
                </button>
              </li>
            ))}
          </ul>
        </section>
      </div>
      <dialog ref={confirmation} aria-labelledby="rehearsal-delete-heading"
        className="m-auto w-[calc(100%-2rem)] max-w-md rounded-2xl border border-[#E5DEC9] bg-white p-5 text-[#1F1C18] backdrop:bg-black/40">
        <h2 id="rehearsal-delete-heading" className="text-2xl font-bold">Kayıt silinsin mi?</h2>
        <p className="mt-2 break-words text-base text-[#575047]">“{recording?.title}” kaydı ve bu kayda ait notlar silinecek.</p>
        <div className="mt-4 flex flex-wrap justify-end gap-2">
          <button type="button" autoFocus className={secondaryClass} onClick={() => confirmation.current?.close()}>Vazgeç</button>
          <button type="button" className={dangerClass} onClick={removeRecording}>Kaydı Sil</button>
        </div>
      </dialog>
    </div>
  );
}
