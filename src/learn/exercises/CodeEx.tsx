/** Exercises about code: fill the gaps, find the broken line, write a program. */
import { Lightbulb, Play, Square } from 'lucide-react';
import { Fragment, type ReactNode, Suspense, lazy, useMemo, useRef, useState } from 'react';
import type { BugHunt, Fill, Loc, Write } from '../../content/dsl.ts';
import { normaliseOut, pythonReady, run } from '../../engine/run.ts';
import type { RunResult } from '../../engine/trace.ts';
import { tokenize } from '../../lib/highlight.ts';
import { useL } from '../../lib/i18n.tsx';
import { draftOf, keepDraft } from '../../lib/store.ts';
import { Rich } from '../../ui/Text.tsx';
import { cx, off } from '../../ui/kit.tsx';
import { CodeLines, OutText, ProblemBox, ResetCode, useRunner } from '../Code.tsx';
import { Waiting } from '../LiveTrace.tsx';
import { Actions, Again, type ExProps, Feedback, OutputDiff, Why } from './shared.tsx';

const Editor = lazy(() => import('../Editor.tsx'));
const GAP = /([\uE000-\uE00F])/;

/** What the learner's version really does: an error message, or its output next to the expected one. */
function Verdict({ r, want, lang }: { r: RunResult; want: string; lang: 'python' | 'java' }) {
  const l = useL();
  if (r.problem) return <ProblemBox p={r.problem} lang={lang} />;
  if (!r.out.trim()) return <p>{l(['Your version ran but printed nothing.', 'عملت نسختك لكنها لم تطبع شيئًا.'])}</p>;
  return <OutputDiff got={normaliseOut(r.out)} want={normaliseOut(want)} gotName={['Your version prints', 'نسختك تطبع']} />;
}

/* ------------------------------------------------------------------ fill the gaps */
/** A space between two words, or between two signs such as `<` and `-`, means something. */
const matters = (before = '"', after = '"') => [/[\w"]/, /[^\w\s"()[\]{},]/].some((kind) => kind.test(before) && kind.test(after));
/** Quotes and other spaces are a matter of taste. */
const tidy = (s: string) => s.trim().replace(/'/g, '"').split(/("(?:[^"\\]|\\.)*")/)
  .map((part, i) => (i % 2 ? part : part.replace(/\s+/g, (gap: string, at: number, all: string) => (matters(all[at - 1], all[at + gap.length]) ? ' ' : '')))).join('');
const same = (a: string, b: string) => tidy(a) === tidy(b);

export function FillEx({ ex, onAnswer }: ExProps<Fill>) {
  const l = useL();
  const [vals, setVals] = useState<string[]>(() => ex.gaps.map(() => ''));
  const [state, setState] = useState<{ ok: boolean; other?: boolean; wrong: number[]; r?: RunResult } | null>(null);
  const [tries, setTries] = useState(0);
  const [reveal, setReveal] = useState(false);
  const [busy, setBusy] = useState(false);
  const [status, setStatus] = useState<Loc | null>(null);
  const inputs = useRef<(HTMLInputElement | null)[]>([]);
  const lines = useMemo(() => tokenize(ex.code.replace(/⟦(\d+)⟧/g, (_, i: string) => String.fromCharCode(0xe000 + Number(i))), ex.lang), [ex]);
  const locked = !!state?.ok || reveal;
  const build = () => ex.code.replace(/⟦(\d+)⟧/g, (_, i: string) => vals[Number(i)]!);

  /** Runs the learner's version. A wrong answer can make a loop endless, so this gives up after a while. */
  const judge = async (wrong: number[]) => {
    setBusy(true);
    const r = await run(ex.lang, build(), { stdin: ex.stdin, patience: 10_000, onStatus: setStatus }).result;
    setBusy(false);
    setStatus(null);
    const ok = !r.problem && normaliseOut(r.out) === normaliseOut(ex.out);
    setState({ ok, other: ok, wrong, r });
    return ok;
  };
  const check = async () => {
    const wrong = ex.gaps.flatMap((g, i) => (g.a.some((a) => same(a, vals[i]!)) ? [] : [i]));
    setTries((t) => t + 1);
    if (!wrong.length) {
      setState({ ok: true, wrong });
      onAnswer(true);
      return;
    }
    // Not the expected text, but maybe still right: let the program decide when that costs nothing.
    if (ex.lang === 'java' || pythonReady()) return onAnswer(await judge(wrong));
    setState({ ok: false, wrong });
    onAnswer(false);
  };
  /** The same later, when the learner asks for it. The attempt has been counted already, unless it turns out to be right. */
  const see = async (wrong: number[]) => {
    if (await judge(wrong)) onAnswer(true);
  };

  return (
    <form onSubmit={(e) => { e.preventDefault(); if (vals.every((v) => v.trim()) && !locked && !busy) void check(); }}>
      <div className="code scroll-x mt-4 rounded-xl border border-line bg-black/30 py-3">
        <div className="min-w-max">
          {lines.map((toks, i) => (
            <div key={i} className="flex items-baseline">
              {lines.length > 1 && <span aria-hidden="true" className="w-11 shrink-0 select-none pe-4 text-right text-[0.8em] text-[#7e7e8e] tabular-nums">{i + 1}</span>}
              <span className={cx('whitespace-pre pe-6', lines.length === 1 && 'ps-4')}>
                {toks.length === 0 && '\u200b'}
                {toks.map((t, k) => (
                  <Fragment key={k}>
                    {t.s.split(GAP).map((part, j) => {
                      if (!GAP.test(part)) return part && <span key={j} className={t.k || undefined}>{part}</span>;
                      const g = part.charCodeAt(0) - 0xe000;
                      const gap = ex.gaps[g]!;
                      const bad = state && !state.ok && state.wrong.includes(g);
                      return (
                        <input
                          key={j}
                          ref={(el) => void (inputs.current[g] = el)}
                          value={reveal ? gap.a[0]! : vals[g]}
                          readOnly={locked || busy}
                          onChange={(e) => { setVals(vals.map((v, n) => (n === g ? e.target.value : v))); if (state) setState(null); }}
                          aria-label={l([`Gap ${g + 1} on line ${i + 1}`, `الفراغ ${g + 1} في السطر ${i + 1}`])}
                          aria-invalid={bad || undefined}
                          spellCheck={false}
                          autoCapitalize="off"
                          autoComplete="off"
                          autoCorrect="off"
                          style={{ width: `${Math.max(3, ...gap.a.map((a) => a.length)) + 2}ch` }}
                          className={cx('mx-0.5 rounded-md border bg-white/8 px-1.5 py-0.5 text-center text-fg outline-none transition-colors focus:border-tint focus:bg-tint/12', locked && 'border-ok/60 bg-ok/12', bad ? 'border-bad/70 bg-bad/12' : !locked && 'border-line-2')}
                        />
                      );
                    })}
                  </Fragment>
                ))}
              </span>
            </div>
          ))}
        </div>
      </div>
      <Actions>
        {!locked && <button type="submit" className="btn btn-tint btn-sm" {...off(busy || vals.some((v) => !v.trim()))}>{busy ? l(['Running…', 'يعمل…']) : l(['Check', 'تحقق'])}</button>}
        {!locked && tries > 0 && <button type="button" className="btn btn-soft btn-sm" onClick={() => setReveal(true)}>{l(['Show the answer', 'اعرض الإجابة'])}</button>}
        {locked && <Again onClick={() => { setVals(ex.gaps.map(() => '')); setState(null); setReveal(false); setTries(0); inputs.current[0]?.focus(); }} />}
      </Actions>
      {busy && <Waiting status={status} className="mt-3 text-sm" />}
      {state && !state.ok && !reveal && (
        <Feedback key={tries} ok={false}>
          <p>{state.wrong.length === 1 ? l([`Gap ${state.wrong[0]! + 1} does not hold the expected answer yet.`, `لا يحتوي الفراغ ${state.wrong[0]! + 1} على الإجابة المتوقعة بعد.`]) : l([`Gaps ${state.wrong.map((w) => w + 1).join(', ')} do not hold the expected answers yet.`, `لا تحتوي الفراغات ${state.wrong.map((w) => w + 1).join('، ')} على الإجابات المتوقعة بعد.`])}{' '}
            {state.r ? l(['This is what the program does with your answer:', 'هذا ما يفعله البرنامج مع إجابتك:']) : null}</p>
          {state.r ? <Verdict r={state.r} want={ex.out} lang={ex.lang} /> : (
            <button type="button" className="btn btn-soft btn-sm" onClick={() => void see(state.wrong)} {...off(busy)}><Play size={14} aria-hidden="true" />{busy ? l(['Running…', 'يعمل…']) : l(['See what your version does', 'شاهد ما تفعله نسختك'])}</button>
          )}
        </Feedback>
      )}
      {locked && (
        <Feedback ok={!!state?.ok} title={reveal ? ['The answer', 'الإجابة'] : state?.other ? ['Correct: a different answer that also works', 'صحيح: إجابة مختلفة وتعمل أيضًا'] : undefined}>
          <ul className="space-y-2">
            {ex.gaps.map((g, i) => <li key={i}><code className="ic me-2">{g.a[0]}</code><Rich t={g.why} /></li>)}
          </ul>
          <div className="rounded-xl bg-black/35 p-3"><p className="mb-1 text-xs text-dim">{l(['The program prints', 'يطبع البرنامج'])}</p><OutText s={ex.out} className="text-[0.86rem]" /></div>
        </Feedback>
      )}
    </form>
  );
}

/* ------------------------------------------------------------------ find the broken line */
export function BugEx({ ex, onAnswer }: ExProps<BugHunt>) {
  const l = useL();
  const [picked, setPicked] = useState<number[]>([]);
  const r = useRunner(ex.lang);
  const found = picked.includes(ex.line);
  const last = picked[picked.length - 1];
  const broken = ex.code.split('\n')[ex.line - 1]!;
  return (
    <>
      <p className="mt-2 text-sm text-mute">{l(['Click the line that has to change.', 'اضغط على السطر الذي يجب تغييره.'])}</p>
      <div className="mt-3 overflow-hidden rounded-xl border border-line bg-black/30">
        <CodeLines
          code={ex.code}
          lang={ex.lang}
          mark={(n) => (picked.includes(n) ? (n === ex.line ? 'bg-ok/14' : 'bg-bad/12') : undefined)}
          onLine={found ? undefined : (n) => { if (!picked.includes(n) && ex.code.split('\n')[n - 1]!.trim()) { setPicked([...picked, n]); onAnswer(n === ex.line); } }}
        />
      </div>
      <Actions>
        {!found && (
          <button type="button" className="btn btn-soft btn-sm" onClick={() => (r.busy ? r.stop() : void r.start(ex.code, { stdin: ex.stdin }))}>
            {r.busy ? <Square size={14} aria-hidden="true" /> : <Play size={14} aria-hidden="true" />}
            {r.busy ? l(['Stop', 'أوقف']) : l(['Run it to collect a clue', 'شغّله لتحصل على دليل'])}
          </button>
        )}
        {found && <Again onClick={() => { setPicked([]); r.clear(); }} />}
      </Actions>
      {r.busy && <Waiting status={r.status} className="mt-3 text-sm" />}
      {r.res && !found && (
        <div className="mt-3 space-y-2">
          {r.res.out && <div className="rounded-xl bg-black/35 p-3"><p className="mb-1 text-xs text-dim">{l(['It prints', 'يطبع'])}</p><OutText s={r.res.out} className="text-[0.86rem]" /></div>}
          {r.res.problem ? <ProblemBox p={r.res.problem} lang={ex.lang} /> : <p className="text-sm text-mute">{l(['No error message: the program runs, but its result is wrong. Compare what it prints with what it should print.', 'لا توجد رسالة خطأ: البرنامج يعمل لكن نتيجته خاطئة. قارن ما يطبعه بما ينبغي أن يطبعه.'])}</p>}
        </div>
      )}
      {last !== undefined && (found
        ? (
          <Feedback ok title={[`Yes, line ${ex.line}`, `نعم، السطر ${ex.line}`]}>
            <Why t={ex.why} />
            <div className="code scroll-x rounded-xl bg-black/35 py-2 text-[0.86rem]">
              <div className="min-w-max whitespace-pre bg-bad/12 px-3 text-bad">− {broken}</div>
              <div className="min-w-max whitespace-pre bg-ok/12 px-3 text-ok">+ {ex.fix}</div>
            </div>
            <div className="rounded-xl bg-black/35 p-3"><p className="mb-1 text-xs text-dim">{l(['Once fixed, it prints', 'بعد الإصلاح يطبع'])}</p><OutText s={ex.out} className="text-[0.86rem]" /></div>
          </Feedback>
        )
        : <Feedback key={last} ok={false}><p>{l([`Line ${last} does its job. Ask of each line: what is it supposed to do, and does it really do that? Running the program often points at the right place.`, `السطر ${last} يؤدي عمله. اسأل عن كل سطر: ماذا يُفترض أن يفعل، وهل يفعله حقًا؟ تشغيل البرنامج كثيرًا ما يدلّك على المكان الصحيح.`])}</p></Feedback>)}
    </>
  );
}

/* ------------------------------------------------------------------ write code */
export function WriteEx({ ex, id, keep, onAnswer }: ExProps<Write>) {
  const l = useL();
  const [code, setCode] = useState(() => (keep ? draftOf(id) : null) ?? ex.start);
  const [verdict, setVerdict] = useState<{ ok: boolean; r: RunResult } | null>(null);
  const [hint, setHint] = useState(false);
  const [solution, setSolution] = useState(false);
  const r = useRunner(ex.lang);
  const check = async () => {
    setVerdict(null);
    const res = await r.start(code, { stdin: ex.stdin });
    if (!res) return;
    const ok = !res.problem && normaliseOut(res.out) === normaliseOut(ex.out);
    setVerdict({ ok, r: res });
    onAnswer(ok);
  };
  const rows = Math.max(5, Math.min(18, Math.max(ex.start.split('\n').length, ex.solution.split('\n').length) + 1));
  const side: ReactNode = (
    <div className="rounded-xl bg-black/35 p-3">
      <p className="mb-1 text-xs text-dim">{l(['It should print', 'ينبغي أن يطبع'])}</p>
      <OutText s={ex.out} className="text-[0.86rem]" />
      {ex.stdin && <p className="mt-2 text-xs text-dim">{l(['The checker types:', 'يكتب المدقّق:'])} {ex.stdin.map((s, i) => <code key={i} className="ic me-1">{s}</code>)}</p>}
    </div>
  );
  return (
    <>
      <div className="mt-4 overflow-hidden rounded-xl border border-line-2 bg-black/40" style={{ height: `${rows * 1.62 + 1}rem` }}>
        <Suspense fallback={<Waiting className="p-4 text-sm" />}>
          <Editor value={code} lang={ex.lang} label={l(['Your code', 'شيفرتك'])} onChange={(v) => { setCode(v); if (keep) keepDraft(id, v); }} onRun={() => void check()} mark={verdict?.r.problem && verdict.r.problem.line > 0 ? { line: verdict.r.problem.line, kind: 'bad' } : null} />
        </Suspense>
      </div>
      <div className="mt-3">{side}</div>
      <Actions>
        <button type="button" className="btn btn-tint btn-sm" onClick={() => (r.busy ? r.stop() : void check())}>
          {r.busy ? <Square size={14} aria-hidden="true" /> : <Play size={14} aria-hidden="true" />}
          {r.busy ? l(['Stop', 'أوقف']) : l(['Run and check', 'شغّل وتحقق'])}
        </button>
        <button type="button" className="btn btn-soft btn-sm" aria-expanded={hint} onClick={() => setHint(!hint)}><Lightbulb size={14} aria-hidden="true" />{l(['Hint', 'تلميح'])}</button>
        {(solution || hint || verdict) && <button type="button" className="btn btn-soft btn-sm" aria-expanded={solution} onClick={() => setSolution(!solution)}>{solution ? l(['Hide the solution', 'أخفِ الحل']) : l(['Show a solution', 'اعرض حلًا'])}</button>}
        <ResetCode hide code={code} start={ex.start} onCode={(v) => { setCode(v); if (keep) keepDraft(id, v === ex.start ? null : v); setVerdict(null); r.clear(); }} />
      </Actions>
      {r.busy && <Waiting status={r.status} className="mt-3 text-sm" />}
      {hint && <p className="mt-3 flex gap-2 rounded-xl border border-orange/30 bg-orange/8 p-3.5 text-[0.95rem]"><Lightbulb size={17} aria-hidden="true" className="mt-1 shrink-0 text-orange" /><span><Rich t={ex.hint} /></span></p>}
      {verdict && (
        <Feedback ok={verdict.ok}>
          {verdict.ok ? <Why t={ex.why} /> : <Verdict r={verdict.r} want={ex.out} lang={ex.lang} />}
        </Feedback>
      )}
      {solution && (
        <div className="mt-4 overflow-hidden rounded-xl border border-line bg-black/30">
          <p className="border-b border-line px-4 py-2 text-sm text-mute">{l(['One possible solution', 'أحد الحلول الممكنة'])}</p>
          <CodeLines code={ex.solution} lang={ex.lang} />
          <p className="border-t border-line px-4 py-3 text-[0.95rem]"><Rich t={ex.why} /></p>
        </div>
      )}
    </>
  );
}
