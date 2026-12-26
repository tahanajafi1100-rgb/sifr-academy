/**
 * A small Java interpreter for teaching. It runs a beginner subset of the language and records what it
 * does, step by step. It is not javac and not the JVM, and the interface always says so. Its behaviour is
 * tested against a real JDK (scripts/VerifyJava.java, tests/java-engine.test.ts).
 */
import type { Frame, HeapObj, Step, Val } from '../trace.ts';
import { unsupported } from './lexer.ts';
import { IMPORT_OF, JDK_ONLY, JMap, NEW_CLASSES, STATIC_CLASSES, callNative, callStatic, cmpStr, construct, isList, isMap, isSet, printStream, staticField } from './lib.ts';
import { type ClassDecl, type Expr, type Method, PRIMS, type Stmt, T, type TypeRef, type Unit, parse, typeStr } from './parser.ts';
import { Arr, B, C, type Cls, D, Fn, I, JRandom, L, Nat, Obj, type PT, Prim, S, type Slot, Str, type V, WRAP, WRAP_OF, box, boxV, convert, fmtPrim, num, primHash, promote, strHash } from './values.ts';

export class JavaThrow {
  obj: Obj;
  line: number;
  snap: Step | null;
  constructor(obj: Obj, line: number, snap: Step | null) {
    this.obj = obj;
    this.line = line;
    this.snap = snap;
  }
}
export class NeedInput {}
export class Limit {
  why: 'ops' | 'steps' | 'output';
  line: number;
  constructor(why: 'ops' | 'steps' | 'output', line: number) {
    this.why = why;
    this.line = line;
  }
}
export class Exit {}

export interface JIter {
  hasNext(): boolean;
  next(): V;
  remove(): void;
  [Symbol.iterator](): Iterator<V>;
}
const jiter = (o: Omit<JIter, typeof Symbol.iterator>): JIter => ({
  ...o,
  *[Symbol.iterator]() {
    while (o.hasNext()) yield o.next();
  },
});

interface RTFrame {
  name: string;
  cls: Cls;
  self: Obj | null;
  scopes: Map<string, Slot>[];
  base: number;
  line: number;
}
/** A real JVM with default settings manages roughly ten thousand calls of small methods. */
const MAX_CALLS = 10_000;
type Overflow = RangeError & { javaLine?: number; javaDepth?: number };
/** Remembers where the browser's stack ran out. Nothing more may happen here: there is no room left to build the Java exception. */
function noteOverflow(err: unknown, line: number, depth: number): unknown {
  if (err instanceof RangeError) {
    (err as Overflow).javaLine ??= line;
    (err as Overflow).javaDepth ??= depth;
  }
  return err;
}
type Signal = undefined | { k: 'break' | 'continue'; label?: string } | { k: 'return'; v: V | undefined } | { k: 'yield'; v: V };

const EXC = `
class Throwable { private String message; private Throwable cause; Throwable(){} Throwable(String message){ this.message = message; } Throwable(String message, Throwable cause){ this.message = message; this.cause = cause; } Throwable(Throwable cause){ this.cause = cause; if (cause != null) this.message = cause.toString(); } public String getMessage(){ return message; } public String getLocalizedMessage(){ return message; } public Throwable getCause(){ return cause; } }
`;
const EXC_TREE: [name: string, parent: string, pkg: string][] = [
  ['Exception', 'Throwable', 'java.lang'], ['Error', 'Throwable', 'java.lang'], ['RuntimeException', 'Exception', 'java.lang'], ['IOException', 'Exception', 'java.io'], ['FileNotFoundException', 'IOException', 'java.io'],
  ['InterruptedException', 'Exception', 'java.lang'], ['CloneNotSupportedException', 'Exception', 'java.lang'], ['ArithmeticException', 'RuntimeException', 'java.lang'], ['IllegalArgumentException', 'RuntimeException', 'java.lang'], ['IllegalStateException', 'RuntimeException', 'java.lang'],
  ['NumberFormatException', 'IllegalArgumentException', 'java.lang'], ['IndexOutOfBoundsException', 'RuntimeException', 'java.lang'], ['ArrayIndexOutOfBoundsException', 'IndexOutOfBoundsException', 'java.lang'], ['StringIndexOutOfBoundsException', 'IndexOutOfBoundsException', 'java.lang'],
  ['NullPointerException', 'RuntimeException', 'java.lang'], ['ClassCastException', 'RuntimeException', 'java.lang'], ['NegativeArraySizeException', 'RuntimeException', 'java.lang'], ['UnsupportedOperationException', 'RuntimeException', 'java.lang'], ['NoSuchElementException', 'RuntimeException', 'java.util'],
  ['InputMismatchException', 'NoSuchElementException', 'java.util'], ['ConcurrentModificationException', 'RuntimeException', 'java.util'], ['EmptyStackException', 'RuntimeException', 'java.util'], ['MissingFormatArgumentException', 'IllegalArgumentException', 'java.util'], ['IllegalFormatConversionException', 'IllegalArgumentException', 'java.util'],
  ['UnknownFormatConversionException', 'IllegalArgumentException', 'java.util'], ['StackOverflowError', 'Error', 'java.lang'], ['OutOfMemoryError', 'Error', 'java.lang'],
];
export const LIB_EXCEPTIONS = new Set(['Throwable', ...EXC_TREE.map((e) => e[0])]);
const excSource = EXC + EXC_TREE.map(([n, p]) => `class ${n} extends ${p} { ${n}(){ super(); } ${n}(String m){ super(m); } ${n}(String m, Throwable c){ super(m, c); } ${n}(Throwable c){ super(c); } }`).join('\n');
let excUnit: Unit | null = null;
/** Parsed declarations of the built-in exceptions; the checker needs them as well. */
export const exceptionUnit = (): Unit => (excUnit ??= parse(excSource));

const elemOf = (t: TypeRef): TypeRef => ({ ...t, d: t.d - 1 });
const sig = (m: Method) => m.params.map((p) => p.type.n + '[]'.repeat(p.type.d)).join(',');
const WIDE: Record<string, string[]> = { byte: ['short', 'int', 'long', 'float', 'double'], short: ['int', 'long', 'float', 'double'], char: ['int', 'long', 'float', 'double'], int: ['long', 'float', 'double'], long: ['float', 'double'], float: ['double'] };
const LIST_LIKE = ['List', 'Collection', 'Iterable', 'Queue', 'Deque'];
/** Declared parameter types of library methods that beginners call on something that may be null. */
const LIB_PARAMS: Record<string, string> = { charAt: 'int', equals: 'Object', equalsIgnoreCase: 'String', compareTo: 'String', contains: 'Object', 'String.contains': 'java.lang.CharSequence', startsWith: 'String', endsWith: 'String', split: 'String', substring: 'int', indexOf: 'String', add: 'Object', get: 'int', 'Map.get': 'Object', put: 'Object, Object', remove: 'Object', append: 'String', containsKey: 'Object' };
/** Library interfaces a lambda can stand in for. */
const FUNCTIONAL = new Set(['Runnable', 'Callable', 'Comparator', 'Function', 'BiFunction', 'Supplier', 'Consumer', 'BiConsumer', 'Predicate', 'BiPredicate', 'UnaryOperator', 'BinaryOperator', ...['Int', 'Long', 'Double'].flatMap((n) => ['Function', 'Predicate', 'Consumer', 'Supplier', 'UnaryOperator', 'BinaryOperator'].map((k) => n + k)), 'ToIntFunction', 'ToLongFunction', 'ToDoubleFunction', 'ToIntBiFunction', 'ToDoubleBiFunction', 'IntToDoubleFunction', 'IntToLongFunction', 'BooleanSupplier']);

export interface RunOpts {
  stdin: string[];
  trace: boolean;
  interactive: boolean;
  maxSteps: number;
  maxOps: number;
  seed: number;
}

export class Interp {
  classes = new Map<string, Cls>();
  frames: RTFrame[] = [];
  steps: Step[] = [];
  out = '';
  ops = 0;
  quiet = 0;
  opts: RunOpts;
  pending: string[];
  typed = '';
  strings = new Map<string, Str>();
  rng: JRandom | null = null;
  unit: Unit;

  /** How many calls were open when the browser's stack ran out, if it did. */
  deepest = 0;
  constructor(unit: Unit, opts: RunOpts) {
    this.unit = unit;
    this.opts = opts;
    this.pending = [...opts.stdin];
    const pkg = new Map(EXC_TREE.map((e) => [e[0], `${e[2]}.${e[0]}`]));
    for (const c of exceptionUnit().classes) this.define(c, undefined, pkg.get(c.name) ?? 'java.lang.Throwable');
    for (const c of unit.classes) this.define(c);
    for (const c of this.classes.values()) this.link(c);
  }

  define(decl: ClassDecl, env?: { frame: RTFrame }, lib?: string): Cls {
    const c: Cls = { name: decl.name, decl, sup: null, ifaces: [], statics: new Map(), consts: [], state: 0, ...(lib ? { lib } : {}), ...(env ? { env: env.frame.scopes.map((m) => m), envSelf: env.frame.self, envCls: env.frame.cls } : {}) };
    this.classes.set(decl.name, c);
    for (const i of decl.inner) this.define(i, env, lib);
    return c;
  }
  link(c: Cls) {
    const { ext, impls } = c.decl;
    if (ext) {
      const s = this.classes.get(ext.n);
      if (s?.decl.kind === 'interface') c.ifaces.push(s); // anonymous class of an interface
      else c.sup = s ?? null;
    }
    for (const i of impls) {
      const ic = this.classes.get(i.n);
      if (ic) c.ifaces.push(ic);
    }
  }

  /* ---------------------------------------------------------------- recording */
  frame(): RTFrame {
    return this.frames[this.frames.length - 1]!;
  }
  /** The line being carried out. To be asked before an error leaves the program, because its frames are gone afterwards. */
  lineNow(): number {
    return this.frames[this.frames.length - 1]?.line ?? 1;
  }
  mark(line: number, ev: Step['ev'] = 'line', ret?: V): Step | null {
    if (this.quiet) return null;
    this.frame().line = line;
    if (!this.opts.trace) return null;
    if (this.steps.length >= this.opts.maxSteps) throw new Limit('steps', line);
    const s = this.snap(line, ev);
    if (ret !== undefined) s.ret = this.val(ret, []);
    this.steps.push(s);
    return s;
  }
  tick() {
    if (++this.ops > this.opts.maxOps) throw new Limit('ops', this.lineNow());
  }
  val(v: V, queue: V[]): Val {
    if (v === null) return { t: 'null', s: 'null' };
    if (v instanceof Prim) return v.t === 'boolean' ? { t: 'bool', s: String(v.v) } : v.t === 'char' ? { t: 'str', s: `'${fmtPrim(v)}'` } : { t: 'num', s: fmtPrim(v) };
    if (v instanceof Str) return { t: 'str', s: JSON.stringify(v.s.length > 60 ? `${v.s.slice(0, 57)}…` : v.s) };
    if (v instanceof Fn || (v instanceof Obj && v.fn)) return { t: 'fn', s: 'lambda' };
    if (v instanceof Obj && v.ord >= 0) return { t: 'other', s: `${v.cls.decl.outer && v.cls.name.includes('$') ? v.cls.decl.outer : (v.cls.sup && v.cls.name.includes('$') ? v.cls.sup.name : v.cls.name)}.${v.label}` };
    if (v instanceof Nat && !isList(v) && !isSet(v) && !isMap(v) && v.type !== 'StringBuilder') return { t: 'other', s: v.type === 'Optional' || v.type === 'Entry' ? this.str(v) : v.type };
    queue.push(v);
    return { t: 'ref', s: v instanceof Arr ? `${typeStr(v.elem)}[]` : v instanceof Obj ? v.cls.name.replace(/\$\d+$/, '') : v.type.replace('Immutable', ''), id: v.id };
  }
  snap(line: number, ev: Step['ev']): Step {
    const queue: V[] = [];
    const frames: Frame[] = [];
    for (const c of this.classes.values()) {
      if (c.lib || c.state !== 2 || !c.statics.size) continue;
      const vars = [...c.statics].filter(([n, s]) => s.v !== undefined && !c.consts.some((k) => k.label === n)).map(([n, s]): [string, Val] => [n, this.val(s.v as V, queue)]);
      if (vars.length) frames.push({ name: `${c.name} (static)`, vars });
    }
    const max = 14;
    const hidden = Math.max(0, this.frames.length - max);
    for (const f of this.frames.slice(-max)) {
      const vars: [string, Val][] = [];
      if (f.self && !f.name.startsWith('lambda')) vars.push(['this', this.val(f.self, queue)]);
      for (const sc of f.scopes.slice(f.base)) for (const [n, s] of sc) if (s.v !== undefined && !(n === 'args' && s.v instanceof Arr && !s.v.d.length)) vars.push([n, this.val(s.v, queue)]);
      frames.push({ name: f.name, vars });
    }
    const heap: HeapObj[] = [];
    const seen = new Set<number>();
    const cap = 24;
    while (queue.length && heap.length < 30) {
      const v = queue.shift() as Arr | Obj | Nat;
      if (seen.has(v.id)) continue;
      seen.add(v.id);
      if (v instanceof Arr) heap.push({ id: v.id, type: `${v.elem.n}[${v.d.length}]${'[]'.repeat(v.elem.d)}`, kind: 'list', items: v.d.slice(0, cap).map((x, i) => [String(i), this.val(x, queue)]), ...(v.d.length > cap ? { more: v.d.length - cap } : {}) });
      else if (v instanceof Obj) heap.push({ id: v.id, type: v.cls.name.replace(/\$\d+$/, ''), kind: 'object', items: [...v.f].filter(([k, s]) => s.v !== undefined && !(k.startsWith('Throwable.') && s.v === null)).map(([k, s]) => [k.slice(k.lastIndexOf('.') + 1), this.val(s.v as V, queue)]) });
      else if (v.type === 'StringBuilder') heap.push({ id: v.id, type: 'StringBuilder', kind: 'other', items: [['', { t: 'str', s: JSON.stringify(v.d.s) }]] });
      else if (isList(v)) heap.push({ id: v.id, type: v.type.replace('Immutable', ''), kind: 'list', items: (v.d as V[]).slice(0, cap).map((x, i) => [String(i), this.val(x, queue)]), ...((v.d as V[]).length > cap ? { more: (v.d as V[]).length - cap } : {}) });
      else {
        const all = (v.d as JMap).all(this);
        heap.push({ id: v.id, type: v.type.replace('Immutable', ''), kind: isMap(v) ? 'map' : 'set', items: all.slice(0, cap).map((x) => (isMap(v) ? [this.val(x.k, queue).s, this.val(x.v, queue)] : ['', this.val(x.k, queue)])), ...(all.length > cap ? { more: all.length - cap } : {}) });
      }
    }
    return { line, ev, frames, heap, o: this.out.length, ...(hidden ? { hidden } : {}) };
  }

  /* ---------------------------------------------------------------- input and output */
  print(s: string) {
    this.out += s;
    if (this.out.length > 60000) throw new Limit('output', this.lineNow());
  }
  readMore(): boolean {
    const l = this.pending.shift();
    if (l === undefined) {
      if (this.opts.interactive) throw new NeedInput();
      return false;
    }
    this.typed += `${l}\n`;
    this.print(`‹${l}›\n`);
    return true;
  }
  readLine(line: number): string {
    while (!this.typed.includes('\n')) if (!this.readMore()) throw this.thrown('NoSuchElementException', 'No line found', line);
    const i = this.typed.indexOf('\n');
    const l = this.typed.slice(0, i);
    this.typed = this.typed.slice(i + 1);
    return l;
  }
  hasLine(): boolean {
    return this.typed.includes('\n') || this.readMore();
  }
  peekWord(): string | null {
    for (;;) {
      const m = /^\s*(\S+)\s/.exec(this.typed);
      if (m) return m[1]!;
      if (!this.readMore()) return null;
    }
  }
  takeWord() {
    this.typed = this.typed.replace(/^\s*\S+/, '');
  }
  random(): JRandom {
    return (this.rng ??= new JRandom(BigInt(this.opts.seed)));
  }
  exit(): Exit {
    return new Exit();
  }
  intern(s: string): Str {
    let v = this.strings.get(s);
    if (!v) this.strings.set(s, (v = new Str(s)));
    return v;
  }

  /* ---------------------------------------------------------------- exceptions */
  thrown(type: string, msg: string | null, line: number): JavaThrow {
    const cls = this.classes.get(type)!;
    this.quiet++;
    const o = this.instantiate(cls, msg === null ? [] : [S(msg)], line);
    this.quiet--;
    return this.raise(o, line);
  }
  raise(v: V, line: number): JavaThrow {
    if (!(v instanceof Obj)) return this.thrown('NullPointerException', null, line);
    if (!v.stack) v.stack = this.stack(line);
    return new JavaThrow(v, line, this.opts.trace && !this.quiet ? this.snap(line, 'error') : null);
  }
  stack(line: number): string {
    return [...this.frames].reverse().slice(0, 12).map((f, i) => `\tat ${f.cls.name}.${f.name.startsWith('new ') ? '<init>' : f.name}(Main.java:${i === 0 ? line : f.line})`).join('\n');
  }
  exName(o: Obj): string {
    return o.cls.lib ?? o.cls.name;
  }
  exMessage(o: Obj): string | null {
    const m = this.findMethod(o.cls, 'getMessage', []);
    const v = m ? this.callMethod(m.m, m.cls, o, []) : null;
    return v instanceof Str ? v.s : null;
  }
  isThrowable(c: Cls | null): boolean {
    return c !== null && (c.name === 'Throwable' || this.isThrowable(c.sup));
  }

  /* ---------------------------------------------------------------- text, equality, order */
  need(v: V | undefined, line: number): NonNullable<V> {
    if (v === null || v === undefined) throw this.thrown('NullPointerException', null, line);
    return v;
  }
  str(v: V): string {
    if (v === null) return 'null';
    if (v instanceof Str) return v.s;
    if (v instanceof Prim) return fmtPrim(v);
    if (v instanceof Arr) return `${'['.repeat(v.elem.d + 1)}${({ int: 'I', double: 'D', char: 'C', boolean: 'Z', long: 'J', float: 'F', byte: 'B', short: 'S' } as Record<string, string>)[v.elem.n] ?? `L${v.elem.n === 'String' ? 'java.lang.String' : v.elem.n};`}@${this.addr(v.id)}`;
    if (v instanceof Fn || (v instanceof Obj && v.fn)) return `Main$$Lambda@${this.addr(7)}`;
    if (v instanceof Obj) {
      const m = this.findMethod(v.cls, 'toString', []);
      if (m) {
        const r = this.callMethod(m.m, m.cls, v, []);
        return r instanceof Str ? r.s : 'null';
      }
      if (v.ord >= 0) return v.label;
      if (this.isThrowable(v.cls)) {
        const msg = this.exMessage(v);
        return this.exName(v) + (msg === null ? '' : `: ${msg}`);
      }
      if (v.cls.decl.kind === 'record') return `${v.cls.name}[${v.cls.decl.comps.map((c) => `${c.name}=${this.str(v.f.get(`${v.cls.name}.${c.name}`)!.v as V)}`).join(', ')}]`;
      return `${v.cls.name}@${this.addr(v.id)}`;
    }
    const inner = (x: V) => (x === v ? '(this Collection)' : this.str(x));
    if (isList(v)) return `[${(v.d as V[]).map(inner).join(', ')}]`;
    if (isSet(v)) return `[${(v.d as JMap).all(this).map((x) => inner(x.k)).join(', ')}]`;
    if (isMap(v)) return `{${(v.d as JMap).all(this).map((x) => `${inner(x.k)}=${inner(x.v)}`).join(', ')}}`;
    if (v.type === 'StringBuilder') return v.d.s as string;
    if (v.type === 'Entry') return `${this.str(v.d.x.k)}=${this.str(v.d.x.v)}`;
    if (v.type === 'Optional') return v.d.has ? `Optional[${this.str(v.d.v)}]` : 'Optional.empty';
    if (v.type === 'Class') return `class ${v.d.name}`;
    return `java.lang.Object@${this.addr(v.id)}`;
  }
  /** A stand-in for the identity hash; on a real JVM this part differs from run to run. */
  addr(id: number): string {
    return ((Math.imul(id + 7, 0x9e3779b1) >>> 4) | 0x1000000).toString(16);
  }
  equals(a: V, b: V): boolean {
    if (a === b) return true;
    if (a === null || b === null) return false;
    if (a instanceof Str) return b instanceof Str && a.s === b.s;
    if (a instanceof Prim) return b instanceof Prim && a.t === b.t && (a.v === b.v || (Number.isNaN(a.v) && Number.isNaN(b.v)));
    if (a instanceof Obj) {
      const m = this.findMethod(a.cls, 'equals', [b]);
      if (m) return (this.callMethod(m.m, m.cls, a, [b]) as Prim).v === true;
      if (a.cls.decl.kind === 'record' && b instanceof Obj && b.cls === a.cls) return [...a.f].every(([k, s]) => this.equals(boxV(s.v as V), boxV(b.f.get(k)!.v as V)));
      return false;
    }
    if (a instanceof Nat && b instanceof Nat) {
      if (isList(a) && isList(b)) return a.d.length === b.d.length && (a.d as V[]).every((x, i) => this.equals(x, b.d[i]));
      if (isSet(a) && isSet(b)) return a.d.e.length === b.d.e.length && (a.d as JMap).e.every((x) => !!(b.d as JMap).find(this, x.k));
      if (isMap(a) && isMap(b)) return a.d.e.length === b.d.e.length && (a.d as JMap).e.every((x) => { const y = (b.d as JMap).find(this, x.k); return !!y && this.equals(x.v, y.v); });
      if (a.type === 'Optional' && b.type === 'Optional') return a.d.has === b.d.has && this.equals(a.d.v, b.d.v);
    }
    return false;
  }
  hash(v: V): number {
    if (v === null) return 0;
    if (v instanceof Str) return strHash(v.s);
    if (v instanceof Prim) return primHash(v);
    if (v instanceof Obj) {
      const m = this.findMethod(v.cls, 'hashCode', []);
      if (m) return num(this.callMethod(m.m, m.cls, v, []) as Prim);
      if (v.cls.decl.kind === 'record') return [...v.f.values()].reduce((h, s) => (Math.imul(31, h) + this.hash(boxV(s.v as V))) | 0, 0);
      return Number.parseInt(this.addr(v.id), 16);
    }
    if (v instanceof Nat && isList(v)) return (v.d as V[]).reduce<number>((h, x) => (Math.imul(31, h) + this.hash(x)) | 0, 1);
    if (v instanceof Nat && isSet(v)) return (v.d as JMap).e.reduce((h, x) => (h + this.hash(x.k)) | 0, 0);
    return v instanceof Fn ? 7 : Number.parseInt(this.addr(v.id), 16);
  }
  compare(a: V, b: V): number {
    if (a instanceof Prim && b instanceof Prim) {
      if (a.t === 'boolean') return Number(a.v) - Number(b.v);
      return a.v < b.v ? -1 : a.v > b.v ? 1 : 0;
    }
    if (a instanceof Str && b instanceof Str) return cmpStr(a.s, b.s);
    if (a instanceof Obj && b instanceof Obj && a.ord >= 0) return a.ord - b.ord;
    if (a instanceof Obj) {
      const m = this.findMethod(a.cls, 'compareTo', [b]);
      if (m) return num(this.callMethod(m.m, m.cls, a, [b]) as Prim);
      throw this.thrown('ClassCastException', `class ${a.cls.name} cannot be cast to class java.lang.Comparable`, this.frame().line);
    }
    throw this.thrown('NullPointerException', null, this.frame().line);
  }
  iterate(v: V, line: number): JIter {
    const changed = () => this.thrown('ConcurrentModificationException', null, line);
    if (v instanceof Arr) {
      let i = 0;
      return jiter({ hasNext: () => i < v.d.length, next: () => v.d[i++]!, remove: () => undefined });
    }
    if (v instanceof Nat && isList(v)) {
      const d = v.d as V[];
      let [i, mod] = [0, v.mod];
      return jiter({
        hasNext: () => i !== d.length,
        next: () => {
          if (mod !== v.mod) throw changed();
          if (i >= d.length) throw this.thrown('NoSuchElementException', null, line);
          return d[i++]!;
        },
        remove: () => {
          d.splice(--i, 1);
          mod = ++v.mod;
        },
      });
    }
    if (v instanceof Nat && isSet(v)) {
      const m = v.d as JMap;
      const order = m.all(this).map((x) => x.k);
      let [i, mod] = [0, v.mod];
      const src = v.view;
      return jiter({
        hasNext: () => i < order.length,
        next: () => {
          if (mod !== v.mod) throw changed();
          if (i >= order.length) throw this.thrown('NoSuchElementException', null, line);
          return order[i++]!;
        },
        remove: () => {
          const k = order[i - 1]!;
          if (src) {
            (src.d as JMap).del(this, k instanceof Nat && k.type === 'Entry' ? k.d.x.k : k);
            src.mod++;
          } else {
            m.del(this, k);
            v.mod++;
          }
          mod = v.mod;
        },
      });
    }
    if (v instanceof Nat && v.type === 'Iterator') return v.d.it as JIter;
    if (v instanceof Obj) {
      const start = this.findMethod(v.cls, 'iterator', []);
      if (start) {
        const it = this.callMethod(start.m, start.cls, v, []) as V;
        if (it instanceof Nat) return it.d.it as JIter;
        const call = (n: string) => this.invoke(it, n, [], line);
        return jiter({ hasNext: () => (call('hasNext') as Prim).v === true, next: () => call('next')!, remove: () => void call('remove') });
      }
    }
    this.need(v, line);
    throw unsupported(line, 'looping over this kind of object');
  }
  items(v: V, line: number): V[] {
    return [...this.iterate(v, line)];
  }

  /* ---------------------------------------------------------------- types */
  zero(t: TypeRef): V {
    if (t.d > 0 || !PRIMS.has(t.n)) return null;
    if (t.n === 'boolean') return B(false);
    if (t.n === 'long') return L(0n);
    return new Prim(t.n as PT, 0);
  }
  coerce(v: V | undefined, t: TypeRef, line: number): V {
    if (v === undefined) throw unsupported(line, 'using the result of a void method');
    if (t.d > 0) return v;
    if (PRIMS.has(t.n)) {
      if (v === null) throw this.thrown('NullPointerException', `Cannot unbox a null value into ${t.n}`, line);
      return v instanceof Prim ? convert(v, t.n as PT) : v;
    }
    if (v instanceof Prim) {
      const w = WRAP[t.n];
      return box(w && w !== v.t && ['byte', 'short', 'char'].includes(w) ? convert(v, w) : v);
    }
    if (v instanceof Fn) {
      const face = this.classes.get(t.n);
      if (face) return this.lambdaObject(v, face);
    }
    return v;
  }
  /** A lambda assigned to one of the program's own interfaces becomes an object of it, so default methods work. */
  lambdaObject(fn: Fn, face: Cls): Obj {
    const decl = { ...face.decl, name: 'lambda', kind: 'class' as const, methods: [], fields: [], inits: [], ctors: [], consts: [], inner: [], comps: [], impls: [T(face.name)] };
    const o = new Obj({ name: 'lambda', decl, sup: null, ifaces: [face], statics: new Map(), consts: [], state: 2 });
    o.fn = fn;
    return o;
  }
  subOf(c: Cls | null, name: string): number {
    if (!c) return -1;
    if (c.name === name) return 0;
    const up = this.subOf(c.sup, name);
    if (up >= 0) return up + 1;
    for (const i of c.ifaces) {
      const k = this.subOf(i, name);
      if (k >= 0) return k + 1;
    }
    return c.decl.impls.some((i) => i.n === name) ? 1 : -1;
  }
  isA(v: V, t: TypeRef): boolean {
    if (v === null) return false;
    return this.fit(v, t) >= 0 && !(v instanceof Prim && PRIMS.has(t.n));
  }
  /** How well a value fits a parameter type: -1 no, 0 exact, higher is worse. */
  fit(v: V, t: TypeRef): number {
    const known = PRIMS.has(t.n) || WRAP[t.n] !== undefined || this.classes.has(t.n) || STATIC_CLASSES.has(t.n) || NEW_CLASSES.has(t.n) || ['Number', 'Comparable', 'CharSequence', 'Object', ...LIST_LIKE].includes(t.n);
    if (t.d > 0) return v === null ? 1 : v instanceof Arr && v.elem.d === t.d - 1 && (v.elem.n === t.n || (!PRIMS.has(v.elem.n) && !PRIMS.has(t.n))) ? 0 : -1;
    if (v === null) return PRIMS.has(t.n) ? -1 : t.n === 'Object' ? 5 : 1;
    if (v instanceof Prim) {
      if (PRIMS.has(t.n)) return (v.t === t.n ? 0 : WIDE[v.t]?.includes(t.n) ? 1 + WIDE[v.t]!.indexOf(t.n) : -1000) + (v.boxed ? 10 : 0);
      const w = WRAP_OF[v.t];
      if (t.n === w) return v.boxed ? 0 : 10;
      if (t.n === 'Object' || !known) return 14;
      if (t.n === 'Number' || t.n === 'Comparable') return v.t === 'boolean' || v.t === 'char' ? (t.n === 'Number' ? -1 : 12) : 12;
      return -1;
    }
    if (PRIMS.has(t.n)) return -1;
    if (t.n === 'Object') return 8;
    if (!known) return 9;
    if (v instanceof Str) return t.n === 'String' ? 0 : ['CharSequence', 'Comparable'].includes(t.n) ? 1 : -1;
    if (v instanceof Obj) return this.subOf(v.cls, t.n);
    if (v instanceof Fn) {
      const c = this.classes.get(t.n);
      return c ? (c.decl.kind === 'interface' ? 1 : -1) : FUNCTIONAL.has(t.n) ? 1 : -1;
    }
    if (v instanceof Nat) {
      if (v.type.replace('Immutable', '') === t.n) return 0;
      if (isList(v) && LIST_LIKE.includes(t.n)) return 1;
      if (isSet(v) && ['Set', 'Collection', 'Iterable'].includes(t.n)) return 1;
      if (isMap(v) && t.n === 'Map') return 1;
      return -1;
    }
    return -1;
  }

  /* ---------------------------------------------------------------- finding members */
  methodsOf(c: Cls | null, name: string, out: { m: Method; cls: Cls }[] = []): { m: Method; cls: Cls }[] {
    if (!c) return out;
    const add = (k: Cls) => {
      for (const m of k.decl.methods) if (m.name === name && !out.some((o) => sig(o.m) === sig(m) && (o.m.body || !m.body))) out.push({ m, cls: k });
    };
    for (let k: Cls | null = c; k; k = k.sup) add(k);
    const ifs = (k: Cls | null) => {
      if (!k) return;
      for (const i of k.ifaces) {
        add(i);
        ifs(i);
      }
      ifs(k.sup);
    };
    ifs(c);
    return out;
  }
  best(list: { m: Method; cls: Cls }[], args: V[]): { m: Method; cls: Cls } | undefined {
    let win: { m: Method; cls: Cls } | undefined;
    let score = Number.POSITIVE_INFINITY;
    for (const c of list) {
      const ps = c.m.params;
      const va = ps[ps.length - 1]?.varargs;
      let s = 0;
      if (ps.length === args.length) {
        const fits = args.map((a, i) => this.fit(a, ps[i]!.type));
        s = fits.some((f) => f < 0) ? -1 : fits.reduce((x, y) => x + y, 0);
      } else s = -1;
      if (s < 0 && va && args.length >= ps.length - 1) {
        const et = elemOf(ps[ps.length - 1]!.type);
        const ok = args.every((a, i) => this.fit(a, i < ps.length - 1 ? ps[i]!.type : et) >= 0);
        s = ok ? 1000 : -1;
      }
      if (s >= 0 && s < score) {
        score = s;
        win = c;
      }
    }
    return win;
  }
  findMethod(c: Cls, name: string, args: V[], pick?: Method): { m: Method; cls: Cls } | undefined {
    const all = this.methodsOf(c, name);
    if (pick) {
      const same = all.find((x) => sig(x.m) === sig(pick) && x.m.body) ?? all.find((x) => sig(x.m) === sig(pick));
      if (same) return same;
    }
    return this.best(all.filter((x) => x.m.body), args) ?? this.best(all, args);
  }
  slot(name: string): Slot | undefined {
    const f = this.frame();
    for (let i = f.scopes.length - 1; i >= 0; i--) {
      const s = f.scopes[i]!.get(name);
      if (s) return s;
    }
    return this.member(name, f.cls, f.self);
  }
  member(name: string, cls: Cls, self: Obj | null): Slot | undefined {
    if (self) {
      const s = this.fieldSlot(self, name, cls);
      if (s) return s;
    }
    const st = this.staticSlot(cls, name);
    if (st) return st;
    if (cls.envCls) return this.member(name, cls.envCls, cls.envSelf ?? null);
    const outer = cls.decl.outer ? this.classes.get(cls.decl.outer) : undefined;
    return outer ? this.member(name, outer, null) : undefined;
  }
  fieldSlot(o: Obj, name: string, from: Cls): Slot | undefined {
    if (this.subOf(o.cls, from.name) >= 0) for (let c: Cls | null = from; c; c = c.sup) {
      const s = o.f.get(`${c.name}.${name}`);
      if (s) return s;
    }
    for (let c: Cls | null = o.cls; c; c = c.sup) {
      const s = o.f.get(`${c.name}.${name}`);
      if (s) return s;
    }
    return undefined;
  }
  staticSlot(c: Cls | null, name: string): Slot | undefined {
    if (!c) return undefined;
    if (c.decl.fields.some((f) => f.name === name && f.mods.has('static')) || c.decl.consts.some((k) => k.name === name)) {
      this.init(c);
      return c.statics.get(name);
    }
    for (const i of c.ifaces) {
      const s = this.staticSlot(i, name);
      if (s) return s;
    }
    return this.staticSlot(c.sup, name);
  }

  /* ---------------------------------------------------------------- classes and objects */
  init(c: Cls) {
    if (c.state) return;
    c.state = 1;
    if (c.sup) this.init(c.sup);
    for (const f of c.decl.fields) if (f.mods.has('static')) c.statics.set(f.name, { v: this.zero(f.type), type: f.type });
    const inFrame = (body: () => void) => {
      this.frames.push({ name: '<clinit>', cls: c, self: null, scopes: [...(c.env ?? []), new Map()], base: c.env?.length ?? 0, line: c.decl.line });
      this.quiet++;
      try {
        body();
      } finally {
        this.quiet--;
        this.frames.pop();
      }
    };
    c.decl.consts.forEach((k, i) => {
      inFrame(() => {
        let kc = c;
        if (k.body) {
          kc = this.define(k.body);
          kc.sup = c;
          kc.state = 2;
        }
        const o = new Obj(kc);
        o.ord = i;
        o.label = k.name;
        this.build(kc, o, k.args.map((a) => this.ev(a)), k.line);
        c.consts.push(o);
        c.statics.set(k.name, { v: o, type: T(c.name) });
      });
    });
    const quietly = this.quiet;
    for (const b of c.decl.inits) {
      if (!b.static) continue;
      const isField = b.block.body.length === 1 && b.block.body[0]!.k === 'expr' && (b.block.body[0] as { e: Expr }).e.k === 'assign' && ((b.block.body[0] as { e: { op: string } }).e.op === '=init');
      if (isField) inFrame(() => void this.block(b.block));
      else {
        this.frames.push({ name: 'static { }', cls: c, self: null, scopes: [new Map()], base: 0, line: b.block.line });
        this.block(b.block);
        this.frames.pop();
      }
    }
    this.quiet = quietly;
    c.state = 2;
  }
  instantiate(c: Cls, args: V[], line: number, pick?: Method): Obj {
    this.init(c);
    const o = new Obj(c);
    this.build(c, o, args, line, pick);
    return o;
  }
  build(c: Cls, o: Obj, args: V[], line: number, pick?: Method) {
    const chain: Cls[] = [];
    for (let k: Cls | null = c; k; k = k.sup) chain.unshift(k);
    for (const k of chain) {
      for (const p of k.decl.comps) o.f.set(`${k.name}.${p.name}`, { v: undefined, type: p.type });
      for (const f of k.decl.fields) if (!f.mods.has('static')) o.f.set(`${k.name}.${f.name}`, { v: this.zero(f.type), type: f.type });
    }
    this.ctor(c, o, args, line, pick);
  }
  runInits(c: Cls, o: Obj) {
    const blocks = c.decl.inits.filter((i) => !i.static);
    if (!blocks.length) return;
    this.frames.push({ name: `new ${c.name}`, cls: c, self: o, scopes: [...(c.env ?? []), new Map()], base: c.env?.length ?? 0, line: c.decl.line });
    this.quiet++;
    try {
      for (const b of blocks) this.block(b.block);
    } finally {
      this.quiet--;
      this.frames.pop();
    }
  }
  ctor(c: Cls, o: Obj, args: V[], line: number, pick?: Method) {
    const own = c.decl.ctors.map((m) => ({ m, cls: c }));
    const hit = pick ? own.find((x) => x.m === pick) : this.best(own, args);
    const lib = c.lib ? 1 : 0;
    if (!hit) {
      if (c.decl.kind === 'record') {
        const vals = args.map((a, i) => this.coerce(a, c.decl.comps[i]!.type, line));
        if (c.decl.compact) {
          const sc = new Map<string, Slot>(c.decl.comps.map((p, i) => [p.name, { v: vals[i]!, type: p.type }]));
          this.frames.push({ name: `new ${c.name}`, cls: c, self: null, scopes: [sc], base: 0, line: c.decl.compact.line });
          try {
            this.mark(c.decl.compact.line, 'call');
            this.block(c.decl.compact);
          } finally {
            this.frames.pop();
          }
          c.decl.comps.forEach((p, i) => (vals[i] = sc.get(p.name)!.v as V));
        }
        c.decl.comps.forEach((p, i) => (o.f.get(`${c.name}.${p.name}`)!.v = vals[i]!));
        return;
      }
      // an anonymous class passes its arguments on to the parent constructor
      if (c.sup) this.ctor(c.sup, o, args, line);
      else if (args.length) throw unsupported(line, `this constructor call of \`${c.name}\``);
      this.runInits(c, o);
      return;
    }
    const m = hit.m;
    const sc = this.bind(m, args, line);
    this.frames.push({ name: `new ${c.name}`, cls: c, self: o, scopes: [...(c.env ?? []), sc], base: c.env?.length ?? 0, line: m.line });
    this.quiet += lib;
    try {
      if (this.frames.length > MAX_CALLS) throw this.thrown('StackOverflowError', null, line);
      this.mark(m.line, 'call');
      const body = m.body!.body;
      const first = body[0];
      let from = 0;
      const call = first?.k === 'expr' && first.e.k === 'call' && !first.e.obj && (first.e.name === 'this' || first.e.name === 'super') ? first.e : null;
      if (call) {
        from = 1;
        this.mark(call.line);
        const a = call.args.map((x) => this.ev(x));
        if (call.name === 'this') this.ctor(c, o, a, call.line, call.pick);
        else if (c.sup) this.ctor(c.sup, o, a, call.line, call.pick);
      } else if (c.sup) this.ctor(c.sup, o, [], line);
      if (call?.name !== 'this') this.runInits(c, o);
      this.frame().scopes.push(new Map());
      for (const s of body.slice(from)) {
        const r = this.ex(s);
        if (r?.k === 'return') break;
      }
      this.mark(m.body!.end, 'return');
    } catch (err) {
      throw noteOverflow(err, line, this.frames.length);
    } finally {
      this.quiet -= lib;
      this.frames.pop();
    }
  }
  bind(m: Method, args: V[], line: number): Map<string, Slot> {
    const sc = new Map<string, Slot>();
    const ps = m.params;
    const last = ps[ps.length - 1];
    let a = args;
    if (last?.varargs && !(args.length === ps.length && (args[args.length - 1] === null || (args[args.length - 1] instanceof Arr && this.fit(args[args.length - 1]!, last.type) >= 0)))) {
      const et = elemOf(last.type);
      a = [...args.slice(0, ps.length - 1), new Arr(et, args.slice(ps.length - 1).map((x) => this.coerce(x, et, line)))];
    }
    ps.forEach((p, i) => sc.set(p.name, { v: this.coerce(a[i]!, p.type, line), type: p.type }));
    return sc;
  }
  callMethod(m: Method, cls: Cls, self: Obj | null, args: V[], line = this.frame()?.line ?? m.line): V | undefined {
    if (!m.body) throw unsupported(line, `calling the abstract method \`${m.name}\``);
    this.tick();
    const lib = cls.lib ? 1 : 0;
    const sc = this.bind(m, args, line);
    if (this.frames.length > MAX_CALLS) throw this.thrown('StackOverflowError', null, line);
    this.frames.push({ name: m.name, cls, self: m.mods.has('static') ? null : self, scopes: [...(cls.env ?? []), sc], base: cls.env?.length ?? 0, line: m.line });
    this.quiet += lib;
    try {
      this.mark(m.line, 'call');
      const sc = this.frame().scopes;
      sc.push(new Map());
      let r: Signal;
      for (let i = 0; i < m.body.body.length && !r; i++) r = this.ex(m.body.body[i]!);
      if (r?.k === 'return') return r.v === undefined ? undefined : this.coerce(r.v, m.tparams.includes(m.ret.n) ? T('Object') : m.ret, line);
      sc.pop();
      this.mark(m.body.end, 'return');
      return undefined;
    } catch (err) {
      throw noteOverflow(err, line, this.frames.length);
    } finally {
      this.quiet -= lib;
      this.frames.pop();
    }
  }
  invokeFn(f: V, args: V[], line: number): V {
    if (f instanceof Fn) {
      this.tick();
      return f.call(args) ?? null;
    }
    if (f instanceof Obj && f.fn) return this.invokeFn(f.fn, args, line);
    if (f instanceof Obj) {
      const m = f.cls.decl.methods.find((x) => x.body && x.params.length === args.length && !x.mods.has('static')) ?? f.cls.decl.methods[0];
      if (m) return this.callMethod(m, f.cls, f, args, line) ?? null;
    }
    this.need(f, line);
    throw unsupported(line, 'calling this value as a function');
  }
  /** A method call on a value: user object, string, list, lambda… */
  invoke(o: V, name: string, args: V[], line: number, pick?: Method): V | undefined {
    if (o === null) throw this.thrown('NullPointerException', `Cannot invoke "${name}()"`, line);
    if (o instanceof Obj) {
      const m = this.findMethod(o.cls, name, args, pick);
      if (m && !m.m.body && o.fn) {
        this.tick();
        const r = o.fn.call(args);
        return r === undefined || m.m.ret.n === 'void' ? undefined : this.coerce(r, m.cls.decl.tparams.includes(m.m.ret.n) || m.m.tparams.includes(m.m.ret.n) ? T('Object') : m.m.ret, line);
      }
      if (m) return this.callMethod(m.m, m.cls, o, args, line);
      switch (name) {
        case 'toString':
          return S(this.str(o));
        case 'equals':
          return B(this.equals(o, args[0]!));
        case 'hashCode':
          return I(this.hash(o));
        case 'getClass':
          return new Nat('Class', { simple: o.cls.name.replace(/\$\d+$/, ''), name: this.exName(o) });
      }
      if (o.ord >= 0) {
        if (name === 'name') return S(o.label);
        if (name === 'ordinal') return I(o.ord);
        if (name === 'compareTo') return I(o.ord - (args[0] as Obj).ord);
      }
      if (o.cls.decl.kind === 'record' && !args.length) {
        const s = o.f.get(`${o.cls.name}.${name}`);
        if (s) return s.v as V;
      }
      if (this.isThrowable(o.cls)) {
        if (name === 'printStackTrace') {
          this.print(`${this.str(o)}\n${o.stack}\n`);
          return null;
        }
      }
      throw unsupported(line, `the method \`${name}\` of \`${o.cls.name}\``);
    }
    if (name === 'getClass' && !(o instanceof Prim)) {
      const n = o instanceof Str ? 'String' : o instanceof Nat ? o.type.replace('Immutable', '') : 'Object';
      return new Nat('Class', { simple: n, name: `java.${o instanceof Str ? 'lang' : 'util'}.${n}` });
    }
    const r = callNative(this, o, name, args, line);
    if (r === undefined) throw unsupported(line, `\`${o instanceof Str ? 'String' : o instanceof Nat ? o.type.replace('Immutable', '') : o instanceof Prim ? WRAP_OF[o.t] : 'this'}.${name}(…)\``);
    return r;
  }

  /* ---------------------------------------------------------------- expressions */
  bool(e: Expr): boolean {
    const v = this.ev(e);
    if (v === null) throw this.thrown('NullPointerException', null, e.line);
    return (v as Prim).v === true;
  }
  arith(op: string, a: Prim, b: Prim, line: number): Prim {
    if (op === '&' || op === '|' || op === '^') {
      if (a.t === 'boolean') return B(op === '&' ? (a.v as boolean) && (b.v as boolean) : op === '|' ? (a.v as boolean) || (b.v as boolean) : a.v !== b.v);
    }
    if (op === '<<' || op === '>>' || op === '>>>') {
      if (a.t === 'long') {
        const n = BigInt(num(b) & 63);
        const x = a.v as bigint;
        return L(op === '<<' ? x << n : op === '>>' ? x >> n : BigInt.asUintN(64, x) >> n);
      }
      const [x, n] = [num(a), num(b)];
      return I(op === '<<' ? x << n : op === '>>' ? x >> n : x >>> n);
    }
    const t = promote(a.t, b.t);
    const [x, y] = [convert(a, t).v, convert(b, t).v];
    if (t === 'double' || t === 'float') {
      const [p, q] = [x as number, y as number];
      const r = op === '+' ? p + q : op === '-' ? p - q : op === '*' ? p * q : op === '/' ? p / q : p % q;
      return new Prim(t, t === 'float' ? Math.fround(r) : r);
    }
    if (t === 'long') {
      const [p, q] = [x as bigint, y as bigint];
      if ((op === '/' || op === '%') && q === 0n) throw this.thrown('ArithmeticException', '/ by zero', line);
      return L(op === '+' ? p + q : op === '-' ? p - q : op === '*' ? p * q : op === '/' ? p / q : op === '%' ? p % q : op === '&' ? p & q : op === '|' ? p | q : p ^ q);
    }
    const [p, q] = [x as number, y as number];
    if ((op === '/' || op === '%') && q === 0) throw this.thrown('ArithmeticException', '/ by zero', line);
    return I(op === '+' ? p + q : op === '-' ? p - q : op === '*' ? Math.imul(p, q) : op === '/' ? Math.trunc(p / q) : op === '%' ? p % q : op === '&' ? p & q : op === '|' ? p | q : p ^ q);
  }
  same(a: V, b: V, line: number): boolean {
    if (a instanceof Prim && b instanceof Prim) {
      if (a.boxed && b.boxed) return a === b;
      if (a.t === 'boolean') return a.v === b.v;
      const t = promote(a.t, b.t);
      return convert(a, t).v === convert(b, t).v;
    }
    if ((a instanceof Prim && !a.boxed && b === null) || (b instanceof Prim && !b.boxed && a === null)) throw this.thrown('NullPointerException', null, line);
    return a === b;
  }
  binary(op: string, a: V | undefined, b: V | undefined, line: number): V {
    if (a === undefined || b === undefined) throw unsupported(line, 'using the result of a void method');
    if (op === '+' && (!(a instanceof Prim) || !(b instanceof Prim))) return S(this.str(a) + this.str(b));
    if (op === '==') return B(this.same(a, b, line));
    if (op === '!=') return B(!this.same(a, b, line));
    if (!(a instanceof Prim) || !(b instanceof Prim)) throw this.thrown('NullPointerException', null, line);
    if (op === '<' || op === '>' || op === '<=' || op === '>=') {
      const t = promote(a.t, b.t);
      const [x, y] = [convert(a, t).v, convert(b, t).v];
      return B(op === '<' ? x < y : op === '>' ? x > y : op === '<=' ? x <= y : x >= y);
    }
    return this.arith(op, a, b, line);
  }
  /** `Foo` or `Foo.Bar` used as a class name rather than a value. */
  className(e: Expr): string | null {
    if (e.k === 'name') {
      if (this.slot(e.name)) return null;
      if (this.classes.has(e.name) || STATIC_CLASSES.has(e.name)) return e.name;
      if (JDK_ONLY.has(e.name)) throw unsupported(e.line, `the library class \`${e.name}\``);
      return null;
    }
    if (e.k === 'field') {
      const outer = this.className(e.obj);
      if (outer && (this.classes.has(e.name) || (outer === 'Map' && e.name === 'Entry'))) return e.name;
      if (e.obj.k === 'name' && e.obj.name === 'java') return null;
    }
    return null;
  }
  /** How the JVM names the thing that was null in its "helpful" NullPointerException messages. */
  describeSrc(e: Expr): string | undefined {
    if (e.k === 'name') {
      const f = this.frame();
      if (f.scopes.some((s) => s.has(e.name))) return e.name;
      if (f.self && this.fieldSlot(f.self, e.name, f.cls)) return `this.${e.name}`;
      return this.staticSlot(f.cls, e.name) ? `${f.cls.name}.${e.name}` : e.name;
    }
    if (e.k === 'field') return e.obj.k === 'this' ? `this.${e.name}` : `${this.describeSrc(e.obj) ?? '…'}.${e.name}`;
    if (e.k === 'index') return `${this.describeSrc(e.obj) ?? '…'}[${e.i.k === 'lit' ? e.i.v : (this.describeSrc(e.i) ?? '…')}]`;
    return undefined;
  }
  callSig(e: Expr & { k: 'call' }): string {
    const lib = (n: string) => (this.classes.has(n) || n === 'String' || n === 'Object' || PRIMS.has(n) ? n : `${IMPORT_OF[n === 'Entry' ? 'Map' : n] ?? 'java.lang'}.${n === 'Entry' ? 'Map$Entry' : n}`);
    const on = e.pick?.owner ?? e.on;
    const ps = e.pick ? e.pick.params.map((p) => lib(p.type.n) + '[]'.repeat(p.type.d)).join(', ') : e.args.length ? (LIB_PARAMS[`${on}.${e.name}`] ?? LIB_PARAMS[e.name] ?? '…') : '';
    return `${on ? `${lib(on)}.` : ''}${e.name}(${ps})`;
  }
  because(e: Expr): string {
    const s = this.describeSrc(e);
    return s ? ` because "${s}" is null` : e.k === 'call' ? ` because the return value of "${this.callSig(e)}" is null` : '';
  }
  unboxNull(e: Expr, t: string): JavaThrow {
    return this.thrown('NullPointerException', `Cannot invoke "java.lang.${WRAP_OF[t as PT] ?? 'Integer'}.${PRIMS.has(t) ? t : 'int'}Value()"${this.because(e)}`, e.line);
  }
  evInit(e: Expr, t: TypeRef): V {
    if (e.k !== 'arrlit') {
      const v = this.ev(e, t);
      if (v === null && t.d === 0 && PRIMS.has(t.n)) throw this.unboxNull(e, t.n);
      return this.coerce(v, t, e.line);
    }
    const et = elemOf(t);
    return new Arr(et, e.items.map((x) => this.evInit(x, et)));
  }
  newArray(elem: TypeRef, dims: number[], line: number): Arr {
    const [n, ...rest] = dims as [number, ...number[]];
    if (n < 0) throw this.thrown('NegativeArraySizeException', String(n), line);
    if (n > 1e6) throw unsupported(line, 'very large arrays');
    const et = { ...elem, d: elem.d + rest.length };
    return new Arr(et, Array.from({ length: n }, () => (rest.length ? this.newArray(elem, rest, line) : this.zero(et))));
  }
  target(e: Expr): { get(): V; set(v: V): void; type: TypeRef } {
    if (e.k === 'name') {
      const s = this.slot(e.name)!;
      return { get: () => s.v as V, set: (v) => (s.v = v), type: s.type };
    }
    if (e.k === 'field') {
      const cn = this.className(e.obj);
      const s = cn ? this.staticSlot(this.classes.get(cn)!, e.name) : (() => {
        const o = this.ev(e.obj);
        if (o === null) throw this.thrown('NullPointerException', `Cannot assign field "${e.name}"${this.because(e.obj)}`, e.line);
        return o instanceof Obj ? this.fieldSlot(o, e.name, this.frame().cls) ?? this.staticSlot(o.cls, e.name) : undefined;
      })();
      if (!s) throw unsupported(e.line, `the field \`${e.name}\``);
      return { get: () => s.v as V, set: (v) => (s.v = v), type: s.type };
    }
    if (e.k === 'index') {
      const a = this.ev(e.obj);
      const i = num(this.ev(e.i) as Prim);
      if (a === null) throw this.thrown('NullPointerException', `Cannot store to ${e.arr ? `${e.arr} ` : ''}array${this.because(e.obj)}`, e.line);
      const arr = a as Arr;
      if (i < 0 || i >= arr.d.length) throw this.thrown('ArrayIndexOutOfBoundsException', `Index ${i} out of bounds for length ${arr.d.length}`, e.line);
      return { get: () => arr.d[i]!, set: (v) => (arr.d[i] = v), type: arr.elem };
    }
    throw unsupported(e.line, 'assigning to this expression');
  }
  ev(e: Expr, want?: TypeRef): V {
    const v = this.eval(e, want);
    return v === undefined ? null : v;
  }
  args(list: Expr[]): V[] {
    const out: V[] = [];
    for (let i = 0; i < list.length; i++) out.push(this.eval(list[i]!) ?? null);
    return out;
  }
  /* The browser's own stack limits how deep a Java program may recurse here, and every local variable of a
   * function takes room on it. That is why `eval` and `ex` only distribute the work and each kind of
   * expression and statement has a small method of its own. `node scripts/java-depth.ts` measures the result. */
  eval(e: Expr, want?: TypeRef): V | undefined {
    this.tick();
    switch (e.k) {
      case 'lit':
        return this.evLit(e);
      case 'name':
        return this.evName(e);
      case 'this':
        return this.frame().self;
      case 'field':
        return this.evField(e);
      case 'index':
        return this.evIndex(e);
      case 'call':
        return e.obj || e.sup ? this.call(e) : this.callHere(e);
      case 'new':
        return this.evNew(e);
      case 'newarr':
        return this.evNewArray(e);
      case 'arrlit':
        return this.evInit(e, want ?? T('Object', 1));
      case 'un':
        return this.evUnary(e);
      case 'inc':
        return this.evInc(e);
      case 'bin':
        return this.evBinary(e);
      case 'assign':
        return this.evAssign(e);
      case 'cond':
        return this.evCond(e, want);
      case 'cast':
        return this.evCast(e);
      case 'is':
        return this.evIs(e);
      case 'lambda':
        return this.evLambda(e);
      case 'ref':
        return this.methodRef(e);
      case 'switch':
        return this.evSwitch(e);
    }
  }
  evLit(e: Expr & { k: 'lit' }): V {
    switch (e.t) {
      case 'int':
        return I(Number(e.v));
      case 'long':
        return L(BigInt(e.v));
      case 'double':
        return D(Number(e.v));
      case 'float':
        return new Prim('float', Math.fround(Number(e.v)));
      case 'char':
        return C(e.v);
      case 'boolean':
        return B(e.v === 'true');
      case 'String':
        return this.intern(e.v);
      default:
        return null;
    }
  }
  evName(e: Expr & { k: 'name' }): V {
    const s = this.slot(e.name);
    if (s) return s.v as V;
    if (JDK_ONLY.has(e.name)) throw unsupported(e.line, `the library class \`${e.name}\``);
    throw unsupported(e.line, `the name \`${e.name}\` here`);
  }
  evField(e: Expr & { k: 'field' }): V {
    const cn = this.className(e.obj);
    if (cn) {
      const uc = this.classes.get(cn);
      const s = uc && this.staticSlot(uc, e.name);
      if (s) return s.v as V;
      const v = staticField(cn, e.name);
      if (v === undefined) throw unsupported(e.line, `\`${cn}.${e.name}\``);
      return v;
    }
    const o = this.ev(e.obj);
    if (o === null) throw this.thrown('NullPointerException', `Cannot read ${e.name === 'length' ? 'the array length' : `field "${e.name}"`}${this.because(e.obj)}`, e.line);
    if (o instanceof Arr && e.name === 'length') return I(o.d.length);
    if (o instanceof Obj) {
      const s = this.fieldSlot(o, e.name, this.frame().cls) ?? this.staticSlot(o.cls, e.name);
      if (s) return s.v as V;
    }
    throw unsupported(e.line, `the field \`${e.name}\``);
  }
  evIndex(e: Expr & { k: 'index' }): V {
    const a = this.ev(e.obj);
    if (a === null) throw this.thrown('NullPointerException', `Cannot load from ${e.arr ? `${e.arr} ` : ''}array${this.because(e.obj)}`, e.line);
    const i = num(this.ev(e.i) as Prim);
    const d = (a as Arr).d;
    if (i < 0 || i >= d.length) throw this.thrown('ArrayIndexOutOfBoundsException', `Index ${i} out of bounds for length ${d.length}`, e.line);
    return d[i]!;
  }
  evNew(e: Expr & { k: 'new' }): V {
    if (e.body) {
      this.define(e.body, { frame: this.frame() });
      const c = this.classes.get(e.body.name)!;
      this.link(c);
      return this.instantiate(c, this.args(e.args), e.line, e.pick);
    }
    const c = this.classes.get(e.type.n);
    const args = this.args(e.args);
    if (c) return this.instantiate(c, args, e.line, e.pick);
    const v = construct(this, e.type.n, args, e.line);
    if (v === undefined) throw unsupported(e.line, `\`new ${e.type.n}(…)\``);
    return v;
  }
  evNewArray(e: Expr & { k: 'newarr' }): V {
    if (e.init) return this.evInit(e.init, { ...e.elem, d: e.extra + e.dims.length });
    return this.newArray({ ...e.elem, d: e.extra }, e.dims.map((d) => num(this.ev(d) as Prim)), e.line);
  }
  evUnary(e: Expr & { k: 'un' }): V {
    const v = this.ev(e.e) as Prim;
    if (v === null) throw this.thrown('NullPointerException', null, e.line);
    if (e.op === '!') return B(v.v !== true);
    const p = convert(v, promote(v.t, 'int'));
    if (e.op === '+') return p;
    if (e.op === '~') return p.t === 'long' ? L(~(p.v as bigint)) : I(~(p.v as number));
    return p.t === 'long' ? L(-(p.v as bigint)) : p.t === 'int' ? I(-(p.v as number)) : new Prim(p.t, -(p.v as number));
  }
  evInc(e: Expr & { k: 'inc' }): V {
    const t = this.target(e.e);
    const old = t.get() as Prim;
    if (old === null) throw this.thrown('NullPointerException', null, e.line);
    const v = convert(this.arith(e.op === '++' ? '+' : '-', old, I(1), e.line), old.t);
    t.set(old.boxed ? box(v) : v);
    return e.pre ? v : old;
  }
  evBinary(e: Expr & { k: 'bin' }): V {
    if (e.op === '&&') return B(this.bool(e.l) && this.bool(e.r));
    if (e.op === '||') return B(this.bool(e.l) || this.bool(e.r));
    if (e.op === '+' && e.l.k === 'lit' && e.r.k === 'lit' && (e.l.t === 'String' || e.r.t === 'String')) return this.intern(this.str(this.ev(e.l)) + this.str(this.ev(e.r)));
    const l = this.eval(e.l);
    const r = this.eval(e.r);
    if (e.num && (l === null || r === null)) throw this.unboxNull(l === null ? e.l : e.r, l instanceof Prim ? l.t : r instanceof Prim ? r.t : 'int');
    return this.binary(e.op, l, r, e.line);
  }
  evAssign(e: Expr & { k: 'assign' }): V {
    const t = this.target(e.l);
    if (e.op === '=' || e.op === '=init') {
      const v = this.evInit(e.r, t.type);
      t.set(v);
      return v;
    }
    const cur = t.get();
    const r = this.binary(e.op.slice(0, -1), cur, this.eval(e.r), e.line);
    const v = r instanceof Prim && cur instanceof Prim ? (cur.boxed ? box(convert(r, cur.t)) : convert(r, cur.t)) : r;
    t.set(v);
    return v;
  }
  evCond(e: Expr & { k: 'cond' }, want?: TypeRef): V {
    const v = this.bool(e.c) ? this.ev(e.a, want) : this.ev(e.b, want);
    // `true ? 1 : 2.0` is a double: numeric branches meet at the wider type
    if (v instanceof Prim && e.a.k === 'lit' && e.b.k === 'lit' && ['int', 'double', 'long'].includes(e.a.t) && ['int', 'double', 'long'].includes(e.b.t)) return convert(v, promote(e.a.t as PT, e.b.t as PT));
    return v;
  }
  evCast(e: Expr & { k: 'cast' }): V {
    const v = this.ev(e.e, e.type);
    if (e.type.d === 0 && PRIMS.has(e.type.n)) {
      const p = this.coerce(v, e.type, e.line);
      return p instanceof Prim ? new Prim(e.type.n as PT, p.v) : v;
    }
    if (v instanceof Obj && this.classes.has(e.type.n) && this.subOf(v.cls, e.type.n) < 0) throw this.thrown('ClassCastException', `class ${v.cls.name} cannot be cast to class ${e.type.n} (${v.cls.name} and ${e.type.n} are in unnamed module of loader 'app')`, e.line);
    if ((v instanceof Str && WRAP[e.type.n]) || (v instanceof Prim && e.type.n === 'String')) {
      const from = `java.lang.${v instanceof Str ? 'String' : WRAP_OF[v.t]}`;
      throw this.thrown('ClassCastException', `class ${from} cannot be cast to class java.lang.${e.type.n} (${from} and java.lang.${e.type.n} are in module java.base of loader 'bootstrap')`, e.line);
    }
    return v instanceof Prim ? box(v) : v;
  }
  evIs(e: Expr & { k: 'is' }): V {
    const v = this.ev(e.e);
    const ok = this.isA(boxV(v), e.type);
    if (ok && e.bind) this.frame().scopes[this.frame().scopes.length - 1]!.set(e.bind, { v, type: e.type });
    return B(ok);
  }
  evLambda(e: Expr & { k: 'lambda' }): V {
    const home = this.frame();
    const scopes = [...home.scopes];
    const body = e.body;
    return new Fn((args) => {
      const sc = new Map<string, Slot>(e.params.map((p, i) => [p.name, { v: PRIMS.has(p.type.n) ? this.coerce(args[i]!, p.type, e.line) : args[i]!, type: p.type }]));
      if (this.frames.length > MAX_CALLS) throw this.thrown('StackOverflowError', null, e.line);
      this.frames.push({ name: 'lambda', cls: home.cls, self: home.self, scopes: [...scopes, sc], base: scopes.length, line: e.line });
      try {
        this.mark(e.line, 'call');
        if (body.k === 'block') {
          const r = this.block(body as Stmt & { k: 'block' });
          const v = r?.k === 'return' ? r.v : undefined;
          this.mark(this.frame().line, 'return', v ?? null);
          return v;
        }
        const v = this.eval(body as Expr);
        this.mark(e.line, 'return', v ?? null);
        return v;
      } finally {
        this.frames.pop();
      }
    });
  }
  evSwitch(e: Expr & { k: 'switch' }): V | undefined {
    const r = this.runSwitch(e, true);
    return r?.k === 'yield' ? r.v : undefined;
  }
  /** `values()` and `valueOf(name)`, which every enum has without anyone writing them. */
  enumStatic(c: Cls, name: string, args: V[], line: number): V | undefined {
    if (c.decl.kind !== 'enum') return c.sup?.decl.kind === 'enum' ? this.enumStatic(c.sup, name, args, line) : undefined;
    if (name === 'values' && !args.length) return new Arr(T(c.name), [...c.consts]);
    if (name !== 'valueOf' || args.length !== 1) return undefined;
    const hit = c.consts.find((k) => k.label === this.str(args[0]!));
    if (!hit) throw this.thrown('IllegalArgumentException', `No enum constant ${c.name}.${this.str(args[0]!)}`, line);
    return hit;
  }
  methodRef(e: Expr & { k: 'ref' }): Fn {
    const { line, name } = e;
    const cn = this.className(e.obj) ?? (e.obj.k === 'name' && !this.slot(e.obj.name) && (NEW_CLASSES.has(e.obj.name) || WRAP[e.obj.name]) ? e.obj.name : null);
    if (cn) {
      const c = this.classes.get(cn);
      if (name === 'new') return new Fn((a) => (c ? this.instantiate(c, a, line) : construct(this, cn, a, line)));
      if (c) return new Fn((a) => {
        const st = this.best(this.methodsOf(c, name).filter((x) => x.m.mods.has('static')), a);
        return st ? this.callMethod(st.m, st.cls, null, a, line) : this.invoke(a[0]!, name, a.slice(1), line);
      });
      return new Fn((a) => {
        const r = callStatic(this, cn, name, a, line);
        return r !== undefined ? r : this.invoke(a[0]!, name, a.slice(1), line);
      });
    }
    const o = this.ev(e.obj);
    return new Fn((a) => this.invoke(o, name, a, line));
  }
  call(e: Expr & { k: 'call' }): V | undefined {
    if (e.sup) return this.callSuper(e);
    const cn = this.className(e.obj!);
    return cn ? this.callOnClass(e, cn) : this.callOnValue(e, e.obj!);
  }
  /** `super.name(…)` */
  callSuper(e: Expr & { k: 'call' }): V | undefined {
    const { name, line } = e;
    const args = this.args(e.args);
    const f = this.frame();
    const m = (f.cls.sup && this.findMethod(f.cls.sup, name, args, e.pick)) ?? f.cls.ifaces.map((i) => this.findMethod(i, name, args)).find(Boolean);
    if (m) return this.callMethod(m.m, m.cls, f.self, args, line);
    // Object's own versions
    if (name === 'toString') return S(`${f.self!.cls.name}@${this.addr(f.self!.id)}`);
    if (name === 'equals') return B(f.self === args[0]);
    if (name === 'hashCode') return I(Number.parseInt(this.addr(f.self!.id), 16));
    throw unsupported(line, `\`super.${name}(…)\``);
  }
  /** `name(…)`: a method of this class, of a parent or of a class around it. */
  callHere(e: Expr & { k: 'call' }): V | undefined {
    const args = this.args(e.args);
    let cls: Cls | undefined = this.frame().cls;
    let self = this.frame().self;
    while (cls) {
      const en = this.enumStatic(cls, e.name, args, e.line);
      if (en) return en;
      const m = this.findMethod(self && this.subOf(self.cls, cls.name) >= 0 ? self.cls : cls, e.name, args, e.pick);
      if (m && !m.m.body && self?.fn) return this.invoke(self, e.name, args, e.line, e.pick);
      if (m) return this.callMethod(m.m, m.cls, m.m.mods.has('static') ? null : self, args, e.line);
      self = cls.envSelf ?? null;
      cls = cls.envCls ?? (cls.decl.outer ? this.classes.get(cls.decl.outer) : undefined);
    }
    const me = this.frame().self;
    if (me) return this.invoke(me, e.name, args, e.line);
    if (this.unit.implicit && (e.name === 'println' || e.name === 'print' || e.name === 'readln')) return callStatic(this, 'IO', e.name, args, e.line);
    throw unsupported(e.line, `the method \`${e.name}\``);
  }
  /** `Name.name(…)` on a class of the program or of the library. */
  callOnClass(e: Expr & { k: 'call' }, cn: string): V | undefined {
    const args = this.args(e.args);
    const c = this.classes.get(cn);
    if (c) {
      this.init(c);
      const en = this.enumStatic(c, e.name, args, e.line);
      if (en) return en;
      const m = this.findMethod(c, e.name, args, e.pick);
      if (m) return this.callMethod(m.m, m.cls, null, args, e.line);
      throw unsupported(e.line, `\`${cn}.${e.name}(…)\``);
    }
    const r = callStatic(this, cn, e.name, args, e.line);
    if (r === undefined) throw unsupported(e.line, `\`${cn}.${e.name}(…)\``);
    return r;
  }
  /** `value.name(…)` */
  callOnValue(e: Expr & { k: 'call' }, obj: Expr): V | undefined {
    const o = this.ev(obj);
    const args = this.args(e.args);
    if (o === null) throw this.thrown('NullPointerException', `Cannot invoke "${this.callSig(e)}"${this.because(obj)}`, e.line);
    return this.invoke(o, e.name, args, e.line, e.pick);
  }

  /* ---------------------------------------------------------------- statements */
  scoped<R>(f: () => R): R {
    const fr = this.frame();
    fr.scopes.push(new Map());
    try {
      return f();
    } finally {
      fr.scopes.pop();
    }
  }
  block(b: Stmt & { k: 'block' }): Signal {
    const sc = this.frame().scopes;
    sc.push(new Map());
    try {
      for (let i = 0; i < b.body.length; i++) {
        const r = this.ex(b.body[i]!);
        if (r) return r;
      }
      return undefined;
    } finally {
      sc.pop();
    }
  }
  declare(name: string, type: TypeRef, v: V | undefined) {
    const sc = this.frame().scopes;
    sc[sc.length - 1]!.set(name, { v, type });
  }
  /** Decides what a loop does with a signal from its body: undefined = keep going. */
  loopSignal(r: Signal, label?: string): 'stop' | 'next' | { out: Signal } {
    if (!r) return 'next';
    if (r.k === 'break' && (!r.label || r.label === label)) return 'stop';
    if (r.k === 'continue' && (!r.label || r.label === label)) return 'next';
    return { out: r };
  }
  ex(s: Stmt): Signal {
    this.tick();
    switch (s.k) {
      case 'empty':
        return undefined;
      case 'block':
        return this.block(s);
      case 'class':
        this.link(this.define(s.decl, { frame: this.frame() }));
        return undefined;
      case 'local':
        return this.exLocal(s);
      case 'expr':
        this.mark(s.line);
        this.eval(s.e);
        return undefined;
      case 'if':
        // a pattern variable (x instanceof Dog d) lives in the scope around the if
        return this.decide(s.c, s.line) ? this.ex(s.a) : s.b ? this.ex(s.b) : undefined;
      case 'while':
        return this.exWhile(s);
      case 'do':
        return this.exDo(s);
      case 'for':
        return this.exFor(s);
      case 'each':
        return this.exEach(s);
      case 'return': {
        this.mark(s.line);
        const v = s.e ? (this.eval(s.e) ?? null) : undefined;
        this.mark(s.line, 'return', v);
        return { k: 'return', v };
      }
      case 'break':
      case 'continue':
        this.mark(s.line);
        return { k: s.k, ...(s.label ? { label: s.label } : {}) };
      case 'yield':
        this.mark(s.line);
        return { k: 'yield', v: this.ev(s.e) };
      case 'throw':
        this.mark(s.line);
        throw this.raise(this.ev(s.e), s.line);
      case 'swstmt':
        return this.exSwitch(s);
      case 'try':
        return this.tryCatch(s);
    }
  }
  /** Evaluates the condition of an `if` or a loop and notes the answer in the recording. */
  decide(c: Expr, line: number): boolean {
    const st = this.mark(line);
    const ok = this.bool(c);
    if (st) st.cond = ok;
    return ok;
  }
  exLocal(s: Stmt & { k: 'local' }): Signal {
    for (const d of s.decls) {
      this.mark(d.line);
      if (!d.init) this.declare(d.name, d.type, undefined);
      else {
        const v = this.evInit(d.init, d.type);
        const type = d.type.n !== 'var' ? d.type : v instanceof Prim && !v.boxed ? T(v.t) : T('Object');
        this.declare(d.name, type, v);
      }
    }
    return undefined;
  }
  exWhile(s: Stmt & { k: 'while' }): Signal {
    while (this.decide(s.c, s.line)) {
      const r = this.loopSignal(this.ex(s.body), s.label);
      if (r === 'stop') return undefined;
      if (typeof r === 'object') return r.out;
    }
    return undefined;
  }
  exDo(s: Stmt & { k: 'do' }): Signal {
    do {
      const r = this.loopSignal(this.ex(s.body), s.label);
      if (r === 'stop') return undefined;
      if (typeof r === 'object') return r.out;
    } while (this.decide(s.c, s.cline));
    return undefined;
  }
  exFor(s: Stmt & { k: 'for' }): Signal {
    const sc = this.frame().scopes;
    sc.push(new Map());
    try {
      let st = this.mark(s.line);
      const was = this.quiet;
      this.quiet++;
      try {
        for (const i of s.init) this.ex(i);
      } finally {
        this.quiet = was;
      }
      for (;;) {
        const c = s.c ? this.bool(s.c) : true;
        if (st) st.cond = c;
        if (!c) return undefined;
        const r = this.loopSignal(this.ex(s.body), s.label);
        if (r === 'stop') return undefined;
        if (typeof r === 'object') return r.out;
        st = this.mark(s.line);
        for (const u of s.upd) this.eval(u);
      }
    } finally {
      sc.pop();
    }
  }
  exEach(s: Stmt & { k: 'each' }): Signal {
    this.mark(s.line);
    const it = this.iterate(this.ev(s.e), s.line);
    const sc = this.frame().scopes;
    let first = true;
    for (;;) {
      if (!first) this.mark(s.line);
      first = false;
      if (!it.hasNext()) return undefined;
      const v = it.next();
      sc.push(new Map());
      try {
        this.declare(s.name, s.type.n === 'var' ? T(v instanceof Prim && !v.boxed ? v.t : 'Object') : s.type, s.type.n === 'var' ? v : this.coerce(v, s.type, s.line));
        const r = this.loopSignal(this.ex(s.body), s.label);
        if (r === 'stop') return undefined;
        if (typeof r === 'object') return r.out;
      } finally {
        sc.pop();
      }
    }
  }
  exSwitch(s: Stmt & { k: 'swstmt' }): Signal {
    const r = this.runSwitch(s.e as Expr & { k: 'switch' }, false);
    return r?.k === 'break' && !r.label ? undefined : r;
  }
  runSwitch(e: Expr & { k: 'switch' }, asValue: boolean): Signal {
    const i = this.pickCase(e);
    if (i < 0) return undefined;
    const sc = this.frame().scopes;
    sc.push(new Map());
    try {
      if (!e.arrow) return this.fallThrough(e, i);
      const c = e.cases[i]!;
      if (!c.val) return this.ex(c.body[0]!);
      this.mark(c.val.line);
      const x = this.eval(c.val);
      return asValue ? { k: 'yield', v: x ?? null } : undefined;
    } finally {
      sc.pop();
    }
  }
  /** Index of the case that fits, or of `default`, or -1. */
  pickCase(e: Expr & { k: 'switch' }): number {
    this.mark(e.line);
    const v = this.ev(e.e);
    if (v === null) throw this.thrown('NullPointerException', null, e.line);
    const hit = (l: Expr) => {
      if (v instanceof Obj && v.ord >= 0 && (l.k === 'name' || l.k === 'field')) return v.label === l.name;
      const x = this.ev(l);
      return x instanceof Prim && v instanceof Prim ? this.same(new Prim(v.t, v.v), x, e.line) : this.equals(v, x);
    };
    const i = e.cases.findIndex((c) => c.labels?.some(hit));
    return i >= 0 ? i : e.cases.findIndex((c) => c.labels === null);
  }
  /** The old spelling with a colon: runs on into the next case until a `break`. */
  fallThrough(e: Expr & { k: 'switch' }, from: number): Signal {
    for (let i = from; i < e.cases.length; i++) {
      for (const s of e.cases[i]!.body) {
        const r = this.ex(s);
        if (r) return r;
      }
    }
    return undefined;
  }
  /** Turns a JS stack overflow into the Java error it stands for. */
  normalise(err: unknown, line: number): unknown {
    if (!(err instanceof RangeError)) return err;
    this.deepest = (err as Overflow).javaDepth ?? this.deepest;
    return this.thrown('StackOverflowError', null, (err as Overflow).javaLine ?? line);
  }
  tryCatch(s: Stmt & { k: 'try' }): Signal {
    const depth = this.frames.length;
    const scopes = this.frame().scopes.length;
    const restore = () => {
      this.frames.length = depth;
      this.frame().scopes.length = scopes;
    };
    let result: Signal;
    let pendingErr: unknown;
    let failed = false;
    const attempt = (): Signal => {
      if (!s.res.length) return this.ex(s.body);
      return this.scoped(() => {
        const open: V[] = [];
        try {
          for (const r of s.res) {
            this.mark(r.line);
            const v = this.ev(r.init!);
            this.declare(r.name, r.type, v);
            open.push(v);
          }
          return this.ex(s.body);
        } finally {
          for (const v of open.reverse()) if (v !== null) this.invoke(v, 'close', [], s.line);
        }
      });
    };
    try {
      result = attempt();
    } catch (raw) {
      const err = this.normalise(raw, s.line);
      restore();
      const c = err instanceof JavaThrow ? s.catches.find((k) => k.types.some((t) => this.subOf(err.obj.cls, t.n) >= 0)) : undefined;
      if (c && err instanceof JavaThrow) {
        try {
          result = this.scoped(() => {
            this.declare(c.name, c.types[0]!, err.obj);
            this.mark(c.line);
            return this.ex(c.body);
          });
        } catch (e2) {
          restore();
          failed = true;
          pendingErr = e2;
        }
      } else {
        failed = true;
        pendingErr = err;
      }
    }
    if (s.fin && !(pendingErr instanceof NeedInput) && !(pendingErr instanceof Limit) && !(pendingErr instanceof Exit)) {
      const r = this.ex(s.fin);
      if (r) return r;
    }
    if (failed) throw pendingErr;
    return result;
  }

  /* ---------------------------------------------------------------- start */
  run() {
    const mains = this.unit.classes.flatMap((c) => c.methods.filter((m) => m.name === 'main' && m.body).map((m) => ({ m, cls: this.classes.get(c.name)! })));
    const hit = mains.find((x) => x.m.mods.has('static') && x.m.params.length === 1) ?? mains[0];
    if (!hit) return false;
    this.frames.push({ name: 'main', cls: hit.cls, self: null, scopes: [new Map()], base: 0, line: hit.m.line });
    this.init(hit.cls);
    const self = hit.m.mods.has('static') ? null : this.instantiate(hit.cls, [], hit.m.line);
    this.frames.pop();
    printStream();
    this.callMethod(hit.m, hit.cls, self, hit.m.params.length ? [new Arr(T('String'), [])] : [], hit.m.line);
    return true;
  }
}
