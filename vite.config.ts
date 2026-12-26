import { createReadStream, existsSync, readFileSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import { defineConfig, type Plugin } from 'vite';

const root = fileURLToPath(new URL('.', import.meta.url));

/**
 * Serves the Python runtime (Pyodide) from our own site instead of a CDN.
 * Dev: streamed out of node_modules. Build: copied to dist/pyodide.
 */
function pyodideRuntime(): Plugin {
  const dir = join(root, 'node_modules', 'pyodide');
  const files = ['pyodide.mjs', 'pyodide.asm.mjs', 'pyodide.asm.wasm', 'python_stdlib.zip', 'pyodide-lock.json'];
  const mime: Record<string, string> = { mjs: 'text/javascript', wasm: 'application/wasm', zip: 'application/zip', json: 'application/json' };
  return {
    name: 'sifr-pyodide-runtime',
    configureServer(server) {
      server.middlewares.use((req, res, next) => {
        const name = /\/pyodide\/([\w.-]+)(?:\?.*)?$/.exec(req.url ?? '')?.[1];
        if (!name || !files.includes(name) || !existsSync(join(dir, name))) return next();
        res.setHeader('content-type', mime[name.split('.').pop()!] ?? 'application/octet-stream');
        res.setHeader('content-length', statSync(join(dir, name)).size);
        createReadStream(join(dir, name)).pipe(res);
      });
    },
    generateBundle() {
      for (const name of files) this.emitFile({ type: 'asset', fileName: `pyodide/${name}`, source: readFileSync(join(dir, name)) });
    },
  };
}

/**
 * On GitHub Pages the site lives under /<repository-name>/. The deploy workflow passes that in as BASE_PATH
 * (empty for a user site or a domain of its own). Without it, addresses are relative and work in any folder.
 */
const given = process.env.BASE_PATH;
const base = given === undefined ? './' : `${given.replace(/\/+$/, '')}/`;

/**
 * GitHub Pages answers unknown addresses with 404.html. This one turns /python/py-for into /#/python/py-for,
 * so an address that somebody typed without the # still leads to the lesson. It has to know where the site lives.
 */
function forwardAddresses(): Plugin {
  const go = `var b=${JSON.stringify(base)},p=location.pathname;location.replace(b+'#/'+(p.indexOf(b)===0?p.slice(b.length):'')+location.search)`;
  return {
    name: 'sifr-404',
    apply: 'build',
    generateBundle() {
      if (base.startsWith('/')) this.emitFile({ type: 'asset', fileName: '404.html', source: `<!doctype html>\n<html lang="en">\n<head>\n<meta charset="utf-8">\n<meta name="robots" content="noindex">\n<title>Sifr Academy</title>\n<script>${go}</script>\n</head>\n<body><a href="${base}">Sifr Academy</a></body>\n</html>\n` });
    },
  };
}

export default defineConfig({
  base,
  plugins: [react(), tailwindcss(), pyodideRuntime(), forwardAddresses()],
  worker: { format: 'es' },
  build: { target: 'es2023', chunkSizeWarningLimit: 700 },
});