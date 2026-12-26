/** Double clicks: the second click must not press something else than the first one did. */
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { tameDoubleClicks } from '../src/lib/clicks.ts';

/** As much of a button as the rule looks at. Its text and its `aria-` attributes can change between two clicks. */
const button = (textContent: string, aria: Record<string, string> = {}, parentElement: { open: boolean } | null = null) => {
  const el = { textContent, aria, parentElement, closest: () => el, getAttribute: (name: string) => el.aria[name] ?? null };
  return el;
};
/** Plain text, or the dark area around a dialog. */
const nothing = { closest: () => null };

interface How { x?: number; detail?: number }
/** A page that only knows clicks. `click` tells whether the click gets through to what it hits. */
function openPage() {
  const hear: Record<string, (e: unknown) => void> = {};
  const leave = tameDoubleClicks({
    addEventListener: (type: string, f: (e: unknown) => void) => { hear[type] = f; },
    removeEventListener: (type: string) => { delete hear[type]; },
  } as unknown as Document);
  const send = (type: string, target: unknown, timeStamp: number, { x = 100, detail = 1 }: How) => {
    const told = { default: true, further: true };
    hear[type]?.({ target, timeStamp, clientX: x, clientY: 100, detail, preventDefault: () => { told.default = false; }, stopPropagation: () => { told.further = false; } });
    return told;
  };
  return {
    leave,
    click: (target: unknown, at: number, how: How = {}) => {
      const { default: own, further } = send('click', target, at, how);
      assert.equal(own, further);
      return own;
    },
    down: (target: unknown, at: number, how: How = {}) => send('mousedown', target, at, how).default,
  };
}

test('a double click on “Run” does not press “Stop” as well, a third click does', () => {
  const { click } = openPage();
  const run = button('Run');
  assert.ok(click(run, 0));
  run.textContent = 'Stop';
  assert.ok(!click(run, 180, { detail: 2 }));
  assert.ok(click(run, 360, { detail: 3 }));
});

test('a double click opens a hint, ticks a step or sets a bookmark, and does not take that back', () => {
  for (const state of ['aria-expanded', 'aria-pressed', 'aria-checked']) {
    const { click } = openPage();
    const toggle = button('Hint', { [state]: 'false' });
    assert.ok(click(toggle, 0));
    toggle.aria[state] = 'true';
    assert.ok(!click(toggle, 200, { detail: 2 }), state);
  }
  const { click } = openPage();
  const list = { open: false };
  const summary = button('Loops', {}, list);
  assert.ok(click(summary, 0));
  list.open = true;
  assert.ok(!click(summary, 200, { detail: 2 }));
});

test('it never presses what has taken the place of the first button', () => {
  const { click, down } = openPage();
  assert.ok(click(button('Delete the note for Loops'), 0));
  const next = button('Delete the note for Classes');
  assert.ok(!down(next, 170, { detail: 2 }));
  assert.ok(!click(next, 200, { detail: 2 }));
  // The dark area around a dialog that has just opened closes it.
  assert.ok(click(button('Search'), 5000));
  assert.ok(!click(nothing, 5200, { detail: 2 }));
  // A click beside a dialog closes it. The other half would press the page behind it.
  assert.ok(click(nothing, 9000));
  assert.ok(!click(button('Start from zero'), 9200, { detail: 2 }));
});

test('taps of a finger count as well, where the browser does not number them', () => {
  const { click } = openPage();
  assert.ok(click(button('Check'), 0));
  assert.ok(!click(button('Try again'), 300, { x: 106 }));
});

test('quick clicks on a button that stays the same all count', () => {
  const { click, down } = openPage();
  const next = button('Next step');
  for (let i = 0; i < 6; i++) {
    assert.ok(down(next, i * 150, { detail: i + 1 }));
    assert.ok(click(next, i * 150 + 40, { detail: i + 1 }));
  }
  // Two clicks on a word select it.
  assert.ok(click(nothing, 5000));
  assert.ok(down(nothing, 5200, { detail: 2 }));
});

test('clicks later, elsewhere or by keyboard are not held back', () => {
  const { click } = openPage();
  assert.ok(click(button('Check'), 0));
  assert.ok(click(button('Try again'), 700));
  assert.ok(click(button('Check'), 900, { x: 400 }));
  assert.ok(click(button('Try again'), 950, { x: 400, detail: 0 }));
});

test('it leaves nothing behind', () => {
  const { click, leave } = openPage();
  assert.ok(click(button('Check'), 0));
  leave();
  assert.ok(click(button('Try again'), 100));
});
