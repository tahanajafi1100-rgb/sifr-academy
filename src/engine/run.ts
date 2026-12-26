/** One interface for running code, whatever the language. Everything happens in Web Workers. */
import type { Loc, ProgLang } from '../content/dsl.ts';
import { LIMIT_HELP, explainPython } from './python/explain.ts';
import type { PyReply, PyRequest } from './python/worker.ts';
import type { Problem, RunResult } from './trace.ts';

export interface RunOptions {
  stdin?: string[];
  trace?: boolean;
  /** Stop and ask when the program wants a line that has not been typed yet. */
  interactive?: boolean;
  seed?: number;
  /** Extra files the program can read or import. */
  files?: Record<string, string>;
  /** Python only: end the program after this many milliseconds. Without it, only the learner ends it. */
  patience?: number;
  onOut?: (chunk: string) => void;
  /** May be called before run() has returned. */
  onStatus?: (s: Loc) => void;
}
export interface Job {
  result: Promise<RunResult>;
  stop(): void;
}

const STOPPED: Problem = { kind: 'limit', line: 0, msg: 'Stopped', help: ['You stopped the program.', 'أوقفتَ البرنامج.'] };
const TOO_LONG: Problem = { kind: 'limit', line: 0, msg: 'Stopped: the program ran for too long', help: LIMIT_HELP };
const crashed = (msg: string, help: Loc): RunResult => ({ out: '', problem: { kind: 'limit', line: 0, msg, help } });

/* ------------------------------------------------------------------ Python */
let pyWorker: Worker | null = null;
let nextId = 1;
/** The runtime does one thing at a time, so programs wait for each other. */
let queue: Promise<void> = Promise.resolve();
let unfinished = 0;

/** True when a Python program would start right away, without a download and without waiting for another one. */
export const pythonReady = () => pyWorker !== null && unfinished === 0;

const BOOT: Loc = ['Starting Python… The first time downloads the runtime, after that it is quick.', 'جارٍ تشغيل بايثون… في المرة الأولى تُنزَّل بيئة التشغيل، وبعدها يصبح الأمر سريعًا.'];
const RUNNING: Loc = ['Running…', 'يعمل الآن…'];
const WAITING: Loc = ['Another program on this page is still running. This one starts as soon as that one ends.', 'ما زال برنامج آخر في هذه الصفحة يعمل. يبدأ هذا البرنامج فور انتهائه.'];
const SLOW: Loc = ['Still running. If the program should have finished by now, press “Stop”: perhaps one of its loops never ends.', 'ما زال البرنامج يعمل. إن كان ينبغي أن ينتهي الآن فاضغط «أوقف»: ربما فيه حلقة لا تنتهي.'];
const NO_RUNTIME: Loc = ['The Python runtime could not be loaded. Check your connection and try again.', 'تعذّر تحميل بيئة بايثون. تحقق من اتصالك ثم حاول مرة أخرى.'];

function python(code: string, o: RunOptions): Job {
  let soFar = '';
  let over = false;
  /** Set while this program has the runtime. Hands it to the next one. */
  let leave: (() => void) | null = null;
  let settle: (r: RunResult) => void = () => undefined;
  const result = new Promise<RunResult>((resolve) => (settle = resolve));
  const end = (r: RunResult) => {
    if (over) return;
    over = true;
    unfinished--;
    leave?.();
    settle(r);
  };
  const abort = (problem: Problem) => {
    if (over) return;
    if (leave) {
      // A busy worker cannot hear messages, so stopping means ending it. The next run starts a new one.
      pyWorker?.terminate();
      pyWorker = null;
    }
    end({ out: soFar, problem });
  };
  const start = () =>
    new Promise<void>((free) => {
      if (over) return free();
      pyWorker ??= new Worker(new URL('./python/worker.ts', import.meta.url), { type: 'module', name: 'python' });
      const w = pyWorker;
      const id = nextId++;
      let alarm: ReturnType<typeof setTimeout> | undefined;
      const broke = () => {
        pyWorker?.terminate();
        pyWorker = null;
        end(crashed('Python could not start', NO_RUNTIME));
      };
      const hear = ({ data: m }: MessageEvent<PyReply>) => {
        if (m.id !== id) return;
        if (m.t === 'status') {
          o.onStatus?.(m.s === 'boot' ? BOOT : RUNNING);
          // The clock starts with the program itself. The downloads before it may take as long as they need.
          if (m.s === 'run') alarm = setTimeout(() => (o.patience ? abort(TOO_LONG) : o.onStatus?.(SLOW)), o.patience ?? 8000);
        } else if (m.t === 'packages') o.onStatus?.([`Downloading ${m.names} from the Pyodide package server…`, `جارٍ تنزيل ${m.names} من خادم حزم Pyodide…`]);
        else if (m.t === 'out') {
          soFar += m.s;
          o.onOut?.(m.s);
        } else if (m.t === 'fail') end(crashed(m.msg, NO_RUNTIME));
        else {
          const r = JSON.parse(m.json) as RunResult & { problem?: { type: string; text: string } & Omit<Problem, 'help'> };
          end(r.problem ? { ...r, problem: { kind: r.problem.kind, line: r.problem.line, msg: r.problem.msg, help: r.problem.kind === 'limit' ? LIMIT_HELP : explainPython(r.problem.type, r.problem.text) } } : r);
        }
      };
      leave = () => {
        clearTimeout(alarm);
        w.removeEventListener('message', hear);
        w.removeEventListener('error', broke);
        free();
      };
      w.addEventListener('message', hear);
      w.addEventListener('error', broke);
      const req: PyRequest = {
        id,
        base: new URL(`${import.meta.env.BASE_URL}pyodide/`, document.baseURI).href,
        code,
        options: { stdin: o.stdin ?? [], trace: o.trace ?? false, interactive: o.interactive ?? false, seed: o.seed ?? 42, files: o.files ?? {}, cwd: '/home/pyodide/run' },
      };
      w.postMessage(req);
    });
  if (unfinished++ > 0) o.onStatus?.(WAITING);
  queue = queue.then(start).catch(() => end(crashed('Python could not start', NO_RUNTIME)));
  return { result, stop: () => abort(STOPPED) };
}

/* ------------------------------------------------------------------ Java tracer */
let javaWorker: Worker | null = null;
function java(code: string, o: RunOptions): Job {
  let finish: ((r: RunResult) => void) | null = null;
  const result = new Promise<RunResult>((resolve) => {
    javaWorker ??= new Worker(new URL('./java/worker.ts', import.meta.url), { type: 'module', name: 'java-tracer' });
    const w = javaWorker;
    const id = nextId++;
    const end = (r: RunResult) => {
      w.removeEventListener('message', hear);
      w.removeEventListener('error', broke);
      finish = null;
      resolve(r);
    };
    const broke = () => {
      javaWorker?.terminate();
      javaWorker = null;
      end(crashed('The tracer stopped unexpectedly', ['This program is beyond what the tracer can handle. Try it in a real Java environment.', 'هذا البرنامج أكبر من قدرة المتتبّع. جرّبه في بيئة جافا حقيقية.']));
    };
    const hear = ({ data }: MessageEvent<{ id: number; result?: RunResult; crash?: string }>) => {
      if (data.id !== id) return;
      if (data.result) end(data.result);
      else broke();
    };
    finish = end;
    w.addEventListener('message', hear);
    w.addEventListener('error', broke);
    o.onStatus?.(RUNNING);
    w.postMessage({ id, code, options: { stdin: o.stdin ?? [], trace: o.trace ?? false, interactive: o.interactive ?? false, seed: o.seed ?? 42 } });
  });
  return {
    result,
    stop() {
      if (!finish) return;
      javaWorker?.terminate();
      javaWorker = null;
      finish({ out: '', problem: STOPPED });
    },
  };
}

export const run = (lang: ProgLang, code: string, o: RunOptions = {}): Job => (lang === 'python' ? python(code, o) : java(code, o));

/** Program output with the learner's typed lines removed and trailing blanks ignored, for checking answers. */
export const normaliseOut = (s: string): string => s.replace(/‹([^›]*)›\n/g, '$1\n').split('\n').map((x) => x.trimEnd()).join('\n').replace(/\n+$/, '');
