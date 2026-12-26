/**
 * Collects the commands each lesson talks about (`append()`, `Math.pow`, `elif`…), so that the search finds
 * the lesson when somebody types only the command. tests/search.test.ts fails if the file is out of date.
 *
 *   node scripts/words.ts        writes src/content/words.json
 */
import { readdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import type { Block, ConceptBody, LessonBody } from '../src/content/dsl.ts';

const CONTENT = fileURLToPath(new URL('../src/content', import.meta.url));

const KEYWORDS = new Set(
  ('if elif else for while do break continue in not and or is def return class import from as with try except finally raise assert lambda yield pass None True False global nonlocal del ' +
    'public private protected static final void new this super extends implements interface abstract enum record package switch case default throw throws catch instanceof null true false int long double float boolean char byte short String var ' +
    'str bool list dict set tuple range').split(' '),
);

/** Commands inside `backticks`: anything called with brackets or after a dot, and the words of the languages. */
function commands(text: string): string[] {
  return [...text.matchAll(/`([^`]+)`/g)].flatMap(([, code]) => [
    ...[...code!.matchAll(/([A-Za-z_]\w*)\(/g)].map((m) => m[1]!),
    ...[...code!.matchAll(/\.([a-z_]\w*)/g)].map((m) => m[1]!),
    ...[...code!.matchAll(/@?[A-Za-z_]\w*/g)].map((m) => m[0]).filter((x) => KEYWORDS.has(x) || x.startsWith('@')),
  ]);
}

/** Commands in the program lines that a lesson explains, without the ones the program defines itself. */
function explained(blocks: Block[]): string[] {
  return blocks.flatMap((b) => {
    if ((b.k !== 'code' && b.k !== 'trace') || !b.notes) return [];
    const own = new Set([...b.code.matchAll(/\b(?:def|class|record|enum|interface) (\w+)|\b(?:void|int|double|boolean|String|T) (\w+)\(/g)].map((m) => m[1] ?? m[2]));
    const lines = b.code.split('\n');
    return Object.keys(b.notes).flatMap((n) => [...lines[Number(n) - 1]!.replace(/"[^"]*"/g, '').matchAll(/([A-Za-z_]\w*)\(/g)].map((m) => m[1]!).filter((x) => !own.has(x)));
  });
}

/** Ends of file names and addresses, which are not commands. */
const NOT = new Set('jpg png txt csv json java py net org util com out in'.split(' '));

/** Every English text below a node. */
const english = (node: unknown): string[] =>
  Array.isArray(node)
    ? node.length === 2 && node.every((x) => typeof x === 'string')
      ? [node[0] as string]
      : node.flatMap(english)
    : node && typeof node === 'object'
      ? Object.entries(node).flatMap(([k, v]) => (k === 'src' || k === 'stdin' || k === 'files' ? [] : english(v)))
      : [];

export async function words(): Promise<Record<string, string>> {
  const out: Record<string, string> = {};
  for (const track of ['fundamentals', 'python', 'java']) {
    for (const f of readdirSync(join(CONTENT, track)).sort()) {
      const bodies = (await import(pathToFileURL(join(CONTENT, track, f)).href)).default as Record<string, LessonBody | ConceptBody>;
      for (const [id, b] of Object.entries(bodies)) {
        const { check: _check, ...taught } = b;
        const found = [...new Set([...english(taught).flatMap(commands), ...explained('blocks' in b ? b.blocks : b.example)].map((x) => x.replace(/^@|^_+|_+$/g, '').toLowerCase()))].filter((x) => x.length > 1 && !NOT.has(x)).sort();
        if (found.length) out[id] = found.join(' ');
      }
    }
  }
  return out;
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const all = await words();
  writeFileSync(join(CONTENT, 'words.json'), `${JSON.stringify(all, null, 1)}\n`);
  console.log(`${Object.keys(all).length} lessons, ${Object.values(all).join(' ').split(' ').length} commands`);
}
