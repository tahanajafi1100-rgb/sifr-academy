/** Diagrams about the machine itself. */
import { AppWindow, CircuitBoard, Cpu, Fan, Gamepad2, HardDrive, Keyboard, Layers3, MemoryStick, Mic, Monitor, MousePointer2, PlugZap, Volume2 } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { useMemo, useState } from 'react';
import type { Loc } from '../content/dsl.ts';
import { useL } from '../lib/i18n.tsx';
import { Arrow, cx, off as disabled } from '../ui/kit.tsx';
import { Say, Seg, Slider, Stage, Station, StepBar, token, useSteps } from './parts.tsx';

/* ------------------------------------------------------------------ input, memory, processor, output */
export function ComputerVis() {
  const l = useL();
  const [a, setA] = useState(6);
  const [b, setB] = useState(7);
  const [op, setOp] = useState<'+' | '×'>('+');
  const s = useSteps(5, 1700, `${a}${op}${b}`);
  const r = op === '+' ? a + b : a * b;
  const say: Loc[] = [
    ['Pick two numbers and press Play. Follow the numbers.', 'اختر عددين واضغط «شغّل»، ثم تابع حركة الأعداد.'],
    ['**Input.** The keyboard turns your key presses into numbers and hands them to the computer.', '**الإدخال.** تحوّل لوحة المفاتيح ضغطاتك إلى أعداد وتسلّمها للحاسوب.'],
    ['**Memory** holds the numbers and the instruction to follow, ready for the processor.', '**الذاكرة** تحتفظ بالأعداد وبالتعليمة المطلوبة، جاهزة للمعالج.'],
    ['The **processor** collects them from memory and does the one step it was told to do.', 'يأخذها **المعالج** من الذاكرة وينفّذ الخطوة الواحدة المطلوبة منه.'],
    [`The result, \`${r}\`, goes back to **memory**, so later steps can use it.`, `تعود النتيجة \`${r}\` إلى **الذاكرة** لتستخدمها الخطوات التالية.`],
    ['**Output.** The screen shows what is in memory. That is the whole cycle.', '**الإخراج.** تعرض الشاشة ما في الذاكرة. هذه هي الدورة كاملة.'],
  ];
  const where = ['key', 'key', 'mem', 'cpu', 'mem', 'out'][s.i];
  const inputs = (
    <>
      <motion.span layoutId="c-a" className={token}>{a}</motion.span>
      <motion.span layoutId="c-op" className="font-mono text-xl text-mute">{op}</motion.span>
      <motion.span layoutId="c-b" className={token}>{b}</motion.span>
    </>
  );
  const res = <motion.span layoutId="c-r" initial={{ scale: 0.4 }} animate={{ scale: 1 }} className={token}>{r}</motion.span>;
  const arrow = <Arrow size={20} className="hidden self-center text-dim md:block" />;
  return (
    <Stage tint="fundamentals" title={['How a computer handles a request', 'كيف يتعامل الحاسوب مع طلبك']} lead={['Every program, however big, repeats this trip billions of times.', 'كل برنامج مهما كبر يكرر هذه الرحلة مليارات المرات.']} foot={<StepBar s={s} />}>
      <div className="mb-5 flex flex-wrap items-center gap-4">
        <Slider label={['First', 'الأول']} value={a} min={0} max={12} onChange={setA} />
        <Seg label={['Operation', 'العملية']} value={op} onChange={setOp} options={[{ v: '+', t: '+' }, { v: '×', t: '×' }]} />
        <Slider label={['Second', 'الثاني']} value={b} min={0} max={12} onChange={setB} />
      </div>
      <div className="grid grid-cols-2 gap-3 md:grid-cols-[1fr_auto_1fr_auto_1fr_auto_1fr]">
        <Station on={where === 'key' && s.i > 0} icon={<Keyboard size={17} />} name={['Input', 'الإدخال']}>{s.i <= 1 && inputs}</Station>
        {arrow}
        <Station on={where === 'mem'} icon={<MemoryStick size={17} />} name={['Memory', 'الذاكرة']}>{s.i === 2 && inputs}{s.i >= 4 && (s.i === 4 ? res : <span className={token}>{r}</span>)}</Station>
        {arrow}
        <Station on={where === 'cpu'} icon={<Cpu size={17} />} name={['Processor', 'المعالج']}>{s.i === 3 && <>{inputs}<motion.span initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.7 }} className="font-mono text-fg">= {r}</motion.span></>}</Station>
        {arrow}
        <Station on={where === 'out'} icon={<Monitor size={17} />} name={['Output', 'الإخراج']}>{s.i === 5 && <motion.span initial={{ opacity: 0, scale: 0.6 }} animate={{ opacity: 1, scale: 1 }} className="font-mono text-4xl font-semibold text-fg">{r}</motion.span>}</Station>
      </div>
      <Say t={say[s.i]!} className="mt-5" />
      <p className="sr-only">{l(['Stations in order: input, memory, processor, memory, output.', 'المحطات بالترتيب: الإدخال، الذاكرة، المعالج، الذاكرة، الإخراج.'])}</p>
    </Stage>
  );
}

/* ------------------------------------------------------------------ hardware and software layers */
const LAYERS: { name: Loc; icon: typeof Cpu; ex: Loc; does: Loc }[] = [
  { name: ['Apps', 'التطبيقات'], icon: AppWindow, ex: ['Browser, game, camera, this website', 'المتصفح، اللعبة، الكاميرا، هذا الموقع'], does: ['**Software.** Programs written for people. An app does not control the screen, the storage or the network itself; it asks the layer below.', '**برمجيات.** برامج كُتبت للناس. لا يتحكم التطبيق بنفسه في الشاشة أو التخزين أو الشبكة، بل يطلب ذلك من الطبقة التي تحته.'] },
  { name: ['Operating system', 'نظام التشغيل'], icon: Layers3, ex: ['Windows, macOS, Linux, Android, iOS', 'ويندوز، ماك، لينكس، أندرويد، iOS'], does: ['**Software.** The manager. It shares the hardware between all running apps and keeps them out of each other’s way.', '**برمجيات.** هو المدير: يوزّع العتاد على التطبيقات العاملة ويمنع بعضها من التعدي على بعض.'] },
  { name: ['Hardware', 'العتاد'], icon: CircuitBoard, ex: ['Processor, memory, storage, screen', 'المعالج، الذاكرة، التخزين، الشاشة'], does: ['**Hardware.** The parts you can touch. They do the physical work, but only when software tells them to.', '**عتاد.** القطع التي يمكنك لمسها. تؤدي العمل الفعلي، لكن فقط عندما تأمرها البرمجيات.'] },
];
const TRIPS: { t: Loc; say: Loc[] }[] = [
  { t: ['Save a photo', 'احفظ صورة'], say: [['The camera app says: “store this picture”.', 'يقول تطبيق الكاميرا: «خزّن هذه الصورة».'], ['The operating system picks free space and gives the file a name.', 'يختار نظام التشغيل مساحة فارغة ويعطي الملف اسمًا.'], ['The storage chip physically keeps the ones and zeros.', 'تحتفظ شريحة التخزين فعليًا بالآحاد والأصفار.']] },
  { t: ['Play a song', 'شغّل أغنية'], say: [['The music app reads the song and prepares the sound.', 'يقرأ تطبيق الموسيقى الأغنية ويجهّز الصوت.'], ['The operating system mixes it with other sounds and sends it on.', 'يمزجه نظام التشغيل مع بقية الأصوات ثم يمرره.'], ['The speaker vibrates and moves the air.', 'تهتز السماعة فيتحرك الهواء.']] },
];
export function LayersVis() {
  const l = useL();
  const [sel, setSel] = useState(1);
  const [trip, setTrip] = useState<number | null>(null);
  const s = useSteps(2, 1900, trip);
  const on = trip === null ? sel : s.i;
  const L = LAYERS[on]!;
  return (
    <Stage tint="fundamentals" title={['Layers of a computer', 'طبقات الحاسوب']} lead={['Tap a layer, or send a request down through all three.', 'اضغط على طبقة، أو أرسل طلبًا يمر عبر الثلاث.']} foot={<>
      {TRIPS.map((t, i) => <button key={i} type="button" className={cx('btn btn-sm', trip === i ? 'btn-tint' : 'btn-soft')} onClick={() => { setTrip(i); setTimeout(s.play, 0); }}>{l(t.t)}</button>)}
      {trip !== null && <button type="button" className="btn btn-sm text-mute" onClick={() => setTrip(null)}>{l(['Back to the layers', 'العودة إلى الطبقات'])}</button>}
    </>}>
      <div className="grid items-center gap-8 md:grid-cols-[1.1fr_1fr]">
        <div className="relative mx-auto h-72 w-full max-w-sm" style={{ perspective: 900 }}>
          {LAYERS.map((x, i) => (
            <motion.button
              key={i}
              type="button"
              aria-pressed={on === i}
              onClick={() => { setTrip(null); setSel(i); }}
              className={cx('absolute inset-x-6 grid h-36 place-items-center rounded-3xl border backdrop-blur-sm transition-colors duration-300', on === i ? 'border-tint bg-tint/28 text-fg' : 'border-line-2 bg-slate/80 text-mute')}
              style={{ rotateX: 58, rotateZ: -32, zIndex: 3 - i }}
              animate={{ top: i * 62 + (on === i ? -8 : 0), boxShadow: on === i ? '0 0 70px -10px #a993ff' : '0 20px 40px -20px #000' }}
              transition={{ type: 'spring', stiffness: 200, damping: 22 }}
            >
              <x.icon size={40} strokeWidth={1.4} aria-hidden="true" />
              <span className="sr-only">{l(x.name)}</span>
            </motion.button>
          ))}
        </div>
        <div>
          <p className="text-2xl font-semibold">{l(L.name)}</p>
          <p className="mt-1 text-sm text-dim">{l(L.ex)}</p>
          <Say t={trip === null ? L.does : TRIPS[trip]!.say[s.i]!} className="mt-3 min-h-[6em]" />
          <div className="mt-3 flex gap-1.5">{LAYERS.map((_, i) => <button key={i} type="button" aria-label={l(LAYERS[i]!.name)} onClick={() => { setTrip(null); setSel(i); }} className="grid h-7 flex-1 items-center"><span className={cx('h-1.5 rounded-full transition-colors', on === i ? 'bg-tint' : 'bg-white/15')} /></button>)}</div>
        </div>
      </div>
    </Stage>
  );
}

/* ------------------------------------------------------------------ a processor small enough to watch */
type Op = [name: 'LOAD' | 'ADD' | 'STORE' | 'PRINT' | 'HALT', arg?: number];
const PROGRAM: Op[] = [['LOAD', 5], ['ADD', 6], ['STORE', 7], ['PRINT', 7], ['HALT']];
const CODE: Record<Op[0], string> = { LOAD: '0001', ADD: '0010', STORE: '0011', PRINT: '0100', HALT: '1111' };
const OP_SAY: Record<Op[0], (a: number) => Loc> = {
  LOAD: (a) => [`Copy the number in cell ${a} into the register.`, `انسخ العدد الموجود في الخلية ${a} إلى المسجّل.`],
  ADD: (a) => [`Add the number in cell ${a} to the register.`, `أضف العدد الموجود في الخلية ${a} إلى المسجّل.`],
  STORE: (a) => [`Copy the register into cell ${a}.`, `انسخ المسجّل إلى الخلية ${a}.`],
  PRINT: (a) => [`Send the number in cell ${a} to the screen.`, `أرسل العدد الموجود في الخلية ${a} إلى الشاشة.`],
  HALT: () => ['Stop.', 'توقف.'],
};
export function CpuVis() {
  const l = useL();
  const [x, setX] = useState(2);
  const [y, setY] = useState(3);
  // Runs the little program for real and keeps every intermediate state.
  const states = useMemo(() => {
    const data = [x, y, 0];
    let reg: number | null = null;
    let out = '';
    const list: { pc: number; phase: 0 | 1 | 2; reg: number | null; data: number[]; out: string }[] = [];
    PROGRAM.forEach(([op, a], pc) => {
      list.push({ pc, phase: 0, reg, data: [...data], out }, { pc, phase: 1, reg, data: [...data], out });
      if (op === 'LOAD') reg = data[a! - 5]!;
      if (op === 'ADD') reg = (reg ?? 0) + data[a! - 5]!;
      if (op === 'STORE') data[a! - 5] = reg ?? 0;
      if (op === 'PRINT') out += data[a! - 5]!;
      list.push({ pc, phase: 2, reg, data: [...data], out });
    });
    return list;
  }, [x, y]);
  const s = useSteps(states.length - 1, 1100, `${x}-${y}`);
  const st = states[s.i]!;
  const [op, arg] = PROGRAM[st.pc]!;
  const phase: Loc[] = [
    [`**Fetch.** The program counter says ${st.pc}, so the processor reads cell ${st.pc}: \`${CODE[op]} ${(arg ?? 0).toString(2).padStart(4, '0')}\`.`, `**الجلب.** يشير عدّاد البرنامج إلى ${st.pc}، فيقرأ المعالج الخلية ${st.pc}: \`${CODE[op]} ${(arg ?? 0).toString(2).padStart(4, '0')}\`.`],
    [`**Decode.** \`${CODE[op]}\` means ${op}${arg === undefined ? '' : `, and \`${arg.toString(2).padStart(4, '0')}\` means cell ${arg}`}.`, `**فك الترميز.** \`${CODE[op]}\` تعني ${op}${arg === undefined ? '' : ` و\`${arg.toString(2).padStart(4, '0')}\` تعني الخلية ${arg}`}.`],
    [`**Execute.** ${OP_SAY[op](arg ?? 0)[0]}`, `**التنفيذ.** ${OP_SAY[op](arg ?? 0)[1]}`],
  ];
  const touched = st.phase === 2 && arg !== undefined ? arg : -1;
  return (
    <Stage tint="fundamentals" title={['A processor you can watch', 'معالج يمكنك مشاهدته']} lead={['An invented processor with five instructions. Real ones have hundreds, but they work in the same rhythm.', 'معالج مُبتكر للتعليم فيه خمس تعليمات فقط. المعالجات الحقيقية فيها المئات، لكنها تعمل بالإيقاع نفسه.']} foot={<StepBar s={s} />}>
      <div className="mb-5 flex flex-wrap gap-5">
        <Slider label={['Cell 5', 'الخلية 5']} value={x} min={0} max={9} onChange={setX} />
        <Slider label={['Cell 6', 'الخلية 6']} value={y} min={0} max={9} onChange={setY} />
      </div>
      <div className="grid gap-5 md:grid-cols-[1.15fr_1fr]">
        <div dir="ltr" className="rounded-2xl border border-line bg-black/30 p-3 font-mono text-[0.88rem]">
          <p className="mb-2 px-1 font-sans text-sm text-mute" dir="auto">{l(['Memory: instructions first, then data', 'الذاكرة: التعليمات أولًا ثم البيانات'])}</p>
          {[...PROGRAM, ...st.data].map((c, i) => {
            const ins = Array.isArray(c);
            return (
              <div key={i} className={cx('flex items-center gap-3 rounded-lg px-2 py-1 transition-colors duration-300', i === st.pc ? 'bg-tint/22' : i === touched ? 'bg-cyan/18' : '')}>
                <span className="w-4 text-mute">{i}</span>
                <span className="text-mute">{ins ? `${CODE[c[0]]} ${(c[1] ?? 0).toString(2).padStart(4, '0')}` : c.toString(2).padStart(8, '0').replace(/(.{4})/, '$1 ')}</span>
                <span className={cx('ms-auto', ins ? 'text-[#b9a7ff]' : 'text-[#ffb985]')}>{ins ? `${c[0]} ${c[1] ?? ''}` : c}</span>
              </div>
            );
          })}
        </div>
        <div className="flex flex-col gap-3">
          <div className="grid grid-cols-3 gap-2 text-center text-sm">
            {([['Fetch', 'جلب'], ['Decode', 'فك الترميز'], ['Execute', 'تنفيذ']] as Loc[]).map((t, i) => <span key={i} className={cx('rounded-lg border py-2 transition-colors', st.phase === i ? 'border-tint bg-tint/20 text-fg' : 'border-line text-dim')}>{l(t)}</span>)}
          </div>
          <div className="grid grid-cols-2 gap-3">
            <Station icon={null} name={['Program counter', 'عدّاد البرنامج']} className="min-h-24"><motion.span key={st.pc} initial={{ y: -8, opacity: 0 }} animate={{ y: 0, opacity: 1 }} className="font-mono text-3xl">{st.pc}</motion.span></Station>
            <Station icon={null} on={st.phase === 2 && (op === 'LOAD' || op === 'ADD')} name={['Register', 'المسجّل']} className="min-h-24"><motion.span key={String(st.reg)} initial={{ scale: 0.5 }} animate={{ scale: 1 }} className="font-mono text-3xl">{st.reg ?? '–'}</motion.span></Station>
          </div>
          <div className="flex min-h-14 items-center gap-3 rounded-2xl border border-line bg-black/50 px-4 font-mono"><Monitor size={17} className="text-dim" aria-hidden="true" /><span className="text-xl">{st.out}</span></div>
        </div>
      </div>
      <Say t={phase[st.phase]!} className="mt-5" />
    </Stage>
  );
}

/* ------------------------------------------------------------------ bits */
const POW = [128, 64, 32, 16, 8, 4, 2, 1];
export function Bits({ value, onChange, showPow = true }: { value: number; onChange: (v: number) => void; showPow?: boolean }) {
  const l = useL();
  return (
    <div dir="ltr" className="grid grid-cols-8 gap-1.5 md:gap-2.5">
      {POW.map((w) => {
        const on = (value & w) !== 0;
        return (
          <button key={w} type="button" aria-pressed={on} aria-label={l([`Bit worth ${w}`, `البت الذي قيمته ${w}`])} onClick={() => onChange(value ^ w)} className="group flex flex-col items-center gap-2">
            {showPow && <span className={cx('font-mono text-xs transition-colors md:text-sm', on ? 'text-tint' : 'text-dim')}>{w}</span>}
            <span className={cx('grid h-14 w-full place-items-center rounded-xl border font-mono text-xl transition-colors duration-200 md:h-20 md:text-3xl', on ? 'border-tint bg-tint/25 text-fg shadow-[0_0_30px_-8px_var(--tint)]' : 'border-line-2 bg-black/30 text-dim group-hover:border-white/40')}>
              <motion.span key={on ? 1 : 0} initial={{ rotateX: 90, opacity: 0 }} animate={{ rotateX: 0, opacity: 1 }} transition={{ duration: 0.22 }}>{on ? 1 : 0}</motion.span>
            </span>
          </button>
        );
      })}
    </div>
  );
}
export function BinaryVis() {
  const l = useL();
  const [v, setV] = useState(5);
  const [goal, setGoal] = useState(42);
  const parts = POW.filter((w) => v & w);
  return (
    <Stage tint="fundamentals" title={['Eight switches, 256 numbers', 'ثمانية مفاتيح و256 عددًا']} lead={['Tap a switch. Each one is worth twice as much as the one to its right.', 'اضغط على مفتاح. قيمة كل مفتاح ضعف قيمة الذي على يمينه.']} foot={<>
      <button type="button" className="btn btn-soft btn-sm" onClick={() => setV((v + 1) % 256)}>{l(['Add 1', 'أضف 1'])}</button>
      <button type="button" className="btn btn-soft btn-sm" onClick={() => setV(0)}>{l(['All off', 'أطفئ الكل'])}</button>
      <span className={cx('ms-auto text-[0.95rem]', v === goal ? 'text-ok' : 'text-mute')}>{v === goal ? l([`You made ${goal}.`, `أحسنت، كوّنت ${goal}.`]) : l([`Challenge: make ${goal}`, `تحدٍّ: كوّن العدد ${goal}`])}</span>
      {v === goal && <button type="button" className="btn btn-tint btn-sm" onClick={() => setGoal(3 + Math.floor(Math.random() * 250))}>{l(['Another', 'عدد آخر'])}</button>}
    </>}>
      <Bits value={v} onChange={setV} />
      <div dir="ltr" className="mt-7 flex flex-wrap items-baseline justify-center gap-x-4 gap-y-1 text-center">
        <span className="font-mono text-lg text-mute">{parts.length ? parts.join(' + ') : '0'} =</span>
        <motion.span key={v} initial={{ y: 10, opacity: 0.3 }} animate={{ y: 0, opacity: 1 }} className="text-6xl font-semibold tabular-nums">{v}</motion.span>
      </div>
    </Stage>
  );
}

/** One byte, four readings. Bits have no meaning until a program decides how to read them. */
export function DataVis() {
  const l = useL();
  const [v, setV] = useState(65);
  const ch = v >= 32 && v <= 126 ? (v === 32 ? '␣' : String.fromCharCode(v)) : null;
  const card = 'flex min-h-36 flex-col items-center justify-center gap-2 rounded-2xl border border-line bg-black/25 p-3 text-center';
  return (
    <Stage tint="fundamentals" title={['The same bits, four meanings', 'البتات نفسها وأربعة معانٍ']} lead={['Change the bits. Nothing about them says “number” or “letter”; that is decided by the program reading them.', 'غيّر البتات. لا شيء فيها يقول «عدد» أو «حرف»، فالبرنامج الذي يقرؤها هو من يقرر.']} foot={<Slider label={['Value', 'القيمة']} value={v} min={0} max={255} onChange={setV} />}>
      <Bits value={v} onChange={setV} showPow={false} />
      <div className="mt-5 grid grid-cols-2 gap-3 lg:grid-cols-4">
        <div className={card}><span className="text-5xl font-semibold tabular-nums">{v}</span><span className="text-sm text-mute">{l(['as a number', 'كعدد'])}</span></div>
        <div className={card}><span className="font-mono text-5xl">{ch ?? '·'}</span><span className="text-sm text-mute">{ch ? l(['as a letter (ASCII)', 'كحرف (ASCII)']) : l(['no ASCII letter here', 'لا يقابله حرف في ASCII'])}</span></div>
        <div className={card}><span className="h-14 w-14 rounded-xl border border-line-2" style={{ background: `rgb(${v} ${v} ${v})` }} /><span className="text-sm text-mute">{l(['as a shade of grey', 'كدرجة من الرمادي'])}</span></div>
        <div className={card}><span className="relative h-14 w-6 overflow-hidden rounded-md bg-white/10"><motion.span className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-tint to-tint-2" animate={{ height: `${(v / 255) * 100}%` }} /></span><span className="text-sm text-mute">{l(['as a volume level', 'كمستوى صوت'])}</span></div>
      </div>
    </Stage>
  );
}

/* ------------------------------------------------------------------ memory cells */
type Piece = { at: number; bytes: number[]; name: Loc; hue: string };
const SAMPLES: { t: Loc; bytes: number[]; name: Loc; hue: string }[] = [
  { t: ['Store the text “Hi”', 'خزّن النص “Hi”'], bytes: [72, 105], name: ['the letters H and i, one byte each', 'الحرفان H و i، لكل حرف بايت'], hue: '#55e0ea' },
  { t: ['Store the number 1000', 'خزّن العدد 1000'], bytes: [0, 0, 3, 232], name: ['the number 1000, spread over four bytes', 'العدد 1000 موزّعًا على أربعة بايتات'], hue: '#a993ff' },
  { t: ['Store yes/no', 'خزّن نعم/لا'], bytes: [1], name: ['one yes/no value (1 means yes)', 'قيمة واحدة من نوع نعم/لا (1 تعني نعم)'], hue: '#ff9d57' },
];
export function MemoryVis() {
  const l = useL();
  const [items, setItems] = useState<Piece[]>([{ at: 0, bytes: [72, 105], name: SAMPLES[0]!.name, hue: SAMPLES[0]!.hue }]);
  const [sel, setSel] = useState(0);
  const [off, setOff] = useState(false);
  const size = 40;
  const used = items.reduce((n, i) => Math.max(n, i.at + i.bytes.length), 0);
  const cells = Array.from({ length: size }, (_, i) => {
    const p = items.find((x) => i >= x.at && i < x.at + x.bytes.length);
    return p ? { v: p.bytes[i - p.at]!, p } : { v: 0, p: undefined };
  });
  const cur = cells[sel]!;
  return (
    <Stage tint="fundamentals" title={['Memory is a row of numbered cells', 'الذاكرة صف من الخلايا المرقّمة']} lead={['Each cell holds one byte. The small number is its address. Tap a cell to read it.', 'تحمل كل خلية بايتًا واحدًا، والرقم الصغير هو عنوانها. اضغط على خلية لقراءتها.']} foot={<>
      {SAMPLES.map((s, i) => <button key={i} type="button" className="btn btn-soft btn-sm" onClick={() => { setItems([...items, { at: used, bytes: s.bytes, name: s.name, hue: s.hue }]); setSel(used); }} {...disabled(used + s.bytes.length > size || off)}>{l(s.t)}</button>)}
      <button type="button" className="btn btn-sm ms-auto border border-bad/40 text-bad" onClick={() => { if (off) setOff(false); else { setOff(true); setItems([]); } }}><PlugZap size={15} aria-hidden="true" />{off ? l(['Power on', 'شغّل الجهاز']) : l(['Cut the power', 'اقطع الكهرباء'])}</button>
    </>}>
      <div dir="ltr" className={cx('grid grid-cols-5 gap-1.5 transition-opacity duration-500 sm:grid-cols-8 md:grid-cols-10', off && 'opacity-25')}>
        {cells.map((c, i) => (
          <button key={i} type="button" onClick={() => setSel(i)} aria-label={l([`Address ${i}, value ${c.v}`, `العنوان ${i}، القيمة ${c.v}`])} className={cx('relative h-14 rounded-lg border font-mono transition-colors', sel === i ? 'border-white/80' : 'border-line')} style={c.p ? { background: `${c.p.hue}26`, borderColor: sel === i ? undefined : `${c.p.hue}77` } : { background: 'rgb(0 0 0 / 0.3)' }}>
            <span className="absolute start-1.5 top-0.5 text-[0.66rem] text-mute">{i}</span>
            <motion.span key={c.v} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} className={cx('block pt-2 text-[1rem]', c.p ? 'text-fg' : 'text-dim')}>{c.v}</motion.span>
          </button>
        ))}
      </div>
      <Say className="mt-5" t={off
        ? ['The power is gone, and so is everything in RAM. That is why unsaved work disappears. Files survive because they are on the storage drive.', 'انقطعت الكهرباء فاختفى كل ما في الذاكرة RAM. لهذا يضيع العمل غير المحفوظ، بينما تبقى الملفات لأنها على قرص التخزين.']
        : [`Address \`${sel}\` holds \`${cur.v}\`, in bits \`${cur.v.toString(2).padStart(8, '0')}\`. ${cur.p ? `It belongs to ${cur.p.name[0]}.` : 'Nothing is stored here yet.'}`, `العنوان \`${sel}\` يحمل \`${cur.v}\`، وبالبتات \`${cur.v.toString(2).padStart(8, '0')}\`. ${cur.p ? `وهو جزء من: ${cur.p.name[1]}.` : 'لم يُخزَّن شيء هنا بعد.'}`]} />
    </Stage>
  );
}

/* ------------------------------------------------------------------ input, process, output */
const JOBS: { t: Loc; f: (s: string) => string }[] = [
  { t: ['make it capital letters', 'حوّله إلى حروف كبيرة'], f: (s) => s.toUpperCase() },
  { t: ['count the characters', 'عُدّ الحروف'], f: (s) => String([...s].length) },
  { t: ['turn it around', 'اعكسه'], f: (s) => [...s].reverse().join('') },
];
const DEVICES: [icon: typeof Cpu, name: Loc, kind: 'in' | 'out' | 'both'][] = [
  [Keyboard, ['Keyboard', 'لوحة المفاتيح'], 'in'], [MousePointer2, ['Mouse', 'الفأرة'], 'in'], [Mic, ['Microphone', 'الميكروفون'], 'in'],
  [Monitor, ['Screen', 'الشاشة'], 'out'], [Volume2, ['Speaker', 'السماعة'], 'out'], [Fan, ['Fan motor', 'محرك المروحة'], 'out'],
  [HardDrive, ['Files on a drive', 'ملفات على القرص'], 'both'], [Gamepad2, ['Game controller with vibration', 'ذراع تحكم مع اهتزاز'], 'both'],
];
export function IoVis() {
  const l = useL();
  const [text, setText] = useState('hello');
  const [job, setJob] = useState(0);
  const [sent, setSent] = useState<{ text: string; job: number; n: number } | null>(null);
  const [dev, setDev] = useState(0);
  const [Icon, name, kind] = DEVICES[dev]!;
  const kinds: Record<typeof kind, Loc> = { in: ['Input: it brings information in.', 'إدخال: يجلب المعلومات إلى الداخل.'], out: ['Output: it sends results out.', 'إخراج: يرسل النتائج إلى الخارج.'], both: ['Both: information travels in each direction.', 'كلاهما: تنتقل المعلومات في الاتجاهين.'] };
  return (
    <Stage tint="fundamentals" title={['Input, process, output', 'إدخال ثم معالجة ثم إخراج']} lead={['Type something, choose what the program should do, and send it through.', 'اكتب شيئًا، واختر ما يفعله البرنامج، ثم أرسله.']}>
      <form className="grid items-stretch gap-3 md:grid-cols-[1fr_auto_1fr_auto_1fr]" onSubmit={(e) => { e.preventDefault(); if (text.trim()) setSent({ text: text.trim(), job, n: (sent?.n ?? 0) + 1 }); }}>
        <Station icon={<Keyboard size={17} />} name={['Input', 'الإدخال']}>
          <input className="field text-center" value={text} maxLength={18} onChange={(e) => setText(e.target.value)} aria-label={l(['Text to send', 'النص المُرسَل'])} />
          <button type="submit" className="btn btn-main btn-sm w-full">{l(['Send', 'أرسل'])}<Arrow /></button>
        </Station>
        <Arrow size={20} className="hidden self-center text-dim md:block" />
        <Station icon={<Cpu size={17} />} name={['Process', 'المعالجة']} on={!!sent}>
          <div className="grid w-full gap-1.5">{JOBS.map((j, i) => <button key={i} type="button" aria-pressed={job === i} onClick={() => setJob(i)} className={cx('min-h-9 rounded-lg border px-2 text-sm transition-colors', job === i ? 'border-tint bg-tint/20 text-fg' : 'border-line text-mute')}>{l(j.t)}</button>)}</div>
        </Station>
        <Arrow size={20} className="hidden self-center text-dim md:block" />
        <Station icon={<Monitor size={17} />} name={['Output', 'الإخراج']}>
          <AnimatePresence mode="wait">{sent && <motion.span key={sent.n} initial={{ opacity: 0, x: -24, filter: 'blur(6px)' }} animate={{ opacity: 1, x: 0, filter: 'blur(0px)' }} exit={{ opacity: 0 }} transition={{ duration: 0.45 }} className="font-mono text-2xl break-all text-fg" dir="auto">{JOBS[sent.job]!.f(sent.text)}</motion.span>}</AnimatePresence>
        </Station>
      </form>
      <p className="mt-7 text-sm text-mute">{l(['Which way does information travel through each device?', 'في أي اتجاه تنتقل المعلومات عبر كل جهاز؟'])}</p>
      <div className="mt-2.5 flex flex-wrap gap-2">{DEVICES.map(([I, n], i) => <button key={i} type="button" aria-pressed={dev === i} aria-label={l(n)} title={l(n)} onClick={() => setDev(i)} className={cx('grid h-12 w-12 place-items-center rounded-xl border transition-colors', dev === i ? 'border-tint bg-tint/20 text-fg' : 'border-line text-mute hover:text-fg')}><I size={20} /></button>)}</div>
      <p aria-live="polite" className="mt-3 flex items-center gap-2.5"><Icon size={18} className="text-tint" aria-hidden="true" /><strong>{l(name)}</strong> <span>{l(kinds[kind])}</span></p>
    </Stage>
  );
}
