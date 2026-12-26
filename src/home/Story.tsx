/** The opening: one object, pinned, that rebuilds itself for every chapter while the text scrolls past. */
import { ArrowDown } from 'lucide-react';
import { motion, useMotionTemplate, useScroll, useTransform } from 'motion/react';
import { type ReactNode, Suspense, lazy, useRef } from 'react';
import { ALL_LESSONS, lessonPath, lessonsOf } from '../content/catalog.ts';
import type { Loc } from '../content/dsl.ts';
import { PROJECT_INDEX } from '../content/projects/index.ts';
import { lessonsCount, useL, useLang } from '../lib/i18n.tsx';
import { useProgress } from '../lib/store.ts';
import { Rich } from '../ui/Text.tsx';
import { Fog, LinkBtn, Magnetic, Words, cx } from '../ui/kit.tsx';

const Bits = lazy(() => import('../three/Bits.tsx'));

/** Light behind the object, one colour pair per chapter. */
const GLOW_A = ['#7a63ff', '#6f7dff', '#3f7dff', '#ff8a3d', '#a06bff', '#35c98a'];
const GLOW_B = ['#3f7dff', '#ff9d57', '#25c9dc', '#ff5f72', '#35b8e8', '#3f7dff'];

interface Chapter {
  title: Loc;
  text: Loc;
  to: string;
  cta: Loc;
  count?: Loc;
  side: 'start' | 'end';
}
const CHAPTERS: Chapter[] = [
  {
    title: ['First, the machine.', 'أولًا: الآلة.'],
    text: ['What does a processor do? Where does a value live? What is an instruction, really? You find out before you see any code, and every idea is something you can press, drag or break.', 'ماذا يفعل المعالج؟ أين تعيش القيمة؟ وما هو الأمر فعلًا؟ تكتشف ذلك قبل أن ترى أي شيفرة، ومع كل فكرة شيء تضغطه أو تسحبه أو تُفسده.'],
    to: '/fundamentals',
    cta: ['See the fundamentals', 'شاهد الأساسيات'],
    side: 'end',
  },
  {
    title: ['Then Python.', 'ثم بايثون.'],
    text: ['Short lines, quick results. From `print()` to lists, functions and objects, and at the end a small model that learns from examples.', 'أسطر قصيرة ونتائج سريعة. من `print()` إلى القوائم والدوال والكائنات، وفي النهاية نموذج صغير يتعلم من الأمثلة.'],
    to: '/python',
    cta: ['See the Python path', 'شاهد مسار بايثون'],
    side: 'start',
  },
  {
    title: ['Then Java.', 'ثم جافا.'],
    text: ['You write down what kind of value each name holds, and a compiler checks the whole program before it starts. From `main()` to collections, streams and a first look at Spring Boot.', 'تكتب نوع القيمة التي يحملها كل اسم، ويفحص المترجم البرنامج كاملًا قبل أن يبدأ. من `main()` إلى المجموعات والتدفقات ونظرة أولى على Spring Boot.'],
    to: '/java',
    cta: ['See the Java path', 'شاهد مسار جافا'],
    side: 'end',
  },
  {
    title: ['Then real work.', 'ثم العمل الحقيقي.'],
    text: ['Projects from a calculator to a model that sorts what it has never seen. Each with steps, complete code and the mistakes everyone makes.', 'مشاريع من آلة حاسبة إلى نموذج يصنّف ما لم يره من قبل. لكل مشروع خطوات وشيفرة كاملة والأخطاء التي يقع فيها الجميع.'],
    to: '/projects',
    cta: ['See the projects', 'شاهد المشاريع'],
    side: 'start',
  },
  {
    title: ['Every finished lesson flips a bit.', 'كل درس تنهيه يقلب بتًا.'],
    text: ['0 is a lesson you have not read. 1 is a lesson you have. Scores, notes and bookmarks are kept next to them, in this browser and nowhere else.', 'الصفر درس لم تقرأه بعد، والواحد درس أنهيته. وإلى جانبهما نتائجك وملاحظاتك ومفضلتك، محفوظة في هذا المتصفح وحده.'],
    to: '/dashboard',
    cta: ['Open my progress', 'افتح تقدمي'],
    side: 'end',
  },
];

function Panel({ children, side, first }: { children: ReactNode; side: Chapter['side']; first?: boolean }) {
  return (
    <section className={cx('wrap flex h-[118svh] items-end pb-[12svh] lg:items-center lg:pb-0', first && 'h-svh lg:pt-16', side === 'end' && 'lg:justify-end')}>
      <div className={cx('w-full', first ? 'max-w-[40rem]' : 'max-w-[31rem]')}>{children}</div>
    </section>
  );
}

export function Story() {
  const l = useL();
  const lang = useLang();
  const done = useProgress((p) => p.done);
  const box = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({ target: box, offset: ['start start', 'end end'] });
  const p = useTransform(scrollYProgress, [0, 1], [0, 5]);
  const steps = [0, 1, 2, 3, 4, 5];
  const a = useTransform(p, steps, GLOW_A);
  const b = useTransform(p, steps, GLOW_B);
  const flip = lang === 'ar' ? -1 : 1;
  const x = useTransform(p, steps, [72, 28, 72, 28, 72, 28].map((v) => (flip === 1 ? v : 100 - v)));
  const light = useMotionTemplate`radial-gradient(38rem 34rem at ${x}% 44%, color-mix(in srgb, ${a} 34%, transparent), transparent 70%), radial-gradient(30rem 26rem at calc(${x}% + 13rem) 68%, color-mix(in srgb, ${b} 26%, transparent), transparent 70%)`;
  const hint = useTransform(p, [0, 0.25], [1, 0]);
  const any = Object.keys(done).length > 0;
  const next = ALL_LESSONS.find((q) => !done[q.id]);
  const counts = [lessonsOf('fundamentals').length, lessonsOf('python').length, lessonsOf('java').length].map((n) => lessonsCount(n, lang));
  const facts = [counts[0], counts[1], counts[2], l([`${PROJECT_INDEX.length} projects`, `${PROJECT_INDEX.length} مشروعًا`])];

  return (
    <div ref={box} className="relative">
      <div className="sticky top-0 h-lvh overflow-hidden">
        <Fog className="opacity-45" />
        <motion.div aria-hidden="true" className="absolute inset-0" style={{ backgroundImage: light }} />
        <Suspense fallback={null}><Bits progress={p} /></Suspense>
        <div aria-hidden="true" className="absolute inset-x-0 bottom-0 h-[62%] bg-gradient-to-t from-void via-void/85 to-transparent lg:hidden" />
        <div aria-hidden="true" className="absolute inset-x-0 bottom-0 h-28 bg-gradient-to-t from-void to-transparent max-lg:hidden" />
        <motion.div aria-hidden="true" style={{ opacity: hint }} className="absolute inset-x-0 bottom-6 grid place-items-center text-mute max-lg:hidden"><ArrowDown size={20} className="motion-safe:animate-bounce" /></motion.div>
      </div>
      <div className="relative -mt-[100lvh]">
        <Panel side="start" first>
          <h1 className={cx('text-[clamp(3.1rem,8.4vw,6.6rem)]', lang === 'en' && 'leading-[0.98] tracking-[-0.045em]')}><Words text={l(['Programming, from zero.', 'البرمجة، من الصفر.'])} /></h1>
          <motion.p initial={{ opacity: 0, y: 18 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.8, delay: 0.45, ease: [0.22, 1, 0.36, 1] }} className="mt-5 max-w-[34rem] text-lg text-[#c9c9d4] md:text-xl">
            {l(['Learn Python and Java side by side. Watch each line run, take programs apart, and write your own. You don’t need any experience.', 'تعلّم بايثون وجافا جنبًا إلى جنب: شاهد كل سطر وهو يعمل، وفكّك البرامج، ثم اكتب برامجك بنفسك. لا تحتاج إلى أي خبرة سابقة.'])}
          </motion.p>
          <motion.div initial={{ opacity: 0, y: 18 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.8, delay: 0.6, ease: [0.22, 1, 0.36, 1] }} className="mt-8 flex flex-wrap gap-3">
            <Magnetic><LinkBtn to={lessonPath(next ?? ALL_LESSONS[0]!)} arrow className="min-h-13 rounded-[14px] px-6 text-[1.02rem]">{any && next ? l(['Continue learning', 'تابع التعلم']) : l(['Start with lesson 1', 'ابدأ بالدرس الأول'])}</LinkBtn></Magnetic>
            <LinkBtn to="/playground" kind="soft" className="min-h-13 rounded-[14px] px-6 text-[1.02rem]">{l(['Try some code', 'جرّب شيفرة'])}</LinkBtn>
          </motion.div>
          <motion.p initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 1, delay: 0.9 }} className="mt-7 text-[0.95rem] text-mute">
            {l([`${lessonsCount(ALL_LESSONS.length, 'en')} in English and Arabic. No account, nothing to install.`, `${lessonsCount(ALL_LESSONS.length, 'ar')} بالعربية والإنجليزية. بلا حساب ولا تثبيت.`])}
          </motion.p>
        </Panel>
        {CHAPTERS.map((c, i) => (
          <Panel key={c.to} side={c.side}>
            <h2 className={cx('text-[clamp(2.7rem,6.6vw,5.2rem)]', lang === 'en' && 'leading-none tracking-[-0.04em]')}><Words text={l(c.title)} /></h2>
            <p className="mt-5 text-lg text-[#c9c9d4]"><Rich t={c.text} /></p>
            <div className="mt-7 flex flex-wrap items-center gap-x-5 gap-y-3">
              <LinkBtn to={c.to} kind="soft" arrow>{l(c.cta)}</LinkBtn>
              {facts[i] && <span className="text-mute">{facts[i]}</span>}
            </div>
          </Panel>
        ))}
      </div>
    </div>
  );
}
