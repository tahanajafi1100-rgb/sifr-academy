/** Diagrams about programs: what they are, how they are translated, how they go wrong. */
import { Bot, Bug, Circle, CornerUpLeft, CornerUpRight, Flag, Folder, MoveUp, Play, RotateCcw, Shuffle, Trash2, TriangleAlert } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { type ReactNode, useEffect, useMemo, useRef, useState } from 'react';
import type { Loc } from '../content/dsl.ts';
import { useL } from '../lib/i18n.tsx';
import { Arrow, cx, off } from '../ui/kit.tsx';
import { Say, Seg, Stage, Station, StepBar, useSteps } from './parts.tsx';

/* ------------------------------------------------------------------ give orders to a robot */
type Cmd = 'F' | 'L' | 'R' | 'FFF';
const CMD: Record<Cmd, { t: Loc; icon: ReactNode }> = {
  F: { t: ['Forward', 'إلى الأمام'], icon: <MoveUp size={16} /> },
  L: { t: ['Turn left', 'انعطف يسارًا'], icon: <CornerUpLeft size={16} /> },
  R: { t: ['Turn right', 'انعطف يمينًا'], icon: <CornerUpRight size={16} /> },
  FFF: { t: ['Forward, 3 times', 'إلى الأمام 3 مرات'], icon: <><MoveUp size={16} />×3</> },
};
interface Level { size: number; from: [number, number, number]; to: [number, number]; walls: [number, number][]; max: number; cmds: Cmd[]; tip: Loc }
const LEVELS: Level[] = [
  { size: 4, from: [0, 3, 0], to: [2, 1], walls: [[1, 3], [0, 1]], max: 8, cmds: ['F', 'L', 'R'], tip: ['Bring the robot to the flag. Build the whole list first, then run it.', 'أوصل الروبوت إلى العلم. اكتب القائمة كاملة أولًا ثم شغّلها.'] },
  { size: 5, from: [0, 4, 0], to: [3, 1], walls: [[1, 3], [1, 2], [2, 4], [4, 1]], max: 5, cmds: ['F', 'L', 'R', 'FFF'], tip: ['Only five instructions fit this time. “3 times” does the work of three.', 'لا يتسع البرنامج هذه المرة لأكثر من خمس تعليمات. «3 مرات» تغني عن ثلاث.'] },
];
const DIR: [number, number][] = [[0, -1], [1, 0], [0, 1], [-1, 0]];
export function RobotVis() {
  const l = useL();
  const [lv, setLv] = useState(0);
  const L = LEVELS[lv]!;
  const [prog, setProg] = useState<{ id: number; c: Cmd }[]>([]);
  const made = useRef(0);
  const [pos, setPos] = useState(L.from);
  const [at, setAt] = useState(-1);
  const [end, setEnd] = useState<'' | 'won' | 'wall' | 'stop'>('');
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  useEffect(() => () => clearTimeout(timer.current), []);
  const reset = (n = lv, clear = false) => {
    clearTimeout(timer.current);
    setPos(LEVELS[n]!.from);
    setAt(-1);
    setEnd('');
    if (clear) setProg([]);
  };
  const go = () => {
    reset();
    const flat = prog.flatMap(({ c }, i) => (c === 'FFF' ? (['F', 'F', 'F'] as const).map((f) => [f, i] as const) : [[c, i] as const]));
    let p = L.from;
    const step = (k: number) => {
      if (k >= flat.length) {
        setAt(-1);
        setEnd(p[0] === L.to[0] && p[1] === L.to[1] ? 'won' : 'stop');
        return;
      }
      const [c, i] = flat[k]!;
      setAt(i);
      if (c === 'F') {
        const [dx, dy] = DIR[((p[2] % 4) + 4) % 4]!;
        const [nx, ny] = [p[0] + dx, p[1] + dy];
        if (nx < 0 || ny < 0 || nx >= L.size || ny >= L.size || L.walls.some(([x, y]) => x === nx && y === ny)) return setEnd('wall');
        p = [nx, ny, p[2]];
      } else p = [p[0], p[1], p[2] + (c === 'L' ? -1 : 1)];
      setPos(p);
      timer.current = setTimeout(() => step(k + 1), 520);
    };
    timer.current = setTimeout(() => step(0), 350);
  };
  const running = at >= 0 && !end;
  const cell = 100 / L.size;
  const result: Record<typeof end, Loc> = {
    '': ['Press a command to add it to your program. Press it in the list to take it out again.', 'اضغط على أمر لإضافته إلى برنامجك، واضغط عليه داخل القائمة لحذفه.'],
    won: ['It worked. You wrote a **program**: a list of small, exact instructions, carried out in order.', 'نجحت. لقد كتبت **برنامجًا**: قائمة تعليمات صغيرة ودقيقة تُنفَّذ بالترتيب.'],
    wall: ['Bump. The robot is not wrong: it did exactly what the list says. Find the instruction to change.', 'اصطدم. الروبوت لم يخطئ، بل نفّذ القائمة حرفيًا. ابحث عن التعليمة التي يجب تغييرها.'],
    stop: ['The list ended and the robot is not at the flag. It never guesses what you meant.', 'انتهت القائمة ولم يصل الروبوت إلى العلم. إنه لا يخمّن أبدًا ما كنت تقصده.'],
  };
  return (
    <Stage tint="fundamentals" title={['Program a robot', 'برمج روبوتًا']} lead={L.tip} foot={<>
      <button type="button" className="btn btn-main btn-sm" onClick={go} {...off(!prog.length || running)}><Play size={15} aria-hidden="true" />{l(['Run the program', 'شغّل البرنامج'])}</button>
      <button type="button" className="btn btn-soft btn-sm" onClick={() => reset(lv, true)} {...off(!prog.length)}><Trash2 size={15} aria-hidden="true" />{l(['Clear', 'امسح'])}</button>
      <div className="ms-auto"><Seg label={['Level', 'المستوى']} value={lv} onChange={(v) => { setLv(v); reset(v, true); }} options={[{ v: 0, t: ['Level 1', 'المستوى 1'] }, { v: 1, t: ['Level 2', 'المستوى 2'] }]} /></div>
    </>}>
      <div className="grid gap-6 md:grid-cols-[minmax(0,20rem)_1fr]">
        <div dir="ltr" className="relative mx-auto aspect-square w-full max-w-80 overflow-hidden rounded-2xl border border-line-2 bg-black/40" style={{ backgroundImage: 'linear-gradient(rgb(255 255 255 / 0.07) 1px, transparent 1px), linear-gradient(90deg, rgb(255 255 255 / 0.07) 1px, transparent 1px)', backgroundSize: `${cell}% ${cell}%`, backgroundPosition: '-1px -1px' }}>
          {L.walls.map(([x, y], i) => <span key={i} className="absolute rounded-xl bg-white/12" style={{ left: `${x * cell + 1.5}%`, top: `${y * cell + 1.5}%`, width: `${cell - 3}%`, height: `${cell - 3}%` }} />)}
          <span className="absolute grid place-items-center text-orange" style={{ left: `${L.to[0] * cell}%`, top: `${L.to[1] * cell}%`, width: `${cell}%`, height: `${cell}%` }}><Flag size={30} aria-hidden="true" /></span>
          <motion.span className="absolute grid place-items-center text-tint" style={{ width: `${cell}%`, height: `${cell}%` }} animate={{ left: `${pos[0] * cell}%`, top: `${pos[1] * cell}%`, rotate: pos[2] * 90, x: end === 'wall' ? [0, 7, -5, 3, 0] : 0 }} transition={{ duration: 0.4 }}>
            <span className="relative grid h-3/4 w-3/4 place-items-center rounded-2xl bg-tint/25 shadow-[0_0_34px_-4px_var(--tint)]"><Bot size={30} aria-hidden="true" /><span className="absolute -top-1.5 h-0 w-0 border-x-[7px] border-b-[9px] border-x-transparent border-b-tint" /></span>
          </motion.span>
        </div>
        <div className="flex flex-col gap-4">
          <div className="flex flex-wrap gap-2">
            {L.cmds.map((c) => <button key={c} type="button" className="btn btn-tint btn-sm" onClick={() => { const id = made.current++; reset(); setProg((list) => [...list, { id, c }]); }} {...off(running || prog.length >= L.max)}>{CMD[c].icon}{l(CMD[c].t)}</button>)}
          </div>
          <div className="min-h-36 flex-1 rounded-2xl border border-line bg-black/30 p-3">
            <p className="mb-2 text-sm text-dim">{l([`Your program (${prog.length} of ${L.max})`, `برنامجك (${prog.length} من ${L.max})`])}</p>
            <ol className="flex flex-wrap gap-2">
              <AnimatePresence initial={false}>
                {prog.map(({ id, c }, i) => (
                  <motion.li key={id} layout initial={{ scale: 0.7, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} exit={{ scale: 0.7, opacity: 0 }}>
                    <button type="button" onClick={() => { reset(); setProg((list) => list.filter((x) => x.id !== id)); }} {...off(running)} title={l(['Remove', 'احذف'])} className={cx('flex min-h-10 items-center gap-1.5 rounded-lg border px-2.5 text-sm transition-colors', at === i ? (end === 'wall' ? 'border-bad bg-bad/20' : 'border-tint bg-tint/30') : 'border-line-2 bg-slate')}>
                      <span className="text-dim">{i + 1}</span>{CMD[c].icon}<span className="sr-only">{l(CMD[c].t)}</span>
                    </button>
                  </motion.li>
                ))}
              </AnimatePresence>
            </ol>
          </div>
          <Say t={result[end]} className={cx(end === 'won' && 'text-ok')} />
        </div>
      </div>
    </Stage>
  );
}

/* ------------------------------------------------------------------ from human to machine */
const SPOKEN: { name: Loc; code: Loc | string; say: Loc }[] = [
  { name: ['Human language', 'لغة البشر'], code: ['Add two and three.', 'اجمع اثنين وثلاثة.'], say: ['Easy for you, but full of double meanings. A machine cannot follow it reliably.', 'سهلة عليك، لكنها مليئة بالمعاني المزدوجة، ولا تستطيع الآلة اتباعها بدقة.'] },
  { name: ['High-level language', 'لغة عالية المستوى'], code: '2 + 3', say: ['Python and Java both accept exactly this. Close to maths and English, yet with one exact meaning.', 'تقبل بايثون وجافا هذا كما هو. قريب من الرياضيات والإنجليزية، لكن له معنى واحد دقيق.'] },
  { name: ['Assembly', 'لغة التجميع (Assembly)'], code: 'mov eax, 2\nadd eax, 3', say: ['One line per processor step: put 2 in the register `eax`, then add 3 to it. This is for x86 processors, used in most PCs.', 'سطر لكل خطوة من خطوات المعالج: ضع 2 في المسجّل `eax` ثم أضف إليه 3. هذه لمعالجات x86 المستخدمة في معظم الحواسيب الشخصية.'] },
  { name: ['Machine code', 'لغة الآلة'], code: '10111000 00000010 00000000 00000000 00000000\n10000011 11000000 00000011', say: ['The same two steps as the processor receives them: only bits. Nobody wants to write this by hand.', 'الخطوتان نفساهما كما يستقبلهما المعالج: بتات فقط. لا أحد يريد كتابة هذا بيده.'] },
];
export function LanguagesVis() {
  const l = useL();
  const [i, setI] = useState(1);
  const s = SPOKEN[i]!;
  return (
    <Stage tint="fundamentals" title={['One idea, four languages', 'فكرة واحدة بأربع لغات']} lead={['Move from people towards the machine.', 'انتقل من لغة البشر نحو لغة الآلة.']}>
      <input dir="ltr" type="range" min={0} max={3} value={i} onChange={(e) => setI(Number(e.target.value))} aria-label={l(['Distance from human language', 'البعد عن لغة البشر'])} aria-valuetext={l(s.name)} className="w-full accent-[var(--tint)]" />
      <div dir="ltr" className="mt-1 grid grid-cols-4 text-center text-[0.8rem] md:text-sm">{SPOKEN.map((x, k) => <button key={k} type="button" onClick={() => setI(k)} className={cx('py-1 transition-colors first:text-start last:text-end', i === k ? 'text-fg' : 'text-dim')}>{l(x.name)}</button>)}</div>
      <div className="mt-5 grid min-h-36 place-items-center rounded-2xl border border-line bg-black/35 p-5">
        <AnimatePresence mode="wait">
          <motion.pre key={i} initial={{ opacity: 0, filter: 'blur(8px)', scale: 0.97 }} animate={{ opacity: 1, filter: 'blur(0px)', scale: 1 }} exit={{ opacity: 0, filter: 'blur(8px)' }} transition={{ duration: 0.25 }} dir="auto" className={cx('whitespace-pre-wrap text-center', i === 0 ? 'font-sans text-3xl' : i === 3 ? 'text-sm md:text-lg' : 'text-2xl md:text-3xl')}>{l(s.code)}</motion.pre>
        </AnimatePresence>
      </div>
      <Say t={s.say} className="mt-4" />
    </Stage>
  );
}

/* ------------------------------------------------------------------ parts of a source file */
type Part = 'comment' | 'name' | 'symbol' | 'value' | 'keyword' | 'call';
const PARTS: Record<Part, { t: Loc; say: Loc; c: string }> = {
  comment: { t: ['Comment', 'تعليق'], c: '#8a8a9b', say: ['A note for people. The computer skips it completely.', 'ملاحظة للبشر، يتجاهلها الحاسوب تمامًا.'] },
  name: { t: ['Name', 'اسم'], c: '#f3f3f6', say: ['A word the programmer invented to refer to a value. It could just as well be `cost`.', 'كلمة اختارها المبرمج ليشير بها إلى قيمة. كان يمكن أن تكون `cost` مثلًا.'] },
  symbol: { t: ['Symbol', 'رمز'], c: '#c3c3d1', say: ['Small marks with an exact job: `=` stores, `*` multiplies, brackets and colons group things.', 'علامات صغيرة لكل منها وظيفة دقيقة: `=` تخزّن و`*` تضرب، والأقواس والنقطتان تجمع الأشياء معًا.'] },
  value: { t: ['Value', 'قيمة'], c: '#ffb985', say: ['A piece of data written directly in the code: a number, or text between quotes.', 'معلومة مكتوبة مباشرة في الشيفرة: عدد، أو نص بين علامتي اقتباس.'] },
  keyword: { t: ['Keyword', 'كلمة محجوزة'], c: '#b9a7ff', say: ['A word that belongs to the language and always means the same thing. You cannot use it as a name.', 'كلمة تملكها اللغة ومعناها ثابت دائمًا، ولا يمكنك استخدامها كاسم.'] },
  call: { t: ['Action', 'فعل'], c: '#8ab4ff', say: ['Runs something ready-made. Here: “show this on the screen”.', 'ينفّذ شيئًا جاهزًا. هنا: «اعرض هذا على الشاشة».'] },
};
const SOURCE: [string, Part | ''][][] = [
  [['# work out the bill', 'comment']],
  [['price', 'name'], [' ', ''], ['=', 'symbol'], [' ', ''], ['4', 'value']],
  [['total', 'name'], [' ', ''], ['=', 'symbol'], [' ', ''], ['price', 'name'], [' ', ''], ['*', 'symbol'], [' ', ''], ['3', 'value']],
  [['if', 'keyword'], [' ', ''], ['total', 'name'], [' ', ''], ['>', 'symbol'], [' ', ''], ['10', 'value'], [':', 'symbol']],
  [['    ', ''], ['print', 'call'], ['(', 'symbol'], ['"Free delivery"', 'value'], [')', 'symbol']],
];
export function SourceVis() {
  const l = useL();
  const [on, setOn] = useState<Part>('name');
  return (
    <Stage tint="fundamentals" title={['What is written in a source file?', 'ماذا يُكتب في ملف الشيفرة؟']} lead={['Tap any word in the code, or choose a kind of word below. You do not need to understand the program yet.', 'اضغط على أي كلمة في الشيفرة، أو اختر نوعًا من الأسفل. لا يلزمك فهم البرنامج الآن.']}>
      <div dir="ltr" className="scroll-x rounded-2xl border border-line bg-black/40 p-4 font-mono text-[1rem] leading-9 md:text-xl md:leading-[2.6rem]">
        <p className="mb-1 font-sans text-xs text-dim">bill.py</p>
        {SOURCE.map((ln, i) => (
          <div key={i} className="flex whitespace-pre"><span className="w-8 select-none text-[#7e7e8e]">{i + 1}</span>
            {ln.map(([s, k], j) => k ? <button key={j} type="button" onClick={() => setOn(k)} className="rounded-md px-0.5 transition-[background-color,box-shadow] duration-200" style={{ color: PARTS[k].c, background: on === k ? 'rgb(255 255 255 / 0.12)' : undefined, boxShadow: on === k ? `0 0 0 1.5px ${PARTS[k].c}` : undefined }}>{s}</button> : <span key={j}>{s}</span>)}
          </div>
        ))}
      </div>
      <div className="mt-4 flex flex-wrap gap-2">{(Object.keys(PARTS) as Part[]).map((k) => <button key={k} type="button" className="chip" aria-pressed={on === k} onClick={() => setOn(k)}><span className="h-2.5 w-2.5 rounded-full shadow-[0_0_0_1px_rgb(0_0_0/0.45)]" style={{ background: PARTS[k].c }} />{l(PARTS[k].t)}</button>)}</div>
      <Say t={PARTS[on].say} className="mt-4" />
    </Stage>
  );
}

/* ------------------------------------------------------------------ an algorithm at work */
const draw = () => Array.from({ length: 7 }, () => 1 + Math.floor(Math.random() * 98));
export function AlgorithmVis() {
  const l = useL();
  const [nums, setNums] = useState([31, 58, 12, 77, 40, 83, 65]);
  const s = useSteps(nums.length, 1000, nums.join());
  const best = s.i === 0 ? null : Math.max(...nums.slice(0, s.i));
  const cur = s.i ? nums[s.i - 1]! : null;
  const before = s.i > 1 ? Math.max(...nums.slice(0, s.i - 1)) : null;
  const say: Loc = s.i === 0 ? ['You may look at one card at a time. How would you find the largest number and be certain?', 'يمكنك كشف بطاقة واحدة في كل مرة. كيف تجد أكبر عدد وتكون متأكدًا؟']
    : s.i === 1 ? [`**Step 1.** Take the first card: \`${cur}\` is the largest so far.`, `**الخطوة 1.** خذ البطاقة الأولى: \`${cur}\` هو الأكبر حتى الآن.`]
    : cur! > before! ? [`**Step 2.** Is \`${cur}\` larger than \`${before}\`? Yes, so remember \`${cur}\` instead.`, `**الخطوة 2.** هل \`${cur}\` أكبر من \`${before}\`؟ نعم، فتذكّر \`${cur}\` بدلًا منه.`]
    : [`**Step 2.** Is \`${cur}\` larger than \`${before}\`? No, so keep \`${before}\`.`, `**الخطوة 2.** هل \`${cur}\` أكبر من \`${before}\`؟ لا، فاحتفظ بـ \`${before}\`.`];
  const end: Loc = [`No cards left, so the answer is certain: \`${best}\`. The same steps work for seven cards or seven million.`, `لم تبقَ بطاقات، فالجواب مؤكد: \`${best}\`. الخطوات نفسها تنجح مع سبع بطاقات أو سبعة ملايين.`];
  return (
    <Stage tint="fundamentals" title={['Find the largest number', 'جد أكبر عدد']} foot={<><StepBar s={s} /><button type="button" className="btn btn-soft btn-sm" onClick={() => setNums(draw())}><Shuffle size={15} aria-hidden="true" />{l(['New numbers', 'أعداد جديدة'])}</button></>}>
      <div dir="ltr" className="grid grid-cols-7 gap-1.5 md:gap-3" style={{ perspective: 800 }}>
        {nums.map((n, i) => {
          const open = i < s.i;
          return (
            <motion.div key={i} animate={{ rotateY: open ? 0 : 180, y: i === s.i - 1 ? -10 : 0 }} transition={{ duration: 0.5 }} className={cx('grid aspect-[3/4] place-items-center rounded-xl border text-xl font-semibold tabular-nums md:text-3xl', open ? (n === best ? 'border-tint bg-tint/25 text-fg' : 'border-line bg-white/5 text-dim') : 'border-line-2 bg-gradient-to-br from-[#26263a] to-[#14141d]')} style={{ transformStyle: 'preserve-3d' }}>
              {open ? n : <span className="sr-only">{l(['face down', 'مقلوبة'])}</span>}
            </motion.div>
          );
        })}
      </div>
      <div className="mt-6 flex items-center gap-4 rounded-2xl border border-line bg-black/30 px-5 py-3">
        <span className="text-mute">{l(['Largest so far', 'الأكبر حتى الآن'])}</span>
        <motion.span key={best} initial={{ scale: 1.5 }} animate={{ scale: 1 }} className="font-mono text-3xl font-semibold">{best ?? '?'}</motion.span>
      </div>
      <Say t={s.i === s.last ? end : say} className="mt-4" />
    </Stage>
  );
}

/* ------------------------------------------------------------------ compiler and interpreter */
const GOOD = ['show "Hello"', 'show 2 + 3', 'show "Nearly done"', 'show "Bye"'];
const OUT = ['Hello', '5', 'Nearly done', 'Bye'];
function useTranslator(mode: 'compiler' | 'interpreter', broken: boolean) {
  return useMemo(() => {
    type S = { line: number; done: number; file: number; out: number; err: boolean; say: Loc };
    const n = GOOD.length;
    const list: S[] = [{ line: -1, done: 0, file: 0, out: 0, err: false, say: ['The program is only text so far.', 'البرنامج حتى الآن مجرد نص.'] }];
    if (mode === 'compiler') {
      for (let i = 0; i < n; i++) list.push({ line: i, done: i + 1, file: broken ? 0 : i + 1, out: 0, err: false, say: [`The compiler reads and checks line ${i + 1}. Nothing runs yet.`, `يقرأ المترجم السطر ${i + 1} ويفحصه. لم يُنفَّذ أي شيء بعد.`] });
      if (broken) list.push({ line: 2, done: n, file: 0, out: 0, err: true, say: ['The compiler found a mistake on line 3 and refuses to produce a program. The user never sees a half-working one.', 'وجد المترجم خطأ في السطر 3 فرفض إنتاج البرنامج. لن يرى المستخدم برنامجًا نصفه يعمل.'] });
      else {
        list.push({ line: -1, done: n, file: n, out: 0, err: false, say: ['The whole program is now translated and saved as a new file. The original text is no longer needed to run it.', 'تُرجم البرنامج كاملًا وحُفظ في ملف جديد، ولم يعد النص الأصلي مطلوبًا لتشغيله.'] });
        list.push({ line: -1, done: n, file: n, out: n, err: false, say: ['Now it runs, as often as you like, without translating again.', 'والآن يعمل البرنامج كلما أردت دون ترجمة جديدة.'] });
      }
    } else
      for (let i = 0; i < n; i++) {
        const bad = broken && i === 2;
        list.push({ line: i, done: i + 1, file: 0, out: i, err: bad, say: bad ? ['The interpreter reaches line 3, does not understand it, and stops. Lines 1 and 2 have already run.', 'وصل المفسّر إلى السطر 3 فلم يفهمه وتوقف. السطران 1 و2 كانا قد نُفِّذا فعلًا.'] : [`The interpreter reads line ${i + 1}…`, `يقرأ المفسّر السطر ${i + 1}…`] });
        if (bad) break;
        list.push({ line: i, done: i + 1, file: 0, out: i + 1, err: false, say: [`…and carries it out straight away: \`${OUT[i]}\`.`, `…وينفّذه فورًا: \`${OUT[i]}\`.`] });
      }
    return list;
  }, [mode, broken]);
}
function Translator({ start }: { start: 'compiler' | 'interpreter' }) {
  const l = useL();
  const [mode, setMode] = useState(start);
  const [broken, setBroken] = useState(false);
  const states = useTranslator(mode, broken);
  const s = useSteps(states.length - 1, 1250, `${mode}${broken}`);
  const st = states[Math.min(s.i, states.length - 1)]!;
  const lines = GOOD.map((g, i) => (broken && i === 2 ? 'shwo "Nearly done"' : g));
  return (
    <Stage tint="fundamentals" title={mode === 'compiler' ? ['A compiler translates everything first', 'المترجم يترجم كل شيء أولًا'] : ['An interpreter reads and acts, line after line', 'المفسّر يقرأ وينفّذ سطرًا بعد سطر']} lead={['Use the switch to put a mistake on line 3, then watch how each one reacts.', 'استخدم المفتاح لوضع خطأ في السطر 3، ثم شاهد كيف يتصرف كل منهما.']} foot={<StepBar s={s} />}>
      <div className="mb-5 flex flex-wrap items-center gap-3">
        <Seg label={['Translator', 'المترجم']} value={mode} onChange={setMode} options={[{ v: 'compiler', t: ['Compiler', 'مترجم (Compiler)'] }, { v: 'interpreter', t: ['Interpreter', 'مفسّر (Interpreter)'] }]} />
        <button type="button" role="switch" aria-checked={broken} onClick={() => setBroken(!broken)} className={cx('chip', broken && 'border-bad/50 text-bad')}><Bug size={15} aria-hidden="true" />{broken ? l(['Mistake on line 3', 'يوجد خطأ في السطر 3']) : l(['Add a mistake on line 3', 'ضع خطأ في السطر 3'])}</button>
      </div>
      <div className={cx('grid gap-3', mode === 'compiler' ? 'md:grid-cols-[1.25fr_auto_1fr_auto_1fr]' : 'md:grid-cols-[1.25fr_auto_1fr]')}>
        <div className="rounded-2xl border border-line bg-black/30 p-3">
          <p className="mb-2 text-sm text-mute">{l(['Source code', 'الشيفرة المصدرية'])}</p>
          <div dir="ltr" className="font-mono text-[0.92rem]">
            {lines.map((c, i) => <motion.div key={i} animate={{ backgroundColor: st.line === i ? (st.err ? 'rgba(255,125,134,0.2)' : 'rgba(169,147,255,0.25)') : 'rgba(0,0,0,0)' }} className="flex gap-3 rounded-lg px-2 py-1"><span className="text-mute">{i + 1}</span><span className={cx(broken && i === 2 && 'underline decoration-bad decoration-wavy underline-offset-4')}>{c}</span></motion.div>)}
          </div>
        </div>
        <Arrow size={20} className="hidden self-center text-dim md:block" />
        {mode === 'compiler' && <>
          <Station icon={null} name={['Translated file', 'الملف المُترجَم']} on={st.file > 0}>
            <div dir="ltr" className="grid gap-1.5 font-mono text-xs text-mute">{['0100 1011 0010', '1101 0010 0110', '0110 1100 1001', '1010 0101 1110'].slice(0, st.file).map((b, i) => <motion.span key={i} initial={{ opacity: 0, x: -16 }} animate={{ opacity: 1, x: 0 }}>{b}</motion.span>)}</div>
          </Station>
          <Arrow size={20} className="hidden self-center text-dim md:block" />
        </>}
        <div className="min-h-32 rounded-2xl border border-line bg-black/55 p-3.5">
          <p className="mb-1.5 text-sm text-mute">{l(['Screen', 'الشاشة'])}</p>
          <div dir="ltr" className="font-mono text-[0.95rem]">{OUT.slice(0, st.out).map((o, i) => <motion.div key={i} initial={{ opacity: 0 }} animate={{ opacity: 1 }}>{o}</motion.div>)}</div>
          {st.err && <p className="mt-1 flex items-center gap-2 text-sm text-bad"><TriangleAlert size={15} aria-hidden="true" />{l(['Line 3: what is “shwo”?', 'السطر 3: ما معنى “shwo”؟'])}</p>}
        </div>
      </div>
      <Say t={st.say} className="mt-5" />
    </Stage>
  );
}
export const CompilerVis = () => <Translator start="compiler" />;
export const InterpreterVis = () => <Translator start="interpreter" />;

/* ------------------------------------------------------------------ a named box */
const ACTIONS: { code: string; f: (v: number | null) => number | null; say: (was: number | null, now: number | null) => Loc }[] = [
  { code: 'age = 20', f: () => 20, say: (was) => (was === null ? ['A box appears, gets the label `age`, and `20` goes in.', 'يظهر صندوق عليه الاسم `age` وتوضع فيه القيمة `20`.'] : [`\`20\` goes in and \`${was}\` is gone. The label stays the same.`, `توضع \`20\` وتختفي \`${was}\`، ويبقى الاسم كما هو.`]) },
  { code: 'age = 35', f: () => 35, say: (was) => (was === null ? ['A box appears, gets the label `age`, and `35` goes in.', 'يظهر صندوق عليه الاسم `age` وتوضع فيه القيمة `35`.'] : [`The old value \`${was}\` is replaced by \`35\`. A variable holds one value at a time.`, `استُبدلت القيمة القديمة \`${was}\` بـ \`35\`. يحمل المتغير قيمة واحدة في كل لحظة.`]) },
  { code: 'age = age + 1', f: (v) => (v === null ? null : v + 1), say: (was, now) => (was === null ? ['There is no `age` yet, so the computer cannot read it. Store a value first.', 'لا يوجد `age` بعد، فلا يستطيع الحاسوب قراءته. خزّن قيمة أولًا.'] : [`Right side first: read \`age\` (\`${was}\`), add 1, get \`${now}\`. Then store that in \`age\`.`, `يُحسب الطرف الأيمن أولًا: اقرأ \`age\` وقيمته \`${was}\`، أضف 1 لتحصل على \`${now}\`، ثم خزّن الناتج في \`age\`.`]) },
];
export function VariableVis() {
  const l = useL();
  const [v, setV] = useState<number | null>(null);
  const [log, setLog] = useState<{ code: string; say: Loc; n: number } | null>(null);
  return (
    <Stage tint="fundamentals" title={['A variable is a labelled box', 'المتغير صندوق عليه اسم']} lead={['Run the lines in any order and watch the box.', 'نفّذ الأسطر بأي ترتيب وراقب الصندوق.']} foot={<>
      {ACTIONS.map((a) => <button key={a.code} type="button" className="btn btn-tint btn-sm ltr font-mono" onClick={() => { const now = a.f(v); setLog({ code: a.code, say: a.say(v, now), n: (log?.n ?? 0) + 1 }); setV(now); }}>{a.code}</button>)}
      <button type="button" className="btn btn-soft btn-sm ms-auto" onClick={() => { setV(null); setLog(null); }}><RotateCcw size={15} aria-hidden="true" />{l(['Start over', 'من البداية'])}</button>
    </>}>
      <div dir="ltr" className="grid min-h-56 place-items-center">
        <AnimatePresence>
          {v === null ? <motion.p key="none" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="text-dim" dir="auto">{l(['No box yet', 'لا يوجد صندوق بعد'])}</motion.p> : (
            <motion.div key="box" initial={{ scale: 0.5, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} transition={{ type: 'spring', stiffness: 260, damping: 18 }} className="relative">
              <span className="absolute -top-4 start-5 z-10 rounded-md bg-tint px-3 py-0.5 font-mono font-semibold text-void">age</span>
              <div className="grid h-40 w-56 place-items-center overflow-hidden rounded-3xl border-2 border-tint/70 bg-gradient-to-b from-tint/20 to-tint/5 shadow-[inset_0_18px_40px_-10px_#000]">
                <AnimatePresence mode="popLayout"><motion.span key={`${v}-${log?.n}`} initial={{ y: -90, opacity: 0 }} animate={{ y: 0, opacity: 1 }} exit={{ y: 70, opacity: 0, scale: 0.6 }} transition={{ type: 'spring', stiffness: 190, damping: 18 }} className="text-6xl font-semibold tabular-nums">{v}</motion.span></AnimatePresence>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
      <Say t={log?.say ?? ['Press a line below. `=` does not mean “equals” here: it means “store the right side under the name on the left”.', 'اضغط على أحد الأسطر بالأسفل. العلامة `=` لا تعني هنا «يساوي»، بل «خزّن ما على اليمين تحت الاسم الذي على اليسار».']} className="mt-3" />
    </Stage>
  );
}

/* ------------------------------------------------------------------ a bug that hides */
export function BugVis() {
  const l = useL();
  const [fixed, setFixed] = useState(false);
  const [n, setN] = useState(1);
  const CASES: [number, number][] = [[2, 2], [5, 3], [10, 1], [4, 0]];
  const calc = (p: number, q: number) => (fixed ? p * q : p + q);
  const shown = CASES.slice(0, n);
  const bad = shown.filter(([p, q]) => calc(p, q) !== p * q).length;
  return (
    <Stage tint="fundamentals" title={['A bug that hides', 'خطأ يختبئ']} lead={['This shop program should multiply the price by the quantity. The first test passes. Is it correct?', 'يفترض أن يضرب برنامج المتجر السعر في الكمية. الاختبار الأول ناجح، فهل البرنامج صحيح؟']} foot={<>
      <button type="button" className="btn btn-main btn-sm" onClick={() => setN(n + 1)} {...off(n >= CASES.length)}>{l(['Try another case', 'جرّب حالة أخرى'])}</button>
      <button type="button" className="btn btn-tint btn-sm" onClick={() => setFixed(!fixed)} {...off(n < 2)}>{fixed ? l(['Put the bug back', 'أعد الخطأ']) : l(['Fix the code', 'أصلح الشيفرة'])}</button>
    </>}>
      <div dir="ltr" className="rounded-2xl border border-line bg-black/40 px-5 py-4 font-mono text-lg">total = price <motion.span key={String(fixed)} initial={{ scale: 1.8 }} animate={{ scale: 1 }} className={cx('inline-block font-bold', fixed ? 'text-ok' : n > 1 ? 'text-bad' : '')}>{fixed ? '*' : '+'}</motion.span> quantity</div>
      <div className="scroll-x mt-4">
        <table className="w-full min-w-[26rem] text-center">
          <thead className="text-sm text-mute"><tr>{([['price', 'السعر'], ['quantity', 'الكمية'], ['should be', 'المتوقع'], ['program says', 'نتيجة البرنامج'], ['test', 'الاختبار']] as Loc[]).map((t, i) => <th key={i} scope="col" className="pb-2 font-normal">{l(t)}</th>)}</tr></thead>
          <tbody className="font-mono">
            {shown.map(([p, q], i) => {
              const ok = calc(p, q) === p * q;
              return <motion.tr key={i} initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} className="border-t border-line"><td className="py-2.5">{p}</td><td>{q}</td><td>{p * q}</td><td className={ok ? undefined : 'text-bad'}>{calc(p, q)}</td><td className={cx('font-sans text-sm', ok ? 'text-ok' : 'text-bad')}>{ok ? l(['passes', 'ناجح']) : l(['fails', 'فاشل'])}</td></motion.tr>;
            })}
          </tbody>
        </table>
      </div>
      <Say className="mt-4" t={fixed ? ['Now every case is right. Fixing the cause fixed all of them at once.', 'أصبحت كل الحالات صحيحة. إصلاح السبب أصلحها جميعًا دفعة واحدة.'] : n === 1 ? ['2 + 2 and 2 × 2 are both 4, so this test cannot tell the difference. Try another case.', '2 + 2 و 2 × 2 كلاهما 4، فلا يستطيع هذا الاختبار كشف الفرق. جرّب حالة أخرى.'] : [`${bad} of ${n} cases are wrong. The program never complained: it did exactly what was written, \`+\` instead of \`*\`.`, `${bad} من ${n} حالات خاطئة. لم يشتكِ البرنامج، فقد نفّذ المكتوب حرفيًا: \`+\` بدل \`*\`.`]} />
    </Stage>
  );
}

/* ------------------------------------------------------------------ debugger */
const DBG = ['scores = [4, 8, 6]', 'total = 0', 'for score in scores:', '    total = total + score', 'average = total / 2', 'print(average)'];
type DbgState = { line: number; vars: Record<string, string>; out: string };
function debugRun(): DbgState[] {
  const st: DbgState[] = [];
  const vars: Record<string, string> = {};
  let out = '';
  const at = (line: number) => st.push({ line, vars: { ...vars }, out });
  at(1);
  const scores = [4, 8, 6];
  vars.scores = '[4, 8, 6]';
  at(2);
  let total = 0;
  vars.total = '0';
  for (const score of scores) {
    at(3);
    vars.score = String(score);
    at(4);
    total += score;
    vars.total = String(total);
  }
  at(3);
  at(5);
  vars.average = (total / 2).toFixed(1);
  at(6);
  out = vars.average;
  at(0);
  return st;
}
const DBG_RUN = debugRun();
export function DebuggerVis() {
  const l = useL();
  const [bp, setBp] = useState<number[]>([5]);
  const [i, setI] = useState(-1);
  const st = i >= 0 ? DBG_RUN[i]! : null;
  const before = i > 0 ? DBG_RUN[i - 1]!.vars : {};
  const cont = () => {
    let k = i + 1;
    while (k < DBG_RUN.length - 1 && !bp.includes(DBG_RUN[k]!.line)) k++;
    setI(Math.min(k, DBG_RUN.length - 1));
  };
  const done = i === DBG_RUN.length - 1;
  return (
    <Stage tint="fundamentals" title={['Stop the program and look inside', 'أوقف البرنامج وانظر إلى داخله']} lead={['The average of 4, 8 and 6 should be 6, but this program prints 9. Tap a line number to set a **breakpoint**, then find out why.', 'متوسط 4 و8 و6 يجب أن يكون 6، لكن هذا البرنامج يطبع 9. اضغط على رقم سطر لوضع **نقطة توقف (breakpoint)** ثم اكتشف السبب.']} foot={<>
      <button type="button" className="btn btn-main btn-sm" onClick={cont} {...off(done)}><Play size={15} aria-hidden="true" />{i < 0 ? l(['Start debugging', 'ابدأ التنقيح']) : l(['Continue to the next breakpoint', 'تابع إلى نقطة التوقف التالية'])}</button>
      <button type="button" className="btn btn-soft btn-sm" onClick={() => setI(i + 1)} {...off(done)}>{l(['One line', 'سطر واحد'])}</button>
      <button type="button" className="btn btn-soft btn-sm" onClick={() => setI(-1)} {...off(i < 0)}><RotateCcw size={15} aria-hidden="true" />{l(['Stop', 'إنهاء'])}</button>
    </>}>
      <div className="grid gap-4 md:grid-cols-[1.3fr_1fr]">
        <div dir="ltr" className="scroll-x rounded-2xl border border-line bg-black/40 py-3 font-mono text-[0.95rem]">
          {DBG.map((c, k) => {
            const n = k + 1;
            const on = bp.includes(n);
            return (
              <div key={n} className={cx('flex min-w-max items-center transition-colors', st?.line === n && 'bg-tint/25')}>
                <button type="button" aria-pressed={on} aria-label={l([`Breakpoint on line ${n}`, `نقطة توقف في السطر ${n}`])} onClick={() => setBp(on ? bp.filter((x) => x !== n) : [...bp, n])} className="group flex min-h-9 w-14 items-center justify-end gap-2 pe-3 text-mute"><Circle size={11} className={cx('transition-colors', on ? 'fill-bad text-bad' : 'text-transparent group-hover:text-bad/60')} />{n}</button>
                <span className="whitespace-pre pe-4">{c}</span>
              </div>
            );
          })}
        </div>
        <div className="rounded-2xl border border-line bg-black/25 p-4">
          <p className="mb-2 text-sm text-mute">{l(['Variables right now', 'المتغيرات في هذه اللحظة'])}</p>
          <div dir="ltr" className="grid gap-1.5 font-mono text-[0.92rem]">
            {Object.entries(st?.vars ?? {}).map(([k, v]) => <div key={k} className="flex justify-between gap-3"><span className="text-mute">{k}</span><motion.span key={v} initial={before[k] !== v ? { backgroundColor: 'rgba(169,147,255,0.6)' } : false} animate={{ backgroundColor: 'rgba(255,255,255,0.07)' }} transition={{ duration: 0.8 }} className="rounded px-2">{v}</motion.span></div>)}
            {!Object.keys(st?.vars ?? {}).length && <span className="font-sans text-sm text-dim" dir="auto">{l(['none yet', 'لا شيء بعد'])}</span>}
          </div>
          {st?.out && <p dir="ltr" className="mt-3 rounded-lg bg-black/50 px-3 py-2 font-mono">{st.out}</p>}
        </div>
      </div>
      <Say className="mt-4" t={!st ? ['Press “Start debugging”. The program runs normally until it reaches the red dot.', 'اضغط «ابدأ التنقيح». يعمل البرنامج بشكل طبيعي حتى يصل إلى النقطة الحمراء.'] : done ? ['It printed 9.0. Did you spot it? `total` was correct, 18, so the mistake is after that: line 5 divides by 2, but there are 3 scores.', 'طبع 9.0. هل لاحظت؟ كانت `total` صحيحة وتساوي 18، فالخطأ بعدها: السطر 5 يقسم على 2 بينما توجد 3 درجات.'] : st.line === 5 ? ['Paused before line 5. `total` is 18 and that is right. So look closely at what line 5 is about to do.', 'توقف قبل السطر 5. قيمة `total` هي 18 وهذا صحيح. إذن دقّق فيما سيفعله السطر 5.'] : [`Paused before line ${st.line}. Compare every value with what you expected.`, `توقف قبل السطر ${st.line}. قارن كل قيمة بما كنت تتوقعه.`]} />
    </Stage>
  );
}

/* ------------------------------------------------------------------ IDE */
const SPOTS: { t: Loc; say: Loc }[] = [
  { t: ['Files', 'الملفات'], say: ['**Files.** Everything that belongs to the project, in one list. Real projects have hundreds of files.', '**الملفات.** كل ما ينتمي إلى المشروع في قائمة واحدة. المشاريع الحقيقية فيها مئات الملفات.'] },
  { t: ['Editor', 'المحرر'], say: ['**Editor.** Where you type. The colours are not decoration: they show what kind of word each one is.', '**المحرر.** حيث تكتب. الألوان ليست زينة، بل تبيّن نوع كل كلمة.'] },
  { t: ['Suggestions', 'الاقتراحات'], say: ['**Suggestions.** Type a few letters and the IDE offers names that exist. Fewer spelling mistakes.', '**الاقتراحات.** اكتب بضعة أحرف فتعرض البيئة الأسماء الموجودة. أخطاء إملائية أقل.'] },
  { t: ['Warnings', 'التنبيهات'], say: ['**Warnings.** A wavy red line, like in a word processor. Here: `pirnt` does not exist.', '**التنبيهات.** خط أحمر متموج كما في برامج الكتابة. هنا: لا يوجد شيء اسمه `pirnt`.'] },
  { t: ['Run', 'التشغيل'], say: ['**Run.** One button that translates and starts your program. Press it now, with and without the mistake.', '**التشغيل.** زر واحد يترجم برنامجك ويبدؤه. اضغطه الآن، مع وجود الخطأ ومن دونه.'] },
  { t: ['Console', 'الشاشة'], say: ['**Console.** What the program prints, and its error messages, appear here.', '**الشاشة.** هنا يظهر ما يطبعه البرنامج ورسائل أخطائه.'] },
];
export function IdeVis() {
  const l = useL();
  const [on, setOn] = useState(1);
  const [fixed, setFixed] = useState(false);
  const [out, setOut] = useState<'' | 'ok' | 'err'>('');
  const spot = (n: number, cls: string) => <button type="button" aria-label={l(SPOTS[n]!.t)} aria-pressed={on === n} onClick={() => setOn(n)} className={cx('z-10 h-7 w-7 place-items-center rounded-full border-2 border-void text-xs font-bold text-void transition-transform', on === n ? 'scale-115 bg-fg' : 'bg-tint', cls)}>{n + 1}</button>;
  const ring = (n: number) => (on === n ? 'ring-2 ring-tint' : '');
  return (
    <Stage tint="fundamentals" title={['Inside a development environment', 'داخل بيئة التطوير']} lead={['A simplified IDE. Tap the numbers. The Run button and the quick fix work.', 'بيئة تطوير مبسّطة. اضغط على الأرقام. زر التشغيل والإصلاح السريع يعملان.']}>
      <div dir="ltr" className="grid overflow-hidden rounded-2xl border border-line-2 bg-[#0d0d12] text-[0.88rem] sm:grid-cols-[9.5rem_1fr]">
        <div className={cx('relative border-line bg-white/[0.025] p-3 max-sm:border-b sm:border-e', ring(0))}>
          {spot(0, 'absolute end-2 top-2 grid')}
          <p className="flex items-center gap-2 text-mute"><Folder size={15} aria-hidden="true" />my-shop</p>
          <p className="ms-5 mt-1.5 rounded bg-white/8 px-2 py-0.5">main.py</p><p className="ms-5 px-2 py-0.5 text-dim">prices.py</p><p className="ms-5 px-2 py-0.5 text-dim">README.md</p>
        </div>
        <div className="min-w-0">
          <div className="relative flex h-11 items-center border-b border-line px-3">
            <span className="border-b-2 border-tint px-2 py-2.5">main.py</span>
            <button type="button" onClick={() => { setOut(fixed ? 'ok' : 'err'); setOn(4); }} className={cx('ms-auto me-9 flex items-center gap-1.5 rounded-lg bg-ok/18 px-3 py-1 text-ok', ring(4))}><Play size={13} aria-hidden="true" />Run</button>{spot(4, 'absolute end-1.5 grid')}
          </div>
          <div className={cx('relative p-4 font-mono leading-8', ring(1))}>
            {spot(1, 'absolute end-1.5 top-2 grid')}
            <p><span className="text-dim">1 </span> price = <span className="text-[#ffb985]">12</span></p>
            <p><span className="text-dim">2 </span> <button type="button" onClick={() => setOn(3)} className={cx('text-[#8ab4ff]', !fixed && 'underline decoration-bad decoration-wavy underline-offset-4')}>{fixed ? 'print' : 'pirnt'}</button>(price * <span className="text-[#ffb985]">2</span>){!fixed && spot(3, 'ms-3 inline-grid align-middle font-sans')}</p>
            <div className={cx('relative ms-8 mt-1 w-44 rounded-lg border border-line-2 bg-slate font-mono text-[0.82rem] leading-7 shadow-xl', ring(2))}>
              {spot(2, 'absolute -end-3 -top-3 grid')}
              <button type="button" onClick={() => { setFixed(true); setOut(''); setOn(2); }} {...off(fixed)} className="flex w-full justify-between bg-tint/20 px-3 not-aria-disabled:hover:bg-tint/35"><span>print</span><span className="text-mute">function</span></button>
              <p className="flex justify-between px-3 text-mute"><span>price</span><span className="text-dim">variable</span></p>
            </div>
          </div>
          <div className={cx('relative min-h-20 border-t border-line bg-black/50 px-4 py-2.5 font-mono', ring(5))}>
            {spot(5, 'absolute end-1.5 top-2 grid')}
            <p className="text-dim">$ python main.py</p>
            {out === 'ok' && <p>24</p>}
            {out === 'err' && <p className="pe-8 text-bad">NameError: name 'pirnt' is not defined. Did you mean: 'print'?</p>}
          </div>
        </div>
      </div>
      <Say t={SPOTS[on]!.say} className="mt-4" />
      {!fixed ? <p className="text-sm text-mute">{l(['Choose “print” in the suggestion list to fix the mistake.', 'اختر “print” من قائمة الاقتراحات لإصلاح الخطأ.'])}</p> : <button type="button" className="btn btn-soft btn-sm" onClick={() => { setFixed(false); setOut(''); }}>{l(['Bring the mistake back', 'أعد الخطأ'])}</button>}
    </Stage>
  );
}

/* ------------------------------------------------------------------ runtime */
const RT: { t: Loc; name: string; note: Loc }[] = [
  { t: ['Java', 'جافا'], name: 'JVM', note: ['The Java Virtual Machine. It is installed with Java and runs `.class` files.', 'آلة جافا الافتراضية (JVM). تُثبَّت مع جافا وتشغّل ملفات `.class`.'] },
  { t: ['Python', 'بايثون'], name: 'CPython', note: ['The program called `python`. CPython is the standard one; it runs `.py` files.', 'البرنامج المسمى `python`. الإصدار القياسي منه هو CPython، ويشغّل ملفات `.py`.'] },
  { t: ['Web page', 'صفحة ويب'], name: 'Browser', note: ['For JavaScript, the browser itself is the runtime. This page is running in it right now.', 'المتصفح نفسه هو بيئة تشغيل JavaScript، وهذه الصفحة تعمل داخله الآن.'] },
];
const JOBS_RT: { t: Loc; say: Loc }[] = [
  { t: ['Finds memory', 'يوفّر الذاكرة'], say: ['Your program says “store 20 in `age`”. The runtime finds a free place for it.', 'يقول برنامجك «خزّن 20 في `age`»، فتجد بيئة التشغيل مكانًا فارغًا.'] },
  { t: ['Cleans up', 'ينظّف'], say: ['When nothing uses a value any more, the runtime frees its memory. This is called **garbage collection**.', 'عندما لا يعود أحد يستخدم قيمة، تحرر بيئة التشغيل ذاكرتها. يسمى هذا **جمع المهملات (garbage collection)**.'] },
  { t: ['Talks to the system', 'يخاطب النظام'], say: ['`print` cannot reach the screen alone. The runtime asks the operating system to do it.', 'لا تصل `print` إلى الشاشة وحدها، بل تطلب بيئة التشغيل ذلك من نظام التشغيل.'] },
  { t: ['Reports errors', 'يبلّغ عن الأخطاء'], say: ['Divide by zero and the runtime stops the program and tells you which line did it.', 'إذا قسمت على صفر أوقفت بيئة التشغيل البرنامج وأخبرتك بالسطر المسؤول.'] },
];
export function RuntimeVis() {
  const l = useL();
  const [r, setR] = useState(0);
  const [j, setJ] = useState<number | null>(null);
  const box = 'rounded-[1.6rem] border p-4 md:p-5';
  return (
    <Stage tint="fundamentals" title={['Your program never runs alone', 'برنامجك لا يعمل وحده أبدًا']} lead={['Choose a language, then tap a job the runtime does for you.', 'اختر لغة، ثم اضغط على إحدى المهام التي تؤديها بيئة التشغيل عنك.']}>
      <Seg label={['Language', 'اللغة']} value={r} onChange={(v) => { setR(v); setJ(null); }} options={RT.map((x, i) => ({ v: i, t: x.t }))} />
      <div className={cx(box, 'mt-5 border-line bg-white/[0.02]')}>
        <p className="mb-3 text-sm text-dim">{l(['Computer and operating system', 'الحاسوب ونظام التشغيل'])}</p>
        <motion.div key={r} initial={{ scale: 0.97, opacity: 0.4 }} animate={{ scale: 1, opacity: 1 }} className={cx(box, 'border-tint/60 bg-tint/12')}>
          <p className="mb-3 flex items-baseline gap-2.5"><strong>{l(['Runtime', 'بيئة التشغيل'])}</strong><span className="font-mono text-tint">{RT[r]!.name}</span></p>
          <div className="grid gap-3 md:grid-cols-[1fr_1.5fr]">
            <div className={cx(box, 'grid min-h-24 place-items-center border-line-2 bg-void')}>{l(['Your program', 'برنامجك'])}</div>
            <div className="grid grid-cols-2 gap-2">{JOBS_RT.map((x, i) => <button key={i} type="button" aria-pressed={j === i} onClick={() => setJ(i)} className={cx('min-h-14 rounded-xl border px-3 text-[0.92rem] transition-colors', j === i ? 'border-tint bg-tint/35 text-fg' : 'border-line-2 text-mute hover:text-fg')}>{l(x.t)}</button>)}</div>
          </div>
        </motion.div>
      </div>
      <Say t={j === null ? RT[r]!.note : JOBS_RT[j]!.say} className="mt-4" />
    </Stage>
  );
}
