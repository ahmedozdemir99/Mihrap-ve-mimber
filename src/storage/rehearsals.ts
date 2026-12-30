export const rehearsalTypes = ['Hutbe', 'Vaaz', 'Kıraat'] as const;
export type RehearsalType = (typeof rehearsalTypes)[number];

export interface RehearsalNote {
  id: string;
  time: number;
  text: string;
}

export interface Rehearsal {
  id: string;
  title: string;
  type: RehearsalType;
  recordedAt: number;
  duration: number;
  audio: Blob;
  notes: RehearsalNote[];
}

export type RehearsalSummary = Pick<Rehearsal, 'id' | 'title' | 'type' | 'recordedAt' | 'duration'>;

const STORE = 'recordings';

function openDatabase(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    const request = indexedDB.open('mihrap-personal-rehearsals', 1);
    request.onupgradeneeded = () => request.result.createObjectStore(STORE, { keyPath: 'id' });
    request.onerror = () => reject(request.error);
    request.onsuccess = () => resolve(request.result);
  });
}

async function withStore<T>(
  mode: IDBTransactionMode,
  run: (store: IDBObjectStore, done: (value: T) => void, fail: (error: unknown) => void) => void,
): Promise<T> {
  const db = await openDatabase();
  try {
    return await new Promise<T>((resolve, reject) => {
      const transaction = db.transaction(STORE, mode);
      let value: T;
      transaction.oncomplete = () => resolve(value);
      transaction.onabort = () => reject(transaction.error);
      run(transaction.objectStore(STORE), (result) => { value = result; }, reject);
    });
  } finally {
    db.close();
  }
}

export function rehearsalSummary({ id, title, type, recordedAt, duration }: Rehearsal): RehearsalSummary {
  return { id, title, type, recordedAt, duration };
}

export function listRehearsals() {
  return withStore<RehearsalSummary[]>('readonly', (store, done) => {
    const request = store.getAll();
    request.onsuccess = () => done(request.result.map(rehearsalSummary)
      .sort((a, b) => b.recordedAt - a.recordedAt));
  });
}

export function readRehearsal(id: string) {
  return withStore<Rehearsal | undefined>('readonly', (store, done) => {
    const request = store.get(id);
    request.onsuccess = () => done(request.result);
  });
}

export function saveRehearsal(recording: Rehearsal) {
  return withStore<void>('readwrite', (store) => { store.add(recording); });
}

export function readAllRehearsals() {
  return withStore<Rehearsal[]>('readonly', (store, done) => {
    const request = store.getAll();
    request.onsuccess = () => done(request.result);
  });
}

export function deleteRehearsal(id: string) {
  return withStore<void>('readwrite', (store) => { store.delete(id); });
}

export function updateRehearsalNotes(id: string, noteId: string, note?: RehearsalNote) {
  return withStore<RehearsalNote[]>('readwrite', (store, done, fail) => {
    const request = store.get(id);
    request.onsuccess = () => {
      const recording: Rehearsal | undefined = request.result;
      if (!recording) {
        fail(new Error('Kayıt bulunamadı.'));
        return;
      }
      const notes = recording.notes.filter((item) => item.id !== noteId);
      if (note) notes.push(note);
      notes.sort((a, b) => a.time - b.time);
      store.put({ ...recording, notes });
      done(notes);
    };
  });
}
