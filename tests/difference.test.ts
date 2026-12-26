import assert from 'node:assert/strict';
import { test } from 'node:test';
import { difference } from '../src/lib/difference.ts';

test('the difference between two outputs is named in words', () => {
  const says = (got: string, want: string, words: RegExp) => assert.match(difference(got, want)[0], words, `${JSON.stringify(got)} instead of ${JSON.stringify(want)}`);
  says('True\nFalse\nextra', 'True\nFalse', /up to line 2 is right\. What is printed after/);
  says('Tea', 'Tea\nCoffee', /up to line 1 is right\. What should come after it is missing/);
  says('Tea\ncoffee', 'Tea\nCoffee', /Line 2 differs only in capital/);
  says('3h 20 min', '3 h 20 min', /Line 1 differs only in its spaces/);
  says('Tea Coffee', 'Tea\nCoffee', /lines break in other places/);
  says('75', '12', /one line, as it should/);
  says('1\n3\n3', '1\n2\n3', /Line 2 is the first one/);
  says('\nTea', 'Tea', /lines break in other places/);
  // Every sentence exists in Arabic and names the same line.
  for (const [got, want] of [['a\nb', 'a'], ['a', 'a\nb'], ['A', 'a'], ['a b', 'ab'], ['x\ny', 'x\nz']] as const) {
    const [en, ar] = difference(got, want);
    assert.match(ar, /[\u0600-\u06ff]/);
    assert.equal(en.match(/\d+/)?.[0], ar.match(/\d+/)?.[0]);
  }
});
