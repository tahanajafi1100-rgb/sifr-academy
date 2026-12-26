/** Where the name comes from. The one light page of the site, because this part is about ink, not screens. */
import { motion, useScroll, useTransform } from 'motion/react';
import { useRef, useState } from 'react';
import type { Loc } from '../content/dsl.ts';
import { refById } from '../content/references.ts';
import { useL } from '../lib/i18n.tsx';
import { Words, cx } from '../ui/kit.tsx';

interface Root {
  tab: Loc;
  steps: { w: string; lang: Loc; dir?: 'rtl' }[];
  text: Loc;
}
const ROOTS: Root[] = [
  {
    tab: ['zero', 'zero'],
    steps: [
      { w: 'صِفر', lang: ['Arabic, “empty”', 'العربية، أي «خالٍ»'], dir: 'rtl' },
      { w: 'zephirum', lang: ['Medieval Latin', 'لاتينية العصور الوسطى'] },
      { w: 'zero', lang: ['Italian, then French and English', 'الإيطالية ثم الفرنسية والإنجليزية'] },
    ],
    text: ['When Arabic arithmetic reached Italy, its word for the empty place travelled with it and slowly wore down to “zero”.', 'عندما وصل الحساب العربي إلى إيطاليا سافرت معه كلمته الدالة على الخانة الخالية، ثم اختُصرت مع الزمن إلى «zero».'],
  },
  {
    tab: ['cipher', 'cipher'],
    steps: [
      { w: 'صِفر', lang: ['Arabic, “empty”', 'العربية، أي «خالٍ»'], dir: 'rtl' },
      { w: 'cifra', lang: ['Medieval Latin', 'لاتينية العصور الوسطى'] },
      { w: 'cipher', lang: ['English: zero, then secret writing', 'الإنجليزية: صفر، ثم كتابة سرية'] },
    ],
    text: ['The same word also arrived by another road. A “cipher” was first a zero, then any numeral, then a message written in code.', 'وصلت الكلمة نفسها من طريق آخر أيضًا. كانت «cipher» تعني الصفر أولًا، ثم أي رقم، ثم رسالة مكتوبة بالشيفرة.'],
  },
  {
    tab: ['algorithm', 'algorithm'],
    steps: [
      { w: 'الخوارزمي', lang: ['A mathematician in 9th-century Baghdad', 'عالم رياضيات في بغداد في القرن التاسع'], dir: 'rtl' },
      { w: 'algorismus', lang: ['Medieval Latin', 'لاتينية العصور الوسطى'] },
      { w: 'algorithm', lang: ['English', 'الإنجليزية'] },
    ],
    text: ['Al-Khwarizmi wrote about calculating with the ten digits. Europe learned the method from his book and named it after him.', 'كتب الخوارزمي عن الحساب بالأرقام العشرة. تعلمت أوروبا الطريقة من كتابه وسمّتها باسمه.'],
  },
];

export function Origin() {
  const l = useL();
  const [at, setAt] = useState(0);
  const box = useRef<HTMLElement>(null);
  const { scrollYProgress } = useScroll({ target: box, offset: ['start end', 'start 25%'] });
  const inset = useTransform(scrollYProgress, [0, 1], [7, 0]);
  const clip = useTransform(inset, (v) => `inset(${v}% ${v * 0.8}% 0% round ${v * 5}px)`);
  const r = ROOTS[at]!;
  return (
    <motion.section ref={box} style={{ clipPath: clip }} className="bg-paper text-[#17161a] [--tint:#5b3df0] selection:bg-[#5b3df0]/25">
      <div className="wrap py-24 md:py-36">
        <h2 className="max-w-4xl text-[clamp(2.4rem,6.4vw,5rem)]"><Words text={l(['Sifr is the word that zero came from.', '«صِفر» هي الكلمة التي جاءت منها zero.'])} /></h2>
        <p className="mt-6 max-w-2xl text-lg text-[#4a4852] md:text-xl">{l(['An empty place that gives every other digit its value. It is also where a beginner stands, and that is a good place to stand.', 'خانة خالية تمنح كل رقم آخر قيمته. وهي أيضًا المكان الذي يقف فيه المبتدئ، وهو مكان جيد للوقوف.'])}</p>
        <div role="tablist" aria-label={l(['Words', 'الكلمات'])} className="mt-12 flex flex-wrap gap-2">
          {ROOTS.map((x, i) => <button key={x.tab[0]} type="button" role="tab" id={`root-t${i}`} aria-controls="root-p" aria-selected={i === at} tabIndex={i === at ? 0 : -1} onClick={() => setAt(i)} onKeyDown={(e) => {
            const d = e.key === 'ArrowRight' || e.key === 'ArrowDown' ? 1 : e.key === 'ArrowLeft' || e.key === 'ArrowUp' ? -1 : 0;
            if (!d) return;
            const n = (i + d + ROOTS.length) % ROOTS.length;
            setAt(n);
            document.getElementById(`root-t${n}`)?.focus();
          }} className={cx('ltr rounded-full border px-5 py-2 text-lg transition-colors', i === at ? 'border-[#17161a] bg-[#17161a] text-paper' : 'border-[#17161a]/25 hover:border-[#17161a]')}>{l(x.tab)}</button>)}
        </div>
        <div role="tabpanel" id="root-p" aria-labelledby={`root-t${at}`} className="mt-10">
          <ol className="grid items-stretch gap-y-3 md:grid-cols-3">
            {r.steps.map((s, i) => (
              <motion.li key={`${at}${s.w}`} initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.18, duration: 0.6, ease: [0.22, 1, 0.36, 1] }} className="relative border-t-2 border-[#17161a] pt-4 md:pe-6">
                <span aria-hidden="true" className="absolute -top-[9px] start-0 h-4 w-4 rotate-45 rounded-[3px] bg-[#17161a]" />
                <p lang={s.dir ? 'ar' : undefined} dir={s.dir ?? 'ltr'} className="w-fit text-[clamp(2.5rem,5.4vw,4.4rem)] font-semibold leading-[1.35]">{s.w}</p>
                <p className="text-[#5d5b66]">{l(s.lang)}</p>
              </motion.li>
            ))}
          </ol>
          <p className="mt-9 max-w-2xl text-lg">{l(r.text)}</p>
          <p className="mt-4 text-sm text-[#5d5b66]">{l(['Source:', 'المصدر:'])} {(['w-zero', 'w-cipher', 'w-algorithm'] as const).slice(at, at + 1).map((id) => { const x = refById(id); return x && <a key={id} href={x.url} target="_blank" rel="noreferrer" className="underline underline-offset-4"><bdi>{x.title}</bdi></a>; })}</p>
        </div>
      </div>
    </motion.section>
  );
}
