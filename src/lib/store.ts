/**
 * Learning progress. Local-first: the browser's localStorage is the source of truth, and an optional
 * SyncTarget (Supabase, Firebase, your own API…) can be plugged in later without touching the UI.
 * See README, "Adding cloud sync".
 */
import { useSyncExternalStore } from 'react';

export type Lang = 'en' | 'ar';

export interface Progress {
  v: 1;
  updated: number;
  /** lesson id -> when it was completed */
  done: Record<string, number>;
  /** knowledge-check scores per lesson */
  checks: Record<string, { best: number; last: number; total: number; tries: number; at: number }>;
  /** exercise key -> solved? and number of attempts */
  ex: Record<string, { ok: boolean; tries: number }>;
  marks: Record<string, number>;
  recent: { id: string; at: number }[];
  /** local calendar days (YYYY-MM-DD) with at least one finished lesson or answered exercise */
  days: string[];
  notes: Record<string, { text: string; at: number }>;
  /** project id -> finished step indexes */
  projects: Record<string, number[]>;
}

export interface Prefs {
  lang: Lang;
  tracerSpeed: number;
}

export const emptyProgress = (): Progress => ({ v: 1, updated: 0, done: {}, checks: {}, ex: {}, marks: {}, recent: [], days: [], notes: {}, projects: {} });

const KEY = 'sifr.progress.v1';
const PREFS = 'sifr.prefs.v1';

const isObj = (x: unknown): x is Record<string, unknown> => typeof x === 'object' && x !== null && !Array.isArray(x);

/** Accepts anything (old versions, hand-edited files) and returns a well-formed Progress, or null. */
export function parseProgress(raw: unknown): Progress | null {
  if (!isObj(raw) || raw.v !== 1) return null;
  const e = emptyProgress();
  const rec = <T>(x: unknown, ok: (v: unknown) => boolean): Record<string, T> => (isObj(x) ? (Object.fromEntries(Object.entries(x).filter(([, v]) => ok(v))) as Record<string, T>) : {});
  const num = (v: unknown) => typeof v === 'number' && Number.isFinite(v);
  return {
    v: 1,
    updated: num(raw.updated) ? (raw.updated as number) : e.updated,
    done: rec(raw.done, num),
    checks: rec(raw.checks, (v) => isObj(v) && num(v.best) && num(v.total) && num(v.last) && num(v.tries) && num(v.at)),
    ex: rec(raw.ex, (v) => isObj(v) && typeof v.ok === 'boolean' && num(v.tries)),
    marks: rec(raw.marks, num),
    recent: Array.isArray(raw.recent) ? raw.recent.filter((r): r is { id: string; at: number } => isObj(r) && typeof r.id === 'string' && num(r.at)).slice(0, 12) : [],
    days: Array.isArray(raw.days) ? [...new Set(raw.days.filter((d): d is string => typeof d === 'string' && /^\d{4}-\d\d-\d\d$/.test(d)))].sort() : [],
    notes: rec(raw.notes, (v) => isObj(v) && typeof v.text === 'string' && num(v.at)),
    projects: rec(raw.projects, (v) => Array.isArray(v) && v.every(num)),
  };
}

/** Combines two copies without losing work from either. Used by backup import and by cloud sync. */
export function mergeProgress(a: Progress, b: Progress): Progress {
  const earliest = (x: Record<string, number>, y: Record<string, number>) => {
    const out = { ...x };
    for (const [k, v] of Object.entries(y)) out[k] = out[k] === undefined ? v : Math.min(out[k], v);
    return out;
  };
  const checks = { ...a.checks };
  for (const [k, v] of Object.entries(b.checks)) {
    const cur = checks[k];
    if (!cur) checks[k] = v;
    else {
      const newer = v.at > cur.at ? v : cur;
      const bestOf = v.best / v.total > cur.best / cur.total ? v : cur;
      checks[k] = { best: bestOf.best, total: bestOf.total, last: newer.last, at: newer.at, tries: Math.max(cur.tries, v.tries) };
    }
  }
  const exs = { ...a.ex };
  for (const [k, v] of Object.entries(b.ex)) exs[k] = exs[k] ? { ok: exs[k].ok || v.ok, tries: Math.max(exs[k].tries, v.tries) } : v;
  const notes = { ...a.notes };
  for (const [k, v] of Object.entries(b.notes)) if (!notes[k] || v.at > notes[k].at) notes[k] = v;
  const projects = { ...a.projects };
  for (const [k, v] of Object.entries(b.projects)) projects[k] = [...new Set([...(projects[k] ?? []), ...v])].sort((x, y) => x - y);
  const recent = [...a.recent, ...b.recent].sort((x, y) => y.at - x.at).filter((r, i, all) => all.findIndex((q) => q.id === r.id) === i).slice(0, 12);
  return { v: 1, updated: Math.max(a.updated, b.updated), done: earliest(a.done, b.done), checks, ex: exs, marks: earliest(a.marks, b.marks), recent, days: [...new Set([...a.days, ...b.days])].sort(), notes, projects };
}

/* ------------------------------------------------------------------ persistence */

const hasStorage = (() => {
  try {
    const k = '__sifr';
    localStorage.setItem(k, '1');
    localStorage.removeItem(k);
    return true;
  } catch {
    return false;
  }
})();
/** False in some private windows: the UI tells the learner their progress will not be kept. */
export const storageAvailable = hasStorage;

const read = (key: string): unknown => {
  if (!hasStorage) return null;
  try {
    return JSON.parse(localStorage.getItem(key) ?? 'null');
  } catch {
    return null;
  }
};
/** Says whether it worked. It does not when the storage is full. */
const write = (key: string, text: string): boolean => {
  if (!hasStorage) return false;
  try {
    localStorage.setItem(key, text);
    return true;
  } catch {
    return false;
  }
};

/**
 * One saved value. Every change has to start from `latest`, which is what the storage really holds: another tab may have
 * saved something since, and the message about it can still be on the way, or never arrive (a page that waits behind the
 * browser's "Back" button hears nothing). If the last change could not be saved, the copy in memory counts.
 *
 * One gap remains: a tab sees what another tab has saved some milliseconds late (about 7 in Chrome), so two changes closer
 * together than that can overwrite each other. Nobody clicks that fast in two tabs, but think of it before saving on a timer.
 */
function saved<T>(key: string, parse: (raw: unknown) => T) {
  let value = parse(read(key));
  let kept = hasStorage;
  const latest = () => (kept ? parse(read(key)) : value);
  return {
    get: () => value,
    latest,
    refresh: () => void (value = latest()),
    set(next: T) {
      value = next;
      kept = write(key, JSON.stringify(next));
    },
  };
}

const progress = saved(KEY, (raw) => parseProgress(raw) ?? emptyProgress());
const prefs = saved(PREFS, (raw): Prefs => {
  const from = isObj(raw) ? raw : {};
  const ofBrowser: Lang = typeof navigator !== 'undefined' && /^ar\b/i.test(navigator.languages?.[0] ?? navigator.language ?? '') ? 'ar' : 'en';
  return { lang: from.lang === 'en' || from.lang === 'ar' ? from.lang : ofBrowser, tracerSpeed: [0.5, 1, 2].find((s) => s === from.tracerSpeed) ?? 1 };
});

const listeners = new Set<() => void>();
const emit = () => listeners.forEach((f) => f());
const subscribe = (f: () => void) => {
  listeners.add(f);
  return () => void listeners.delete(f);
};

if (typeof window !== 'undefined') {
  const refresh = () => {
    progress.refresh();
    prefs.refresh();
    emit();
  };
  // Another tab changed something, or erased everything (then there is no key): pick it up here too.
  window.addEventListener('storage', (e) => {
    if (e.key === KEY || e.key === PREFS || e.key === null) refresh();
  });
  // Back from the browser's page cache, where no such message arrives.
  window.addEventListener('pageshow', (e) => {
    if (e.persisted) refresh();
  });
}

function commit(next: Progress) {
  progress.set({ ...next, updated: Date.now() });
  emit();
  scheduleSync();
}
/** `f` gets the latest state and returns the next one, or nothing if there is nothing to change. */
function change(f: (p: Progress) => Progress | undefined) {
  const next = f(progress.latest());
  if (next) commit(next);
}

export const getProgress = () => progress.get();
export const useProgress = <T>(pick: (p: Progress) => T): T => useSyncExternalStore(subscribe, () => pick(progress.get()), () => pick(progress.get()));
export const usePrefs = <T>(pick: (p: Prefs) => T): T => useSyncExternalStore(subscribe, () => pick(prefs.get()), () => pick(prefs.get()));
export function setPrefs(patch: Partial<Prefs>) {
  prefs.set({ ...prefs.latest(), ...patch });
  emit();
}

/* ------------------------------------------------------------------ code in the editors */

const DRAFT = 'sifr.draft.';
/** What the learner last typed in one place: `python` and `java` for their own programs, else the key of an exercise. */
export const draftOf = (place: string): string | null => (hasStorage ? localStorage.getItem(DRAFT + place) : null);
/** Keeps it for the next visit. `null` forgets it. */
export function keepDraft(place: string, code: string | null) {
  if (code !== null) write(DRAFT + place, code);
  else if (hasStorage) localStorage.removeItem(DRAFT + place);
}

/* ------------------------------------------------------------------ actions */

export const localDay = (d = new Date()): string => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
const withToday = (p: Progress): Progress => {
  const t = localDay();
  return p.days.includes(t) ? p : { ...p, days: [...p.days, t].sort() };
};

export const actions = {
  complete(id: string) {
    change((p) => (p.done[id] ? undefined : withToday({ ...p, done: { ...p.done, [id]: Date.now() } })));
  },
  uncomplete(id: string) {
    change((p) => {
      const { [id]: _drop, ...done } = p.done;
      return { ...p, done };
    });
  },
  visit(id: string) {
    change((p) => (p.recent[0]?.id === id ? undefined : { ...p, recent: [{ id, at: Date.now() }, ...p.recent.filter((r) => r.id !== id)].slice(0, 12) }));
  },
  toggleMark(id: string) {
    change((p) => {
      const { [id]: had, ...rest } = p.marks;
      return { ...p, marks: had ? rest : { ...p.marks, [id]: Date.now() } };
    });
  },
  answer(key: string, ok: boolean) {
    change((p) => {
      const cur = p.ex[key];
      return withToday({ ...p, ex: { ...p.ex, [key]: { ok: ok || (cur?.ok ?? false), tries: (cur?.tries ?? 0) + 1 } } });
    });
  },
  score(id: string, right: number, total: number) {
    change((p) => {
      const cur = p.checks[id];
      const best = cur && cur.total === total ? Math.max(cur.best, right) : right;
      return withToday({ ...p, checks: { ...p.checks, [id]: { best, last: right, total, tries: (cur?.tries ?? 0) + 1, at: Date.now() } } });
    });
  },
  note(id: string, text: string, at = Date.now()) {
    change((p) => {
      const { [id]: _drop, ...rest } = p.notes;
      return { ...p, notes: text.trim() ? { ...rest, [id]: { text, at } } : rest };
    });
  },
  projectStep(id: string, step: number, on: boolean) {
    change((p) => {
      const cur = p.projects[id] ?? [];
      const next = on ? [...new Set([...cur, step])].sort((a, b) => a - b) : cur.filter((s) => s !== step);
      return withToday({ ...p, projects: { ...p.projects, [id]: next } });
    });
  },
  /** Adds another copy, such as a backup file. Nothing that is here already gets lost. */
  merge(other: Progress) {
    change((p) => mergeProgress(p, other));
  },
  /** Forgets everything the learner has done, the code in the editors included. */
  reset() {
    commit(emptyProgress());
    if (hasStorage) for (const key of Object.keys(localStorage)) if (key.startsWith(DRAFT)) localStorage.removeItem(key);
  },
};

/** Consecutive active days ending today, or yesterday if today has no activity yet. */
export function streak(days: string[], now = new Date()): { current: number; best: number } {
  const set = new Set(days);
  const back = (d: Date, n: number) => new Date(d.getFullYear(), d.getMonth(), d.getDate() - n);
  let current = 0;
  for (let i = set.has(localDay(now)) ? 0 : 1; set.has(localDay(back(now, i))); i++) current++;
  let best = 0;
  for (const d of set) {
    const [y, m, dd] = d.split('-').map(Number) as [number, number, number];
    const start = new Date(y, m - 1, dd);
    if (set.has(localDay(back(start, 1)))) continue;
    let run = 0;
    while (set.has(localDay(back(start, -run)))) run++;
    best = Math.max(best, run);
  }
  return { current, best };
}

/* ------------------------------------------------------------------ optional cloud sync */

export interface SyncTarget {
  pull(): Promise<Progress | null>;
  push(p: Progress): Promise<void>;
}
let target: SyncTarget | null = null;
let timer: ReturnType<typeof setTimeout> | undefined;

function scheduleSync() {
  if (!target) return;
  clearTimeout(timer);
  timer = setTimeout(() => void target?.push(progress.get()).catch(() => undefined), 1500);
}

/** Merge the remote copy into this browser's, then keep the remote up to date. */
export async function connectSync(t: SyncTarget): Promise<void> {
  const remote = await t.pull();
  // Not earlier: a change sent before the remote copy has been read would overwrite it.
  target = t;
  if (remote) actions.merge(remote);
  else await t.push(progress.get());
}
