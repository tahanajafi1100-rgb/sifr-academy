/** Diagrams about data structures and control flow beyond the basics. */
import { CircleCheck, TriangleAlert } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { useEffect, useMemo, useRef, useState } from 'react';
import type { Loc, ProgLang } from '../content/dsl.ts';
import { useL } from '../lib/i18n.tsx';
import { cx, off } from '../ui/kit.tsx';
import { CodeLines } from '../learn/Code.tsx';
import { Say, Seg, Slider, Stage, StepBar, useSteps } from './parts.tsx';

/* ------------------------------------------------------------------ hash table */
/** Java's documented String.hashCode: s[0]*31^(n-1) + … + s[n-1], in 32-bit arithmetic. */
export const javaHash = (s: string) => [...s].reduce((h, c) => (Math.imul(h, 31) + c.charCodeAt(0)) | 0, 0);
/** The bucket HashMap picks: mix the high bits in, then keep the low bits. */
export const bucketOf = (s: string, size = 8) => (javaHash(s) ^ (javaHash(s) >>> 16)) & (size - 1);
const FIRST: [string, string][] = [['Lina', '91'], ['Omar', '78'], ['Sara', '85']];
export function HashVis() {
  const l = useL();
  const [map, setMap] = useState(FIRST);
  const [key, setKey] = useState('Yusuf');
  const [act, setAct] = useState<{ k: string; kind: 'put' | 'get'; hit: boolean; n: number } | null>(null);
  const b = bucketOf(key);
  const go = (kind: 'put' | 'get') => {
    const k = key.trim();
    if (!k) return;
    const hit = map.some(([x]) => x === k);
    if (kind === 'put' && !hit && map.length < 9) setMap([...map, [k, String(60 + (Math.abs(javaHash(k)) % 40))]]);
    setAct({ k, kind, hit, n: (act?.n ?? 0) + 1 });
  };
  const ab = act ? bucketOf(act.k) : -1;
  const others = act ? map.filter(([x]) => x !== act.k && bucketOf(x) === ab).length : 0;
  return (
    <Stage title={['How a key finds its value without searching', 'كيف يجد المفتاح قيمته دون بحث']} lead={['A formula turns the key into a number, and the number picks a box. This uses Java’s real formula for text and a table with 8 boxes.', 'تحوّل معادلةٌ المفتاحَ إلى رقم، والرقم يحدد الصندوق. هنا معادلة جافا الحقيقية للنصوص مع جدول فيه 8 صناديق.']} foot={<>
      <input dir="ltr" className="field w-40 font-mono" value={key} maxLength={10} onChange={(e) => setKey(e.target.value)} aria-label={l(['Key', 'المفتاح'])} />
      <button type="button" className="btn btn-main btn-sm" onClick={() => go('put')}>{l(['Put it in', 'أضفه'])}</button>
      <button type="button" className="btn btn-soft btn-sm" onClick={() => go('get')}>{l(['Look it up', 'ابحث عنه'])}</button>
      <button type="button" className="btn btn-sm ms-auto text-mute" onClick={() => { setMap(FIRST); setAct(null); }}>{l(['Reset', 'إعادة ضبط'])}</button>
    </>}>
      <p dir="ltr" className="mb-5 flex flex-wrap items-center justify-center gap-2.5 font-mono text-sm md:text-base"><span className="rounded-lg bg-white/8 px-3 py-1.5">&quot;{key}&quot;</span><span className="text-dim">→</span><span className="text-mute">{javaHash(key)}</span><span className="text-dim">→</span><span className="rounded-lg bg-tint/25 px-3 py-1.5 text-fg">{l(['box', 'الصندوق'])} {b}</span></p>
      <div dir="ltr" className="grid grid-cols-2 gap-2.5 sm:grid-cols-4">
        {Array.from({ length: 8 }, (_, i) => (
          <motion.div key={`${i}-${ab === i ? act?.n : ''}`} animate={ab === i ? { scale: [1, 1.05, 1] } : {}} className={cx('min-h-24 rounded-xl border p-2 font-mono text-sm transition-colors duration-500', ab === i ? 'border-tint bg-tint/15' : 'border-line bg-black/25')}>
            <span className="text-xs text-dim">{i}</span>
            <AnimatePresence>{map.filter(([k]) => bucketOf(k) === i).map(([k, v]) => <motion.div key={k} layout initial={{ y: -20, opacity: 0 }} animate={{ y: 0, opacity: 1 }} exit={{ opacity: 0 }} className={cx('mt-1 flex justify-between rounded-md px-2 py-0.5', act?.k === k ? 'bg-tint/40' : 'bg-white/8')}><span>{k}</span><span className="text-[#ffb985]">{v}</span></motion.div>)}</AnimatePresence>
          </motion.div>
        ))}
      </div>
      <Say className="mt-4" t={!act ? ['Type a name and put it in, or look one up.', 'اكتب اسمًا وأضفه، أو ابحث عن اسم موجود.'] : act.kind === 'get' && !act.hit ? [`Box ${ab} was checked and \`${act.k}\` is not there, so the answer is “not found”. The other seven boxes were never opened.`, `فُحص الصندوق ${ab} ولم يوجد فيه \`${act.k}\`، فالجواب «غير موجود». الصناديق السبعة الأخرى لم تُفتح أصلًا.`] : others ? [`Box ${ab} holds more than one key: a **collision**. That is normal; the keys inside are compared one by one.`, `الصندوق ${ab} فيه أكثر من مفتاح، ويسمى هذا **تصادمًا (collision)**. هذا طبيعي، فتُقارن المفاتيح داخله واحدًا واحدًا.`] : [`Straight to box ${ab}. With a million keys it would still be one jump, as long as the table grows with them.`, `مباشرة إلى الصندوق ${ab}. حتى مع مليون مفتاح تبقى قفزة واحدة ما دام الجدول يكبر معها.`]} />
    </Stage>
  );
}

/* ------------------------------------------------------------------ rows and columns */
function Grid({ lang }: { lang: ProgLang }) {
  const l = useL();
  const G = [[3, 8, 1, 6], [7, 2, 9, 4], [5, 0, 8, 2]];
  const s = useSteps(12, 420);
  const [pick, setPick] = useState<[number, number]>([1, 2]);
  const auto = s.i > 0;
  const [r, c] = auto ? [Math.floor((s.i - 1) / 4), (s.i - 1) % 4] : pick;
  const code = lang === 'python' ? 'for row in range(3):\n    for col in range(4):\n        print(grid[row][col])' : 'for (int row = 0; row < 3; row++) {\n    for (int col = 0; col < 4; col++) {\n        System.out.println(grid[row][col]);\n    }\n}';
  return (
    <Stage tint={lang} title={['Rows of rows', 'صفوف داخل صفوف']} lead={['Tap a cell to see its address, or let two nested loops visit them all.', 'اضغط على خلية لترى عنوانها، أو دع حلقتين متداخلتين تزوران الجميع.']} foot={<StepBar s={s} go={['Visit every cell', 'زُر كل الخلايا']} />}>
      <div className="grid items-center gap-6 md:grid-cols-[1fr_1.1fr]">
        <div dir="ltr" className="mx-auto grid w-full max-w-sm grid-cols-[1.4rem_repeat(4,1fr)] gap-1.5 font-mono">
          <span />{[0, 1, 2, 3].map((k) => <span key={k} className={cx('text-center text-sm', k === c ? 'text-tint' : 'text-dim')}>{k}</span>)}
          {G.map((row, i) => [
            <span key={`r${i}`} className={cx('self-center text-sm', i === r ? 'text-tint' : 'text-dim')}>{i}</span>,
            ...row.map((v, j) => {
              const on = i === r && j === c;
              const seen = auto && i * 4 + j < s.i - 1;
              return <button key={`${i}${j}`} type="button" aria-label={l([`Row ${i}, column ${j}, value ${v}`, `الصف ${i}، العمود ${j}، القيمة ${v}`])} onClick={() => { s.reset(); setPick([i, j]); }} className={cx('aspect-square rounded-xl border text-xl transition-colors duration-200', on ? 'border-tint bg-tint/40 text-fg' : i === r || j === c ? 'border-line-2 bg-white/8' : seen ? 'border-line bg-tint/12' : 'border-line bg-black/30 text-mute')}>{v}</button>;
            }),
          ])}
        </div>
        <div className="min-w-0"><p dir="ltr" className="mb-4 text-center font-mono text-2xl">grid[{r}][{c}] <span className="text-dim">→</span> <span className="text-[#ffb985]">{G[r]![c]}</span></p><div className="rounded-2xl border border-line bg-black/35"><CodeLines code={code} lang={lang} mark={(n) => (auto && n === 3 ? 'bg-tint/18' : undefined)} /></div></div>
      </div>
      <Say className="mt-5" t={auto ? [`Row ${r} stays while the inner loop runs through columns 0 to 3. Then the row moves on: 3 × 4 = 12 visits.`, `يبقى الصف ${r} ثابتًا بينما تمر الحلقة الداخلية على الأعمدة من 0 إلى 3، ثم ينتقل الصف: 3 × 4 = 12 زيارة.`] : ['First the row, then the column. Both count from 0.', 'الصف أولًا ثم العمود، وكلاهما يبدأ من 0.']} />
    </Stage>
  );
}
export const GridPyVis = () => <Grid lang="python" />;
export const GridJavaVis = () => <Grid lang="java" />;

/* ------------------------------------------------------------------ where a name is looked up */
const SCOPE = 'tax = 0.2\n\ndef price_with_tax(price):\n    total = price + price * tax\n    return round(total, 2)\n\nprint(price_with_tax(50))';
const NAMES: { n: string; at: number }[] = [{ n: 'total', at: 0 }, { n: 'price', at: 0 }, { n: 'tax', at: 1 }, { n: 'round', at: 2 }, { n: 'discount', at: 3 }];
export function ScopeVis() {
  const l = useL();
  const [pick, setPick] = useState(2);
  const p = NAMES[pick]!;
  const s = useSteps(Math.min(p.at, 2), 900, pick);
  const boxes: { t: Loc; has: string[] }[] = [{ t: ['Inside the function (local)', 'داخل الدالة (محلي)'], has: ['price', 'total'] }, { t: ['The file (global)', 'الملف (عام)'], has: ['tax', 'price_with_tax'] }, { t: ['Built into Python', 'مدمج في بايثون'], has: ['round', 'print', 'len', '…'] }];
  const found = s.i === p.at;
  const lost = p.at === 3 && s.i === 2;
  return (
    <Stage tint="python" title={['Where does Python look for a name?', 'أين تبحث بايثون عن الاسم؟']} lead={['We are inside `price_with_tax`. Choose a name and follow the search outward.', 'نحن داخل `price_with_tax`. اختر اسمًا وتابع البحث من الداخل إلى الخارج.']} foot={<StepBar s={s} go={['Search', 'ابحث']} />}>
      <Seg label={['Name', 'الاسم']} value={pick} onChange={setPick} options={NAMES.map((n, i) => ({ v: i, t: n.n }))} />
      <div className="mt-5 grid gap-5 lg:grid-cols-[1fr_1.1fr]">
        <div className="min-w-0 self-start rounded-2xl border border-line bg-black/35"><CodeLines code={SCOPE} lang="python" /></div>
        <div className="grid gap-2.5">
          {boxes.map((b, i) => (
            <div key={i} className={cx('rounded-2xl border p-3.5 transition-colors duration-400', s.i === i ? (found ? 'border-ok/60 bg-ok/10' : lost ? 'border-bad/60 bg-bad/10' : 'border-tint/60 bg-tint/10') : s.i > i ? 'border-dashed border-line opacity-80' : 'border-line')} style={{ marginInline: `${(2 - i) * 1.1}rem 0` }}>
              <p className="flex items-center gap-2 text-sm text-mute">{l(b.t)}{s.i === i && found && <CircleCheck size={16} className="text-ok" aria-hidden="true" />}{s.i > i && <span>· {l(['not here', 'ليس هنا'])}</span>}</p>
              <p dir="ltr" className="mt-1.5 flex flex-wrap gap-1.5 font-mono text-sm">{b.has.map((n) => <span key={n} className={cx('rounded-md px-2 py-0.5', n === p.n && s.i === i ? 'bg-ok text-void' : 'bg-white/8')}>{n}</span>)}</p>
            </div>
          ))}
        </div>
      </div>
      <Say className="mt-5" t={found ? [`Found \`${p.n}\`. Python stops at the first match.`, `وُجد \`${p.n}\`. تتوقف بايثون عند أول تطابق.`] : lost ? [`\`${p.n}\` is nowhere, so the program stops with \`NameError: name '${p.n}' is not defined\`.`, `الاسم \`${p.n}\` غير موجود في أي مكان، فيتوقف البرنامج مع \`NameError: name '${p.n}' is not defined\`.`] : [`\`${p.n}\` is not here, so Python looks one level further out.`, `\`${p.n}\` ليس هنا، فتنظر بايثون إلى المستوى الخارجي التالي.`]} />
    </Stage>
  );
}

/* ------------------------------------------------------------------ recursion */
function Recursion({ lang }: { lang: ProgLang }) {
  const [n, setN] = useState(4);
  const s = useSteps(n * 2 - 1, 1000, n);
  const depth = s.i < n ? s.i + 1 : 2 * n - 1 - s.i;
  const back = s.i >= n - 1;
  const fact = (k: number): number => (k <= 1 ? 1 : k * fact(k - 1));
  const code = lang === 'python' ? 'def factorial(n):\n    if n == 1:\n        return 1\n    return n * factorial(n - 1)' : 'static int factorial(int n) {\n    if (n == 1) {\n        return 1;\n    }\n    return n * factorial(n - 1);\n}';
  const cur = n - depth + 1;
  return (
    <Stage tint={lang} title={['Calls waiting for calls', 'استدعاءات تنتظر استدعاءات']} lead={['`factorial(4)` means 4 × 3 × 2 × 1. Each call hands a smaller problem to the next one.', '`factorial(4)` تعني 4 × 3 × 2 × 1. كل استدعاء يسلّم مسألة أصغر إلى الذي يليه.']} foot={<><StepBar s={s} /><Slider label="n" value={n} min={1} max={6} onChange={setN} /></>}>
      <div className="grid gap-6 md:grid-cols-2">
        <div className="min-w-0 self-start rounded-2xl border border-line bg-black/35"><CodeLines code={code} lang={lang} mark={(k) => { const base = [2, 3]; const rec = lang === 'python' ? 4 : 5; return depth === 0 ? undefined : cur === 1 ? (base.includes(k) ? 'bg-ok/14' : undefined) : k === rec ? 'bg-tint/18' : undefined; }} /></div>
        <div dir="ltr" className="flex min-h-72 flex-col-reverse justify-start gap-1.5 font-mono">
          <AnimatePresence>
            {Array.from({ length: depth }, (_, i) => n - i).map((k, i) => {
              const top = i === depth - 1;
              return (
                <motion.div key={k} layout initial={{ y: -26, opacity: 0 }} animate={{ y: 0, opacity: 1 }} exit={{ y: -26, opacity: 0 }} className={cx('flex items-center justify-between rounded-xl border px-4 py-2', top ? (back ? 'border-ok/60 bg-ok/12' : 'border-tint bg-tint/20') : 'border-line bg-white/[0.03] text-mute')} style={{ marginInlineStart: `${i * 0.5}rem` }}>
                  <span>factorial({k})</span>
                  <span className="text-sm">{top && back ? <span className="text-ok">→ {fact(k)}</span> : k === 1 ? '1' : `${k} × ?`}</span>
                </motion.div>
              );
            })}
          </AnimatePresence>
        </div>
      </div>
      <Say className="mt-4" t={depth === 0 ? [`All calls are finished. The answer is \`${fact(n)}\`.`, `انتهت كل الاستدعاءات، والجواب هو \`${fact(n)}\`.`] : !back ? [`\`factorial(${cur})\` cannot answer yet. It waits for \`factorial(${cur - 1})\`.`, `لا تستطيع \`factorial(${cur})\` الإجابة بعد، فتنتظر \`factorial(${cur - 1})\`.`] : cur === 1 ? ['`n` is 1: the **base case**. It answers without another call, so the pile can start to shrink.', 'قيمة `n` هي 1: هذه **حالة الأساس**. تجيب دون استدعاء جديد، فيبدأ المكدّس بالتناقص.'] : [`\`factorial(${cur})\` received \`${fact(cur - 1)}\` and returns \`${cur} × ${fact(cur - 1)} = ${fact(cur)}\`.`, `تسلّمت \`factorial(${cur})\` القيمة \`${fact(cur - 1)}\` وتعيد \`${cur} × ${fact(cur - 1)} = ${fact(cur)}\`.`]} />
    </Stage>
  );
}
export const RecursionPyVis = () => <Recursion lang="python" />;
export const RecursionJavaVis = () => <Recursion lang="java" />;

/* ------------------------------------------------------------------ items flowing through steps */
function Flow({ lang }: { lang: ProgLang }) {
  const l = useL();
  const nums = [1, 2, 3, 4, 5, 6];
  const states = useMemo(() => {
    const list: { n: number; at: 0 | 1 | 2 | 3; out: number[] }[] = [{ n: 0, at: 0, out: [] }];
    const out: number[] = [];
    for (const n of nums) {
      list.push({ n, at: 1, out: [...out] });
      if (n % 2) continue;
      list.push({ n, at: 2, out: [...out] });
      out.push(n * 10);
      list.push({ n, at: 3, out: [...out] });
    }
    return list;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  const s = useSteps(states.length - 1, 800);
  const st = states[s.i]!;
  const code = lang === 'java' ? 'List<Integer> result = numbers.stream()\n        .filter(n -> n % 2 == 0)\n        .map(n -> n * 10)\n        .toList();' : 'def tens(numbers):\n    for n in numbers:\n        if n % 2 == 0:\n            yield n * 10\n\nresult = list(tens(numbers))';
  const col = (i: number, t: Loc | string, body: React.ReactNode) => <div className={cx('min-h-32 rounded-2xl border p-3 transition-colors duration-300', st.at === i && s.i ? 'border-tint bg-tint/12' : 'border-line bg-black/25')}><p className="mb-2 text-center text-sm text-mute">{typeof t === 'string' ? <span dir="ltr" className="font-mono">{t}</span> : l(t)}</p><div dir="ltr" className="flex flex-wrap justify-center gap-1.5">{body}</div></div>;
  const chip = (n: number, k: string, cls = 'bg-tint text-void') => <motion.span key={k} layoutId={`flow-${lang}-${k}`} className={cx('grid h-9 min-w-9 place-items-center rounded-lg px-1.5 font-mono font-semibold', cls)}>{n}</motion.span>;
  return (
    <Stage tint={lang} title={['One item at a time', 'عنصر واحد في كل مرة']} lead={['Watch the order. Number 2 goes all the way through before 3 even starts.', 'راقب الترتيب: يمر العدد 2 عبر كل المراحل قبل أن يبدأ العدد 3 أصلًا.']} foot={<StepBar s={s} />}>
      <div className="mb-4 rounded-2xl border border-line bg-black/35"><CodeLines code={code} lang={lang} /></div>
      <div className="grid gap-3 sm:grid-cols-4">
        {col(0, ['Waiting', 'في الانتظار'], nums.filter((n) => n > st.n).map((n) => chip(n, `n${n}`, 'bg-white/12 text-fg')))}
        {col(1, 'n % 2 == 0 ?', st.at === 1 && chip(st.n, `n${st.n}`, st.n % 2 ? 'bg-bad text-void' : 'bg-ok text-void'))}
        {col(2, 'n * 10', st.at === 2 && chip(st.n * 10, `r${st.n * 10}`))}
        {col(3, ['Result', 'النتيجة'], st.out.map((n) => chip(n, `r${n}`)))}
      </div>
      <Say className="mt-4" t={s.i === 0 ? ['Six numbers are waiting. Nothing is calculated until someone asks for a result.', 'ستة أعداد في الانتظار. لا يُحسب شيء حتى يطلب أحد النتيجة.'] : st.at === 1 ? (st.n % 2 ? [`\`${st.n}\` is odd, so it is dropped here.`, `\`${st.n}\` عدد فردي فيُستبعد هنا.`] : [`\`${st.n}\` is even and may pass.`, `\`${st.n}\` عدد زوجي فيُسمح له بالمرور.`]) : st.at === 2 ? [`\`${st.n}\` becomes \`${st.n * 10}\`.`, `\`${st.n}\` يصبح \`${st.n * 10}\`.`] : [`\`${st.n * 10}\` joins the result. Then the next number is fetched.`, `ينضم \`${st.n * 10}\` إلى النتيجة، ثم يُطلب العدد التالي.`]} />
    </Stage>
  );
}
export const FlowPyVis = () => <Flow lang="python" />;
export const FlowJavaVis = () => <Flow lang="java" />;

/* ------------------------------------------------------------------ array list or linked list */
export function LinkedVis() {
  const l = useL();
  const [kind, setKind] = useState<'array' | 'linked'>('array');
  const [at, setAt] = useState(1);
  const s = useSteps(2, 1500, `${kind}${at}`);
  const base = ['A', 'B', 'C', 'D', 'E'];
  const after = [...base.slice(0, at), 'X', ...base.slice(at)];
  const done = s.i === 2;
  const list = done ? after : base;
  const moved = base.length - at;
  return (
    <Stage tint="java" title={['Two ways to keep a list', 'طريقتان لحفظ قائمة']} lead={['Insert X and compare the work each one has to do.', 'أدخل X وقارن العمل الذي يلزم كل طريقة.']} foot={<><StepBar s={s} go={['Insert X', 'أدخل X']} /><Slider label={['Position', 'الموضع']} value={at} min={0} max={5} onChange={setAt} /></>}>
      <Seg label={['Kind of list', 'نوع القائمة']} value={kind} onChange={setKind} options={[{ v: 'array', t: 'ArrayList' }, { v: 'linked', t: 'LinkedList' }]} />
      <div dir="ltr" className="scroll-x mt-6 pb-2">
        <div className={cx('flex min-h-24 min-w-max items-center', kind === 'array' ? 'gap-1' : 'gap-0')}>
          {list.map((c, i) => {
            const shift = kind === 'array' && s.i === 1 && i >= at;
            const look = kind === 'linked' && s.i === 1 && i < at;
            return (
              <motion.div key={c} layout transition={{ type: 'spring', stiffness: 260, damping: 26 }} className="flex items-center">
                <motion.span animate={{ x: shift ? 14 : 0, y: c === 'X' ? [-26, 0] : 0 }} className={cx('grid h-14 w-14 place-items-center rounded-xl border font-mono text-xl', c === 'X' ? 'border-ok bg-ok/25' : shift ? 'border-tint bg-tint/30' : look ? 'border-cyan bg-cyan/20' : 'border-line-2 bg-white/[0.05]')}>{c}</motion.span>
                {kind === 'linked' && i < list.length - 1 && <motion.span layout className={cx('mx-1 h-0.5 w-7', done && (c === 'X' || list[i + 1] === 'X') ? 'bg-ok' : 'bg-white/35')} />}
              </motion.div>
            );
          })}
        </div>
      </div>
      <Say className="mt-3" t={kind === 'array' ? (s.i === 0 ? ['An `ArrayList` keeps its items side by side, so it can jump to any position at once.', 'تحفظ `ArrayList` عناصرها متجاورة، فتقفز إلى أي موضع فورًا.'] : s.i === 1 ? [`To make room, ${moved} item${moved === 1 ? '' : 's'} must move one place.`, `لإفساح المكان يجب أن تتحرك عناصر عددها ${moved} بمقدار موضع واحد.`] : [`X is in. Items moved: ${moved}.`, `دخل X. عدد العناصر التي تحركت: ${moved}.`]) : s.i === 0 ? ['A `LinkedList` keeps each item with links to its neighbours. There is no jumping: it has to walk.', 'تحفظ `LinkedList` كل عنصر مع روابط إلى جيرانه. لا يوجد قفز، بل مشي من عنصر إلى آخر.'] : s.i === 1 ? [`First it walks past ${at} item${at === 1 ? '' : 's'} to find the place.`, `أولًا يمشي متجاوزًا عناصر عددها ${at} ليصل إلى المكان.`] : ['Then only the links next to X change; nothing moves. In practice `ArrayList` is still faster for most programs, because walking through scattered memory is slow.', 'ثم تتغير الروابط المجاورة لـ X فقط ولا يتحرك شيء. ومع ذلك تبقى `ArrayList` أسرع في معظم البرامج عمليًا، لأن المشي بين مواضع متباعدة في الذاكرة بطيء.']} />
      <span className="sr-only">{l(['Order', 'الترتيب'])}: {list.join(' ')}</span>
    </Stage>
  );
}

/* ------------------------------------------------------------------ two threads */
export function ThreadsVis() {
  const l = useL();
  const [mode, setMode] = useState<1 | 2>(1);
  const [t, setT] = useState(0);
  const [run, setRun] = useState(false);
  const raf = useRef(0);
  const JOBS = [{ n: ['Download photo', 'تنزيل صورة'] as Loc, d: 3 }, { n: ['Save report', 'حفظ التقرير'] as Loc, d: 2 }];
  const total = mode === 1 ? 5 : 3;
  useEffect(() => {
    if (!run) return;
    const t0 = performance.now() - t * 1000;
    const tick = (now: number) => {
      const v = Math.min((now - t0) / 1000, total);
      setT(v);
      if (v < total) raf.current = requestAnimationFrame(tick);
      else setRun(false);
    };
    raf.current = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf.current);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [run, total]);
  const prog = (i: number) => Math.max(0, Math.min(1, (mode === 1 && i === 1 ? t - 3 : t) / JOBS[i]!.d));
  return (
    <Stage tint="java" title={['One worker or two', 'عامل واحد أو اثنان']} lead={['Two jobs that take 3 and 2 seconds. Run them on one thread, then on two.', 'مهمتان تستغرقان 3 ثوانٍ وثانيتين. شغّلهما على خيط واحد ثم على خيطين.']} foot={<>
      <button type="button" className="btn btn-main btn-sm" onClick={() => { setT(0); setRun(true); }} {...off(run)}>{l(['Start', 'ابدأ'])}</button>
      <Seg label={['Threads', 'الخيوط']} value={mode} onChange={(v) => { setMode(v); setT(0); setRun(false); }} options={[{ v: 1, t: ['One thread', 'خيط واحد'] }, { v: 2, t: ['Two threads', 'خيطان'] }]} />
      <span dir="ltr" className="ms-auto font-mono text-lg tabular-nums">{t.toFixed(1)} s</span>
    </>}>
      <div className="grid gap-4">
        {JOBS.map((j, i) => (
          <div key={i} className="grid items-center gap-2 sm:grid-cols-[9rem_1fr]">
            <span className="text-[0.95rem] text-mute">{l(j.n)}</span>
            <div dir="ltr" className="relative h-10 rounded-xl bg-black/35">
              <div className="absolute inset-y-0 overflow-hidden rounded-xl border border-tint/40 bg-tint/10" style={{ left: `${(mode === 1 && i === 1 ? 3 : 0) * 20}%`, width: `${j.d * 20}%` }}><div className="h-full bg-gradient-to-r from-tint to-tint-2" style={{ width: `${prog(i) * 100}%` }} /></div>
            </div>
          </div>
        ))}
        <div className="grid gap-2 sm:grid-cols-[9rem_1fr]"><span className="max-sm:hidden" /><div dir="ltr" className="grid grid-cols-5 text-xs text-dim">{[0, 1, 2, 3, 4].map((x) => <span key={x}>{x} s</span>)}</div></div>
      </div>
      <Say className="mt-3" t={mode === 1 ? ['One thread does one job, then the next: 3 + 2 = 5 seconds.', 'ينجز الخيط الواحد مهمة ثم التالية: 3 + 2 = 5 ثوانٍ.'] : ['Two threads overlap, so everything is done after 3 seconds, the length of the longest job. The order in which they finish is not guaranteed unless you wait for them.', 'يعمل الخيطان في الوقت نفسه فينتهي كل شيء بعد 3 ثوانٍ، وهي مدة أطول مهمة. لكن ترتيب انتهائهما غير مضمون ما لم تنتظرهما.']} />
    </Stage>
  );
}

/* ------------------------------------------------------------------ errors change the path */
function ErrorFlow({ lang }: { lang: ProgLang }) {
  const l = useL();
  const [inp, setInp] = useState<'5' | 'abc' | '0'>('5');
  const E = lang === 'python' ? ['ValueError', 'ZeroDivisionError'] : ['NumberFormatException', 'ArithmeticException'];
  const code = lang === 'python'
    ? `try:\n    n = int(text)\n    print(100 // n)\nexcept ValueError:\n    print("Not a number")\nexcept ZeroDivisionError:\n    print("Cannot divide by zero")\nfinally:\n    print("Goodbye")`
    : `try {\n    int n = Integer.parseInt(text);\n    System.out.println(100 / n);\n} catch (NumberFormatException e) {\n    System.out.println("Not a number");\n} catch (ArithmeticException e) {\n    System.out.println("Cannot divide by zero");\n} finally {\n    System.out.println("Goodbye");\n}`;
  const path = { '5': [2, 3, 9], abc: [2, 4, 5, 9], '0': [2, 3, 6, 7, 9] }[inp];
  const fail = { '5': 0, abc: 2, '0': 3 }[inp];
  const s = useSteps(path.length, 1200, inp);
  const cur = s.i ? path[s.i - 1]! : 0;
  const outs: [number, string][] = [[3, inp === '5' ? '20' : ''], [5, 'Not a number'], [7, 'Cannot divide by zero'], [9, 'Goodbye']];
  const shown = outs.filter(([ln, t]) => t && path.slice(0, s.i).includes(ln));
  const say: Loc = s.i === 0 ? ['Choose what the user types, then follow the line that runs.', 'اختر ما يكتبه المستخدم، ثم تابع السطر الذي يُنفَّذ.']
    : cur === fail ? [`Line ${cur} fails with \`${E[fail === 2 ? 0 : 1]}\`. The rest of \`try\` is skipped.`, `يفشل السطر ${cur} بالخطأ \`${E[fail === 2 ? 0 : 1]}\`، ويُتخطى ما تبقى من \`try\`.`]
    : cur === 9 ? ['`finally` runs in every case: after success, and after an error.', 'تُنفَّذ `finally` في كل الحالات: بعد النجاح وبعد الخطأ.']
    : cur === 4 || cur === 6 ? ['The first handler that names this kind of error is chosen.', 'يُختار أول معالج يذكر هذا النوع من الأخطاء.']
    : cur === 5 || cur === 7 ? ['The handler deals with it. The program did not crash.', 'يتعامل المعالج مع الخطأ، ولم ينهَر البرنامج.']
    : ['This line works, so the program goes on.', 'نجح هذا السطر فيتابع البرنامج.'];
  return (
    <Stage tint={lang} title={['When a line fails, the path changes', 'عندما يفشل سطر يتغير الطريق']} foot={<StepBar s={s} />}>
      <div className="flex flex-wrap items-center gap-3"><span className="text-mute">{l(['The user types', 'يكتب المستخدم'])}</span><Seg label={['Input', 'الإدخال']} value={inp} onChange={setInp} options={[{ v: '5', t: '5' }, { v: 'abc', t: 'abc' }, { v: '0', t: '0' }]} /></div>
      <div className="mt-5 grid gap-4 md:grid-cols-[minmax(0,max-content)_minmax(11rem,1fr)]">
        <div className="min-w-0 rounded-2xl border border-line bg-black/35"><CodeLines code={code} lang={lang} mark={(n) => (n === cur ? (n === fail ? 'bg-bad/22' : 'bg-tint/22') : path.slice(0, s.i).includes(n) ? 'bg-white/[0.045]' : undefined)} /></div>
        <div className="rounded-2xl border border-line bg-black/55 p-4"><p className="mb-1.5 text-sm text-mute">{l(['Screen', 'الشاشة'])}</p><div dir="ltr" className="font-mono">{shown.map(([ln, t]) => <motion.div key={ln} initial={{ opacity: 0, x: -10 }} animate={{ opacity: 1, x: 0 }}>{t}</motion.div>)}</div>{cur === fail && s.i > 0 && <p className="mt-2 flex items-center gap-2 font-mono text-sm break-all text-bad"><TriangleAlert size={15} className="shrink-0" aria-hidden="true" />{E[fail === 2 ? 0 : 1]}</p>}</div>
      </div>
      <Say t={say} className="mt-4" />
    </Stage>
  );
}
export const ErrorPyVis = () => <ErrorFlow lang="python" />;
export const ErrorJavaVis = () => <ErrorFlow lang="java" />;
