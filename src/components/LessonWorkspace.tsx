import React, { useEffect, useMemo, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  Check,
  ChevronRight,
  ExternalLink,
  NotebookPen,
  Trash2,
} from 'lucide-react';
import type { LessonCard, MediaItem, ModuleData } from '../types/academy';
import { AudioPlayerBox } from './AudioPlayerBox';
import { VoiceRecorderPractice } from './VoiceRecorderPractice';
import { RikaPad } from './RikaPad';
import { KNOWLEDGE_TESTS, MODULE_TESTS } from '../data/knowledgeTests';

type StudyTab = 'anlatim' | 'arapca' | 'prova';
type LessonTab = 'ders' | 'dinle' | 'yaz' | 'sinav';
type ArabicSize = 'sm' | 'md' | 'lg';

interface LessonWorkspaceProps {
  moduleData: ModuleData;
  activeCardIndex: number;
  mobileView: 'list' | 'card';
  initialTab: StudyTab;
  onOpenRehearsal: () => void;
  completed: Record<string, boolean>;
  lessonNotes: Record<string, string>;
  onSelectCard: (index: number) => void;
  onBackToModules: () => void;
  onBackToList: () => void;
  onToggleComplete: (moduleIdx: number, cardIdx: number) => void;
  onUpdateNote: (cardId: string, text: string) => void;
  onOpenTest: (testId: string) => void;
  onJumpToModule: (moduleIdx: number, cardIdx?: number) => void;
}

const ARABIC_SIZE_CLASS: Record<ArabicSize, string> = {
  sm: 'text-2xl sm:text-3xl leading-[2.1]',
  md: 'text-3xl sm:text-4xl leading-[2.2]',
  lg: 'text-4xl sm:text-[44px] leading-[2.25]',
};

const TOOL_BUTTON = 'min-h-11 rounded-lg border border-[#D4CBB4] bg-white px-2 text-xs font-semibold text-[#4E473E]';

function LessonRecording({ track }: { track: MediaItem }) {
  if (!track.video) {
    return <AudioPlayerBox title={track.name} url={track.url} fallback={track.fallback} />;
  }

  if (track.url.includes('youtube-nocookie.com/embed/')) {
    return (
      <figure className="rounded-xl border border-[#E5DEC9] bg-white p-3">
        <figcaption className="text-sm font-semibold text-[#064E3B]">{track.name}</figcaption>
        <iframe src={track.url} title={track.name} loading="lazy" allowFullScreen
          allow="fullscreen; encrypted-media; picture-in-picture" referrerPolicy="strict-origin-when-cross-origin"
          className="mt-2 aspect-video w-full rounded-lg bg-black" />
      </figure>
    );
  }

  return (
    <details className="rounded-xl border border-[#E5DEC9] bg-white p-4">
      <summary className="cursor-pointer text-sm font-semibold text-[#064E3B]">{track.name}</summary>
      <video controls playsInline preload="none" src={track.url} aria-label={track.name}
        className="mt-3 aspect-video w-full rounded-lg bg-black" />
      <a href={track.fallback ?? track.url} target="_blank" rel="noopener noreferrer"
        className="mt-2 inline-flex items-center gap-1.5 text-xs font-semibold text-[#7A1830] underline">
        Kaynakta aç <ExternalLink className="size-3" aria-hidden="true" />
      </a>
    </details>
  );
}

export const LessonWorkspace: React.FC<LessonWorkspaceProps> = ({
  moduleData,
  activeCardIndex,
  mobileView,
  initialTab,
  onOpenRehearsal,
  completed,
  lessonNotes,
  onSelectCard,
  onBackToModules,
  onBackToList,
  onToggleComplete,
  onUpdateNote,
  onOpenTest,
  onJumpToModule,
}) => {
  const [tab, setTab] = useState<LessonTab>(initialTab === 'anlatim' ? 'ders' : 'dinle');
  const [arabicSize, setArabicSize] = useState<ArabicSize>('md');
  const [hideTranslit, setHideTranslit] = useState(false);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [lessonPage, setLessonPage] = useState(() => Math.floor(activeCardIndex / 8));
  const lessonsPerPage = 8;
  const pageCount = Math.ceil(moduleData.cards.length / lessonsPerPage);
  const pageCards = moduleData.cards.slice(lessonPage * lessonsPerPage, (lessonPage + 1) * lessonsPerPage);
  useEffect(() => { setLessonPage(Math.floor(activeCardIndex / lessonsPerPage)); }, [moduleData.id, activeCardIndex]);

  const card: LessonCard = moduleData.cards[activeCardIndex] || moduleData.cards[0];
  const isDone = (cIdx: number) => Boolean(completed[`${moduleData.index}:${cIdx}`]);
  const completedCount = moduleData.cards.filter((_, i) => isDone(i)).length;
  const modulePercent = Math.round((completedCount / moduleData.cards.length) * 100);

  const media = (card.media || []).filter((m) => /^https:\/\//i.test(m.url));
  const videos = media.filter((m) => m.video && !m.link);
  const sounds = media.filter((m) => !m.video && !m.link);
  const links = media.filter((m) => m.link);
  const tests = MODULE_TESTS[moduleData.id] ?? [];
  // Diyanet'in hutbe okuması tek derste durur; diğer hutbe derslerinden oraya gidilir.
  const hutbeSource = moduleData.id === 'cuma-hutbe' && card.ar && videos.length === 0
    ? (card.t.startsWith('Bayram') ? 16 : 2) : null;

  const tabs: { id: LessonTab; label: string }[] = [
    { id: 'ders', label: videos.length ? 'Video' : 'Ders' },
    ...(card.ar || sounds.length || links.length ? [{ id: 'dinle' as const, label: 'Dinle' }] : []),
    ...(card.writing ? [{ id: 'yaz' as const, label: 'Yaz' }] : []),
    ...(tests.length ? [{ id: 'sinav' as const, label: 'Sınav' }] : []),
  ];
  const effectiveTab: LessonTab = tabs.some((t) => t.id === tab) ? tab : 'ders';

  const handleCopyArabic = async () => {
    if (!card.ar) return;
    const text = card.tr ? `${card.ar}\n\n${card.tr}` : card.ar;
    try {
      await navigator.clipboard.writeText(text);
      setCopiedId(card.id);
      window.setTimeout(() => setCopiedId(null), 2000);
    } catch {
      // Clipboard blocked in restricted context; fail silently
    }
  };

  const cleanTitle = (t: string) => t.replace(/^\d+\s*[·.\-]\s*/, '');


  return (
    <div className="space-y-6">
      {/* Top Breadcrumb & Module Header */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <button
          type="button"
          onClick={mobileView === 'card' ? onBackToList : onBackToModules}
          className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#7A1830] hover:text-[#581022] transition-colors whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#7A1830]"
        >
          <ArrowLeft className="w-4 h-4" aria-hidden="true" />
          <span className="lg:hidden">
            {mobileView === 'card' ? 'Ders listesine dön' : 'Tüm modüller'}
          </span>
          <span className="hidden lg:inline">Tüm modüllere dön</span>
        </button>

        <div className="text-xs text-[#645C52] font-mono-num">
          {moduleData.index + 1}. Modül · {completedCount}/{moduleData.cards.length} ders tamamlandı (%{modulePercent})
        </div>
      </div>

      <section className={`rounded-2xl border border-[#E5DEC9] bg-white p-4 ${mobileView === 'card' ? 'hidden lg:block' : ''}`}>
        <h2 className="text-xl sm:text-2xl font-bold text-[#1F1C18]">{moduleData.title}</h2>
        <div className="mt-3 h-2 overflow-hidden rounded-full bg-[#EFE9DA]">
          <div className="h-full bg-[#064E3B] transition-all duration-300" style={{ width: `${modulePercent}%` }} />
        </div>
      </section>

      {/* Main 2-Column Workspace */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left: Lesson List */}
        <aside
          className={`lg:col-span-4 space-y-2 ${
            mobileView === 'card' ? 'hidden lg:block' : 'block'
          }`}
          aria-label="Modül ders listesi"
        >
          <div className="text-xs font-semibold text-[#645C52] px-1 pb-1">
            Ders kartelaları ({moduleData.cards.length})
          </div>
          <div className="space-y-2">
            {moduleData.cards.map((item, idx) => {
              const selected = idx === activeCardIndex;
              const finished = isDone(idx);
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => {
                    onSelectCard(idx);
                    setTab('ders');
                  }}
                  className={`w-full text-left rounded-xl border p-3.5 flex items-center gap-3 transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#064E3B] ${
                    selected
                      ? 'bg-white border-[#7A1830] ring-1 ring-[#7A1830]/20'
                      : 'bg-white/80 border-[#E5DEC9] hover:border-[#C5B99E] hover:bg-white'
                  }`}
                >
                  <span
                    className={`w-8 h-8 rounded-lg grid place-items-center text-xs font-mono-num font-semibold shrink-0 ${
                      selected
                        ? 'bg-[#7A1830] text-white'
                        : finished
                        ? 'bg-[#064E3B] text-white'
                        : 'bg-[#FAF7F0] text-[#4E473E] border border-[#E5DEC9]'
                    }`}
                  >
                    {idx + 1}
                  </span>
                  <span className="flex-1 min-w-0">
                    <span className="block text-sm font-semibold text-[#1F1C18] truncate">
                      {cleanTitle(item.t)}
                    </span>
                    <span className="block text-xs text-[#645C52] truncate mt-0.5">
                      {item.kind}
                      {item.ar ? ' · Arapça metin' : ''}
                      {lessonNotes[item.id]?.trim() ? ' · Not var' : ''}
                    </span>
                  </span>
                  <span
                    className={`shrink-0 text-xs font-semibold ${
                      finished ? 'text-[#064E3B]' : 'text-[#9B9080]'
                    }`}
                    aria-label={finished ? 'Tamamlandı' : 'Bekliyor'}
                  >
                    {finished ? <Check className="w-4 h-4" /> : <ChevronRight className="w-4 h-4" />}
                  </span>
                </button>
              );
            })}
          </div>
          {pageCount > 1 && (
            <nav className="flex items-center justify-between gap-2 rounded-xl border border-[#E5DEC9] bg-white p-2" aria-label="Ders sayfaları">
              <button type="button" disabled={lessonPage === 0} onClick={() => setLessonPage((p) => Math.max(0, p - 1))}
                className="min-h-9 rounded-lg border border-[#D4CBB4] px-3 text-xs font-semibold text-[#4E473E] disabled:opacity-40">Önceki</button>
              <span className="text-xs font-semibold text-[#645C52]">{lessonPage + 1} / {pageCount}. sayfa</span>
              <button type="button" disabled={lessonPage >= pageCount - 1} onClick={() => setLessonPage((p) => Math.min(pageCount - 1, p + 1))}
                className="min-h-9 rounded-lg border border-[#D4CBB4] px-3 text-xs font-semibold text-[#4E473E] disabled:opacity-40">Sonraki</button>
            </nav>
          )}
        </aside>

        {/* Right: Active Lesson Card */}
        <section
          className={`lg:col-span-8 space-y-4 ${
            mobileView === 'list' ? 'hidden lg:block' : 'block'
          }`}
          aria-label="Aktif ders içeriği"
        >
          {/* Tabs */}
          <div className="grid auto-cols-fr grid-flow-col gap-1 rounded-xl border border-[#E5DEC9] bg-[#F3EDE0] p-1" role="tablist">
            {tabs.map((t) => (
              <button key={t.id} type="button" role="tab" aria-selected={effectiveTab === t.id} onClick={() => setTab(t.id)}
                className="min-h-11 rounded-lg px-2 text-sm font-semibold text-[#575047] aria-selected:bg-[#064E3B] aria-selected:text-white">
                {t.label}
              </button>
            ))}
          </div>

          {/* Lesson Card */}
          <article className="rounded-2xl border border-[#E5DEC9] bg-white overflow-hidden">
            <header className="border-b border-[#EFE9DA] bg-[#FAF7F0] px-5 py-4 flex flex-wrap items-center justify-between gap-3">
              <div>
                <div className="text-xs text-[#645C52]">
                  <span className="font-mono-num">
                    Ders {activeCardIndex + 1} / {moduleData.cards.length}
                  </span>
                  <span aria-hidden="true"> · </span>
                  <span>{card.kind}</span>
                </div>
                <h3 className="mt-0.5 text-xl sm:text-2xl font-bold text-[#1F1C18]">
                  {cleanTitle(card.t)}
                </h3>
              </div>

              <button
                type="button"
                onClick={() => onToggleComplete(moduleData.index, activeCardIndex)}
                className={`inline-flex min-h-11 w-full sm:w-auto justify-center items-center gap-1.5 rounded-lg px-3.5 py-2 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#064E3B] ${
                  isDone(activeCardIndex)
                    ? 'bg-[#064E3B] text-white hover:bg-[#053D2E]'
                    : 'border border-[#D4CBB4] bg-white text-[#1F1C18] hover:border-[#064E3B]'
                }`}
              >
                <Check className="w-3.5 h-3.5" aria-hidden="true" />
                {isDone(activeCardIndex) ? 'Tamamlandı' : 'Tamamlandı işaretle'}
              </button>
            </header>

            <div className="p-4 sm:p-6 space-y-4">
              {effectiveTab === 'ders' && (
                <>
                  {videos.map((track) => (
                    <LessonRecording key={track.url} track={track} />
                  ))}
                  <details key={card.id} open={videos.length === 0} className="rounded-xl border border-[#E5DEC9] bg-white p-3">
                    <summary className="cursor-pointer text-sm font-semibold text-[#064E3B]">Ders notu</summary>
                    <div className="mt-2 max-w-[70ch] whitespace-pre-line text-[15px] leading-relaxed text-[#2D2924]">{card.body}</div>
                    {card.tip && (
                      <p className="mt-3 rounded-lg bg-[#FBF6EA] p-3 text-sm leading-relaxed text-[#4A3E2A]">{card.tip}</p>
                    )}
                    {card.url && (
                      <a href={card.url} target="_blank" rel="noopener noreferrer"
                        className="mt-3 inline-flex items-center gap-1.5 text-xs font-semibold text-[#7A1830] underline">
                        <BookOpen className="h-3.5 w-3.5" aria-hidden="true" /> Kaynak
                      </a>
                    )}
                  </details>
                </>
              )}

              {effectiveTab === 'dinle' && (
                <div className="space-y-4">
                  {sounds.map((track) => (
                    <LessonRecording key={track.url} track={track} />
                  ))}
                  {hutbeSource !== null && (
                    <button type="button" onClick={() => onJumpToModule(moduleData.index, hutbeSource)}
                      className="min-h-11 w-full rounded-lg bg-[#064E3B] px-4 text-sm font-semibold text-white">
                      Diyanet’in sesli okumasını aç
                    </button>
                  )}
                  {card.ar && (
                    <>
                      <div dir="rtl" lang="ar"
                        className={`whitespace-pre-line rounded-xl border border-[#E5DEC9] bg-[#FAF7F0] p-4 text-center font-arabic text-[#1B2420] ${ARABIC_SIZE_CLASS[arabicSize]}`}>
                        {card.ar}
                      </div>
                      {card.tr && !hideTranslit && (
                        <div className="whitespace-pre-line rounded-xl border border-[#CFE0D8] bg-[#EEF6F2] p-4 text-sm font-medium leading-relaxed text-[#064E3B]">
                          {card.tr}
                        </div>
                      )}
                      <div className="grid grid-cols-3 gap-2">
                        <button type="button" onClick={() => setArabicSize((v) => (v === 'sm' ? 'md' : v === 'md' ? 'lg' : 'sm'))}
                          className={TOOL_BUTTON}>Yazı boyutu</button>
                        <button type="button" onClick={() => setHideTranslit((v) => !v)} className={TOOL_BUTTON}>
                          {hideTranslit ? 'Okunuşu göster' : 'Okunuşu gizle'}
                        </button>
                        <button type="button" onClick={handleCopyArabic} className={TOOL_BUTTON}>
                          {copiedId === card.id ? 'Kopyalandı' : 'Kopyala'}
                        </button>
                      </div>
                      <VoiceRecorderPractice key={card.id} onOpenRehearsal={onOpenRehearsal} />
                    </>
                  )}
                  {links.map((track) => (
                    <a key={track.url} href={track.url} target="_blank" rel="noopener noreferrer"
                      className="flex min-h-11 items-center justify-between gap-2 rounded-xl border border-[#E5DEC9] bg-white p-3 text-sm font-semibold text-[#7A1830]">
                      <span>{track.name}</span>
                      <ExternalLink className="h-4 w-4 shrink-0" aria-hidden="true" />
                    </a>
                  ))}
                </div>
              )}

              {effectiveTab === 'yaz' && card.writing && (
                <RikaPad key={card.id} samples={card.writing} arabic={moduleData.id !== 'osmanlica'} />
              )}

              {effectiveTab === 'sinav' && (
                <div className="grid gap-2">
                  {tests.map((id) => (
                    <button key={id} type="button" onClick={() => onOpenTest(id)}
                      className="flex min-h-12 w-full items-center justify-between gap-3 rounded-lg bg-[#064E3B] px-4 py-2 text-left text-sm font-semibold text-white">
                      {KNOWLEDGE_TESTS.find((item) => item.id === id)?.title}
                      <ArrowRight className="h-4 w-4 shrink-0" aria-hidden="true" />
                    </button>
                  ))}
                </div>
              )}

              {/* Personal Lesson Notes */}
              <details key={`note-box-${card.id}`} className="rounded-xl border border-[#E5DEC9] bg-white p-3">
                <summary className="cursor-pointer text-sm font-semibold text-[#064E3B]">Notum</summary>
                <div className="mt-2 flex flex-wrap items-center justify-between gap-2">
                  <label
                    htmlFor={`note-${card.id}`}
                    className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#1F1C18]"
                  >
                    <NotebookPen className="w-3.5 h-3.5 text-[#064E3B]" aria-hidden="true" />
                    Kişisel Ders Notum
                  </label>
                  <div className="flex items-center gap-3 text-xs text-[#645C52]">
                    <span className="font-mono-num">
                      {(lessonNotes[card.id] || '').trim()
                        ? `${(lessonNotes[card.id] || '').length} karakter · Tarayıcıda kayıtlı`
                        : 'Cihazınızda yerel olarak saklanır'}
                    </span>
                    {(lessonNotes[card.id] || '').length > 0 && (
                      <button
                        type="button"
                        onClick={() => onUpdateNote(card.id, '')}
                        className="inline-flex items-center gap-1 font-semibold text-[#7A1830] hover:underline whitespace-nowrap shrink-0"
                      >
                        <Trash2 className="w-3 h-3" aria-hidden="true" />
                        Temizle
                      </button>
                    )}
                  </div>
                </div>
                <textarea
                  id={`note-${card.id}`}
                  rows={3}
                  value={lessonNotes[card.id] || ''}
                  onChange={(e) => onUpdateNote(card.id, e.target.value)}
                  placeholder="Bu ders için makam, durak, mahreç veya cami uygulamasına dair kendi notlarınızı buraya yazabilirsiniz..."
                  className="w-full rounded-xl border border-[#D4CBB4] bg-[#FAF7F0] px-3.5 py-2.5 text-sm text-[#1F1C18] placeholder:text-[#8A7F6E] focus:bg-white focus:outline-none focus:border-[#064E3B] resize-y"
                />
              </details>
            </div>

            {/* Card Footer Navigation */}
            <footer className="border-t border-[#EFE9DA] bg-[#FAF7F0] px-4 py-3 grid grid-cols-2 sm:flex sm:items-center sm:justify-between gap-2">
              <button
                type="button"
                disabled={activeCardIndex === 0}
                onClick={() => {
                  onSelectCard(activeCardIndex - 1);
                  setTab('ders');
                }}
                className="inline-flex min-h-11 justify-center items-center gap-1.5 rounded-lg border border-[#D4CBB4] bg-white px-3.5 py-2 text-xs font-semibold text-[#1F1C18] hover:bg-[#F3EDE0] disabled:opacity-40 disabled:pointer-events-none transition-colors whitespace-nowrap shrink-0"
              >
                <ArrowLeft className="w-3.5 h-3.5" aria-hidden="true" />
                Önceki
              </button>

              <div className="hidden sm:flex items-center gap-1.5" aria-hidden="true">
                {moduleData.cards.map((c, idx) => (
                  <button
                    key={c.id}
                    type="button"
                    tabIndex={-1}
                    onClick={() => {
                      onSelectCard(idx);
                      setTab('ders');
                    }}
                    className={`h-2 rounded-full transition-all ${
                      idx === activeCardIndex
                        ? 'w-5 bg-[#7A1830]'
                        : isDone(idx)
                        ? 'w-2 bg-[#064E3B]'
                        : 'w-2 bg-[#D4CBB4]'
                    }`}
                    title={cleanTitle(c.t)}
                  />
                ))}
              </div>

              <button
                type="button"
                disabled={activeCardIndex === moduleData.cards.length - 1}
                onClick={() => {
                  onSelectCard(activeCardIndex + 1);
                  setTab('ders');
                }}
                className="inline-flex min-h-11 justify-center items-center gap-1.5 rounded-lg bg-[#064E3B] px-3.5 py-2 text-xs font-semibold text-white hover:bg-[#053D2E] disabled:opacity-40 disabled:pointer-events-none transition-colors whitespace-nowrap shrink-0"
              >
                Sonraki
                <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
              </button>
            </footer>
          </article>
        </section>
      </div>
    </div>
  );
};
