import assert from 'node:assert/strict';
import { test } from 'node:test';
import { lessonDay, pickDailyLesson } from '../src/lib/dailyLesson';
const MODULES = [{ index: 0, title: 'Birinci bölüm', cards: [{ id: 'a' }, { id: 'b' }] }, { index: 1, title: 'İkinci bölüm', cards: [{ id: 'c' }] }];

test('Türkiye gece yarısı günlük dersi yeniler', () => {
  assert.equal(lessonDay(new Date('2026-12-31T21:00:00Z')), lessonDay(new Date('2026-12-31T20:59:59Z')) + 1);
});

test('günlük öneriler gerçekten açılabilen mevcut derslerdir', () => {
  const size = MODULES.reduce((sum, module) => sum + module.cards.length, 0);
  assert.ok(size > 1);
  const visited = new Set<string>();
  for (let day = 0; day < size; day++) {
    const pick = pickDailyLesson(MODULES, day)!;
    assert.equal(MODULES[pick.moduleIndex].cards[pick.cardIndex], pick.card);
    visited.add(pick.card.id);
  }
  assert.equal(visited.size, size);
});

test('boş müfredatta görev çıkmaz', () => {
  assert.equal(pickDailyLesson([], 25000), undefined);
});
