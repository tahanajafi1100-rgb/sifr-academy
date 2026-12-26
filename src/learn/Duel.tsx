/** One program in both languages. Lines that do the same job light up together. */
import { Columns2, Play, Square } from 'lucide-react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { useEffect, useRef, useState } from 'react';
import type { Task } from '../content/compare/types.ts';
import type { Loc, ProgLang } from '../content/dsl.ts';
import { useL } from '../lib/i18n.tsx';
import { Rich } from '../ui/Text.tsx';
import { Arrow, CopyBtn, LangMark, cx } from '../ui/kit.tsx';
import { CodeLines, OutText, ProblemBox, useRunner } from './Code.tsx';

export type DuelView = 'both' | ProgLang;
const NAME: Record<ProgLang, Loc> = { java: ['Java', 'جافا'], python: ['Python', 'بايثون'] };

export function ViewSwitch({ view, onView }: { view: DuelView; onView: (v: DuelView) => void }) {
  const l = useL();
  return (
    <div role="group" aria-label={l(['View', 'العرض'])} className="flex rounded-xl border border-line bg-black/30 p-1">
      {(['java', 'both', 'python'] as const).map((v) => (
        <button key={v} type="button" aria-pressed={view === v} onClick={() => onView(v)} className={cx('relative flex min-h-9 items-center gap-2 rounded-lg px-3 text-[0.93rem] transition-colors', view === v ? 'text-fg' : 'text-mute hover:text-fg')}>
          {view === v && <motion.span layoutId="duel-view" className="absolute inset-0 rounded-lg bg-white/14" transition={{ type: 'spring', stiffness: 460, damping: 36 }} />}
          <span className="relative flex items-center gap-2">
            {v === 'both' ? <Columns2 size={16} aria-hidden="true" /> : <LangMark lang={v} className="h-4.5 w-4.5" />}
            {v === 'both' ? l(['Side by side', 'جنبًا إلى جنب']) : l(NAME[v])}
          </span>
        </button>
      ))}
    </div>
  );
}

function Pane({ task, lang, at, onAt, live }: { task: Task; lang: ProgLang; at: number; onAt: (i: number) => void; live: ReturnType<typeof useRunner> }) {
  const l = useL();
  const code = task[lang];
  const key = lang === 'java' ? 'j' : 'p';
  const of = (n: number) => task.pairs.findIndex((x) => x[key].includes(n));
  const now = task.pairs[at]?.[key] ?? [];
  const r = live.res;
  return (
    <motion.section layout="position" data-tint={lang} aria-label={l(NAME[lang])} className="panel flex min-w-0 flex-col overflow-hidden rounded-2xl">
      <header className="flex h-12 items-center gap-2 border-b border-line ps-4 pe-1.5 text-sm text-mute">
        <LangMark lang={lang} className="h-5 w-5" />
        <span className="ltr font-mono text-[0.82rem]">{lang === 'java' ? 'Main.java' : 'main.py'}</span>
        <CopyBtn text={code} className="ms-auto" />
      </header>
      <div className="flex-1">
        <CodeLines code={code} lang={lang} label={l(NAME[lang])} mark={(n) => (now.includes(n) ? 'bg-tint/20 shadow-[inset_3px_0_var(--tint)]' : undefined)} hasNote={(n) => of(n) >= 0} onLine={(n) => onAt(of(n))} />
      </div>
      {(live.busy || r) && (
        <div className="border-t border-line bg-black/40 px-4 py-3" aria-live="polite">
          <p className="mb-1.5 text-xs text-dim">{live.busy ? l(live.status ?? ['Running…', 'يعمل الآن…']) : lang === 'java' ? l(['Output, from the step tracer', 'الإخراج من المتتبّع']) : l(['Output, from Python in your browser', 'الإخراج من بايثون في متصفحك'])}</p>
          {(r?.out || live.live) && <OutText s={r?.out ?? live.live} className="text-[0.86rem]" />}
          {r?.problem && <ProblemBox p={r.problem} lang={lang} />}
        </div>
      )}
    </motion.section>
  );
}

export function Duel({ task, view, auto, brief }: { task: Task; view: DuelView; /** walk through the pairs until the visitor takes over */ auto?: boolean; brief?: boolean }) {
  const l = useL();
  const calm = useReducedMotion();
  const [at, setAt] = useState(0);
  const [mine, setMine] = useState(!auto);
  const box = useRef<HTMLDivElement>(null);
  const java = useRunner('java');
  const python = useRunner('python');
  const n = task.pairs.length;
  const pair = task.pairs[at];
  const busy = java.busy || python.busy;
  const pick = (i: number) => {
    if (i < 0) return;
    setMine(true);
    setAt((i + n) % n);
  };
  useEffect(() => {
    if (mine || calm) return;
    let seen = false;
    const io = new IntersectionObserver(([e]) => (seen = !!e?.isIntersecting), { threshold: 0.35 });
    if (box.current) io.observe(box.current);
    const t = setInterval(() => seen && setAt((i) => (i + 1) % n), 3800);
    return () => {
      io.disconnect();
      clearInterval(t);
    };
  }, [mine, calm, n]);
  const show: ProgLang[] = view === 'both' ? ['java', 'python'] : [view];
  return (
    <div ref={box}>
      <div className={cx('grid gap-3', view === 'both' && 'lg:grid-cols-[1.18fr_1fr]')}>
        {show.map((k) => <Pane key={k} task={task} lang={k} at={at} onAt={pick} live={k === 'java' ? java : python} />)}
      </div>
      <div className="glass mt-3 flex flex-col gap-4 rounded-2xl p-4 md:flex-row md:items-center md:p-5" data-tint="compare">
        <div className="min-h-[4.6em] flex-1 text-[1.02rem] md:min-h-[3.4em]" aria-live={mine ? 'polite' : 'off'}>
          <AnimatePresence mode="wait" initial={false}>
            <motion.p key={`${task.id}${at}`} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -6 }} transition={{ duration: 0.22 }}>
              {pair && <Rich t={pair.t} />}
            </motion.p>
          </AnimatePresence>
        </div>
        <div className="flex shrink-0 flex-wrap items-center gap-2">
          <button type="button" className="icon-btn border border-line" aria-label={l(['Previous pair of lines', 'زوج الأسطر السابق'])} onClick={() => pick((at - 1 + n) % n)}><span className="rotate-180"><Arrow /></span></button>
          <span className="min-w-12 text-center text-sm tabular-nums text-mute"><bdi>{at + 1} / {n}</bdi></span>
          <button type="button" className="icon-btn border border-line" aria-label={l(['Next pair of lines', 'زوج الأسطر التالي'])} onClick={() => pick(at + 1)}><Arrow /></button>
          {!brief && (
            <button type="button" className="btn btn-main ms-2" onClick={() => {
              if (busy) {
                java.stop();
                python.stop();
                return;
              }
              const o = task.stdin ? { stdin: task.stdin } : {};
              if (show.includes('java')) void java.start(task.java, o);
              if (show.includes('python')) void python.start(task.python, o);
            }}>
              {busy ? <Square size={15} fill="currentColor" aria-hidden="true" /> : <Play size={15} fill="currentColor" aria-hidden="true" />}
              {busy ? l(['Stop', 'أوقف']) : view === 'both' ? l(['Run both', 'شغّلهما معًا']) : l(['Run', 'شغّل'])}
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
