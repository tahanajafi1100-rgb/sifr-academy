import type { Loc } from '../content/dsl.ts';

const squeeze = (s: string) => s.replace(/\s/g, '');

/** Says in words where a program's output parts from the expected one. The two are known to differ. */
export function difference(got: string, want: string): Loc {
  const a = got.split('\n');
  const b = want.split('\n');
  if (a.length !== b.length && squeeze(got) === squeeze(want)) return ['The characters are right, but the lines break in other places.', 'المحارف صحيحة، لكن الأسطر مقسّمة في مواضع أخرى.'];
  const at = b.findIndex((row, i) => row !== a[i]);
  if (at < 0) return [`Everything up to line ${b.length} is right. What is printed after it does not belong there.`, `كل شيء صحيح حتى السطر ${b.length}، أما ما يُطبع بعده فزائد.`];
  const x = a[at];
  const y = b[at]!;
  if (x === undefined) return [`Everything up to line ${a.length} is right. What should come after it is missing.`, `كل شيء صحيح حتى السطر ${a.length}، وما ينبغي أن يأتي بعده ناقص.`];
  const n = at + 1;
  if (x.toLowerCase() === y.toLowerCase()) return [`Line ${n} differs only in capital and small letters. To a computer, \`A\` and \`a\` are two different characters.`, `يختلف السطر ${n} في الأحرف الكبيرة والصغيرة فقط. و\`A\` و\`a\` عند الحاسوب محرفان مختلفان.`];
  if (squeeze(x) === squeeze(y)) return [`Line ${n} differs only in its spaces.`, `يختلف السطر ${n} في المسافات فقط.`];
  if (a.length === 1 && b.length === 1) return ['It prints one line, as it should, but not yet the expected one.', 'يُطبع سطر واحد كما ينبغي، لكنه ليس السطر المطلوب بعد.'];
  return [`Line ${n} is the first one that differs.`, `السطر ${n} هو أول سطر مختلف.`];
}
