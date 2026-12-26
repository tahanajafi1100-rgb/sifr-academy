import { ArrowDown, Clock3 } from 'lucide-react';
import { motion, useScroll, useSpring } from 'motion/react';
import { useRef } from 'react';
import { Link, useLocation } from 'react-router';
import { MODULES, type ModuleMeta, TRACK_NAME, lessonPath, lessonsOf } from '../content/catalog.ts';
import type { Loc, Track } from '../content/dsl.ts';
import { lessonsCount, minutesCount, useL, useLang, useTitle } from '../lib/i18n.tsx';
import { useProgress } from '../lib/store.ts';
import { Rich } from '../ui/Text.tsx';
import { Arrow, Bit, LinkBtn, Meter, PageHead, Reveal, cx } from '../ui/kit.tsx';

const HEAD: Record<Track, { title: Loc; lead: Loc }> = {
  fundamentals: {
    title: ['Before any code', 'قبل أي شيفرة'],
    lead: ['Eighteen ideas that everything else stands on. Each one comes with something you can move, press or break. You do not need to know anything yet.', 'ثماني عشرة فكرة يقوم عليها كل ما بعدها. مع كل فكرة شيء تحرّكه أو تضغطه أو تُفسده. لا يلزمك أن تعرف أي شيء مسبقًا.'],
  },
  python: {
    title: ['Python, from print() to a model that learns', 'بايثون، من print() إلى نموذج يتعلم'],
    lead: ['Short lines, quick results. Twelve modules cover the language itself; the last two are optional and look further ahead.', 'أسطر قصيرة ونتائج سريعة. اثنتا عشرة وحدة تغطي اللغة نفسها، والوحدتان الأخيرتان اختياريتان وتنظران إلى أبعد.'],
  },
  java: {
    title: ['Java, from main() to a web service', 'جافا، من main() إلى خدمة ويب'],
    lead: ['A language that says exactly what it means. Eleven modules cover the language; the last two are optional and show it at work.', 'لغة تقول ما تعنيه بدقة. إحدى عشرة وحدة تغطي اللغة، والوحدتان الأخيرتان اختياريتان وتعرضانها في العمل.'],
  },
};

function Module({ m }: { m: ModuleMeta }) {
  const l = useL();
  const lang = useLang();
  const done = useProgress((p) => p.done);
  const n = m.lessons.filter((x) => done[x.id]).length;
  return (
    <Reveal as="li" className="relative grid gap-x-10 gap-y-4 py-10 md:grid-cols-[minmax(0,17rem)_1fr] md:py-14">
      <div className="md:sticky md:top-28 md:self-start">
        <div className="flex items-start gap-4">
          <span aria-hidden="true" className={cx('relative z-10 grid h-12 w-12 shrink-0 place-items-center rounded-2xl border text-lg font-semibold tabular-nums transition-colors', n === m.lessons.length ? 'border-transparent bg-tint text-void' : 'border-line-2 bg-coal text-fg')}>{m.n}</span>
          <div>
            <h2 className="text-[1.55rem]">{l(m.title)}</h2>
            <p className="mt-2 text-mute">{l(m.blurb)}</p>
            <p className="mt-2.5 flex flex-wrap items-center gap-2 text-sm text-dim">
              {lessonsCount(m.lessons.length, lang)}
              {m.level === 'optional' && <span className="rounded-full border border-line-2 px-2.5 py-0.5 text-mute">{l(['Optional, advanced', 'اختيارية ومتقدمة'])}</span>}
            </p>
          </div>
        </div>
      </div>
      <ul className="grid gap-3">
        {m.lessons.map((x) => (
          <li key={x.id}>
            <Link to={lessonPath(x)} className="group relative flex items-start gap-4 overflow-hidden rounded-2xl border border-line bg-white/[0.025] p-4 transition-[border-color,background-color] duration-300 hover:border-tint/50 hover:bg-tint/8 md:p-5">
              <Bit on={!!done[x.id]} className="mt-1" />
              <div className="min-w-0 flex-1">
                <h3 className="text-[1.12rem] tracking-normal">{l(x.title)}</h3>
                {x.topics.length > 0 && <p className="mt-1.5 flex flex-wrap gap-x-3 gap-y-1 text-[0.92rem] text-mute">{x.topics.map((t, i) => <span key={i}><bdi><Rich t={t} /></bdi>{i < x.topics.length - 1 && <span aria-hidden="true" className="ms-3 text-white/20">/</span>}</span>)}</p>}
              </div>
              <span className="flex shrink-0 items-center gap-1.5 text-sm text-dim"><Clock3 size={14} aria-hidden="true" />{minutesCount(x.min, lang)}</span>
              <Arrow className="mt-0.5 text-tint opacity-0 transition-[opacity,transform] duration-300 group-hover:opacity-100 max-md:hidden" />
            </Link>
          </li>
        ))}
      </ul>
    </Reveal>
  );
}

export default function TrackPage() {
  const track = useLocation().pathname.slice(1) as Track;
  const l = useL();
  const lang = useLang();
  const list = lessonsOf(track);
  const done = useProgress((p) => p.done);
  const n = list.filter((x) => done[x.id]).length;
  const basics = lessonsOf('fundamentals').some((x) => done[x.id]);
  const next = list.find((x) => !done[x.id]);
  const rail = useRef<HTMLOListElement>(null);
  const { scrollYProgress } = useScroll({ target: rail, offset: ['start 60%', 'end 60%'] });
  const grow = useSpring(scrollYProgress, { stiffness: 120, damping: 28 });
  useTitle(TRACK_NAME[track]);
  return (
    <div data-tint={track}>
      <PageHead tint={track} title={HEAD[track].title} lead={HEAD[track].lead}>
        <div className="flex flex-wrap items-center gap-4">
          <LinkBtn to={lessonPath(next ?? list[0]!)} arrow>{n === 0 ? l(['Start with lesson 1', 'ابدأ بالدرس الأول']) : next ? l([`Continue: ${next.title[0]}`, `تابع: ${next.title[1]}`]) : l(['Go through it again', 'أعد المسار من البداية'])}</LinkBtn>
          <div className="min-w-56 flex-1 sm:max-w-xs">
            <p className="mb-2 flex justify-between text-sm text-mute"><span>{l(['Finished', 'المكتمل'])}</span><span className="tabular-nums">{l([`${n} of ${list.length}`, `${n} من ${list.length}`])}</span></p>
            <Meter value={n / list.length} label={l(TRACK_NAME[track])} />
          </div>
        </div>
        {track !== 'fundamentals' && !basics && (
          <p className="mt-7 max-w-xl rounded-2xl border border-violet/35 bg-violet/8 p-4 text-[0.97rem] text-[#dcdce5]">
            {l(['Never programmed before? Read the fundamentals first. They explain words such as “variable” and “compiler” that this path uses.', 'لم تبرمج من قبل؟ اقرأ الأساسيات أولًا، فهي تشرح كلمات مثل «متغير» و«مترجم» يستخدمها هذا المسار.'])}{' '}
            <Link to="/fundamentals" className="link">{l(['Go to the fundamentals', 'اذهب إلى الأساسيات'])}</Link>
          </p>
        )}
      </PageHead>
      <div className="wrap relative pb-28">
        <div aria-hidden="true" className="absolute bottom-40 start-6 top-16 w-px bg-line max-md:hidden"><motion.div className="h-full w-full origin-top bg-gradient-to-b from-tint to-tint-2" style={{ scaleY: grow }} /></div>
        <ol ref={rail} className="divide-y divide-line md:divide-y-0">{MODULES[track].map((m) => <Module key={m.id} m={m} />)}</ol>
        <Reveal className="mt-10 flex flex-wrap items-center gap-4 rounded-3xl border border-line bg-white/[0.02] p-7 md:p-10">
          <ArrowDown size={22} aria-hidden="true" className="text-tint" />
          <p className="min-w-60 flex-1 text-xl">{track === 'fundamentals' ? l(['After this, choose a language. You can always learn the other one next to it.', 'بعد ذلك اختر لغة. يمكنك دائمًا تعلم الأخرى إلى جانبها.']) : l(['Reading is half of it. The projects are where it becomes yours.', 'القراءة نصف الطريق، أما المشاريع فهي التي تجعل المعرفة ملكك.'])}</p>
          {track === 'fundamentals' ? <div className="flex gap-3"><LinkBtn to="/python" kind="soft">{l(['Python', 'بايثون'])}</LinkBtn><LinkBtn to="/java" kind="soft">{l(['Java', 'جافا'])}</LinkBtn></div> : <LinkBtn to="/projects" kind="soft" arrow>{l(['See the projects', 'شاهد المشاريع'])}</LinkBtn>}
        </Reveal>
        <span className="sr-only">{lessonsCount(list.length, lang)}</span>
      </div>
    </div>
  );
}
