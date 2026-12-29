import { useEffect, useState } from 'react';
import { duas } from '../data/duaData';
import { encodeShare, ezberStates, mergeShare, parseShare, type EzberShare } from '../ezberShare';

const EVREN = 'https://dijital-evren.pages.dev';
const STORAGE_KEY = 'mihrapEzberV1';

function read(): EzberShare {
  try { return parseShare(JSON.parse(localStorage.getItem(STORAGE_KEY) || '{}')); } catch { return {}; }
}

/** Takes the marks the address carries (opened from Evren), then clears them from it. */
export function takeSharedEzber() {
  if (!location.hash.startsWith('#ezber=')) return;
  try {
    const incoming = parseShare(JSON.parse(decodeURIComponent(location.hash.slice(7))));
    localStorage.setItem(STORAGE_KEY, JSON.stringify(mergeShare(read(), incoming)));
  } catch { /* a damaged link or full storage changes nothing */ }
  history.replaceState(history.state, '', location.pathname + location.search);
}

export function EzberView() {
  const [marks, setMarks] = useState(read);
  const [error, setError] = useState('');
  useEffect(() => {
    const refresh = () => { takeSharedEzber(); setMarks(read()); };
    window.addEventListener('hashchange', refresh);
    window.addEventListener('storage', refresh);
    return () => { window.removeEventListener('hashchange', refresh); window.removeEventListener('storage', refresh); };
  }, []);
  const mark = (name: string, status: string) => {
    const next = { ...read(), [name]: [status, Date.now()] as [string, number] };
    try { localStorage.setItem(STORAGE_KEY, JSON.stringify(next)); setError(''); }
    catch { setError('İşaret bu cihaza kaydedilemedi.'); }
    setMarks(next);
    // Evren hears of it at once when it opened this tab.
    window.opener?.postMessage({ type: 'mihrap.ezber.v1', data: next }, EVREN);
  };
  const count = (status: string) => Object.values(marks).filter((item) => item[0] === status).length;

  return (
    <section className="space-y-4">
      <header className="space-y-2">
        <h2 className="text-2xl font-bold">Dua Ezberlerim</h2>
        <p className="text-sm text-[#575047]">
          {duas.length} dua · {ezberStates.map((status) => `${count(status)} ${status.toLocaleLowerCase('tr')}`).join(' · ')}
        </p>
        <a
          href={EVREN + '/komuta' + encodeShare(marks)}
          className="inline-flex min-h-11 items-center rounded-lg border border-[#D4CBB4] bg-white px-4 text-sm font-semibold"
        >
          İşaretlerimi Evrenim’e aktar
        </a>
        {error && <p role="alert" className="text-sm text-[#7A1830]">{error}</p>}
      </header>
      {duas.map((dua, index) => {
        const name = ('Dua: ' + dua.title).slice(0, 90);
        const current = marks[name]?.[0];
        return (
          <details key={dua.title} name="ezber" className="rounded-xl border border-[#E5DEC9] bg-white p-4 open:border-[#064E3B]">
            <summary className="cursor-pointer font-semibold">
              {index + 1}. {dua.title}
              {current && <span className="ml-2 text-xs font-normal text-[#064E3B]">{current}</span>}
            </summary>
            <div className="mt-3 space-y-3 break-words">
              <p lang="ar" dir="rtl" className="font-arabic text-center text-3xl leading-[2.4]">{dua.arabic}</p>
              <p className="leading-7"><strong>Okunuşu:</strong> {dua.reading}</p>
              <p className="leading-7"><strong>Anlamı:</strong> {dua.meaning}</p>
              <p className="text-sm text-[#645C52]">{dua.source}</p>
              <div className="flex flex-wrap gap-2" role="group" aria-label={dua.title + ' ezber durumu'}>
                {ezberStates.map((status) => (
                  <button
                    key={status}
                    type="button"
                    aria-pressed={current === status}
                    onClick={() => mark(name, status)}
                    className={`min-h-11 rounded-lg border px-3 text-sm font-semibold ${current === status ? 'border-[#064E3B] bg-[#064E3B] text-white' : 'border-[#D4CBB4]'}`}
                  >
                    {status}
                  </button>
                ))}
              </div>
              {dua.audio?.map((track) => (
                <div key={track.src}>
                  <p className="mb-1 text-sm">{track.label}</p>
                  <audio className="block h-10 w-full" controls preload="none" src={track.src} aria-label={dua.title + ' – ' + track.label} />
                </div>
              ))}
            </div>
          </details>
        );
      })}
    </section>
  );
}
