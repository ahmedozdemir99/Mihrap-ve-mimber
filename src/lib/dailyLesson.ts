const istanbulDay = new Intl.DateTimeFormat('en-GB', {
  timeZone: 'Europe/Istanbul', year: 'numeric', month: '2-digit', day: '2-digit',
});

export function lessonDay(now = new Date()): number {
  const parts = istanbulDay.formatToParts(now);
  const get = (type: string) => Number(parts.find((part) => part.type === type)?.value);
  return Math.floor(Date.UTC(get('year'), get('month') - 1, get('day')) / 86_400_000);
}

export function pickDailyLesson<T>(modules: readonly { index: number; title: string; cards: readonly T[] }[], day: number) {
  const lessons = modules.flatMap((module) => module.cards.map((card, cardIndex) => ({
    moduleIndex: module.index, moduleTitle: module.title, card, cardIndex,
  })));
  const count = lessons.length;
  return count ? lessons[((day % count) + count) % count] : undefined;
}
