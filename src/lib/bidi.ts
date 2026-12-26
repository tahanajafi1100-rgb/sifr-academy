/**
 * Sums and names such as print() inside Arabic sentences.
 *
 * Digits, signs and brackets have no direction of their own, so the browser gives them the direction of the sentence.
 * An Arabic sentence would show "25 / 2" as "2 / 25" and "print()" as "()print". Programs read from left to right in
 * both languages, and the text about them has to match. `pieces` finds the parts that must keep their order.
 */
const DIGITS = String.raw`\u200e?[−+-]?\d+(?:[.,]\d+)*`;
const NUMBER = String.raw`${DIGITS}(?:[%!²³]| ?°[CF]|[a-z]\b)?`;
const NAME = String.raw`[A-Za-z_]\w*(?:\.\w+)*`;
/** Brackets that belong to a name: print(), range(5), a[0]. */
const CALL = String.raw`${NAME}(?:\([^()\u0600-\u06ff]*\)|\[[^[\]\u0600-\u06ff]*\])`;
const GROUP = String.raw`\([^()\u0600-\u06ff]*\d[^()\u0600-\u06ff]*\)`;
const PART = `(?:${GROUP}|${CALL}|${NUMBER}|${NAME})`;
/** A hyphen is a minus only between blanks: 2026-12-25 and UTF-8 are not subtractions. */
const SIGN = String.raw`(?: ?(?:[<>!=]=|//|[+×÷*/=<>≤≥≠≈^−]) ?| - )`;
const FORMULA = `${PART}(?:${SIGN}${PART})+`;
const WITH_UNIT = String.raw`${DIGITS} ?(?:[KMGT]B|[MG]Hz|°[CF])(?!\w)`;
/** 4! but not an exclamation mark at the end of a sentence. */
const FACTORIAL = String.raw`\d+!(?=[ .,،)])`;
const LTR = new RegExp(String.raw`(?<![\w.,])(?:${FORMULA}|${CALL}|C(?:\+\+|#)|${WITH_UNIT}|${FACTORIAL})`, 'g');

export type Piece = { at: number; text: string; ltr: boolean };

export function pieces(s: string): Piece[] {
  const out: Piece[] = [];
  let last = 0;
  for (const m of s.matchAll(LTR)) {
    const words = !/[\d()[\]#]|\+\+/.test(m[0]); // "JDK / JRE": letters have a direction and keep the signs in place
    const afterWord = /^[^A-Za-z(]/.test(m[0]) && /[A-Za-z] $/.test(s.slice(0, m.index)); // so do letters just before: "Java 8 / 11"
    if (words || afterWord) continue;
    if (m.index > last) out.push({ at: last, text: s.slice(last, m.index), ltr: false });
    out.push({ at: m.index, text: m[0], ltr: true });
    last = m.index + m[0].length;
  }
  if (last < s.length) out.push({ at: last, text: s.slice(last), ltr: false });
  return out;
}
