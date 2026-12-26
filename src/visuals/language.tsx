/** Diagrams about how Java and Python run, and how loops, conditions, functions and sequences behave. */
import { FileCode2, FileCog, MonitorCog } from 'lucide-react';
import { motion } from 'motion/react';
import { type ReactNode, useMemo, useState } from 'react';
import type { Loc, ProgLang } from '../content/dsl.ts';
import { useL } from '../lib/i18n.tsx';
import { Arrow, cx } from '../ui/kit.tsx';
import { CodeLines } from '../learn/Code.tsx';
import { Say, Seg, Slider, Stage, StepBar, token, useSteps } from './parts.tsx';

/* ------------------------------------------------------------------ source to running program */
const JAVA_SRC = 'int price = 4;\nint total = price * 3;\nSystem.out.println(total);';
// Printed by: javap -c Main   (JDK 25)
const JAVA_BC = ['iconst_4', 'istore_1', 'iload_1', 'iconst_3', 'imul', 'istore_2', 'getstatic     System.out', 'iload_2', 'invokevirtual println(int)', 'return'];
const PY_SRC = 'price = 4\ntotal = price * 3\nprint(total)';
// Printed by: python -m dis main.py   (CPython 3.14)
const PY_BC = ['LOAD_SMALL_INT   4', 'STORE_NAME       price', 'LOAD_NAME        price', 'LOAD_SMALL_INT   3', 'BINARY_OP        *', 'STORE_NAME       total', 'LOAD_NAME        print', 'PUSH_NULL', 'LOAD_NAME        total', 'CALL             1', 'POP_TOP', 'LOAD_CONST       None', 'RETURN_VALUE'];

function Doc({ on, name, icon, children }: { on: boolean; name: string; icon: ReactNode; children: ReactNode }) {
  return (
    <motion.div animate={{ opacity: on ? 1 : 0.7, y: on ? 0 : 10 }} transition={{ duration: 0.45 }} className={cx('min-w-0 rounded-2xl border bg-black/35 p-3', on ? 'border-tint/45' : 'border-line')}>
      <p dir="ltr" className="mb-2 flex items-center gap-2 font-mono text-sm text-mute">{icon}{name}</p>
      {children}
    </motion.div>
  );
}
const Bytecode = ({ rows, now }: { rows: string[]; now: number }) => (
  <ol dir="ltr" className="scroll-x font-mono text-[0.78rem] leading-[1.62]">{rows.map((r, i) => <li key={i} className={cx('whitespace-pre rounded px-1.5 transition-colors', now === i ? 'bg-tint/30 text-fg' : 'text-mute')}>{r}</li>)}</ol>
);

export function JavaPipeVis() {
  const l = useL();
  const [os, setOs] = useState<'Windows' | 'macOS' | 'Linux'>('Windows');
  const s = useSteps(4, 2300);
  const say: Loc[] = [
    ['You write `Main.java`. It is plain text; no machine can run it yet.', 'تكتب `Main.java`. هو نص عادي لا تستطيع أي آلة تشغيله بعد.'],
    ['**`javac`**, the compiler, checks every type and name. If anything is wrong it stops here and nothing is produced.', '**`javac`** هو المترجم، يفحص كل نوع وكل اسم. إن وجد خطأ توقف هنا ولم يُنتج شيئًا.'],
    ['The result is `Main.class`: **bytecode**, instructions for an imaginary computer called the JVM. This listing is real, printed by `javap -c`.', 'الناتج هو `Main.class`: **بايت كود (bytecode)**، أي تعليمات لحاسوب تخيّلي اسمه JVM. هذه القائمة حقيقية وطبعتها الأداة `javap -c`.'],
    [`The **JVM for ${os}** loads the class and starts carrying out the bytecode. The same \`.class\` file works on all three systems.`, `تحمّل **نسخة JVM الخاصة بـ ${os}** الصنف وتبدأ بتنفيذ البايت كود. ملف \`.class\` نفسه يعمل على الأنظمة الثلاثة.`],
    ['Parts that run very often are translated to real machine code while the program works. This is the **JIT** compiler, and it is why long-running Java programs get fast.', 'الأجزاء التي تتكرر كثيرًا تُترجم إلى لغة الآلة الحقيقية أثناء عمل البرنامج. هذا هو مترجم **JIT**، وبسببه تصبح برامج جافا طويلة التشغيل سريعة.'],
  ];
  return (
    <Stage tint="java" title={['From Main.java to a running program', 'من Main.java إلى برنامج يعمل']} foot={<StepBar s={s} />}>
      <div className="grid gap-3 md:grid-cols-[1.22fr_auto_1.12fr_auto_0.9fr] [--code-size:0.72rem]">
        <Doc on name="Main.java" icon={<FileCode2 size={15} />}><CodeLines bare code={JAVA_SRC} lang="java" /></Doc>
        <div className="grid place-items-center gap-1 text-center text-dim"><motion.span animate={{ color: s.i === 1 ? '#ff9d57' : '#9090a0', scale: s.i === 1 ? 1.12 : 1 }} className="font-mono text-sm">javac</motion.span><Arrow size={20} className="max-md:rotate-90" /></div>
        <Doc on={s.i >= 2} name="Main.class" icon={<FileCog size={15} />}>{s.i >= 2 ? <Bytecode rows={JAVA_BC} now={-1} /> : <div className="h-40" />}</Doc>
        <div className="grid place-items-center gap-1 text-center text-dim"><motion.span animate={{ color: s.i >= 3 ? '#ff9d57' : '#9090a0' }} className="font-mono text-sm">java</motion.span><Arrow size={20} className="max-md:rotate-90" /></div>
        <Doc on={s.i >= 3} name={`JVM · ${os}`} icon={<MonitorCog size={15} />}>
          <div className="grid gap-2">
            <p dir="ltr" className="rounded-lg bg-black/60 px-3 py-2 font-mono text-lg">{s.i >= 3 ? 12 : ''}&nbsp;</p>
            <div className={cx('rounded-xl border p-3 text-sm transition-colors duration-500', s.i >= 4 ? 'border-tint/60 bg-tint/15' : 'border-dashed border-line-2')}><strong>JIT</strong><span className="block text-mute">{l(['bytecode → machine code for this processor', 'بايت كود ← لغة آلة هذا المعالج'])}</span></div>
          </div>
        </Doc>
      </div>
      <div className="mt-5"><Seg label={['Operating system', 'نظام التشغيل']} value={os} onChange={(v) => { setOs(v); if (s.i < 3) s.setI(3); }} options={[{ v: 'Windows', t: 'Windows' }, { v: 'macOS', t: 'macOS' }, { v: 'Linux', t: 'Linux' }]} /></div>
      <Say t={say[s.i]!} className="mt-4" />
    </Stage>
  );
}

export function PythonPipeVis() {
  const l = useL();
  const s = useSteps(PY_BC.length + 2, 950);
  const now = s.i - 3;
  // A real little stack machine: it carries out the bytecode shown next to it.
  const st = useMemo(() => {
    const vars: Record<string, string> = {};
    const stack: string[] = [];
    let out = '';
    for (let k = 0; k <= Math.min(now, PY_BC.length - 1); k++) {
      const [op, arg = ''] = PY_BC[k]!.split(/\s+/);
      if (op === 'LOAD_SMALL_INT' || op === 'LOAD_CONST') stack.push(arg);
      else if (op === 'STORE_NAME') vars[arg] = stack.pop()!;
      else if (op === 'LOAD_NAME') stack.push(arg === 'print' ? 'print' : vars[arg]!);
      else if (op === 'BINARY_OP') stack.push(String(Number(stack.pop()) * Number(stack.pop())));
      else if (op === 'PUSH_NULL') stack.push('NULL');
      else if (op === 'CALL') { out = stack.pop()!; stack.pop(); stack.pop(); stack.push('None'); }
      else if (op === 'POP_TOP' || op === 'RETURN_VALUE') stack.pop();
    }
    return { vars, stack, out };
  }, [now]);
  const say: Loc = s.i === 0 ? ['You write `main.py` and start it with `python main.py`.', 'تكتب `main.py` وتشغّله بالأمر `python main.py`.']
    : s.i === 1 ? ['First Python reads the **whole file** and checks its grammar. A missing bracket anywhere stops it here.', 'أولًا تقرأ بايثون **الملف كله** وتفحص تركيبه. قوس ناقص في أي مكان يوقفها هنا.']
    : s.i === 2 ? ['Then it compiles the text to **bytecode**, in memory. Yes, Python has a compiler too; you just never call it yourself.', 'ثم تترجم النص إلى **بايت كود** في الذاكرة. نعم، لبايثون مترجم أيضًا، لكنك لا تستدعيه بنفسك.']
    : now >= PY_BC.length - 1 ? ['Done. The bytecode of the main file is thrown away. For modules you `import`, Python keeps it in a `__pycache__` folder so the next start is faster.', 'انتهى. يُهمل بايت كود الملف الرئيسي، أما الوحدات التي تستوردها بـ `import` فتحفظ بايثون بايت كودها في مجلد `__pycache__` ليكون التشغيل التالي أسرع.']
    : [`The Python virtual machine carries out one instruction at a time: \`${PY_BC[now]!.replace(/\s+/g, ' ')}\`.`, `تنفّذ آلة بايثون الافتراضية تعليمة واحدة في كل مرة: \`${PY_BC[now]!.replace(/\s+/g, ' ')}\`.`];
  return (
    <Stage tint="python" title={['What happens after “python main.py”', 'ماذا يحدث بعد «python main.py»']} lead={['The instructions in the middle are real: Python 3.14 printed them with its `dis` module.', 'التعليمات في الوسط حقيقية: طبعتها بايثون 3.14 بواسطة الوحدة `dis`.']} foot={<StepBar s={s} />}>
      <div className="grid gap-3 md:grid-cols-[1.02fr_auto_1.1fr_auto_1fr] [--code-size:0.78rem]">
        <Doc on name="main.py" icon={<FileCode2 size={15} />}><div className={cx('rounded-lg transition-colors duration-500', s.i === 1 && 'bg-tint/20')}><CodeLines bare code={PY_SRC} lang="python" /></div></Doc>
        <Arrow size={20} className="place-self-center text-dim max-md:rotate-90" />
        <Doc on={s.i >= 2} name="bytecode" icon={<FileCog size={15} />}>{s.i >= 2 ? <Bytecode rows={PY_BC} now={now} /> : <div className="h-48" />}</Doc>
        <Arrow size={20} className="place-self-center text-dim max-md:rotate-90" />
        <Doc on={s.i >= 3} name="Python VM" icon={<MonitorCog size={15} />}>
          <p className="text-xs text-mute">{l(['Work stack', 'مكدّس العمل'])}</p>
          <div dir="ltr" className="mt-1 flex min-h-24 flex-col-reverse items-stretch gap-1">{st.stack.map((v, i) => <motion.span key={`${i}${v}`} initial={{ y: -14, opacity: 0 }} animate={{ y: 0, opacity: 1 }} className="rounded-md bg-tint/22 px-2 text-center font-mono text-sm">{v}</motion.span>)}</div>
          <p className="mt-3 text-xs text-mute">{l(['Names', 'الأسماء'])}</p>
          <div dir="ltr" className="min-h-12 font-mono text-sm">{Object.entries(st.vars).map(([k, v]) => <div key={k}>{k} = <span className="text-[#ffb985]">{v}</span></div>)}</div>
          <p dir="ltr" className="mt-2 rounded-lg bg-black/60 px-3 py-1.5 font-mono">{st.out}&nbsp;</p>
        </Doc>
      </div>
      <Say t={say} className="mt-5" />
    </Stage>
  );
}

/* ------------------------------------------------------------------ a counting loop */
function Loop({ lang }: { lang: ProgLang }) {
  const l = useL();
  const [from, setFrom] = useState(0);
  const [to, setTo] = useState(5);
  const [by, setBy] = useState(1);
  const vals = useMemo(() => Array.from({ length: Math.max(0, Math.ceil((to - from) / by)) }, (_, i) => from + i * by), [from, to, by]);
  const s = useSteps(vals.length + 1, 850, `${from},${to},${by}`);
  const cur = s.i >= 1 && s.i <= vals.length ? vals[s.i - 1]! : null;
  const over = s.i > vals.length;
  const code = lang === 'python' ? `for i in range(${from}, ${to}${by === 1 ? '' : `, ${by}`}):\n    print(i)` : `for (int i = ${from}; i < ${to}; ${by === 1 ? 'i++' : `i += ${by}`}) {\n    System.out.println(i);\n}`;
  const angle = vals.length ? (Math.min(s.i, vals.length) / vals.length) * 360 : 0;
  const nxt = vals.length ? vals[vals.length - 1]! + by : from;
  return (
    <Stage tint={lang} title={['One lap per value', 'دورة لكل قيمة']} lead={['Change the start, the stop and the step. The stop value itself is never reached.', 'غيّر البداية والنهاية والخطوة. لاحظ أن قيمة النهاية نفسها لا تُستخدم أبدًا.']} foot={<StepBar s={s} />}>
      <div className="mb-5 flex flex-wrap gap-x-6 gap-y-3">
        <Slider label={['Start', 'البداية']} value={from} min={0} max={6} onChange={setFrom} />
        <Slider label={['Stop', 'النهاية']} value={to} min={0} max={12} onChange={setTo} />
        <Slider label={['Step', 'الخطوة']} value={by} min={1} max={4} onChange={setBy} />
      </div>
      <div className="grid items-center gap-5 md:grid-cols-[1.4fr_auto_1fr]">
        <div className="min-w-0 rounded-2xl border border-line bg-black/35"><CodeLines code={code} lang={lang} mark={(n) => (cur !== null && n === 2 ? 'bg-tint/18' : (over || s.i === 0) && n === 1 ? 'bg-tint/18' : undefined)} /></div>
        <div className="relative mx-auto h-40 w-40">
          <svg viewBox="0 0 100 100" className="h-full w-full -rotate-90" aria-hidden="true">
            <circle cx="50" cy="50" r="42" fill="none" stroke="rgb(255 255 255 / 0.1)" strokeWidth="5" />
            <motion.circle cx="50" cy="50" r="42" fill="none" stroke="var(--tint)" strokeWidth="5" strokeLinecap="round" pathLength={1} strokeDasharray="1 1" animate={{ strokeDashoffset: 1 - angle / 360 }} transition={{ duration: 0.5 }} opacity={angle ? 1 : 0} />
          </svg>
          <motion.div className="absolute inset-0" animate={{ rotate: angle }} transition={{ duration: 0.5 }}><span className="absolute left-1/2 top-[3%] h-4 w-4 -translate-x-1/2 rounded-full bg-fg shadow-[0_0_18px_2px_var(--tint)]" /></motion.div>
          <div className="absolute inset-0 grid place-items-center text-center"><span dir="ltr" className="font-mono"><span className="block text-sm text-dim">i</span><motion.span key={cur ?? 'x'} initial={{ y: 8, opacity: 0 }} animate={{ y: 0, opacity: 1 }} className="block text-4xl">{over ? '✓' : cur ?? '–'}</motion.span></span></div>
        </div>
        <div dir="ltr" className="min-h-32 rounded-2xl border border-line bg-black/55 p-4 font-mono">{vals.slice(0, Math.min(s.i, vals.length)).map((v) => <motion.span key={v} initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="me-4 inline-block">{v}</motion.span>)}</div>
      </div>
      <Say className="mt-5" t={!vals.length ? ['The start is already at or past the stop, so the body runs **zero** times. That is allowed, and it is not an error.', 'البداية وصلت إلى النهاية أو تجاوزتها، لذلك يُنفَّذ جسم الحلقة **صفر** مرة. هذا مسموح وليس خطأ.'] : s.i === 0 ? [`The loop will run ${vals.length} times.`, `سيتكرر جسم الحلقة ${vals.length} مرات.`] : over ? [`The next value would be ${nxt}, which is not below ${to}. The loop ends and the program goes on after it.`, `القيمة التالية ستكون ${nxt} وهي ليست أقل من ${to}، فتنتهي الحلقة ويتابع البرنامج ما بعدها.`] : [`Lap ${s.i}: \`i\` is \`${cur}\`, and the indented line runs with that value.`, `الدورة ${s.i}: قيمة \`i\` هي \`${cur}\`، ويُنفَّذ السطر الداخلي بهذه القيمة.`]} />
      <span className="sr-only">{l(['Loop diagram', 'مخطط الحلقة'])}</span>
    </Stage>
  );
}
export const LoopPyVis = () => <Loop lang="python" />;
export const LoopJavaVis = () => <Loop lang="java" />;

/* ------------------------------------------------------------------ choosing a path */
function Condition({ lang }: { lang: ProgLang }) {
  const l = useL();
  const [t, setT] = useState(22);
  const way = t > 30 ? 0 : t > 15 ? 1 : 2;
  const code = lang === 'python'
    ? 'if temp > 30:\n    print("Drink water")\nelif temp > 15:\n    print("Nice weather")\nelse:\n    print("Take a coat")'
    : 'if (temp > 30) {\n    System.out.println("Drink water");\n} else if (temp > 15) {\n    System.out.println("Nice weather");\n} else {\n    System.out.println("Take a coat");\n}';
  const lit = [[1, 2], [1, 3, 4], [1, 3, 5, 6]][way]!;
  const out = ['Drink water', 'Nice weather', 'Take a coat'];
  const Q = ({ on, yes, text }: { on: boolean; yes: boolean; text: string }) => (
    <div className={cx('relative grid h-24 w-32 shrink-0 place-items-center transition-opacity duration-300', !on && 'opacity-60')}>
      <span className={cx('absolute h-[4.4rem] w-[4.4rem] rotate-45 rounded-xl border-2 transition-colors duration-300', on ? 'border-tint bg-tint/18' : 'border-line-2')} />
      <span dir="ltr" className="relative font-mono text-[0.8rem] text-fg">{text}</span>
      {on && <motion.span key={String(yes)} initial={{ scale: 0.5, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} className={cx('absolute -top-1 -end-1 rounded-full px-2 text-xs', yes ? 'bg-ok/20 text-ok' : 'bg-bad/20 text-bad')}>{String(yes)}</motion.span>}
    </div>
  );
  const End = ({ on, i }: { on: boolean; i: number }) => <motion.div animate={{ scale: on ? 1.04 : 1 }} dir="ltr" className={cx('min-w-32 flex-1 rounded-xl border px-3 py-2.5 text-center font-mono text-sm transition-colors duration-300', on ? 'border-tint bg-tint/25 text-fg shadow-[0_0_40px_-10px_var(--tint)]' : 'border-line text-dim')}>{out[i]}</motion.div>;
  const wire = (on: boolean) => <span className={cx('-ms-3.5 h-0.5 min-w-4 flex-1 transition-colors duration-300', on ? 'bg-tint' : 'bg-white/12')} />;
  return (
    <Stage tint={lang} title={['Only one path is taken', 'يُسلك طريق واحد فقط']} lead={['Move the temperature. The questions are asked from the top, and the first “true” wins.', 'حرّك درجة الحرارة. تُطرح الأسئلة من الأعلى، وأول جواب true هو الفائز.']} foot={<Slider label="temp" value={t} min={-5} max={45} onChange={setT} show={`${t}°`} />}>
      <div className="grid items-center gap-6 lg:grid-cols-[1.24fr_1fr]">
        <div className="min-w-0 rounded-2xl border border-line bg-black/35"><CodeLines code={code} lang={lang} mark={(n) => (lit.includes(n) ? 'bg-tint/18' : undefined)} /></div>
        <div dir="ltr" className="grid gap-1.5">
          <div className="flex items-center"><Q on yes={way === 0} text="temp > 30" />{wire(way === 0)}<End on={way === 0} i={0} /></div>
          <div className="flex"><span className={cx('ms-16 h-5 w-0.5', way > 0 ? 'bg-tint' : 'bg-white/12')} /></div>
          <div className="flex items-center"><Q on={way > 0} yes={way === 1} text="temp > 15" />{wire(way === 1)}<End on={way === 1} i={1} /></div>
          <div className="flex items-center"><span className={cx('ms-16 h-8 w-0.5', way === 2 ? 'bg-tint' : 'bg-white/12')} /><span className={cx('h-0.5 flex-1 self-end', way === 2 ? 'bg-tint' : 'bg-white/12')} /><div className="w-[calc(100%-9rem)] min-w-32 translate-y-4"><End on={way === 2} i={2} /></div></div>
        </div>
      </div>
      <Say className="mt-7" t={way === 0 ? ['The first question is true, so its line runs and **the rest is skipped**, even though 15 is also exceeded.', 'السؤال الأول صحيح فيُنفَّذ سطره **ويُتجاهل الباقي**، مع أن الحرارة تجاوزت 15 أيضًا.'] : way === 1 ? ['The first question is false, so the second one is asked. It is true, and the search ends there.', 'السؤال الأول خاطئ فيُطرح الثاني، وهو صحيح، فينتهي البحث هنا.'] : ['Every question was false, so `else` runs. It has no question of its own.', 'كل الأسئلة خاطئة فتُنفَّذ `else`، وليس لها سؤال خاص بها.']} />
      <span className="sr-only">{l(['Decision diagram', 'مخطط اتخاذ القرار'])}</span>
    </Stage>
  );
}
export const ConditionPyVis = () => <Condition lang="python" />;
export const ConditionJavaVis = () => <Condition lang="java" />;

/* ------------------------------------------------------------------ a function call */
function FunctionCall({ lang }: { lang: ProgLang }) {
  const [w, setW] = useState(4);
  const [d, setD] = useState(3);
  const s = useSteps(4, 1500, `${w}${d}`);
  const code = lang === 'python' ? `def area(width, depth):\n    result = width * depth\n    return result\n\nroom = area(${w}, ${d})\nprint(room)` : `static int area(int width, int depth) {\n    int result = width * depth;\n    return result;\n}\n\nint room = area(${w}, ${d});\nSystem.out.println(room);`;
  const call = lang === 'python' ? 5 : 6;
  const line = [call, 1, 2, 3, call + 1][s.i]!;
  const inside = s.i >= 1 && s.i <= 3;
  const slot = (name: string, v: number, show: boolean) => <div className="flex items-center justify-between gap-4 rounded-lg bg-black/40 px-3 py-1.5 font-mono"><span className="text-mute">{name}</span>{show ? <motion.span layoutId={`fn-${lang}-${name}`} className={token}>{v}</motion.span> : <span className="h-9" />}</div>;
  const say: Loc[] = [
    [`The program reaches \`area(${w}, ${d})\`. It pauses here and jumps to the function.`, `يصل البرنامج إلى \`area(${w}, ${d})\`، فيتوقف هنا مؤقتًا ويقفز إلى الدالة.`],
    ['The values in the call (**arguments**) are copied, in order, into the names in the definition (**parameters**).', 'تُنسخ القيم المكتوبة في الاستدعاء (**الوسائط arguments**) بالترتيب إلى الأسماء الموجودة في التعريف (**المُعاملات parameters**).'],
    ['The body runs with those values. `result` exists only inside this call.', 'يُنفَّذ جسم الدالة بهذه القيم. الاسم `result` موجود داخل هذا الاستدعاء فقط.'],
    [`\`return\` ends the function and sends \`${w * d}\` back.`, `تنهي \`return\` الدالة وتعيد \`${w * d}\`.`],
    [`Back where we paused: the whole call is replaced by \`${w * d}\`, which goes into \`room\`. The function’s own variables are gone.`, `عدنا إلى حيث توقفنا: حلّت \`${w * d}\` محل الاستدعاء كله وخُزّنت في \`room\`. أما متغيرات الدالة فقد اختفت.`],
  ];
  return (
    <Stage tint={lang} title={['Values go in, one value comes back', 'تدخل قيم وتعود قيمة واحدة']} foot={<StepBar s={s} go={['Call it', 'استدعِها']} />}>
      <div className="mb-5 flex flex-wrap gap-6"><Slider label="width" value={w} min={1} max={9} onChange={setW} /><Slider label="depth" value={d} min={1} max={9} onChange={setD} /></div>
      <div className="grid gap-5 lg:grid-cols-[1.15fr_1fr]">
        <div className="min-w-0 self-start rounded-2xl border border-line bg-black/35"><CodeLines code={code} lang={lang} mark={(n) => (n === line ? 'bg-tint/22' : undefined)} /></div>
        <div dir="ltr" className="grid gap-3">
          <div className={cx('rounded-2xl border p-4 transition-colors', !inside ? 'border-tint/60 bg-tint/8' : 'border-line')}>
            <p className="mb-2 font-mono text-sm text-mute">{lang === 'python' ? 'main.py' : 'main'}</p>
            {s.i === 0 && <div className="flex gap-2"><motion.span layoutId={`fn-${lang}-width`} className={token}>{w}</motion.span><motion.span layoutId={`fn-${lang}-depth`} className={token}>{d}</motion.span></div>}
            {s.i === 4 && slot('room', w * d, true)}
          </div>
          <motion.div animate={{ opacity: inside ? 1 : 0.82, scale: inside ? 1 : 0.97 }} className={cx('rounded-2xl border p-4 transition-colors', inside ? 'border-tint bg-tint/14 shadow-[0_0_60px_-18px_var(--tint)]' : 'border-dashed border-line-2')}>
            <p className="mb-2 font-mono text-sm text-tint">area()</p>
            <div className="grid gap-1.5">{slot('width', w, inside)}{slot('depth', d, inside)}<div className="flex items-center justify-between gap-4 rounded-lg bg-black/40 px-3 py-1.5 font-mono"><span className="text-mute">result</span>{s.i === 2 || s.i === 3 ? <motion.span initial={{ scale: 0.3 }} animate={{ scale: 1 }} className={token}>{w * d}</motion.span> : <span className="h-9" />}</div></div>
          </motion.div>
        </div>
      </div>
      <Say t={say[s.i]!} className="mt-5" />
    </Stage>
  );
}
export const FunctionPyVis = () => <FunctionCall lang="python" />;
export const FunctionJavaVis = () => <FunctionCall lang="java" />;

/* ------------------------------------------------------------------ positions and slices */
export function SliceVis() {
  const word = 'PYTHON';
  const n = word.length;
  const [a, setA] = useState(1);
  const [b, setB] = useState(4);
  const [st, setSt] = useState(1);
  const idx = Array.from({ length: n }, (_, i) => i).filter((i) => i >= a && i < b && (i - a) % st === 0);
  const res = idx.map((i) => word[i]).join('');
  return (
    <Stage tint="python" title={['Cutting out a piece', 'اقتطاع جزء']} lead={['Positions are counted from 0. Negative positions count from the end. The start is included, the stop is not.', 'تُعدّ المواضع من 0، والمواضع السالبة تُعدّ من النهاية. البداية داخلة والنهاية غير داخلة.']} foot={<><Slider label="start" value={a} min={0} max={n} onChange={setA} /><Slider label="stop" value={b} min={0} max={n} onChange={setB} /><Slider label="step" value={st} min={1} max={3} onChange={setSt} /></>}>
      <div dir="ltr" className="mx-auto max-w-2xl">
        <div className="grid grid-cols-6 gap-1.5 md:gap-2.5">
          {[...word].map((c, i) => {
            const on = idx.includes(i);
            return (
              <div key={i} className="text-center font-mono">
                <span className="text-sm text-mute">{i}</span>
                <motion.div animate={{ y: on ? -6 : 0 }} className={cx('grid aspect-square place-items-center rounded-xl border text-2xl font-semibold transition-colors md:text-4xl', on ? 'border-tint bg-tint/28 text-fg' : 'border-line bg-black/30 text-dim')}>{c}</motion.div>
                <span className="text-sm text-dim">{i - n}</span>
              </div>
            );
          })}
        </div>
        <p className="mt-6 text-center font-mono text-lg md:text-2xl">word[{a}:{b}{st > 1 ? `:${st}` : ''}] <span className="text-dim">→</span> <span className="text-[#96e6b3]">&#39;{res}&#39;</span></p>
      </div>
      <Say className="mx-auto mt-4 text-center" t={b <= a ? ['The stop is not after the start, so nothing is left: an empty string, not an error.', 'النهاية ليست بعد البداية، فلا يبقى شيء: نص فارغ وليس خطأ.'] : [`From position ${a} up to, but not including, position ${b}${st > 1 ? `, taking every ${st === 2 ? 'second' : 'third'} letter` : ''}. ${st === 1 ? `Length: ${b} − ${a} = ${b - a}.` : ''}`, `من الموضع ${a} حتى ما قبل الموضع ${b}${st > 1 ? `، بأخذ حرف كل ${st} مواضع` : ''}. ${st === 1 ? `الطول: ${b} − ${a} = ${b - a}.` : ''}`]} />
    </Stage>
  );
}

/* ------------------------------------------------------------------ type conversion */
// Every result was produced by CPython 3.14; tests/test_visual_data.py checks them again.
export const CONVERT: { src: string; int: string; float: string; str: string; bool: string }[] = [
  { src: '"42"', int: '42', float: '42.0', str: "'42'", bool: 'True' },
  { src: '"3.7"', int: "ValueError: invalid literal for int() with base 10: '3.7'", float: '3.7', str: "'3.7'", bool: 'True' },
  { src: '"hello"', int: "ValueError: invalid literal for int() with base 10: 'hello'", float: "ValueError: could not convert string to float: 'hello'", str: "'hello'", bool: 'True' },
  { src: '3.9', int: '3', float: '3.9', str: "'3.9'", bool: 'True' },
  { src: '0', int: '0', float: '0.0', str: "'0'", bool: 'False' },
  { src: '""', int: "ValueError: invalid literal for int() with base 10: ''", float: "ValueError: could not convert string to float: ''", str: "''", bool: 'False' },
  { src: 'True', int: '1', float: '1.0', str: "'True'", bool: 'True' },
];
export function ConvertVis() {
  const l = useL();
  const [i, setI] = useState(0);
  const [f, setF] = useState<'int' | 'float' | 'str' | 'bool'>('int');
  const row = CONVERT[i]!;
  const r = row[f];
  const bad = r.includes('Error');
  const why: Loc = bad ? ['This text does not look like that kind of number, so Python refuses instead of guessing.', 'هذا النص لا يشبه ذلك النوع من الأعداد، فترفض بايثون بدل أن تخمّن.']
    : f === 'int' && row.src === '3.9' ? ['`int()` cuts off the decimal part. It does not round: 3.9 becomes 3.', 'تقطع `int()` الجزء العشري ولا تقرّب: 3.9 تصبح 3.']
    : f === 'bool' ? (r === 'False' ? ['Zero and empty things count as `False`.', 'الصفر والأشياء الفارغة تُعدّ `False`.'] : ['Anything that is not zero or empty counts as `True`.', 'كل ما ليس صفرًا ولا فارغًا يُعدّ `True`.'])
    : f === 'str' ? ['Anything can become text. The quotes show that it is now a string.', 'يمكن تحويل أي شيء إلى نص. علامتا الاقتباس تدلان على أنه أصبح نصًا.']
    : ['A new value of the requested type. The original is not changed.', 'قيمة جديدة من النوع المطلوب، والقيمة الأصلية لا تتغير.'];
  return (
    <Stage tint="python" title={['The conversion machine', 'آلة التحويل']} lead={['Choose a value and a converter. Some combinations fail, and that is useful to know.', 'اختر قيمة ومُحوِّلًا. بعض التركيبات تفشل، ومن المفيد معرفة ذلك.']}>
      <div className="flex flex-wrap items-center gap-3"><Seg label={['Value', 'القيمة']} value={i} onChange={setI} options={CONVERT.map((c, k) => ({ v: k, t: c.src }))} /></div>
      <div className="mt-3"><Seg label={['Converter', 'المحوّل']} value={f} onChange={setF} options={(['int', 'float', 'str', 'bool'] as const).map((k) => ({ v: k, t: `${k}()` }))} /></div>
      <div dir="ltr" className="mt-6 grid items-center gap-4 rounded-2xl border border-line bg-black/35 p-5 text-center font-mono md:grid-cols-[1fr_auto_1fr]">
        <span className="text-2xl md:text-3xl">{row.src}</span>
        <span className="mx-auto rounded-2xl border border-tint/60 bg-tint/15 px-6 py-3 text-xl text-tint">{f}( )</span>
        <motion.span key={`${i}${f}`} initial={{ opacity: 0, x: -18 }} animate={{ opacity: 1, x: 0 }} className={cx(bad ? 'text-sm text-bad' : 'text-2xl md:text-3xl')}>{r}</motion.span>
      </div>
      <Say t={why} className="mt-4" />
      <span className="sr-only">{l(['Result', 'النتيجة'])}: {r}</span>
    </Stage>
  );
}
