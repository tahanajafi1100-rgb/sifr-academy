/** Public entry point of the Java tracer: source text in, output / steps / problem out. */
import type { Loc } from '../../content/dsl.ts';
import type { RunResult, Step } from '../trace.ts';
import { check } from './check.ts';
import { Exit, Interp, JavaThrow, Limit, NeedInput } from './interp.ts';
import { JavaError } from './lexer.ts';
import { type Unit, parse } from './parser.ts';
import { resetIds } from './values.ts';

export interface JavaOptions {
  stdin?: string[];
  trace?: boolean;
  /** Ask for more input instead of failing when stdin runs out. */
  interactive?: boolean;
  maxSteps?: number;
  /** Keeps Math.random() stable while a program is re-run to supply its next line of input. */
  seed?: number;
}

const HELP: Record<string, Loc> = {
  ArithmeticException: ['A whole number was divided by zero, which has no answer. Check the divisor before dividing.', 'قُسِم عدد صحيح على صفر، وليس لذلك جواب. افحص المقسوم عليه قبل القسمة.'],
  ArrayIndexOutOfBoundsException: ['The array has no element at that index. Indexes run from `0` to `length - 1`.', 'لا يوجد عنصر في المصفوفة عند هذا الفهرس. تبدأ الفهارس من `0` وتنتهي عند `length - 1`.'],
  IndexOutOfBoundsException: ['The list has no element at that index. Indexes run from `0` to `size() - 1`.', 'لا يوجد عنصر في القائمة عند هذا الفهرس. تبدأ الفهارس من `0` وتنتهي عند `size() - 1`.'],
  StringIndexOutOfBoundsException: ['The text has no character at that position. Positions run from `0` to `length() - 1`.', 'لا يوجد حرف في هذا الموضع من النص. تبدأ المواضع من `0` وتنتهي عند `length() - 1`.'],
  NullPointerException: ['The variable holds `null`, meaning "no object", and you cannot call a method on nothing. Make sure it was given an object first.', 'يحمل المتغير القيمة `null` أي "لا يوجد كائن"، ولا يمكن استدعاء دالة على لا شيء. تأكد أنه أُعطي كائنًا أولًا.'],
  NumberFormatException: ['The text could not be read as a number. Only digits are allowed (and a dot for `parseDouble`).', 'تعذّرت قراءة النص كرقم. يُسمح بالأرقام فقط (وبالنقطة مع `parseDouble`).'],
  InputMismatchException: ['The program asked for a number but the user typed something else.', 'طلب البرنامج رقمًا لكن المستخدم كتب شيئًا آخر.'],
  NoSuchElementException: ['The program asked for an element or a line of input that does not exist.', 'طلب البرنامج عنصرًا أو سطر إدخال غير موجود.'],
  ClassCastException: ['The object is not of the type you are casting it to. Check with `instanceof` first.', 'الكائن ليس من النوع الذي تحوّله إليه. تحقق أولًا بـ `instanceof`.'],
  StackOverflowError: ['The method kept calling itself without stopping until memory for calls ran out. Recursion needs a base case that returns.', 'ظلت الدالة تستدعي نفسها دون توقف حتى نفدت الذاكرة المخصصة للاستدعاءات. يحتاج الاستدعاء الذاتي إلى حالة أساس تُنهيه.'],
  ConcurrentModificationException: ['The collection was changed while a loop was walking over it. Collect the changes and apply them after the loop, or use `removeIf`.', 'تغيّرت المجموعة أثناء مرور حلقة عليها. اجمع التغييرات وطبّقها بعد الحلقة، أو استخدم `removeIf`.'],
  UnsupportedOperationException: ['This collection is read-only (for example, one made with `List.of`). Copy it into an `ArrayList` to change it.', 'هذه المجموعة للقراءة فقط (مثل ما تنشئه `List.of`). انسخها إلى `ArrayList` لتعديلها.'],
  NegativeArraySizeException: ['An array cannot have a negative size.', 'لا يمكن أن يكون حجم المصفوفة سالبًا.'],
};
const CUSTOM: Loc = ['The program threw this exception and nothing caught it, so it stopped.', 'أطلق البرنامج هذا الاستثناء ولم يلتقطه أحد فتوقف.'];

/** The tracer has less room for nested calls than a real JVM. Whoever hits the limit should know that. */
const withDepth = ([en, ar]: Loc, calls: number): Loc => [
  `${en} Here it happened after ${calls} open calls. A real JVM manages many thousands, so a program that does come to an end may still work there.`,
  `${ar} حدث ذلك هنا عند عمق ${calls}. تتحمل JVM الحقيقية آلافًا كثيرة، لذلك قد يعمل هناك برنامج يصل إلى نهايته.`,
];

/** Parses and type-checks. Returns the program or the first problem, like a compiler. */
export function compileJava(code: string): { unit: Unit } | { problem: NonNullable<RunResult['problem']> } {
  try {
    const unit = parse(code);
    check(unit);
    return { unit };
  } catch (e) {
    if (e instanceof JavaError) return { problem: { kind: e.kind, line: e.line, msg: e.message, help: e.help } };
    if (e instanceof RangeError) return { problem: { kind: 'unsupported', line: 1, msg: 'The program is nested too deeply for the tracer', help: ['Try a smaller program.', 'جرّب برنامجًا أصغر.'] } };
    throw e;
  }
}

export function runJava(code: string, o: JavaOptions = {}): RunResult {
  resetIds();
  const c = compileJava(code);
  if ('problem' in c) return { out: '', problem: c.problem };
  // Compiling annotates the tree, and running never changes it, so one parse per run is enough.
  const trace = o.trace ?? false;
  const vm = new Interp(c.unit, { stdin: o.stdin ?? [], trace, interactive: o.interactive ?? false, maxSteps: o.maxSteps ?? 1200, maxOps: trace ? 400_000 : 4_000_000, seed: o.seed ?? 42 });
  const done = (extra: Omit<RunResult, 'out' | 'trace'>, truncated = false): RunResult => ({ out: vm.out, ...extra, ...(trace ? { trace: { steps: vm.steps, out: vm.out, ...(truncated ? { truncated } : {}) } } : {}) });
  const endStep = (line: number, ev: Step['ev']) => {
    if (!trace) return;
    const last = vm.steps[vm.steps.length - 1];
    vm.steps.push({ line, ev, frames: last?.frames.slice(0, 1) ?? [], heap: last?.heap ?? [], o: vm.out.length });
  };
  try {
    if (!vm.run()) return done({ problem: { kind: 'runtime', line: 1, msg: 'error: no main method found', help: ['Java starts a program at `main`. Add `public static void main(String[] args) { … }` inside a class.', 'تبدأ جافا تنفيذ البرنامج من `main`. أضف `public static void main(String[] args) { … }` داخل صنف.'] } });
    endStep(vm.steps[vm.steps.length - 1]?.line ?? 1, 'end');
    return done({});
  } catch (raw) {
    const e = vm.normalise(raw, vm.frames[vm.frames.length - 1]?.line ?? 1);
    if (e instanceof Exit) {
      endStep(vm.steps[vm.steps.length - 1]?.line ?? 1, 'end');
      return done({});
    }
    if (e instanceof NeedInput) return done({ needsInput: true });
    if (e instanceof Limit) {
      if (e.why === 'steps') return done({}, true);
      return done({
        problem: {
          kind: 'limit',
          line: e.line,
          msg: e.why === 'output' ? 'Stopped: too much output' : 'Stopped: the program ran for too long',
          help: ['This is a limit of this page, not a Java error. Most often it means a loop never ends: check that something inside the loop makes its condition false.', 'هذا حد وضعته هذه الصفحة وليس خطأ من جافا. غالبًا ما يعني أن حلقة لا تنتهي: تأكد أن شيئًا داخل الحلقة يجعل شرطها خاطئًا.'],
        },
      }, true);
    }
    if (e instanceof JavaError) return done({ problem: { kind: e.kind, line: e.line, msg: e.message, help: e.help } });
    if (e instanceof JavaThrow) {
      if (trace && e.snap) vm.steps.push({ ...e.snap, ev: 'error' });
      const chain: string[] = [];
      for (let k: typeof e.obj.cls | null = e.obj.cls; k; k = k.sup) chain.push(k.name);
      const line = Number(/Main\.java:(\d+)/.exec(e.obj.stack)?.[1] ?? e.line);
      vm.frames.length = 0;
      vm.frames.push({ name: 'main', cls: e.obj.cls, self: null, scopes: [new Map()], base: 0, line });
      const help = HELP[chain.find((n) => HELP[n]) ?? ''] ?? CUSTOM;
      return done({ problem: { kind: 'runtime', line, msg: `Exception in thread "main" ${vm.str(e.obj)}`, help: chain.includes('StackOverflowError') && vm.deepest ? withDepth(help, vm.deepest) : help } });
    }
    throw raw;
  }
}
