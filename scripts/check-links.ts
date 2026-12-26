/**
 * Opens every outside link of the site once and reports the ones that no longer work.
 *
 *   node scripts/check-links.ts [--show] [beginning of a source id, for example ja-]
 *
 * Some sites refuse automatic visitors; those are listed so that a person can click on them.
 */
import { readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { REFS } from '../src/content/references.ts';

const SRC = fileURLToPath(new URL('../src', import.meta.url));
/** These turn automatic visitors away although the pages open in a browser, so the script does not ask them. */
const BY_HAND = new Set(['www.oracle.com', 'survey.stackoverflow.co', 'www.etymonline.com', 'developer.arm.com', 'americanhistory.si.edu']);

const links = new Map<string, string>(Object.entries(REFS).map(([id, r]) => [r.url, id]));
for (const f of readdirSync(SRC, { recursive: true, encoding: 'utf8' })) {
  if (!/\.tsx?$/.test(f) || f.endsWith('references.ts')) continue;
  for (const [url] of readFileSync(join(SRC, f), 'utf8').matchAll(/https:\/\/[\w.-]+\.\w+(?:\/[\w./#%?=&-]*)?/g)) if (!links.has(url) && !/jsdelivr|your-|example\./.test(url)) links.set(url, f);
}

interface Result {
  url: string;
  at: string;
  status: string;
  title: string;
}
const results: Result[] = [];
const only = process.argv.slice(2).filter((a) => !a.startsWith('--'));
const queue = [...links].filter(([, at]) => !only.length || only.some((o) => at.startsWith(o)));
const last = new Map<string, number>();

async function visit([url, at]: [string, string]): Promise<Result> {
  const { host, hash } = new URL(url);
  if (BY_HAND.has(host)) return { url, at, status: 'by hand', title: '' };
  // at most two questions per second and site
  const wait = (last.get(host) ?? 0) + 500 - Date.now();
  last.set(host, Math.max(Date.now(), (last.get(host) ?? 0) + 500));
  if (wait > 0) await new Promise((r) => setTimeout(r, wait));
  try {
    const r = await fetch(url, { redirect: 'follow', signal: AbortSignal.timeout(25_000), headers: { 'user-agent': 'link-check', accept: 'text/html' } });
    const html = await r.text();
    const title = /<title[^>]*>([^<]*)/i.exec(html)?.[1]?.replace(/\s+/g, ' ').trim() ?? '';
    const anchor = hash.slice(1);
    if (!r.ok) return { url, at, status: `${r.status}`, title };
    if (anchor && !new RegExp(`(?:id|name)=["']?${anchor.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}["'\\s>]`).test(html)) return { url, at, status: 'no such section', title };
    return { url, at, status: r.redirected && new URL(r.url).pathname !== new URL(url).pathname ? `ok, moved to ${r.url}` : 'ok', title };
  } catch (e) {
    return { url, at, status: `failed: ${e instanceof Error ? e.message : e}`, title: '' };
  }
}

await Promise.all(Array.from({ length: 8 }, async () => {
  for (let x = queue.shift(); x; x = queue.shift()) results.push(await visit(x));
}));
const show = process.argv.includes('--show');
for (const r of results.sort((a, b) => a.at.localeCompare(b.at))) if (show || r.status !== 'ok') console.log(`${r.status.padEnd(12)} ${r.at}  ${r.url}  ${r.title}`);
const bad = results.filter((r) => !r.status.startsWith('ok') && r.status !== 'by hand');
console.log(`${results.length} links: ${results.filter((r) => r.status.startsWith('ok')).length} work, ${results.filter((r) => r.status === 'by hand').length} to open by hand, ${bad.length} need attention`);
process.exit(bad.length ? 1 : 0);
