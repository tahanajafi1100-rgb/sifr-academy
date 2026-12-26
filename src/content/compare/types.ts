import type { Loc, ProgLang } from '../dsl.ts';

/** Lines of the Java program and of the Python program that do the same job, and what that job is. */
export interface Pair {
  j: number[];
  p: number[];
  t: Loc;
}
export type TaskGroup = 'basics' | 'flow' | 'data' | 'functions' | 'objects';
export const TASK_GROUPS: { id: TaskGroup; t: Loc }[] = [
  { id: 'basics', t: ['Basics', 'الأساسيات'] },
  { id: 'flow', t: ['Decisions and loops', 'القرارات والحلقات'] },
  { id: 'data', t: ['Data', 'البيانات'] },
  { id: 'functions', t: ['Functions and errors', 'الدوال والأخطاء'] },
  { id: 'objects', t: ['Objects', 'الكائنات'] },
];

/** One small program written in both languages. Both print exactly `out`; scripts/ runs both to prove it. */
export interface Task {
  id: string;
  group: TaskGroup;
  title: Loc;
  java: string;
  python: string;
  out: string;
  stdin?: string[];
  pairs: Pair[];
  whyJava: Loc;
  whyPython: Loc;
  run: Loc;
}

export interface Dimension {
  /** same id as in index.ts */
  id: string;
  java: Loc;
  python: Loc;
  more: Loc[];
  /** a sentence people often say, and a more careful one */
  claim: [said: Loc, better: Loc];
  /** `out`: both print this. `each`: they differ on purpose, so every language has its own expected result. `norun`: excerpts that need a framework around them, with a sentence that says so */
  ex?: { java: string; python: string; out?: string; each?: Record<ProgLang, { out?: string; err?: string }>; norun?: Loc };
  src: string[];
}

export interface Scenario {
  id: string;
  q: Loc;
  lean: 'java' | 'python' | 'both';
  /** what people usually pick, and why */
  a: Loc;
  /** when the other choice is right */
  but: Loc;
}
