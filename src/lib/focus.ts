/** Keeps the keyboard and the screen reader in the right place. */

/** Smooth scrolling, except for people who asked their system for less motion. */
export const gently = (): ScrollBehavior => (window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth');

/** Scrolls to a heading and takes the keyboard along, so that the next Tab goes on from there. */
export function goTo(id: string) {
  const el = document.getElementById(id);
  if (!el) return;
  el.scrollIntoView({ behavior: gently() });
  el.tabIndex = -1;
  el.focus({ preventScroll: true });
}

const STOPS = 'a[href], button:not(:disabled), input:not(:disabled), textarea:not(:disabled), select:not(:disabled), summary, [tabindex="0"]';

/**
 * Many buttons leave the page once they have done their work: “Check” makes room for “Try again”, a bookmark's
 * “Remove” goes together with its row. The browser then drops the focus, and the next Tab may start at the top again.
 * This moves the focus to what took the button's place or, failing that, to the next control after it.
 * For a mouse or a finger nothing changes.
 */
export function keepFocus(): () => void {
  let last: Element | null = null;
  /** The parts of the page around it, from the smallest to the whole page, and where in each of them it was. */
  let around: { part: Element; at: number }[] = [];
  let pointer = false;
  let timer: ReturnType<typeof setTimeout> | undefined;

  const remember = (control: Element | null) => {
    last = null;
    around = [];
    let el = control;
    for (let part = el?.parentElement; el && part; el = part, part = part.parentElement) {
      around.push({ part, at: [...part.children].indexOf(el) });
      if (part.matches('main, dialog')) {
        last = control;
        return;
      }
    }
  };
  const goOn = () => {
    timer = undefined;
    if (!last || last.isConnected) return;
    last = null;
    if (pointer || (document.activeElement && document.activeElement !== document.body)) return;
    for (const { part, at } of around) {
      if (!part.isConnected) continue;
      const stops = [...part.querySelectorAll<HTMLElement>(STOPS)].filter((s) => s.getClientRects().length > 0);
      const here = part.children[at];
      const next = here && stops.find((s) => s === here || here.compareDocumentPosition(s) & (Node.DOCUMENT_POSITION_FOLLOWING | Node.DOCUMENT_POSITION_CONTAINED_BY));
      const goal = next ?? stops.at(-1);
      if (goal) return goal.focus();
    }
  };
  // What replaces the button may arrive a moment later, and may take the focus by itself.
  const watch = new MutationObserver(() => {
    if (last && !last.isConnected) timer ??= setTimeout(goOn, 40);
  });
  const enter = (e: FocusEvent) => remember(e.target instanceof Element ? e.target : null);
  const key = () => {
    pointer = false;
    remember(document.activeElement);
  };
  const click = (e: MouseEvent) => {
    pointer = e.detail > 0;
    remember(document.activeElement);
  };

  watch.observe(document.body, { childList: true, subtree: true });
  document.addEventListener('focusin', enter);
  document.addEventListener('keydown', key, true);
  document.addEventListener('click', click, true);
  return () => {
    watch.disconnect();
    clearTimeout(timer);
    document.removeEventListener('focusin', enter);
    document.removeEventListener('keydown', key, true);
    document.removeEventListener('click', click, true);
  };
}
