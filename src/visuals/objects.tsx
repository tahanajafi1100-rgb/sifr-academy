/** Diagrams about classes, objects and learning machines. */
import { Cat, Dog, Lock, PawPrint } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { useMemo, useRef, useState } from 'react';
import type { Loc, ProgLang } from '../content/dsl.ts';
import { useL } from '../lib/i18n.tsx';
import { cx, off } from '../ui/kit.tsx';
import net from './digit-net.json';
import { Say, Seg, Slider, Stage, useSteps } from './parts.tsx';

/* ------------------------------------------------------------------ one class, many objects */
const HUES = ['#a993ff', '#55e0ea', '#ff9d57', '#5fe0a0', '#ff8fc4'];
const NAMES = ['Rex', 'Luna', 'Simba', 'Nour', 'Bobby'];
function Blueprint({ lang }: { lang: ProgLang }) {
  const l = useL();
  const [dogs, setDogs] = useState<{ name: string; tricks: number; id: number }[]>([]);
  const [last, setLast] = useState<{ code: string; say: Loc } | null>(null);
  const make = () => {
    const i = dogs.length;
    const name = NAMES[i]!;
    setDogs([...dogs, { name, tricks: 0, id: i }]);
    setLast({ code: lang === 'python' ? `${name.toLowerCase()} = Dog("${name}")` : `Dog ${name.toLowerCase()} = new Dog("${name}");`, say: ['A new object was built from the class. It has its own `name` and its own `tricks`.', 'بُني كائن جديد من الصنف، وله `name` خاص به و`tricks` خاصة به.'] });
  };
  const learn = (id: number) => {
    const d = dogs[id]!;
    setDogs((all) => all.map((x) => (x.id === id ? { ...x, tricks: x.tricks + 1 } : x)));
    setLast({ code: `${d.name.toLowerCase()}.learn()${lang === 'java' ? ';' : ''}`, say: [`The method ran **for ${d.name} only**. The other objects did not change.`, `نُفِّذت الدالة **على ${d.name} فقط**، ولم تتغير بقية الكائنات.`] });
  };
  return (
    <Stage tint={lang} title={['One class, many objects', 'صنف واحد وكائنات كثيرة']} lead={['The class is the plan. Build a few objects from it, then teach one of them a trick.', 'الصنف هو المخطط. ابنِ منه عدة كائنات، ثم علّم أحدها حيلة.']} foot={<>
      <button type="button" className="btn btn-main btn-sm" onClick={make} {...off(dogs.length >= NAMES.length)}>{l(['Build an object', 'ابنِ كائنًا'])}</button>
      <button type="button" className="btn btn-soft btn-sm" onClick={() => { setDogs([]); setLast(null); }} {...off(!dogs.length)}>{l(['Start over', 'من البداية'])}</button>
      {last && <code className="ltr ms-auto text-[0.9rem] text-mute">{last.code}</code>}
    </>}>
      <div className="grid gap-5 md:grid-cols-[13rem_1fr]">
        <div dir="ltr" className="self-start rounded-2xl border-2 border-dashed border-tint/60 bg-tint/6 p-4 font-mono text-sm">
          <p className="flex items-center gap-2 text-base text-tint"><PawPrint size={18} aria-hidden="true" />class Dog</p>
          <p className="mt-3 font-sans text-xs text-dim" dir="auto">{l(['every dog has', 'لكل كلب'])}</p><p>name</p><p>tricks</p>
          <p className="mt-3 font-sans text-xs text-dim" dir="auto">{l(['every dog can', 'يستطيع كل كلب'])}</p><p>learn()</p>
        </div>
        <div dir="ltr" className="flex min-h-56 flex-wrap content-start gap-3">
          <AnimatePresence>
            {dogs.map((d) => (
              <motion.div key={d.id} layout initial={{ x: -90, scale: 0.6, opacity: 0 }} animate={{ x: 0, scale: 1, opacity: 1 }} exit={{ opacity: 0, scale: 0.8 }} transition={{ type: 'spring', stiffness: 220, damping: 20 }} className="w-36 rounded-2xl border bg-black/30 p-3 font-mono text-sm" style={{ borderColor: `${HUES[d.id]}88` }}>
                <Dog size={34} strokeWidth={1.4} style={{ color: HUES[d.id] }} aria-hidden="true" />
                <p className="mt-2 flex justify-between"><span className="text-dim">name</span><span className="text-[#96e6b3]">{d.name}</span></p>
                <p className="flex justify-between"><span className="text-dim">tricks</span><motion.span key={d.tricks} initial={{ scale: 1.8 }} animate={{ scale: 1 }} className="text-[#ffb985]">{d.tricks}</motion.span></p>
                <button type="button" onClick={() => learn(d.id)} className="mt-2 w-full rounded-lg bg-white/10 py-1.5 transition-colors hover:bg-white/18">.learn()</button>
              </motion.div>
            ))}
          </AnimatePresence>
          {!dogs.length && <p className="self-center font-sans text-dim" dir="auto">{l(['No objects yet. A plan alone does not bark.', 'لا توجد كائنات بعد. المخطط وحده لا ينبح.'])}</p>}
        </div>
      </div>
      <Say t={last?.say ?? ['Press “Build an object”. The line of code that does it appears below.', 'اضغط «ابنِ كائنًا»، وسيظهر في الأسفل السطر البرمجي الذي يفعل ذلك.']} className="mt-4" />
    </Stage>
  );
}
export const BlueprintPyVis = () => <Blueprint lang="python" />;
export const BlueprintJavaVis = () => <Blueprint lang="java" />;

/* ------------------------------------------------------------------ guarding data */
function Capsule({ lang }: { lang: ProgLang }) {
  const l = useL();
  const [bal, setBal] = useState(100);
  const [msg, setMsg] = useState<{ ok: boolean; say: Loc; n: number } | null>(null);
  const set = (ok: boolean, say: Loc) => setMsg({ ok, say, n: (msg?.n ?? 0) + 1 });
  const end = lang === 'java' ? ';' : '';
  const acts: { code: string; run: () => void }[] = [
    { code: `account.deposit(50)${end}`, run: () => { setBal(bal + 50); set(true, ['The method checked the amount, then changed the balance itself.', 'فحصت الدالة المبلغ ثم غيّرت الرصيد بنفسها.']); } },
    { code: `account.withdraw(500)${end}`, run: () => { if (bal >= 500) { setBal(bal - 500); set(true, ['There was enough money, so the withdrawal went through.', 'كان الرصيد كافيًا فتم السحب.']); } else set(false, [`Refused: the balance is only ${bal}. The rule lives in one place, inside the class.`, `مرفوض: الرصيد ${bal} فقط. القاعدة مكتوبة في مكان واحد داخل الصنف.`]); } },
    { code: lang === 'java' ? 'account.balance = -999;' : 'account.__balance = -999', run: () => set(false, lang === 'java' ? ['The compiler refuses: `balance has private access in Account`. The program does not even start.', 'يرفض المترجم: `balance has private access in Account`، ولا يبدأ البرنامج أصلًا.'] : [`No error, but no harm either: Python made a new, unrelated attribute. The real balance is still ${bal}. In Python hiding is an agreement, not a locked door.`, `لا يظهر خطأ، لكن لا ضرر أيضًا: أنشأت بايثون خاصية جديدة لا علاقة لها. الرصيد الحقيقي ما زال ${bal}. الإخفاء في بايثون اتفاق بين المبرمجين وليس بابًا مقفلًا.`]) },
  ];
  return (
    <Stage tint={lang} title={['Data with a guard', 'بيانات عليها حارس']} lead={['Try to change the balance through the methods, then directly.', 'حاول تغيير الرصيد عن طريق الدوال، ثم مباشرة.']} foot={acts.map((a) => <button key={a.code} type="button" className="btn btn-soft btn-sm ltr font-mono" onClick={a.run}>{a.code}</button>)}>
      <div dir="ltr" className="grid place-items-center py-4">
        <motion.div key={msg?.n ?? 0} animate={msg && !msg.ok ? { x: [0, -9, 8, -5, 0] } : {}} transition={{ duration: 0.4 }} className={cx('grid h-56 w-56 place-items-center rounded-full border-2 transition-colors duration-300', !msg ? 'border-tint/60 bg-tint/8' : msg.ok ? 'border-ok/60 bg-ok/8' : 'border-bad/60 bg-bad/8')}>
          <div className="grid h-32 w-32 place-items-center rounded-full border border-line-2 bg-void text-center"><div><Lock size={18} className="mx-auto text-dim" aria-hidden="true" /><p className="mt-1 font-mono text-xs text-dim">balance</p><motion.p key={bal} initial={{ scale: 1.4 }} animate={{ scale: 1 }} className="text-3xl font-semibold tabular-nums">{bal}</motion.p></div></div>
        </motion.div>
        <p className="-mt-6 flex gap-2 font-mono text-xs"><span className="rounded-full border border-line-2 bg-slate px-3 py-1">deposit()</span><span className="rounded-full border border-line-2 bg-slate px-3 py-1">withdraw()</span></p>
      </div>
      <Say t={msg?.say ?? ['The balance sits inside. The two methods on the rim are the official way in.', 'الرصيد في الداخل، والدالتان على الحافة هما المدخل الرسمي.']} className="mt-3" />
      <span className="sr-only">{l(['Balance', 'الرصيد'])}: {bal}</span>
    </Stage>
  );
}
export const CapsulePyVis = () => <Capsule lang="python" />;
export const CapsuleJavaVis = () => <Capsule lang="java" />;

/* ------------------------------------------------------------------ where a method is found */
const TREE: Record<'Animal' | 'Dog' | 'Cat', { has: Record<string, string>; up?: 'Animal' }> = {
  Animal: { has: { eat: 'Yum', speak: '...' } },
  Dog: { has: { speak: 'Woof' }, up: 'Animal' },
  Cat: { has: { speak: 'Meow' }, up: 'Animal' },
};
function Family({ lang }: { lang: ProgLang }) {
  const l = useL();
  const [who, setWho] = useState<'Dog' | 'Cat'>('Dog');
  const [m, setM] = useState<'speak' | 'eat'>('eat');
  const direct = m in TREE[who].has;
  const s = useSteps(direct ? 1 : 2, 1100, who + m);
  const at = s.i === 0 ? null : s.i === 1 ? who : 'Animal';
  const out = direct ? TREE[who].has[m]! : TREE.Animal.has[m]!;
  const found = s.i === s.last;
  const card = (c: 'Animal' | 'Dog' | 'Cat', Icon: typeof Dog) => (
    <div className={cx('w-40 rounded-2xl border p-3 transition-colors duration-300 md:w-48', at === c ? (found ? 'border-ok bg-ok/12' : 'border-tint bg-tint/15') : 'border-line bg-black/30')}>
      <p className="flex items-center gap-2 font-mono text-tint"><Icon size={18} aria-hidden="true" />{c}</p>
      {Object.keys(TREE[c].has).map((k) => <p key={k} className={cx('mt-1.5 rounded-md px-2 py-0.5 font-mono text-sm', at === c && k === m ? 'bg-ok text-void' : 'bg-white/8')}>{k}()</p>)}
    </div>
  );
  return (
    <Stage tint={lang} title={['Look here first, then in the parent', 'ابحث هنا أولًا ثم عند الأب']} lead={['Choose an animal and an action, then call it.', 'اختر حيوانًا وفعلًا ثم استدعِه.']} foot={<button type="button" className="btn btn-main btn-sm ltr font-mono" onClick={() => { s.reset(); setTimeout(s.play, 60); }}>{who.toLowerCase()}.{m}(){lang === 'java' ? ';' : ''}</button>}>
      <div className="flex flex-wrap gap-3"><Seg label={['Animal', 'الحيوان']} value={who} onChange={setWho} options={[{ v: 'Dog', t: 'Dog' }, { v: 'Cat', t: 'Cat' }]} /><Seg label={['Method', 'الدالة']} value={m} onChange={setM} options={[{ v: 'eat', t: 'eat()' }, { v: 'speak', t: 'speak()' }]} /></div>
      <div dir="ltr" className="mt-6 grid justify-items-center gap-8">
        {card('Animal', PawPrint)}
        <div className="relative flex gap-6 before:absolute before:-top-8 before:left-1/2 before:h-4 before:w-px before:bg-white/25 after:absolute after:-top-4 after:left-[22%] after:right-[22%] after:h-4 after:rounded-t-lg after:border-x after:border-t after:border-white/25 md:gap-14">{card('Dog', Dog)}{card('Cat', Cat)}</div>
      </div>
      <Say className="mt-6" t={s.i === 0 ? [`A \`${who}\` object is asked to \`${m}\`.`, `طُلب من كائن \`${who}\` أن ينفّذ \`${m}\`.`] : found ? (direct ? [`\`${who}\` has its own \`${m}\`, so that one is used: “${out}”. The version in \`Animal\` is **overridden**.`, `لدى \`${who}\` نسخته الخاصة من \`${m}\` فتُستخدم: “${out}”. نسخة \`Animal\` **أُعيد تعريفها (overridden)**.`] : [`Found in the parent: “${out}”. \`${who}\` **inherited** it without writing a single line.`, `وُجدت عند الأب: “${out}”. لقد **ورثها** \`${who}\` دون كتابة أي سطر.`]) : [`\`${who}\` has no \`${m}\` of its own. The search moves up to \`Animal\`.`, `ليس لدى \`${who}\` دالة \`${m}\` خاصة به، فينتقل البحث إلى \`Animal\`.`]} />
      <span className="sr-only">{l(['Result', 'النتيجة'])}: {found ? out : ''}</span>
    </Stage>
  );
}
export const FamilyPyVis = () => <Family lang="python" />;
export const FamilyJavaVis = () => <Family lang="java" />;

/* ------------------------------------------------------------------ a neural network that really runs
   A pointer paints as soon as it goes down. The keyboard and screen readers send a click with no `detail`. */
const g = (s: string) => [...s].map(Number);
const PRESET: [string, number[]][] = [['0', g('0111010001100011000101110')], ['1', g('0010001100001000010001110')], ['4', g('1001010010111110001000010')], ['7', g('1111100001000100010000100')]];
export function NeuralVis() {
  const l = useL();
  const [px, setPx] = useState(PRESET[2]![1]);
  const [ink, setInk] = useState<number | null>(null);
  const r = useMemo(() => {
    const h = net.w1.map((row, j) => Math.tanh(row.reduce((t, w, i) => t + w * px[i]!, net.b1[j]!)));
    const z = net.w2.map((row, k) => row.reduce((t, w, j) => t + w * h[j]!, net.b2[k]!));
    const top = Math.max(...z);
    const e = z.map((v) => Math.exp(v - top));
    const sum = e.reduce((a, b) => a + b, 0);
    return { h, p: e.map((v) => v / sum) };
  }, [px]);
  const best = r.p.indexOf(Math.max(...r.p));
  const paint = (i: number, v: number) => setPx((a) => (a[i] === v ? a : a.map((x, k) => (k === i ? v : x))));
  /** A fast stroke reports only a few points, so this paints what lies between them too. */
  const from = useRef({ x: 0, y: 0 });
  const stroke = ({ clientX, clientY }: { clientX: number; clientY: number }) => {
    if (ink === null) return;
    const { x, y } = from.current;
    from.current = { x: clientX, y: clientY };
    const steps = Math.max(1, Math.ceil(Math.hypot(clientX - x, clientY - y) / 8));
    for (let k = 1; k <= steps; k++) {
      const el = document.elementFromPoint(x + ((clientX - x) * k) / steps, y + ((clientY - y) * k) / steps)?.closest<HTMLElement>('[data-px]');
      if (el) paint(Number(el.dataset.px), ink);
    }
  };
  const blank = !px.some(Boolean);
  const hy = (j: number) => 18 + j * 34;
  const oy = (k: number) => 44 + k * 68;
  return (
    <Stage tint="python" title={['How an AI model reads a drawing', 'كيف يقرأ نموذج ذكاء اصطناعي رسمة']} lead={['A real, tiny neural network running in your browser: 25 inputs, 8 hidden neurons, 4 answers. Draw a 0, 1, 4 or 7.', 'شبكة عصبية صغيرة وحقيقية تعمل في متصفحك: 25 مدخلًا و8 عصبونات مخفية و4 إجابات. ارسم 0 أو 1 أو 4 أو 7.']} foot={<>
      {PRESET.map(([n, p]) => <button key={n} type="button" className="btn btn-soft btn-sm font-mono" onClick={() => setPx(p)}>{n}</button>)}
      <button type="button" className="btn btn-soft btn-sm" onClick={() => setPx(px.map(() => 0))} {...off(blank)}>{l(['Clear', 'امسح'])}</button>
    </>}>
      <div dir="ltr" className="grid items-center gap-6 md:grid-cols-[13rem_1fr]">
        <div className="mx-auto grid w-52 touch-none grid-cols-5 gap-1 rounded-2xl border border-line-2 bg-black/50 p-2" onPointerUp={() => setInk(null)} onPointerLeave={() => setInk(null)} onPointerMove={stroke}>
          {px.map((v, i) => <button key={i} type="button" data-px={i} aria-pressed={!!v} aria-label={l([`Pixel ${i + 1}`, `النقطة ${i + 1}`])} onPointerDown={(e) => { e.currentTarget.releasePointerCapture(e.pointerId); from.current = { x: e.clientX, y: e.clientY }; setInk(v ? 0 : 1); paint(i, v ? 0 : 1); }} onClick={(e) => { if (!e.detail) paint(i, v ? 0 : 1); }} className={cx('aspect-square rounded-md transition-colors', v ? 'bg-fg' : 'bg-white/8')} />)}
        </div>
        <svg viewBox="0 0 420 292" className="w-full" role="img" aria-label={l([`The network’s best guess is ${net.labels[best]}`, `أفضل تخمين للشبكة هو ${net.labels[best]}`])}>
          {r.h.map((a, j) => <line key={`i${j}`} x1="0" y1="146" x2="120" y2={hy(j)} stroke="#fff" strokeOpacity={0.05 + Math.abs(a) * 0.22} strokeWidth="1.4" />)}
          {r.h.map((a, j) => net.w2.map((row, k) => { const c = row[j]! * a; return <line key={`${j}${k}`} x1="140" y1={hy(j)} x2="270" y2={oy(k)} stroke={c > 0 ? '#5fe0a0' : '#ff7d86'} strokeOpacity={Math.min(0.85, Math.abs(c) / 4)} strokeWidth={0.5 + Math.min(3.4, Math.abs(c) * 0.9)} />; }))}
          {r.h.map((a, j) => <g key={j}><circle cx="130" cy={hy(j)} r="12" fill={a > 0 ? '#6d9bff' : '#ff9d57'} fillOpacity={0.12 + Math.abs(a) * 0.85} stroke="rgb(255 255 255 / 0.25)" /></g>)}
          {net.labels.map((n, k) => <g key={n}><circle cx="284" cy={oy(k)} r="17" fill={k === best && !blank ? '#6d9bff' : '#1a1a21'} stroke="rgb(255 255 255 / 0.25)" /><text x="284" y={oy(k) + 6} textAnchor="middle" fontSize="17" fontWeight="600" fill="#fff" fontFamily="Geist Mono Variable">{n}</text><rect x="314" y={oy(k) - 6} width="70" height="12" rx="6" fill="rgb(255 255 255 / 0.08)" /><motion.rect x="314" y={oy(k) - 6} height="12" rx="6" fill={k === best ? '#6d9bff' : '#9090a0'} animate={{ width: 70 * r.p[k]! }} initial={false} /><text x="390" y={oy(k) + 4.5} fontSize="12" fill="#a9a9b7" fontFamily="Geist Mono Variable">{Math.round(r.p[k]! * 100)}%</text></g>)}
        </svg>
      </div>
      <Say className="mt-5" t={blank ? ['Nothing is drawn, yet the network still gives percentages. It cannot say “I do not know” unless it was trained to.', 'لا يوجد أي رسم، ومع ذلك تعطي الشبكة نسبًا مئوية. لا تستطيع أن تقول «لا أعرف» ما لم تُدرَّب على ذلك.'] : [`Each pixel is a 0 or a 1. They are multiplied by learned numbers, called **weights**, and added up, twice. The largest total wins: **${net.labels[best]}**, at ${Math.round(r.p[best]! * 100)}%. Change single pixels and watch it hesitate.`, `كل نقطة هي 0 أو 1. تُضرب في أعداد تعلّمتها الشبكة تسمى **الأوزان (weights)** ثم تُجمع، مرتين. أكبر مجموع يفوز: **${net.labels[best]}** بنسبة ${Math.round(r.p[best]! * 100)}%. غيّر نقاطًا مفردة وشاهدها تتردد.`]} />
    </Stage>
  );
}

/* ------------------------------------------------------------------ learning, one small step at a time */
const PTS: [number, number][] = [[1, 42], [2, 50], [3, 54], [4, 65], [5, 68], [6, 79], [7, 84], [8, 90]];
export function GradientVis() {
  const l = useL();
  const [m, setM] = useState({ w: 0, b: 20, n: 0 });
  const [rate, setRate] = useState(2);
  const lr = [0.002, 0.01, 0.03, 0.08][rate - 1]!;
  const loss = (w: number, b: number) => PTS.reduce((t, [x, y]) => t + (w * x + b - y) ** 2, 0) / PTS.length;
  const train = (k: number) => setM((s) => {
    let { w, b } = s;
    for (let i = 0; i < k; i++) {
      const gw = PTS.reduce((t, [x, y]) => t + 2 * (w * x + b - y) * x, 0) / PTS.length;
      const gb = PTS.reduce((t, [x, y]) => t + 2 * (w * x + b - y), 0) / PTS.length;
      w -= lr * gw;
      b -= lr * gb;
    }
    return { w, b, n: s.n + k };
  });
  const e = loss(m.w, m.b);
  const wild = !Number.isFinite(e) || e > 1e5;
  const X = (x: number) => 34 + x * 40;
  const Y = (y: number) => 226 - y * 2.05;
  return (
    <Stage tint="python" title={['Training, one step at a time', 'التدريب خطوة بخطوة']} lead={['Each dot is a student: hours studied and exam score. The line is the model’s guess, and it starts out wrong.', 'كل نقطة طالب: ساعات دراسته ودرجته. الخط هو تخمين النموذج، وهو خاطئ في البداية.']} foot={<>
      <button type="button" className="btn btn-main btn-sm" onClick={() => train(1)} {...off(wild)}>{l(['One training step', 'خطوة تدريب'])}</button>
      <button type="button" className="btn btn-soft btn-sm" onClick={() => train(50)} {...off(wild)}>{l(['50 steps', '50 خطوة'])}</button>
      <button type="button" className="btn btn-soft btn-sm" onClick={() => setM({ w: 0, b: 20, n: 0 })}>{l(['Forget everything', 'انسَ كل شيء'])}</button>
      <Slider label={['Step size', 'حجم الخطوة']} value={rate} min={1} max={4} onChange={setRate} />
    </>}>
      <div dir="ltr" className="grid items-center gap-5 md:grid-cols-[1.6fr_1fr]">
        <svg viewBox="0 0 380 262" className="w-full rounded-2xl border border-line bg-black/35" role="img" aria-label={l([`Average squared error ${wild ? 'exploding' : e.toFixed(1)}`, `متوسط مربع الخطأ ${wild ? 'ينفجر' : e.toFixed(1)}`])}>
          {[20, 40, 60, 80, 100].map((v) => <g key={v}><line x1="34" x2="370" y1={Y(v)} y2={Y(v)} stroke="rgb(255 255 255 / 0.07)" /><text x="28" y={Y(v) + 4} fontSize="10" fill="#9090a0" textAnchor="end">{v}</text></g>)}
          {[2, 4, 6, 8].map((v) => <text key={v} x={X(v)} y="244" fontSize="10" fill="#9090a0" textAnchor="middle">{v} h</text>)}
          {!wild && PTS.map(([x, y]) => <motion.line key={x} x1={X(x)} x2={X(x)} y1={Y(y)} initial={false} animate={{ y2: Y(m.w * x + m.b) }} stroke="#ff7d86" strokeOpacity="0.65" strokeWidth="2" />)}
          {!wild && <motion.line x1={X(0)} x2={X(8.4)} initial={false} animate={{ y1: Y(m.b), y2: Y(m.w * 8.4 + m.b) }} stroke="#6d9bff" strokeWidth="3" strokeLinecap="round" />}
          {PTS.map(([x, y]) => <circle key={x} cx={X(x)} cy={Y(y)} r="5" fill="#f3f3f6" />)}
        </svg>
        <div className="grid gap-2 font-mono">
          <p className="rounded-xl bg-black/35 px-4 py-2.5 text-sm"><span className="block font-sans text-xs text-dim" dir="auto">{l(['The model', 'النموذج'])}</span>{wild ? '…' : `score = ${m.w.toFixed(2)} × hours + ${m.b.toFixed(1)}`}</p>
          <p className="rounded-xl bg-black/35 px-4 py-2.5"><span className="block font-sans text-xs text-dim" dir="auto">{l(['Average squared error', 'متوسط مربع الخطأ'])}</span><span className="text-2xl tabular-nums">{wild ? '∞' : e.toFixed(1)}</span></p>
          <p className="rounded-xl bg-black/35 px-4 py-2.5"><span className="block font-sans text-xs text-dim" dir="auto">{l(['Steps so far', 'عدد الخطوات'])}</span><span className="text-2xl tabular-nums">{m.n}</span></p>
        </div>
      </div>
      <Say className="mt-4" t={wild ? ['The steps were too large: every correction overshot, and the error grew without end. Lower the step size and start again.', 'كانت الخطوات كبيرة جدًا: كل تصحيح تجاوز الهدف فكبر الخطأ بلا حدود. صغّر حجم الخطوة وابدأ من جديد.'] : m.n === 0 ? ['The red lines are the errors. One training step nudges the line in the direction that makes them shorter.', 'الخطوط الحمراء هي الأخطاء. خطوة التدريب الواحدة تدفع الخط قليلًا في الاتجاه الذي يقصّرها.'] : e < 6 ? ['The error hardly falls any more: the line has learned the pattern. Nobody typed the rule in; it came from the data.', 'لم يعد الخطأ ينقص تقريبًا: تعلّم الخط النمط. لم يكتب أحد القاعدة، بل جاءت من البيانات.'] : ['Better than before, not good yet. Keep going.', 'أفضل من السابق لكنه ليس جيدًا بعد. تابع.']} />
    </Stage>
  );
}
