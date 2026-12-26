/** The three paths as one line that splits in two and meets again. Every station is a real module. */
import { motion, useScroll, useSpring, useTransform } from 'motion/react';
import { useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router';
import { MODULES, type ModuleMeta, TRACK_NAME, lessonPath, lessonsOf } from '../content/catalog.ts';
import type { Loc, Track } from '../content/dsl.ts';
import { lessonsCount, useL, useLang } from '../lib/i18n.tsx';
import { useProgress } from '../lib/store.ts';
import { Arrow, LangMark, LinkBtn, Reveal, Words, cx } from '../ui/kit.tsx';

const COL: Record<Track, string> = { fundamentals: '#a993ff', python: '#6d9bff', java: '#ff9d57' };

/* geometry of the desktop map, in SVG units */
const W = 1200;
const H = 470;
const MID = 235;
const line = {
  fundamentals: `M40 ${MID} H330`,
  python: `M330 ${MID} C400 ${MID} 392 95 468 95 H1010 C1086 95 1078 ${MID} 1148 ${MID}`,
  java: `M330 ${MID} C400 ${MID} 392 375 468 375 H1010 C1086 375 1078 ${MID} 1148 ${MID}`,
};
const spot = (t: Track, i: number, n: number) => (t === 'fundamentals' ? { x: 62 + (i * 248) / (n - 1), y: MID } : { x: 474 + (i * 530) / (n - 1), y: t === 'python' ? 95 : 375 });

export function Paths() {
  const l = useL();
  const lang = useLang();
  const go = useNavigate();
  const done = useProgress((p) => p.done);
  const [at, setAt] = useState<{ t: Track; m: ModuleMeta }>({ t: 'fundamentals', m: MODULES.fundamentals[0]! });
  const box = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({ target: box, offset: ['start 85%', 'end 70%'] });
  const s = useSpring(scrollYProgress, { stiffness: 90, damping: 26 });
  const first = useTransform(s, [0, 0.35], [0, 1]);
  const second = useTransform(s, [0.3, 1], [0, 1]);
  const flip = (x: number) => (lang === 'ar' ? W - x : x);
  const all = (['fundamentals', 'python', 'java'] as const).flatMap((t) => MODULES[t].map((m, i) => ({ t, m, i, ...spot(t, i, MODULES[t].length) })));
  const n = at.m.lessons.filter((x) => done[x.id]).length;
  return (
    <section className="wrap py-28 md:py-40" ref={box}>
      <div className="flex flex-wrap items-end justify-between gap-8">
        <h2 className="max-w-3xl text-[clamp(2.2rem,5.4vw,4.2rem)]"><Words text={l(['One start, two languages, and they meet again.', 'بداية واحدة ولغتان، ثم يلتقيان من جديد.'])} /></h2>
        <Reveal><p className="max-w-sm text-mute">{l(['Take either branch first. The ideas are the same, so the second one goes much faster.', 'اختر أي فرع أولًا. الأفكار هي نفسها، لذلك يمضي الفرع الثاني أسرع بكثير.'])}</p></Reveal>
      </div>

      {/* large screens: the map */}
      <div className="relative mt-12 max-lg:hidden">
        <svg viewBox={`0 0 ${W} ${H}`} className="w-full overflow-visible" role="group" aria-label={l(['Map of all modules', 'خريطة كل الوحدات'])}>
          <g transform={lang === 'ar' ? `translate(${W} 0) scale(-1 1)` : undefined} fill="none" strokeWidth="10" strokeLinecap="round">
            {(['java', 'python', 'fundamentals'] as const).map((t) => <path key={t} d={line[t]} stroke="rgb(255 255 255 / .07)" />)}
            <motion.path d={line.java} stroke={COL.java} style={{ pathLength: second }} />
            <motion.path d={line.python} stroke={COL.python} style={{ pathLength: second }} />
            <motion.path d={line.fundamentals} stroke={COL.fundamentals} style={{ pathLength: first }} />
          </g>
          {all.map(({ t, m, i, x, y }) => {
            const on = at.m.id === m.id;
            const full = m.lessons.every((q) => done[q.id]);
            return (
              <g key={m.id} role="link" tabIndex={0} aria-label={`${l(TRACK_NAME[t])} ${i + 1}: ${l(m.title)}`} className="cursor-pointer outline-none [&:focus-visible>circle:first-child]:stroke-white" transform={`translate(${flip(x)} ${y})`} onMouseEnter={() => setAt({ t, m })} onFocus={() => setAt({ t, m })} onClick={() => void go(lessonPath(m.lessons[0]!))} onKeyDown={(e) => e.key === 'Enter' && void go(lessonPath(m.lessons[0]!))}>
              <circle r="24" fill="transparent" strokeWidth="2" />
              <motion.circle r="11" animate={{ r: on ? 16 : 11 }} fill={full ? COL[t] : '#0b0b0f'} stroke={COL[t]} strokeWidth="4" strokeDasharray={m.level === 'optional' ? '4 4' : undefined} transition={{ type: 'spring', stiffness: 420, damping: 24 }} />
              <text y={t === 'python' ? -30 : 42} textAnchor="middle" className={cx('select-none text-[15px] tabular-nums transition-colors', on ? 'fill-white' : 'fill-dim')}>{i + 1}</text>
              </g>
            );
          })}
          <Link to="/compare" aria-label={l(['Java and Python compared', 'مقارنة جافا وبايثون'])}>
            <g transform={`translate(${flip(1148)} ${MID})`}>
              <rect x="-17" y="-17" width="34" height="34" rx="7" transform="rotate(45)" fill="#0b0b0f" stroke="#f3f3f6" strokeWidth="4" />
              <text y="52" textAnchor="middle" className="fill-[#a9a9b7] text-[15px]">{l(['Compare', 'قارن'])}</text>
            </g>
          </Link>
        </svg>
        <div data-tint={at.t} className={cx('pointer-events-none absolute top-1/2 w-[25rem] -translate-y-1/2', lang === 'ar' ? 'right-[41%]' : 'left-[41%]')}>
          <motion.div key={at.m.id} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.25 }} className="pointer-events-auto">
            <p className="text-sm text-tint">{l(TRACK_NAME[at.t])} {at.m.n}{at.m.level === 'optional' && <span className="text-dim">, {l(['optional', 'اختيارية'])}</span>}</p>
            <h3 className="mt-1 text-2xl">{l(at.m.title)}</h3>
            <p className="mt-1.5 text-mute">{l(at.m.blurb)}</p>
            <p className="mt-2 text-sm text-dim">{lessonsCount(at.m.lessons.length, lang)}{n > 0 && l([`, ${n} finished`, `، أنهيت منها ${n}`])}</p>
          </motion.div>
        </div>
      </div>

      {/* small screens: three cards on one line */}
      <div className="relative mt-10 space-y-4 lg:hidden">
        {(['fundamentals', 'python', 'java'] as const).map((t) => {
          const list = lessonsOf(t);
          const k = list.filter((x) => done[x.id]).length;
          return (
            <Reveal key={t}>
              <Link to={`/${t}`} data-tint={t} className="panel lit block rounded-3xl p-6">
                <span className="flex items-center gap-3 text-2xl font-semibold">{t !== 'fundamentals' && <LangMark lang={t} className="h-7 w-7" />}{l(TRACK_NAME[t])}<Arrow className="ms-auto text-tint" /></span>
                <span className="mt-2 block text-mute">{lessonsCount(list.length, lang)}{k > 0 && l([`, ${k} finished`, `، أنهيت منها ${k}`])}</span>
                <span aria-hidden="true" className="mt-5 flex items-center">
                  {MODULES[t].map((m, i) => <span key={m.id} className={cx('flex items-center', i > 0 && 'flex-1')}>{i > 0 && <span className="h-1 flex-1 bg-tint/50" />}<span className={cx('h-3 w-3 shrink-0 rounded-full border-2 border-tint', m.lessons.every((q) => done[q.id]) && 'bg-tint')} /></span>)}
                </span>
              </Link>
            </Reveal>
          );
        })}
      </div>
      <div className="mt-10 flex flex-wrap gap-3 max-lg:hidden">
        {(['fundamentals', 'python', 'java'] as const).map((t) => <LinkBtn key={t} to={`/${t}`} kind="soft" data-tint={t}><span className="h-2.5 w-2.5 rounded-full bg-tint" />{l(TRACK_NAME[t])}</LinkBtn>)}
        <LinkBtn to="/compare" kind="soft"><span className="h-2.5 w-2.5 rotate-45 rounded-[2px] bg-fg" />{l(['Java vs Python', 'جافا أم بايثون'] as Loc)}</LinkBtn>
      </div>
    </section>
  );
}
