/**
 * Many beginners double-click everything. By the time of the second click the page has often changed already: “Run” has
 * become “Stop”, “Check” has become “Try again”, a link has opened the next page, a list has moved up by one row. The
 * second click would take back what the first one did, or press something that nobody aimed at. So it only counts while
 * it hits the same button as the first one, and that button still says the same.
 */

/** The longest pause, in milliseconds, and the widest gap, in pixels, between the two halves of a double click. */
const QUICK = 450;
const NEAR = 12;

interface Press {
  on: Element | null;
  says: string;
  x: number;
  y: number;
  at: number;
}

const read = (e: MouseEvent): Press => {
  const on = (e.target as Element | null)?.closest?.('a, button, summary') ?? null;
  const state = on && ['label', 'expanded', 'pressed', 'checked', 'selected'].map((a) => on.getAttribute(`aria-${a}`));
  const says = on ? [on.textContent, ...state!, (on.parentElement as HTMLDetailsElement | null)?.open].join('\n') : '';
  return { on, says, x: e.clientX, y: e.clientY, at: e.timeStamp };
};

export function tameDoubleClicks(page: Pick<Document, 'addEventListener' | 'removeEventListener'> = document): () => void {
  let last: Press | null = null;
  /** The second half of a double click that no longer hits what the first half pressed? */
  const stray = (e: MouseEvent, now: Press): boolean => {
    if (!last || !e.detail) return false; // keys and screen readers send clicks with a `detail` of 0
    // The browser counts the clicks of a mouse in `detail`, but not everywhere the taps of a finger.
    const second = e.detail > 1 || (now.at - last.at < QUICK && Math.hypot(now.x - last.x, now.y - last.y) < NEAR);
    return second && (now.on !== last.on || now.says !== last.says);
  };
  // Pressing the mouse button alone would already select a word of what is there now, or move the focus to it.
  const down = (e: MouseEvent) => {
    if (stray(e, read(e))) e.preventDefault();
  };
  const click = (e: MouseEvent) => {
    const now = read(e);
    if (stray(e, now)) {
      e.preventDefault();
      e.stopPropagation();
    }
    if (e.detail) last = now;
  };

  page.addEventListener('mousedown', down, true);
  page.addEventListener('click', click, true);
  return () => {
    page.removeEventListener('mousedown', down, true);
    page.removeEventListener('click', click, true);
  };
}
