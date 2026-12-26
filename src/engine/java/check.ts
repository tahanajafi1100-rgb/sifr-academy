/**
 * Compile-time checks modelled on javac. The checker works with the types it can prove; whenever a type
 * is unknown (null) it stays silent, because wrongly rejecting a correct program is worse than missing
 * a mistake. Messages follow javac's wording and are compared with the real one in tests.
 */
import type { Loc } from '../../content/dsl.ts';
import { LIB_EXCEPTIONS, exceptionUnit } from './interp.ts';
import { JavaError, unsupported } from './lexer.ts';
import { IMPORT_OF, JDK_ONLY, STATIC_CLASSES, TYPE_NAMES } from './lib.ts';
import { type ClassDecl, type Expr, type Method, PRIMS, type Stmt, T, type TypeRef, type Unit, typeStr } from './parser.ts';
import { WRAP, WRAP_OF, type PT, promote } from './values.ts';

type Ty = TypeRef | null;
interface Var {
  name: string;
  type: Ty;
  final: boolean;
  /** number of assignments after the declaration */
  writes: number;
  hasInit: boolean;
  depth: number;
}
interface Ctx {
  cls: ClassDecl;
  isStatic: boolean;
  ret: Ty | 'ctor';
  method: string;
  throws: TypeRef[];
  tparams: Set<string>;
}

const INT = T('int');
const DOUBLE = T('double');
const BOOL = T('boolean');
const STRING = T('String');
/** What every class inherits from Object, with its parameter types. */
const OBJECT_METHODS: Record<string, string> = { toString: '', hashCode: '', equals: 'Object', clone: '', finalize: '' };
const NUMERIC = new Set(['int', 'long', 'double', 'float', 'char', 'byte', 'short']);
const w = (s: string) => new Set(s.split(' '));
const OBJ_M = 'equals hashCode toString getClass notify notifyAll wait';
const KNOWN_METHODS: Record<string, Set<string>> = {
  String: w(`charAt chars codePointAt codePoints compareTo compareToIgnoreCase concat contains contentEquals endsWith equalsIgnoreCase getBytes indent indexOf intern isBlank isEmpty lastIndexOf length lines matches regionMatches repeat replace replaceAll replaceFirst split startsWith strip stripIndent stripLeading stripTrailing subSequence substring toCharArray toLowerCase toUpperCase transform translateEscapes trim formatted ${OBJ_M}`),
  StringBuilder: w(`append insert reverse delete deleteCharAt setCharAt setLength length charAt indexOf lastIndexOf substring replace capacity ensureCapacity trimToSize isEmpty chars compareTo repeat subSequence ${OBJ_M}`),
  Scanner: w(`nextInt nextLine next nextDouble nextLong nextBoolean nextFloat nextByte nextShort hasNext hasNextInt hasNextLine hasNextDouble hasNextLong hasNextBoolean close useDelimiter useLocale skip findInLine ${OBJ_M}`),
};
const LIST_M = w(`add addAll addFirst addLast clear clone contains containsAll descendingIterator element ensureCapacity forEach get getFirst getLast indexOf isEmpty iterator lastIndexOf listIterator offer offerFirst offerLast parallelStream peek peekFirst peekLast poll pollFirst pollLast pop push remove removeAll removeFirst removeIf removeLast replaceAll retainAll reversed set size sort spliterator stream subList toArray trimToSize ${OBJ_M}`);
const MAP_M = w(`put get getOrDefault containsKey containsValue putIfAbsent remove merge compute computeIfAbsent computeIfPresent size isEmpty clear keySet values entrySet forEach putAll replace replaceAll clone firstKey lastKey firstEntry lastEntry headMap tailMap floorKey ceilingKey ${OBJ_M}`);
const SET_M = w(`add addAll remove removeAll retainAll removeIf contains containsAll size isEmpty clear iterator stream forEach toArray clone first last headSet tailSet floor ceiling higher lower pollFirst pollLast parallelStream ${OBJ_M}`);
for (const n of ['List', 'ArrayList', 'LinkedList']) KNOWN_METHODS[n] = LIST_M;
for (const n of ['Map', 'HashMap', 'TreeMap', 'LinkedHashMap']) KNOWN_METHODS[n] = MAP_M;
for (const n of ['Set', 'HashSet', 'TreeSet', 'LinkedHashSet']) KNOWN_METHODS[n] = SET_M;

const RETURNS: Record<string, Record<string, Ty>> = {
  String: { length: INT, charAt: T('char'), substring: STRING, indexOf: INT, lastIndexOf: INT, contains: BOOL, equals: BOOL, equalsIgnoreCase: BOOL, startsWith: BOOL, endsWith: BOOL, isEmpty: BOOL, isBlank: BOOL, matches: BOOL, compareTo: INT, compareToIgnoreCase: INT, toUpperCase: STRING, toLowerCase: STRING, trim: STRING, strip: STRING, replace: STRING, replaceAll: STRING, repeat: STRING, concat: STRING, formatted: STRING, toString: STRING, hashCode: INT, split: T('String', 1), toCharArray: T('char', 1) },
  StringBuilder: { length: INT, charAt: T('char'), toString: STRING, append: T('StringBuilder'), reverse: T('StringBuilder'), insert: T('StringBuilder') },
  Scanner: { nextInt: INT, nextDouble: DOUBLE, nextLong: T('long'), nextLine: STRING, next: STRING, nextBoolean: BOOL, hasNextInt: BOOL, hasNextLine: BOOL, hasNext: BOOL },
  Math: { sqrt: DOUBLE, cbrt: DOUBLE, pow: DOUBLE, random: DOUBLE, floor: DOUBLE, ceil: DOUBLE, sin: DOUBLE, cos: DOUBLE, tan: DOUBLE, log: DOUBLE, log10: DOUBLE, exp: DOUBLE, hypot: DOUBLE },
  Integer: { parseInt: INT, valueOf: T('Integer'), toString: STRING, toBinaryString: STRING, toHexString: STRING, compare: INT },
  Double: { parseDouble: DOUBLE, valueOf: T('Double'), toString: STRING, compare: INT },
  Long: { parseLong: T('long'), toString: STRING },
  Boolean: { parseBoolean: BOOL, toString: STRING },
  Character: { isDigit: BOOL, isLetter: BOOL, isLetterOrDigit: BOOL, isUpperCase: BOOL, isLowerCase: BOOL, isWhitespace: BOOL, getNumericValue: INT },
  Arrays: { toString: STRING, deepToString: STRING, equals: BOOL },
  Random: { nextInt: INT, nextDouble: DOUBLE, nextBoolean: BOOL },
};
const STATIC_STRING: Record<string, Ty> = { valueOf: STRING, format: STRING, join: STRING };

export function check(unit: Unit): void {
  const classes = new Map<string, ClassDecl>();
  const register = (c: ClassDecl) => {
    if (classes.has(c.name) && !LIB_EXCEPTIONS.has(c.name)) throw err(c.line, `duplicate class: ${c.name}`, ['Two classes have the same name. Rename one of them.', 'صنفان بالاسم نفسه. غيّر اسم أحدهما.']);
    classes.set(c.name, c);
    c.inner.forEach(register);
  };
  for (const c of exceptionUnit().classes) classes.set(c.name, c);
  unit.classes.forEach(register);

  function err(line: number, msg: string, help: Loc): JavaError {
    return new JavaError('compile', line, msg, help);
  }

  /* ------------------------------------------------------------ class relations */
  const parents = (c: ClassDecl): ClassDecl[] => [c.ext, ...c.impls].flatMap((t) => (t && classes.get(t.n) ? [classes.get(t.n)!] : []));
  const isSub = (a: string, b: string): boolean => a === b || (classes.get(a) ? parents(classes.get(a)!).some((x) => isSub(x.name, b)) : false);
  /** True when every ancestor is a class we can see, so "not a subtype" is certain. */
  const closed = (n: string): boolean => {
    const c = classes.get(n);
    return !!c && [c.ext, ...c.impls].every((t) => !t || closed(t.n));
  };
  const isEx = (n: string) => isSub(n, 'Throwable');
  const isChecked = (n: string) => isEx(n) && !isSub(n, 'RuntimeException') && !isSub(n, 'Error');
  const outermost = (c: ClassDecl): string => (c.outer && classes.has(c.outer) ? outermost(classes.get(c.outer)!) : c.name);

  function methods(c: ClassDecl, name: string, seen = new Set<string>()): Method[] {
    if (seen.has(c.name)) return [];
    seen.add(c.name);
    const own = c.methods.filter((m) => m.name === name);
    const up = parents(c).flatMap((p) => methods(p, name, seen)).filter((m) => !own.some((o) => psig(o) === psig(m)));
    return [...own, ...up];
  }
  const psig = (m: Method) => m.params.map((p) => p.type.n + '[]'.repeat(p.type.d)).join(',');
  const plist = (ps: { type: TypeRef }[]) => ps.map((p) => typeStr(p.type)).join(',');
  function field(c: ClassDecl, name: string): { type: TypeRef; mods: Set<string>; owner: ClassDecl } | undefined {
    const f = c.fields.find((x) => x.name === name);
    if (f) return { type: f.type, mods: f.mods, owner: c };
    const r = c.comps.find((x) => x.name === name);
    if (r) return { type: r.type, mods: new Set(['private', 'final']), owner: c };
    if (c.consts.some((x) => x.name === name)) return { type: T(c.name), mods: new Set(['public', 'static', 'final']), owner: c };
    for (const p of parents(c)) {
      const x = field(p, name);
      if (x) return x;
    }
    return undefined;
  }

  /* ------------------------------------------------------------ state */
  let ctx!: Ctx;
  let scopes: Map<string, Var>[] = [];
  let unset = new Set<Var>();
  let targets: { label?: string; broke: boolean; sw: boolean }[] = [];
  let handlers: string[][] = [];
  let lambdaDepth = 0;
  let captures: { v: Var; line: number; anon: boolean }[] = [];

  const lookup = (name: string): Var | undefined => {
    for (let i = scopes.length - 1; i >= 0; i--) {
      const v = scopes[i]!.get(name);
      if (v) return v;
    }
    return undefined;
  };
  function declare(name: string, type: Ty, line: number, o: { final?: boolean; init: boolean; lenient?: boolean }): Var {
    if (!o.lenient && lookup(name)) throw err(line, `variable ${name} is already defined in method ${ctx.method}`, [`\`${name}\` already exists in this method. To change its value, write \`${name} = …;\` without the type. To make a new variable, choose another name.`, `\`${name}\` موجود أصلًا في هذه الدالة. لتغيير قيمته اكتب \`${name} = …;\` بدون النوع، ولإنشاء متغير جديد اختر اسمًا آخر.`]);
    const v: Var = { name, type, final: o.final ?? false, writes: 0, hasInit: o.init, depth: lambdaDepth };
    scopes[scopes.length - 1]!.set(name, v);
    if (!o.init) unset.add(v);
    return v;
  }
  const scoped = <R>(f: () => R): R => {
    scopes.push(new Map());
    try {
      return f();
    } finally {
      scopes.pop();
    }
  };

  /* ------------------------------------------------------------ type names */
  const imported = (n: string) => {
    const pkg = IMPORT_OF[n];
    return !pkg || unit.implicit || unit.imports.has(`${pkg}.${n}`) || unit.imports.has(`${pkg}.*`) || (n === 'Entry' && (unit.imports.has('java.util.Map') || unit.imports.has('java.util.Map.Entry')));
  };
  function needImport(n: string, line: number) {
    if (classes.has(n) && !LIB_EXCEPTIONS.has(n)) return;
    if (!imported(n)) throw err(line, `cannot find symbol\n  symbol:   class ${n}`, [`\`${n}\` is not available until you import it. Add this at the top of the file: \`import ${IMPORT_OF[n]}.${n};\``, `لا يمكن استخدام \`${n}\` قبل استيراده. أضف هذا السطر في أعلى الملف: \`import ${IMPORT_OF[n]}.${n};\``]);
  }
  const TYPO: Record<string, string> = { string: 'String', Int: 'int', integer: 'int', bool: 'boolean', Bool: 'boolean', Char: 'char', str: 'String', float64: 'double', system: 'System', math: 'Math', scanner: 'Scanner' };
  function noClass(n: string, line: number): JavaError {
    const fix = TYPO[n];
    return err(line, `cannot find symbol\n  symbol:   class ${n}`, fix
      ? [`Java has no type called \`${n}\`. Did you mean \`${fix}\`? Capital letters matter in Java.`, `لا يوجد في جافا نوع اسمه \`${n}\`. هل تقصد \`${fix}\`؟ حالة الأحرف مهمة في جافا.`]
      : [`Java does not know a class called \`${n}\`. Check the spelling and the capital letters, or define the class.`, `لا تعرف جافا صنفًا اسمه \`${n}\`. راجع الإملاء وحالة الأحرف، أو عرّف هذا الصنف.`]);
  }
  function checkType(t: TypeRef, line: number, tps: Set<string> = ctx?.tparams ?? new Set()) {
    t.a.forEach((x) => {
      if (PRIMS.has(x.n) && x.d === 0) throw err(line, `unexpected type\n  required: reference\n  found:    ${x.n}`, [`Collections cannot hold the primitive type \`${x.n}\`. Use its object version: \`${WRAP_OF[x.n as PT]}\`.`, `لا تستطيع المجموعات حمل النوع الأولي \`${x.n}\`. استخدم نسخته الكائنية: \`${WRAP_OF[x.n as PT]}\`.`]);
      checkType(x, line, tps);
    });
    if (PRIMS.has(t.n) || t.n === 'void' || t.n === 'var' || tps.has(t.n) || classes.has(t.n)) {
      if (LIB_EXCEPTIONS.has(t.n)) needImport(t.n, line);
      return;
    }
    if (JDK_ONLY.has(t.n)) throw unsupported(line, `the library class \`${t.n}\``);
    if (!TYPE_NAMES.has(t.n)) throw noClass(t.n, line);
    needImport(t.n, line);
  }

  /* ------------------------------------------------------------ conversions */
  const isPrim = (t: Ty): boolean => !!t && t.d === 0 && PRIMS.has(t.n);
  const unboxed = (t: Ty): Ty => (t && t.d === 0 && WRAP[t.n] ? T(WRAP[t.n]!) : t);
  const isNum = (t: Ty) => !!t && t.d === 0 && NUMERIC.has(unboxed(t)!.n);
  const isStr = (t: Ty) => !!t && t.d === 0 && t.n === 'String';
  const NULL: TypeRef = T('<null>');
  const RANKS = ['byte', 'short', 'int', 'long', 'float', 'double'];

  function constInt(e: Expr | undefined): number | null {
    if (!e) return null;
    if (e.k === 'lit' && e.t === 'int') return Number(e.v);
    if (e.k === 'lit' && e.t === 'char') return e.v.charCodeAt(0);
    if (e.k === 'un' && e.op === '-') {
      const x = constInt(e.e);
      return x === null ? null : -x;
    }
    if (e.k === 'bin' && ['+', '-', '*'].includes(e.op)) {
      const [a, b] = [constInt(e.l), constInt(e.r)];
      return a === null || b === null ? null : e.op === '+' ? a + b : e.op === '-' ? a - b : a * b;
    }
    return null;
  }
  /** null = fine, otherwise javac's text after "incompatible types: ". */
  function mismatch(from: Ty, to: Ty, e?: Expr): string | null {
    if (!from || !to || to.n === 'var') return null;
    const [f, t] = [typeStr(from), typeStr(to)];
    const no = `${f} cannot be converted to ${t}`;
    if (from.n === 'void' && from.d === 0) return `${f} cannot be converted to ${t}`;
    if (ctx.tparams.has(to.n) || ctx.tparams.has(from.n)) return null;
    if (from === NULL) return isPrim(to) ? no : null;
    if (from.d !== to.d) return to.n === 'Object' && to.d < from.d ? null : no;
    if (from.d > 0) return from.n === to.n || (!PRIMS.has(from.n) && !PRIMS.has(to.n)) ? null : no;
    if (from.n === to.n) return null;
    if (isPrim(to)) {
      const u = unboxed(from)!;
      if (!isPrim(u)) return from.n === 'Object' || !(isStr(from) || classes.has(from.n)) ? null : no;
      if (u.n === to.n) return null;
      if (u.n === 'boolean' || to.n === 'boolean') return no;
      if (u.n === 'char') return RANKS.indexOf(to.n) >= 2 ? null : charOk(e, to) ? null : `possible lossy conversion from ${u.n} to ${to.n}`;
      if (to.n === 'char' || RANKS.indexOf(u.n) > RANKS.indexOf(to.n)) return u.n === 'int' && charOk(e, to) ? null : `possible lossy conversion from ${u.n} to ${to.n}`;
      return null;
    }
    if (isPrim(from)) {
      if (WRAP[to.n]) return WRAP[to.n] === from.n || (from.n === 'int' && ['Byte', 'Short', 'Character'].includes(to.n) && constInt(e) !== null) ? null : no;
      return isStr(to) || classes.has(to.n) ? no : null;
    }
    if (isStr(from)) return WRAP[to.n] || classes.has(to.n) ? no : null;
    if (isStr(to)) return WRAP[from.n] || classes.has(from.n) || ['StringBuilder', 'Scanner', 'ArrayList', 'List', 'Object'].includes(from.n) ? no : null;
    if (classes.has(from.n) && classes.has(to.n)) return isSub(from.n, to.n) ? null : no;
    if (classes.has(to.n) && from.n === 'Object') return no;
    return null;
  }
  const charOk = (e: Expr | undefined, to: TypeRef) => {
    const c = constInt(e);
    return c !== null && (to.n === 'byte' ? c >= -128 && c <= 127 : to.n === 'short' ? c >= -32768 && c <= 32767 : to.n === 'char' ? c >= 0 && c <= 65535 : true);
  };
  function explain(why: string, from: Ty, to: Ty): Loc {
    const [f, t] = [from ? typeStr(from) : '', to ? typeStr(to) : ''];
    if (why.startsWith('possible lossy')) return [`A \`${f}\` can hold values that do not fit in \`${t}\` (for example a fraction), so Java refuses to convert it silently. Either use \`${f}\` for the variable, or convert on purpose with a cast: \`(${t}) value\`.`, `قد يحمل \`${f}\` قيمًا لا يتسع لها \`${t}\` (كالكسور)، لذلك ترفض جافا تحويله ضمنيًا. إما أن تجعل المتغير من النوع \`${f}\`، أو تحوّل صراحةً: \`(${t}) value\`.`];
    if (t === 'boolean') return [`A condition must be \`true\` or \`false\`, but this is a \`${f}\`. To compare two values use \`==\`, not \`=\`.`, `يجب أن يكون الشرط \`true\` أو \`false\`، لكن هذه القيمة من النوع \`${f}\`. للمقارنة استخدم \`==\` لا \`=\`.`];
    if (isStr(from) && isPrim(to)) return [`Text in quotes is a \`String\`, not a number. To turn text into a number use \`Integer.parseInt(text)\` or \`Double.parseDouble(text)\`.`, `النص بين علامتي اقتباس هو \`String\` وليس رقمًا. لتحويل النص إلى رقم استخدم \`Integer.parseInt(text)\` أو \`Double.parseDouble(text)\`.`];
    if (isStr(to) && isPrim(from)) return [`This variable is declared as \`String\`, so it can only hold text. Put the value in quotes, or use \`String.valueOf(…)\`.`, `هذا المتغير معرّف بالنوع \`String\` فلا يحمل إلا نصًا. ضع القيمة بين علامتي اقتباس أو استخدم \`String.valueOf(…)\`.`];
    if (f === 'void') return ['This method returns nothing (`void`), so there is no value to use here.', 'هذه الدالة لا تعيد شيئًا (`void`)، فلا توجد قيمة لاستخدامها هنا.'];
    return [`Java expected a \`${t}\` here but this value is a \`${f}\`.`, `توقعت جافا قيمة من النوع \`${t}\` هنا لكن هذه القيمة من النوع \`${f}\`.`];
  }
  function assign(from: Ty, to: Ty, line: number, e?: Expr) {
    const why = mismatch(from, to, e);
    if (why) throw err(line, `incompatible types: ${why}`, explain(why, from, to));
  }
  function initExpr(e: Expr, t: Ty, line: number): Ty {
    if (e.k === 'arrlit') {
      if (t && t.d === 0 && t.n !== 'var') throw err(line, `illegal initializer for ${typeStr(t)}`, [`\`{ … }\` creates an array, so the variable needs an array type such as \`${typeStr(t)}[]\`.`, `\`{ … }\` ينشئ مصفوفة، لذلك يجب أن يكون نوع المتغير مصفوفة مثل \`${typeStr(t)}[]\`.`]);
      const et = t && t.d > 0 ? { ...t, d: t.d - 1 } : null;
      for (const x of e.items) initExpr(x, et, x.line);
      return t;
    }
    const f = type(e, t);
    if ((e.k === 'cond' || e.k === 'switch') && f === null) return f;
    assign(f, t, e.line, e);
    return f;
  }

  /* ------------------------------------------------------------ exceptions that must be handled */
  function mayThrow(n: string, line: number) {
    if (!isChecked(n) || lambdaDepth > 0) return;
    if (handlers.some((h) => h.some((c) => isSub(n, c)))) return;
    if (ctx.throws.some((t) => isSub(n, t.n))) return;
    throw err(line, `unreported exception ${n}; must be caught or declared to be thrown`, [`\`${n}\` is a *checked* exception: Java makes you decide what to do about it. Either wrap this in \`try { … } catch (${n} e) { … }\`, or add \`throws ${n}\` to the method header.`, `\`${n}\` استثناء *مُتحقَّق منه* (checked): تُلزمك جافا بأن تقرر كيف تتعامل معه. إما أن تضعه داخل \`try { … } catch (${n} e) { … }\` أو تضيف \`throws ${n}\` إلى رأس الدالة.`]);
  }

  /* ------------------------------------------------------------ calls */
  function applicable(ps: Method['params'], args: Ty[], es: Expr[], tps: string[], owner?: ClassDecl): number {
    const va = ps[ps.length - 1]?.varargs;
    const free = new Set([...tps, ...(owner?.tparams ?? [])]);
    const cost = (f: Ty, t: TypeRef, e?: Expr): number => {
      if (!f || free.has(t.n)) return 1;
      if (mismatch(f, t, undefined) !== null) return e && false ? 0 : -1;
      if (f.n === t.n && f.d === t.d) return 0;
      if (isPrim(f) && isPrim(t)) return 1 + RANKS.indexOf(t.n) - Math.max(0, RANKS.indexOf(f.n));
      if (isPrim(f) !== isPrim(t)) return 20;
      if (classes.has(f.n) && classes.has(t.n)) return 1;
      return t.n === 'Object' ? 9 : 3;
    };
    if (ps.length === args.length) {
      const c = args.map((a, i) => cost(a, ps[i]!.type, es[i]));
      if (c.every((x) => x >= 0)) return c.reduce((a, b) => a + b, 0);
    }
    if (va && args.length >= ps.length - 1) {
      const et = { ...ps[ps.length - 1]!.type, d: ps[ps.length - 1]!.type.d - 1 };
      const c = args.map((a, i) => cost(a, i < ps.length - 1 ? ps[i]!.type : et));
      if (c.every((x) => x >= 0)) return 100 + c.reduce((a, b) => a + b, 0);
    }
    return -1;
  }
  const argStr = (a: Ty[]) => (a.length ? a.map((t) => (t ? typeStr(t) : '?')).join(',') : 'no arguments');
  function choose(list: Method[], args: Ty[], es: Expr[], what: string, name: string, owner: string, line: number): Method | undefined {
    const scored = list.map((m) => ({ m, s: applicable(m.params, args, es, m.tparams, classes.get(m.owner)) })).filter((x) => x.s >= 0);
    if (scored.length) {
      scored.sort((a, b) => a.s - b.s);
      return scored[0]!.m;
    }
    if (args.some((a) => a === null) && list.some((m) => m.params.length === args.length || m.params.at(-1)?.varargs)) return undefined;
    if (list.length === 1) {
      const m = list[0]!;
      const bad = args.length === m.params.length ? args.findIndex((a, i) => mismatch(a, m.params[i]!.type) !== null) : -1;
      const reason = bad >= 0 ? `argument mismatch; ${mismatch(args[bad]!, m.params[bad]!.type)}` : 'actual and formal argument lists differ in length';
      if (bad >= 0) {
        const why = mismatch(args[bad]!, m.params[bad]!.type)!;
        throw err(line, `incompatible types: ${why}`, explain(why, args[bad]!, m.params[bad]!.type));
      }
      throw err(line, `${what} ${name} in ${classes.get(owner)?.kind ?? 'class'} ${owner} cannot be applied to given types;\n  required: ${plist(m.params) || 'no arguments'}\n  found:    ${argStr(args)}\n  reason: ${reason}`, [`\`${name}\` needs ${m.params.length ? `${m.params.length} argument(s): \`${m.params.map((p) => `${typeStr(p.type)} ${p.name}`).join(', ')}\`` : 'no arguments'}, but this call passes ${args.length}.`, `تحتاج \`${name}\` إلى ${m.params.length ? `${m.params.length} من الوسائط: \`${m.params.map((p) => `${typeStr(p.type)} ${p.name}`).join(', ')}\`` : 'صفر من الوسائط'}، لكن هذا الاستدعاء يمرر ${args.length}.`]);
    }
    throw err(line, `no suitable ${what} found for ${name}(${args.map((t) => (t ? typeStr(t) : '?')).join(',')})`, [`There are ${list.length} versions of \`${name}\`, and none accepts these arguments. Check how many values you pass and their types.`, `توجد ${list.length} نسخ من \`${name}\` ولا تقبل أي منها هذه القيم. راجع عدد القيم وأنواعها.`]);
  }
  function result(m: Method, recv: Ty): Ty {
    const owner = classes.get(m.owner);
    if (m.tparams.includes(m.ret.n)) return null;
    const i = owner?.tparams.indexOf(m.ret.n) ?? -1;
    if (i >= 0) return recv && recv.a[i] ? { ...recv.a[i]!, d: recv.a[i]!.d + m.ret.d } : null;
    if (m.ret.a.some((x) => owner?.tparams.includes(x.n) || m.tparams.includes(x.n))) return { ...m.ret, a: [] };
    return m.ret;
  }
  function qualifier(e: Expr): string | null {
    if (e.k === 'name' && !lookup(e.name) && !fieldHere(e.name)) {
      if (classes.has(e.name)) return e.name;
      if (JDK_ONLY.has(e.name)) throw unsupported(e.line, `the library class \`${e.name}\``);
      if (STATIC_CLASSES.has(e.name)) {
        needImport(e.name, e.line);
        return e.name;
      }
    }
    if (e.k === 'field') {
      const q = qualifier(e.obj);
      if (q && (classes.get(q)?.inner.some((i) => i.name === e.name) || (q === 'Map' && e.name === 'Entry'))) return e.name;
    }
    return null;
  }
  function fieldHere(name: string): { type: TypeRef; mods: Set<string>; owner: ClassDecl; outer: boolean } | undefined {
    let outer = false;
    for (let c: ClassDecl | undefined = ctx.cls; c; c = c.outer ? classes.get(c.outer) : undefined) {
      const f = field(c, name);
      if (f) return { ...f, outer };
      outer = true;
    }
    return undefined;
  }
  function access(mods: Set<string>, owner: ClassDecl, name: string, line: number) {
    if (mods.has('private') && outermost(owner) !== outermost(ctx.cls)) {
      const cap = name[0]!.toUpperCase() + name.slice(1);
      throw err(line, `${name} has private access in ${owner.name}`, [`\`${name}\` is \`private\`, so only code inside \`${owner.name}\` can touch it. Use a public method of \`${owner.name}\` instead, such as a getter \`get${cap}()\`.`, `\`${name}\` خاص (\`private\`)، فلا تصل إليه إلا الشيفرة داخل \`${owner.name}\`. استخدم دالة عامة من \`${owner.name}\` مثل \`get${cap}()\`.`]);
    }
  }

  /* ------------------------------------------------------------ expressions */
  function cond(e: Expr) {
    assign(type(e, BOOL), BOOL, e.line, e);
  }
  function use(name: string, line: number): Ty {
    const v = lookup(name);
    if (v) {
      if (unset.has(v)) throw err(line, `variable ${name} might not have been initialized`, [`\`${name}\` was created but may not have a value yet. Give it a starting value, or make sure every path assigns one before this line.`, `أُنشئ \`${name}\` لكن قد لا تكون له قيمة بعد. أعطه قيمة ابتدائية، أو تأكد أن كل المسارات تسند إليه قيمة قبل هذا السطر.`]);
      if (v.depth < lambdaDepth) captures.push({ v, line, anon: false });
      return v.type;
    }
    const f = fieldHere(name);
    if (f) {
      if (ctx.isStatic && !f.outer && !f.mods.has('static')) throw err(line, `non-static variable ${name} cannot be referenced from a static context`, [`\`${name}\` belongs to each object, but \`${ctx.method}\` is \`static\`: it runs without any object. Create an object first and use \`object.${name}\`.`, `\`${name}\` يخص كل كائن على حدة، لكن \`${ctx.method}\` ساكنة (\`static\`) وتعمل دون أي كائن. أنشئ كائنًا أولًا ثم استخدم \`object.${name}\`.`]);
      return classes.get(f.owner.name)?.tparams.includes(f.type.n) ? null : f.type;
    }
    if (classes.has(name) || STATIC_CLASSES.has(name) || LIB_EXCEPTIONS.has(name)) throw err(line, `cannot find symbol\n  symbol:   variable ${name}`, [`\`${name}\` is a class, not a value.`, `\`${name}\` صنف وليس قيمة.`]);
    if (JDK_ONLY.has(name)) throw unsupported(line, `the library class \`${name}\``);
    if (TYPO[name] && /^[a-z]/.test(name)) throw err(line, `cannot find symbol\n  symbol:   variable ${name}`, [`Capital letters matter in Java: write \`${TYPO[name]}\`, not \`${name}\`.`, `حالة الأحرف مهمة في جافا: اكتب \`${TYPO[name]}\` لا \`${name}\`.`]);
    const near = [...scopes.flatMap((s) => [...s.keys()]), ...ctx.cls.fields.map((x) => x.name)].find((x) => x.toLowerCase() === name.toLowerCase() || distance1(x, name));
    throw err(line, `cannot find symbol\n  symbol:   variable ${name}`, near
      ? [`There is no variable \`${name}\` here. Did you mean \`${near}\`?`, `لا يوجد متغير باسم \`${name}\` هنا. هل تقصد \`${near}\`؟`]
      : [`There is no variable \`${name}\` at this point. Create it first, for example \`int ${name} = 0;\`. If it exists elsewhere, it may be inside another \`{ }\` block. If you meant text, put it in quotes.`, `لا يوجد متغير باسم \`${name}\` في هذا الموضع. أنشئه أولًا مثل \`int ${name} = 0;\`. إن كان موجودًا في مكان آخر فقد يكون داخل كتلة \`{ }\` أخرى. وإن قصدت نصًا فضعه بين علامتي اقتباس.`]);
  }
  function numericOp(op: string, a: Ty, b: Ty, line: number): Ty {
    if (!a || !b) return null;
    const [x, y] = [unboxed(a)!, unboxed(b)!];
    if (isNum(x) && isNum(y)) return T(promote(x.n as PT, y.n as PT));
    if (x.n === 'boolean' && y.n === 'boolean' && ['&', '|', '^'].includes(op)) return BOOL;
    if (x.n === 'Object' || y.n === 'Object' || ctx.tparams.has(x.n) || ctx.tparams.has(y.n)) return null;
    throw err(line, `bad operand types for binary operator '${op}'\n  first type:  ${typeStr(a)}\n  second type: ${typeStr(b)}`, isStr(a) || isStr(b)
      ? [`\`${op}\` works on numbers, but one side is text. Convert the text first with \`Integer.parseInt(…)\`.`, `يعمل \`${op}\` على الأرقام، لكن أحد الطرفين نص. حوّل النص أولًا باستخدام \`Integer.parseInt(…)\`.`]
      : [`\`${op}\` cannot combine a \`${typeStr(a)}\` with a \`${typeStr(b)}\`.`, `لا يستطيع \`${op}\` الجمع بين \`${typeStr(a)}\` و\`${typeStr(b)}\`.`]);
  }
  function type(e: Expr, want: Ty = null): Ty {
    switch (e.k) {
      case 'lit':
        return e.t === 'null' ? NULL : T(e.t);
      case 'this':
        if (ctx.isStatic) throw err(e.line, 'non-static variable this cannot be referenced from a static context', ['`this` means "the current object", but a `static` method runs without one.', '`this` تعني "الكائن الحالي"، لكن الدالة الساكنة `static` تعمل دون كائن.']);
        return T(ctx.cls.name);
      case 'name':
        return use(e.name, e.line);
      case 'field': {
        const q = qualifier(e.obj);
        if (q) {
          const c = classes.get(q);
          if (!c) return ({ 'Math.PI': DOUBLE, 'Math.E': DOUBLE, 'Integer.MAX_VALUE': INT, 'Integer.MIN_VALUE': INT, 'Long.MAX_VALUE': T('long'), 'Double.MAX_VALUE': DOUBLE } as Record<string, Ty>)[`${q}.${e.name}`] ?? null;
          const f = field(c, e.name);
          if (!f) throw err(e.line, `cannot find symbol\n  symbol:   variable ${e.name}\n  location: class ${q}`, [`\`${q}\` has no member called \`${e.name}\`.`, `لا يوجد في \`${q}\` عضو اسمه \`${e.name}\`.`]);
          if (!f.mods.has('static')) throw err(e.line, `non-static variable ${e.name} cannot be referenced from a static context`, [`\`${e.name}\` belongs to an object of \`${q}\`, not to the class itself. Create an object with \`new ${q}(…)\` first.`, `\`${e.name}\` يخص كائنًا من \`${q}\` لا الصنف نفسه. أنشئ كائنًا بـ \`new ${q}(…)\` أولًا.`]);
          access(f.mods, f.owner, e.name, e.line);
          return f.type;
        }
        const t = type(e.obj);
        if (!t) return null;
        if (t.d > 0) {
          if (e.name === 'length') return INT;
          throw err(e.line, `cannot find symbol\n  symbol:   variable ${e.name}`, [`An array only has the field \`length\`.`, 'المصفوفة لها الحقل `length` فقط.']);
        }
        if (isStr(t) || KNOWN_METHODS[t.n]) throw err(e.line, `cannot find symbol\n  symbol:   variable ${e.name}\n  location: class ${t.n}`, KNOWN_METHODS[t.n]!.has(e.name)
          ? [`\`${e.name}\` is a method here, so it needs parentheses: \`${e.name}()\`.`, `\`${e.name}\` دالة هنا، فتحتاج إلى قوسين: \`${e.name}()\`.`]
          : e.name === 'length'
            ? ['Arrays use `length`, strings use `length()`, and collections use `size()`.', 'المصفوفات تستخدم `length` والنصوص `length()` والمجموعات `size()`.']
            : [`\`${t.n}\` has no field called \`${e.name}\`.`, `لا يوجد في \`${t.n}\` حقل اسمه \`${e.name}\`.`]);
        const c = classes.get(t.n);
        if (!c) return null;
        const f = field(c, e.name);
        if (!f) {
          if (!closed(t.n)) return null;
          throw err(e.line, `cannot find symbol\n  symbol:   variable ${e.name}`, c.methods.some((m) => m.name === e.name) ? [`\`${e.name}\` is a method, so call it with parentheses: \`${e.name}()\`.`, `\`${e.name}\` دالة، فاستدعها بقوسين: \`${e.name}()\`.`] : [`The class \`${t.n}\` has no field called \`${e.name}\`. Check the spelling.`, `لا يوجد في الصنف \`${t.n}\` حقل اسمه \`${e.name}\`. راجع الإملاء.`]);
        }
        access(f.mods, f.owner, e.name, e.line);
        const i = f.owner.tparams.indexOf(f.type.n);
        return i >= 0 ? (t.a[i] ?? null) : f.type;
      }
      case 'index': {
        const a = type(e.obj);
        const i = type(e.i);
        if (i && !isNum(i)) assign(i, INT, e.i.line, e.i);
        else if (i && ['double', 'float', 'long'].includes(unboxed(i)!.n)) assign(i, INT, e.i.line, e.i);
        if (!a) return null;
        if (a.d > 0) e.arr = a.d === 1 && isPrim({ ...a, d: 0 }) ? a.n : 'object';
        if (a.d === 0) {
          if (isStr(a)) throw err(e.line, 'array required, but String found', ['A `String` is not an array in Java. To read one character use `text.charAt(index)`.', 'النص `String` ليس مصفوفة في جافا. لقراءة حرف واحد استخدم `text.charAt(index)`.']);
          throw err(e.line, `array required, but ${typeStr(a)} found`, /List$/.test(a.n) ? ['Square brackets work on arrays only. For a list use `list.get(index)`.', 'الأقواس المربعة للمصفوفات فقط. للقائمة استخدم `list.get(index)`.'] : [`\`${typeStr(a)}\` is not an array, so it has no numbered elements.`, `\`${typeStr(a)}\` ليس مصفوفة، فلا توجد فيه عناصر مرقمة.`]);
        }
        return { ...a, d: a.d - 1 };
      }
      case 'call':
        return callType(e);
      case 'new': {
        checkType(e.type, e.line);
        const args = e.args.map((a) => type(a));
        const c = classes.get(e.type.n);
        if (c) {
          if (!e.body && (c.mods.has('abstract') || c.kind === 'interface')) throw err(e.line, `${c.name} is abstract; cannot be instantiated`, [`\`${c.name}\` is ${c.kind === 'interface' ? 'an interface' : 'an abstract class'}: a plan, not something you can build directly. Create an object of a class that implements or extends it.`, `\`${c.name}\` ${c.kind === 'interface' ? 'واجهة' : 'صنف مجرد'}: مخطط لا يمكن إنشاء كائن منه مباشرة. أنشئ كائنًا من صنف يطبّقه أو يرثه.`]);
          if (c.kind === 'enum') throw err(e.line, 'enum classes must not be instantiated', ['Enum values already exist. Use one of them, for example `Color.RED`.', 'قيم التعداد موجودة أصلًا. استخدم إحداها مثل `Color.RED`.']);
          const cts = ctors(c);
          let m: Method | undefined;
          try {
            m = choose(cts, args, e.args, 'constructor', c.name, c.name, e.line);
          } catch (x) {
            if (!(x instanceof JavaError) || !e.diamond || !c.tparams.length) throw x;
            throw err(e.line, `cannot infer type arguments for ${c.name}<>`, x.help);
          }
          if (m) {
            if (c.ctors.includes(m)) e.pick = m;
            access(m.mods, c, `${c.name}(${plist(m.params)})`, e.line);
            m.throws.forEach((t) => mayThrow(t.n, e.line));
          }
        }
        if (e.body) anonymous(e.body, e.type);
        return e.type.a.length || !c?.tparams.length ? e.type : { ...e.type, a: want?.a ?? [] };
      }
      case 'newarr': {
        checkType(e.elem, e.line);
        e.dims.forEach((d) => assign(type(d), INT, d.line, d));
        const t = { ...e.elem, d: e.dims.length + e.extra };
        if (e.init) initExpr(e.init, t, e.line);
        return t;
      }
      case 'arrlit':
        throw err(e.line, 'illegal start of expression', ['`{ … }` can only follow the declaration of an array. Elsewhere write `new int[] { … }`.', 'لا تأتي `{ … }` إلا مع تعريف مصفوفة. في غير ذلك اكتب `new int[] { … }`.']);
      case 'un': {
        const t = type(e.e);
        if (!t) return e.op === '!' ? BOOL : null;
        const u = unboxed(t)!;
        if (e.op === '!' ? u.n !== 'boolean' : !isNum(u)) throw err(e.line, `bad operand type ${typeStr(t)} for unary operator '${e.op}'`, e.op === '!' ? ['`!` flips a true/false value, but this is not a boolean.', '`!` يعكس قيمة true/false، لكن هذه القيمة ليست منطقية.'] : [`\`${e.op}\` needs a number.`, `يحتاج \`${e.op}\` إلى رقم.`]);
        return e.op === '!' ? BOOL : T(promote(u.n as PT, 'int'));
      }
      case 'inc': {
        const t = type(e.e);
        write(e.e, e.line);
        if (t && !isNum(t)) throw err(e.line, `bad operand type ${typeStr(t)} for unary operator '${e.op}'`, [`\`${e.op}\` only works on numbers.`, `يعمل \`${e.op}\` على الأرقام فقط.`]);
        return t;
      }
      case 'bin': {
        if (e.op === '&&' || e.op === '||') {
          const a = type(e.l);
          const save = new Set(unset);
          const b = type(e.r);
          unset = new Set([...save, ...unset]);
          if ((a && unboxed(a)!.n !== 'boolean') || (b && unboxed(b)!.n !== 'boolean')) throw err(e.line, `bad operand types for binary operator '${e.op}'\n  first type:  ${a ? typeStr(a) : '?'}\n  second type: ${b ? typeStr(b) : '?'}`, [`Both sides of \`${e.op}\` must be true/false. Write each comparison in full: \`x > 5 ${e.op} x < 10\`.`, `يجب أن يكون طرفا \`${e.op}\` قيمتين منطقيتين. اكتب كل مقارنة كاملة: \`x > 5 ${e.op} x < 10\`.`]);
          return BOOL;
        }
        const a = type(e.l);
        const b = type(e.r);
        if (a?.n === 'void' || b?.n === 'void') throw err(e.line, "'void' type not allowed here", ['One side is a method that returns nothing (`void`), so there is no value to use.', 'أحد الطرفين دالة لا تعيد شيئًا (`void`)، فلا توجد قيمة لاستخدامها.']);
        if (e.op === '+' && (isStr(a) || isStr(b))) return STRING;
        if (e.op === '+' && (!a || !b)) return null;
        e.num = !['==', '!='].includes(e.op);
        if (e.op === '==' || e.op === '!=') {
          if (a && b) {
            const [x, y] = [unboxed(a)!, unboxed(b)!];
            const pa = isPrim(a);
            const pb = isPrim(b);
            const bad = (pa || pb) ? (a.d > 0 || b.d > 0 || a === NULL || b === NULL || (isPrim(x) && isPrim(y) ? (x.n === 'boolean') !== (y.n === 'boolean') : isStr(a) || isStr(b) || classes.has(a.n) || classes.has(b.n))) : a !== NULL && b !== NULL && mismatch(a, b) !== null && mismatch(b, a) !== null;
            if (bad) {
              const both = (pa || pb);
              throw err(e.line, both ? `bad operand types for binary operator '${e.op}'\n  first type:  ${typeStr(a)}\n  second type: ${typeStr(b)}` : `incomparable types: ${typeStr(a)} and ${typeStr(b)}`, [`A \`${typeStr(a)}\` and a \`${typeStr(b)}\` can never be equal, so Java rejects the comparison.`, `لا يمكن أن يتساوى \`${typeStr(a)}\` و\`${typeStr(b)}\` أبدًا، لذلك ترفض جافا المقارنة.`]);
            }
          }
          return BOOL;
        }
        if (['<', '>', '<=', '>='].includes(e.op)) {
          if (a && b && (!isNum(a) || !isNum(b))) {
            if (a.n === 'boolean' || b.n === 'boolean') throw err(e.line, `bad operand types for binary operator '${e.op}'\n  first type:  ${typeStr(a)}\n  second type: ${typeStr(b)}`, ['Java cannot chain comparisons like `1 < x < 10`. Write `1 < x && x < 10`.', 'لا تسمح جافا بسلسلة مقارنات مثل `1 < x < 10`. اكتب `1 < x && x < 10`.']);
            numericOp(e.op, a, b, e.line);
          }
          return BOOL;
        }
        if (['<<', '>>', '>>>'].includes(e.op)) return a ? T(promote(unboxed(a)!.n as PT, 'int')) : null;
        return numericOp(e.op, a, b, e.line);
      }
      case 'assign': {
        if (e.op === '=init') {
          const f = field(ctx.cls, (e.l as { name: string }).name)!;
          initExpr(e.r, f.type, e.r.line);
          return f.type;
        }
        if (e.op !== '=') {
          const t = type(e.l);
          const r = type(e.r);
          write(e.l, e.line);
          if (e.op === '+=' && isStr(t)) return t;
          if (t && r && !(isNum(t) && isNum(r))) {
            if (unboxed(t)!.n !== 'boolean' || unboxed(r)!.n !== 'boolean') numericOp(e.op.slice(0, -1), t, r, e.line);
          }
          return t;
        }
        let t: Ty;
        const v = e.l.k === 'name' ? lookup(e.l.name) : undefined;
        if (v) t = v.type;
        else t = type(e.l);
        initExpr(e.r, t, e.line);
        write(e.l, e.line);
        return t;
      }
      case 'cond': {
        cond(e.c);
        const a = type(e.a, want);
        const b = type(e.b, want);
        if (!a || !b) return null;
        if (a === NULL) return isPrim(b) ? T(WRAP_OF[b.n as PT]) : b;
        if (b === NULL) return isPrim(a) ? T(WRAP_OF[a.n as PT]) : a;
        if (isNum(a) && isNum(b)) return a.n === b.n ? a : T(promote(unboxed(a)!.n as PT, unboxed(b)!.n as PT));
        return typeStr(a) === typeStr(b) ? a : null;
      }
      case 'cast': {
        checkType(e.type, e.line);
        const f = type(e.e);
        if (f && isPrim(e.type) && (isStr(f) || (isPrim(f) && (f.n === 'boolean') !== (e.type.n === 'boolean')))) throw err(e.line, `incompatible types: ${typeStr(f)} cannot be converted to ${typeStr(e.type)}`, explain('', f, e.type));
        if (f && isStr(e.type) && isPrim(f)) throw err(e.line, `incompatible types: ${typeStr(f)} cannot be converted to String`, explain('', f, STRING));
        if (f && classes.has(f.n) && classes.has(e.type.n) && classes.get(f.n)!.kind !== 'interface' && classes.get(e.type.n)!.kind !== 'interface' && !isSub(f.n, e.type.n) && !isSub(e.type.n, f.n)) throw err(e.line, `incompatible types: ${f.n} cannot be converted to ${e.type.n}`, explain('', f, e.type));
        return e.type;
      }
      case 'is':
        type(e.e);
        checkType(e.type, e.line);
        if (e.bind) declare(e.bind, e.type, e.line, { init: true, lenient: true });
        return BOOL;
      case 'lambda': {
        const saved = { unset: new Set(unset), targets, handlers, ret: ctx.ret, isStatic: ctx.isStatic };
        lambdaDepth++;
        targets = [];
        scoped(() => {
          for (const p of e.params) declare(p.name, p.type.n === 'var' ? null : p.type, e.line, { init: true });
          if (e.body.k === 'block') {
            ctx.ret = null;
            stmt(e.body as Stmt);
          } else type(e.body as Expr);
        });
        lambdaDepth--;
        ({ unset, targets, handlers } = saved);
        ctx.ret = saved.ret;
        return null;
      }
      case 'ref': {
        if (!qualifier(e.obj) && !(e.obj.k === 'name' && !lookup(e.obj.name) && (TYPE_NAMES.has(e.obj.name) || ctx.tparams.has(e.obj.name)))) type(e.obj);
        return null;
      }
      case 'switch':
        return switchCheck(e, true).type;
    }
  }
  function callType(e: Expr & { k: 'call' }): Ty {
    const { name, line } = e;
    const nope = (where: string, args: Ty[], help: Loc) => err(line, `cannot find symbol\n  symbol:   method ${name}(${args.map((t) => (t ? typeStr(t) : '?')).join(',')})${where ? `\n  location: ${where}` : ''}`, help);
    const recvClass = (c: ClassDecl, recv: Ty, args: Ty[], isStaticCall: boolean): Ty | undefined => {
      const list = methods(c, name);
      if (!list.length) return undefined;
      const m = choose(list, args, e.args, 'method', name, list[0]!.owner, line);
      if (!m) return null;
      if (args.every((a) => a !== null)) e.pick = m;
      const owner = classes.get(m.owner)!;
      access(m.mods, owner, `${name}(${plist(m.params)})`, line);
      if (isStaticCall && !m.mods.has('static')) throw err(line, `non-static method ${name}(${plist(m.params)}) cannot be referenced from a static context`, [`\`${name}\` belongs to an object, but here there is no object: it is called from a \`static\` place. Either create an object (\`new ${m.owner}(…).${name}(…)\`) or make the method \`static\`.`, `\`${name}\` تخص كائنًا، لكن لا يوجد كائن هنا لأنها تُستدعى من موضع ساكن (\`static\`). إما أن تنشئ كائنًا (\`new ${m.owner}(…).${name}(…)\`) أو تجعل الدالة \`static\`.`]);
      m.throws.forEach((t) => mayThrow(t.n, line));
      return result(m, recv);
    };
    if (!e.obj && !e.sup) {
      const args = e.args.map((a) => type(a));
      if (name === 'this' || name === 'super') return T('void');
      let st = ctx.isStatic;
      for (let c: ClassDecl | undefined = ctx.cls; c; c = c.outer ? classes.get(c.outer) : undefined) {
        const r = recvClass(c, null, args, st);
        if (r !== undefined) return r;
        st = st || c.mods.has('static') || c.kind !== 'class';
      }
      if (anonDepth || !closed(ctx.cls.name)) return null;
      if (w(OBJ_M).has(name)) return name === 'toString' ? STRING : null;
      if (unit.implicit && ['println', 'print', 'readln'].includes(name)) return name === 'readln' ? STRING : T('void');
      if (ctx.cls.comps.some((x) => x.name === name)) return ctx.cls.comps.find((x) => x.name === name)!.type;
      if (['name', 'ordinal', 'values'].includes(name) && ctx.cls.kind === 'enum') return null;
      const near = ctx.cls.methods.find((m) => m.name.toLowerCase() === name.toLowerCase() || distance1(m.name, name));
      throw nope(`class ${ctx.cls.name}`, args, near
        ? [`There is no method \`${name}\`. Did you mean \`${near.name}\`?`, `لا توجد دالة باسم \`${name}\`. هل تقصد \`${near.name}\`؟`]
        : /^print/.test(name)
          ? [`To print, write \`System.out.${name === 'print' ? 'println' : name}(…)\`.`, `للطباعة اكتب \`System.out.${name === 'print' ? 'println' : name}(…)\`.`]
          : [`There is no method called \`${name}\` in this class. Define it, or check the spelling.`, `لا توجد دالة اسمها \`${name}\` في هذا الصنف. عرّفها أو راجع الإملاء.`]);
    }
    if (e.sup) {
      const args = e.args.map((a) => type(a));
      for (const p of parents(ctx.cls)) {
        const r = recvClass(p, null, args, false);
        if (r !== undefined) return r;
      }
      return null;
    }
    const obj = e.obj!;
    const q = qualifier(obj);
    if (q) {
      const args = e.args.map((a) => type(a));
      const c = classes.get(q);
      if (c) {
        if (c.kind === 'enum' && name === 'values') return T(q, 1);
        if (c.kind === 'enum' && name === 'valueOf') return T(q);
        const r = recvClass(c, null, args, true);
        if (r !== undefined) return r;
        if (!closed(q)) return null;
        throw nope(`class ${q}`, args, [`The class \`${q}\` has no method \`${name}\`.`, `لا يوجد في الصنف \`${q}\` دالة اسمها \`${name}\`.`]);
      }
      if (q === 'String') return STATIC_STRING[name] ?? null;
      if (q === 'Math') {
        if (['abs', 'max', 'min'].includes(name) && args.every((a) => a)) {
          args.forEach((a) => a && !isNum(a) && assign(a, INT, line));
          return args.length === 1 ? T(promote(unboxed(args[0]!)!.n as PT, 'int')) : T(promote(unboxed(args[0]!)!.n as PT, unboxed(args[1]!)!.n as PT));
        }
        if (name === 'round') return args[0] ? T(unboxed(args[0])!.n === 'float' ? 'int' : 'long') : null;
        if (RETURNS.Math![name]) args.forEach((a, i) => assign(a, DOUBLE, line, e.args[i]));
      }
      if (['parseInt', 'parseDouble', 'parseLong'].includes(name)) assign(args[0] ?? null, STRING, line, e.args[0]);
      return RETURNS[q]?.[name] ?? null;
    }
    const isOut = obj.k === 'field' && obj.obj.k === 'name' && obj.obj.name === 'System' && (obj.name === 'out' || obj.name === 'err') && !lookup('System');
    if (isOut) {
      const args = e.args.map((a) => type(a));
      if (!['println', 'print', 'printf', 'format', 'flush', 'write'].includes(name)) throw nope('variable out of type PrintStream', args, name.toLowerCase() === 'println' || distance1(name, 'println') ? ['The method is spelled `println` ("print line").', 'تُكتب الدالة هكذا: `println` (اختصار print line).'] : [`\`System.out\` has no method \`${name}\`. Use \`println\`, \`print\` or \`printf\`.`, `لا يوجد في \`System.out\` دالة اسمها \`${name}\`. استخدم \`println\` أو \`print\` أو \`printf\`.`]);
      if (args.some((a) => a?.n === 'void' && a.d === 0)) throw err(line, "'void' type not allowed here", ['You are printing the result of a method that returns nothing (`void`). Call it on its own line, or make it `return` a value.', 'أنت تطبع نتيجة دالة لا تعيد شيئًا (`void`). استدعها في سطر مستقل، أو اجعلها تعيد قيمة بـ `return`.']);
      if (name !== 'printf' && name !== 'format' && args.length > 1) throw err(line, `no suitable method found for ${name}(${args.map((t) => (t ? typeStr(t) : '?')).join(',')})`, [`\`${name}\` takes one value. Join several with \`+\`: \`"Age: " + age\`.`, `تأخذ \`${name}\` قيمة واحدة. اجمع عدة قيم بـ \`+\`: \`"Age: " + age\`.`]);
      if (name === 'print' && !args.length) throw err(line, 'no suitable method found for print(no arguments)', ['`print` needs a value. For an empty line use `println()`.', 'تحتاج `print` إلى قيمة. لطباعة سطر فارغ استخدم `println()`.']);
      return T('void');
    }
    const t = type(obj);
    const args = e.args.map((a) => type(a));
    if (!t) return null;
    if (t === NULL) return null;
    if (t.d === 0) e.on = t.n;
    if (isPrim(t)) throw err(line, `${t.n} cannot be dereferenced`, [`\`${t.n}\` is a primitive value, not an object, so it has no methods.`, `\`${t.n}\` قيمة أولية وليست كائنًا، فلا دوال لها.`]);
    if (t.d > 0) {
      if (w(`clone ${OBJ_M}`).has(name)) return name === 'clone' ? t : null;
      throw nope('', args, name === 'length' || name === 'size' ? ['Arrays use the field `length` without parentheses: `numbers.length`.', 'تستخدم المصفوفات الحقل `length` بلا قوسين: `numbers.length`.'] : ['Arrays have no methods like this. Look in the class `Arrays`, for example `Arrays.sort(numbers)`.', 'لا توجد للمصفوفات دوال كهذه. ابحث في الصنف `Arrays` مثل `Arrays.sort(numbers)`.']);
    }
    const c = classes.get(t.n);
    if (c) {
      const r = recvClass(c, t, args, false);
      if (r !== undefined) return r;
      if (c.kind === 'record' && !args.length && c.comps.some((x) => x.name === name)) return c.comps.find((x) => x.name === name)!.type;
      if (w(OBJ_M).has(name)) return name === 'toString' ? STRING : name === 'equals' ? BOOL : name === 'hashCode' ? INT : null;
      if (c.kind === 'enum' && ['name', 'ordinal', 'compareTo'].includes(name)) return name === 'name' ? STRING : INT;
      if (isEx(c.name) && ['printStackTrace', 'getStackTrace', 'addSuppressed', 'initCause', 'fillInStackTrace'].includes(name)) return null;
      if (!closed(t.n)) return null;
      const near = c.methods.find((m) => m.name.toLowerCase() === name.toLowerCase() || distance1(m.name, name));
      throw nope(`class ${t.n}`, args, near ? [`\`${t.n}\` has no method \`${name}\`. Did you mean \`${near.name}\`?`, `لا يوجد في \`${t.n}\` دالة \`${name}\`. هل تقصد \`${near.name}\`؟`] : [`The class \`${t.n}\` has no method \`${name}\`. A variable of type \`${t.n}\` can only call what \`${t.n}\` declares.`, `لا يوجد في الصنف \`${t.n}\` دالة \`${name}\`. المتغير من النوع \`${t.n}\` يستدعي فقط ما يعرّفه \`${t.n}\`.`]);
    }
    const known = KNOWN_METHODS[t.n];
    if (known && !known.has(name)) throw nope(`class ${t.n}`, args, isStr(t) && name === 'size' ? ['Strings use `length()`. `size()` is for collections.', 'تستخدم النصوص `length()`، أما `size()` فللمجموعات.'] : name === 'length' ? ['Collections use `size()`. Strings use `length()`, arrays use `length`.', 'تستخدم المجموعات `size()`، والنصوص `length()`، والمصفوفات `length`.'] : [`\`${t.n}\` has no method called \`${name}\`. Check the spelling.`, `لا يوجد في \`${t.n}\` دالة اسمها \`${name}\`. راجع الإملاء.`]);
    if (RETURNS[t.n]?.[name]) return RETURNS[t.n]![name]!;
    if (known === LIST_M || known === SET_M) {
      if (['get', 'getFirst', 'getLast', 'removeFirst', 'removeLast', 'poll', 'peek', 'pop', 'first', 'last', 'element', 'set'].includes(name)) return t.a[0] ?? null;
      if (['size', 'indexOf', 'lastIndexOf'].includes(name)) return INT;
      if (['contains', 'isEmpty', 'containsAll'].includes(name)) return BOOL;
      if (name === 'add' && t.a[0] && args.length) {
        assign(args[args.length - 1]!, t.a[0], line, e.args[args.length - 1]);
        return args.length === 1 ? BOOL : T('void');
      }
    }
    if (known === MAP_M) {
      if (['get', 'getOrDefault'].includes(name)) return t.a[1] ?? null;
      if (name === 'size') return INT;
      if (['containsKey', 'containsValue', 'isEmpty'].includes(name)) return BOOL;
      if (name === 'put' && t.a.length === 2 && args.length === 2) args.forEach((a, i) => assign(a, t.a[i]!, line, e.args[i]));
      if (name === 'keySet') return t.a[0] ? T('Set', 0, [t.a[0]]) : null;
      if (name === 'values') return t.a[1] ? T('Collection', 0, [t.a[1]]) : null;
      if (name === 'entrySet') return t.a.length === 2 ? T('Set', 0, [T('Entry', 0, t.a)]) : null;
    }
    if (t.n === 'Entry') return name === 'getKey' ? (t.a[0] ?? null) : name === 'getValue' ? (t.a[1] ?? null) : null;
    if (t.n === 'Iterator') return name === 'next' ? (t.a[0] ?? null) : name === 'hasNext' ? BOOL : null;
    return null;
  }
  function write(e: Expr, line: number) {
    if (e.k === 'name') {
      const v = lookup(e.name);
      if (v) {
        const first = unset.has(v);
        if (v.final && !first) throw err(line, `cannot assign a value to final variable ${e.name}`, [`\`${e.name}\` is \`final\`: once it has a value, it can never change.`, `\`${e.name}\` معرّف بـ \`final\`: بمجرد أن يأخذ قيمة لا يمكن تغييرها.`]);
        if (!first || v.hasInit) v.writes++;
        if (v.depth < lambdaDepth) captures.push({ v, line, anon: false }), v.writes++;
        unset.delete(v);
        return;
      }
      const f = fieldHere(e.name);
      if (f?.mods.has('final') && (ctx.ret !== 'ctor' || f.owner !== ctx.cls || f.mods.has('static')) && !(f.mods.has('static') && ctx.method === '<clinit>')) throw err(line, `cannot assign a value to final variable ${e.name}`, [`\`${e.name}\` is \`final\`: it gets its value once and can never change.`, `\`${e.name}\` معرّف بـ \`final\`: يأخذ قيمته مرة واحدة ولا يتغير بعدها.`]);
      return;
    }
    if (e.k === 'field') {
      const q = qualifier(e.obj);
      const t = q ? T(q) : type(e.obj);
      if (t && t.d > 0 && e.name === 'length') throw err(line, 'cannot assign a value to final variable length', ['The size of an array is fixed when it is created. Create a new array, or use an `ArrayList`.', 'حجم المصفوفة ثابت منذ إنشائها. أنشئ مصفوفة جديدة أو استخدم `ArrayList`.']);
      const c = t && classes.get(t.n);
      const f = c ? field(c, e.name) : undefined;
      if (f?.mods.has('final') && !(ctx.ret === 'ctor' && e.obj.k === 'this')) throw err(line, `cannot assign a value to final variable ${e.name}`, [`\`${e.name}\` is \`final\`: it gets its value once and can never change.`, `\`${e.name}\` معرّف بـ \`final\`: يأخذ قيمته مرة واحدة ولا يتغير بعدها.`]);
    }
  }

  /* ------------------------------------------------------------ statements: return whether control can continue */
  const isTrue = (e?: Expr) => !e || (e.k === 'lit' && e.v === 'true' && e.t === 'boolean');
  function merge(...sets: (Set<Var> | null)[]): Set<Var> {
    const live = sets.filter((s): s is Set<Var> => s !== null);
    return new Set(live.flatMap((s) => [...s]));
  }
  function body(list: Stmt[]): boolean {
    let ok = true;
    for (const s of list) {
      if (!ok && s.k !== 'class' && s.k !== 'empty') throw err(s.line, 'unreachable statement', ['This line can never run, because the line before it always leaves (with `return`, `break`, `continue`, `throw` or an endless loop).', 'لا يمكن أن يُنفَّذ هذا السطر أبدًا، لأن السطر الذي قبله يغادر دائمًا (بـ `return` أو `break` أو `continue` أو `throw` أو بحلقة لا تنتهي).']);
      ok = stmt(s);
    }
    return ok;
  }
  function loop(label: string | undefined, run: () => void): boolean {
    const t = { broke: false, sw: false, ...(label ? { label } : {}) };
    targets.push(t);
    run();
    targets.pop();
    return t.broke;
  }
  function stmt(s: Stmt): boolean {
    switch (s.k) {
      case 'empty':
        return true;
      case 'block':
        return scoped(() => body(s.body));
      case 'class':
        register(s.decl);
        localClass(s.decl);
        return true;
      case 'local':
        for (const d of s.decls) {
          if (d.type.n === 'void') throw err(d.line, "illegal start of expression", ['A variable cannot be `void`.', 'لا يمكن أن يكون المتغير من النوع `void`.']);
          checkType(d.type, d.line);
          if (d.type.n === 'var' && !d.init) throw err(d.line, `cannot infer type for local variable ${d.name}`, ['`var` works out the type from the starting value, so it needs one.', 'تستنتج `var` النوع من القيمة الابتدائية، لذلك لا بد من وجودها.']);
          if (lookup(d.name)) declare(d.name, d.type, d.line, { init: true });
          let t: Ty = d.type;
          if (d.init) {
            const got = initExpr(d.init, d.type.n === 'var' ? null : d.type, d.line);
            if (d.type.n === 'var') t = got && got !== NULL ? got : null;
            else if (!t.a.length && got?.a.length && classes.has(t.n)) t = got;
          }
          declare(d.name, t, d.line, { final: s.final, init: !!d.init });
        }
        return true;
      case 'expr':
        type(s.e);
        return true;
      case 'if': {
        cond(s.c);
        const before = new Set(unset);
        const a = scoped(() => stmt(s.a));
        const ua = a ? unset : null;
        unset = new Set(before);
        const b = s.b ? scoped(() => stmt(s.b!)) : true;
        const ub = b ? unset : null;
        unset = merge(ua, ub);
        return a || b;
      }
      case 'while': {
        cond(s.c);
        const before = new Set(unset);
        const broke = loop(s.label, () => void scoped(() => stmt(s.body)));
        unset = before;
        return !isTrue(s.c) || broke;
      }
      case 'do': {
        let ok = true;
        const broke = loop(s.label, () => (ok = scoped(() => stmt(s.body))));
        cond(s.c);
        return (ok && !isTrue(s.c)) || broke || (!ok && !isTrue(s.c));
      }
      case 'for':
        return scoped(() => {
          s.init.forEach(stmt);
          if (s.c) cond(s.c);
          const before = new Set(unset);
          const broke = loop(s.label, () => {
            scoped(() => stmt(s.body));
          });
          s.upd.forEach((u) => type(u));
          unset = before;
          return !isTrue(s.c) || broke;
        });
      case 'each': {
        const t = type(s.e);
        let et: Ty = null;
        if (t) {
          if (t.d > 0) et = { ...t, d: t.d - 1 };
          else if (isPrim(t) || isStr(t) || KNOWN_METHODS[t.n] === MAP_M) throw err(s.line, 'for-each not applicable to expression type\n  required: array or java.lang.Iterable\n  found:    ' + typeStr(t), isStr(t) ? ['You cannot loop over a `String` directly. Use `for (char c : text.toCharArray())`.', 'لا يمكنك المرور على `String` مباشرة. استخدم `for (char c : text.toCharArray())`.'] : KNOWN_METHODS[t.n] === MAP_M ? ['Loop over the keys with `map.keySet()` or over pairs with `map.entrySet()`.', 'مرّ على المفاتيح بـ `map.keySet()` أو على الأزواج بـ `map.entrySet()`.'] : ['A for-each loop needs an array or a collection.', 'تحتاج حلقة for-each إلى مصفوفة أو مجموعة.']);
          else if (t.a.length === 1 && !classes.has(t.n)) et = t.a[0]!;
        }
        checkType(s.type, s.line);
        if (et && s.type.n !== 'var') assign(et, s.type, s.line);
        const before = new Set(unset);
        loop(s.label, () => {
          scoped(() => {
            declare(s.name, s.type.n === 'var' ? et : s.type, s.line, { init: true });
            stmt(s.body);
          });
        });
        unset = before;
        return true;
      }
      case 'return': {
        if (lambdaDepth > 0 && ctx.ret === null) {
          if (s.e) type(s.e);
          return false;
        }
        const r = ctx.ret;
        if (r === 'ctor' || (r && r.n === 'void' && r.d === 0)) {
          if (s.e) throw err(s.line, 'incompatible types: unexpected return value', ['This method is declared `void`, which means it returns nothing. Change `void` to the type of the value, or remove the value.', 'هذه الدالة معرّفة بـ `void` أي أنها لا تعيد شيئًا. غيّر `void` إلى نوع القيمة أو احذف القيمة.']);
        } else if (!s.e) {
          if (r) throw err(s.line, 'incompatible types: missing return value', [`This method promises to return a \`${typeStr(r as TypeRef)}\`, so \`return\` needs a value.`, `تَعِد هذه الدالة بإعادة \`${typeStr(r as TypeRef)}\`، لذلك تحتاج \`return\` إلى قيمة.`]);
        } else initExpr(s.e, r as Ty, s.line);
        return false;
      }
      case 'break': {
        const t = s.label ? targets.findLast((x) => x.label === s.label) : targets.at(-1);
        if (!t) throw err(s.line, 'break outside switch or loop', ['`break` only works inside a loop or a `switch`.', 'لا تعمل `break` إلا داخل حلقة أو `switch`.']);
        t.broke = true;
        return false;
      }
      case 'continue':
        if (!targets.some((t) => !t.sw)) throw err(s.line, 'continue outside of loop', ['`continue` only works inside a loop.', 'لا تعمل `continue` إلا داخل حلقة.']);
        return false;
      case 'yield':
        type(s.e);
        return false;
      case 'throw': {
        const t = type(s.e);
        if (t && t !== NULL && (isPrim(t) || isStr(t) || (classes.has(t.n) && closed(t.n) && !isEx(t.n)))) throw err(s.line, `incompatible types: ${typeStr(t)} cannot be converted to Throwable`, ['`throw` needs an exception object, for example `throw new IllegalArgumentException("…")`.', 'تحتاج `throw` إلى كائن استثناء، مثل `throw new IllegalArgumentException("…")`.']);
        if (t && classes.has(t.n)) mayThrow(t.n, s.line);
        return false;
      }
      case 'swstmt': {
        const r = switchCheck(s.e as Expr & { k: 'switch' }, false);
        return r.ok;
      }
      case 'try':
        return tryCheck(s);
    }
  }
  function tryCheck(s: Stmt & { k: 'try' }): boolean {
    const before = new Set(unset);
    for (const c of s.catches) for (const t of c.types) {
      checkType(t, c.line);
      if (classes.has(t.n) && closed(t.n) && !isEx(t.n)) throw err(c.line, `incompatible types: ${t.n} cannot be converted to Throwable`, ['`catch` can only catch exceptions.', 'لا تلتقط `catch` إلا الاستثناءات.']);
    }
    const seen: string[] = [];
    for (const c of s.catches) for (const t of c.types) {
      if (seen.some((x) => isSub(t.n, x))) throw err(c.line, `exception ${t.n} has already been caught`, [`An earlier \`catch\` already handles \`${t.n}\`. Put the more specific exception first.`, `هناك \`catch\` سابقة تتعامل مع \`${t.n}\` أصلًا. ضع الاستثناء الأكثر تحديدًا أولًا.`]);
      seen.push(t.n);
    }
    handlers.push(s.catches.flatMap((c) => c.types.map((t) => t.n)));
    let ok = scoped(() => {
      for (const r of s.res) {
        checkType(r.type, r.line);
        const got = r.init ? initExpr(r.init, r.type.n === 'var' ? null : r.type, r.line) : null;
        declare(r.name, r.type.n === 'var' ? got : r.type, r.line, { init: true, final: true });
      }
      return stmt(s.body);
    });
    handlers.pop();
    const outs: (Set<Var> | null)[] = [ok ? unset : null];
    for (const c of s.catches) {
      unset = new Set(before);
      const r = scoped(() => {
        declare(c.name, c.types.length === 1 ? c.types[0]! : T('Exception'), c.line, { init: true });
        return stmt(c.body);
      });
      outs.push(r ? unset : null);
      ok = ok || r;
    }
    unset = merge(...outs);
    if (s.fin) {
      const u = new Set(unset);
      const r = scoped(() => stmt(s.fin!));
      unset = new Set([...u].filter((v) => unset.has(v)));
      return ok && r;
    }
    return ok;
  }
  function switchCheck(e: Expr & { k: 'switch' }, asValue: boolean): { ok: boolean; type: Ty } {
    const t = type(e.e);
    const u = unboxed(t)!;
    if (t && isPrim(u) && ['double', 'float', 'long', 'boolean'].includes(u.n)) throw err(e.line, `constant label of type ${u.n} is not supported in this switch`, [`This \`switch\` cannot work on a \`${u.n}\`. Use \`if\` / \`else if\` instead.`, `لا تعمل \`switch\` هذه على \`${u.n}\`. استخدم \`if\` / \`else if\` بدلًا منها.`]);
    const enumC = t ? classes.get(t.n) : undefined;
    const before = new Set(unset);
    const outs: (Set<Var> | null)[] = [];
    const tgt = { broke: false, sw: true };
    const hasDefault = e.cases.some((c) => c.labels === null);
    const labels = new Set<string>();
    const results: Ty[] = [];
    let last = true;
    let any = false;
    if (!asValue) targets.push(tgt);
    scoped(() => {
      for (const c of e.cases) {
        for (const l of c.labels ?? []) {
          if (enumC?.kind === 'enum') {
            if (l.k === 'name' && !enumC.consts.some((k) => k.name === l.name)) throw err(c.line, `an enum switch case label must be the unqualified name of an enumeration constant`, [`\`${l.name}\` is not one of the values of \`${enumC.name}\`.`, `\`${l.name}\` ليست من قيم \`${enumC.name}\`.`]);
          } else assign(type(l), t, c.line, l);
          const key = l.k === 'lit' ? `${l.t}:${l.v}` : l.k === 'name' ? l.name : '';
          if (key && labels.has(key)) throw err(c.line, 'duplicate case label', ['Two cases have the same value, so the second could never be chosen.', 'حالتان بالقيمة نفسها، فلن تُختار الثانية أبدًا.']);
          labels.add(key);
        }
        if (e.arrow || !last) unset = new Set(before);
        if (c.val) {
          results.push(type(c.val));
          last = true;
        } else if (e.arrow) last = scoped(() => body(c.body));
        else last = body(c.body);
        if (last) any = true;
        if (e.arrow) outs.push(last ? unset : null);
      }
    });
    if (!asValue) targets.pop();
    const covered = hasDefault || (enumC?.kind === 'enum' && enumC.consts.every((k) => labels.has(k.name)) && (asValue || e.arrow));
    if (asValue && !covered) throw err(e.line, 'the switch expression does not cover all possible input values', ['A `switch` that produces a value must handle every possibility. Add a `default` case.', 'يجب أن تتعامل `switch` التي تنتج قيمة مع كل الاحتمالات. أضف حالة `default`.']);
    if (e.arrow) unset = hasDefault ? merge(...outs) : merge(before, ...outs);
    else unset = hasDefault && !tgt.broke ? unset : new Set(before);
    if (!e.arrow && hasDefault && tgt.broke) unset = brokenSwitch(e, before);
    const same = results.length > 0 && results.every((r) => r && results[0] && typeStr(r) === typeStr(results[0]!));
    return { ok: !hasDefault || tgt.broke || (e.arrow ? any : last), type: same ? results[0]! : null };
  }
  /** Old-style switch where every case assigns the variable and then breaks: it is assigned afterwards. */
  function brokenSwitch(e: Expr & { k: 'switch' }, before: Set<Var>): Set<Var> {
    const names = (list: Stmt[]): Set<string> => new Set(list.flatMap((s) => (s.k === 'expr' && s.e.k === 'assign' && s.e.l.k === 'name' ? [s.e.l.name] : s.k === 'block' ? [...names(s.body)] : [])));
    const groups = e.cases.filter((c) => c.body.length).map((c) => (c.body.some((s) => s.k === 'return' || s.k === 'throw') ? null : names(c.body)));
    return new Set([...before].filter((v) => !groups.every((g) => g === null || g.has(v.name))));
  }

  /* ------------------------------------------------------------ classes */
  const ctors = (c: ClassDecl): Method[] => (c.ctors.length
    ? [...c.ctors, ...(c.kind === 'record' ? [canon(c)] : [])]
    : [canon(c)]);
  const canon = (c: ClassDecl): Method => ({ name: c.name, params: c.comps, ret: T('void'), mods: new Set(), line: c.line, throws: [], tparams: [], owner: c.name });

  let anonDepth = 0;
  function inContext<R>(c: ClassDecl, m: { isStatic: boolean; ret: Ty | 'ctor'; method: string; throws: TypeRef[]; tparams: string[] }, f: () => R): R {
    const saved = { ctx, targets, handlers, unset, scopes, lambdaDepth };
    const tps = new Set([...(saved.ctx?.tparams ?? []), ...allTparams(c), ...m.tparams]);
    ctx = { cls: c, isStatic: m.isStatic, ret: m.ret, method: m.method, throws: m.throws, tparams: tps };
    targets = [];
    handlers = [];
    unset = new Set();
    try {
      return f();
    } finally {
      ({ ctx, targets, handlers, unset, scopes, lambdaDepth } = saved);
    }
  }
  const allTparams = (c: ClassDecl): string[] => [...c.tparams, ...(c.outer && classes.get(c.outer) ? allTparams(classes.get(c.outer)!) : [])];

  function methodBody(c: ClassDecl, m: Method, isCtor: boolean, keep: boolean) {
    inContext(c, { isStatic: m.mods.has('static'), ret: isCtor ? 'ctor' : m.ret, method: `${m.name}(${plist(m.params)})`, throws: m.throws, tparams: m.tparams }, () => {
      if (!isCtor) checkType(m.ret, m.line);
      m.params.forEach((p) => checkType(p.type, m.line));
      m.throws.forEach((t) => checkType(t, m.line));
      if (!m.body) return;
      const outerScopes = scopes;
      scopes = keep ? [...scopes, new Map()] : [new Map()];
      if (keep) lambdaDepth++;
      const mine = captures;
      captures = keep ? captures : [];
      for (const p of m.params) declare(p.name, p.type, m.line, { init: true, lenient: keep });
      const ok = body(m.body.body);
      if (ok && !isCtor && !(m.ret.n === 'void' && m.ret.d === 0)) throw err(m.body.end, 'missing return statement', [`\`${m.name}\` promises to return a \`${typeStr(m.ret)}\`, but it can reach its end without a \`return\`. Every path needs one.`, `تَعِد \`${m.name}\` بإعادة \`${typeStr(m.ret)}\`، لكنها قد تصل إلى نهايتها دون \`return\`. كل مسار يحتاج إلى واحدة.`]);
      if (!keep) {
        const bad = captures.find((x) => x.v.writes > 0);
        if (bad) throw err(bad.line, `local variables referenced from ${bad.anon ? 'an inner class' : 'a lambda expression'} must be final or effectively final`, [`The lambda uses \`${bad.v.name}\`, but \`${bad.v.name}\` changes after it is created. A lambda may only use local variables that never change. Copy the value into a new variable first.`, `تستخدم دالة lambda المتغير \`${bad.v.name}\` لكنه يتغير بعد إنشائه. لا تستخدم lambda إلا المتغيرات المحلية التي لا تتغير. انسخ القيمة إلى متغير جديد أولًا.`]);
        captures = mine;
      }
      scopes = outerScopes;
    });
  }
  function abstractLeft(c: ClassDecl): Method | undefined {
    const all: Method[] = [];
    const walk = (x: ClassDecl, seen = new Set<string>()) => {
      if (seen.has(x.name)) return;
      seen.add(x.name);
      all.push(...x.methods);
      parents(x).forEach((p) => walk(p, seen));
    };
    walk(c);
    return all.find((m) => m.mods.has('abstract') && !m.body && !(c.kind === 'record' && !m.params.length && c.comps.some((k) => k.name === m.name)) && !all.some((o) => o.body && o.name === m.name && o.params.length === m.params.length && o.params.every((p, i) => p.type.n === m.params[i]!.type.n || !classes.has(m.params[i]!.type.n))));
  }
  /** Does a method marked @Override replace something? A parent from the library gets the benefit of the doubt. */
  function overrides(c: ClassDecl, m: Method): boolean {
    if (OBJECT_METHODS[m.name] === psig(m)) return true;
    if ([c.ext, ...c.impls].some((t) => t && (!closed(t.n) || isEx(t.n)))) return true;
    if (c.kind === 'record' && !m.params.length && c.comps.some((k) => k.name === m.name)) return true;
    return parents(c).flatMap((p) => methods(p, m.name)).some((o) => !o.mods.has('private') && !o.mods.has('static') && o.params.length === m.params.length && o.params.every((q, i) => {
      const t = m.params[i]!.type;
      return (q.type.n === t.n && q.type.d === t.d) || o.tparams.includes(q.type.n) || classes.get(o.owner)?.tparams.includes(q.type.n);
    }));
  }
  function classCheck(c: ClassDecl, keep = false) {
    const tps = new Set([...(ctx?.tparams ?? []), ...allTparams(c)]);
    if (c.ext) {
      checkType(c.ext, c.line, tps);
      const p = classes.get(c.ext.n);
      if (p?.mods.has('final') || p?.kind === 'record') throw err(c.line, `cannot inherit from final ${p.name}`, [`\`${p.name}\` is \`final\`, so no class may extend it.`, `\`${p.name}\` معرّف بـ \`final\` فلا يمكن لأي صنف أن يرثه.`]);
      if (p && p.kind === 'interface' && !c.mods.has('anonymous')) throw err(c.line, 'no interface expected here', [`\`${p.name}\` is an interface. Use \`implements ${p.name}\` instead of \`extends\`.`, `\`${p.name}\` واجهة. استخدم \`implements ${p.name}\` بدل \`extends\`.`]);
    }
    for (const i of c.impls) {
      checkType(i, c.line, tps);
      if (c.kind !== 'interface' && classes.get(i.n)?.kind === 'class') throw err(c.line, 'interface expected here', [`\`${i.n}\` is a class. Use \`extends ${i.n}\` instead of \`implements\`.`, `\`${i.n}\` صنف. استخدم \`extends ${i.n}\` بدل \`implements\`.`]);
    }
    for (const f of c.fields) checkType(f.type, f.line, tps);
    for (const f of c.comps) checkType(f.type, c.line, tps);
    if (c.kind === 'class' && !c.mods.has('abstract') || c.kind === 'record') {
      const m = abstractLeft(c);
      if (m) throw err(c.line, `${c.name} is not abstract and does not override abstract method ${m.name}(${plist(m.params)}) in ${m.owner}`, [`\`${m.owner}\` requires a method \`${m.name}\`, and \`${c.name}\` does not provide it. Write \`${m.name}\` in \`${c.name}\`.`, `يشترط \`${m.owner}\` وجود الدالة \`${m.name}\`، و\`${c.name}\` لا يوفرها. اكتب \`${m.name}\` في \`${c.name}\`.`]);
    }
    for (const m of c.methods) {
      if (m.over && !overrides(c, m)) throw err(m.over, 'method does not override or implement a method from a supertype', [`\`@Override\` says that this method replaces one from a parent class or an interface, but none of them has \`${m.name}(${plist(m.params)})\`. Most often there is a slip in the name or in the parameters.`, `تقول \`@Override\` إن هذه الدالة تستبدل دالة من صنف أب أو واجهة، لكن \`${m.name}(${plist(m.params)})\` غير موجودة في أي منها. والسبب غالبًا زلة في الاسم أو في المُعاملات.`]);
      if (c.methods.some((o) => o !== m && o.name === m.name && psig(o) === psig(m) && c.methods.indexOf(o) < c.methods.indexOf(m))) throw err(m.line, `method ${m.name}(${plist(m.params)}) is already defined in class ${c.name}`, ['Two methods have the same name **and** the same parameter types. Overloads must differ in their parameters.', 'دالتان بالاسم نفسه **وبأنواع** المُعاملات نفسها. يجب أن تختلف الدوال المحمّلة في مُعاملاتها.']);
      if (m.mods.has('private') || m.mods.has('static')) continue;
      for (const p of parents(c)) {
        const o = methods(p, m.name).find((x) => psig(x) === psig(m));
        if (!o) continue;
        if (o.mods.has('final')) throw err(m.line, `${m.name}(${plist(m.params)}) in ${c.name} cannot override ${o.name}(${plist(o.params)}) in ${o.owner}\n  overridden method is final`, [`\`${o.name}\` is \`final\` in \`${o.owner}\`, so subclasses may not change it.`, `الدالة \`${o.name}\` معرّفة بـ \`final\` في \`${o.owner}\` فلا يمكن للأصناف الوارثة تغييرها.`]);
        if (o.mods.has('public') && !m.mods.has('public')) throw err(m.line, `${m.name}(${plist(m.params)}) in ${c.name} cannot ${classes.get(o.owner)?.kind === 'interface' ? 'implement' : 'override'} ${o.name}(${plist(o.params)}) in ${o.owner}\n  attempting to assign weaker access privileges; was public`, [`\`${o.name}\` is \`public\` in \`${o.owner}\`${classes.get(o.owner)?.kind === 'interface' ? ' (every interface method is)' : ''}, so your version must be \`public\` too.`, `الدالة \`${o.name}\` عامة (\`public\`) في \`${o.owner}\`، لذلك يجب أن تكون نسختك \`public\` أيضًا.`]);
      }
    }
    // every constructor must be able to build the parent part of the object
    const sup = c.ext ? classes.get(c.ext.n) : undefined;
    if (sup && sup.kind === 'class' && !LIB_EXCEPTIONS.has(sup.name) && sup.ctors.length && !sup.ctors.some((k) => !k.params.length || k.params[0]!.varargs) && !c.mods.has('anonymous')) {
      const need = sup.ctors[0]!;
      const fail = (line: number) => err(line, `constructor ${sup.name} in class ${sup.name} cannot be applied to given types;\n  required: ${plist(need.params)}\n  found:    no arguments\n  reason: actual and formal argument lists differ in length`, [`\`${sup.name}\` can only be built with \`${plist(need.params)}\`. The constructor of \`${c.name}\` must begin with \`super(…)\` and pass those values.`, `لا يُنشأ \`${sup.name}\` إلا بالقيم \`${plist(need.params)}\`. يجب أن يبدأ مُنشئ \`${c.name}\` بـ \`super(…)\` ويمرر تلك القيم.`]);
      if (!c.ctors.length) throw fail(c.line);
      for (const k of c.ctors) {
        const f = k.body?.body[0];
        if (!(f?.k === 'expr' && f.e.k === 'call' && !f.e.obj && (f.e.name === 'super' || f.e.name === 'this'))) throw fail(k.line);
      }
    }
    for (const i of c.inits) inContext(c, { isStatic: i.static, ret: 'ctor', method: i.static ? '<clinit>' : c.name, throws: [], tparams: [] }, () => {
      const outer = scopes;
      scopes = keep ? [...scopes, new Map()] : [new Map()];
      if (keep) lambdaDepth++;
      stmt(i.block);
      scopes = outer;
    });
    for (const k of c.consts) inContext(c, { isStatic: true, ret: 'ctor', method: c.name, throws: [], tparams: [] }, () => {
      scopes = [new Map()];
      choose(ctors(c), k.args.map((a) => type(a)), k.args, 'constructor', c.name, c.name, k.line);
    });
    if (c.compact) inContext(c, { isStatic: false, ret: 'ctor', method: c.name, throws: [], tparams: [] }, () => {
      scopes = [new Map()];
      for (const p of c.comps) declare(p.name, p.type, c.line, { init: true });
      stmt(c.compact!);
    });
    for (const k of c.ctors) {
      methodBody(c, k, true, keep);
      superCall(c, k);
    }
    for (const m of c.methods) methodBody(c, m, false, keep);
    c.inner.forEach((i) => classCheck(i));
  }
  /** super(…) and this(…) are checked against the constructors they reach. */
  function superCall(c: ClassDecl, k: Method) {
    const f = k.body?.body[0];
    if (!(f?.k === 'expr' && f.e.k === 'call' && !f.e.obj && (f.e.name === 'super' || f.e.name === 'this'))) return;
    const call = f.e;
    const to = call.name === 'this' ? c : c.ext ? classes.get(c.ext.n) : undefined;
    if (!to) return;
    inContext(c, { isStatic: true, ret: 'ctor', method: c.name, throws: k.throws, tparams: k.tparams }, () => {
      scopes = [new Map()];
      for (const p of k.params) declare(p.name, p.type, k.line, { init: true });
      const m = choose(ctors(to), call.args.map((a) => type(a)), call.args, 'constructor', to.name, to.name, call.line);
      if (m && to.ctors.includes(m)) call.pick = m;
    });
  }
  function anonymous(b: ClassDecl, parent: TypeRef) {
    classes.set(b.name, b);
    b.outer = ctx.cls.name;
    if (!classes.has(parent.n)) b.impls = [parent];
    anonDepth++;
    classCheck(b, true);
    anonDepth--;
  }
  function localClass(c: ClassDecl) {
    c.outer ??= ctx.cls.name;
    anonDepth++;
    classCheck(c, true);
    anonDepth--;
  }

  for (const c of unit.classes) classCheck(c);
}

function distance1(a: string, b: string): boolean {
  if (a === b || Math.abs(a.length - b.length) > 1 || Math.max(a.length, b.length) < 4) return false;
  let i = 0;
  while (i < a.length && i < b.length && a[i] === b[i]) i++;
  return a.slice(i + 1) === b.slice(i + 1) || a.slice(i) === b.slice(i + 1) || a.slice(i + 1) === b.slice(i) || (a[i] === b[i + 1] && a[i + 1] === b[i] && a.slice(i + 2) === b.slice(i + 2));
}
