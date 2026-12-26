/** Shared frame and controls for the interactive diagrams. */
import { Pause, Play, RotateCcw, StepForward } from 'lucide-react';
import { useReducedMotion } from 'motion/react';
import { type ReactNode, useCallback, useEffect, useState } from 'react';
import type { Loc, TextLike } from '../content/dsl.ts';
import { useL } from '../lib/i18n.tsx';
import { Rich } from '../ui/Text.tsx';
import { cx, off } from '../ui/kit.tsx';

export function Stage({ title, lead, children, foot, tint, className }: { title: Loc; lead?: Loc; children: ReactNode; foot?: ReactNode; tint?: string; className?: string }) {
  return (
    <figure data-tint={tint} className={cx('panel lit relative isolate overflow-hidden rounded-3xl [--code-size:0.8rem]', className)}>
      <div aria-hidden="true" className="pointer-events-none absolute -top-28 start-1/4 -z-10 h-64 w-2/3 rounded-full bg-tint/12 blur-3xl" />
      <figcaption className="px-5 pt-5 md:px-7 md:pt-6">
        <p className="text-lg font-semibold text-fg"><Rich t={title} /></p>
        {lead && <p className="mt-0.5 max-w-[62ch] text-[0.96rem] text-mute"><Rich t={lead} /></p>}
      </figcaption>
      <div className="p-5 md:p-7">{children}</div>
      {foot && <div className="flex flex-wrap items-center gap-2.5 border-t border-line bg-black/20 px-5 py-3.5 md:px-7">{foot}</div>}
    </figure>
  );
}

/** The sentence that explains the current state of a diagram. Announced to screen readers. */
export function Say({ t, className }: { t: TextLike; className?: string }) {
  return <p aria-live="polite" className={cx('min-h-[3.4em] max-w-[62ch] text-[1rem] text-[#dcdce5]', className)}><Rich t={t} /></p>;
}

export function Seg<T extends string | number>({ value, onChange, options, label }: { value: T; onChange: (v: T) => void; options: { v: T; t: TextLike }[]; label: Loc }) {
  const l = useL();
  return (
    <div role="group" aria-label={l(label)} className="inline-flex max-w-full flex-wrap gap-1 rounded-xl border border-line bg-black/30 p-1">
      {options.map((o) => (
        <button key={String(o.v)} type="button" aria-pressed={value === o.v} onClick={() => onChange(o.v)} className={cx('min-h-9 rounded-lg px-3 text-[0.9rem] transition-colors', value === o.v ? 'bg-fg text-void' : 'text-mute hover:text-fg', typeof o.t === 'string' && 'ltr font-mono')}>
          {l(o.t)}
        </button>
      ))}
    </div>
  );
}

/** A counter that can play by itself: 0 … last. */
export function useSteps(last: number, ms = 1300, key: unknown = 0) {
  const [i, setI] = useState(0);
  const [playing, setPlaying] = useState(false);
  const calm = useReducedMotion();
  useEffect(() => {
    setI(0);
    setPlaying(false);
  }, [key, last]);
  useEffect(() => {
    if (!playing) return;
    if (i >= last) return setPlaying(false);
    const t = setTimeout(() => setI(i + 1), ms);
    return () => clearTimeout(t);
  }, [playing, i, last, ms]);
  const next = useCallback(() => {
    setPlaying(false);
    setI((n) => Math.min(n + 1, last));
  }, [last]);
  const play = useCallback(() => {
    setI((n) => (n >= last ? 0 : n));
    setPlaying(true);
  }, [last]);
  return { i, setI, playing, calm: !!calm, last, next, play, pause: () => setPlaying(false), reset: () => { setPlaying(false); setI(0); } };
}
export type Steps = ReturnType<typeof useSteps>;

export function StepBar({ s, go = ['Play', 'شغّل'] }: { s: Steps; go?: Loc }) {
  const l = useL();
  return (
    <>
      <button type="button" className="btn btn-main btn-sm" onClick={s.playing ? s.pause : s.play}>
        {s.playing ? <Pause size={15} aria-hidden="true" /> : <Play size={15} aria-hidden="true" />}
        {s.playing ? l(['Pause', 'أوقف مؤقتًا']) : s.i >= s.last ? l(['Play again', 'أعد التشغيل']) : l(go)}
      </button>
      <button type="button" className="btn btn-soft btn-sm" onClick={s.next} {...off(s.i >= s.last)}><StepForward size={15} aria-hidden="true" />{l(['One step', 'خطوة واحدة'])}</button>
      <button type="button" className="btn btn-soft btn-sm" onClick={s.reset} {...off(s.i === 0)}><RotateCcw size={15} aria-hidden="true" />{l(['Start over', 'من البداية'])}</button>
      <bdi className="ms-auto text-sm tabular-nums text-dim">{s.i} / {s.last}</bdi>
    </>
  );
}

export function Slider({ label, value, min, max, step = 1, onChange, show }: { label: TextLike; value: number; min: number; max: number; step?: number; onChange: (v: number) => void; show?: string }) {
  const l = useL();
  return (
    <label className="flex min-w-0 flex-1 basis-40 items-center gap-3 text-[0.92rem] text-mute">
      <span className={typeof label === 'string' ? 'font-mono' : undefined}>{l(label)}</span>
      <input dir="ltr" type="range" min={min} max={max} step={step} value={value} onChange={(e) => onChange(Number(e.target.value))} className="min-w-0 flex-1 accent-[var(--tint)]" />
      <output className="w-9 text-end font-mono tabular-nums text-fg">{show ?? value}</output>
    </label>
  );
}

/** A labelled card used as a station in flow diagrams. */
export function Station({ on, icon, name, children, className }: { on?: boolean; icon: ReactNode; name: TextLike; children?: ReactNode; className?: string }) {
  const l = useL();
  return (
    <div className={cx('relative flex min-h-32 flex-col rounded-2xl border p-3.5 transition-[border-color,background-color,box-shadow] duration-500', on ? 'border-tint/70 bg-tint/10 shadow-[0_0_50px_-14px_var(--tint)]' : 'border-line bg-white/[0.025]', className)}>
      <p className={cx('flex items-center gap-2 text-sm transition-colors', on ? 'text-fg' : 'text-mute')}>{icon}{l(name)}</p>
      <div className="mt-2 flex flex-1 flex-wrap content-center items-center justify-center gap-2">{children}</div>
    </div>
  );
}

export const token = 'inline-grid min-h-9 min-w-9 place-items-center rounded-lg bg-gradient-to-br from-tint to-tint-2 px-2.5 font-mono font-semibold text-void shadow-lg shadow-black/40';
