/** Which parts of an Arabic sentence keep their order from left to right? */
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { pieces } from '../src/lib/bidi.ts';

const kept = (s: string) => pieces(s).filter((p) => p.ltr).map((p) => p.text);

test('sums are kept together, the full stop after them is not', () => {
  assert.deepEqual(kept('25 / 2 تساوي 12.'), ['25 / 2']);
  assert.deepEqual(kept('المجموع هو 4 + 8 + 6 = 18، إذن'), ['4 + 8 + 6 = 18']);
  assert.deepEqual(kept('المضروب: 4! = 4 × 3 × 2 × 1.'), ['4! = 4 × 3 × 2 × 1']);
  assert.deepEqual(kept('المتوسط = (80 + 90 + 70) / 3 = 80.'), ['(80 + 90 + 70) / 3 = 80']);
  assert.deepEqual(kept('نحسب 50 + 50 × 0.2 = 60 و50 + 50 × 0.1 = 55.'), ['50 + 50 × 0.2 = 60', '50 + 50 × 0.1 = 55']);
  assert.deepEqual(kept('تكتب 0 < x < 10. وعند 100 <= 80 لا.'), ['0 < x < 10', '100 <= 80']);
  assert.deepEqual(kept('القاعدة هي y = 2x + 1، والناتج \u200e-3 + 5 = 2'), ['y = 2x + 1', '\u200e-3 + 5 = 2']);
  assert.deepEqual(kept('ينتظر n - 1 دقيقة'), ['n - 1']);
});

test('names with brackets or signs are kept together', () => {
  assert.deepEqual(kept('فهم print()'), ['print()']);
  assert.deepEqual(kept('استخدم range(5) ثم a[0] و System.out.println()؟'), ['range(5)', 'a[0]', 'System.out.println()']);
  assert.deepEqual(kept('لغات مثل C++\u200e وC# وGo'), ['C++', 'C#']);
});

test('numbers stay beside their unit', () => {
  assert.deepEqual(kept('من 8 إلى 32 GB، أو 2 TB'), ['32 GB', '2 TB']);
  assert.deepEqual(kept('يتجمد الماء عند 0 °C = 32 °F. لا شيء أبرد من \u200e-273.15 °C.'), ['0 °C = 32 °F', '\u200e-273.15 °C']);
  assert.deepEqual(kept('حتى 12!. ومن 13! يطفح، ويكفي حتى 20!، ثم'), ['12!', '13!', '20!']);
});

test('ordinary sentences are left alone', () => {
  for (const s of ['يبدأ العد من 1 لا من 0!', 'المترجم (Compiler) برنامج', 'JDK / JRE / JVM', 'من 1 إلى 5، أو 3–4 مرات', 'منذ Java 8 / Java 11', 'اضغط Ctrl + C.', 'بايثون 3.14 وجافا 25', 'السعر × الكمية', 'UTF-8 و 50%', '']) {
    assert.deepEqual(kept(s), [], s);
  }
});

test('nothing gets lost, and every piece knows where it starts', () => {
  for (const s of ['25 / 2 تساوي 12.', 'فهم print()', 'لا شيء', '', '4! = 4 × 3!']) {
    assert.equal(pieces(s).map((p) => p.text).join(''), s);
    for (const p of pieces(s)) assert.equal(s.slice(p.at, p.at + p.text.length), p.text);
  }
});
