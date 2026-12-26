/// <reference lib="webworker" />
/** Runs CPython (Pyodide, compiled to WebAssembly) off the main thread, so a slow program never freezes the page. */
import runner from './sifr_runner.py?raw';

export interface PyRequest {
  id: number;
  /** absolute URL of the folder that holds the runtime */
  base: string;
  code: string;
  options: { stdin: string[]; trace: boolean; interactive: boolean; seed: number; files: Record<string, string>; cwd: string };
}
export type PyReply =
  | { id: number; t: 'status'; s: 'boot' | 'run' }
  | { id: number; t: 'packages'; names: string }
  | { id: number; t: 'out'; s: string }
  | { id: number; t: 'done'; json: string }
  | { id: number; t: 'fail'; msg: string };

interface Py {
  runPython(code: string, o?: { filename?: string }): unknown;
  loadPackagesFromImports(code: string, o?: { messageCallback?: (m: string) => void; errorCallback?: (m: string) => void }): Promise<unknown>;
  globals: { get(name: string): (...a: unknown[]) => string };
}

/** Packages such as NumPy are large, so they come from the official Pyodide CDN, and only when imported. */
const PACKAGES = 'https://cdn.jsdelivr.net/pyodide/v314.0.8/full/';
const self_ = self as unknown as DedicatedWorkerGlobalScope;
const post = (m: PyReply) => self_.postMessage(m);

let py: Promise<Py> | null = null;
async function boot(base: string): Promise<Py> {
  const mod = (await import(/* @vite-ignore */ `${base}pyodide.mjs`)) as { loadPyodide(o: Record<string, unknown>): Promise<Py> };
  const p = await mod.loadPyodide({ indexURL: base, packageBaseUrl: PACKAGES });
  p.runPython(runner, { filename: 'sifr_runner.py' });
  return p;
}

self_.onmessage = async ({ data }: MessageEvent<PyRequest>) => {
  const { id, base, code, options } = data;
  try {
    if (!py) post({ id, t: 'status', s: 'boot' });
    py ??= boot(base);
    const p = await py;
    await p.loadPackagesFromImports(code, {
      messageCallback: (m) => {
        const names = /^Loading (.+)$/.exec(m)?.[1];
        if (names) post({ id, t: 'packages', names });
      },
      errorCallback: () => undefined,
    });
    post({ id, t: 'status', s: 'run' });
    let buf = '';
    let last = 0;
    let sent = 0;
    const emit = (s: string) => {
      buf += s;
      const now = performance.now();
      // The first pieces go out at once, so nothing is held back when a program prints a little and then never ends.
      if (sent > 400 && now - last < 60) return;
      last = now;
      sent++;
      post({ id, t: 'out', s: buf });
      buf = '';
    };
    post({ id, t: 'done', json: p.globals.get('run_json')(code, JSON.stringify(options), emit) });
  } catch (e) {
    py = null; // a failed download should be retried on the next run
    post({ id, t: 'fail', msg: e instanceof Error ? e.message : String(e) });
  }
};
