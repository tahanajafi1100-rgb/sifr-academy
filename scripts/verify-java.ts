/**
 * Runs every Java program of the site twice: with the real JDK, and with the site's own step tracer.
 * Both must agree with each other and with the output the site claims.
 *
 *   node scripts/verify-java.ts [--java=path/to/java] [--show] [word]
 */
import { execFile, execFileSync } from 'node:child_process';
import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { runJava } from '../src/engine/java/index.ts';
import { ROOT, collect } from './samples.ts';

const args = process.argv.slice(2);
const java = args.find((a) => a.startsWith('--java='))?.slice(7) ?? 'java';
const show = args.includes('--show');
const words = args.filter((a) => !a.startsWith('--'));
const all = (await collect()).filter((s) => s.lang === 'java' && (!words.length || words.some((w) => s.at.includes(w))));

const dir = mkdtempSync(join(tmpdir(), 'sifr-java-'));
const cwd = join(dir, 'cwd');
mkdirSync(cwd);
const stem = (i: number) => String(i).padStart(4, '0');
/** The page repeats recorded runs with the seed 42, so the JDK has to draw the same numbers. */
const seeded = (code: string) => code.replaceAll('new Random()', 'new Random(42)');
all.forEach((s, i) => {
  if (s.norun) return;
  writeFileSync(join(dir, `${stem(i)}.java`), seeded(s.code));
  if (s.stdin) writeFileSync(join(dir, `${stem(i)}.in`), s.stdin.map((l) => `${l}\n`).join(''));
  for (const [name, body] of Object.entries(s.files ?? {})) writeFileSync(join(cwd, name), body);
});
const said = execFileSync(java, [join(ROOT, 'scripts', 'VerifyJava.java'), dir], { encoding: 'utf8', cwd, maxBuffer: 1 << 26 }).trim();

/**
 * Programs the page cannot run (files, threads, servers) get a JVM of their own, started the way a learner would.
 * Those without a main method are only compiled.
 */
const alone = (s: (typeof all)[number], i: number) => new Promise<void>((done) => {
  const own = join(dir, stem(i));
  const folder = /^package ([\w.]+);/m.exec(s.code)?.[1]!.replaceAll('.', '/');
  const file = `${folder ? `${folder}/` : ''}${/public (?:class|interface|record|enum) (\w+)/.exec(s.code)?.[1] ?? 'Main'}.java`;
  mkdirSync(dirname(join(own, file)), { recursive: true });
  writeFileSync(join(own, file), s.code);
  const main = /\bmain\s*\(/.test(s.code);
  const tool = main ? java : join(dirname(java), 'javac');
  execFile(tool, main ? [file] : ['-d', 'out', file], { cwd: own, encoding: 'utf8', timeout: 20_000 }, (x, out, err) => {
    const compile = /\.java:(\d+): error: ([^\r\n]*)/.exec(err);
    const thrown = /Exception in thread "main" ([^\r\n]*)/.exec(err);
    writeFileSync(join(dir, `${stem(i)}.out`), out.replaceAll('\r\n', '\n'));
    writeFileSync(join(dir, `${stem(i)}.err`), !x ? '' : compile ? `compile:${compile[1]}:${compile[2]}` : thrown ? `runtime:0:${thrown[1]}` : `failed: ${err || x.message}`);
    done();
  });
});
const waiting = all.map((s, i) => ({ s, i })).filter((x) => x.s.norun);
const own = waiting.length;
await Promise.all(Array.from({ length: 4 }, async () => {
  for (let x = waiting.shift(); x; x = waiting.shift()) await alone(x.s, x.i);
}));

const clean = (s: string) => s.trimEnd().split('\n').map((l) => l.trimEnd()).join('\n');
/** quiz answers are written on one line */
const line1 = (s: string) => s.split(/\s+/).filter(Boolean).join(' ');
let bad = 0;
let read = 0;
let outside = 0;
const fail = (at: string, text: string) => {
  bad++;
  console.log(`--- WRONG ${at}\n${text}`);
};
all.forEach((s, i) => {
  const out = readFileSync(join(dir, `${stem(i)}.out`), 'utf8');
  const err = readFileSync(join(dir, `${stem(i)}.err`), 'utf8');
  const missing = /package .* does not exist|cannot find symbol/.test(err) && s.norun;
  if (missing) {
    outside++;
    return;
  }
  // 1. the claim against the real JDK
  if (s.err) {
    if (!err || !err.includes(s.err)) fail(s.at, `claimed error ${JSON.stringify(s.err)}, JDK says ${JSON.stringify(err)}`);
    else if (clean(out) !== clean(s.out ?? '')) fail(s.at, `claimed:\n${s.out ?? ''}\nJDK:\n${out}`);
  } else if (s.not !== undefined) {
    if (!err && clean(out) === clean(s.not)) fail(s.at, 'the unfinished version already prints the expected output');
  } else if (err && s.show === undefined) fail(s.at, `JDK: ${err}\n${out}`);
  else if (s.out !== undefined && clean(out) !== clean(s.out)) fail(s.at, `claimed:\n${s.out}\nJDK:\n${out}`);
  else if (s.right && !err && s.right.some((x) => line1(x) === line1(out))) void 0;
  else if (s.wrong && !err && s.wrong.some((x) => line1(x) === line1(out))) fail(s.at, `the program prints an answer that is marked wrong: ${line1(out)}`);
  else if (s.show !== undefined || s.out === undefined) {
    read++;
    if (show) console.log(`--- READ ${s.at}\n${s.show ?? 'no output claimed'}\n${out}${err}`);
  }
  // 2. the tracer against the real JDK
  if (s.norun) return;
  const t = runJava(s.code, { stdin: s.stdin ?? [], trace: false });
  if (clean(t.out) !== clean(out) && !/Math\.random|shuffle\([^,)]*\)|nanoTime|currentTimeMillis/.test(s.code)) fail(s.at, `TRACER prints:\n${t.out}\nJDK:\n${out}`);
  const [kind, line, ...msg] = err.split(':');
  if (!!t.problem !== !!err) fail(s.at, `TRACER problem: ${t.problem?.kind} ${t.problem?.line} ${t.problem?.msg}\nJDK: ${err || 'none'}`);
  else if (t.problem && (t.problem.kind !== kind || t.problem.line !== Number(line) || !t.problem.msg.includes(msg.join(':').split('\n')[0]!.trim()))) fail(s.at, `TRACER: ${t.problem.kind} line ${t.problem.line}: ${t.problem.msg}\nJDK: ${err}`);
  if (s.trace && runJava(s.code, { stdin: s.stdin ?? [], trace: true }).trace?.truncated) fail(s.at, 'trace is too long');
});
rmSync(dir, { recursive: true, force: true });
console.log(`${said}, ${own} more in a JVM of their own; ${bad} wrong, ${read} to read (--show), ${outside} need libraries that are not here`);
process.exit(bad ? 1 : 0);
