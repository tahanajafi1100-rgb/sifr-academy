/** Small helpers for writing a project. The projects themselves are the other files in this folder. */
import type { Block, Loc } from '../dsl.ts';
import type { ProjectBody, ProjectCode } from './index.ts';

type Step = ProjectBody['steps'][number];

/** A step that is the same whichever language you build in. */
export const step = (t: Loc, ...blocks: Block[]): Step => ({ t, blocks });
/** One step, written once for each language. Only the chosen one is shown. */
export const both = (t: Loc, python: Block[], java: Block[]): Step[] => [{ t, blocks: python, only: 'python' }, { t, blocks: java, only: 'java' }];

const clean = (s: string) => s.replace(/^\n/, '').replace(/\s+$/, '');
/** The complete program, what it prints for the sample input, and an explanation for every line that matters. */
export const whole = (code: string, out: string, notes: Record<number, Loc>, o: Pick<ProjectCode, 'stdin' | 'files' | 'norun'> = {}): ProjectCode => ({ code: clean(code), out: clean(out), notes, ...o });
