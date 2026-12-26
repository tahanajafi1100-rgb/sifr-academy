/** Lessons worth opening first, on an arc you can drag, scroll through with buttons, or walk with the arrow keys. */
import { motion, useReducedMotion } from 'motion/react';
import { type ReactNode, useEffect, useState } from 'react';
import { Link } from 'react-router';
import { lessonById, lessonPath } from '../content/catalog.ts';
import type { Loc } from '../content/dsl.ts';
import { minutesCount, useL, useLang } from '../lib/i18n.tsx';
import { Arrow, Bit, Words, cx, off } from '../ui/kit.tsx';
import { useProgress } from '../lib/store.ts';

const mono = 'font-mono';
/** Small moving pictures of what the lesson is about. */
function Loop({ n, ms, children }: { n: number; ms: number; children: (i: number) => ReactNode }) {
  const [i, setI] = useState(0);
  const calm = useReducedMotion();
  useEffect(() => {
    if (calm) return;
    const t = setInterval(() => setI((x) => (x + 1) % n), ms);
    return () => clearInterval(t);
  }, [n, ms, calm]);
  return <>{children(i)}</>;
}
const ART: Record<string, ReactNode> = {
  'f-binary': (
    <Loop n={16} ms={900}>
      {(i) => <div className={cx('ltr text-center', mono)}><p className="text-6xl font-semibold text-fg">{i}</p><p className="mt-3 flex justify-center gap-2 text-2xl">{[8, 4, 2, 1].map((b) => <span key={b} className={i & b ? 'text-tint' : 'text-white/25'}>{i & b ? 1 : 0}</span>)}</p></div>}
    </Loop>
  ),
  'f-variable': (
    <Loop n={4} ms={1500}>
      {(i) => <div className={cx('ltr flex items-center justify-center gap-3 text-xl', mono)}><span>age</span><span className="h-0.5 w-8 bg-tint" /><motion.span key={i} initial={{ y: -22, opacity: 0 }} animate={{ y: 0, opacity: 1 }} className="grid h-20 w-24 place-items-center rounded-2xl border-2 border-tint text-3xl font-semibold">{20 + i}</motion.span></div>}
    </Loop>
  ),
  'py-for': (
    <Loop n={5} ms={700}>
      {(i) => <div className="ltr flex items-end justify-center gap-2.5">{[0, 1, 2, 3, 4].map((k) => <motion.span key={k} animate={{ height: k <= i ? 26 + k * 18 : 14, opacity: k <= i ? 1 : 0.28 }} className={cx('w-8 rounded-lg', k === i ? 'bg-tint-2' : 'bg-tint')} />)}</div>}
    </Loop>
  ),
  'ja-jvm': (
    <Loop n={3} ms={1300}>
      {(i) => <div className={cx('ltr space-y-2.5 text-center text-lg', mono)}>{['Main.java', 'Main.class', 'JVM'].map((t, k) => <motion.p key={t} animate={{ opacity: k === i ? 1 : 0.35, scale: k === i ? 1.08 : 1 }} className={cx('mx-auto w-40 rounded-xl border px-3 py-2', k === i ? 'border-tint text-fg' : 'border-line-2 text-mute')}>{t}</motion.p>)}</div>}
    </Loop>
  ),
  'py-recursion': (
    <Loop n={8} ms={620}>
      {(i) => { const d = i < 4 ? i : 7 - i; return <div className="ltr flex h-36 flex-col-reverse items-center gap-1.5">{[4, 3, 2, 1].map((n, k) => <motion.p key={n} animate={{ opacity: k <= d ? 1 : 0, y: k <= d ? 0 : -16 }} className={cx('w-40 rounded-lg border border-tint/60 bg-tint/12 py-0.5 text-center', mono)}>fact({n})</motion.p>)}</div>; }}
    </Loop>
  ),
  'ja-classes': (
    <Loop n={3} ms={1400}>
      {(i) => <div className={cx('ltr flex items-center justify-center gap-5', mono)}><span className="rounded-xl border-2 border-dashed border-tint px-4 py-5 text-lg">Dog</span><span className="space-y-2">{['Rex', 'Luna', 'Max'].map((n, k) => <motion.span key={n} animate={{ opacity: k <= i ? 1 : 0.12, x: k <= i ? 0 : -14 }} className="block rounded-lg bg-tint px-3.5 py-1 font-semibold text-void">{n}</motion.span>)}</span></div>}
    </Loop>
  ),
  'py-ml': (
    <Loop n={6} ms={900}>
      {(i) => { const e = [38, 24, 14, 7, 3, 0][i]!; return <svg viewBox="0 0 200 140" className="mx-auto h-36">{[[22, 108], [48, 96], [70, 86], [98, 68], [124, 60], [150, 38], [178, 30]].map(([x, y]) => <circle key={x} cx={x} cy={y} r="5.5" fill="var(--tint-2)" />)}<motion.line animate={{ y1: 116 - e * 1.9, y2: 18 + e * 2.1 }} x1="10" x2="190" y1="116" y2="18" stroke="var(--tint)" strokeWidth="4" strokeLinecap="round" transition={{ duration: 0.6 }} /></svg>; }}
    </Loop>
  ),
};
const PICKS: [id: string, line: Loc][] = [
  ['f-binary', ['Flip switches and watch a number appear.', 'اقلب المفاتيح وشاهد العدد يظهر.']],
  ['f-variable', ['A name, a value, and what really happens at “=”.', 'اسم وقيمة، وما الذي يحدث فعلًا عند «=».']],
  ['py-for', ['Say it once, let it happen a hundred times.', 'قلها مرة واحدة ودعها تحدث مئة مرة.']],
  ['py-recursion', ['A function that calls itself, and how it finds its way back.', 'دالة تستدعي نفسها، وكيف تجد طريق العودة.']],
  ['ja-jvm', ['From your text to a running program, station by station.', 'من نصك إلى برنامج يعمل، محطة بعد محطة.']],
  ['ja-classes', ['One plan, as many objects as you like.', 'مخطط واحد، وكائنات بقدر ما تشاء.']],
  ['py-ml', ['Fit a line by hand, then let the machine do it.', 'طابق خطًا بيدك، ثم اترك الآلة تفعل ذلك.']],
];

export function Featured() {
  const l = useL();
  const lang = useLang();
  const done = useProgress((p) => p.done);
  const [at, setAt] = useState(3);
  const flip = lang === 'ar' ? -1 : 1;
  const move = (d: number) => setAt((x) => Math.min(PICKS.length - 1, Math.max(0, x + d)));
  return (
    <section className="relative overflow-hidden py-24 md:py-36" aria-labelledby="featured">
      <div className="wrap flex flex-wrap items-end justify-between gap-6">
        <h2 id="featured" className="max-w-2xl text-[clamp(2.2rem,5.4vw,4.2rem)]"><Words text={l(['Seven good places to jump in.', 'سبعة مداخل جيدة للبداية.'])} /></h2>
        <div className="flex gap-2">
          <button type="button" className="icon-btn h-12 w-12 border border-line-2" onClick={() => move(-1)} {...off(at === 0)} aria-label={l(['Previous lesson', 'الدرس السابق'])}><span className="rotate-180"><Arrow size={20} /></span></button>
          <button type="button" className="icon-btn h-12 w-12 border border-line-2" onClick={() => move(1)} {...off(at === PICKS.length - 1)} aria-label={l(['Next lesson', 'الدرس التالي'])}><Arrow size={20} /></button>
        </div>
      </div>
      <motion.ul
        className="relative mx-auto mt-14 h-[29rem] touch-pan-y select-none"
        onPanEnd={(_, i) => {
          if (Math.abs(i.offset.x) > 40 && Math.abs(i.offset.x) > Math.abs(i.offset.y)) move(-Math.sign(i.offset.x) * flip * Math.max(1, Math.round(Math.abs(i.offset.x) / 260)));
        }}
      >
        {PICKS.map(([id, text], i) => {
          const x = lessonById(id)!;
          const d = i - at;
          return (
            <motion.li key={id} data-tint={x.track} className="absolute start-1/2 top-0 -ms-[9.5rem] w-[19rem] origin-[50%_160%]" initial={false} animate={{ x: d * 292 * flip, y: d * d * 17, rotate: d * 6.5 * flip, scale: 1 - Math.min(0.24, Math.abs(d) * 0.06), opacity: Math.abs(d) > 3 ? 0 : 1 - Math.abs(d) * 0.07 }} transition={{ type: 'spring', stiffness: 170, damping: 25 }} style={{ zIndex: 10 - Math.abs(d) }}>
              <Link to={lessonPath(x)} draggable={false} onFocus={() => setAt(i)} onClick={(e) => {
                if (d === 0) return;
                e.preventDefault();
                setAt(i);
              }} className={cx('panel lit flex h-[26rem] flex-col overflow-hidden rounded-[1.7rem] p-6 transition-shadow duration-500', d === 0 && 'shadow-[0_40px_110px_-30px_color-mix(in_srgb,var(--tint)_70%,transparent)]')}>
                <span aria-hidden="true" className="absolute inset-x-6 top-0 h-40 rounded-full bg-tint/18 blur-3xl" />
                <span aria-hidden="true" className="relative grid h-44 place-items-center">{ART[id]}</span>
                <span className="relative mt-auto block text-[1.6rem] font-semibold leading-tight">{l(x.title)}</span>
                <span className="relative mt-2 block text-mute">{l(text)}</span>
                <span className="relative mt-5 flex items-center gap-2 text-sm text-mute"><Bit on={!!done[id]} />{minutesCount(x.min, lang)}<Arrow className="ms-auto text-tint" /></span>
              </Link>
            </motion.li>
          );
        })}
      </motion.ul>
    </section>
  );
}
