/** Checks of the source text itself, for mistakes that the type checker cannot see. Run with `npm test`. */
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import { test } from 'node:test';

const SRC = new URL('../src/', import.meta.url);
const files = readdirSync(SRC, { recursive: true, encoding: 'utf8' })
  .filter((f) => /\.tsx?$/.test(f))
  .map((f) => ({ f: f.replaceAll('\\', '/'), text: readFileSync(new URL(f.replaceAll('\\', '/'), SRC), 'utf8') }));

test('effects return nothing or a clean-up function', () => {
  // An effect without braces passes on what the call inside it returns. `scrollIntoView` used to return nothing.
  // Newer browsers return a promise, and React then takes the whole page down.
  const bad = files.flatMap(({ f, text }) => [...text.matchAll(/use(?:Layout)?Effect\(\(\) => (?!\{|\(\) =>)[^\n]*/g)].map((m) => `${f}: ${m[0]}`));
  assert.deepEqual(bad, []);
});
