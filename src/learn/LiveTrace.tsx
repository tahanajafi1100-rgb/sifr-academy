import { LoaderCircle } from 'lucide-react';
import { useEffect, useState } from 'react';
import type { Block, Loc, ProgLang } from '../content/dsl.ts';
import { run } from '../engine/run.ts';
import type { RunResult } from '../engine/trace.ts';
import { useL } from '../lib/i18n.tsx';
import { cx } from '../ui/kit.tsx';
import { ProblemBox } from './Code.tsx';
import { StepPlayer } from './StepPlayer.tsx';

export function Waiting({ status, className }: { status?: Loc | null; className?: string }) {
  const l = useL();
  return (
    <p role="status" className={cx('flex items-center gap-2.5 text-mute', className)}>
      <LoaderCircle size={17} aria-hidden="true" className="animate-spin" />
      {l(status ?? ['Loading…', 'جارٍ التحميل…'])}
    </p>
  );
}

/** Runs the given code right now and lets the learner step through what happened. */
export function LiveTrace({ lang, code, stdin, className, notes }: { lang: ProgLang; code: string; stdin?: string[]; className?: string; notes?: Record<number, Loc> }) {
  const [res, setRes] = useState<RunResult | null>(null);
  const [status, setStatus] = useState<Loc | null>(null);
  const key = stdin?.join('\n');
  useEffect(() => {
    setRes(null);
    const job = run(lang, code, { trace: true, stdin: key === undefined ? [] : key.split('\n'), onStatus: setStatus });
    let live = true;
    void job.result.then((r) => live && setRes(r));
    return () => {
      live = false;
      job.stop();
    };
  }, [lang, code, key]);
  if (!res) return <Waiting status={status} className={cx('panel rounded-2xl p-5', className)} />;
  if (!res.trace?.steps.length) return res.problem ? <div className={className}><ProblemBox p={res.problem} lang={lang} /></div> : null;
  return <StepPlayer trace={res.trace} code={code} lang={lang} problem={res.problem} notes={notes} className={className} />;
}

/** Python traces shown in lessons were recorded in advance with real CPython; see scripts/verify_python.py --traces. */
const recorded = import.meta.glob<RunResult>('../content/traces/*.json', { import: 'default' });

export function TraceBlock({ b }: { b: Extract<Block, { k: 'trace' }> }) {
  const [res, setRes] = useState<RunResult | null>(null);
  const load = b.lang === 'python' ? recorded[`../content/traces/${b.id}.json`] : undefined;
  useEffect(() => {
    let live = true;
    void load?.().then((r) => live && setRes(r));
    return () => {
      live = false;
    };
  }, [load]);
  if (!load) return <LiveTrace lang={b.lang} code={b.code} stdin={b.stdin} notes={b.notes} className="my-7" />;
  if (!res?.trace) return <Waiting className="panel my-7 rounded-2xl p-5" />;
  return <StepPlayer trace={res.trace} code={b.code} lang={b.lang} problem={res.problem} notes={b.notes} className="my-7" />;
}
