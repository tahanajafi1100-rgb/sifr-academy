import { JavaError, type Tok, lex, unsupported } from './lexer.ts';

export interface TypeRef {
  n: string;
  a: TypeRef[];
  d: number;
}
export interface Param {
  name: string;
  type: TypeRef;
  varargs?: boolean;
}
export type LitT = 'int' | 'long' | 'float' | 'double' | 'char' | 'String' | 'boolean' | 'null';

export type Expr = { line: number } & (
  | { k: 'lit'; t: LitT; v: string }
  | { k: 'name'; name: string }
  | { k: 'field'; obj: Expr; name: string }
  | { k: 'index'; obj: Expr; i: Expr; arr?: string }
  | { k: 'call'; obj?: Expr; sup?: boolean; name: string; args: Expr[]; pick?: Method; on?: string }
  | { k: 'new'; type: TypeRef; args: Expr[]; body?: ClassDecl; pick?: Method; diamond?: boolean }
  | { k: 'newarr'; elem: TypeRef; dims: Expr[]; extra: number; init?: Expr }
  | { k: 'arrlit'; items: Expr[] }
  | { k: 'un'; op: string; e: Expr }
  | { k: 'inc'; op: '++' | '--'; pre: boolean; e: Expr }
  | { k: 'bin'; op: string; l: Expr; r: Expr; num?: boolean }
  | { k: 'assign'; op: string; l: Expr; r: Expr }
  | { k: 'cond'; c: Expr; a: Expr; b: Expr }
  | { k: 'cast'; type: TypeRef; e: Expr }
  | { k: 'is'; e: Expr; type: TypeRef; bind?: string }
  | { k: 'lambda'; params: Param[]; body: Expr | Stmt }
  | { k: 'ref'; obj: Expr; name: string }
  | { k: 'switch'; e: Expr; cases: Case[]; arrow: boolean }
  | { k: 'this' }
);
export interface Case {
  labels: Expr[] | null;
  body: Stmt[];
  line: number;
  /** `case X -> expression;` : the value it yields */
  val?: Expr;
}
export interface Declarator {
  name: string;
  type: TypeRef;
  init?: Expr;
  line: number;
}
export type Stmt = { line: number } & (
  | { k: 'local'; decls: Declarator[]; final: boolean }
  | { k: 'expr'; e: Expr }
  | { k: 'block'; body: Stmt[]; end: number }
  | { k: 'if'; c: Expr; a: Stmt; b?: Stmt }
  | { k: 'while'; c: Expr; body: Stmt; label?: string }
  | { k: 'do'; c: Expr; body: Stmt; label?: string; cline: number }
  | { k: 'for'; init: Stmt[]; c?: Expr; upd: Expr[]; body: Stmt; label?: string }
  | { k: 'each'; type: TypeRef; name: string; e: Expr; body: Stmt; label?: string }
  | { k: 'return'; e?: Expr }
  | { k: 'break'; label?: string }
  | { k: 'continue'; label?: string }
  | { k: 'yield'; e: Expr }
  | { k: 'throw'; e: Expr }
  | { k: 'try'; res: Declarator[]; body: Stmt; catches: { types: TypeRef[]; name: string; body: Stmt; line: number }[]; fin?: Stmt }
  | { k: 'swstmt'; e: Expr }
  | { k: 'class'; decl: ClassDecl }
  | { k: 'empty' }
);
export interface Method {
  name: string;
  params: Param[];
  ret: TypeRef;
  mods: Set<string>;
  body?: Stmt & { k: 'block' };
  line: number;
  throws: TypeRef[];
  tparams: string[];
  owner: string;
  /** line of its @Override, if it has one */
  over?: number;
}
export interface FieldDecl {
  name: string;
  type: TypeRef;
  init?: Expr;
  mods: Set<string>;
  line: number;
}
export interface ClassDecl {
  kind: 'class' | 'interface' | 'enum' | 'record';
  name: string;
  tparams: string[];
  ext?: TypeRef;
  impls: TypeRef[];
  mods: Set<string>;
  fields: FieldDecl[];
  methods: Method[];
  ctors: Method[];
  /** initialisers in source order: field initialisers and { } blocks */
  inits: { static: boolean; block: Stmt & { k: 'block' } }[];
  consts: { name: string; args: Expr[]; line: number; body?: ClassDecl }[];
  comps: Param[];
  compact?: Stmt & { k: 'block' };
  inner: ClassDecl[];
  line: number;
  outer?: string;
}
export interface Unit {
  classes: ClassDecl[];
  imports: Set<string>;
  /** Java 25 compact source file: methods without a surrounding class */
  implicit: boolean;
}

export const T = (n: string, d = 0, a: TypeRef[] = []): TypeRef => ({ n, d, a });
export const typeStr = (t: TypeRef): string => t.n + (t.a.length ? `<${t.a.map(typeStr).join(', ')}>` : '') + '[]'.repeat(t.d);
export const PRIMS = new Set(['int', 'long', 'double', 'float', 'char', 'byte', 'short', 'boolean']);
const MODS = new Set(['public', 'private', 'protected', 'static', 'final', 'abstract', 'native', 'synchronized', 'transient', 'volatile', 'strictfp', 'default']);
const PREC: Record<string, number> = { '||': 1, '&&': 2, '|': 3, '^': 4, '&': 5, '==': 6, '!=': 6, '<': 7, '>': 7, '<=': 7, '>=': 7, '<<': 8, '>>': 8, '>>>': 8, '+': 9, '-': 9, '*': 10, '/': 10, '%': 10 };
const ASSIGN = new Set(['=', '+=', '-=', '*=', '/=', '%=', '&=', '|=', '^=', '<<=', '>>=', '>>>=']);

export function parse(src: string): Unit {
  const toks = lex(src);
  let p = 0;
  let anon = 0;
  let override = 0;
  const cur = () => toks[p]!;
  const at = (n = 0) => toks[Math.min(p + n, toks.length - 1)]!;
  const is = (v: string, n = 0) => at(n).v === v && at(n).t !== 'str' && at(n).t !== 'char';
  const line = () => cur().line;

  const bad = (msg: string, help: [string, string], l = line()) => new JavaError('compile', l, msg, help);
  const eat = (v: string) => (is(v) ? (p++, true) : false);

  function need(v: string): Tok {
    if (is(v)) return toks[p++]!;
    const prev = toks[p - 1] ?? cur();
    if (cur().t === 'eof') throw bad('reached end of file while parsing', ['The file ended too early. Usually a closing brace `}` is missing: every `{` needs its own `}`.', 'انتهى الملف قبل الأوان. غالبًا ينقص قوس إغلاق `}`: لكل `{` يجب أن يوجد `}`.'], prev.line);
    if (v === ';') throw bad("';' expected", ['A statement must end with a semicolon `;`. Java reports the line where it was expected.', 'يجب أن تنتهي الجملة بفاصلة منقوطة `;`. تشير جافا إلى السطر الذي توقعتها فيه.'], prev.line);
    if (v === ')') throw bad("')' expected", ['An opening `(` was not closed, or something is missing just before this point.', 'هناك قوس `(` لم يُغلق، أو ينقص شيء قبل هذا الموضع مباشرة.'], prev.line);
    throw bad(`'${v}' expected`, [`Java expected \`${v}\` here but found \`${cur().v}\`.`, `توقعت جافا \`${v}\` هنا لكنها وجدت \`${cur().v}\`.`], prev.line);
  }
  function ident(): string {
    if (cur().t === 'id') return toks[p++]!.v;
    throw bad('<identifier> expected', cur().t === 'kw'
      ? [`\`${cur().v}\` is a reserved word in Java, so it cannot be used as a name.`, `\`${cur().v}\` كلمة محجوزة في جافا، فلا يمكن استخدامها اسمًا.`]
      : [`Java expected a name here but found \`${cur().v}\`.`, `توقعت جافا اسمًا هنا لكنها وجدت \`${cur().v}\`.`]);
  }

  /* ------------------------------------------------------------ types */
  function annotations() {
    while (is('@') && !is('interface', 1)) {
      const l = line();
      p++;
      if (ident() === 'Override') override = l;
      while (eat('.')) ident();
      if (is('(')) skipParens();
    }
  }
  function skipParens() {
    let depth = 0;
    do {
      if (is('(')) depth++;
      if (is(')')) depth--;
      p++;
    } while (depth > 0 && cur().t !== 'eof');
  }
  function typeArgs(): TypeRef[] {
    const a: TypeRef[] = [];
    need('<');
    if (eat('>')) return a;
    do {
      if (eat('?')) {
        if (eat('extends') || eat('super')) a.push(type());
        else a.push(T('Object'));
      } else a.push(type());
    } while (eat(','));
    need('>');
    return a;
  }
  /** A name written out in full, such as java.util.List, counts as if it were imported. */
  function fullName() {
    let n = 0;
    while (at(n).t === 'id' && is('.', n + 1) && /^[a-z]/.test(at(n).v)) n += 2;
    if (!n || !/^javax?$/.test(cur().v) || at(n).t !== 'id' || !/^[A-Z]/.test(at(n).v)) return;
    unit.imports.add(toks.slice(p, p + n + 1).map((t) => t.v).join(''));
    p += n;
  }
  function type(): TypeRef {
    annotations();
    fullName();
    const c = cur();
    let n: string;
    let a: TypeRef[] = [];
    if (c.t === 'kw' && (PRIMS.has(c.v) || c.v === 'void')) {
      p++;
      n = c.v;
    } else {
      n = ident();
      while (is('.') && at(1).t === 'id') {
        p++;
        n = ident();
      }
      if (is('<')) a = typeArgs();
    }
    let d = 0;
    while (is('[') && is(']', 1)) {
      p += 2;
      d++;
    }
    return { n, a, d };
  }
  /** Tries to read a type without failing. */
  function tryType(): TypeRef | null {
    const save = p;
    try {
      return type();
    } catch {
      p = save;
      return null;
    }
  }
  function tparams(): string[] {
    const out: string[] = [];
    if (!eat('<')) return out;
    do {
      out.push(ident());
      if (eat('extends')) do type(); while (eat('&'));
    } while (eat(','));
    need('>');
    return out;
  }

  /* ------------------------------------------------------------ classes */
  function mods(): Set<string> {
    const m = new Set<string>();
    override = 0;
    for (;;) {
      annotations();
      if (cur().t === 'kw' && MODS.has(cur().v) && !(is('default') && (is(':', 1) || is('->', 1)))) m.add(toks[p++]!.v);
      else if ((is('sealed') || is('non')) && at(1).t !== 'op') m.add(toks[p++]!.v);
      else if (is('non') && is('-', 1)) p += 3;
      else return m;
    }
  }
  const startsClass = () => is('class') || is('interface') || is('enum') || (is('record') && at(1).t === 'id' && (is('(', 2) || is('<', 2)));

  function classDecl(m: Set<string>, outer?: string): ClassDecl {
    const l = line();
    const kind = toks[p++]!.v as ClassDecl['kind'];
    const name = ident();
    const c: ClassDecl = { kind, name, tparams: tparams(), impls: [], mods: m, fields: [], methods: [], ctors: [], inits: [], consts: [], comps: [], inner: [], line: l, ...(outer ? { outer } : {}) };
    if (kind === 'record') c.comps = params();
    if (eat('extends')) {
      if (kind === 'interface') do c.impls.push(type()); while (eat(','));
      else c.ext = type();
    }
    if (eat('implements')) do c.impls.push(type()); while (eat(','));
    if (is('permits')) {
      p++;
      do type(); while (eat(','));
    }
    classBody(c);
    return c;
  }
  function classBody(c: ClassDecl) {
    need('{');
    if (c.kind === 'enum') {
      while (cur().t === 'id') {
        const l = line();
        const name = ident();
        const args = is('(') ? argList() : [];
        let body: ClassDecl | undefined;
        if (is('{')) {
          body = { kind: 'class', name: `${c.name}$${name}`, tparams: [], ext: T(c.name), impls: [], mods: new Set(), fields: [], methods: [], ctors: [], inits: [], consts: [], comps: [], inner: [], line: l };
          classBody(body);
        }
        c.consts.push({ name, args, line: l, ...(body ? { body } : {}) });
        if (!eat(',')) break;
      }
      if (!is('}')) need(';');
    }
    while (!is('}')) {
      if (cur().t === 'eof') need('}');
      if (eat(';')) continue;
      member(c);
    }
    need('}');
  }
  function member(c: ClassDecl) {
    const m = mods();
    const over = override;
    const l = line();
    if (startsClass()) {
      c.inner.push(classDecl(m, c.name));
      return;
    }
    if (is('{')) {
      c.inits.push({ static: m.has('static'), block: block() });
      return;
    }
    const tps = is('<') ? tparams() : [];
    if (cur().t === 'id' && cur().v === c.name && is('(', 1)) {
      p++;
      const ps = params();
      const thr = throwsList();
      c.ctors.push({ name: c.name, params: ps, ret: T('void'), mods: m, body: block(), line: l, throws: thr, tparams: tps, owner: c.name });
      return;
    }
    if (c.kind === 'record' && cur().v === c.name && is('{', 1)) {
      p++;
      c.compact = block();
      return;
    }
    if (cur().t === 'id' && is('(', 1)) throw bad('invalid method declaration; return type required', [`A method needs a return type before its name, for example \`void ${cur().v}(…)\` or \`int ${cur().v}(…)\`. Only constructors have none, and a constructor's name must equal the class name \`${c.name}\`.`, `تحتاج الدالة إلى نوع إرجاع قبل اسمها، مثل \`void ${cur().v}(…)\` أو \`int ${cur().v}(…)\`. المُنشئ وحده بلا نوع، واسمه يجب أن يطابق اسم الصنف \`${c.name}\`.`]);
    if (cur().t === 'kw' && !PRIMS.has(cur().v) && cur().v !== 'void') throw bad('illegal start of type', [`\`${cur().v}\` cannot appear directly inside a class. Statements such as this belong inside a method.`, `لا يمكن أن تظهر \`${cur().v}\` داخل الصنف مباشرة. هذه الجمل مكانها داخل دالة.`]);
    const t = type();
    if (cur().t !== 'id') throw bad('<identifier> expected', ['Only fields and methods can sit directly inside a class. Statements like `System.out.println(…)` must be inside a method.', 'داخل الصنف مباشرة توجد الحقول والدوال فقط. الجمل مثل `System.out.println(…)` يجب أن تكون داخل دالة.']);
    const name = ident();
    if (is('(')) {
      const ps = params();
      const thr = throwsList();
      const iface = c.kind === 'interface';
      if (iface && !m.has('private')) m.add('public');
      const hasBody = is('{');
      if (iface && !hasBody) m.add('abstract');
      const body = hasBody ? block() : undefined;
      if (!hasBody) {
        need(';');
        if (!m.has('abstract') && !m.has('native')) throw bad('missing method body, or declare abstract', ['There is a `;` right after the method header, so the method has no body. Remove the `;`, or mark the method `abstract`.', 'توجد `;` بعد رأس الدالة مباشرة فأصبحت بلا جسم. احذف `;` أو اجعل الدالة `abstract`.'], l);
      }
      c.methods.push({ name, params: ps, ret: t, mods: m, line: l, throws: thr, tparams: tps, owner: c.name, ...(body ? { body } : {}), ...(over ? { over } : {}) });
      return;
    }
    if (c.kind === 'interface') ['public', 'static', 'final'].forEach((x) => m.add(x));
    let nm = name;
    for (;;) {
      let d = t.d;
      while (is('[') && is(']', 1)) {
        p += 2;
        d++;
      }
      const ft = { ...t, d };
      const init = eat('=') ? initExpr() : undefined;
      c.fields.push({ name: nm, type: ft, mods: m, line: l, ...(init ? { init } : {}) });
      if (init) c.inits.push({ static: m.has('static'), block: { k: 'block', line: l, end: l, body: [{ k: 'expr', line: l, e: { k: 'assign', op: '=init', line: l, l: { k: 'name', name: nm, line: l }, r: init } }] } });
      if (!eat(',')) break;
      nm = ident();
    }
    need(';');
  }
  function throwsList(): TypeRef[] {
    const out: TypeRef[] = [];
    if (eat('throws')) do out.push(type()); while (eat(','));
    return out;
  }
  function params(): Param[] {
    need('(');
    const out: Param[] = [];
    if (!is(')')) {
      do {
        mods();
        const t = type();
        const va = eat('...');
        if (cur().t !== 'id') throw bad('<identifier> expected', ['Each parameter needs a type **and** a name, for example `int age`.', 'كل مُعامل يحتاج إلى نوع **واسم**، مثل `int age`.']);
        const name = ident();
        let d = t.d + (va ? 1 : 0);
        while (is('[') && is(']', 1)) {
          p += 2;
          d++;
        }
        out.push({ name, type: { ...t, d }, ...(va ? { varargs: true } : {}) });
      } while (eat(','));
    }
    need(')');
    return out;
  }

  /* ------------------------------------------------------------ statements */
  function block(): Stmt & { k: 'block' } {
    const l = line();
    need('{');
    const body: Stmt[] = [];
    while (!is('}')) {
      if (cur().t === 'eof') need('}');
      body.push(stmt());
    }
    const end = line();
    need('}');
    return { k: 'block', body, line: l, end };
  }
  function isLocal(): boolean {
    const save = p;
    const c = cur();
    if (c.t === 'kw' && !PRIMS.has(c.v)) return false;
    if (c.t !== 'id' && c.t !== 'kw') return false;
    const t = tryType();
    const ok = t !== null && cur().t === 'id' && ['=', ';', ',', ':', '['].some((x) => is(x, 1));
    // `int x` followed by anything else is still a declaration: let it fail with a good message.
    const prim = t !== null && PRIMS.has(t.n) && t.d === 0 && !is('.') && !is('::');
    const twoNames = t !== null && cur().t === 'id' && toks[p - 1]!.line === cur().line;
    p = save;
    return ok || prim || twoNames;
  }
  function locals(final: boolean, endSemi: boolean): Stmt {
    const l = line();
    const t = type();
    const decls: Declarator[] = [];
    do {
      const dl = line();
      if (cur().t !== 'id') throw bad(cur().t === 'kw' ? 'not a statement' : '<identifier> expected', cur().t === 'kw'
        ? [`\`${cur().v}\` is a reserved word in Java and cannot be a variable name.`, `\`${cur().v}\` كلمة محجوزة في جافا ولا تصلح اسمًا لمتغير.`]
        : [`After the type \`${typeStr(t)}\` Java expects a variable name.`, `بعد النوع \`${typeStr(t)}\` تتوقع جافا اسم متغير.`]);
      const name = ident();
      let d = t.d;
      while (is('[') && is(']', 1)) {
        p += 2;
        d++;
      }
      const init = eat('=') ? initExpr() : undefined;
      decls.push({ name, type: { ...t, d }, line: dl, ...(init ? { init } : {}) });
    } while (eat(','));
    if (endSemi) need(';');
    return { k: 'local', decls, final, line: l };
  }
  const initExpr = (): Expr => (is('{') ? arrLit() : expr());
  function arrLit(): Expr {
    const l = line();
    need('{');
    const items: Expr[] = [];
    while (!is('}')) {
      items.push(initExpr());
      if (!eat(',')) break;
    }
    need('}');
    return { k: 'arrlit', items, line: l };
  }
  function stmt(): Stmt {
    const l = line();
    const c = cur();
    if (is('{')) return block();
    if (eat(';')) return { k: 'empty', line: l };
    if (c.t === 'id' && is(':', 1) && at(1).t === 'op') {
      p += 2;
      const s = stmt();
      if (s.k === 'for' || s.k === 'while' || s.k === 'do' || s.k === 'each') s.label = c.v;
      return s;
    }
    if (is('yield') && !is('=', 1) && !is('.', 1) && !is('(', 1)) {
      p++;
      const e = expr();
      need(';');
      return { k: 'yield', e, line: l };
    }
    if (is('record') && at(1).t === 'id' && is('(', 2)) return { k: 'class', decl: classDecl(new Set()), line: l };
    if (c.t === 'kw') {
      switch (c.v) {
        case 'if': {
          p++;
          need('(');
          const cnd = expr();
          need(')');
          const a = stmt();
          const b = eat('else') ? stmt() : undefined;
          return { k: 'if', c: cnd, a, line: l, ...(b ? { b } : {}) };
        }
        case 'else':
          throw bad("'else' without 'if'", ['This `else` has no `if` directly before it. Check for a `;` after the `if (…)`, or for missing braces.', 'لا يوجد `if` قبل `else` مباشرة. ابحث عن `;` بعد `if (…)` أو عن أقواس ناقصة.']);
        case 'while': {
          p++;
          need('(');
          const cnd = expr();
          need(')');
          return { k: 'while', c: cnd, body: stmt(), line: l };
        }
        case 'do': {
          p++;
          const body = stmt();
          const cline = line();
          need('while');
          need('(');
          const cnd = expr();
          need(')');
          need(';');
          return { k: 'do', c: cnd, body, line: l, cline };
        }
        case 'for': {
          p++;
          need('(');
          const m = mods();
          if (isLocal()) {
            const save = p;
            const t = type();
            const name = cur().t === 'id' ? ident() : '';
            if (name && eat(':')) {
              const e = expr();
              need(')');
              return { k: 'each', type: t, name, e, body: stmt(), line: l };
            }
            p = save;
          }
          const init: Stmt[] = [];
          if (!eat(';')) {
            if (isLocal()) init.push(locals(m.has('final'), true));
            else {
              do init.push({ k: 'expr', e: expr(), line: l }); while (eat(','));
              need(';');
            }
          }
          const cnd = is(';') ? undefined : expr();
          need(';');
          const upd: Expr[] = [];
          if (!is(')')) do upd.push(expr()); while (eat(','));
          need(')');
          return { k: 'for', init, upd, body: stmt(), line: l, ...(cnd ? { c: cnd } : {}) };
        }
        case 'return': {
          p++;
          const e = is(';') ? undefined : expr();
          need(';');
          return { k: 'return', line: l, ...(e ? { e } : {}) };
        }
        case 'break':
        case 'continue': {
          p++;
          const label = cur().t === 'id' ? ident() : undefined;
          need(';');
          return { k: c.v, line: l, ...(label ? { label } : {}) };
        }
        case 'throw': {
          p++;
          const e = expr();
          need(';');
          return { k: 'throw', e, line: l };
        }
        case 'try':
          return tryStmt();
        case 'switch': {
          const e = switchExpr();
          // a switch used as a statement may be followed directly by the next statement
          if (is('.')) throw unsupported(l, 'calling a method on a switch');
          eat(';');
          return { k: 'swstmt', e, line: l };
        }
        case 'assert':
        case 'synchronized':
          throw unsupported(l, `\`${c.v}\` statements`);
        case 'case':
        case 'default':
          throw bad('orphaned ' + c.v, [`\`${c.v}\` only makes sense inside a \`switch\`.`, `لا معنى لـ \`${c.v}\` إلا داخل \`switch\`.`]);
        case 'catch':
        case 'finally':
          throw bad(`'${c.v}' without 'try'`, [`\`${c.v}\` must come right after a \`try { … }\` block.`, `يجب أن تأتي \`${c.v}\` مباشرة بعد كتلة \`try { … }\`.`]);
      }
    }
    if (startsClass() || is('abstract') || (is('final') && (is('class', 1)))) {
      const m = mods();
      return { k: 'class', decl: classDecl(m), line: l };
    }
    if (is('final') || is('@')) {
      const m = mods();
      return locals(m.has('final'), true);
    }
    if (c.t === 'kw' && MODS.has(c.v)) throw bad('illegal start of expression', [`\`${c.v}\` cannot be used inside a method. Did you forget to close the previous method with \`}\`?`, `لا يمكن استخدام \`${c.v}\` داخل دالة. هل نسيت إغلاق الدالة السابقة بقوس \`}\`؟`]);
    if (isLocal()) return locals(false, true);
    const e = expr();
    if (!['assign', 'inc', 'call', 'new', 'switch'].includes(e.k)) throw bad('not a statement', ['This line calculates or names something but does nothing with it. A statement must do something: assign a value, call a method, or change a variable.', 'هذا السطر يحسب شيئًا أو يسميه ثم لا يفعل به شيئًا. يجب أن تفعل الجملة شيئًا: إسناد قيمة أو استدعاء دالة أو تغيير متغير.'], l);
    need(';');
    return { k: 'expr', e, line: l };
  }
  function tryStmt(): Stmt {
    const l = line();
    need('try');
    const res: Declarator[] = [];
    if (eat('(')) {
      while (!is(')')) {
        const m = mods();
        if (!isLocal()) throw unsupported(l, 'reusing an existing variable as a try resource');
        const s = locals(m.has('final'), false);
        if (s.k === 'local') res.push(...s.decls);
        if (!eat(';')) break;
      }
      need(')');
    }
    const body = block();
    const catches: { types: TypeRef[]; name: string; body: Stmt; line: number }[] = [];
    while (is('catch')) {
      const cl = line();
      p++;
      need('(');
      mods();
      const types = [type()];
      while (eat('|')) types.push(type());
      const name = ident();
      need(')');
      catches.push({ types, name, body: block(), line: cl });
    }
    const fin = eat('finally') ? block() : undefined;
    if (!catches.length && !fin && !res.length) throw bad("'try' without 'catch', 'finally' or resource declarations", ['A `try` block needs at least one `catch` or a `finally` after it.', 'تحتاج كتلة `try` إلى `catch` واحدة على الأقل أو `finally` بعدها.'], l);
    return { k: 'try', res, body, catches, line: l, ...(fin ? { fin } : {}) };
  }
  function switchExpr(): Expr {
    const l = line();
    need('switch');
    need('(');
    const e = expr();
    need(')');
    need('{');
    const cases: Case[] = [];
    let arrow = false;
    while (!is('}')) {
      if (cur().t === 'eof') need('}');
      const cl = line();
      let labels: Expr[] | null = null;
      if (eat('default')) labels = null;
      else {
        need('case');
        labels = [];
        do {
          if (is('default')) {
            p++;
            continue;
          }
          if (cur().t === 'id' && at(1).t === 'id') throw unsupported(cl, 'pattern matching in `switch`');
          // a bare name before -> is an enum constant here, not the start of a lambda
          if (cur().t === 'id' && is('->', 1)) labels.push({ k: 'name', name: ident(), line: cl });
          else labels.push(ternary());
        } while (eat(','));
      }
      if (eat('->')) {
        arrow = true;
        if (is('{')) cases.push({ labels, body: [block()], line: cl });
        else if (is('throw')) cases.push({ labels, body: [stmt()], line: cl });
        else {
          const v = expr();
          need(';');
          cases.push({ labels, body: [], val: v, line: cl });
        }
      } else {
        if (!is(':')) throw bad("':' or '->' expected", ['Each `case` needs `:` or `->` after its value.', 'تحتاج كل `case` إلى `:` أو `->` بعد قيمتها.']);
        need(':');
        const body: Stmt[] = [];
        while (!is('case') && !is('default') && !is('}')) {
          if (cur().t === 'eof') need('}');
          body.push(stmt());
        }
        cases.push({ labels, body, line: cl });
      }
    }
    need('}');
    return { k: 'switch', e, cases, arrow, line: l };
  }

  /* ------------------------------------------------------------ expressions */
  function argList(): Expr[] {
    need('(');
    const a: Expr[] = [];
    if (!is(')')) do a.push(expr()); while (eat(','));
    if (!is(')') && cur().t !== 'eof') throw bad("')' or ',' expected", ['The list of values between the brackets is not closed. Add the missing `)`, or a `,` between two values.', 'قائمة القيم بين القوسين غير مغلقة. أضف القوس `)` الناقص أو فاصلة `,` بين قيمتين.'], (toks[p - 1] ?? cur()).line);
    need(')');
    return a;
  }
  function expr(): Expr {
    const l = line();
    const lhs = ternary();
    // join > >= into >>= / >>>= is rare; the common assignment operators are single tokens
    if (cur().t === 'op' && ASSIGN.has(cur().v)) {
      const op = toks[p++]!.v;
      if (!['name', 'field', 'index'].includes(lhs.k)) throw bad('unexpected type; required: variable, found: value', ['Only a variable can stand on the left of `=`. To compare two values use `==`.', 'لا يقف على يسار `=` إلا متغير. للمقارنة بين قيمتين استخدم `==`.'], l);
      return { k: 'assign', op, l: lhs, r: expr(), line: l };
    }
    return lhs;
  }
  function ternary(): Expr {
    const l = line();
    const c = binary(1);
    if (!is('?')) return c;
    p++;
    const a = expr();
    need(':');
    const b = isLambda() ? expr() : ternary();
    return { k: 'cond', c, a, b, line: l };
  }
  function peekOp(): { op: string; n: number } | null {
    const c = cur();
    if (c.t !== 'op') return null;
    if (c.v === '>') {
      const adj = (n: number) => is('>', n) && at(n).col === at(n - 1).col + 1 && at(n).line === c.line;
      if (adj(1) && adj(2)) return { op: '>>>', n: 3 };
      if (adj(1)) return { op: '>>', n: 2 };
    }
    return PREC[c.v] ? { op: c.v, n: 1 } : null;
  }
  function binary(min: number): Expr {
    let l = unary();
    for (;;) {
      if (is('instanceof') && min <= 7) {
        const ln = line();
        p++;
        eat('final');
        const t = type();
        const bind = cur().t === 'id' && !is('(', 1) ? ident() : undefined;
        l = { k: 'is', e: l, type: t, line: ln, ...(bind ? { bind } : {}) };
        continue;
      }
      const o = peekOp();
      if (!o || PREC[o.op]! < min) return l;
      const ln = line();
      p += o.n;
      const r = binary(PREC[o.op]! + 1);
      l = { k: 'bin', op: o.op, l, r, line: ln };
    }
  }
  function isLambda(): boolean {
    if (cur().t === 'id' && is('->', 1)) return true;
    if (!is('(')) return false;
    let depth = 0;
    let n = 0;
    do {
      if (is('(', n)) depth++;
      if (is(')', n)) depth--;
      n++;
      if (at(n).t === 'eof') return false;
    } while (depth > 0);
    return is('->', n);
  }
  function lambda(): Expr {
    const l = line();
    let ps: Param[] = [];
    if (cur().t === 'id') ps = [{ name: ident(), type: T('var') }];
    else {
      need('(');
      if (!is(')')) {
        do {
          if (cur().t === 'id' && (is(',', 1) || is(')', 1))) ps.push({ name: ident(), type: T('var') });
          else {
            mods();
            const t = type();
            ps.push({ name: ident(), type: t });
          }
        } while (eat(','));
      }
      need(')');
    }
    need('->');
    return { k: 'lambda', params: ps, body: is('{') ? block() : expr(), line: l };
  }
  function isCast(): boolean {
    if (!is('(')) return false;
    const save = p;
    p++;
    const t = tryType();
    const ok = t !== null && is(')');
    let yes = false;
    if (ok) {
      const nx = at(1);
      if (PRIMS.has(t!.n) && t!.d === 0) yes = true;
      else yes = ['id', 'str', 'char', 'int', 'double', 'long', 'float'].includes(nx.t) || (nx.t === 'kw' && ['this', 'new', 'super', 'null', 'true', 'false', 'switch'].includes(nx.v)) || (nx.t === 'op' && ['(', '!', '~'].includes(nx.v));
    }
    p = save;
    return yes;
  }
  function unary(): Expr {
    const l = line();
    const c = cur();
    if (isLambda()) return lambda();
    if (c.t === 'op') {
      if (c.v === '++' || c.v === '--') {
        p++;
        return { k: 'inc', op: c.v, pre: true, e: unary(), line: l };
      }
      if (c.v === '-' && (at(1).t === 'int' || at(1).t === 'long') && !is('.', 2)) {
        p++;
        const t = toks[p++]!;
        return postfix({ k: 'lit', t: t.t as LitT, v: `-${t.v}`, line: l });
      }
      if (['!', '-', '+', '~'].includes(c.v)) {
        p++;
        return { k: 'un', op: c.v, e: unary(), line: l };
      }
      if (isCast()) {
        p++;
        const t = type();
        need(')');
        return { k: 'cast', type: t, e: unary(), line: l };
      }
    }
    return postfix(primary());
  }
  function postfix(e: Expr): Expr {
    for (;;) {
      const l = line();
      if (is('.')) {
        p++;
        if (is('<')) typeArgs();
        if (eat('class')) throw unsupported(l, '`.class` literals');
        if (is('this') || is('new') || is('super')) throw unsupported(l, 'inner-class syntax such as `Outer.this`');
        const name = ident();
        e = is('(') ? { k: 'call', obj: e, name, args: argList(), line: l } : { k: 'field', obj: e, name, line: l };
      } else if (is('[')) {
        p++;
        const i = expr();
        need(']');
        e = { k: 'index', obj: e, i, line: l };
      } else if (is('++') || is('--')) {
        const op = toks[p++]!.v as '++' | '--';
        e = { k: 'inc', op, pre: false, e, line: l };
      } else if (is('::')) {
        p++;
        const name = is('new') ? (p++, 'new') : ident();
        e = { k: 'ref', obj: e, name, line: l };
      } else return e;
    }
  }
  function primary(): Expr {
    const c = cur();
    const l = c.line;
    switch (c.t) {
      case 'int':
      case 'long': {
        p++;
        const n = BigInt(c.v.replace(/^0(\d)/, '0o$1'));
        const hex = /^0[xXbB]/.test(c.v);
        if (c.t === 'int' && n > (hex ? 0xffffffffn : 2147483647n)) throw bad('integer number too large', [`\`${c.v}\` is too big for \`int\`, whose largest value is 2147483647. Add \`L\` to make it a \`long\`.`, `\`${c.v}\` أكبر من أن يتسع له \`int\` الذي أكبر قيمة له 2147483647. أضف \`L\` ليصبح \`long\`.`]);
        return { k: 'lit', t: c.t, v: (c.t === 'int' ? BigInt.asIntN(32, n) : BigInt.asIntN(64, n)).toString(), line: l };
      }
      case 'float':
      case 'double':
      case 'char':
        p++;
        return { k: 'lit', t: c.t, v: c.v, line: l };
      case 'str':
        p++;
        return { k: 'lit', t: 'String', v: c.v, line: l };
      case 'id': {
        fullName();
        const id = cur();
        // Type::method with generics or arrays (List<String>::new, int[]::new)
        if (is('[', 1) && is(']', 2)) throw unsupported(l, 'array constructor references');
        p++;
        if (is('(')) return { k: 'call', name: id.v, args: argList(), line: l };
        return { k: 'name', name: id.v, line: l };
      }
      case 'kw':
        switch (c.v) {
          case 'true':
          case 'false':
            p++;
            return { k: 'lit', t: 'boolean', v: c.v, line: l };
          case 'null':
            p++;
            return { k: 'lit', t: 'null', v: 'null', line: l };
          case 'this':
            p++;
            if (is('(')) return { k: 'call', name: 'this', args: argList(), line: l };
            return { k: 'this', line: l };
          case 'super':
            p++;
            if (is('(')) return { k: 'call', name: 'super', args: argList(), line: l };
            need('.');
            {
              const name = ident();
              if (is('(')) return { k: 'call', sup: true, name, args: argList(), line: l };
              return { k: 'field', obj: { k: 'this', line: l }, name, line: l };
            }
          case 'new':
            return creator();
          case 'switch':
            return switchExpr();
          case 'int':
          case 'double':
          case 'char':
          case 'long':
          case 'boolean':
          case 'float':
          case 'byte':
          case 'short':
            throw bad("'.class' expected", [`\`${c.v}\` is a type. Types appear when you create a variable (\`${c.v} x = …;\`), not in the middle of a calculation or a method call.`, `\`${c.v}\` نوع بيانات. يُكتب النوع عند إنشاء المتغير (\`${c.v} x = …;\`) لا في وسط عملية حسابية أو استدعاء دالة.`]);
        }
        break;
      case 'op':
        if (c.v === '(') {
          p++;
          const e = expr();
          need(')');
          return e;
        }
    }
    if (c.t === 'eof') need('}');
    throw bad('illegal start of expression', [`Java expected a value here (a number, text, a variable…) but found \`${c.v}\`. Something is missing just before it, or it is an extra symbol.`, `توقعت جافا قيمة هنا (رقمًا أو نصًا أو متغيرًا…) لكنها وجدت \`${c.v}\`. ينقص شيء قبله مباشرة، أو أنه رمز زائد.`]);
  }
  function creator(): Expr {
    const l = line();
    need('new');
    annotations();
    fullName();
    const c = cur();
    let n: string;
    let a: TypeRef[] = [];
    let diamond = false;
    if (c.t === 'kw' && PRIMS.has(c.v)) {
      p++;
      n = c.v;
    } else {
      n = ident();
      while (eat('.')) n = ident();
      diamond = is('<') && is('>', 1);
      if (is('<')) a = typeArgs();
    }
    if (is('[')) {
      const dims: Expr[] = [];
      let extra = 0;
      while (is('[')) {
        p++;
        if (eat(']')) extra++;
        else {
          dims.push(expr());
          need(']');
        }
      }
      const init = is('{') ? arrLit() : undefined;
      if (!init && !dims.length) throw bad('array dimension missing', ['Say how many elements the array holds, e.g. `new int[5]`, or list them: `new int[] {1, 2, 3}`.', 'حدّد عدد عناصر المصفوفة، مثل `new int[5]`، أو اكتبها: `new int[] {1, 2, 3}`.']);
      return { k: 'newarr', elem: T(n, 0, a), dims, extra, line: l, ...(init ? { init } : {}) };
    }
    const type_ = T(n, 0, a);
    if (!is('(')) throw bad("'(' or '[' expected", [`Creating an object needs parentheses: \`new ${n}()\`.`, `إنشاء الكائن يحتاج إلى قوسين: \`new ${n}()\`.`], l);
    const args = argList();
    let body: ClassDecl | undefined;
    if (is('{')) {
      body = { kind: 'class', name: `${n}$${++anon}`, tparams: [], ext: type_, impls: [], mods: new Set(['anonymous']), fields: [], methods: [], ctors: [], inits: [], consts: [], comps: [], inner: [], line: l };
      classBody(body);
    }
    return { k: 'new', type: type_, args, line: l, ...(body ? { body } : {}), ...(diamond ? { diamond } : {}) };
  }

  /* ------------------------------------------------------------ compilation unit */
  const unit: Unit = { classes: [], imports: new Set(), implicit: false };
  let loose: ClassDecl | null = null;
  annotations();
  if (is('package')) {
    while (!is(';') && cur().t !== 'eof') p++;
    need(';');
  }
  while (is('import')) {
    p++;
    if (is('module')) throw unsupported(line(), 'module imports');
    eat('static');
    let n = ident();
    while (eat('.')) n += `.${eat('*') ? '*' : ident()}`;
    need(';');
    unit.imports.add(n);
  }
  while (cur().t !== 'eof') {
    if (eat(';')) continue;
    if (is('import')) throw bad("class, interface, enum, or record expected", ['All `import` lines must be at the top of the file, before any class.', 'يجب أن تكون كل أسطر `import` في أعلى الملف قبل أي صنف.']);
    const save = p;
    const m = mods();
    if (startsClass()) {
      unit.classes.push(classDecl(m));
      continue;
    }
    p = save;
    if (is('}')) throw bad('class, interface, enum, or record expected', ['There is one closing brace `}` too many, or a `{` is missing earlier.', 'يوجد قوس إغلاق `}` زائد، أو ينقص `{` في موضع سابق.']);
    if (!loose) loose = { kind: 'class', name: 'Main', tparams: [], impls: [], mods: new Set(['implicit']), fields: [], methods: [], ctors: [], inits: [], consts: [], comps: [], inner: [], line: line() };
    member(loose);
    unit.implicit = true;
  }
  if (loose) unit.classes.unshift(loose);
  return unit;
}
