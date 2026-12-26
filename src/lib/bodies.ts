/** Loads the long texts. One file per module or project, fetched only when one of its pages is opened. */
import type { LessonMeta } from '../content/catalog.ts';
import type { ConceptBody, LessonBody } from '../content/dsl.ts';
import type { ProjectBody } from '../content/projects/index.ts';

type Body = LessonBody | ConceptBody;
const lessons = import.meta.glob<{ default: Record<string, Body> }>('../content/{fundamentals,python,java}/*.ts');
const projects = import.meta.glob<{ default: ProjectBody }>(['../content/projects/*.ts', '!../content/projects/{index,kit}.ts']);

export const isConcept = (b: Body): b is ConceptBody => 'analogy' in b;
export const loadBody = async (l: LessonMeta): Promise<Body | undefined> => (await lessons[`../content/${l.track}/${l.mod}.ts`]?.())?.default[l.id];
export const loadProject = async (id: string): Promise<ProjectBody | undefined> => (await projects[`../content/projects/${id}.ts`]?.())?.default;
