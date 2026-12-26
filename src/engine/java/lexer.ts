import type { Loc } from '../../content/dsl.ts';

/** compile: javac would reject this too. unsupported: valid Java that this teaching interpreter does not cover. */
export class JavaError extends Error {
  kind: 'compile' | 'unsupported';
  line: number;
  help: Loc;
  constructor(kind: 'compile' | 'unsupported', line: number, msg: string, help: Loc) {
    super(msg);
    this.kind = kind;
    this.line = line;
    this.help = help;
  }
}
export const unsupported = (line: number, what: string): JavaError =>
  new JavaError('unsupported', line, `The tracer does not support ${what}`, [
    `This may be perfectly good Java. The tracer on this page only covers a beginner subset, and ${what} is outside it. Run this program with a real JDK.`,
    `قد تكون هذه شيفرة جافا سليمة تمامًا، لكن المُتتبِّع في هذه الصفحة يغطي جزءًا أساسيًا فقط من اللغة، وهذا الجزء خارجه: ${what}. شغّل البرنامج باستخدام JDK حقيقي.`,
  ]);

export type TokT = 'id' | 'kw' | 'int' | 'long' | 'float' | 'double' | 'char' | 'str' | 'op' | 'eof';
export interface Tok {
  t: TokT;
  v: string;
  line: number;
  col: number;
  end: number;
}

const KW = new Set('abstract assert boolean break byte case catch char class const continue default do double else enum extends final finally float for goto if implements import instanceof int interface long native new package private protected public return short static strictfp super switch synchronized this throw throws transient true false null try void volatile while'.split(' '));
const OPS = ['>>>=', '<<=', '>>=', '...', '->', '::', '++', '--', '&&', '||', '==', '!=', '<=', '>=', '+=', '-=', '*=', '/=', '%=', '&=', '|=', '^=', '<<', '(', ')', '{', '}', '[', ']', ';', ',', '.', '@', '=', '>', '<', '!', '~', '?', ':', '+', '-', '*', '/', '&', '|', '^', '%'];

function unescape(s: string, line: number): string {
  return s.replace(/\\(u+[\da-fA-F]{4}|[0-3]?[0-7]{1,2}|\n|.)/g, (_, e: string) => {
    if (/^u+/.test(e)) return String.fromCharCode(parseInt(e.replace(/^u+/, ''), 16));
    if (/^[0-7]/.test(e)) return String.fromCharCode(parseInt(e, 8));
    const m: Record<string, string> = { n: '\n', t: '\t', r: '\r', b: '\b', f: '\f', s: ' ', '"': '"', "'": "'", '\\': '\\', '\n': '' };
    if (m[e] === undefined) throw new JavaError('compile', line, 'illegal escape character', ['In a string, a backslash starts a special code such as `\\n` (new line). To print a backslash itself, write two: `\\\\`.', 'داخل النص، تبدأ الشرطة المائلة العكسية رمزًا خاصًا مثل `\\n` (سطر جديد). لطباعة الشرطة نفسها اكتبها مرتين: `\\\\`.']);
    return m[e];
  });
}

function textBlock(raw: string): string {
  const body = raw.replace(/^[ \t\f]*\n/, '');
  const lines = body.split('\n');
  const last = lines[lines.length - 1]!;
  const relevant = lines.filter((l, i) => l.trim() !== '' || i === lines.length - 1);
  const indent = Math.min(...relevant.map((l) => /^\s*/.exec(l)![0].length));
  const cut = lines.map((l) => l.slice(indent).replace(/[ \t]+$/, ''));
  if (last.trim() === '') cut[cut.length - 1] = '';
  return cut.join('\n');
}

export function lex(src: string): Tok[] {
  const out: Tok[] = [];
  let i = 0;
  let line = 1;
  let bol = 0;
  const push = (t: TokT, v: string, start: number, l = line) => out.push({ t, v, line: l, col: start - bol, end: i });
  while (i < src.length) {
    const c = src[i]!;
    if (c === '\n') {
      line++;
      i++;
      bol = i;
      continue;
    }
    if (/\s/.test(c)) {
      i++;
      continue;
    }
    if (src.startsWith('//', i)) {
      while (i < src.length && src[i] !== '\n') i++;
      continue;
    }
    if (src.startsWith('/*', i)) {
      const e = src.indexOf('*/', i + 2);
      if (e < 0) throw new JavaError('compile', line, 'unclosed comment', ['A comment that starts with `/*` must end with `*/`.', 'التعليق الذي يبدأ بـ `/*` يجب أن ينتهي بـ `*/`.']);
      for (const ch of src.slice(i, e)) if (ch === '\n') line++;
      i = e + 2;
      bol = src.lastIndexOf('\n', i - 1) + 1;
      continue;
    }
    const start = i;
    if (src.startsWith('"""', i)) {
      const e = src.indexOf('"""', i + 3);
      if (e < 0) throw new JavaError('compile', line, 'unclosed text block', ['A text block that starts with `"""` must end with `"""`.', 'كتلة النص التي تبدأ بـ `"""` يجب أن تنتهي بـ `"""`.']);
      const raw = src.slice(i + 3, e);
      const l0 = line;
      for (const ch of raw) if (ch === '\n') line++;
      i = e + 3;
      push('str', unescape(textBlock(raw), l0), start, l0);
      bol = src.lastIndexOf('\n', i - 1) + 1;
      continue;
    }
    if (c === '"') {
      i++;
      while (i < src.length && src[i] !== '"' && src[i] !== '\n') i += src[i] === '\\' ? 2 : 1;
      if (src[i] !== '"') throw new JavaError('compile', line, 'unclosed string literal', ['This text starts with `"` but the closing `"` is missing on the same line.', 'يبدأ هذا النص بعلامة `"` لكن علامة الإغلاق `"` غير موجودة في السطر نفسه.']);
      i++;
      push('str', unescape(src.slice(start + 1, i - 1), line), start);
      continue;
    }
    if (c === "'") {
      i++;
      while (i < src.length && src[i] !== "'" && src[i] !== '\n') i += src[i] === '\\' ? 2 : 1;
      const body = src.slice(start + 1, i);
      i++;
      if (src[i - 1] !== "'" || !body || unescape(body, line).length !== 1) throw new JavaError('compile', line, body && src[i - 1] === "'" ? 'unclosed character literal' : 'empty character literal', ['Single quotes hold exactly **one** character, like `\'A\'`. For text use double quotes: `"Hello"`.', 'علامتا الاقتباس المفردتان تحملان حرفًا **واحدًا** فقط مثل `\'A\'`. للنصوص استخدم المزدوجة: `"Hello"`.']);
      push('char', unescape(body, line), start);
      continue;
    }
    const num = /^(0[xX][\da-fA-F_]+|0[bB][01_]+|(?:\d[\d_]*)?\.?\d[\d_]*(?:\.(?!\w))?(?:[eE][+-]?\d+)?|\d[\d_]*\.)([lLfFdD]?)/.exec(src.slice(i, i + 80));
    if (/\d/.test(c) || (c === '.' && /\d/.test(src[i + 1] ?? ''))) {
      const m = num!;
      i += m[0].length;
      const body = m[1]!.replace(/_/g, '');
      const suf = m[2]!.toLowerCase();
      if (/[\p{L}_$]/u.test(src[i] ?? '')) throw new JavaError('compile', line, 'not a statement', ['A name cannot start with a digit. Put a letter first, for example `player1`.', 'لا يمكن أن يبدأ الاسم برقم. ابدأ بحرف، مثل `player1`.']);
      const isHex = /^0[xXbB]/.test(body);
      const real = !isHex && (/[.eE]/.test(body) || suf === 'f' || suf === 'd');
      push(real ? (suf === 'f' ? 'float' : 'double') : suf === 'l' ? 'long' : 'int', body, start);
      continue;
    }
    if (/[\p{L}_$]/u.test(c)) {
      while (i < src.length && /[\p{L}\p{N}_$]/u.test(src[i]!)) i++;
      const w = src.slice(start, i);
      push(KW.has(w) ? 'kw' : 'id', w, start);
      continue;
    }
    // '>' is always a single token so that List<List<String>> closes correctly; the parser joins shifts.
    const op = c === '>' ? (src[i + 1] === '=' ? '>=' : '>') : OPS.find((o) => src.startsWith(o, i));
    if (!op) {
      const fancy = /[“”„‟«»]/.test(c);
      throw new JavaError('compile', line, `illegal character: '${c}'`, fancy
        ? ['These are curly quotes, often from copying out of a document. Java needs the straight quote `"`.', 'هذه علامات اقتباس مائلة، وغالبًا ما تأتي من النسخ من مستند. تحتاج جافا إلى العلامة المستقيمة `"`.']
        : [`Java does not know what to do with the character \`${c}\` here.`, `لا تعرف جافا ماذا تفعل بالرمز \`${c}\` هنا.`]);
    }
    i += op.length;
    push('op', op, start);
  }
  out.push({ t: 'eof', v: '', line, col: 0, end: i });
  return out;
}
