/**
 * Checks the texts: nothing missing from the course outline, both languages everywhere, every link inside
 * the site leads somewhere, every exercise can be solved, every explained line exists.
 * (Whether the programs really print what the lessons claim is checked by scripts/verify-java.ts and verify_python.py.)
 */
import assert from 'node:assert/strict';
import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import { test } from 'node:test';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { ALL_LESSONS, MODULES, TRACKS, lessonById } from '../src/content/catalog.ts';
import { TASKS } from '../src/content/compare/tasks.ts';
import { DIMENSIONS } from '../src/content/compare/dimensions.ts';
import { COMPARE_INDEX } from '../src/content/compare/index.ts';
import type { Block, ConceptBody, Exercise, LessonBody } from '../src/content/dsl.ts';
import { GLOSSARY } from '../src/content/glossary.ts';
import { DRILLS, EXAMPLES } from '../src/content/playground.ts';
import { PROJECT_INDEX, type ProjectBody } from '../src/content/projects/index.ts';
import { REFS, refById } from '../src/content/references.ts';
import { pieces } from '../src/lib/bidi.ts';
import { slug } from '../src/lib/slug.ts';

const CONTENT = fileURLToPath(new URL('../src/content', import.meta.url));
const load = async <T>(path: string): Promise<T> => (await import(pathToFileURL(join(CONTENT, path)).href)).default as T;

const bodies = new Map<string, LessonBody | ConceptBody>();
for (const track of TRACKS) for (const f of readdirSync(join(CONTENT, track))) for (const [id, b] of Object.entries(await load<Record<string, LessonBody | ConceptBody>>(`${track}/${f}`))) bodies.set(id, b);
const projects = new Map<string, ProjectBody>();
for (const p of PROJECT_INDEX) projects.set(p.id, await load<ProjectBody>(`projects/${p.id}.ts`));

const isConcept = (b: LessonBody | ConceptBody): b is ConceptBody => 'analogy' in b;
const blocksOf = (b: LessonBody | ConceptBody): Block[] => (isConcept(b) ? b.example : b.blocks);
const everyBlock: [at: string, b: Block][] = [
  ...[...bodies].flatMap(([id, b]) => blocksOf(b).map((x, i): [string, Block] => [`${id} #${i}`, x])),
  ...[...projects].flatMap(([id, b]) => b.steps.flatMap((s, n) => s.blocks.map((x, i): [string, Block] => [`project ${id} step ${n + 1} #${i}`, x]))),
];
const everyExercise: [at: string, e: Exercise][] = [
  ...everyBlock.flatMap(([at, b]): [string, Exercise][] => (b.k === 'ex' ? [[at, b.ex]] : [])),
  ...[...bodies].flatMap(([id, b]) => [...(isConcept(b) ? [b.exercise] : []), ...b.check].map((e, i): [string, Exercise] => [`${id} question ${i}`, e])),
  ...(['python', 'java'] as const).flatMap((lang) => DRILLS[lang].map((d): [string, Exercise] => [`drill ${d.id}`, d.ex])),
];

/** Collects problems and fails once, with all of them. */
const none = (bad: string[]) => assert.equal(bad.length, 0, `\n  ${bad.join('\n  ')}`);

/** Every [English, Arabic] pair below a node. Lists of ids, answers and file contents are not text. */
const SKIP = new Set(['src', 'stdin', 'a', 'files', 'before', 'langs', 'lessons', 'j', 'p']);
const pairs = (node: unknown, at: string): [string, readonly [string, string]][] => {
  if (Array.isArray(node)) {
    if (node.length === 2 && typeof node[0] === 'string' && typeof node[1] === 'string') return [[at, node as [string, string]]];
    return node.flatMap((x, i) => pairs(x, `${at}[${i}]`));
  }
  if (node && typeof node === 'object') return Object.entries(node).flatMap(([k, v]) => (SKIP.has(k) ? [] : k === 'head' ? cells(v, `${at}.head`) : k === 'rows' ? (v as unknown[]).flatMap((row, i) => cells(row, `${at}.rows[${i}]`)) : pairs(v, `${at}.${k}`)));
  return [];
};
/** In tables a cell may be a plain string (code), so a row of two such cells is not a pair. */
const cells = (row: unknown, at: string): [string, readonly [string, string]][] => (row as unknown[]).flatMap((x, i): [string, readonly [string, string]][] => (Array.isArray(x) ? [[`${at}[${i}]`, x as unknown as [string, string]]] : []));

const texts = [
  ...[...bodies].flatMap(([id, b]) => pairs(b, id)),
  ...[...projects].flatMap(([id, b]) => pairs(b, `project ${id}`)),
  ...pairs(MODULES, 'catalog'),
  ...pairs(GLOSSARY, 'glossary'),
  ...pairs(PROJECT_INDEX, 'projects'),
  ...pairs(TASKS, 'tasks'),
  ...pairs(DIMENSIONS, 'dimensions'),
  ...pairs(COMPARE_INDEX, 'compare'),
  ...pairs(EXAMPLES, 'examples'),
  ...pairs(DRILLS, 'drills'),
  ...pairs(REFS, 'references'),
];

test('every lesson of the outline is written, and nothing else is', () => {
  assert.deepEqual([...bodies.keys()].sort(), ALL_LESSONS.map((l) => l.id).sort());
  assert.equal(new Set(ALL_LESSONS.map((l) => l.id)).size, ALL_LESSONS.length);
});

test('every topic of the outline has its own section', () => {
  none(ALL_LESSONS.flatMap((l) => {
    const heads = blocksOf(bodies.get(l.id)!).flatMap((b) => (b.k === 'h' ? [b.t] : []));
    return l.topics.flatMap((t) => {
      const found = heads.find((h) => h[0] === t[0]);
      return !found ? [`${l.id}: no section “${t[0]}”`] : found[1] !== t[1] ? [`${l.id}: “${t[1]}” is called “${found[1]}” in the lesson`] : [];
    });
  }));
});

test('section addresses are unique within a lesson', () => {
  none([...bodies].flatMap(([id, b]) => {
    const all = blocksOf(b).flatMap((x) => (x.k === 'h' ? [slug(x.t[0])] : []));
    return all.filter((s, i) => !s || all.indexOf(s) !== i).map((s) => `${id}: section address “${s}”`);
  }));
});

test('both languages are there and say the same amount', () => {
  const arabic = /[\u0600-\u06ff]/;
  const bare = (s: string) => s.replace(/`[^`]*`/g, '').replace(/\]\([^)]*\)/g, '').replace(/\[\[[^|\]]*\|/g, '');
  none(texts.flatMap(([at, [en, ar]]) => {
    const out: string[] = [];
    // the corner of a table may stay empty
    if ((!en.trim() || !ar.trim()) && !at.endsWith('.head[0]')) out.push(`${at}: empty text`);
    if (/[\u0600-\u06ff]{2}/.test(bare(en).replace(/[«“][^»”]*[»”]/g, ''))) out.push(`${at}: Arabic letters in the English text: ${en}`);
    // several English words but no Arabic letter: not translated
    if ((bare(en).match(/[a-z]{3,}/gi) ?? []).length > 3 && !arabic.test(ar)) out.push(`${at}: not translated: ${ar}`);
    return out;
  }));
});

test('inline markup is well formed', () => {
  none(texts.flatMap(([at, pair]) => pair.flatMap((s) => {
    const out: string[] = [];
    if ((s.match(/`/g) ?? []).length % 2) out.push(`${at}: odd number of backticks: ${s}`);
    const plain = s.replace(/`[^`]*`/g, '');
    if ((plain.match(/\*\*/g) ?? []).length % 2) out.push(`${at}: unclosed bold: ${s}`);
    if ((plain.match(/\[\[/g) ?? []).length !== (plain.match(/\]\]/g) ?? []).length) out.push(`${at}: unclosed term: ${s}`);
    return out;
  })));
});

// What lib/bidi.ts does not recognise would be shown in the wrong order: “1 2 3” as “3 2 1”, “-1” as “1-”.
test('sums, number rows and names with brackets keep their order in Arabic', () => {
  const odd = /\d \d|\b\d+-\d|[\w)] ?[+×÷*/=<>≤≥≠≈^−] ?\d|\d ?[+×÷*/=<>≤≥≠≈^−] ?[\w(]|\w\(\)|\w\[|(?:^|[\s«(])[-−+.]\w/;
  none(texts.flatMap(([at, [, ar]]) => ar.split(/`[^`]*`|\*\*|\[\[[\w-]+\||\]\]|\]\(https:[^)]*\)/).flatMap((part) => pieces(part).filter((p) => !p.ltr && odd.test(p.text)).map((p) => `${at}: ${p.text}`))));
});

test('linked terms, lessons, sources and diagrams exist', () => {
  const terms = new Set(GLOSSARY.map((g) => g.id));
  const visuals = new Set([...readFileSync(join(CONTENT, '../visuals/index.tsx'), 'utf8').matchAll(/^ {2}'?([\w-]+)'?: from\(/gm)].map((m) => m[1]));
  const bad: string[] = [];
  for (const [at, pair] of texts) for (const s of pair) for (const m of s.matchAll(/\[\[([\w-]+)\|/g)) if (!terms.has(m[1]!)) bad.push(`${at}: unknown term ${m[1]}`);
  for (const g of GLOSSARY) for (const id of g.lessons) if (!lessonById(id)) bad.push(`glossary ${g.id}: unknown lesson ${id}`);
  const cite = (at: string, ids: string[]) => ids.forEach((id) => void (refById(id) || bad.push(`${at}: unknown source ${id}`)));
  for (const [id, b] of bodies) {
    cite(id, b.src);
    if (!b.src.length) bad.push(`${id}: no source`);
    if (isConcept(b) && !visuals.has(b.visual)) bad.push(`${id}: unknown diagram ${b.visual}`);
  }
  for (const d of DIMENSIONS) cite(`dimension ${d.id}`, d.src);
  for (const [id, b] of projects) {
    cite(`project ${id}`, b.src);
    for (const list of Object.values(b.before)) for (const x of list) if (!lessonById(x)) bad.push(`project ${id}: unknown lesson ${x}`);
  }
  for (const [at, b] of everyBlock) if (b.k === 'vis' && !visuals.has(b.id)) bad.push(`${at}: unknown diagram ${b.id}`);
  none(bad);
});

test('every source is cited somewhere or belongs to the tools of this site', () => {
  const home = readFileSync(join(CONTENT, '../home/Origin.tsx'), 'utf8');
  const used = new Set([...Object.keys(REFS).filter((id) => home.includes(`'${id}'`)), ...[...bodies.values()].flatMap((b) => b.src), ...DIMENSIONS.flatMap((d) => d.src), ...[...projects.values()].flatMap((b) => b.src)]);
  none(Object.entries(REFS).filter(([id, r]) => !used.has(id) && (r as { group: string }).group !== 'tools').map(([id]) => id));
});

test('explained lines exist and are not empty', () => {
  const bad: string[] = [];
  const see = (at: string, code: string, notes: Record<number, unknown> = {}) => {
    const lines = code.split('\n');
    for (const n of Object.keys(notes).map(Number)) if (!lines[n - 1]?.trim()) bad.push(`${at}: line ${n} is ${JSON.stringify(lines[n - 1])}`);
  };
  for (const [at, b] of everyBlock) if (b.k === 'code' || b.k === 'trace') see(at, b.code, b.notes);
  for (const [id, b] of projects) for (const [lang, c] of Object.entries(b.code)) see(`project ${id} ${lang}`, c.code, c.notes);
  none(bad);
});

test('every exercise can be solved, and every answer is explained', () => {
  const bad: string[] = [];
  for (const [at, e] of everyExercise) {
    const need = (ok: unknown, what: string) => void (ok || bad.push(`${at} (${e.t}): ${what}`));
    switch (e.t) {
      case 'mcq':
        need(e.opts.length >= 2, 'needs at least two options');
        need(e.opts.some((o) => o.ok), 'has no right answer');
        need(e.opts.some((o) => !o.ok), 'has no wrong answer');
        need(new Set(e.opts.map((o) => JSON.stringify(o.t))).size === e.opts.length, 'has the same option twice');
        need(e.opts.every((o) => o.why[0] && o.why[1]), 'has an option without an explanation');
        break;
      case 'predict':
        need(e.answer, 'has no answer');
        need(e.why[0] && e.why[1], 'has no explanation');
        break;
      case 'fill': {
        const marks = [...e.code.matchAll(/⟦(\d+)⟧/g)].map((m) => Number(m[1]));
        need(marks.length === e.gaps.length && new Set(marks).size === marks.length && marks.every((m) => e.gaps[m]), `gaps ${marks} do not fit ${e.gaps.length} answers`);
        need(e.gaps.every((g) => g.a.every(Boolean) && g.why[0] && g.why[1]), 'has a gap without an explanation');
        break;
      }
      case 'bug': {
        const line = e.code.split('\n')[e.line - 1];
        need(line?.trim(), `line ${e.line} is empty`);
        need(line !== e.fix, 'the repair changes nothing');
        break;
      }
      case 'order':
        need(e.items.length >= 3, 'needs at least three lines');
        need((e.also ?? []).every((o) => o.length === e.items.length && new Set(o).size === o.length && o.every((k) => e.items[k] !== undefined) && o.some((k, i) => k !== i)), 'has another order that is not a different order of its lines');
        break;
      case 'sort':
        need(e.items.every((x) => e.bins[x.bin]), 'puts something into a group that does not exist');
        need(e.bins.every((_, i) => e.items.some((x) => x.bin === i)), 'has an empty group');
        break;
      case 'write':
        need(e.start !== e.solution, 'starts out solved');
        need(e.hint[0] && e.why[0], 'has no hint or no explanation');
        break;
    }
  }
  none(bad);
});

test('every lesson has something to do and a check at the end', () => {
  const active = new Set(['ex', 'trace', 'vis', 'reveal', 'cmp']);
  none([...bodies].flatMap(([id, b]) => [...(isConcept(b) || b.blocks.some((x) => active.has(x.k)) ? [] : [`${id}: nothing interactive`]), ...(b.check.length >= 2 ? [] : [`${id}: only ${b.check.length} questions in the check`])]));
});

test('the check questions are of more than one kind across a module', () => {
  none(TRACKS.flatMap((t) => MODULES[t]).flatMap((m) => {
    const kinds = new Set(m.lessons.flatMap((l) => { const b = bodies.get(l.id)!; return [...(isConcept(b) ? [b.exercise] : []), ...b.check, ...blocksOf(b).flatMap((x) => (x.k === 'ex' ? [x.ex] : []))].map((e) => e.t); }));
    return kinds.size >= 3 ? [] : [`${m.id}: only ${[...kinds].join(', ')}`];
  }));
});

test('Python recordings exist for every stepped program', () => {
  none(everyBlock.flatMap(([at, b]) => (b.k === 'trace' && b.lang === 'python' && !existsSync(join(CONTENT, 'traces', `${b.id}.json`)) ? [`${at}: ${b.id}`] : [])));
});

test('side by side programs: every line that does something is explained', () => {
  const bad: string[] = [];
  const doing = (l: string) => l.trim() && !/^[\s})\];]*$/.test(l);
  for (const t of TASKS) {
    for (const [lang, key] of [['java', 'j'], ['python', 'p']] as const) {
      const lines = t[lang].split('\n');
      const seen = new Set(t.pairs.flatMap((x) => x[key]));
      for (const n of seen) if (!lines[n - 1]?.trim()) bad.push(`${t.id} ${lang}: line ${n} does not exist or is empty`);
      lines.forEach((l, i) => void (doing(l) && !seen.has(i + 1) && bad.push(`${t.id} ${lang}: line ${i + 1} “${l.trim()}” is not explained`)));
    }
  }
  none(bad);
});

test('the comparison has the 26 rows of the outline, in the same order as its index', () => {
  assert.equal(COMPARE_INDEX.length, 26);
  assert.deepEqual(DIMENSIONS.map((d) => d.id), COMPARE_INDEX.map((d) => d.id));
});

test('every project is complete', () => {
  none(PROJECT_INDEX.flatMap((p) => {
    const b = projects.get(p.id)!;
    const out: string[] = [];
    if (JSON.stringify(Object.keys(b.code).sort()) !== JSON.stringify([...p.langs].sort())) out.push(`${p.id}: code for ${Object.keys(b.code)}, announced ${p.langs}`);
    for (const lang of p.langs) {
      if (b.steps.filter((s) => !s.only || s.only === lang).length < 3) out.push(`${p.id} ${lang}: fewer than three steps`);
      if (!b.before[lang]?.length) out.push(`${p.id} ${lang}: does not say what to read first`);
      if (Object.keys(b.code[lang]?.notes ?? {}).length < 5) out.push(`${p.id} ${lang}: fewer than five explained lines`);
    }
    if (b.needs.length < 3 || b.mistakes.length < 2 || b.more.length < 3) out.push(`${p.id}: requirements, mistakes or challenges are too few`);
    return out;
  }));
});
