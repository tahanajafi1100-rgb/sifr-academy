/** The interactive diagrams, by id. Each group is its own chunk and loads only when a lesson shows it. */
import { type ComponentType, type LazyExoticComponent, Suspense, lazy } from 'react';
import { Waiting } from '../learn/LiveTrace.tsx';

type Vis = LazyExoticComponent<ComponentType>;
const from = <M extends Record<string, unknown>>(load: () => Promise<M>, name: keyof M & string): Vis => lazy(async () => ({ default: (await load())[name] as ComponentType }));

const machine = () => import('./machine.tsx');
const thinking = () => import('./thinking.tsx');
const language = () => import('./language.tsx');
const structures = () => import('./structures.tsx');
const objects = () => import('./objects.tsx');

const REG: Record<string, Vis> = {
  computer: from(machine, 'ComputerVis'),
  layers: from(machine, 'LayersVis'),
  cpu: from(machine, 'CpuVis'),
  binary: from(machine, 'BinaryVis'),
  data: from(machine, 'DataVis'),
  memory: from(machine, 'MemoryVis'),
  io: from(machine, 'IoVis'),
  robot: from(thinking, 'RobotVis'),
  languages: from(thinking, 'LanguagesVis'),
  source: from(thinking, 'SourceVis'),
  algorithm: from(thinking, 'AlgorithmVis'),
  compiler: from(thinking, 'CompilerVis'),
  interpreter: from(thinking, 'InterpreterVis'),
  variable: from(thinking, 'VariableVis'),
  bug: from(thinking, 'BugVis'),
  debugger: from(thinking, 'DebuggerVis'),
  ide: from(thinking, 'IdeVis'),
  runtime: from(thinking, 'RuntimeVis'),
  'java-pipeline': from(language, 'JavaPipeVis'),
  'python-pipeline': from(language, 'PythonPipeVis'),
  'loop-py': from(language, 'LoopPyVis'),
  'loop-java': from(language, 'LoopJavaVis'),
  'condition-py': from(language, 'ConditionPyVis'),
  'condition-java': from(language, 'ConditionJavaVis'),
  'function-py': from(language, 'FunctionPyVis'),
  'function-java': from(language, 'FunctionJavaVis'),
  slice: from(language, 'SliceVis'),
  convert: from(language, 'ConvertVis'),
  hash: from(structures, 'HashVis'),
  'grid-py': from(structures, 'GridPyVis'),
  'grid-java': from(structures, 'GridJavaVis'),
  scope: from(structures, 'ScopeVis'),
  'recursion-py': from(structures, 'RecursionPyVis'),
  'recursion-java': from(structures, 'RecursionJavaVis'),
  'flow-py': from(structures, 'FlowPyVis'),
  'flow-java': from(structures, 'FlowJavaVis'),
  linked: from(structures, 'LinkedVis'),
  threads: from(structures, 'ThreadsVis'),
  'error-py': from(structures, 'ErrorPyVis'),
  'error-java': from(structures, 'ErrorJavaVis'),
  'blueprint-py': from(objects, 'BlueprintPyVis'),
  'blueprint-java': from(objects, 'BlueprintJavaVis'),
  'capsule-py': from(objects, 'CapsulePyVis'),
  'capsule-java': from(objects, 'CapsuleJavaVis'),
  'family-py': from(objects, 'FamilyPyVis'),
  'family-java': from(objects, 'FamilyJavaVis'),
  neural: from(objects, 'NeuralVis'),
  gradient: from(objects, 'GradientVis'),
};
export const VISUAL_IDS = Object.keys(REG);

export function Visual({ id, className }: { id: string; className?: string }) {
  const V = REG[id];
  if (!V) return null;
  return (
    <div className={className}>
      <Suspense fallback={<Waiting className="panel min-h-64 rounded-3xl p-6" />}>
        <V />
      </Suspense>
    </div>
  );
}
