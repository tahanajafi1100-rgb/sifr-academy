/**
 * Runs every program in tests/java-cases.ts on the real JDK and stores the results in
 * tests/java-expected.json. `npm test` then checks the tracer against that file, so CI needs no Java.
 *
 *   node scripts/record-java-cases.ts [path-to-java]
 */
import { execFileSync } from 'node:child_process';
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { BAD, RUN } from '../tests/java-cases.ts';

const here = fileURLToPath(new URL('.', import.meta.url));
const java = process.argv[2] ?? 'java';
const dir = mkdtempSync(join(tmpdir(), 'sifr-java-'));
const all = [...RUN.map((c) => ({ ...c, kind: 'run' })), ...BAD.map((c) => ({ ...c, kind: 'bad' }))];
const stem = (i: number) => String(i).padStart(3, '0');
all.forEach((c, i) => {
  writeFileSync(join(dir, `${stem(i)}.java`), c.code);
  if (c.stdin) writeFileSync(join(dir, `${stem(i)}.in`), c.stdin.map((l) => `${l}\n`).join(''));
});
console.log(execFileSync(java, [join(here, 'VerifyJava.java'), dir], { encoding: 'utf8' }).trim());
const expected = Object.fromEntries(all.map((c, i) => [`${c.kind}/${c.name}`, { out: readFileSync(join(dir, `${stem(i)}.out`), 'utf8'), err: readFileSync(join(dir, `${stem(i)}.err`), 'utf8') }]));
writeFileSync(join(here, '..', 'tests', 'java-expected.json'), `${JSON.stringify(expected, null, 1)}\n`);
rmSync(dir, { recursive: true });
