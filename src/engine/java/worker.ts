/// <reference lib="webworker" />
import { type JavaOptions, runJava } from './index.ts';

const self_ = self as unknown as DedicatedWorkerGlobalScope;
self_.onmessage = ({ data }: MessageEvent<{ id: number; code: string; options: JavaOptions }>) => {
  try {
    self_.postMessage({ id: data.id, result: runJava(data.code, data.options) });
  } catch (e) {
    self_.postMessage({ id: data.id, crash: e instanceof Error ? e.message : String(e) });
  }
};
