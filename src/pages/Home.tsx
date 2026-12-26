import { type ReactNode, useState } from 'react';
import { Link } from 'react-router';
import { INTRO } from '../content/compare/intro.ts';
import { COMPARE_INDEX } from '../content/compare/index.ts';
import { HOME_TRACE } from '../content/home.ts';
import { ALL_LESSONS, TRACKS, TRACK_NAME, lessonPath, lessonsOf } from '../content/catalog.ts';
import type { ProgLang } from '../content/dsl.ts';
import { Featured } from '../home/Featured.tsx';
import { Origin } from '../home/Origin.tsx';
import { Paths } from '../home/Paths.tsx';
import { Story } from '../home/Story.tsx';
import { Duel } from '../learn/Duel.tsx';
import { TraceBlock } from '../learn/LiveTrace.tsx';
import { useL, useLang, useTitle } from '../lib/i18n.tsx';
import { useProgress } from '../lib/store.ts';
import { Bit, Fog, LangMark, LinkBtn, Magnetic, Reveal, Words, cx } from '../ui/kit.tsx';

const H = 'text-[clamp(2.2rem,5.4vw,4.2rem)]';

function Demo() {
  const l = useL();
  const [lang, setLang] = useState<ProgLang>('python');
  return (
    <section className="wrap relative py-24 md:py-36" data-tint={lang}>
      <div className="flex flex-wrap items-end justify-between gap-8">
        <div>
          <h2 className={cx(H, 'max-w-3xl')}><Words text={l(['Don’t read code. Watch it run.', 'لا تقرأ الشيفرة. شاهدها وهي تعمل.'])} /></h2>
          <Reveal><p className="mt-5 max-w-xl text-lg text-mute">{l(['Press play, or drag the bar. Each step shows which line runs, what is in memory and what gets printed. You can open any program here this way.', 'اضغط تشغيل أو اسحب الشريط. تُظهر كل خطوة أي سطر يعمل وما في الذاكرة وما يُطبع. ويمكنك فتح أي برنامج هنا بهذه الطريقة.'])}</p></Reveal>
        </div>
        <div role="group" aria-label={l(['Language', 'اللغة'])} className="flex rounded-xl border border-line bg-black/30 p-1">
          {(['python', 'java'] as const).map((k) => <button key={k} type="button" aria-pressed={lang === k} onClick={() => setLang(k)} className={cx('flex min-h-10 items-center gap-2 rounded-lg px-4 transition-colors', lang === k ? 'bg-white/14 text-fg' : 'text-mute hover:text-fg')}><LangMark lang={k} className="h-5 w-5" />{l(TRACK_NAME[k])}</button>)}
        </div>
      </div>
      <Reveal className="mt-6"><TraceBlock key={lang} b={HOME_TRACE[lang]} /></Reveal>
    </section>
  );
}

function Versus() {
  const l = useL();
  return (
    <section className="relative isolate overflow-hidden py-24 md:py-36" data-tint="compare">
      <Fog className="opacity-60" />
      <div className="wrap">
        <h2 className={cx(H, 'max-w-4xl')}><Words text={l(['Same idea, two accents.', 'الفكرة نفسها بلهجتين.'])} /></h2>
        <Reveal><p className="mt-5 max-w-2xl text-lg text-mute">{l(['Lines that do the same job light up together. Press any line to see why Java writes it one way and Python another.', 'الأسطر التي تؤدي العمل نفسه تضيء معًا. اضغط أي سطر لتعرف لماذا تكتبه جافا بطريقة وبايثون بأخرى.'])}</p></Reveal>
        <Reveal className="mt-10"><Duel task={INTRO} view="both" auto brief /></Reveal>
        <Reveal className="mt-8 flex flex-wrap items-center gap-5"><LinkBtn to="/compare" kind="soft" arrow>{l(['Open the full comparison', 'افتح المقارنة الكاملة'])}</LinkBtn><span className="text-mute">{l([`${COMPARE_INDEX.length} topics, from typing to jobs`, `${COMPARE_INDEX.length} موضوعًا، من الأنواع إلى فرص العمل`])}</span></Reveal>
      </div>
    </section>
  );
}

/** The visitor's own progress, never sample data: on a first visit it is all zeros. */
function Yours() {
  const l = useL();
  const done = useProgress((p) => p.done);
  const [over, setOver] = useState<string | null>(null);
  const n = ALL_LESSONS.filter((x) => done[x.id]).length;
  const hit = ALL_LESSONS.find((x) => x.id === over);
  return (
    <section className="wrap py-24 md:py-36">
      <h2 className={cx(H, 'max-w-4xl')}><Words text={n ? l([`${n} down, ${ALL_LESSONS.length - n} to go.`, `أنهيت ${n} وبقي ${ALL_LESSONS.length - n}.`]) : l(['This is you, right now.', 'هذا أنت الآن.'])} /></h2>
      <Reveal><p className="mt-5 max-w-xl text-lg text-mute">{n ? l(['Every shape is a lesson. The bars are the ones you have finished.', 'كل شكل هو درس، والأعمدة هي الدروس التي أنهيتها.']) : l(['Every circle is a lesson you have not opened yet. Finish one, and it stands up and becomes a 1.', 'كل دائرة درس لم تفتحه بعد. أنهِ واحدًا فيقف ويصبح واحدًا (1).'])}</p></Reveal>
      <div className="mt-10 space-y-3" onPointerLeave={() => setOver(null)}>
        {TRACKS.map((t) => (
          <ul key={t} data-tint={t} className="flex flex-wrap gap-y-1" aria-label={l(TRACK_NAME[t])}>
            {lessonsOf(t).map((x, i) => (
              <Dot key={x.id} i={i}>
                <Link to={lessonPath(x)} aria-label={l(x.title)} onPointerEnter={() => setOver(x.id)} onFocus={() => setOver(x.id)} className="grid h-9 w-8 place-items-center rounded-lg transition-colors hover:bg-white/10 sm:h-11 sm:w-10"><Bit on={!!done[x.id]} className="sm:scale-125" /></Link>
              </Dot>
            ))}
          </ul>
        ))}
      </div>
      <p className="mt-6 min-h-7 text-mute" aria-hidden="true">{hit ? <><span className="text-fg">{l(hit.title)}</span>, {l(TRACK_NAME[hit.track])}</> : l(['Point at one to see which lesson it is.', 'أشر إلى أي منها لترى أي درس هو.'])}</p>
    </section>
  );
}
const Dot = ({ children, i }: { children: ReactNode; i: number }) => <Reveal as="li" y={10} delay={Math.min(0.5, i * 0.012)}>{children}</Reveal>;

export default function Home() {
  const l = useL();
  const lang = useLang();
  const done = useProgress((p) => p.done);
  const next = ALL_LESSONS.find((x) => !done[x.id]) ?? ALL_LESSONS[0]!;
  useTitle(undefined);
  return (
    <>
      <Story />
      <Demo />
      <Versus />
      <Paths />
      <Featured />
      <Origin />
      <Yours />
      <section className="relative isolate overflow-hidden pb-32 pt-24 text-center md:pb-44 md:pt-36">
        <Fog />
        <div className="wrap">
          <h2 className={cx('mx-auto max-w-4xl text-[clamp(2.8rem,8vw,6.4rem)]', lang === 'en' && 'leading-none tracking-[-0.045em]')}><Words text={l(['Zero is where you start.', 'الصفر هو نقطة البداية.'])} /></h2>
          <Reveal className="mt-10"><Magnetic><LinkBtn to={lessonPath(next)} arrow className="min-h-14 rounded-[14px] px-7 text-lg">{l(['Open', 'افتح'])}: {l(next.title)}</LinkBtn></Magnetic></Reveal>
        </div>
      </section>
    </>
  );
}
