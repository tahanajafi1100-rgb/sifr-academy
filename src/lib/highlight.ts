/** A small syntax highlighter for the static code on lesson pages. The editable playground uses CodeMirror. */
import type { CodeLang } from '../content/dsl.ts';

export type TokenKind = 'kw' | 'str' | 'num' | 'com' | 'fn' | 'type' | 'op' | 'ann' | 'gap' | '';
export interface Token {
  k: TokenKind;
  s: string;
}

const words = (s: string) => new Set(s.split(' '));
const PY_KW = words('False None True and as assert async await break class continue def del elif else except finally for from global if import in is lambda nonlocal not or pass raise return try while with yield match case self');
const PY_FN = words('print input len range int float str bool list dict set tuple type isinstance sum min max sorted reversed enumerate zip map filter abs round open super property repr id iter next any all staticmethod classmethod hash help dir ord chr bin hex');
const JAVA_KW = words('abstract assert boolean break byte case catch char class continue default do double else enum extends final finally float for if implements import instanceof int interface long native new null package private protected public record return sealed permits short static super switch synchronized this throw throws transient true false try var void volatile while yield non-sealed');

const PY = /(?<com>#[^\n]*)|(?<str>[fFrRbBuU]{0,2}(?:"""[\s\S]*?(?:"""|$)|'''[\s\S]*?(?:'''|$)|"(?:\\.|[^"\\\n])*"?|'(?:\\.|[^'\\\n])*'?))|(?<ann>@[\w.]+)|(?<num>\b\d[\d_]*(?:\.\d+)?(?:[eE][+-]?\d+)?\b)|(?<id>[\p{L}_][\p{L}\p{N}_]*)|(?<gap>⟦\d+⟧)|(?<op>[-+*/%=<>!&|^~:]+)|(?<ws>\s+|.)/gu;
const JAVA = /(?<com>\/\/[^\n]*|\/\*[\s\S]*?(?:\*\/|$))|(?<str>"""[\s\S]*?(?:"""|$)|"(?:\\.|[^"\\\n])*"?|'(?:\\.|[^'\\\n])*'?)|(?<ann>@\w+)|(?<num>\b0[xXbB][\da-fA-F_]+[lL]?\b|\b\d[\d_]*(?:\.\d+)?(?:[eE][+-]?\d+)?[fFdDlL]?\b)|(?<id>[\p{L}_$][\p{L}\p{N}_$]*)|(?<gap>⟦\d+⟧)|(?<op>[-+*/%=<>!&|^~?:]+)|(?<ws>\s+|.)/gu;

const cache = new Map<string, Token[][]>();

export function tokenize(code: string, lang: CodeLang): Token[][] {
  const key = `${lang}\u0000${code}`;
  const hit = cache.get(key);
  if (hit) return hit;
  const flat: Token[] = [];
  if (lang === 'python' || lang === 'java') {
    const isPy = lang === 'python';
    for (const m of code.matchAll(isPy ? PY : JAVA)) {
      const g = m.groups!;
      const s = m[0];
      let k: TokenKind = '';
      if (g.com !== undefined) k = 'com';
      else if (g.str !== undefined) k = 'str';
      else if (g.ann !== undefined) k = 'ann';
      else if (g.num !== undefined) k = 'num';
      else if (g.gap !== undefined) k = 'gap';
      else if (g.op !== undefined) k = 'op';
      else if (g.id !== undefined) {
        const next = code.slice(m.index + s.length).match(/^\s*(.)/)?.[1];
        if (isPy ? PY_KW.has(s) : JAVA_KW.has(s)) k = 'kw';
        else if (isPy && PY_FN.has(s) && next === '(') k = 'fn';
        else if (next === '(' && !/^[A-Z]/.test(s)) k = 'fn';
        else if (/^[A-Z]/.test(s) && !/^[A-Z][A-Z\d_]+$/.test(s)) k = 'type';
      }
      flat.push({ k, s });
    }
  } else if (lang === 'shell') {
    for (const line of code.split(/(\n)/)) flat.push(/^\s*#/.test(line) ? { k: 'com', s: line } : { k: '', s: line });
  } else flat.push({ k: '', s: code });

  const lines: Token[][] = [[]];
  for (const t of flat) {
    const parts = t.s.split('\n');
    parts.forEach((part, i) => {
      if (i > 0) lines.push([]);
      if (part) lines[lines.length - 1]!.push({ k: t.k, s: part });
    });
  }
  if (cache.size > 400) cache.clear();
  cache.set(key, lines);
  return lines;
}
