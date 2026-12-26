/** The step-by-step recording format shared by both engines. One player UI shows traces of either language. */
import type { Loc } from '../content/dsl.ts';

export interface Val {
  /** what kind of thing to draw */
  t: 'num' | 'str' | 'bool' | 'null' | 'ref' | 'fn' | 'other';
  /** text to show */
  s: string;
  /** heap object id when t is 'ref' */
  id?: number;
}
export interface HeapObj {
  id: number;
  type: string;
  kind: 'list' | 'map' | 'set' | 'object' | 'other';
  items: [key: string, value: Val][];
  /** items not shown because the object is large */
  more?: number;
}
export interface Frame {
  name: string;
  vars: [name: string, value: Val][];
}
export interface Step {
  /** the line that is about to run (or that returned / failed) */
  line: number;
  ev: 'line' | 'call' | 'return' | 'error' | 'end';
  frames: Frame[];
  heap: HeapObj[];
  /** how much of the output had been printed at this point */
  o: number;
  /** result of the condition on this line, when there is one */
  cond?: boolean;
  /** returned value */
  ret?: Val;
  /** frames hidden because the call stack is very deep */
  hidden?: number;
  /** generators only: the frame continued where it had paused, or paused to hand out a value */
  how?: 'resume' | 'yield';
}
export interface Trace {
  steps: Step[];
  /** Program output. Text the user typed appears between ‹ and ›. */
  out: string;
  truncated?: boolean;
}

export interface Problem {
  /** compile: never started. runtime: started and failed. limit: stopped by us. unsupported: fine in real Java, but not here. */
  kind: 'compile' | 'runtime' | 'limit' | 'unsupported';
  line: number;
  /** the message the real tool prints (or a close model of it) */
  msg: string;
  /** what it means, in plain words */
  help: Loc;
}
export interface RunResult {
  out: string;
  problem?: Problem;
  /** the program is waiting for another line of input */
  needsInput?: boolean;
  trace?: Trace;
  /** charts the program drew with Matplotlib, as PNG in base64 */
  images?: string[];
}

const short = (s: string, n = 46) => (s.length > n ? `${s.slice(0, n - 1)}…` : s);
const show = (v: Val) => (v.t === 'ref' ? `${v.s} #${v.id}` : short(v.s));

/**
 * Explains in words what happened between two steps, by comparing them. Nothing here is scripted per
 * lesson: it is derived from the recording, so it is also right for code the learner wrote.
 */
export function describe(trace: Trace, i: number): Loc[] {
  const cur = trace.steps[i];
  const prev = trace.steps[i - 1];
  if (!cur) return [];
  if (!prev) return [['The program is loaded. Nothing has run yet.', 'البرنامج جاهز، ولم يُنفَّذ أي سطر بعد.']];
  const out: Loc[] = [];
  const printed = trace.out.slice(prev.o, cur.o);
  const typed = /‹([^›]*)›/.exec(printed)?.[1];
  if (typed !== undefined) out.push([`The user typed \`${typed || ' '}\`.`, `كتب المستخدم \`${typed || ' '}\`.`]);
  const said = printed.replace(/‹[^›]*›\n?/g, '').replace(/\n$/, '');
  if (said) out.push([`Printed \`${short(said.replace(/\n/g, ' ⏎ '), 60)}\`.`, `طُبع \`${short(said.replace(/\n/g, ' ⏎ '), 60)}\`.`]);

  const depth = (s: Step) => s.frames.length + (s.hidden ?? 0);
  const top = cur.frames[cur.frames.length - 1];
  if (cur.how === 'resume' && top) {
    out.push([`\`${top.name}\` continues from where it had paused, with its variables still there.`, `تُكمل \`${top.name}\` من حيث توقفت، ومتغيراتها ما زالت موجودة.`]);
  } else if (depth(cur) > depth(prev) && top) {
    const args = top.vars.filter(([n]) => n !== 'this').map(([n, v]) => `${n} = ${show(v)}`).join(', ');
    out.push(args
      ? [`\`${top.name}\` was called with \`${args}\`. It gets its own frame for its variables.`, `استُدعيت \`${top.name}\` بالقيم \`${args}\`، ولها إطار خاص بمتغيراتها.`]
      : [`\`${top.name}\` was called. It gets its own frame for its variables.`, `استُدعيت \`${top.name}\`، ولها إطار خاص بمتغيراتها.`]);
  } else {
    if (depth(cur) < depth(prev)) {
      const gone = prev.frames[prev.frames.length - 1];
      out.push(prev.how === 'yield' && prev.ret
        ? [`\`${gone?.name}\` paused and handed out \`${show(prev.ret)}\`.`, `توقفت \`${gone?.name}\` مؤقتًا وسلّمت \`${show(prev.ret)}\`.`]
        : prev.ret && prev.ret.t !== 'null'
        ? [`\`${gone?.name}\` finished and gave back \`${show(prev.ret)}\`. Its frame is gone.`, `انتهت \`${gone?.name}\` وأعادت \`${show(prev.ret)}\`، واختفى إطارها.`]
        : [`\`${gone?.name}\` finished. Its frame is gone.`, `انتهت \`${gone?.name}\` واختفى إطارها.`]);
    }
    const before = new Map((depth(cur) === depth(prev) ? prev.frames[prev.frames.length - 1] : prev.frames.find((f, k) => f.name === top?.name && k === cur.frames.length - 1))?.vars ?? []);
    for (const [name, v] of top?.vars ?? []) {
      const was = before.get(name);
      if (!was) {
        if (name !== 'this' && (depth(cur) === depth(prev) || before.size > 0)) out.push([`\`${name}\` was created with the value \`${show(v)}\`.`, `أُنشئ \`${name}\` بالقيمة \`${show(v)}\`.`]);
      } else if (was.s !== v.s || was.id !== v.id || was.t !== v.t) out.push([`\`${name}\` changed from \`${show(was)}\` to \`${show(v)}\`.`, `تغيّر \`${name}\` من \`${show(was)}\` إلى \`${show(v)}\`.`]);
    }
  }
  const heapBefore = new Map(prev.heap.map((o) => [o.id, o]));
  for (const o of cur.heap) {
    const was = heapBefore.get(o.id);
    if (was && JSON.stringify(was.items) !== JSON.stringify(o.items)) out.push([`The contents of ${o.type} \`#${o.id}\` changed.`, `تغيّرت محتويات ${o.type} \`#${o.id}\`.`]);
  }
  if (prev.cond !== undefined) out.push(prev.cond ? ['The condition was **true**.', 'كان الشرط **صحيحًا** (true).'] : ['The condition was **false**.', 'كان الشرط **خاطئًا** (false).']);
  if (cur.ev === 'error') out.push(['The program stopped here because of an error.', 'توقف البرنامج هنا بسبب خطأ.']);
  if (cur.ev === 'end') out.push(['The program has finished.', 'انتهى البرنامج.']);
  if (!out.length) out.push(['Nothing visible changed. Execution moved on.', 'لم يتغير شيء ظاهر، وانتقل التنفيذ إلى السطر التالي.']);
  return out;
}
