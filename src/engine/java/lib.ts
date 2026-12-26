/**
 * The slice of the Java library that beginner programs use. Every function returns `undefined` when it
 * does not know a method, and the interpreter then says honestly that the tracer does not support it.
 */
import type { Interp, JIter } from './interp.ts';
import { Arr, B, C, D, Fn, I, JRandom, L, Nat, Obj, Prim, S, Str, type V, WRAP, WRAP_OF, box, boxV, convert, fixed, fmtPrim, group, num, strHash } from './values.ts';

/* ------------------------------------------------------------------ maps with Java's iteration order */
interface Entry {
  k: V;
  v: V;
  h: number;
  seq: number;
}
export class JMap {
  kind: 'hash' | 'linked' | 'tree';
  e: Entry[] = [];
  cap = 16;
  seq = 0;
  cmp: ((a: V, b: V) => number) | null = null;
  constructor(kind: JMap['kind']) {
    this.kind = kind;
  }
  find(ip: Interp, k: V): Entry | undefined {
    const h = ip.hash(k);
    return this.e.find((x) => (this.kind === 'tree' ? this.compare(ip, x.k, k) === 0 : x.h === h && ip.equals(x.k, k)));
  }
  compare(ip: Interp, a: V, b: V): number {
    return this.cmp ? this.cmp(a, b) : ip.compare(a, b);
  }
  put(ip: Interp, k: V, v: V): V {
    const x = this.find(ip, k);
    if (x) {
      const old = x.v;
      x.v = v;
      return old;
    }
    this.e.push({ k: boxV(k), v: boxV(v), h: ip.hash(k), seq: this.seq++ });
    if (this.e.length > this.cap * 0.75) this.cap *= 2;
    return null;
  }
  del(ip: Interp, k: V): Entry | undefined {
    const x = this.find(ip, k);
    if (x) this.e.splice(this.e.indexOf(x), 1);
    return x;
  }
  /** Entries in the order a real JVM would visit them: by bucket for HashMap, sorted for TreeMap. */
  all(ip: Interp): Entry[] {
    if (this.kind === 'linked') return [...this.e];
    if (this.kind === 'tree') return [...this.e].sort((a, b) => this.compare(ip, a.k, b.k));
    const slot = (x: Entry) => (x.h ^ (x.h >>> 16)) & (this.cap - 1);
    return [...this.e].sort((a, b) => slot(a) - slot(b) || a.seq - b.seq);
  }
}

const LISTS = new Set(['ArrayList', 'LinkedList', 'ImmutableList', 'Stack', 'ArrayDeque', 'Vector']);
const SETS = new Set(['HashSet', 'LinkedHashSet', 'TreeSet', 'ImmutableSet']);
const MAPS = new Set(['HashMap', 'LinkedHashMap', 'TreeMap', 'ImmutableMap']);
/** The brand keeps TypeScript from thinking that "not a list" means "not a library object". */
type Is<K extends string> = Nat & { readonly __is?: K };
export const isList = (v: V): v is Is<'list'> => v instanceof Nat && LISTS.has(v.type);
export const isSet = (v: V): v is Is<'set'> => v instanceof Nat && SETS.has(v.type);
export const isMap = (v: V): v is Is<'map'> => v instanceof Nat && MAPS.has(v.type);

const setKind = (t: string): JMap['kind'] => (t.startsWith('Tree') ? 'tree' : t.startsWith('Linked') || t.startsWith('Imm') ? 'linked' : 'hash');
const mkSet = (ip: Interp, type: string, items: Iterable<V>): Nat => {
  const m = new JMap(setKind(type));
  for (const x of items) m.put(ip, x, null);
  return new Nat(type, m);
};
export const mkList = (items: V[], type = 'ArrayList'): Nat => new Nat(type, items.map(boxV));

/* ------------------------------------------------------------------ String.format */
export function format(ip: Interp, fmt: string, args: V[], line: number): string {
  let next = 0;
  return fmt.replace(/%(\d+\$)?([-#+ 0,(]*)(\d+)?(?:\.(\d+))?([a-zA-Z%])/g, (spec: string, pos: string | undefined, flags: string, w: string | undefined, pr: string | undefined, conv: string) => {
    const width = w ? Number(w) : 0;
    const pad = (s: string) => (flags.includes('-') ? s.padEnd(width) : s.padStart(width));
    if (conv === 'n') return '\n';
    if (conv === '%') return pad('%');
    const i = pos ? Number.parseInt(pos, 10) - 1 : next++;
    if (i >= args.length) throw ip.thrown('MissingFormatArgumentException', `Format specifier '${spec}'`, line);
    const a = args[i]!;
    const wrong = () => ip.thrown('IllegalFormatConversionException', `${conv} != java.lang.${a instanceof Prim ? WRAP_OF[a.t] : a instanceof Str ? 'String' : 'Object'}`, line);
    const sign = (s: string) => {
      let neg = s.startsWith('-');
      let body = neg ? s.slice(1) : s;
      if (flags.includes(',')) body = group(body);
      let pre = neg ? '-' : flags.includes('+') ? '+' : flags.includes(' ') ? ' ' : '';
      if (neg && flags.includes('(')) {
        pre = '(';
        body += ')';
        neg = false;
      }
      if (flags.includes('0')) body = body.padStart(width - pre.length, '0');
      return pad(pre + body);
    };
    switch (conv) {
      case 's':
      case 'S': {
        let s = ip.str(a);
        if (pr) s = s.slice(0, Number(pr));
        return pad(conv === 'S' ? s.toUpperCase() : s);
      }
      case 'd':
        if (a === null) return pad('null');
        if (!(a instanceof Prim) || !['int', 'long', 'short', 'byte'].includes(a.t)) throw wrong();
        return sign(String(a.v));
      case 'f':
      case 'e': {
        if (a === null) return pad('null');
        if (!(a instanceof Prim) || (a.t !== 'double' && a.t !== 'float')) throw wrong();
        const n = a.t === 'float' ? Number(fmtPrim(a)) : num(a);
        const prec = pr === undefined ? 6 : Number(pr);
        return sign(conv === 'f' ? fixed(n, prec) : n.toExponential(prec).replace(/e([+-])(\d)$/, 'e$10$2'));
      }
      case 'b':
        return pad(a instanceof Prim && a.t === 'boolean' ? String(a.v) : String(a !== null));
      case 'c':
        if (a instanceof Prim && a.t === 'int') return pad(String.fromCharCode(num(a)));
        if (!(a instanceof Prim) || a.t !== 'char') throw wrong();
        return pad(fmtPrim(a));
      case 'x':
      case 'X':
      case 'o': {
        if (!(a instanceof Prim) || typeof a.v === 'boolean') throw wrong();
        const u = a.t === 'long' ? BigInt.asUintN(64, a.v as bigint) : BigInt.asUintN(32, BigInt(num(a)));
        const s = u.toString(conv === 'o' ? 8 : 16);
        return flags.includes('0') ? s.padStart(width, '0') : pad(conv === 'X' ? s.toUpperCase() : s);
      }
      default:
        throw ip.thrown('UnknownFormatConversionException', `Conversion = '${conv}'`, line);
    }
  });
}

const regex = (s: string, flags = 'g') => new RegExp(s.replace(/\\p\{Punct\}/g, '[!-/:-@\\[-`{-~]').replace(/\\p\{L\}/g, '\\p{L}'), `${flags}u`);

/* ------------------------------------------------------------------ methods on strings and boxes */
function onString(ip: Interp, o: Str, name: string, a: V[], line: number): V | undefined {
  const s = o.s;
  const s0 = () => ip.need(a[0]!, line);
  const n0 = () => num(a[0] as Prim);
  const idx = (i: number, len: number) => {
    if (i < 0 || i >= len) throw ip.thrown('StringIndexOutOfBoundsException', `Index ${i} out of bounds for length ${len}`, line);
    return i;
  };
  switch (name) {
    case 'length':
      return I(s.length);
    case 'charAt':
      return C(s.charCodeAt(idx(n0(), s.length)));
    case 'isEmpty':
      return B(s === '');
    case 'isBlank':
      return B(s.trim() === '');
    case 'substring': {
      const b = n0();
      const e = a[1] ? num(a[1] as Prim) : s.length;
      if (b < 0 || e > s.length || b > e) throw ip.thrown('StringIndexOutOfBoundsException', `Range [${b}, ${e}) out of bounds for length ${s.length}`, line);
      return S(s.slice(b, e));
    }
    case 'indexOf':
    case 'lastIndexOf': {
      const t = a[0] instanceof Prim ? fmtPrim(convert(a[0], 'char')) : ip.str(s0());
      const from = a[1] ? num(a[1] as Prim) : undefined;
      return I(name === 'indexOf' ? s.indexOf(t, from) : from === undefined ? s.lastIndexOf(t) : s.lastIndexOf(t, from));
    }
    case 'contains':
      return B(s.includes(ip.str(s0())));
    case 'startsWith':
      return B(s.startsWith(ip.str(s0()), a[1] ? num(a[1] as Prim) : 0));
    case 'endsWith':
      return B(s.endsWith(ip.str(s0())));
    case 'equals':
      return B(a[0] instanceof Str && a[0].s === s);
    case 'equalsIgnoreCase':
      return B(a[0] instanceof Str && a[0].s.toLowerCase() === s.toLowerCase());
    case 'compareTo':
      return I(cmpStr(s, ip.str(s0())));
    case 'compareToIgnoreCase':
      return I(cmpStr(s.toLowerCase(), ip.str(s0()).toLowerCase()));
    case 'toUpperCase':
      return S(s.toUpperCase());
    case 'toLowerCase':
      return S(s.toLowerCase());
    case 'trim':
    case 'strip':
      return S(s.trim());
    case 'stripLeading':
      return S(s.trimStart());
    case 'stripTrailing':
      return S(s.trimEnd());
    case 'concat':
      return S(s + ip.str(s0()));
    case 'replace':
      return S(s.split(ip.str(a[0]!)).join(ip.str(a[1]!)));
    case 'replaceAll':
      return S(s.replace(regex(ip.str(a[0]!)), ip.str(a[1]!)));
    case 'replaceFirst':
      return S(s.replace(regex(ip.str(a[0]!), ''), ip.str(a[1]!)));
    case 'matches':
      return B(new RegExp(`^(?:${ip.str(a[0]!)})$`, 'u').test(s));
    case 'repeat':
      if (n0() < 0) throw ip.thrown('IllegalArgumentException', `count is negative: ${n0()}`, line);
      return S(s.repeat(n0()));
    case 'split': {
      const lim = a[1] ? num(a[1] as Prim) : 0;
      const re = regex(ip.str(s0()));
      let parts: string[];
      if (lim > 0) {
        parts = [];
        let last = 0;
        for (const m of s.matchAll(re)) {
          if (parts.length >= lim - 1) break;
          if (m[0] === '' && (m.index === 0 || m.index === s.length)) continue;
          parts.push(s.slice(last, m.index));
          last = m.index + m[0].length;
        }
        parts.push(s.slice(last));
      } else {
        parts = s.split(re);
        while (lim === 0 && parts.length > 1 && parts[parts.length - 1] === '') parts.pop();
      }
      return new Arr({ n: 'String', a: [], d: 0 }, parts.map(S));
    }
    case 'toCharArray':
      return new Arr({ n: 'char', a: [], d: 0 }, Array.from({ length: s.length }, (_, i) => C(s.charCodeAt(i))));
    case 'chars':
      return stream(Array.from({ length: s.length }, (_, i) => I(s.charCodeAt(i))), 'int');
    case 'lines':
      return stream(s.split(/\r?\n/).filter((x, i, all) => i < all.length - 1 || x !== '').map(S), 'obj');
    case 'hashCode':
      return I(strHash(s));
    case 'toString':
    case 'intern':
      return name === 'intern' ? ip.intern(s) : o;
    case 'formatted':
      return S(format(ip, s, spread(a), line));
  }
  return undefined;
}
export const cmpStr = (a: string, b: string): number => {
  const n = Math.min(a.length, b.length);
  for (let i = 0; i < n; i++) if (a[i] !== b[i]) return a.charCodeAt(i) - b.charCodeAt(i);
  return a.length - b.length;
};
const noLocale = (a: V[]): V[] => (a[0] instanceof Nat && a[0].type === 'Locale' ? a.slice(1) : a);
const spread = (a: V[]): V[] => (a.length === 1 && a[0] instanceof Arr && !['int', 'double', 'char', 'long'].includes(a[0].elem.n) ? a[0].d : a);

function onPrim(ip: Interp, o: Prim, name: string, a: V[]): V | undefined {
  switch (name) {
    case 'intValue':
      return convert(o, 'int');
    case 'doubleValue':
      return convert(o, 'double');
    case 'longValue':
      return convert(o, 'long');
    case 'floatValue':
      return convert(o, 'float');
    case 'charValue':
    case 'booleanValue':
      return new Prim(o.t, o.v);
    case 'equals':
      return B(ip.equals(o, a[0]!));
    case 'compareTo':
      return I(ip.compare(o, a[0]!));
    case 'toString':
      return S(fmtPrim(o));
    case 'hashCode':
      return I(ip.hash(o));
    case 'isNaN':
      return B(Number.isNaN(num(o)));
  }
  return undefined;
}

/* ------------------------------------------------------------------ streams: lazy, one element at a time */
type Kind = 'obj' | 'int' | 'double' | 'long';
export const stream = (src: Iterable<V>, kind: Kind): Nat => new Nat('Stream', { src, kind });
const optional = (v: V | undefined): Nat => new Nat('Optional', v === undefined ? { has: false, v: null } : { has: true, v });

function onStream(ip: Interp, st: Nat, name: string, a: V[], line: number): V | undefined {
  const { src, kind } = st.d as { src: Iterable<V>; kind: Kind };
  const f = (i = 0) => (...x: V[]) => ip.invokeFn(a[i]!, x, line);
  const yesNo = (v: V) => (v as Prim).v === true;
  const gen = (g: () => Generator<V>, k: Kind = kind) => stream(g(), k);
  const list = () => [...src];
  const sum = (xs: V[]) => (kind === 'double' ? D(xs.reduce((s, x) => s + num(x as Prim), 0)) : kind === 'long' ? L(xs.reduce((s, x) => s + (convert(x as Prim, 'long').v as bigint), 0n)) : I(xs.reduce((s, x) => (s + num(x as Prim)) | 0, 0)));
  switch (name) {
    case 'filter': {
      const t = f();
      return gen(function* () { for (const x of src) if (yesNo(t(x))) yield x; });
    }
    case 'map':
    case 'mapToObj':
    case 'mapToInt':
    case 'mapToDouble':
    case 'mapToLong': {
      const t = f();
      const k: Kind = name === 'map' ? kind : name === 'mapToObj' ? 'obj' : name === 'mapToInt' ? 'int' : name === 'mapToLong' ? 'long' : 'double';
      const conv = (v: V) => (k === 'obj' ? boxV(v) : convert(v as Prim, k));
      return gen(function* () { for (const x of src) yield conv(t(x)); }, k);
    }
    case 'flatMap': {
      const t = f();
      return gen(function* () { for (const x of src) yield* (t(x) as Nat).d.src as Iterable<V>; });
    }
    case 'peek': {
      const t = f();
      return gen(function* () { for (const x of src) { t(x); yield x; } });
    }
    case 'boxed':
      return stream(src, 'obj');
    case 'asDoubleStream':
      return gen(function* () { for (const x of src) yield convert(x as Prim, 'double'); }, 'double');
    case 'distinct':
      return gen(function* () { const seen = new JMap('hash'); for (const x of src) if (!seen.find(ip, x)) { seen.put(ip, x, null); yield x; } });
    case 'limit':
      return gen(function* () { let n = num(a[0] as Prim); if (n > 0) for (const x of src) { yield x; if (--n <= 0) return; } });
    case 'skip':
      return gen(function* () { let n = num(a[0] as Prim); for (const x of src) if (n > 0) n--; else yield x; });
    case 'sorted': {
      const c = a[0] ? f() : null;
      return gen(function* () { yield* list().sort((x, y) => (c ? num(c(x, y) as Prim) : ip.compare(x, y))); });
    }
    case 'forEach':
    case 'forEachOrdered': {
      const t = f();
      for (const x of src) t(x);
      return null;
    }
    case 'toList':
      return mkList(list(), 'ImmutableList');
    case 'toArray': {
      const k = kind === 'obj' ? 'Object' : kind;
      return new Arr({ n: k, a: [], d: 0 }, list());
    }
    case 'count':
      return L(BigInt(list().length));
    case 'sum':
      return sum(list());
    case 'average': {
      const xs = list();
      return optional(xs.length ? D(xs.reduce((s, x) => s + num(x as Prim), 0) / xs.length) : undefined);
    }
    case 'max':
    case 'min': {
      const c = a[0] ? f() : null;
      let best: V | undefined;
      for (const x of src) {
        if (best === undefined) best = x;
        else {
          const r = c ? num(c(x, best) as Prim) : ip.compare(x, best);
          if (name === 'max' ? r >= 0 && r !== 0 : r < 0) best = x;
        }
      }
      return optional(best);
    }
    case 'reduce': {
      const t = f(a.length === 1 ? 0 : 1);
      let acc: V | undefined = a.length === 1 ? undefined : a[0]!;
      for (const x of src) acc = acc === undefined ? x : t(acc, x);
      return a.length === 1 ? optional(acc) : acc!;
    }
    case 'anyMatch': {
      const t = f();
      for (const x of src) if (yesNo(t(x))) return B(true);
      return B(false);
    }
    case 'allMatch':
    case 'noneMatch': {
      const t = f();
      for (const x of src) if (yesNo(t(x)) !== (name === 'allMatch')) return B(false);
      return B(true);
    }
    case 'findFirst':
    case 'findAny':
      for (const x of src) return optional(x);
      return optional(undefined);
    case 'collect': {
      const c = a[0];
      if (!(c instanceof Nat) || c.type !== 'Collector') return undefined;
      return (c.d as (xs: V[]) => V)(list());
    }
  }
  return undefined;
}

function collector(ip: Interp, name: string, a: V[], line: number): V | undefined {
  const mk = (f: (xs: V[]) => V) => new Nat('Collector', f);
  const call = (i: number, ...x: V[]) => ip.invokeFn(a[i]!, x, line);
  switch (name) {
    case 'toList':
      return mk((xs) => mkList(xs));
    case 'toSet':
      return mk((xs) => mkSet(ip, 'HashSet', xs));
    case 'joining':
      return mk((xs) => S((a[1] ? ip.str(a[1]) : '') + xs.map((x) => ip.str(x)).join(a[0] ? ip.str(a[0]) : '') + (a[2] ? ip.str(a[2]) : '')));
    case 'counting':
      return mk((xs) => box(L(BigInt(xs.length))));
    case 'summingInt':
      return mk((xs) => box(I(xs.reduce((s, x) => s + num(call(0, x) as Prim), 0))));
    case 'averagingInt':
    case 'averagingDouble':
      return mk((xs) => box(D(xs.length ? xs.reduce((s, x) => s + num(call(0, x) as Prim), 0) / xs.length : 0)));
    case 'toMap':
      return mk((xs) => {
        const m = new JMap('hash');
        for (const x of xs) {
          const k = call(0, x);
          if (m.find(ip, k)) {
            if (!a[2]) throw ip.thrown('IllegalStateException', `Duplicate key ${ip.str(k)}`, line);
            m.put(ip, k, call(2, m.find(ip, k)!.v, call(1, x)));
          } else m.put(ip, k, call(1, x));
        }
        return new Nat('HashMap', m);
      });
    case 'groupingBy':
    case 'partitioningBy':
      return mk((xs) => {
        const m = new JMap(name === 'groupingBy' ? 'hash' : 'linked');
        if (name === 'partitioningBy') [false, true].forEach((b) => m.put(ip, B(b), mkList([])));
        for (const x of xs) {
          const k = call(0, x);
          let g = m.find(ip, k)?.v as Nat | undefined;
          if (!g) m.put(ip, k, (g = mkList([])));
          (g.d as V[]).push(boxV(x));
        }
        const down = a[1];
        if (down instanceof Nat && down.type === 'Collector') for (const x of m.e) x.v = (down.d as (y: V[]) => V)((x.v as Nat).d as V[]);
        return new Nat('HashMap', m);
      });
  }
  return undefined;
}

/* ------------------------------------------------------------------ collections */
function onList(ip: Interp, o: Nat, name: string, a: V[], line: number): V | undefined {
  const d = o.d as V[];
  const fixedSize = o.type === 'ImmutableList';
  const change = () => {
    if (fixedSize) throw ip.thrown('UnsupportedOperationException', null, line);
    o.mod++;
  };
  const at = (i: number, len = d.length) => {
    if (i >= 0 && i < len) return i;
    // List.of(…) and LinkedList word this differently from ArrayList
    if (fixedSize && d.length > 2) throw ip.thrown('ArrayIndexOutOfBoundsException', `Index ${i} out of bounds for length ${d.length}`, line);
    throw ip.thrown('IndexOutOfBoundsException', fixedSize ? `Index: ${i} Size: ${d.length}` : o.type === 'LinkedList' || len > d.length ? `Index: ${i}, Size: ${d.length}` : `Index ${i} out of bounds for length ${d.length}`, line);
  };
  const n0 = () => num(a[0] as Prim);
  const some = () => {
    if (!d.length) throw ip.thrown(o.type === 'Stack' ? 'EmptyStackException' : 'NoSuchElementException', null, line);
  };
  const stack = o.type === 'Stack';
  switch (name) {
    case 'add':
    case 'addLast':
    case 'offer':
    case 'offerLast':
      change();
      if (a.length === 2) {
        at(n0(), d.length + 1);
        d.splice(n0(), 0, boxV(a[1]!));
        return null;
      }
      d.push(boxV(a[0]!));
      return B(true);
    case 'addFirst':
    case 'offerFirst':
      change();
      d.unshift(boxV(a[0]!));
      return null;
    case 'push':
      change();
      if (stack) d.push(boxV(a[0]!));
      else d.unshift(boxV(a[0]!));
      return a[0]!;
    case 'pop':
      some();
      change();
      return stack ? d.pop()! : d.shift()!;
    case 'peek':
      if (stack) some();
      return (stack ? d[d.length - 1] : d[0]) ?? null;
    case 'peekFirst':
      return d[0] ?? null;
    case 'peekLast':
      return d[d.length - 1] ?? null;
    case 'poll':
    case 'pollFirst':
      change();
      return d.shift() ?? null;
    case 'pollLast':
      change();
      return d.pop() ?? null;
    case 'getFirst':
    case 'element':
    case 'firstElement':
      some();
      return d[0]!;
    case 'getLast':
    case 'lastElement':
      some();
      return d[d.length - 1]!;
    case 'removeFirst':
      some();
      change();
      return d.shift()!;
    case 'removeLast':
      some();
      change();
      return d.pop()!;
    case 'get':
      return d[at(n0())]!;
    case 'set': {
      if (fixedSize) change();
      const old = d[at(n0())]!;
      d[n0()] = boxV(a[1]!);
      return old;
    }
    case 'remove': {
      if (!a.length) {
        some();
        change();
        return d.shift()!;
      }
      if (a[0] instanceof Prim && !a[0].boxed && a[0].t !== 'boolean') {
        const i = at(n0());
        change();
        return d.splice(i, 1)[0]!;
      }
      const i = d.findIndex((x) => ip.equals(x, a[0]!));
      if (fixedSize) change();
      if (i >= 0) {
        change();
        d.splice(i, 1);
      }
      return B(i >= 0);
    }
    case 'removeIf': {
      const keep = d.filter((x) => (ip.invokeFn(a[0]!, [x], line) as Prim).v !== true);
      const cut = keep.length !== d.length;
      if (cut) {
        change();
        d.splice(0, d.length, ...keep);
      }
      return B(cut);
    }
    case 'indexOf':
      return I(d.findIndex((x) => ip.equals(x, a[0]!)));
    case 'lastIndexOf':
      return I(d.findLastIndex((x) => ip.equals(x, a[0]!)));
    case 'sort': {
      if (fixedSize) change();
      const c = a[0] ?? null;
      d.sort((x, y) => (c ? num(ip.invokeFn(c, [x, y], line) as Prim) : ip.compare(x, y)));
      return null;
    }
    case 'subList':
      return mkList(d.slice(n0(), num(a[1] as Prim)));
    case 'reversed':
      return mkList([...d].reverse());
    case 'replaceAll':
      d.forEach((x, i) => (d[i] = boxV(ip.invokeFn(a[0]!, [x], line))));
      return null;
    case 'clear':
      change();
      d.length = 0;
      return null;
    case 'addAll':
      change();
      d.push(...ip.items(a[0]!, line));
      return B(true);
    case 'empty':
      return B(!d.length);
    case 'search':
      return undefined;
  }
  return onCollection(ip, o, d, name, a, line);
}
function onCollection(ip: Interp, o: Nat, d: V[], name: string, a: V[], line: number): V | undefined {
  switch (name) {
    case 'size':
      return I(d.length);
    case 'isEmpty':
      return B(!d.length);
    case 'contains':
      return B(d.some((x) => ip.equals(x, a[0]!)));
    case 'containsAll':
      return B(ip.items(a[0]!, line).every((y) => d.some((x) => ip.equals(x, y))));
    case 'iterator':
    case 'listIterator':
      return new Nat('Iterator', { it: ip.iterate(o, line), state: { ready: false } });
    case 'forEach':
      for (const x of ip.iterate(o, line)) ip.invokeFn(a[0]!, [x], line);
      return null;
    case 'stream':
      return stream(d, 'obj');
    case 'toArray':
      return new Arr({ n: 'Object', a: [], d: 0 }, [...d]);
    case 'toString':
      return S(ip.str(o));
    case 'equals':
      return B(ip.equals(o, a[0]!));
    case 'hashCode':
      return I(ip.hash(o));
  }
  return undefined;
}
function onSet(ip: Interp, o: Nat, name: string, a: V[], line: number): V | undefined {
  const m = o.d as JMap;
  if (o.view && ['add', 'remove', 'addAll', 'removeAll', 'retainAll', 'removeIf', 'clear'].includes(name)) return undefined;
  const change = () => {
    if (o.type === 'ImmutableSet') throw ip.thrown('UnsupportedOperationException', null, line);
    o.mod++;
  };
  switch (name) {
    case 'add': {
      if (m.find(ip, a[0]!)) return B(false);
      change();
      m.put(ip, a[0]!, null);
      return B(true);
    }
    case 'remove': {
      const x = m.find(ip, a[0]!);
      if (x) {
        change();
        m.del(ip, a[0]!);
      }
      return B(!!x);
    }
    case 'contains':
      return B(!!m.find(ip, a[0]!));
    case 'addAll': {
      const n = m.e.length;
      change();
      for (const x of ip.items(a[0]!, line)) if (!m.find(ip, x)) m.put(ip, x, null);
      return B(m.e.length !== n);
    }
    case 'retainAll':
    case 'removeAll': {
      const other = ip.items(a[0]!, line);
      const n = m.e.length;
      change();
      m.e = m.e.filter((x) => other.some((y) => ip.equals(x.k, y)) === (name === 'retainAll'));
      return B(m.e.length !== n);
    }
    case 'clear':
      change();
      m.e = [];
      return null;
    case 'first':
      return m.all(ip)[0]?.k ?? null;
    case 'last':
      return m.all(ip).at(-1)?.k ?? null;
  }
  return onCollection(ip, o, m.all(ip).map((x) => x.k), name, a, line);
}
const entry = (m: Nat, x: Entry): Nat => new Nat('Entry', { m, x });
function onMap(ip: Interp, o: Nat, name: string, a: V[], line: number): V | undefined {
  const m = o.d as JMap;
  const change = () => {
    if (o.type === 'ImmutableMap') throw ip.thrown('UnsupportedOperationException', null, line);
  };
  const put = (k: V, v: V) => {
    change();
    if (!m.find(ip, k)) o.mod++;
    return m.put(ip, k, boxV(v));
  };
  const keyed = ['get', 'getOrDefault', 'containsKey', 'putIfAbsent', 'remove', 'merge', 'computeIfAbsent', 'computeIfPresent'].includes(name);
  const got = keyed ? m.find(ip, a[0]!) : undefined;
  switch (name) {
    case 'put':
      return put(a[0]!, a[1]!);
    case 'get':
      return got?.v ?? null;
    case 'getOrDefault':
      return got ? got.v : boxV(a[1]!);
    case 'containsKey':
      return B(!!got);
    case 'containsValue':
      return B(m.e.some((x) => ip.equals(x.v, a[0]!)));
    case 'putIfAbsent':
      if (got && got.v !== null) return got.v;
      put(a[0]!, a[1]!);
      return null;
    case 'remove':
      change();
      if (got) o.mod++;
      return m.del(ip, a[0]!)?.v ?? null;
    case 'merge': {
      const v = got && got.v !== null ? boxV(ip.invokeFn(a[2]!, [got.v, a[1]!], line)) : boxV(a[1]!);
      put(a[0]!, v);
      return v;
    }
    case 'computeIfAbsent': {
      if (got && got.v !== null) return got.v;
      const v = boxV(ip.invokeFn(a[1]!, [a[0]!], line));
      put(a[0]!, v);
      return v;
    }
    case 'computeIfPresent':
      if (got) put(a[0]!, ip.invokeFn(a[1]!, [a[0]!, got.v], line));
      return got?.v ?? null;
    case 'size':
      return I(m.e.length);
    case 'isEmpty':
      return B(!m.e.length);
    case 'clear':
      change();
      o.mod++;
      m.e = [];
      return null;
    case 'keySet':
      return view(o, 'LinkedHashSet', () => m.all(ip).map((x) => x.k));
    case 'values':
      return view(o, 'ImmutableList', () => m.all(ip).map((x) => x.v));
    case 'entrySet':
      return view(o, 'LinkedHashSet', () => m.all(ip).map((x) => entry(o, x)));
    case 'forEach':
      for (const x of m.all(ip)) ip.invokeFn(a[0]!, [x.k, x.v], line);
      return null;
    case 'putAll':
      for (const x of (a[0] as Nat).d.all(ip) as Entry[]) put(x.k, x.v);
      return null;
    case 'firstKey':
      return m.all(ip)[0]?.k ?? null;
    case 'lastKey':
      return m.all(ip).at(-1)?.k ?? null;
    case 'equals':
      return B(ip.equals(o, a[0]!));
    case 'toString':
      return S(ip.str(o));
  }
  return undefined;
  /** keySet()/values()/entrySet(): snapshot that still notices the map changing underneath a loop */
  function view(map: Nat, type: string, items: () => V[]): Nat {
    let n: Nat;
    if (type === 'ImmutableList') n = new Nat(type, items());
    else {
      const jm = new JMap('linked');
      jm.e = items().map((k, i) => ({ k, v: null, h: ip.hash(k), seq: i }));
      n = new Nat(type, jm);
    }
    n.view = map;
    Object.defineProperty(n, 'mod', { get: () => map.mod, set: () => undefined });
    return n;
  }
}

/* ------------------------------------------------------------------ dispatch on a library object */
export function callNative(ip: Interp, o: V, name: string, a: V[], line: number): V | undefined {
  if (o instanceof Str) return onString(ip, o, name, a, line);
  if (o instanceof Prim) return onPrim(ip, o, name, a);
  if (o instanceof Arr) {
    if (name === 'clone') return new Arr(o.elem, [...o.d]);
    if (name === 'equals') return B(o === a[0]);
    if (name === 'toString') return S(ip.str(o));
    return undefined;
  }
  if (o instanceof Fn) return onFn(ip, o, name, a, line);
  if (!(o instanceof Nat)) return undefined;
  if (isList(o)) return onList(ip, o, name, a, line);
  if (isSet(o)) return onSet(ip, o, name, a, line);
  if (isMap(o)) return onMap(ip, o, name, a, line);
  switch (o.type) {
    case 'PrintStream':
      if (name === 'println') ip.print(`${a.length ? printable(ip, a[0]!) : ''}\n`);
      else if (name === 'print') ip.print(printable(ip, a[0]!));
      else if (name === 'printf' || name === 'format') {
        const f = noLocale(a);
        ip.print(format(ip, ip.str(f[0]!), spread(f.slice(1)), line));
      }
      else if (name === 'flush') return null;
      else return undefined;
      return null;
    case 'StringBuilder': {
      const n0 = () => num(a[0] as Prim);
      const s = o.d.s as string;
      const set = (x: string) => {
        o.d.s = x;
        return o;
      };
      switch (name) {
        case 'append':
          return set(s + (a[0] instanceof Arr ? a[0].d.map((c) => ip.str(c)).join('') : ip.str(a[0]!)));
        case 'insert':
          if (n0() < 0 || n0() > s.length) throw ip.thrown('StringIndexOutOfBoundsException', `Range [${n0()}, ${s.length}) out of bounds for length ${s.length}`, line);
          return set(s.slice(0, n0()) + ip.str(a[1]!) + s.slice(n0()));
        case 'reverse':
          return set([...s].reverse().join(''));
        case 'deleteCharAt':
          if (n0() < 0 || n0() >= s.length) throw ip.thrown('StringIndexOutOfBoundsException', `Index ${n0()} out of bounds for length ${s.length}`, line);
          return set(s.slice(0, n0()) + s.slice(n0() + 1));
        case 'delete':
          return set(s.slice(0, n0()) + s.slice(num(a[1] as Prim)));
        case 'replace':
          return set(s.slice(0, n0()) + ip.str(a[2]!) + s.slice(num(a[1] as Prim)));
        case 'setCharAt':
          if (n0() < 0 || n0() >= s.length) throw ip.thrown('StringIndexOutOfBoundsException', `Index ${n0()} out of bounds for length ${s.length}`, line);
          set(s.slice(0, n0()) + ip.str(a[1]!) + s.slice(n0() + 1));
          return null;
        case 'setLength':
          set(s.slice(0, n0()).padEnd(n0(), '\0'));
          return null;
        case 'toString':
          return S(s);
        case 'length':
        case 'charAt':
        case 'indexOf':
        case 'lastIndexOf':
        case 'substring':
        case 'isEmpty':
          return onString(ip, S(s), name, a, line);
      }
      return undefined;
    }
    case 'Scanner':
      return name === 'useLocale' ? o : onScanner(ip, name, line);
    case 'Random': {
      const r = o.d as JRandom;
      if (name === 'nextInt') {
        if (!a.length) return I(r.next(32));
        const n0 = num(a[0] as Prim);
        if (a.length === 2) {
          if (n0 >= num(a[1] as Prim)) throw ip.thrown('IllegalArgumentException', 'bound must be greater than origin', line);
          return I(r.range(n0, num(a[1] as Prim)));
        }
        if (n0 <= 0) throw ip.thrown('IllegalArgumentException', 'bound must be positive', line);
        return I(r.int(n0));
      }
      if (name === 'nextDouble') return D(r.double());
      if (name === 'nextBoolean') return B(r.next(1) !== 0);
      return undefined;
    }
    case 'Iterator': {
      const { it, state } = o.d as { it: JIter; state: { ready: boolean } };
      if (name === 'hasNext') return B(it.hasNext());
      if (name === 'next') {
        if (!it.hasNext()) throw ip.thrown('NoSuchElementException', null, line);
        state.ready = true;
        return it.next();
      }
      if (name === 'remove') {
        if (!state.ready) throw ip.thrown('IllegalStateException', null, line);
        state.ready = false;
        it.remove();
        return null;
      }
      return undefined;
    }
    case 'Entry': {
      const { m, x } = o.d as { m: Nat; x: Entry };
      if (name === 'getKey') return x.k;
      if (name === 'getValue') return x.v;
      if (name === 'setValue') {
        const old = x.v;
        const real = m && (m.d as JMap).e.find((y) => y.k === x.k);
        x.v = boxV(a[0]!);
        if (real) real.v = x.v;
        return old;
      }
      if (name === 'toString') return S(ip.str(o));
      return undefined;
    }
    case 'Optional': {
      const { has, v } = o.d as { has: boolean; v: V };
      switch (name) {
        case 'isPresent':
          return B(has);
        case 'isEmpty':
          return B(!has);
        case 'get':
        case 'getAsInt':
        case 'getAsDouble':
        case 'getAsLong':
        case 'orElseThrow':
          if (!has) throw a[0] ? ip.raise(ip.invokeFn(a[0], [], line), line) : ip.thrown('NoSuchElementException', 'No value present', line);
          return v;
        case 'orElse':
          return has ? v : boxV(a[0]!);
        case 'orElseGet':
          return has ? v : ip.invokeFn(a[0]!, [], line);
        case 'ifPresent':
          if (has) ip.invokeFn(a[0]!, [v], line);
          return null;
        case 'ifPresentOrElse':
          if (has) ip.invokeFn(a[0]!, [v], line);
          else ip.invokeFn(a[1]!, [], line);
          return null;
        case 'map':
          return has ? optional(boxV(ip.invokeFn(a[0]!, [v], line))) : o;
        case 'filter':
          return has && (ip.invokeFn(a[0]!, [v], line) as Prim).v !== true ? optional(undefined) : o;
        case 'toString':
          return S(ip.str(o));
      }
      return undefined;
    }
    case 'Stream':
      return onStream(ip, o, name, a, line);
    case 'Class':
      if (name === 'getSimpleName') return S(o.d.simple);
      if (name === 'getName') return S(o.d.name);
      return undefined;
    case 'Object':
      if (name === 'equals') return B(o === a[0]);
      if (name === 'toString') return S(ip.str(o));
      if (name === 'hashCode') return I(ip.hash(o));
  }
  return undefined;
}
const printable = (ip: Interp, v: V) => (v instanceof Arr && v.elem.n === 'char' && v.elem.d === 0 ? v.d.map((c) => ip.str(c)).join('') : ip.str(v));

function onFn(ip: Interp, f: Fn, name: string, a: V[], line: number): V | undefined {
  const c = (g: V, ...x: V[]) => ip.invokeFn(g, x, line);
  switch (name) {
    case 'reversed':
      return new Fn((x) => f.call([x[1]!, x[0]!]));
    case 'thenComparing':
    case 'thenComparingInt':
    case 'thenComparingDouble': {
      const g = a[0]!;
      return new Fn((x) => {
        const r = f.call(x) as Prim;
        if (num(r) !== 0) return r;
        try {
          if (name === 'thenComparing' && g instanceof Fn && g.call.length !== 1) return c(g, x[0]!, x[1]!);
        } catch {
          /* it was a key extractor, not a comparator */
        }
        return I(ip.compare(c(g, x[0]!), c(g, x[1]!)));
      });
    }
    case 'andThen':
      return new Fn((x) => {
        const r = f.call(x);
        return r === undefined || r === null ? c(a[0]!, ...x) : c(a[0]!, r);
      });
    case 'compose':
      return new Fn((x) => f.call([c(a[0]!, ...x)]));
    case 'negate':
      return new Fn((x) => B((f.call(x) as Prim).v !== true));
    case 'and':
      return new Fn((x) => B((f.call(x) as Prim).v === true && (c(a[0]!, ...x) as Prim).v === true));
    case 'or':
      return new Fn((x) => B((f.call(x) as Prim).v === true || (c(a[0]!, ...x) as Prim).v === true));
    case 'equals':
      return B(f === a[0]);
    default:
      // apply, test, accept, get, run, compare, or the one method of a functional interface you wrote
      return f.call(a) ?? null;
  }
}

function onScanner(ip: Interp, name: string, line: number): V | undefined {
  const kind: Record<string, string> = { nextInt: 'int', nextDouble: 'double', nextLong: 'long', next: 'word', nextBoolean: 'boolean' };
  if (name === 'close') return null;
  if (name === 'nextLine') return S(ip.readLine(line));
  if (name === 'hasNextLine') return B(ip.hasLine());
  if (name.startsWith('hasNext')) {
    const w0 = ip.peekWord();
    if (w0 === null) return B(false);
    const w = ascii(w0);
    return B(name === 'hasNext' ? true : name === 'hasNextInt' ? /^[+-]?\d+$/.test(w) && Math.abs(Number(w)) < 2 ** 31 : name === 'hasNextDouble' ? /^[+-]?(\d+\.?\d*|\.\d+)$/.test(w) : false);
  }
  const k = kind[name];
  if (!k) return undefined;
  const said = ip.peekWord();
  if (said === null) throw ip.thrown('NoSuchElementException', null, line);
  const w = k === 'word' ? said : ascii(said);
  // a word that is not a number at all gives no message; a number that is too big does
  if (k === 'int' || k === 'long') {
    if (!/^[+-]?\d+$/.test(w)) throw ip.thrown('InputMismatchException', null, line);
    const n = BigInt(w);
    if (k === 'int' && (n > 2147483647n || n < -2147483648n)) throw ip.thrown('InputMismatchException', `For input string: "${w}"`, line);
    ip.takeWord();
    return k === 'int' ? I(Number(n)) : L(n);
  }
  if (k === 'double') {
    if (!/^[+-]?(\d+\.?\d*|\.\d+)$/.test(w)) throw ip.thrown('InputMismatchException', null, line);
    ip.takeWord();
    return D(Number(w));
  }
  if (k === 'boolean') {
    if (!/^(true|false)$/i.test(w)) throw ip.thrown('InputMismatchException', null, line);
    ip.takeWord();
    return B(w.toLowerCase() === 'true');
  }
  ip.takeWord();
  return S(w);
}

/* ------------------------------------------------------------------ static members */
export const STATIC_CLASSES = new Set(['System', 'Math', 'Integer', 'Double', 'Long', 'Float', 'Character', 'Boolean', 'Byte', 'Short', 'String', 'Arrays', 'Collections', 'List', 'Set', 'Map', 'Objects', 'IntStream', 'Stream', 'Collectors', 'Comparator', 'IO', 'Optional', 'Entry', 'Function', 'Locale']);
export const NEW_CLASSES = new Set(['ArrayList', 'LinkedList', 'Stack', 'ArrayDeque', 'Vector', 'HashMap', 'LinkedHashMap', 'TreeMap', 'HashSet', 'LinkedHashSet', 'TreeSet', 'StringBuilder', 'StringBuffer', 'Scanner', 'Random', 'Object', 'String']);
/** Library types that may appear in declarations. */
export const TYPE_NAMES = new Set([...STATIC_CLASSES, ...NEW_CLASSES, 'Collection', 'Iterable', 'Iterator', 'Queue', 'Deque', 'Number', 'CharSequence', 'Comparable', 'Runnable', 'Function', 'BiFunction', 'Predicate', 'BiPredicate', 'Consumer', 'BiConsumer', 'Supplier', 'UnaryOperator', 'BinaryOperator', 'IntBinaryOperator', 'IntUnaryOperator', 'IntPredicate', 'IntFunction', 'ToIntFunction', 'ToDoubleFunction', 'OptionalInt', 'OptionalDouble', 'DoubleStream', 'AutoCloseable', 'Void', 'Class', 'var', 'void']);
/** Which import a name needs. Names from java.lang need none. */
export const IMPORT_OF: Record<string, string> = Object.fromEntries([
  ...['ArrayList', 'LinkedList', 'Stack', 'ArrayDeque', 'Vector', 'HashMap', 'LinkedHashMap', 'TreeMap', 'HashSet', 'LinkedHashSet', 'TreeSet', 'Scanner', 'Random', 'Arrays', 'Collections', 'List', 'Set', 'Map', 'Objects', 'Optional', 'OptionalInt', 'OptionalDouble', 'Collection', 'Iterator', 'Queue', 'Deque', 'Comparator', 'InputMismatchException', 'NoSuchElementException', 'ConcurrentModificationException', 'EmptyStackException', 'Locale'].map((n) => [n, 'java.util']),
  ...['Function', 'BiFunction', 'Predicate', 'BiPredicate', 'Consumer', 'BiConsumer', 'Supplier', 'UnaryOperator', 'BinaryOperator', 'IntBinaryOperator', 'IntUnaryOperator', 'IntPredicate', 'IntFunction', 'ToIntFunction', 'ToDoubleFunction'].map((n) => [n, 'java.util.function']),
  ...['IntStream', 'DoubleStream', 'Stream', 'Collectors'].map((n) => [n, 'java.util.stream']),
  ...['IOException', 'FileNotFoundException'].map((n) => [n, 'java.io']),
]);
/** Real JDK names the tracer does not implement: we say "not supported here", never "does not exist". */
export const JDK_ONLY = new Set('Thread ExecutorService Executors Files Path Paths File FileReader FileWriter BufferedReader BufferedWriter PrintWriter InputStreamReader LocalDate LocalTime LocalDateTime Duration Instant DateTimeFormatter BigDecimal BigInteger AtomicInteger Pattern Matcher Runtime Process HttpClient Connection DriverManager PreparedStatement ResultSet StringJoiner EnumMap PriorityQueue ConcurrentHashMap CompletableFuture Callable Future TimeUnit UUID DecimalFormat Record Enum JFrame'.split(' '));

let out: Nat | null = null;
export const printStream = (): Nat => (out ??= new Nat('PrintStream', null));

export function staticField(cls: string, name: string): V | undefined {
  switch (`${cls}.${name}`) {
    case 'System.out':
    case 'System.err':
      return printStream();
    case 'System.in':
      return new Nat('InputStream', null);
    // The tracer always writes numbers the way Locale.US does, so these are the only ones it may accept.
    case 'Locale.US':
    case 'Locale.UK':
    case 'Locale.ENGLISH':
    case 'Locale.ROOT':
      return new Nat('Locale', null);
    case 'Math.PI':
      return D(Math.PI);
    case 'Math.E':
      return D(Math.E);
    case 'Integer.MAX_VALUE':
      return I(2147483647);
    case 'Integer.MIN_VALUE':
      return I(-2147483648);
    case 'Long.MAX_VALUE':
      return L(2n ** 63n - 1n);
    case 'Long.MIN_VALUE':
      return L(-(2n ** 63n));
    case 'Double.MAX_VALUE':
      return D(Number.MAX_VALUE);
    case 'Double.MIN_VALUE':
      return D(5e-324);
    case 'Double.POSITIVE_INFINITY':
      return D(Number.POSITIVE_INFINITY);
    case 'Double.NEGATIVE_INFINITY':
      return D(Number.NEGATIVE_INFINITY);
    case 'Double.NaN':
      return D(Number.NaN);
    case 'Byte.MAX_VALUE':
      return new Prim('byte', 127);
    case 'Byte.MIN_VALUE':
      return new Prim('byte', -128);
    case 'Short.MAX_VALUE':
      return new Prim('short', 32767);
    case 'Short.MIN_VALUE':
      return new Prim('short', -32768);
    case 'Character.MAX_VALUE':
      return new Prim('char', 65535);
    case 'Boolean.TRUE':
      return box(B(true));
    case 'Boolean.FALSE':
      return box(B(false));
  }
  return undefined;
}

/** Java reads whole numbers in the digits of any script, so "٣٤" is 34. (Double.parseDouble does not.) */
const ascii = (s: string) => s.replace(/[\u0660-\u0669\u06f0-\u06f9]/g, (c) => String(c.charCodeAt(0) & 15));

const parseIntJ = (ip: Interp, v: V, line: number, big = false): Prim => {
  const s = v === null ? null : ip.str(v);
  const bad = () => ip.thrown('NumberFormatException', s === null ? 'Cannot parse null string' : s === '' ? 'For input string: ""' : `For input string: "${s}"`, line);
  if (s === null || !/^[+-]?\d+$/.test(ascii(s))) throw bad();
  const n = BigInt(ascii(s));
  const lim = big ? 2n ** 63n : 2n ** 31n;
  if (n >= lim || n < -lim) throw bad();
  return big ? L(n) : I(Number(n));
};

export function callStatic(ip: Interp, cls: string, name: string, a: V[], line: number): V | undefined {
  const p = (i: number) => a[i] as Prim;
  const n = (i: number) => num(p(i));
  const key = `${cls}.${name}`;
  if (cls === 'Collectors') return collector(ip, name, a, line);
  if (cls === 'IO') {
    if (name === 'println') ip.print(`${a.length ? ip.str(a[0]!) : ''}\n`);
    else if (name === 'print') ip.print(ip.str(a[0]!));
    else if (name === 'readln') {
      if (a.length) ip.print(ip.str(a[0]!));
      return S(ip.readLine(line));
    } else return undefined;
    return null;
  }
  if (cls === 'Math') {
    const kind = a.length ? (a.length === 1 ? p(0).t : [p(0).t, p(1).t].includes('double') ? 'double' : [p(0).t, p(1).t].includes('float') ? 'float' : [p(0).t, p(1).t].includes('long') ? 'long' : 'int') : 'double';
    const keep = (x: number | bigint): Prim => (kind === 'double' || kind === 'float' ? new Prim(kind, Number(x)) : kind === 'long' ? L(BigInt(x)) : I(Number(x)));
    const one: Record<string, (x: number) => number> = { sqrt: Math.sqrt, cbrt: Math.cbrt, floor: Math.floor, ceil: Math.ceil, sin: Math.sin, cos: Math.cos, tan: Math.tan, log: Math.log, log10: Math.log10, exp: Math.exp, asin: Math.asin, acos: Math.acos, atan: Math.atan, toRadians: (x) => (x / 180) * Math.PI, toDegrees: (x) => (x * 180) / Math.PI, signum: Math.sign };
    if (one[name]) return D(one[name](n(0)));
    switch (name) {
      case 'abs':
        return kind === 'int' && n(0) === -2147483648 ? I(n(0)) : keep(kind === 'long' ? ((p(0).v as bigint) < 0n ? -(p(0).v as bigint) : (p(0).v as bigint)) : Math.abs(n(0)));
      case 'max':
      case 'min': {
        const [x, y] = [convert(p(0), kind as 'int'), convert(p(1), kind as 'int')];
        return (name === 'max' ? (x.v as number) >= (y.v as number) : (x.v as number) <= (y.v as number)) ? x : y;
      }
      case 'pow':
        return D(n(0) ** n(1));
      case 'hypot':
        return D(Math.hypot(n(0), n(1)));
      case 'atan2':
        return D(Math.atan2(n(0), n(1)));
      case 'round':
        return p(0).t === 'float' ? convert(D(Math.floor(n(0) + 0.5)), 'int') : convert(D(Math.floor(n(0) + 0.5)), 'long');
      case 'rint': {
        const f = Math.floor(n(0));
        const r = n(0) - f;
        return D(r < 0.5 ? f : r > 0.5 ? f + 1 : f % 2 === 0 ? f : f + 1);
      }
      case 'random':
        return D(ip.random().double());
      case 'floorMod':
        if (n(1) === 0) throw ip.thrown('ArithmeticException', '/ by zero', line);
        return keep(((n(0) % n(1)) + n(1)) % n(1));
      case 'floorDiv':
        if (n(1) === 0) throw ip.thrown('ArithmeticException', '/ by zero', line);
        return keep(Math.floor(n(0) / n(1)));
      case 'addExact':
      case 'multiplyExact':
      case 'subtractExact': {
        const [x, y] = [BigInt(p(0).v as number), BigInt(p(1).v as number)];
        const r = name === 'addExact' ? x + y : name === 'multiplyExact' ? x * y : x - y;
        const lim = kind === 'long' ? 2n ** 63n : 2n ** 31n;
        if (r >= lim || r < -lim) throw ip.thrown('ArithmeticException', kind === 'long' ? 'long overflow' : 'integer overflow', line);
        return keep(r);
      }
    }
    return undefined;
  }
  if (WRAP[cls]) {
    const t = WRAP[cls];
    switch (name) {
      case 'parseInt':
        if (a[1]) {
          const r = Number.parseInt(ascii(ip.str(a[0]!)), n(1));
          if (Number.isNaN(r)) throw ip.thrown('NumberFormatException', `For input string: "${ip.str(a[0]!)}"${n(1) === 10 ? '' : ` under radix ${n(1)}`}`, line);
          return I(r);
        }
        return parseIntJ(ip, a[0]!, line);
      case 'parseLong':
        return parseIntJ(ip, a[0]!, line, true);
      case 'parseDouble':
      case 'parseFloat': {
        if (a[0] === null) throw ip.thrown('NullPointerException', null, line);
        const s = ip.str(a[0]!).trim();
        if (!/^[+-]?(\d+\.?\d*|\.\d+)([eE][+-]?\d+)?[dDfF]?$/.test(s)) throw ip.thrown('NumberFormatException', s === '' ? 'empty String' : `For input string: "${s}"`, line);
        return convert(D(Number.parseFloat(s)), t);
      }
      case 'parseBoolean':
        return B(a[0] !== null && ip.str(a[0]!).toLowerCase() === 'true');
      case 'valueOf':
        if (a[0] instanceof Str) return box(callStatic(ip, cls, `parse${cls === 'Integer' ? 'Int' : cls}`, a, line) as Prim);
        return box(convert(p(0), t));
      case 'toString':
        if (a[1]) return S(BigInt(p(0).v as number).toString(n(1)));
        return S(fmtPrim(p(0)));
      case 'compare':
        return I(t === 'char' ? n(0) - n(1) : Math.sign(ip.compare(p(0), p(1))));
      case 'max':
      case 'min':
      case 'abs':
        return callStatic(ip, 'Math', name, a, line);
      case 'sum':
        return ip.arith('+', p(0), p(1), line);
      case 'hashCode':
        return I(ip.hash(p(0)));
      case 'toBinaryString':
        return S((n(0) >>> 0).toString(2));
      case 'toHexString':
        return S((n(0) >>> 0).toString(16));
      case 'isNaN':
        return B(Number.isNaN(n(0)));
      case 'bitCount':
        return I((n(0) >>> 0).toString(2).replace(/0/g, '').length);
    }
    if (cls === 'Character') {
      const ch = fmtPrim(convert(p(0), 'char'));
      switch (name) {
        case 'isDigit':
          return B(/\p{Nd}/u.test(ch));
        case 'isLetter':
        case 'isAlphabetic':
          return B(/\p{L}/u.test(ch));
        case 'isLetterOrDigit':
          return B(/[\p{L}\p{Nd}]/u.test(ch));
        case 'isUpperCase':
          return B(/\p{Lu}/u.test(ch));
        case 'isLowerCase':
          return B(/\p{Ll}/u.test(ch));
        case 'isWhitespace':
          return B(/\s/.test(ch));
        case 'toUpperCase':
          return C(ch.toUpperCase());
        case 'toLowerCase':
          return C(ch.toLowerCase());
        case 'getNumericValue':
          return I(/\d/.test(ascii(ch)) ? Number(ascii(ch)) : /[a-z]/i.test(ch) ? ch.toLowerCase().charCodeAt(0) - 87 : -1);
      }
    }
    return undefined;
  }
  switch (key) {
    case 'System.currentTimeMillis':
      return L(BigInt(Date.now()));
    case 'System.nanoTime':
      return L(BigInt(Math.round(performance.now() * 1e6)));
    case 'System.lineSeparator':
      return S('\n');
    case 'System.exit':
      throw ip.exit();
    case 'System.arraycopy': {
      const [src, dst] = [a[0] as Arr, a[2] as Arr];
      const part = src.d.slice(n(1), n(1) + n(4));
      if (n(1) + n(4) > src.d.length || n(3) + n(4) > dst.d.length) throw ip.thrown('ArrayIndexOutOfBoundsException', `arraycopy: last source index ${n(1) + n(4)} out of bounds for length ${src.d.length}`, line);
      part.forEach((x, i) => (dst.d[n(3) + i] = x));
      return null;
    }
    case 'String.valueOf':
    case 'String.copyValueOf':
      return S(printable(ip, a[0]!));
    case 'String.format': {
      const f = noLocale(a);
      return S(format(ip, ip.str(f[0]!), spread(f.slice(1)), line));
    }
    case 'Locale.setDefault':
      return null;
    case 'String.join':
      return S((a.length === 2 && !(a[1] instanceof Str) ? ip.items(a[1]!, line) : a.slice(1)).map((x) => ip.str(x)).join(ip.str(a[0]!)));
    case 'List.of':
    case 'Set.of':
    case 'Arrays.asList': {
      const xs = a.length === 1 && a[0] instanceof Arr ? a[0].d : a;
      if (cls !== 'Arrays' && xs.some((x) => x === null)) throw ip.thrown('NullPointerException', null, line);
      if (cls === 'Set') {
        const s = mkSet(ip, 'ImmutableSet', xs);
        if ((s.d as JMap).e.length !== xs.length) throw ip.thrown('IllegalArgumentException', 'duplicate element', line);
        return s;
      }
      return mkList(xs, cls === 'Arrays' ? 'ArrayList' : 'ImmutableList');
    }
    case 'List.copyOf':
      return mkList(ip.items(a[0]!, line), 'ImmutableList');
    case 'Set.copyOf':
      return mkSet(ip, 'ImmutableSet', ip.items(a[0]!, line));
    case 'Map.of': {
      const m = new JMap('linked');
      for (let i = 0; i < a.length; i += 2) m.put(ip, a[i]!, a[i + 1]!);
      return new Nat('ImmutableMap', m);
    }
    case 'Map.entry':
      return new Nat('Entry', { m: null, x: { k: boxV(a[0]!), v: boxV(a[1]!), h: 0, seq: 0 } });
    case 'Objects.equals':
      return B(ip.equals(a[0]!, a[1]!));
    case 'Objects.hash': {
      let h = 1;
      for (const x of spread(a)) h = (Math.imul(31, h) + (x === null ? 0 : ip.hash(x))) | 0;
      return I(h);
    }
    case 'Objects.requireNonNull':
      if (a[0] === null) throw ip.thrown('NullPointerException', a[1] ? ip.str(a[1]) : null, line);
      return a[0]!;
    case 'Objects.isNull':
      return B(a[0] === null);
    case 'Objects.nonNull':
      return B(a[0] !== null);
    case 'Objects.toString':
      return S(ip.str(a[0]!));
    case 'Optional.of':
      return optional(boxV(a[0]!));
    case 'Optional.empty':
      return optional(undefined);
    case 'Optional.ofNullable':
      return optional(a[0] === null ? undefined : boxV(a[0]!));
    case 'IntStream.range':
    case 'IntStream.rangeClosed': {
      const [from, to] = [n(0), n(1) + (name === 'range' ? 0 : 1)];
      return stream((function* () { for (let i = from; i < to; i++) yield I(i); })(), 'int');
    }
    case 'IntStream.of':
      return stream(a[0] instanceof Arr ? a[0].d : a, 'int');
    case 'Stream.of':
      return stream((a.length === 1 && a[0] instanceof Arr ? a[0].d : a).map(boxV), 'obj');
    case 'Stream.iterate':
      return stream((function* () {
        let x: V = a[0]!;
        const three = a.length === 3;
        while (!three || (ip.invokeFn(a[1]!, [x], line) as Prim).v === true) {
          yield x;
          x = boxV(ip.invokeFn(a[three ? 2 : 1]!, [x], line));
        }
      })(), 'obj');
    case 'Function.identity':
      return new Fn((x) => x[0]!);
    case 'Comparator.naturalOrder':
      return new Fn((x) => I(ip.compare(x[0]!, x[1]!)));
    case 'Comparator.reverseOrder':
    case 'Collections.reverseOrder':
      return new Fn((x) => I(ip.compare(x[1]!, x[0]!)));
    case 'Comparator.comparing':
    case 'Comparator.comparingInt':
    case 'Comparator.comparingDouble':
    case 'Comparator.comparingLong': {
      const f = a[0]!;
      const g = a[1];
      return new Fn((x) => {
        const [l, r] = [ip.invokeFn(f, [x[0]!], line), ip.invokeFn(f, [x[1]!], line)];
        return g ? ip.invokeFn(g, [l, r], line) : I(ip.compare(l, r));
      });
    }
    case 'Entry.comparingByKey':
    case 'Entry.comparingByValue': {
      const get = (e: V) => (name === 'comparingByKey' ? (e as Nat).d.x.k : (e as Nat).d.x.v) as V;
      return new Fn((x) => (a[0] ? ip.invokeFn(a[0], [get(x[0]!), get(x[1]!)], line) : I(ip.compare(get(x[0]!), get(x[1]!)))));
    }
  }
  if (cls === 'Collections') {
    const o = a[0];
    if (name === 'emptyList') return mkList([], 'ImmutableList');
    if (!(o instanceof Nat)) return undefined;
    const d = o.d as V[];
    if (['sort', 'reverse', 'shuffle', 'swap'].includes(name) && o.type === 'ImmutableList') throw ip.thrown('UnsupportedOperationException', null, line);
    switch (name) {
      case 'sort':
        return onList(ip, o, 'sort', a.slice(1), line);
      case 'reverse':
        d.reverse();
        return null;
      case 'shuffle': {
        const r = a[1] ? ((a[1] as Nat).d as JRandom) : ip.random();
        for (let i = d.length; i > 1; i--) {
          const j = r.int(i);
          [d[i - 1], d[j]] = [d[j]!, d[i - 1]!];
        }
        return null;
      }
      case 'swap':
        [d[n(1)], d[n(2)]] = [d[n(2)]!, d[n(1)]!];
        return null;
      case 'max':
      case 'min': {
        const xs = ip.items(o, line);
        if (!xs.length) throw ip.thrown('NoSuchElementException', null, line);
        const c = (x: V, y: V) => (a[1] ? num(ip.invokeFn(a[1], [x, y], line) as Prim) : ip.compare(x, y));
        return xs.reduce((b, x) => ((name === 'max' ? c(x, b) > 0 : c(x, b) < 0) ? x : b));
      }
      case 'frequency':
        return I(ip.items(o, line).filter((x) => ip.equals(x, a[1]!)).length);
      case 'unmodifiableList':
        return mkList(d, 'ImmutableList');
      case 'addAll':
        a.slice(1).forEach((x) => d.push(boxV(x)));
        return B(true);
    }
    return undefined;
  }
  if (cls === 'Arrays') {
    const o = a[0];
    if (!(o instanceof Arr)) return undefined;
    switch (name) {
      case 'toString':
        return S(`[${o.d.map((x) => ip.str(x)).join(', ')}]`);
      case 'deepToString': {
        const deep = (x: V): string => (x instanceof Arr ? `[${x.d.map(deep).join(', ')}]` : ip.str(x));
        return S(deep(o));
      }
      case 'sort': {
        const c = a.length === 2 ? a[1]! : null;
        const cmp = (x: V, y: V) => (c ? num(ip.invokeFn(c, [x, y], line) as Prim) : ip.compare(x, y));
        if (a.length === 3) o.d.splice(n(1), n(2) - n(1), ...o.d.slice(n(1), n(2)).sort(cmp));
        else o.d.sort(cmp);
        return null;
      }
      case 'fill':
        o.d.fill(ip.coerce(a[1]!, o.elem, line));
        return null;
      case 'copyOf': {
        const len = n(1);
        return new Arr(o.elem, Array.from({ length: len }, (_, i) => o.d[i] ?? ip.zero(o.elem)));
      }
      case 'copyOfRange':
        return new Arr(o.elem, Array.from({ length: n(2) - n(1) }, (_, i) => o.d[n(1) + i] ?? ip.zero(o.elem)));
      case 'equals':
        return B(a[1] instanceof Arr && a[1].d.length === o.d.length && o.d.every((x, i) => ip.equals(boxV(x), boxV((a[1] as Arr).d[i]!))));
      case 'stream':
        return stream(o.d, o.elem.d === 0 && ['int', 'double', 'long'].includes(o.elem.n) ? (o.elem.n as 'int') : 'obj');
      case 'binarySearch': {
        let [lo, hi] = [0, o.d.length - 1];
        while (lo <= hi) {
          const mid = (lo + hi) >>> 1;
          const r = ip.compare(o.d[mid]!, a[1]!);
          if (r < 0) lo = mid + 1;
          else if (r > 0) hi = mid - 1;
          else return I(mid);
        }
        return I(-(lo + 1));
      }
    }
  }
  return undefined;
}

/* ------------------------------------------------------------------ new X(...) */
export function construct(ip: Interp, type: string, a: V[], line: number): V | undefined {
  const [x] = a;
  if (LISTS.has(type)) return mkList(x instanceof Nat || x instanceof Obj ? ip.items(x, line) : [], type);
  if (SETS.has(type)) {
    const s = mkSet(ip, type, x instanceof Nat ? ip.items(x, line) : []);
    if (x instanceof Fn) (s.d as JMap).cmp = (p, q) => num(ip.invokeFn(x, [p, q], line) as Prim);
    return s;
  }
  if (MAPS.has(type)) {
    const m = new JMap(setKind(type));
    if (x instanceof Fn) m.cmp = (p, q) => num(ip.invokeFn(x, [p, q], line) as Prim);
    if (x instanceof Nat) for (const e of (x.d as JMap).all(ip)) m.put(ip, e.k, e.v);
    return new Nat(type, m);
  }
  switch (type) {
    case 'StringBuilder':
    case 'StringBuffer':
      return new Nat('StringBuilder', { s: x instanceof Str ? x.s : '' });
    case 'Scanner':
      if (x instanceof Str) return undefined;
      return new Nat('Scanner', null);
    case 'Random':
      return new Nat('Random', x instanceof Prim ? new JRandom(convert(x, 'long').v as bigint) : ip.random());
    case 'Object':
      return new Nat('Object', null);
    case 'String':
      return S(x === undefined ? '' : printable(ip, x));
  }
  return undefined;
}
