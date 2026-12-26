/** Finds lessons, definitions, comparisons and projects in either language, tolerating small typing mistakes. */
import { ALL_LESSONS, lessonById, lessonPath, moduleById } from '../content/catalog.ts';
import { COMPARE_INDEX } from '../content/compare/index.ts';
import type { Loc } from '../content/dsl.ts';
import { GLOSSARY, type GlossaryEntry } from '../content/glossary.ts';
import { PROJECT_INDEX } from '../content/projects/index.ts';
import WORDS from '../content/words.json' with { type: 'json' };
import { slug } from './slug.ts';

export type Area = 'python' | 'java' | 'fundamentals' | 'compare' | 'projects';
export type Kind = 'term' | 'lesson' | 'topic' | 'compare' | 'project';
export interface Hit {
  kind: Kind;
  areas: Area[];
  title: Loc;
  sub: Loc;
  to: string;
  term?: GlossaryEntry;
  score: number;
}

/** Lower case; Arabic letters that are often typed in different ways become one; vowel marks are dropped. */
export const norm = (s: string): string =>
  s
    .toLowerCase()
    .replace(/[\u064B-\u065F\u0670\u0640]/g, '')
    .replace(/[أإآٱ]/g, 'ا')
    .replace(/ى/g, 'ي')
    .replace(/ة/g, 'ه')
    .replace(/ؤ/g, 'و')
    .replace(/ئ/g, 'ي')
    .replace(/[`*“”"«»؟?!.,،:؛()]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();

/** “dictionaries” and “dictionary”, “loops” and “loop” are the same question. English only. */
const single = (s: string): string => s.split(' ').map((w) => (/^[a-z]{4,}$/.test(w) ? w.replace(/ies$/, 'y').replace(/(?<=ss|sh|ch|x)es$/, '').replace(/(?<!s)s$/, '') : w)).join(' ');

function near(a: string, b: string): boolean {
  if (Math.abs(a.length - b.length) > 1 || a.length < 4) return false;
  let i = 0;
  let j = 0;
  let miss = 0;
  while (i < a.length && j < b.length) {
    if (a[i] === b[j]) {
      i++;
      j++;
      continue;
    }
    if (++miss > 1) return false;
    if (a.length === b.length && a[i] === b[j + 1] && a[i + 1] === b[j]) {
      i += 2;
      j += 2;
    } else {
      if (a.length >= b.length) i++;
      if (b.length >= a.length) j++;
    }
  }
  return miss + (a.length - i) + (b.length - j) <= 1;
}

interface Doc extends Omit<Hit, 'score'> {
  names: string[];
  /** other words for it: they count a little less than the name itself */
  aka: string[];
  rest: string;
}
const forms = (names: string[]): string[] => [...new Set(names.map(norm).flatMap((n) => [n, single(n)]))];
const doc = (d: Omit<Hit, 'score'>, names: string[], rest: Loc[], aka: string[] = []): Doc => ({ ...d, names: forms(names), aka: forms(aka), rest: norm(rest.map((r) => r.join(' ')).join(' ')) });

const areasOf = (ids: string[]): Area[] => [...new Set(ids.map((i): Area => (i.startsWith('py-') ? 'python' : i.startsWith('ja-') ? 'java' : 'fundamentals')))];

const DOCS: Doc[] = [
  ...GLOSSARY.map((g) => doc({ kind: 'term', areas: areasOf(g.lessons), title: g.name, sub: g.def, to: g.lesson ?? '/search', term: g }, [...g.name, ...g.name[0].split(/ ?[/()] ?/), ...g.name[1].split(/ ?[/()] ?/)].filter(Boolean), [g.def], g.aka?.split(' '))),
  ...ALL_LESSONS.map((x) => doc({ kind: 'lesson', areas: [x.track], title: x.title, sub: moduleById(x.mod)!.title, to: lessonPath(x) }, [...x.title], [...x.topics, moduleById(x.mod)!.title], (WORDS as Record<string, string>)[x.id]?.split(' '))),
  ...ALL_LESSONS.flatMap((x) => x.topics.map((t) => doc({ kind: 'topic', areas: [x.track], title: t, sub: x.title, to: `${lessonPath(x)}?s=${slug(t[0])}` }, [...t], [x.title]))),
  ...COMPARE_INDEX.map((c) => doc({ kind: 'compare', areas: ['compare'], title: c.title, sub: c.sub, to: `/compare?s=${c.id}` }, [...c.title], [c.sub])),
  ...PROJECT_INDEX.map((p) => doc({ kind: 'project', areas: ['projects', ...p.langs], title: p.title, sub: p.sub, to: `/projects/${p.id}` }, [...p.title], [p.sub])),
];

const LESSON_DOC = new Map(DOCS.filter((d) => d.kind === 'lesson').map((d) => [d.to, d]));
const toHit = (d: Doc, score: number): Hit => ({ kind: d.kind, areas: d.areas, title: d.title, sub: d.sub, to: d.to, ...(d.term ? { term: d.term } : {}), score });

const WEIGHT: Record<Kind, number> = { term: 8, lesson: 4, topic: 3, compare: 2, project: 2 };

export function search(query: string, area: Area | 'all' = 'all', limit = 60): Hit[] {
  const q = norm(query);
  if (!q) return [];
  const asked = [...new Set([q, single(q)])].map((a) => ({ a, words: a.split(' ').map((w) => (/^ال.{3,}/.test(w) ? w.slice(2) : w)) }));
  // “Math.pow” and “list.append()” ask for the command after the dot.
  const command = /\s/.test(query.trim()) ? q : (query.toLowerCase().split(/\W+/).filter(Boolean).pop() ?? q);
  const out: Hit[] = [];
  for (const d of DOCS) {
    if (area !== 'all' && !d.areas.includes(area)) continue;
    const rate = (n: string): number => {
      const bare = n.replace(/^ال/, '');
      return Math.max(...asked.map(({ a, words }) => {
        if (n === a || bare === a) return 100;
        if (n.startsWith(a) || bare.startsWith(words.join(' '))) return 70;
        // Latin words count from their beginning (“oop” is not in “loop”); Arabic ones may carry a prefix.
        if (words.every((w) => (/^[a-z]/.test(w) ? ` ${n}`.includes(` ${w}`) : n.includes(w)))) return 48;
        return n.split(' ').some((x) => near(a, x.replace(/^ال/, ''))) ? 34 : 0;
      }));
    };
    // A command that a lesson mentions counts only if it was typed exactly, or nearly to the end.
    const other = d.kind === 'lesson' ? d.aka.map((n) => (n === command || (command.length > 2 && n.startsWith(command) && n.length - command.length < 3) ? 40 : 0)) : d.aka.map((n) => rate(n) * 0.85);
    let score = Math.max(0, ...d.names.map(rate), ...other);
    if (!score && q.length > 2 && asked.some(({ words }) => words.every((w) => d.rest.includes(w)))) score = 14;
    if (score) out.push(toHit(d, score + WEIGHT[d.kind]));
  }
  // A term brings the lessons that teach it, even if their titles use another word (or an Arabic plural).
  for (const hit of out.filter((x) => x.term && x.score >= 56)) {
    hit.term!.lessons.forEach((id, i) => {
      const d = LESSON_DOC.get(lessonPath(lessonById(id)!))!;
      if (area !== 'all' && !d.areas.includes(area)) return;
      const score = hit.score - 40 - i;
      const seen = out.find((x) => x.kind === 'lesson' && x.to === d.to);
      if (!seen) out.push(toHit(d, score));
      else seen.score = Math.max(seen.score, score);
    });
  }
  return out.sort((a, b) => b.score - a.score).slice(0, limit);
}

export const KIND: Record<Kind, Loc> = {
  term: ['Definition', 'تعريف'],
  lesson: ['Lesson', 'درس'],
  topic: ['Section', 'قسم'],
  compare: ['Comparison', 'مقارنة'],
  project: ['Project', 'مشروع'],
};
export const AREAS: { v: Area | 'all'; t: Loc }[] = [
  { v: 'all', t: ['Everything', 'الكل'] },
  { v: 'fundamentals', t: ['Fundamentals', 'الأساسيات'] },
  { v: 'python', t: ['Python', 'بايثون'] },
  { v: 'java', t: ['Java', 'جافا'] },
  { v: 'compare', t: ['Comparisons', 'المقارنات'] },
  { v: 'projects', t: ['Projects', 'المشاريع'] },
];
