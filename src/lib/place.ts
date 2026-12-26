/** Brings readers to a place on a page: the one they left, or the section that an address names. */
import { useLayoutEffect } from 'react';
import { useLocation, useNavigationType } from 'react-router';

const HANDS = ['wheel', 'touchstart', 'pointerdown', 'keydown'] as const;

/**
 * Lessons and diagrams load parts of a page a moment after it has opened, and everything below them moves. So this aims
 * again whenever the page grows, until it has come to rest or the reader takes over. `aim` scrolls at once, and says
 * whether its goal could be reached. Returns a way to give up.
 */
export function hold(aim: () => boolean, then?: () => void): () => void {
  let left: { y: number; height: number } | undefined;
  let timer: ReturnType<typeof setTimeout> | undefined;
  const height = () => document.documentElement.scrollHeight;
  const growth = new ResizeObserver(() => {
    if (!aim()) return;
    left = { y: window.scrollY, height: height() };
    timer ??= setTimeout(end, 5000);
  });
  // Scrolled without a wheel, touch or key: by the scroll bar, for example. If the page has just grown, it was the browser
  // that moved it, to keep the same lines in view, and the next aim puts that right.
  const moved = () => {
    if (left && height() === left.height && Math.abs(window.scrollY - left.y) > 2) end();
  };
  const stop = () => {
    clearTimeout(timer);
    growth.disconnect();
    window.removeEventListener('scroll', moved);
    for (const h of HANDS) window.removeEventListener(h, end);
  };
  const end = () => {
    stop();
    then?.();
  };
  growth.observe(document.body);
  window.addEventListener('scroll', moved, { passive: true });
  for (const h of HANDS) window.addEventListener(h, end, { passive: true });
  return stop;
}

/** Goes to the section with this id. */
export const holdAt = (id: string): (() => void) =>
  hold(() => {
    const el = document.getElementById(id);
    el?.scrollIntoView({ behavior: 'instant' });
    return !!el;
  });

const KEY = 'sifr.places';
const load = (): [string, number][] => {
  try {
    const all: unknown = JSON.parse(sessionStorage.getItem(KEY) ?? '[]');
    return Array.isArray(all) ? all.filter((x): x is [string, number] => Array.isArray(x) && typeof x[0] === 'string' && typeof x[1] === 'number') : [];
  } catch {
    return [];
  }
};
/** How far down the reader was, by history entry. Kept for this tab, so that a reload does not lose it. */
const places = new Map(load());
let goal = 0;

/** True on a page the reader came back to. A section named in the address must not pull them away from their place then. */
export const cameBack = (): boolean => goal > 0;

/**
 * Gives every page in this tab's history a key of its own. The router does so for the links it follows, but not for an
 * address that was typed in or came from outside, and opening one of those again must not lead to an old place.
 * Has to run before the router starts to listen.
 */
export function nameEntries() {
  const name = () => {
    if (!history.state?.key) history.replaceState({ idx: null, ...history.state, key: Math.random().toString(36).slice(2, 10) }, '');
  };
  name();
  window.addEventListener('popstate', name);
}

/** After “back” or a reload the router scrolls to the old place, but only once, when the page may still be too short. */
export function useOldPlace() {
  const { key } = useLocation();
  const back = useNavigationType() === 'POP';
  useLayoutEffect(() => {
    goal = (back && places.get(key)) || 0;
    const note = () => void places.set(key, window.scrollY);
    const follow = () => {
      note();
      window.addEventListener('scroll', note, { passive: true });
    };
    const store = () => {
      try {
        sessionStorage.setItem(KEY, JSON.stringify([...places].slice(-100)));
      } catch {
        // No storage: a reload starts at the top.
      }
    };
    let stop: (() => void) | undefined;
    if (goal) {
      stop = hold(() => {
        if (document.documentElement.scrollHeight - window.innerHeight < goal) return false;
        window.scrollTo({ top: goal, behavior: 'instant' });
        return true;
      }, follow);
    } else follow();
    window.addEventListener('pagehide', store);
    return () => {
      stop?.();
      window.removeEventListener('scroll', note);
      window.removeEventListener('pagehide', store);
    };
  }, [key, back]);
}
