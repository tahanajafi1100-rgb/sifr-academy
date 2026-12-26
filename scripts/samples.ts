/**
 * Collects every program that appears anywhere on the site, with what the site claims it prints.
 * verify-java.ts and verify_python.py then run all of them for real.
 *
 *   node scripts/samples.ts        writes .samples/python.json for the Python scripts
 */
import { existsSync, mkdirSync, readdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { type Block, type ConceptBody, type Exercise, type LessonBody, type ProgLang, bugFixed } from '../src/content/dsl.ts';

export const ROOT = fileURLToPath(new URL('..', import.meta.url));
const CONTENT = join(ROOT, 'src', 'content');

export interface Sample {
  at: string;
  lang: ProgLang;
  code: string;
  stdin?: string[];
  files?: Record<string, string>;
  /** what the site says it prints */
  out?: string;
  /** the site says it fails with this error */
  err?: string;
  /** must NOT print this: the unfixed version of an exercise */
  not?: string;
  /** id under which a Python recording is stored */
  trace?: string;
  /** the site says this cannot run on the page; it is still checked with the real tools where possible */
  norun?: boolean;
  /** nothing is claimed, so print the result for a person to read */
  show?: string;
  /** multiple choice about this program: answers marked right and wrong. The real output must not be a wrong one. */
  right?: string[];
  wrong?: string[];
}

/** Loose Java lines from an ordering exercise, put into a program so they can run. */
const whole = (lang: ProgLang, code: string) => (lang === 'java' && !/\bclass\b|void main/.test(code) ? `import java.util.*;\nimport java.util.function.*;\nimport java.util.stream.*;\n\npublic class Main {\n    public static void main(String[] args) {\n${code}\n    }\n}` : code);

function fromExercise(e: Exercise, at: string): Sample[] {
  switch (e.t) {
    case 'predict':
      return [{ at, lang: e.lang, code: e.code, out: e.answer, stdin: e.stdin }];
    case 'fill': {
      const put = (pick: (i: number) => string) => e.code.replace(/⟦(\d+)⟧/g, (_, i: string) => pick(Number(i)));
      const main: Sample = { at, lang: e.lang, code: put((i) => e.gaps[i]!.a[0]!), out: e.out, stdin: e.stdin };
      const others = e.gaps.flatMap((g, k) => g.a.slice(1).map((alt): Sample => ({ ...main, at: `${at} gap ${k} = ${alt}`, code: put((i) => (i === k ? alt : e.gaps[i]!.a[0]!)) })));
      return [main, ...others];
    }
    case 'bug':
      return [
        { at: `${at} fixed`, lang: e.lang, code: bugFixed(e), out: e.out, stdin: e.stdin },
        { at: `${at} broken`, lang: e.lang, code: e.code, not: e.out, stdin: e.stdin },
      ];
    case 'write':
      return [
        { at: `${at} solution`, lang: e.lang, code: e.solution, out: e.out, stdin: e.stdin },
        { at: `${at} start`, lang: e.lang, code: e.start, not: e.out, stdin: e.stdin },
      ];
    case 'order': {
      const { lang, out } = e;
      if (!lang || out === undefined) return [];
      return [e.items, ...(e.also ?? []).map((o) => o.map((k) => e.items[k]))].map((lines, i) => ({ at: i ? `${at} other order ${i}` : at, lang, code: whole(lang, lines.join('\n')), out }));
    }
    case 'mcq': {
      if (!e.code || (e.code.lang !== 'python' && e.code.lang !== 'java')) return [];
      const words = (ok: boolean) => e.opts.filter((o) => !!o.ok === ok).map((o) => (typeof o.t === 'string' ? o.t : o.t[0]));
      return [{ at, lang: e.code.lang, code: whole(e.code.lang, e.code.code), show: `${e.q[0]}  =>  ${words(true).join(' | ')}`, right: words(true), wrong: words(false) }];
    }
    case 'sort':
      return [];
  }
}

function fromBlocks(blocks: Block[], at: string): Sample[] {
  return blocks.flatMap((b, i): Sample[] => {
    const here = `${at} #${i}`;
    if (b.k === 'ex') return fromExercise(b.ex, `${here} ${b.ex.t}`);
    if (b.k === 'trace') return [{ at: here, lang: b.lang, code: b.code, stdin: b.stdin, trace: b.id }];
    if (b.k === 'cmp') return [{ at: `${here} java`, lang: 'java', code: whole('java', b.java), out: b.out }, { at: `${here} python`, lang: 'python', code: b.python, out: b.out }];
    if (b.k === 'code' && (b.lang === 'python' || b.lang === 'java')) return [{ at: here, lang: b.lang, code: b.code, out: b.out, err: b.err, stdin: b.stdin, files: b.files, ...(b.norun ? { norun: true } : {}) }];
    return [];
  });
}

const load = async (path: string) => import(pathToFileURL(join(CONTENT, path)).href);

export async function collect(): Promise<Sample[]> {
  const out: Sample[] = [];
  for (const track of ['fundamentals', 'python', 'java']) {
    const dir = join(CONTENT, track);
    for (const f of existsSync(dir) ? readdirSync(dir).sort() : []) {
      const lessons = (await load(`${track}/${f}`)).default as Record<string, LessonBody | ConceptBody>;
      for (const [id, b] of Object.entries(lessons)) {
        out.push(...fromBlocks('analogy' in b ? b.example : b.blocks, id));
        if ('analogy' in b) out.push(...fromExercise(b.exercise, `${id} exercise ${b.exercise.t}`));
        b.check.forEach((e, i) => out.push(...fromExercise(e, `${id} check ${i + 1} ${e.t}`)));
      }
    }
  }
  const { TASKS } = await load('compare/tasks.ts') as typeof import('../src/content/compare/tasks.ts');
  for (const t of TASKS) for (const lang of ['java', 'python'] as const) out.push({ at: `compare ${t.id} ${lang}`, lang, code: t[lang], out: t.out, stdin: t.stdin });
  const { DIMENSIONS } = await load('compare/dimensions.ts') as typeof import('../src/content/compare/dimensions.ts');
  for (const d of DIMENSIONS) if (d.ex && !d.ex.norun) for (const lang of ['java', 'python'] as const) out.push({ at: `dimension ${d.id} ${lang}`, lang, code: whole(lang, d.ex[lang]), ...(d.ex.each?.[lang] ?? { out: d.ex.out }) });
  const { EXAMPLES, DRILLS } = await load('playground.ts') as typeof import('../src/content/playground.ts');
  for (const lang of ['java', 'python'] as const) {
    for (const e of EXAMPLES[lang]) out.push({ at: `playground ${lang} ${e.id}`, lang, code: e.code, stdin: e.stdin, ...(e.id === 'broken' ? { not: 'Average: 5' } : { show: '' }) });
    for (const d of DRILLS[lang]) out.push(...fromExercise(d.ex, `drill ${d.id}`));
  }
  const { HOME_TRACE } = await load('home.ts') as typeof import('../src/content/home.ts');
  out.push(...fromBlocks(Object.values(HOME_TRACE), 'home'));
  const { PROJECT_INDEX } = await load('projects/index.ts') as typeof import('../src/content/projects/index.ts');
  for (const p of PROJECT_INDEX) {
    if (!existsSync(join(CONTENT, 'projects', `${p.id}.ts`))) continue;
    const body = (await load(`projects/${p.id}.ts`)).default as import('../src/content/projects/index.ts').ProjectBody;
    for (const lang of p.langs) {
      const c = body.code[lang];
      if (c) out.push({ at: `project ${p.id} ${lang}`, lang, code: c.code, out: c.out, stdin: c.stdin, files: c.files, ...(c.norun ? { norun: true } : {}) });
    }
    body.steps.forEach((s, i) => out.push(...fromBlocks(s.blocks, `project ${p.id} step ${i + 1}`)));
  }
  return out;
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const all = await collect();
  mkdirSync(join(ROOT, '.samples'), { recursive: true });
  writeFileSync(join(ROOT, '.samples', 'python.json'), JSON.stringify(all.filter((s) => s.lang === 'python')));
  console.log(`${all.length} programs: ${all.filter((s) => s.lang === 'python').length} Python, ${all.filter((s) => s.lang === 'java').length} Java`);
}
