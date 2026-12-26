import { CircleCheck, ExternalLink, Info, Lightbulb, ListTree, Play, Square, TextCursorInput, Trash2 } from 'lucide-react';
import { type FormEvent, Suspense, lazy, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { useSearchParams } from 'react-router';
import type { ProgLang } from '../content/dsl.ts';
import { DRILLS, EXAMPLES } from '../content/playground.ts';
import { type RealRun, hasRealJava, runRealJava } from '../engine/java/remote.ts';
import { normaliseOut } from '../engine/run.ts';
import type { RunResult } from '../engine/trace.ts';
import { Charts, CodeLines, JavaElsewhere, OutText, ProblemBox, ResetCode, useRunner } from '../learn/Code.tsx';
import { Waiting } from '../learn/LiveTrace.tsx';
import { StepPlayer } from '../learn/StepPlayer.tsx';
import { difference } from '../lib/difference.ts';
import { gently } from '../lib/focus.ts';
import { useL, useTitle } from '../lib/i18n.tsx';
import { actions, draftOf, keepDraft, useProgress } from '../lib/store.ts';
import { Rich } from '../ui/Text.tsx';
import { Bit, CopyBtn, LangMark, cx, off } from '../ui/kit.tsx';

const Editor = lazy(() => import('../learn/Editor.tsx'));
const decode = (s: string | null): string | null => {
  if (!s) return null;
  try {
    return new TextDecoder().decode(Uint8Array.from(atob(s), (c) => c.charCodeAt(0))).replace(/\r\n?/g, '\n');
  } catch {
    return null;
  }
};

function AboutJava() {
  const l = useL();
  const [open, setOpen] = useState(false);
  return (
    <div className="border-b border-line bg-orange/6 px-4 py-2.5 text-[0.92rem] text-[#dcdce5]">
      <div className="flex items-start gap-2.5">
        <Info size={17} aria-hidden="true" className="mt-0.5 shrink-0 text-orange" />
        <div className="min-w-0 flex-1">
          <p>{l(['This runs in a step tracer written for this site, not in a real Java compiler or JVM.', 'يعمل هذا في متتبّع خطوات كُتب لهذا الموقع، وليس في مترجم جافا أو JVM حقيقيين.'])}{' '}
            <button type="button" className="link" aria-expanded={open} onClick={() => setOpen(!open)}>{open ? l(['Less', 'أقل']) : l(['What is the difference?', 'ما الفرق؟'])}</button>
          </p>
          {open && (
            <div className="mt-2 space-y-2 text-mute">
              <p>{l(['A browser cannot start a JVM. So this page contains a small interpreter that understands the Java taught here: variables, control flow, arrays, strings, methods, classes, inheritance, exceptions, the common collections, lambdas and streams. It checks types and carries out each line, so its results come from your code and are not prepared in advance. It was compared with JDK 25 on every Java program in the lessons.', 'لا يستطيع المتصفح تشغيل JVM. لذلك تحتوي هذه الصفحة على مفسّر صغير يفهم ما يُدرَّس هنا من جافا: المتغيرات والتحكم في التدفق والمصفوفات والنصوص والدوال والأصناف والوراثة والاستثناءات والمجموعات الشائعة وLambda والتدفقات. يفحص الأنواع وينفّذ كل سطر، فنتائجه تأتي من شيفرتك وليست مُعدّة مسبقًا. وقد قورن مع JDK 25 على كل برامج جافا الموجودة في الدروس.'])}</p>
              <p>{l(['It does not cover the whole library: no files, network, windows or outside packages. When it meets something it does not know, it says so. Copy the code and run it on a real JVM then.', 'لا يغطي المكتبة كاملة: لا ملفات ولا شبكة ولا نوافذ ولا حزم خارجية. وعندما يصادف شيئًا لا يعرفه فإنه يخبرك بذلك، وعندها انسخ الشيفرة وشغّلها على JVM حقيقية.'])}</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export default function Playground() {
  const l = useL();
  const [q, setQ] = useSearchParams();
  const lang: ProgLang = q.get('lang') === 'java' ? 'java' : 'python';
  const drill = DRILLS[lang].find((d) => d.id === q.get('do'));
  const first = EXAMPLES[lang][0]!;
  const sample = EXAMPLES[lang].find((e) => e.id === q.get('ex'));
  const linked = useMemo(() => decode(q.get('code')), [q]);
  const start = drill?.ex.start ?? sample?.code ?? linked ?? first.code;
  // Where the learner's code is kept: one program of their own per language, and one per exercise. Examples open fresh every
  // time, and a program that comes with a link replaces their own one only once they change it.
  const place = drill ? `play:${drill.id}` : sample ? null : lang;
  const opened = () => (place && (drill || linked === null) ? draftOf(place) : null) ?? start;
  const [code, setCode] = useState(opened);
  const [typed, setTyped] = useState<string[]>([]);
  const [line, setLine] = useState('');
  const [view, setView] = useState<'run' | 'steps'>('run');
  const [tab, setTab] = useState<'code' | 'result'>('code');
  const [trace, setTrace] = useState<{ r: RunResult; code: string } | null>(null);
  const [verdict, setVerdict] = useState<boolean | null>(null);
  const [hint, setHint] = useState(false);
  const [sol, setSol] = useState(false);
  /** The answer of the real Java server, or 'busy' while it is on its way. */
  const [real, setReal] = useState<RealRun | 'busy' | null>(null);
  const asked = useRef(0);
  const r = useRunner(lang);
  const inputRef = useRef<HTMLInputElement>(null);
  const stepper = useRef<HTMLDivElement>(null);
  const solved = useProgress((p) => p.ex);
  useTitle(['Playground', 'المختبر']);

  // A new example, exercise or language: start clean.
  const key = `${lang}|${q.get('do')}|${q.get('ex')}|${q.get('code')}`;
  const [shown, setShown] = useState(key);
  if (shown !== key) {
    setShown(key);
    setCode(opened());
    setTyped([]);
    setTrace(null);
    setVerdict(null);
    setHint(false);
    setSol(false);
    setReal(null);
    setTab('code');
  }
  const ran = useRef(key);
  useLayoutEffect(() => {
    if (ran.current === key) return;
    ran.current = key;
    asked.current++;
    r.clear();
  }, [key, r]);
  useEffect(() => {
    if (r.res?.needsInput) inputRef.current?.focus();
  }, [r.res]);

  const go = async (lines: string[], steps = view === 'steps') => {
    setTyped(lines);
    setVerdict(null);
    asked.current++;
    setReal(null);
    setTab('result');
    if (!lines.length) setTrace(null);
    const check = drill?.ex;
    const res = await r.start(code, check ? { stdin: check.stdin ?? [], trace: steps } : { stdin: lines, interactive: true, trace: steps });
    if (!res) return;
    if (steps) setTrace({ r: res, code });
    if (check) {
      const ok = !res.problem && normaliseOut(res.out) === normaliseOut(check.out);
      setVerdict(ok);
      actions.answer(`play:${drill.id}`, ok);
    }
  };
  /** The real Java server cannot ask back, so it gets the lines that were typed for the tracer. */
  const lines = drill?.ex.stdin ?? typed;
  const goReal = async () => {
    const me = ++asked.current;
    setReal('busy');
    setTab('result');
    const answer = await runRealJava(code, lines.join('\n'));
    // Meanwhile the learner may have opened another program or cleared the console.
    if (asked.current === me) setReal(answer);
  };
  const send = (e: FormEvent) => {
    e.preventDefault();
    const next = [...typed, line];
    setLine('');
    void go(next);
  };
  const swap = (k: ProgLang) => setQ(k === 'java' ? { lang: 'java' } : {}, { preventScrollReset: true });
  const res = r.res;
  const waiting = !!res?.needsInput && !r.busy;
  const blank = !r.busy && !res && !real;
  const stepping = view === 'steps' && !!trace?.r.trace?.steps.length && !waiting && !r.busy;
  useEffect(() => {
    if (stepping) stepper.current?.scrollIntoView({ block: 'nearest', behavior: gently() });
  }, [stepping, trace]);
  const problemLine = res?.problem && res.problem.line > 0 ? { line: res.problem.line, kind: 'bad' as const } : null;

  const picker = 'field min-h-10 w-auto max-w-full truncate py-1.5 pe-2 text-[0.92rem] max-sm:w-[calc(50%-0.3125rem)]';
  // On a phone, Run and “Step through” share one row.
  const act = 'btn max-sm:flex-auto max-sm:px-2.5';
  return (
    <div data-tint={lang} className="mx-auto flex min-h-dvh w-[min(100%-1.5rem,100rem)] flex-col pb-4 pt-24">
      <h1 className="sr-only">{l(['Playground', 'المختبر'])}</h1>
      <div className="flex flex-wrap items-center gap-2.5 pb-3">
        <div role="group" aria-label={l(['Language', 'اللغة'])} className="flex rounded-xl border border-line bg-black/30 p-1">
          {(['python', 'java'] as const).map((k) => (
            <button key={k} type="button" aria-pressed={lang === k} onClick={() => swap(k)} className={cx('flex min-h-9 items-center gap-2 rounded-lg px-3 text-[0.95rem] transition-colors', lang === k ? 'bg-white/14 text-fg' : 'text-mute hover:text-fg')}>
              <LangMark lang={k} className="h-5 w-5" />{k === 'python' ? l(['Python', 'بايثون']) : l(['Java', 'جافا'])}
            </button>
          ))}
        </div>
        <select aria-label={l(['Load an example', 'حمّل مثالًا'])} className={picker} value={sample?.id ?? ''} onChange={(e) => setQ({ ...(lang === 'java' ? { lang } : {}), ...(e.target.value ? { ex: e.target.value } : {}) })}>
          <option className="bg-slate" value="">{sample ? l(['Back to my own code', 'العودة إلى شيفرتي']) : l(['Examples', 'أمثلة'])}</option>
          {EXAMPLES[lang].map((e) => <option className="bg-slate" key={e.id} value={e.id}>{l(e.title)}</option>)}
        </select>
        <select aria-label={l(['Choose an exercise', 'اختر تمرينًا'])} className={picker} value={drill?.id ?? ''} onChange={(e) => setQ({ ...(lang === 'java' ? { lang } : {}), ...(e.target.value ? { do: e.target.value } : {}) })}>
          <option className="bg-slate" value="">{drill ? l(['Back to my own code', 'العودة إلى شيفرتي']) : l(['Exercises', 'تمارين'])}</option>
          {DRILLS[lang].map((d, i) => <option className="bg-slate" key={d.id} value={d.id}>{i + 1}. {l(d.title)}{solved[`play:${d.id}`]?.ok ? ' ✓' : ''}</option>)}
        </select>
        <div className="ms-auto flex items-center gap-1.5">
          <ResetCode key={key} code={code} start={start} more={!blank} onCode={(v) => { if (place && v !== code) keepDraft(place, v === start ? null : v); setCode(v); setTrace(null); setVerdict(null); r.clear(); }} />
          <CopyBtn text={code} label={['Copy code', 'انسخ الشيفرة']} />
        </div>
      </div>

      {drill && (
        <section className="panel lit mb-3 rounded-2xl p-4 md:p-5">
          <div className="flex items-start gap-4">
            <Bit on={!!solved[`play:${drill.id}`]?.ok} className="mt-1" />
            <div className="min-w-0 flex-1">
              <h2 className="text-xl"><Rich t={drill.title} /></h2>
              <p className="mt-1.5 max-w-[80ch] text-[#d3d3dc]"><Rich t={drill.ex.q} /></p>
              <div className="mt-3 flex flex-wrap items-start gap-3">
                <div className="min-w-48 rounded-xl bg-black/35 px-3.5 py-2.5"><p className="text-xs text-dim">{l(['It should print', 'ينبغي أن يطبع'])}</p><OutText s={drill.ex.out} className="text-[0.86rem]" /></div>
                {drill.ex.stdin && <div className="rounded-xl bg-black/35 px-3.5 py-2.5"><p className="text-xs text-dim">{l(['The checker types', 'يكتب المدقّق'])}</p><pre className="code text-[0.86rem]">{drill.ex.stdin.join('\n')}</pre></div>}
              </div>
              <div className="mt-3 flex flex-wrap gap-2">
                <button type="button" className="btn btn-soft btn-sm" aria-expanded={hint} onClick={() => setHint(!hint)}><Lightbulb size={15} aria-hidden="true" />{l(['Hint', 'تلميح'])}</button>
                <button type="button" className="btn btn-soft btn-sm" aria-expanded={sol} onClick={() => setSol(!sol)}>{sol ? l(['Hide the solution', 'أخفِ الحل']) : l(['Show a solution', 'اعرض حلًا'])}</button>
              </div>
              {hint && <p className="mt-3 text-[0.97rem] text-orange"><Rich t={drill.ex.hint} /></p>}
              {sol && <div className="mt-3 rounded-xl border border-line bg-black/35"><CodeLines code={drill.ex.solution} lang={lang} /><p className="border-t border-line px-4 py-3 text-[0.95rem]"><Rich t={drill.ex.why} /></p></div>}
            </div>
          </div>
        </section>
      )}

      <div role="tablist" aria-label={l(['View', 'العرض'])} className="mb-2 flex gap-1.5 lg:hidden">
        {(['code', 'result'] as const).map((k) => <button key={k} type="button" role="tab" aria-selected={tab === k} className="chip flex-1 justify-center" onClick={() => setTab(k)}>{k === 'code' ? l(['Code', 'الشيفرة']) : l(['Result', 'النتيجة'])}</button>)}
      </div>

      <div className="grid flex-1 gap-3 lg:min-h-[32rem] lg:grid-cols-[1.15fr_1fr]">
        <section aria-label={l(['Code', 'الشيفرة'])} className={cx('panel flex min-w-0 flex-col overflow-hidden rounded-2xl', tab !== 'code' && 'max-lg:hidden')}>
          <div className="flex h-11 items-center border-b border-line px-4 font-mono text-sm text-mute"><span className="ltr">{lang === 'python' ? 'main.py' : 'Main.java'}</span><span className="ms-auto hidden font-sans text-xs text-dim sm:block">{l(['Ctrl + Enter runs it. Escape, then Tab, leaves the editor.', 'Ctrl + Enter للتشغيل. واضغط Escape ثم Tab للخروج من المحرر.'])}</span></div>
          {/* Below lg: as high as the rest of the screen, so that Run is in sight without scrolling. */}
          <div className="relative min-h-[max(14rem,calc(100dvh-26rem))] flex-1 lg:min-h-0">
            <div className="absolute inset-0"><Suspense fallback={<Waiting className="p-5" />}><Editor key={key} value={code} lang={lang} label={l(['Code editor', 'محرر الشيفرة'])} onChange={(v) => { setCode(v); if (place) keepDraft(place, v); setVerdict(null); }} onRun={() => void go([])} mark={problemLine} /></Suspense></div>
          </div>
          <div className="flex flex-wrap items-center gap-2 border-t border-line p-2.5">
            {r.busy
              ? <button type="button" className={cx(act, 'btn-main')} onClick={r.stop}><Square size={16} fill="currentColor" aria-hidden="true" />{l(['Stop', 'أوقف'])}</button>
              : <button type="button" className={cx(act, 'btn-main')} onClick={() => { setView('run'); void go([], false); }}><Play size={16} fill="currentColor" aria-hidden="true" />{drill ? l(['Run and check', 'شغّل وتحقق']) : lang === 'java' ? l(['Run in the tracer', 'شغّل في المتتبّع']) : l(['Run', 'شغّل'])}</button>}
            <button type="button" className={cx(act, 'btn-soft')} onClick={() => { setView('steps'); void go([], true); }} {...off(r.busy)}><ListTree size={16} aria-hidden="true" />{l(['Step through', 'نفّذ خطوة بخطوة'])}</button>
            {lang === 'java' && hasRealJava && <button type="button" className={cx(act, 'btn-tint')} onClick={() => void goReal()} {...off(real === 'busy')}>{l(['Run on a real JVM', 'شغّل على JVM حقيقية'])}</button>}
            {lang === 'java' && <a href="https://dev.java/playground/" target="_blank" rel="noreferrer" className={cx(act, 'text-mute hover:text-fg')} onClick={() => void navigator.clipboard?.writeText(code)}>{l(['Copy and open dev.java', 'انسخ وافتح dev.java'])}<ExternalLink size={15} aria-hidden="true" /></a>}
          </div>
        </section>

        <section aria-label={l(['Result', 'النتيجة'])} className={cx('panel flex min-w-0 flex-col overflow-hidden rounded-2xl', tab !== 'result' && 'max-lg:hidden')}>
          <div className="flex h-11 items-center gap-2 border-b border-line px-4 text-sm text-mute">
            {l(['Console', 'الشاشة'])}
            <button type="button" className="icon-btn ms-auto h-9 w-9" aria-label={l(['Clear the console', 'امسح الشاشة'])} title={l(['Clear the console', 'امسح الشاشة'])} onClick={() => { asked.current++; r.clear(); setTrace(null); setVerdict(null); setReal(null); }} {...off(blank)}><Trash2 size={16} aria-hidden="true" /></button>
          </div>
          {lang === 'java' && <AboutJava />}
          <div className="min-h-56 flex-1 space-y-3 overflow-y-auto bg-black/40 p-4" aria-live="polite" onClick={() => waiting && inputRef.current?.focus()}>
            {blank && <p className="text-dim">{lang === 'python' ? l(['Press Run. Your code runs on a real Python, inside this browser tab. The first start downloads it (about 14 MB), later ones are quick.', 'اضغط «شغّل». تعمل شيفرتك على بايثون حقيقية داخل تبويب المتصفح هذا. التشغيل الأول ينزّلها (نحو 14 ميغابايت) وما بعده سريع.']) : l(['Press “Run in the tracer” to see the output, or “Step through” to watch every line.', 'اضغط «شغّل في المتتبّع» لترى الإخراج، أو «نفّذ خطوة بخطوة» لتشاهد كل سطر.'])}</p>}
            {(res?.out || r.live) && <OutText s={res?.out ?? r.live} />}
            <Charts images={res?.images} />
            {waiting && (
              <form onSubmit={send} className="flex items-center gap-2">
                <TextCursorInput size={17} aria-hidden="true" className="shrink-0 text-orange" />
                <input ref={inputRef} dir="auto" value={line} onChange={(e) => setLine(e.target.value)} aria-label={l(['Type what the program asks for', 'اكتب ما يطلبه البرنامج'])} placeholder={l(['The program is waiting. Type here, then press Enter.', 'البرنامج ينتظر. اكتب هنا ثم اضغط Enter.'])} className="field min-h-10 py-1 font-mono text-[0.9rem]" />
                <button type="submit" className="btn btn-tint btn-sm">{l(['Send', 'أرسل'])}</button>
              </form>
            )}
            {r.busy && <Waiting status={r.status} className="text-sm" />}
            {res && !res.out && !res.problem && !res.images && !waiting && <p className="text-mute">{l(['The program finished without printing anything.', 'انتهى البرنامج دون طباعة أي شيء.'])}</p>}
            {res?.problem && <ProblemBox p={res.problem} lang={lang} />}
            {verdict === true && <p role="status" className="flex items-center gap-2.5 rounded-xl border border-ok/35 bg-ok/10 p-3.5"><CircleCheck size={19} className="shrink-0 text-ok" aria-hidden="true" /><span><strong>{l(['Solved.', 'أحسنت، الحل صحيح.'])}</strong> <Rich t={drill!.ex.why} /></span></p>}
            {verdict === false && !res?.problem && <p role="status" className="rounded-xl border border-bad/35 bg-bad/8 p-3.5">{l(['It runs, but the output is not the expected one yet.', 'يعمل البرنامج لكن الإخراج ليس المطلوب بعد.'])}{!!res?.out.trim() && <>{' '}<Rich t={difference(normaliseOut(res.out), normaliseOut(drill!.ex.out))} /></>}</p>}
            {real === 'busy' && <Waiting status={['Running on the configured Java server…', 'يعمل على خادم جافا المُعدّ…']} className="text-sm" />}
            {real && real !== 'busy' && ('problem' in real
              ? <p role="alert" className="rounded-xl border border-bad/35 bg-bad/8 p-3.5">{l(real.problem)}</p>
              : <div><p className="mb-1 text-xs text-dim">{l(['From the real JVM', 'من JVM الحقيقية'])}</p><pre className="code whitespace-pre-wrap break-words">{real.output || l(['The program finished without printing anything.', 'انتهى البرنامج دون طباعة أي شيء.'])}</pre>{!lines.length && /\bSystem\s*\.\s*in\b/.test(code) && <p className="mt-2 text-mute">{l(['This program asks for input. Run it in the tracer first and answer there, then the real JVM gets the same lines.', 'يطلب هذا البرنامج إدخالًا. شغّله في المتتبّع أولًا وأجب هناك، وعندها تصل الأسطر نفسها إلى JVM الحقيقية.'])}</p>}</div>)}
          </div>
          {lang === 'java' && res?.problem?.kind !== 'unsupported' && <div className="border-t border-line px-4 py-2.5 text-[0.92rem]"><JavaElsewhere /></div>}
        </section>
      </div>
      {stepping && trace?.r.trace && <div ref={stepper} className="mt-3"><StepPlayer key={trace.code} trace={trace.r.trace} code={trace.code} lang={lang} problem={trace.r.problem} tall /></div>}
    </div>
  );
}
