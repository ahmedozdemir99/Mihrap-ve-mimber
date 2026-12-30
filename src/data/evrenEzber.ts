import { ezberStates, mergeShare, parseShare, type EzberShare } from '../ezberShare';

/** Each dua of Evrenim points at one lesson of the catalogue, so none is listed twice. */
export const EVREN_LESSONS: Record<string, string> = {
  'Dua: İstiğfar': 'gunluk-istigfar',
  'Dua: Seyyidü’l-İstiğfar': 'seyyidul-istigfar',
  'Dua: Rabbenâ Âtinâ (Dünya ve Ahiret Duası)': 'rabbena-atina',
  'Dua: Hz. Âdem’in (a.s.) Duası': 'adam',
  'Dua: İlim Duası': 'ilim',
  'Dua: Anne ve Baba İçin Dua': 'anne-baba',
  'Dua: Kalbin Dinde Sebatı': 'kalbin-sebati',
  'Dua: Af ve Afiyet Duası': 'seher-afiyet',
  'Dua: Hidayet ve Takva Duası': 'hidayet',
  'Dua: İbadette Yardım Duası': 'zikir-ve-ibadet',
  'Dua: Kişisel Dua': 'rahmet-ve-rizik',
  'Dua: Salât-ı Tüncînâ': 'tuncina',
  'Dua: Nimet, Afiyet ve Hüsn-i Hâtime Duası': 'nimet-hatime',
};

export const EVREN_ORIGIN = 'https://dijital-evren.pages.dev';
const STORAGE_KEY = 'mihrapEzberV1';

export function evrenName(lessonId: string) {
  return Object.keys(EVREN_LESSONS).find((name) => EVREN_LESSONS[name] === lessonId);
}

export function readEzberShare(): EzberShare {
  try { return parseShare(JSON.parse(localStorage.getItem(STORAGE_KEY) || '{}')); } catch { return {}; }
}

function write(data: EzberShare) {
  try { localStorage.setItem(STORAGE_KEY, JSON.stringify(data)); } catch { /* storage unavailable */ }
}

export function mergeEzberShare(incoming: unknown) {
  write(mergeShare(readEzberShare(), parseShare(incoming)));
}

export function clearEzberShare() {
  try { localStorage.removeItem(STORAGE_KEY); } catch { /* storage unavailable */ }
}

/** Stores one mark and tells Evrenim at once when it opened this tab. */
export function markEzber(name: string, status: string) {
  const next: EzberShare = { ...readEzberShare(), [name]: [status, Date.now()] };
  write(next);
  window.opener?.postMessage({ type: 'mihrap.ezber.v1', data: next }, EVREN_ORIGIN);
}

export const isLearned = (status?: string) => status === ezberStates[1] || status === ezberStates[2];

/** True when this visit was opened from Evrenim. */
export let openedFromEvren = false;
/** Lessons whose completion the newly arrived marks changed. */
export let arrived: Record<string, boolean> = {};

/** Takes the marks the address carries, then clears them from it. */
export function takeSharedEzber() {
  if (!location.hash.startsWith('#ezber=')) return;
  openedFromEvren = true;
  try {
    const before = readEzberShare();
    const merged = mergeShare(before, parseShare(JSON.parse(decodeURIComponent(location.hash.slice(7)))));
    arrived = Object.fromEntries(Object.entries(merged)
      .filter(([name, mark]) => EVREN_LESSONS[name] && mark !== before[name])
      .map(([name, mark]) => [EVREN_LESSONS[name], isLearned(mark[0])]));
    write(merged);
  } catch { /* a damaged link changes nothing */ }
  history.replaceState(history.state, '', location.pathname + location.search);
}

/** Adds or removes the given lessons from the completed list. */
export function applyLessons(completed: string[], changes: Record<string, boolean>) {
  const next = completed.filter((id) => changes[id] !== false);
  for (const [id, done] of Object.entries(changes)) if (done && !next.includes(id)) next.push(id);
  return next;
}
