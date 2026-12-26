import { ChevronFirst, ChevronLast, ChevronLeft, ChevronRight, Pause, Play } from 'lucide-react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { type KeyboardEvent, useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import type { Loc, ProgLang } from '../content/dsl.ts';
import { type HeapObj, type Problem, type Step, type Trace, type Val, describe } from '../engine/trace.ts';
import { useL } from '../lib/i18n.tsx';
import { setPrefs, usePrefs } from '../lib/store.ts';
import { Rich } from '../ui/Text.tsx';
import { LangMark, cx, off } from '../ui/kit.tsx';
import { CodeLine, OutText, ProblemBox } from './Code.tsx';

const HUES = ['#a993ff', '#55e0ea', '#ff9d57', '#5fe0a0', '#ff8fc4', '#ffd76a', '#7fb0ff'];
const hue = (id: number) => HUES[(id - 1) % HUES.length]!;
const VAL_COLOR: Record<Val['t'], string> = { num: 'text-[#ffb985]', str: 'text-[#96e6b3]', bool: 'text-[#b9a7ff]', null: 'text-dim', ref: '', fn: 'text-[#8ab4ff]', other: 'text-[#74e3ea]' };

function Value({ v, from }: { v: Val; from: string }) {
  if (v.t === 'ref' && v.id !== undefined)
    return (
      <span className="inline-flex items-center gap-1.5 whitespace-nowrap" style={{ color: hue(v.id) }}>
        <span className="text-[0.85em] opacity-90">{v.s}</span>
        <span data-from={from} data-id={v.id} className="inline-block h-2.5 w-2.5 rounded-full" style={{ background: hue(v.id) }} />
        <span className="sr-only">#{v.id}</span>
      </span>
    );
  return <span className={cx('whitespace-pre', VAL_COLOR[v.t])}>{v.s}</span>;
}

const sameVal = (a?: Val, b?: Val) => !!a && !!b && a.s === b.s && a.t === b.t && a.id === b.id;

function Row({ name, v, was, from }: { name: string; v: Val; was?: Val; from: string }) {
  const fresh = !sameVal(v, was);
  return (
    <div className="flex items-center gap-3 rounded-lg px-2 py-1">
      <span className="shrink-0 text-mute">{name}</span>
      <motion.span
        key={`${v.s}${v.id ?? ''}`}
        initial={fresh ? { scale: 1.22, backgroundColor: 'rgba(255,255,255,0.28)' } : false}
        animate={{ scale: 1, backgroundColor: 'rgba(255,255,255,0.07)' }}
        transition={{ duration: 0.55 }}
        className="ms-auto min-w-0 overflow-hidden rounded-md px-2 py-0.5 text-ellipsis"
      >
        <Value v={v} from={from} />
      </motion.span>
    </div>
  );
}

function Heap({ o, was }: { o: HeapObj; was?: HeapObj }) {
  const l = useL();
  const before = new Map(was?.items ?? []);
  const cell = 'grid min-h-8 min-w-9 place-items-center rounded-md px-2 text-[0.86rem]';
  const changed = (k: string, v: Val, i: number) => (o.kind === 'set' ? !was?.items.some(([, x]) => sameVal(x, v)) : !sameVal(before.get(k), v)) || !!was && i >= was.items.length;
  return (
    <motion.div layout="position" initial={{ opacity: 0, scale: 0.92 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.92 }} transition={{ duration: 0.25 }} data-heap={o.id} className="w-fit max-w-full rounded-xl border bg-white/[0.035] p-2.5" style={{ borderColor: `${hue(o.id)}66` }}>
      <p className="mb-1.5 flex items-center gap-2 text-xs text-mute">
        <span className="h-2 w-2 rounded-full" style={{ background: hue(o.id) }} />
        {o.type}
        <span className="text-dim">#{o.id}</span>
      </p>
      {o.kind === 'list' || o.kind === 'set' ? (
        <div className="flex flex-wrap gap-1">
          {o.items.map(([k, v], i) => (
            <div key={o.kind === 'set' ? `${v.s}${i}` : i} className="text-center">
              <motion.div initial={changed(k, v, i) ? { scale: 1.2, backgroundColor: 'rgba(255,255,255,0.3)' } : false} animate={{ scale: 1, backgroundColor: 'rgba(255,255,255,0.075)' }} key={`${v.s}${v.id ?? ''}`} transition={{ duration: 0.5 }} className={cell}>
                <Value v={v} from={`h${o.id}-${i}`} />
              </motion.div>
              {o.kind === 'list' && <span className="text-[0.66rem] text-dim">{k}</span>}
            </div>
          ))}
          {!o.items.length && <span className="px-1 text-sm text-dim">{l(['empty', 'فارغة'])}</span>}
        </div>
      ) : (
        <div className="space-y-0.5">
          {o.items.map(([k, v], i) => (k ? <Row key={k} name={k} v={v} was={was ? before.get(k) : undefined} from={`h${o.id}-${i}`} /> : <Value key={i} v={v} from={`h${o.id}-${i}`} />))}
          {!o.items.length && <span className="px-1 text-sm text-dim">{l(['empty', 'فارغ'])}</span>}
        </div>
      )}
      {o.more !== undefined && <p className="mt-1 text-xs text-dim">{l([`+ ${o.more} more`, `+ ${o.more} أخرى`])}</p>}
    </motion.div>
  );
}

/** Curves from every reference to the object it points at. Measured from the page, so they follow the layout. */
function useArrows(step: Step | undefined) {
  const box = useRef<HTMLDivElement>(null);
  const [paths, setPaths] = useState<{ d: string; x: number; y: number; c: string; k: string }[]>([]);
  const draw = useCallback(() => {
    const root = box.current;
    if (!root) return;
    const o = root.getBoundingClientRect();
    const next = [...root.querySelectorAll<HTMLElement>('[data-from]')].flatMap((dot) => {
      const id = dot.dataset.id!;
      const target = root.querySelector<HTMLElement>(`[data-heap="${id}"]`);
      if (!target) return [];
      const a = dot.getBoundingClientRect();
      const b = target.getBoundingClientRect();
      const dx = root.scrollLeft - o.left;
      const dy = root.scrollTop - o.top;
      const x1 = a.left + a.width / 2 + dx;
      const y1 = a.top + a.height / 2 + dy;
      const right = b.left > a.left;
      // Side by side: go to the near edge. Stacked (phones): drop onto the top edge.
      const stacked = b.top > a.bottom && b.left < a.right;
      const x2 = stacked ? Math.min(Math.max(b.left + dx + 18, x1), b.right + dx - 18) : (right ? b.left - 2 : b.right + 2) + dx;
      const y2 = b.top + dy + (stacked ? -2 : 17);
      const bend = Math.max(22, Math.abs(x2 - x1) * 0.45) * (right ? 1 : -1);
      const d = stacked ? `M${x1},${y1} C${x1},${y1 + 26} ${x2},${y2 - 26} ${x2},${y2}` : `M${x1},${y1} C${x1 + bend},${y1} ${x2 - bend},${y2} ${x2},${y2}`;
      return [{ d, x: x2, y: y2, c: hue(Number(id)), k: dot.dataset.from! }];
    });
    setPaths((old) => (JSON.stringify(old) === JSON.stringify(next) ? old : next));
  }, []);
  useLayoutEffect(() => {
    draw();
    const t = setTimeout(draw, 320); // once more after cards have slid into place
    return () => clearTimeout(t);
  }, [draw, step]);
  useEffect(() => {
    if (!box.current) return;
    const ro = new ResizeObserver(draw);
    ro.observe(box.current);
    return () => ro.disconnect();
  }, [draw]);
  return { box, paths };
}

export function StepPlayer({ trace, code, lang, notes, problem, start = 0, autoplay, className, tall }: { trace: Trace; code: string; lang: ProgLang; notes?: Record<number, Loc>; problem?: Problem; start?: number; autoplay?: boolean; className?: string; tall?: boolean }) {
  const l = useL();
  const calm = useReducedMotion();
  const speed = usePrefs((p) => p.tracerSpeed);
  const last = trace.steps.length - 1;
  const [i, setI] = useState(Math.min(start, last));
  const [playing, setPlaying] = useState(false);
  const codeBox = useRef<HTMLDivElement>(null);
  const step = trace.steps[i];
  const prev = trace.steps[i - 1];
  const { box, paths } = useArrows(step);
  const lines = useMemo(() => code.split('\n'), [code]);
  const says = useMemo(() => describe(trace, i), [trace, i]);

  useEffect(() => {
    setI(Math.min(start, trace.steps.length - 1));
    setPlaying(!!autoplay && !calm);
  }, [trace, start, autoplay, calm]);
  useEffect(() => {
    if (!playing) return;
    if (i >= last) return setPlaying(false);
    const t = setTimeout(() => setI((n) => Math.min(n + 1, last)), 1150 / speed);
    return () => clearTimeout(t);
  }, [playing, i, last, speed]);
  // Keep the current line visible inside the code box without scrolling the page.
  useEffect(() => {
    const el = codeBox.current;
    const row = el?.querySelector<HTMLElement>('[data-now]');
    if (!el || !row) return;
    const top = row.offsetTop;
    if (top < el.scrollTop + 24 || top > el.scrollTop + el.clientHeight - 56) el.scrollTo({ top: top - el.clientHeight / 2, behavior: calm ? 'auto' : 'smooth' });
  }, [i, calm]);

  if (!step) return null;
  const go = (n: number) => {
    setPlaying(false);
    setI(Math.min(Math.max(n, 0), last));
  };
  const key = (e: KeyboardEvent) => {
    if (e.target instanceof HTMLInputElement) return;
    if (e.key === 'ArrowRight') go(i + 1);
    else if (e.key === 'ArrowLeft') go(i - 1);
    else if (e.key === 'Home') go(0);
    else if (e.key === 'End') go(last);
    else return;
    e.preventDefault();
  };
  const ended = step.ev === 'end' || step.ev === 'error';
  const shown = trace.out.slice(0, step.o);
  const freshOut = prev ? trace.out.slice(prev.o, step.o) : '';
  const heapBefore = new Map((prev?.heap ?? []).map((o) => [o.id, o]));
  const btn = 'icon-btn';

  return (
    <section aria-label={l(['Step-by-step view', 'عرض خطوة بخطوة'])} data-tint={lang} onKeyDown={key} className={cx('panel lit overflow-hidden rounded-2xl', className)}>
      <div className="flex min-h-12 items-center gap-2 border-b border-line px-4 text-sm text-mute">
        <LangMark lang={lang} className="h-5 w-5" />
        <span>{l(['Step by step', 'خطوة بخطوة'])}</span>
        <span className="ms-auto tabular-nums" aria-live="off">{l([`${i + 1} of ${last + 1}`, `${i + 1} من ${last + 1}`])}</span>
      </div>

      <div className="grid lg:grid-cols-[1.05fr_1fr]">
        {/* code */}
        <div ref={codeBox} className={cx('code scroll-x relative overflow-y-auto border-line py-3 max-lg:border-b lg:border-e', tall ? 'max-h-[58vh]' : 'max-h-[25rem]')}>
          <div className="min-w-max">
            {lines.map((_, k) => {
              const n = k + 1;
              const now = n === step.line && !ended;
              const failed = n === step.line && step.ev === 'error';
              const just = prev?.line === n && !now && prev.ev !== 'call';
              return (
                <div key={k} data-now={n === step.line ? '' : undefined} className={cx('relative flex items-baseline transition-colors duration-300', now && 'bg-tint/18', failed && 'bg-bad/15', just && !failed && 'bg-white/[0.045]')}>
                  {now && <motion.span layoutId={calm ? undefined : 'now'} className="absolute inset-y-0 left-0 w-[3px] bg-tint" transition={{ type: 'spring', stiffness: 520, damping: 40 }} />}
                  <span aria-hidden="true" className={cx('w-11 shrink-0 select-none pe-4 text-right text-[0.8em] tabular-nums', now ? 'text-tint' : 'text-[#7e7e8e]')}>{n}</span>
                  <span className="whitespace-pre pe-3"><CodeLine code={code} lang={lang} i={k} /></span>
                  {just && prev.cond !== undefined && (
                    <motion.span initial={{ opacity: 0, x: -6 }} animate={{ opacity: 1, x: 0 }} className={cx('me-4 rounded-full px-2 text-[0.72rem] leading-5', prev.cond ? 'bg-ok/18 text-ok' : 'bg-bad/16 text-bad')}>
                      {String(prev.cond)}
                    </motion.span>
                  )}
                </div>
              );
            })}
          </div>
        </div>

        {/* memory */}
        <div ref={box} className={cx('ltr relative overflow-auto p-4 font-mono text-[0.86rem]', tall ? 'max-h-[58vh]' : 'max-h-[25rem]')}>
          <svg aria-hidden="true" className="pointer-events-none absolute inset-0 z-10 h-full w-full overflow-visible">
            {paths.map((p) => (
              <g key={p.k}>
                <path d={p.d} fill="none" stroke={p.c} strokeWidth="1.6" opacity="0.75" />
                <circle r="3" fill={p.c} cx={p.x} cy={p.y} />
              </g>
            ))}
          </svg>
          <div className="flex flex-wrap items-start gap-x-12 gap-y-6 sm:flex-nowrap">
            <div className="flex w-full max-w-60 shrink-0 flex-col gap-2 sm:w-[46%]">
              {step.hidden !== undefined && <p className="px-1 text-xs text-dim">{l([`${step.hidden} more calls`, `${step.hidden} استدعاءات أخرى`])}</p>}
              <AnimatePresence initial={false} mode="popLayout">
                {step.frames.map((f, k) => {
                  const top = k === step.frames.length - 1;
                  const before = new Map(prev?.frames[k]?.name === f.name ? prev.frames[k].vars : []);
                  return (
                    <motion.div key={`${k}${f.name}`} initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: 14 }} transition={{ duration: 0.25 }} className={cx('rounded-xl border p-2', top ? 'border-tint/50 bg-tint/8' : 'border-line bg-white/[0.025]')}>
                      <p className={cx('px-2 pb-1 text-xs', top ? 'text-tint' : 'text-dim')}>{f.name}</p>
                      {f.vars.map(([n, v]) => <Row key={n} name={n} v={v} was={before.get(n)} from={`${k}-${n}`} />)}
                      {!f.vars.length && <p className="px-2 pb-1 font-sans text-xs text-dim" dir="auto">{l(['no variables yet', 'لا متغيرات بعد'])}</p>}
                    </motion.div>
                  );
                })}
              </AnimatePresence>
            </div>
            <div className="flex min-w-0 flex-1 flex-col gap-3">
              <AnimatePresence initial={false} mode="popLayout">
                {step.heap.map((o) => <Heap key={o.id} o={o} was={heapBefore.get(o.id)} />)}
              </AnimatePresence>
            </div>
          </div>
        </div>
      </div>

      <div className="grid border-t border-line md:grid-cols-[1.05fr_1fr]">
        <div className="min-h-[5.2rem] px-4 py-3 text-[0.97rem] max-md:border-b max-md:border-line" aria-live={playing ? 'off' : 'polite'}>
          {says.map((s, k) => <p key={`${i}${k}`} className="text-[#dcdce5]"><Rich t={s} /></p>)}
          {!ended && notes?.[step.line] && <p className="mt-1.5 text-mute"><span className="text-tint">{l(['Next:', 'التالي:'])}</span> <Rich t={notes[step.line]!} /></p>}
        </div>
        <div className="ltr min-h-[5.2rem] max-h-44 overflow-y-auto border-line bg-black/40 px-4 py-3 md:border-s">
          <p className="mb-1 font-sans text-xs text-dim" dir="auto">{l(['Console', 'الشاشة'])}</p>
          <OutText s={shown.slice(0, shown.length - freshOut.length)} className="inline text-[0.85rem]" />
          {freshOut && <motion.span key={i} initial={{ backgroundColor: 'rgba(255,255,255,0.25)' }} animate={{ backgroundColor: 'rgba(255,255,255,0)' }} transition={{ duration: 0.8 }} className="rounded"><OutText s={freshOut} className="inline text-[0.85rem]" /></motion.span>}
          <span aria-hidden="true" className="ms-px inline-block h-[1em] w-[0.5em] translate-y-[0.15em] animate-blink bg-white/50" />
        </div>
      </div>

      {problem && i === last && <div className="border-t border-line p-4"><ProblemBox p={problem} lang={lang} /></div>}
      {trace.truncated && i === last && <p className="border-t border-line px-4 py-3 text-sm text-orange">{l(['The recording stops here: this page keeps only so many steps.', 'ينتهي التسجيل هنا: تحتفظ هذه الصفحة بعدد محدود من الخطوات.'])}</p>}

      {/* Playback keeps its left-to-right direction in Arabic too, like any media player. */}
      <div dir="ltr" className="flex flex-wrap items-center gap-1 border-t border-line px-2.5 py-1.5">
        <button type="button" className={btn} onClick={() => go(0)} {...off(i === 0)} aria-label={l(['First step', 'الخطوة الأولى'])}><ChevronFirst size={19} /></button>
        <button type="button" className={btn} onClick={() => go(i - 1)} {...off(i === 0)} aria-label={l(['Previous step', 'الخطوة السابقة'])}><ChevronLeft size={20} /></button>
        <button type="button" className="grid h-11 w-11 place-items-center rounded-full bg-fg text-void transition-transform active:scale-95" onClick={() => (i >= last ? (setI(0), setPlaying(true)) : setPlaying(!playing))} aria-label={playing ? l(['Pause', 'إيقاف مؤقت']) : l(['Play', 'تشغيل'])}>
          {playing ? <Pause size={18} fill="currentColor" /> : <Play size={18} fill="currentColor" className="ms-0.5" />}
        </button>
        <button type="button" className={btn} onClick={() => go(i + 1)} {...off(i === last)} aria-label={l(['Next step', 'الخطوة التالية'])}><ChevronRight size={20} /></button>
        <button type="button" className={btn} onClick={() => go(last)} {...off(i === last)} aria-label={l(['Last step', 'الخطوة الأخيرة'])}><ChevronLast size={19} /></button>
        <input type="range" min={0} max={last} value={i} onChange={(e) => go(Number(e.target.value))} aria-label={l(['Step', 'الخطوة'])} aria-valuetext={l([`Step ${i + 1} of ${last + 1}`, `الخطوة ${i + 1} من ${last + 1}`])} className="mx-2 min-w-24 flex-1 accent-[var(--tint)]" />
        <button type="button" className="btn btn-sm min-w-14 text-mute tabular-nums hover:text-fg" onClick={() => setPrefs({ tracerSpeed: speed === 1 ? 2 : speed === 2 ? 0.5 : 1 })} aria-label={l([`Speed ${speed}×. Press to change.`, `السرعة ${speed}×. اضغط للتغيير.`])}>{speed}×</button>
      </div>
    </section>
  );
}
