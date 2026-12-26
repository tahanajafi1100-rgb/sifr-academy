/** The search has to find what a beginner types, in both languages. */
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { readFileSync } from 'node:fs';
import { words } from '../scripts/words.ts';
import { search } from '../src/lib/search.ts';

const ASKED: [en: string, ar: string, id: string][] = [
  ['Variable', 'متغير', 'variable'],
  ['Loop', 'حلقة', 'loop'],
  ['Class', 'صنف', 'class'],
  ['Object', 'كائن', 'object'],
  ['Array', 'مصفوفة', 'array'],
  ['Function', 'دالة', 'function'],
  ['Compiler', 'مترجم', 'compiler'],
  ['JVM', 'الآلة الافتراضية', 'jvm'],
  ['List', 'قائمة', 'list'],
  ['Dictionary', 'قاموس', 'dictionary'],
];

for (const [en, ar, id] of ASKED) {
  test(`${en} / ${ar}`, () => {
    for (const q of [en, en.toLowerCase(), ar]) {
      const [first] = search(q);
      assert.equal(first?.kind, 'term', `${q}: first hit is ${first?.kind} ${first?.title[0]}`);
      assert.equal(first?.term?.id, id, q);
      assert.ok(first?.term?.lesson, `${q}: no matching lesson`);
    }
    const t = search(en)[0]!.term!;
    assert.ok(t.py || t.java || id === 'compiler' || id === 'jvm', `${en}: no example`);
    for (const q of [en, `${en}s`, ar]) assert.ok(search(q).some((h) => h.kind === 'lesson' || h.kind === 'topic' || h.kind === 'compare'), `${q}: no lesson found`);
  });
}

test('typing mistakes, articles and vowel marks', () => {
  assert.equal(search('varible')[0]?.term?.id, 'variable');
  assert.equal(search('dictionnary')[0]?.term?.id, 'dictionary');
  assert.equal(search('المتغيرات').length > 0, true);
  assert.equal(search('متغيّر')[0]?.term?.id, 'variable');
  assert.equal(search('كائنات').length > 0, true);
  for (const [many, one] of [['dictionaries', 'dictionary'], ['loops', 'loop'], ['classes', 'class'], ['lists', 'list']]) assert.equal(search(many!)[0]?.term?.id, search(one!)[0]?.term?.id, many);
  for (let i = 4; i <= 'dictionaries'.length; i++) assert.ok(search('dictionaries'.slice(0, i)).length, 'dictionaries'.slice(0, i));
});

test('commands lead to the lessons that explain them', () => {
  for (const [q, id] of [['append', 'py-lists'], ['sort', 'py-lists'], ['elif', 'py-if'], ['randint', 'py-modules'], ['nextLine', 'ja-scanner'], ['println', 'ja-first'], ['getOrDefault', 'ja-hash'], ['Math.pow', 'ja-arithmetic']]) {
    assert.ok(search(q!).some((h) => h.to.endsWith(`/${id}`)), `${q}: ${search(q!).map((h) => h.to)}`);
  }
});

test('the word list is up to date (node scripts/words.ts)', async () => {
  assert.deepEqual(JSON.parse(readFileSync(new URL('../src/content/words.json', import.meta.url), 'utf8')), await words());
});

test('areas limit the results', () => {
  for (const area of ['python', 'java', 'fundamentals', 'compare', 'projects'] as const) {
    const hits = search(area === 'projects' ? 'calculator' : 'memory', area);
    assert.ok(hits.every((h) => h.areas.includes(area)), area);
  }
  assert.ok(search('calculator', 'projects').length > 0);
  assert.equal(search('calculator', 'fundamentals').length, 0);
});

test('nothing for nonsense or an empty question', () => {
  assert.deepEqual(search('   '), []);
  assert.deepEqual(search('qqqxyz'), []);
});
