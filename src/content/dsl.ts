/**
 * The content language of the academy.
 *
 * Every human-readable string is a `Loc`: a [English, Arabic] pair. TypeScript refuses a pair with one
 * side missing, so the two versions of the site cannot drift apart. Plain strings are only accepted
 * where the text is code or a symbol and must not be translated.
 *
 * Inline markup inside a Loc: `code`, **strong**, [[glossary-id|label]].
 */

export type Loc = readonly [en: string, ar: string];
export type TextLike = Loc | string;
export type Track = 'fundamentals' | 'python' | 'java';
export type ProgLang = 'python' | 'java';
export type CodeLang = ProgLang | 'text' | 'shell';

export interface Src {
  lang: CodeLang;
  code: string;
}

/* ------------------------------------------------------------------ exercises */

export interface Option {
  t: TextLike;
  why: Loc;
  ok?: boolean;
}

/** Multiple choice. Every option carries its own explanation. */
export interface Mcq {
  t: 'mcq';
  q: Loc;
  code?: Src;
  opts: Option[];
}
/** The learner types what they think will be printed. */
export interface Predict {
  t: 'predict';
  lang: ProgLang;
  code: string;
  answer: string;
  why: Loc;
  stdin?: string[];
}
/** Code with ⟦0⟧, ⟦1⟧ … gaps. `a` lists the accepted answers, the first is shown as the solution. */
export interface Fill {
  t: 'fill';
  lang: ProgLang;
  q: Loc;
  code: string;
  gaps: { a: string[]; why: Loc }[];
  out: string;
  stdin?: string[];
}
/** Find the error: click the broken line. */
export interface BugHunt {
  t: 'bug';
  lang: ProgLang;
  q: Loc;
  code: string;
  line: number;
  fix: string;
  why: Loc;
  out: string;
  stdin?: string[];
}
/** Drag lines or steps into the right order. */
export interface Order {
  t: 'order';
  q: Loc;
  lang?: ProgLang;
  /** in the right order */
  items: TextLike[];
  why: Loc;
  out?: string;
  /** other orders that are right as well, as positions in `items` */
  also?: number[][];
}
/** Drag each item into the group it belongs to. */
export interface Sort {
  t: 'sort';
  q: Loc;
  bins: Loc[];
  items: { t: TextLike; bin: number; why: Loc }[];
}
/** Write code that produces the expected output. Checked by running it. */
export interface Write {
  t: 'write';
  lang: ProgLang;
  q: Loc;
  start: string;
  solution: string;
  out: string;
  stdin?: string[];
  hint: Loc;
  why: Loc;
}

export type Exercise = Mcq | Predict | Fill | BugHunt | Order | Sort | Write;

/* ------------------------------------------------------------------ blocks */

export type Tone = 'tip' | 'warn' | 'advanced' | 'analogy' | 'fact';

export type Block =
  | { k: 'h'; t: Loc; opt?: boolean }
  | { k: 'p'; t: Loc }
  | { k: 'list'; items: Loc[]; ordered?: boolean }
  | {
      k: 'code';
      lang: CodeLang;
      code: string;
      /** Verified output. `scripts/` runs the code with the real toolchain and compares. */
      out?: string;
      /** The program is meant to fail; `out` is what it prints before the error, `err` the error type. */
      err?: string;
      notes?: Record<number, Loc>;
      file?: string;
      /** Extra files that exist next to the program when it runs. */
      files?: Record<string, string>;
      stdin?: string[];
      /** Why this block cannot be run on this page (needs a network, a server, a GUI, a big library…). */
      norun?: Loc;
    }
  | { k: 'trace'; id: string; lang: ProgLang; code: string; notes?: Record<number, Loc>; stdin?: string[] }
  | { k: 'note'; tone: Tone; t: Loc }
  | { k: 'table'; head: TextLike[]; rows: TextLike[][] }
  | { k: 'vis'; id: string }
  | { k: 'reveal'; q: Loc; a: Loc }
  | { k: 'cmp'; java: string; python: string; note: Loc; out?: string }
  | { k: 'ex'; ex: Exercise };

export interface LessonBody {
  goal: Loc;
  blocks: Block[];
  check: Exercise[];
  src: string[];
}

export interface ConceptBody {
  def: Loc;
  analogy: Loc;
  limit: Loc;
  tech: Loc[];
  visual: string;
  look: Loc;
  example: Block[];
  exercise: Exercise;
  check: Exercise[];
  src: string[];
}

export type LessonFile = Record<string, LessonBody>;
export type ConceptFile = Record<string, ConceptBody>;

/* ------------------------------------------------------------------ helpers */

type CodeOpts = Omit<Extract<Block, { k: 'code' }>, 'k' | 'lang' | 'code'>;
type TraceOpts = Omit<Extract<Block, { k: 'trace' }>, 'k' | 'id' | 'lang' | 'code'>;

const clean = (s: string) => s.replace(/^\n/, '').replace(/\s+$/, '');

export const h = (en: string, ar: string, opt?: 'optional'): Block => (opt ? { k: 'h', t: [en, ar], opt: true } : { k: 'h', t: [en, ar] });
export const p = (en: string, ar: string): Block => ({ k: 'p', t: [en, ar] });
export const ul = (...items: Loc[]): Block => ({ k: 'list', items });
export const ol = (...items: Loc[]): Block => ({ k: 'list', items, ordered: true });
export const py = (code: string, out?: string, o: CodeOpts = {}): Block => ({ k: 'code', lang: 'python', code: clean(code), ...(out === undefined ? {} : { out: clean(out) }), ...o });
export const java = (code: string, out?: string, o: CodeOpts = {}): Block => ({ k: 'code', lang: 'java', code: clean(code), ...(out === undefined ? {} : { out: clean(out) }), ...o });
export const shell = (code: string): Block => ({ k: 'code', lang: 'shell', code: clean(code) });
export const text = (code: string, file?: string): Block => ({ k: 'code', lang: 'text', code: clean(code), ...(file ? { file } : {}) });
export const trace = (id: string, lang: ProgLang, code: string, o: TraceOpts = {}): Block => ({ k: 'trace', id, lang, code: clean(code), ...o });
export const tip = (en: string, ar: string): Block => ({ k: 'note', tone: 'tip', t: [en, ar] });
export const warn = (en: string, ar: string): Block => ({ k: 'note', tone: 'warn', t: [en, ar] });
export const adv = (en: string, ar: string): Block => ({ k: 'note', tone: 'advanced', t: [en, ar] });
export const like = (en: string, ar: string): Block => ({ k: 'note', tone: 'analogy', t: [en, ar] });
export const fact = (en: string, ar: string): Block => ({ k: 'note', tone: 'fact', t: [en, ar] });
export const table = (head: TextLike[], ...rows: TextLike[][]): Block => ({ k: 'table', head, rows });
export const vis = (id: string): Block => ({ k: 'vis', id });
export const reveal = (q: Loc, a: Loc): Block => ({ k: 'reveal', q, a });
export const cmp = (javaCode: string, python: string, note: Loc, out?: string): Block => ({ k: 'cmp', java: clean(javaCode), python: clean(python), note, ...(out === undefined ? {} : { out: clean(out) }) });
export const ex = (e: Exercise): Block => ({ k: 'ex', ex: e });

export const yes = (t: TextLike, why: Loc): Option => ({ t, why, ok: true });
export const no = (t: TextLike, why: Loc): Option => ({ t, why });

export const mcq = (q: Loc, opts: Option[], lang?: CodeLang, code?: string): Mcq => ({ t: 'mcq', q, opts, ...(code && lang ? { code: { lang, code: clean(code) } } : {}) });
export const predict = (lang: ProgLang, code: string, answer: string, why: Loc, stdin?: string[]): Predict => ({ t: 'predict', lang, code: clean(code), answer: clean(answer), why, ...(stdin ? { stdin } : {}) });
export const fill = (lang: ProgLang, q: Loc, code: string, gaps: [accepted: string | string[], why: Loc][], out: string, stdin?: string[]): Fill => ({
  t: 'fill',
  lang,
  q,
  code: clean(code),
  gaps: gaps.map(([a, why]) => ({ a: Array.isArray(a) ? a : [a], why })),
  out: clean(out),
  ...(stdin ? { stdin } : {}),
});
export const bug = (lang: ProgLang, q: Loc, code: string, line: number, fix: string, out: string, why: Loc, stdin?: string[]): BugHunt => ({ t: 'bug', lang, q, code: clean(code), line, fix, why, out: clean(out), ...(stdin ? { stdin } : {}) });
export const order = (q: Loc, items: TextLike[], why: Loc, lang?: ProgLang, out?: string, also?: number[][]): Order => ({ t: 'order', q, items, why, ...(lang ? { lang } : {}), ...(out === undefined ? {} : { out: clean(out) }), ...(also ? { also } : {}) });
export const sort = (q: Loc, bins: Loc[], items: [t: TextLike, bin: number, why: Loc][]): Sort => ({ t: 'sort', q, bins, items: items.map(([t, bin, why]) => ({ t, bin, why })) });
export const write = (lang: ProgLang, q: Loc, start: string, solution: string, out: string, hint: Loc, why: Loc, stdin?: string[]): Write => ({ t: 'write', lang, q, start: clean(start), solution: clean(solution), out: clean(out), hint, why, ...(stdin ? { stdin } : {}) });

/** The program a Fill exercise becomes once every gap holds its first accepted answer. */
export const fillSolution = (e: Fill): string => e.code.replace(/⟦(\d+)⟧/g, (_, i: string) => e.gaps[Number(i)]!.a[0]!);
/** The program a BugHunt becomes once the broken line is replaced. */
export const bugFixed = (e: BugHunt): string => e.code.split('\n').map((l, i) => (i + 1 === e.line ? e.fix : l)).join('\n');
