import { ExternalLink, Eye, EyeOff, Lightbulb, Play, RotateCcw, Square, Undo2 } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { type ReactNode, useEffect, useMemo, useRef, useState } from 'react';
import { Link } from 'react-router';
import type { Block, CodeLang, Loc, ProgLang } from '../content/dsl.ts';
import { type Job, run } from '../engine/run.ts';
import type { Problem, RunResult } from '../engine/trace.ts';
import { tokenize } from '../lib/highlight.ts';
import { useL } from '../lib/i18n.tsx';
import { Rich } from '../ui/Text.tsx';
import { CopyBtn, LangMark, cx, off } from '../ui/kit.tsx';

const LANG_NAME: Record<CodeLang, Loc> = { python: ['Python', 'بايثون'], java: ['Java', 'جافا'], shell: ['Terminal', 'الطرفية'], text: ['Text', 'نص'] };

/** One highlighted line, without its number. */
export function CodeLine({ code, lang, i }: { code: string; lang: CodeLang; i: number }) {
  const line = tokenize(code, lang)[i] ?? [];
  return <>{line.length ? line.map((t, k) => (t.k ? <span key={k} className={t.k}>{t.s}</span> : t.s)) : '\u200b'}</>;
}

/** Highlighted code with line numbers. `mark` colours lines; `onLine` makes lines clickable. */
export function CodeLines({ code, lang, mark, onLine, hasNote, label, bare }: { bare?: boolean; code: string; lang: CodeLang; mark?: (line: number) => string | undefined; onLine?: (line: number) => void; hasNote?: (line: number) => boolean; label?: string }) {
  const lines = useMemo(() => tokenize(code, lang), [code, lang]);
  const numbered = lang !== 'text' && lang !== 'shell' && lines.length > 1 && !bare;
  return (
    <div className={cx('code scroll-x', !bare && 'py-3')} role={label ? 'group' : undefined} aria-label={label}>
      <div className="min-w-max">
        {lines.map((_, i) => {
          const n = i + 1;
          const row = (
            <>
              {numbered && (
                <span aria-hidden="true" className={cx('sticky start-0 inline-block w-11 shrink-0 select-none pe-4 text-right text-[0.8em] tabular-nums', hasNote?.(n) ? 'text-tint' : 'text-[#7e7e8e]')}>
                  {hasNote?.(n) ? <span className="me-1 inline-block h-1.5 w-1.5 -translate-y-0.5 rounded-full bg-tint" /> : null}
                  {n}
                </span>
              )}
              <span className={cx('whitespace-pre', bare ? 'px-1' : 'pe-3', !numbered && !bare && 'ps-4')}>
                <CodeLine code={code} lang={lang} i={i} />
              </span>
            </>
          );
          const cls = cx('flex w-full items-baseline text-left transition-colors duration-200', mark?.(n));
          return onLine && (!hasNote || hasNote(n)) ? (
            <button key={i} type="button" className={cx(cls, 'hover:bg-white/5')} onClick={() => onLine(n)}>
              {row}
            </button>
          ) : (
            <div key={i} className={cls}>
              {row}
            </div>
          );
        })}
      </div>
    </div>
  );
}

/** Output text; what the user typed (between ‹ and ›) is set apart from what the program printed. */
export function OutText({ s, className }: { s: string; className?: string }) {
  const parts = s.split(/‹([^›]*)›/g);
  return (
    <pre className={cx('code scroll-x whitespace-pre-wrap break-words', className)}>
      {parts.map((p, i) => (i % 2 ? <span key={i} className="rounded bg-orange/15 px-1 text-orange">{p || ' '}</span> : p))}
    </pre>
  );
}

/** What a program drew with Matplotlib. */
export function Charts({ images }: { images?: string[] | undefined }) {
  const l = useL();
  if (!images?.length) return null;
  return (
    <div className="grid gap-3">
      {images.map((png, i) => (
        <img key={i} src={`data:image/png;base64,${png}`} alt={l(['Chart drawn by the program', 'مخطط رسمه البرنامج'])} className="h-auto w-full max-w-xl rounded-xl bg-white p-2" />
      ))}
    </div>
  );
}

export function ProblemBox({ p, lang }: { p: Problem; lang: ProgLang }) {
  const l = useL();
  const title: Loc =
    p.kind === 'compile' ? (lang === 'java' ? ['Found before running: Java would refuse to compile this', 'اكتُشف قبل التشغيل: سترفض جافا ترجمة هذا'] : ['Found before running: Python could not read this', 'اكتُشف قبل التشغيل: لم تستطع بايثون قراءة هذا'])
    : p.kind === 'runtime' ? ['The program started, then failed', 'بدأ البرنامج ثم فشل']
    : p.kind === 'unsupported' ? ['Valid Java, but beyond this tracer', 'شيفرة جافا صحيحة، لكنها خارج قدرة هذا المتتبّع']
    : /too long/.test(p.msg) ? ['Stopped: it ran for too long', 'توقف: طال التنفيذ أكثر من اللازم']
    : /too much output/.test(p.msg) ? ['Stopped: it printed too much', 'توقف: طبع البرنامج أكثر من اللازم']
    : ['Stopped', 'توقف'];
  return (
    <div role="alert" className={cx('rounded-xl border p-3.5 text-[0.95rem]', p.kind === 'unsupported' || p.kind === 'limit' ? 'border-orange/35 bg-orange/8' : 'border-bad/35 bg-bad/8')}>
      <p className="font-semibold text-fg">
        {l(title)}
        {p.line > 0 && <span className="font-normal text-mute">{l([` · line ${p.line}`, ` · السطر ${p.line}`])}</span>}
      </p>
      {p.kind !== 'limit' && <pre className="code scroll-x mt-2 whitespace-pre-wrap break-words text-[0.82rem] text-mute">{p.msg}</pre>}
      <p className="mt-2 flex gap-2 text-[#dcdce5]">
        <Lightbulb size={17} aria-hidden="true" className="mt-1 shrink-0 text-orange" />
        <span><Rich t={p.help} /></span>
      </p>
      {p.kind === 'unsupported' && <JavaElsewhere className="mt-2" />}
    </div>
  );
}

/** Where to run real Java. dev.java is Oracle's own site for learners. */
export function JavaElsewhere({ className }: { className?: string }) {
  const l = useL();
  return (
    <a href="https://dev.java/playground/" target="_blank" rel="noreferrer" className={cx('link inline-flex items-center gap-1.5', className)}>
      {l(['Run it on a real JVM in the dev.java playground', 'شغّله على JVM حقيقية في مختبر dev.java'])}
      <ExternalLink size={14} aria-hidden="true" />
    </a>
  );
}

const IDLE: { busy: boolean; status: Loc | null; live: string; res: RunResult | null } = { busy: false, status: null, live: '', res: null };

/** Runs code in place and shows what really happened. Asks for input lines as the program needs them. */
export function useRunner(lang: ProgLang) {
  const [state, setState] = useState(IDLE);
  const job = useRef<Job | null>(null);
  /** Counts the runs. Messages from an earlier run, or from one whose result nobody waits for any more, are ignored. */
  const turn = useRef(0);
  const luck = useRef(42);
  const drop = () => {
    turn.current++;
    job.current?.stop();
    job.current = null;
  };
  useEffect(() => () => drop(), []);
  const start = async (code: string, o: { stdin?: string[]; files?: Record<string, string>; interactive?: boolean; seed?: number; trace?: boolean } = {}): Promise<RunResult | null> => {
    drop();
    const me = turn.current;
    // While a program is replayed to feed it one more line, keep showing the old output instead of flickering.
    const replay = (o.stdin?.length ?? 0) > 0 && o.interactive;
    // Programs that throw dice should not always throw the same ones. A replay has to, though.
    if (!replay) luck.current = Math.floor(Math.random() * 1e9);
    setState((s) => ({ busy: true, status: null, live: '', res: replay ? s.res : null }));
    job.current = run(lang, code, {
      ...o,
      seed: o.seed ?? luck.current,
      // The first status arrives while run() is still working, so this must not look at job.current.
      onStatus: (status) => turn.current === me && setState((s) => ({ ...s, status })),
      onOut: (c) => turn.current === me && !replay && setState((s) => ({ ...s, live: s.live + c })),
    });
    const res = await job.current.result;
    if (turn.current !== me) return null;
    job.current = null;
    setState({ busy: false, status: null, live: '', res });
    return res;
  };
  return { ...state, start, stop: () => job.current?.stop(), clear: () => { drop(); setState(IDLE); } };
}

/**
 * Puts the program back to how it was at the start. Pressed by mistake? Then the same button brings the learner's code
 * back. `more`: something besides the code has to be reset, such as old output. `hide`: only show it when it has work.
 */
export function ResetCode({ code, start, onCode, more, hide }: { code: string; start: string; onCode: (code: string) => void; more?: boolean; hide?: boolean }) {
  const l = useL();
  const [mine, setMine] = useState<string | null>(null);
  const undo = mine !== null && code === start;
  const idle = code === start && !undo && !more;
  if (hide && idle) return null;
  return (
    <button type="button" className="btn btn-soft btn-sm" onClick={() => { setMine(code === start ? null : code); onCode(undo ? mine : start); }} {...off(idle)}>
      {undo ? <Undo2 size={15} aria-hidden="true" /> : <RotateCcw size={15} aria-hidden="true" />}
      {undo ? l(['Undo', 'تراجع']) : l(['Reset', 'إعادة ضبط'])}
    </button>
  );
}

export const playgroundLink = (lang: ProgLang, code: string) => `/playground?lang=${lang}&code=${encodeURIComponent(btoa(String.fromCharCode(...new TextEncoder().encode(code))))}`;

type CodeBlockData = Extract<Block, { k: 'code' }>;

export function CodeBlock({ b, children }: { b: CodeBlockData; children?: ReactNode }) {
  const l = useL();
  const notes = b.notes ? Object.keys(b.notes).map(Number).sort((x, y) => x - y) : [];
  const [note, setNote] = useState<number | null>(null);
  const [show, setShow] = useState(false);
  const prog = b.lang === 'python' || b.lang === 'java' ? b.lang : null;
  const r = useRunner(prog ?? 'python');
  const canRun = prog !== null && !b.norun;
  const real = r.res;
  const cur = note !== null ? b.notes?.[note] : undefined;
  // A program can come with more files (a module it imports, a text it reads). Each gets a tab.
  const extra = Object.keys(b.files ?? {});
  const [tab, setTab] = useState<string | null>(null);
  const other = tab !== null ? b.files?.[tab] : undefined;

  return (
    <figure className="panel my-6 overflow-hidden rounded-2xl" data-tint={prog ?? undefined}>
      <figcaption className="flex min-h-12 items-center gap-2 border-b border-line ps-4 pe-1.5 text-sm text-mute">
        {prog && <LangMark lang={prog} className="h-5 w-5 shrink-0" />}
        {/* The path of a file can be longer than a phone is wide: it goes on in the next line instead of pushing the buttons out. */}
        <span className={b.file ? 'ltr min-w-0 py-1 font-mono text-[0.82rem] leading-snug wrap-anywhere' : undefined}>{b.file ?? l(LANG_NAME[b.lang])}</span>
        <span className="ms-auto flex shrink-0 items-center">
          {canRun && (
            <button type="button" className="btn btn-sm text-mute hover:text-fg" onClick={() => (r.busy ? r.stop() : (setShow(false), void r.start(b.code, { stdin: b.stdin, files: b.files, ...(b.out !== undefined ? { seed: 42 } : {}) })))}>
              {r.busy ? <Square size={14} aria-hidden="true" /> : <Play size={14} aria-hidden="true" />}
              {r.busy ? l(['Stop', 'أوقف']) : l(['Run', 'شغّل'])}
            </button>
          )}
          <CopyBtn text={other ?? b.code} />
        </span>
      </figcaption>
      {extra.length > 0 && (
        <div role="tablist" aria-label={l(['Files of this program', 'ملفات هذا البرنامج'])} className="scroll-x flex gap-1 border-b border-line px-2 py-1.5" dir="ltr">
          {[null, ...extra].map((name) => (
            <button key={name ?? ''} type="button" role="tab" aria-selected={tab === name} onClick={() => setTab(name)} className={cx('whitespace-nowrap rounded-lg px-3 py-1.5 font-mono text-[0.82rem] transition-colors', tab === name ? 'bg-white/10 text-fg' : 'text-mute hover:text-fg')}>
              {name ?? b.file ?? (b.lang === 'java' ? 'Main.java' : 'main.py')}
            </button>
          ))}
        </div>
      )}
      {other !== undefined ? (
        <div className="max-h-[26rem] overflow-y-auto">
          <CodeLines key={tab} code={other.replace(/\n$/, '') || ' '} lang={/\.py$/.test(tab!) ? 'python' : /\.java$/.test(tab!) ? 'java' : 'text'} />
        </div>
      ) : (
        <CodeLines code={b.code} lang={b.lang} mark={(n) => (n === note ? 'bg-tint/18' : undefined)} {...(notes.length ? { hasNote: (n: number) => notes.includes(n), onLine: (n: number) => setNote(n === note ? null : n) } : {})} />
      )}

      {notes.length > 0 && other === undefined && (
        <div className="border-t border-line px-4 py-3 text-[0.97rem]">
          {cur ? (
            <motion.p key={note} initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} className="text-[#dcdce5]">
              <span className="me-2 font-semibold text-tint">{l([`Line ${note}`, `السطر ${note}`])}</span>
              <Rich t={cur} />
            </motion.p>
          ) : (
            <button type="button" className="flex items-center gap-2 text-mute transition-colors hover:text-fg" onClick={() => setNote(notes[0]!)}>
              <Lightbulb size={16} aria-hidden="true" className="text-tint" />
              {l(['Explain it line by line', 'اشرحه سطرًا سطرًا'])}
            </button>
          )}
          {cur && notes.length > 1 && (
            <div className="mt-2.5 flex gap-1.5">
              {notes.map((n) => (
                <button key={n} type="button" aria-pressed={n === note} aria-label={l([`Explain line ${n}`, `اشرح السطر ${n}`])} onClick={() => setNote(n)} className={cx('h-7 min-w-7 rounded-lg text-xs tabular-nums transition-colors', n === note ? 'bg-tint text-void' : 'bg-white/8 text-mute hover:text-fg')}>
                  {n}
                </button>
              ))}
            </div>
          )}
        </div>
      )}

      <AnimatePresence initial={false}>
        {(r.busy || real) && (
          <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }} exit={{ height: 0, opacity: 0 }} className="overflow-hidden border-t border-line bg-black/35">
            <div className="space-y-3 px-4 py-3.5" aria-live="polite">
              <p className="text-sm text-dim">{r.busy ? l(r.status ?? ['Running…', 'يعمل الآن…']) : prog === 'java' ? l(['Output, from the step tracer', 'الإخراج من المتتبّع']) : l(['Output, run just now in your browser', 'الإخراج، شُغِّل الآن في متصفحك'])}</p>
              {(real?.out || r.live) && <OutText s={real?.out ?? r.live} />}
              <Charts images={real?.images} />
              {real && !real.out && !real.problem && !real.images && <p className="text-sm text-mute">{l(['The program finished without printing anything.', 'انتهى البرنامج دون طباعة أي شيء.'])}</p>}
              {real?.problem && prog && <ProblemBox p={real.problem} lang={prog} />}
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {b.out !== undefined && !real && !r.busy && (
        <div className="border-t border-line bg-black/25">
          <button type="button" aria-expanded={show} onClick={() => setShow(!show)} className="flex w-full items-center gap-2 px-4 py-3 text-sm text-mute transition-colors hover:text-fg">
            {show ? <EyeOff size={15} aria-hidden="true" /> : <Eye size={15} aria-hidden="true" />}
            {show ? l(['Hide the output', 'أخفِ الإخراج']) : l(['Guess the output, then show it', 'خمّن الإخراج ثم اعرضه'])}
          </button>
          {show && (
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="px-4 pb-4">
              <OutText s={b.out} />
              {b.err && <p className="code mt-1 text-bad">{b.err}</p>}
            </motion.div>
          )}
        </div>
      )}
      {b.norun && (
        <p className="border-t border-line px-4 py-3 text-sm text-mute">
          <Rich t={b.norun} />
        </p>
      )}
      {prog && canRun && !extra.length && (
        <div className="border-t border-line px-4 py-2 text-sm">
          <Link className="text-dim transition-colors hover:text-fg" to={playgroundLink(prog, b.code)}>{l(['Edit it in the playground', 'عدّله في المختبر'])}</Link>
        </div>
      )}
      {children}
    </figure>
  );
}
