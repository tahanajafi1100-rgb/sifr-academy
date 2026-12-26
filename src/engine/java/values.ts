/** Runtime values of the Java tracer, with Java's number rules and number formatting. */
import type { ClassDecl, Method, TypeRef } from './parser.ts';

export type PT = 'int' | 'long' | 'double' | 'float' | 'char' | 'byte' | 'short' | 'boolean';

export class Prim {
  t: PT;
  v: number | bigint | boolean;
  boxed: boolean;
  constructor(t: PT, v: number | bigint | boolean, boxed = false) {
    this.t = t;
    this.v = v;
    this.boxed = boxed;
  }
}
/** Strings are objects, so that == compares identity exactly like Java does. */
export class Str {
  s: string;
  constructor(s: string) {
    this.s = s;
  }
}
let nextId = 1;
export const resetIds = () => {
  nextId = 1;
};
export class Arr {
  id = nextId++;
  elem: TypeRef;
  d: V[];
  constructor(elem: TypeRef, d: V[]) {
    this.elem = elem;
    this.d = d;
  }
}
export interface Slot {
  v: V | undefined;
  type: TypeRef;
}
export interface Cls {
  name: string;
  decl: ClassDecl;
  sup: Cls | null;
  ifaces: Cls[];
  statics: Map<string, Slot>;
  consts: Obj[];
  state: 0 | 1 | 2;
  lib?: string;
  env?: Map<string, Slot>[];
  envSelf?: Obj | null;
  envCls?: Cls;
}
export class Obj {
  id = nextId++;
  cls: Cls;
  /** keyed by "DeclaringClass.field" because a subclass may reuse a private field name */
  f = new Map<string, Slot>();
  ord = -1;
  label = '';
  stack = '';
  /** set when this object is a lambda standing in for one of the program's interfaces */
  fn?: Fn;
  constructor(cls: Cls) {
    this.cls = cls;
  }
}
/** An object from the Java library, e.g. an ArrayList. `d` is its JS-side data. */
export class Nat {
  id = nextId++;
  type: string;
  // biome-ignore lint: library objects hold whatever their implementation needs
  d: any;
  mod = 0;
  /** keySet()/entrySet(): the map this set is a view of */
  view?: Nat;
  constructor(type: string, d: unknown) {
    this.type = type;
    this.d = d;
  }
}
export class Fn {
  call: (args: V[]) => V | undefined;
  constructor(call: (args: V[]) => V | undefined) {
    this.call = call;
  }
}
export type V = Prim | Str | Arr | Obj | Nat | Fn | null;

export interface Found {
  m: Method;
  cls: Cls;
}

/* ------------------------------------------------------------------ constructors */
export const I = (n: number): Prim => new Prim('int', n | 0);
export const D = (n: number): Prim => new Prim('double', n);
export const L = (n: bigint): Prim => new Prim('long', BigInt.asIntN(64, n));
export const B = (b: boolean): Prim => new Prim('boolean', b);
export const C = (c: string | number): Prim => new Prim('char', typeof c === 'string' ? c.charCodeAt(0) : c & 0xffff);
export const S = (s: string): Str => new Str(s);

export const num = (p: Prim): number => (typeof p.v === 'boolean' ? (p.v ? 1 : 0) : Number(p.v));

export function convert(p: Prim, to: PT): Prim {
  if (p.t === to) return p.boxed ? new Prim(to, p.v) : p;
  if (to === 'boolean' || p.t === 'boolean') return p;
  const v = p.v as number | bigint;
  switch (to) {
    case 'double':
      return new Prim('double', Number(v));
    case 'float':
      return new Prim('float', Math.fround(Number(v)));
    case 'long':
      if (typeof v === 'bigint') return new Prim('long', v);
      if (p.t === 'double' || p.t === 'float') {
        if (Number.isNaN(v)) return new Prim('long', 0n);
        if (v >= 2 ** 63) return new Prim('long', 2n ** 63n - 1n);
        if (v <= -(2 ** 63)) return new Prim('long', -(2n ** 63n));
        return new Prim('long', BigInt(Math.trunc(v)));
      }
      return new Prim('long', BigInt(v));
    default: {
      let i: number;
      if (typeof v === 'bigint') i = Number(BigInt.asIntN(32, v));
      else if (p.t === 'double' || p.t === 'float') i = Number.isNaN(v) ? 0 : v >= 2147483647 ? 2147483647 : v <= -2147483648 ? -2147483648 : Math.trunc(v);
      else i = v;
      if (to === 'int') return new Prim('int', i | 0);
      if (to === 'short') return new Prim('short', (i << 16) >> 16);
      if (to === 'byte') return new Prim('byte', (i << 24) >> 24);
      return new Prim('char', i & 0xffff);
    }
  }
}

/** Integer.valueOf & friends reuse one object for small values, which is why == on boxes is a trap. */
const cache = new Map<string, Prim>();
export function box(p: Prim): Prim {
  if (p.boxed) return p;
  const small = p.t === 'boolean' || (p.t !== 'double' && p.t !== 'float' && Number(p.v) >= -128 && Number(p.v) <= 127);
  if (!small) return new Prim(p.t, p.v, true);
  const k = `${p.t}:${String(p.v)}`;
  let b = cache.get(k);
  if (!b) cache.set(k, (b = new Prim(p.t, p.v, true)));
  return b;
}
export const boxV = (v: V): V => (v instanceof Prim ? box(v) : v);
export const WRAP: Record<string, PT> = { Integer: 'int', Double: 'double', Long: 'long', Float: 'float', Character: 'char', Byte: 'byte', Short: 'short', Boolean: 'boolean' };
export const WRAP_OF: Record<PT, string> = { int: 'Integer', double: 'Double', long: 'Long', float: 'Float', char: 'Character', byte: 'Byte', short: 'Short', boolean: 'Boolean' };

const RANK: Record<string, number> = { double: 4, float: 3, long: 2 };
export const promote = (a: PT, b: PT): PT => {
  const r = Math.max(RANK[a] ?? 1, RANK[b] ?? 1);
  return r === 4 ? 'double' : r === 3 ? 'float' : r === 2 ? 'long' : 'int';
};

/* ------------------------------------------------------------------ number formatting */
export function fmtDouble(x: number): string {
  if (Number.isNaN(x)) return 'NaN';
  if (!Number.isFinite(x)) return x > 0 ? 'Infinity' : '-Infinity';
  if (x === 0) return Object.is(x, -0) ? '-0.0' : '0.0';
  const a = Math.abs(x);
  if (a >= 1e-3 && a < 1e7) {
    const s = String(x);
    return s.includes('.') ? s : `${s}.0`;
  }
  const [m, e] = x.toExponential().split('e') as [string, string];
  return `${m.includes('.') ? m : `${m}.0`}E${Number(e)}`;
}
export function fmtFloat(x: number): string {
  if (!Number.isFinite(x) || x === 0) return fmtDouble(x);
  for (let p = 1; p <= 9; p++) {
    const s = Number(x.toPrecision(p));
    if (Math.fround(s) === x) return fmtDouble(s);
  }
  return fmtDouble(x);
}
export const fmtPrim = (p: Prim): string => {
  switch (p.t) {
    case 'double':
      return fmtDouble(p.v as number);
    case 'float':
      return fmtFloat(p.v as number);
    case 'char':
      return String.fromCharCode(p.v as number);
    default:
      return String(p.v);
  }
};

/** Decimal rounding, half up on the shortest decimal form: what String.format("%.2f") does. */
export function fixed(x: number, prec: number): string {
  if (!Number.isFinite(x)) return Number.isNaN(x) ? 'NaN' : x > 0 ? 'Infinity' : '-Infinity';
  const neg = x < 0 || Object.is(x, -0);
  const [m, e] = Math.abs(x).toExponential().split('e') as [string, string];
  const digits = m.replace('.', '');
  const shift = Number(e) - (digits.length - 1) + prec;
  let n = BigInt(digits);
  if (shift >= 0) n *= 10n ** BigInt(shift);
  else {
    const q = 10n ** BigInt(-shift);
    n = (n + q / 2n) / q;
  }
  const s = n.toString().padStart(prec + 1, '0');
  return (neg ? '-' : '') + (prec ? `${s.slice(0, -prec)}.${s.slice(-prec)}` : s);
}
export const group = (s: string): string => s.replace(/^(-?)(\d+)/, (_, n: string, d: string) => n + d.replace(/\B(?=(\d{3})+$)/g, ','));

export function strHash(s: string): number {
  let h = 0;
  for (let i = 0; i < s.length; i++) h = (Math.imul(31, h) + s.charCodeAt(i)) | 0;
  return h;
}
export function primHash(p: Prim): number {
  switch (p.t) {
    case 'boolean':
      return p.v ? 1231 : 1237;
    case 'long': {
      const u = BigInt.asUintN(64, p.v as bigint);
      return Number(BigInt.asIntN(32, u ^ (u >> 32n)));
    }
    case 'double': {
      const dv = new DataView(new ArrayBuffer(8));
      dv.setFloat64(0, p.v as number);
      return dv.getInt32(0) ^ dv.getInt32(4);
    }
    case 'float': {
      const dv = new DataView(new ArrayBuffer(4));
      dv.setFloat32(0, p.v as number);
      return dv.getInt32(0);
    }
    default:
      return p.v as number;
  }
}

/** java.util.Random: the documented 48-bit linear congruential generator, so a seed gives Java's numbers. */
export class JRandom {
  seed: bigint;
  constructor(seed: bigint) {
    this.seed = (seed ^ 0x5deece66dn) & ((1n << 48n) - 1n);
  }
  next(bits: number): number {
    this.seed = (this.seed * 0x5deece66dn + 0xbn) & ((1n << 48n) - 1n);
    return Number(BigInt.asIntN(32, this.seed >> BigInt(48 - bits)));
  }
  int(bound: number): number {
    let r = this.next(31);
    const m = bound - 1;
    if ((bound & m) === 0) return Number((BigInt(bound) * BigInt(r)) >> 31n);
    for (let u = r; ((u - (r = u % bound) + m) | 0) < 0; u = this.next(31));
    return r;
  }
  range(origin: number, bound: number): number {
    let r = this.next(32);
    const n = (bound - origin) | 0;
    const m = (n - 1) | 0;
    if ((n & m) === 0) return ((r & m) + origin) | 0;
    for (let u = r >>> 1; ((u + m - (r = u % n)) | 0) < 0; u = this.next(32) >>> 1);
    return (r + origin) | 0;
  }
  double(): number {
    return (this.next(26) * 2 ** 27 + this.next(27)) * 2 ** -53;
  }
}
