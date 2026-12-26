import { Bug, GripVertical, ListChecks, ListOrdered, PencilLine, SquareTerminal, TextCursorInput } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { useRef, useState } from 'react';
import type { Exercise as Ex } from '../content/dsl.ts';
import { useL } from '../lib/i18n.tsx';
import { actions, useProgress } from '../lib/store.ts';
import { Rich } from '../ui/Text.tsx';
import { Arrow, Bit, cx, off } from '../ui/kit.tsx';
import { McqEx, PredictEx } from './exercises/Choice.tsx';
import { BugEx, FillEx, WriteEx } from './exercises/CodeEx.tsx';
import { OrderEx, SortEx } from './exercises/Drag.tsx';
import { KIND_NAME } from './exercises/shared.tsx';

const ICON = { mcq: ListChecks, predict: SquareTerminal, fill: TextCursorInput, bug: Bug, order: ListOrdered, sort: GripVertical, write: PencilLine } as const;

function Body({ ex, id, keep, onAnswer }: { ex: Ex; id: string; keep?: boolean; onAnswer: (ok: boolean) => void }) {
  switch (ex.t) {
    case 'mcq': return <McqEx ex={ex} id={id} onAnswer={onAnswer} />;
    case 'predict': return <PredictEx ex={ex} id={id} onAnswer={onAnswer} />;
    case 'fill': return <FillEx ex={ex} id={id} onAnswer={onAnswer} />;
    case 'bug': return <BugEx ex={ex} id={id} onAnswer={onAnswer} />;
    case 'order': return <OrderEx ex={ex} id={id} onAnswer={onAnswer} />;
    case 'sort': return <SortEx ex={ex} id={id} onAnswer={onAnswer} />;
    case 'write': return <WriteEx ex={ex} id={id} keep={keep} onAnswer={onAnswer} />;
  }
}

function Head({ ex }: { ex: Ex }) {
  const l = useL();
  const Icon = ICON[ex.t];
  return (
    <p className="flex items-center gap-2 text-sm text-tint">
      <Icon size={16} aria-hidden="true" />
      {l(KIND_NAME[ex.t])}
    </p>
  );
}
const question = (ex: Ex) => ('q' in ex ? ex.q : (['What does this program print?', 'ماذا يطبع هذا البرنامج؟'] as const));

export function Exercise({ ex, id }: { ex: Ex; id: string }) {
  const solved = useProgress((p) => p.ex[id]?.ok ?? false);
  return (
    <section className="panel lit relative my-8 rounded-2xl p-5 md:p-6">
      <Bit on={solved} className="absolute end-5 top-5" />
      <Head ex={ex} />
      <h3 className="mt-2.5 max-w-[60ch] pe-8 text-[1.14rem] leading-snug tracking-normal"><Rich t={question(ex)} /></h3>
      <Body ex={ex} id={id} keep onAnswer={(ok) => actions.answer(id, ok)} />
    </section>
  );
}

/** The knowledge check at the end of a lesson. Only the first attempt at each question counts. */
export function KnowledgeCheck({ items, id, onDone }: { items: Ex[]; id: string; onDone?: () => void }) {
  const l = useL();
  const [i, setI] = useState(0);
  const [first, setFirst] = useState<(boolean | null)[]>(() => items.map(() => null));
  const [round, setRound] = useState(0);
  const saved = useProgress((p) => p.checks[id]);
  const box = useRef<HTMLDivElement>(null);
  const done = i >= items.length;
  const right = first.filter(Boolean).length;
  const answer = (ok: boolean) => {
    actions.answer(`${id}:check${i}`, ok);
    setFirst((f) => (f[i] === null ? f.map((v, k) => (k === i ? ok : v)) : f));
  };
  // The pressed button leaves together with its question, so the focus goes on to whatever comes next.
  const moving = useRef(false);
  const land = (el: HTMLElement | null) => {
    if (!el || !moving.current) return;
    moving.current = false;
    el.focus({ preventScroll: true });
  };
  const next = () => {
    if (moving.current) return; // the second half of a double click: the old question is still leaving
    moving.current = true;
    if (i === items.length - 1) {
      actions.score(id, right, items.length);
      onDone?.();
    }
    setI(i + 1);
    box.current?.scrollIntoView({ block: 'nearest' });
  };
  const ex = items[i];
  return (
    <section ref={box} aria-labelledby={`${id}-check`} className="panel lit my-10 rounded-3xl p-5 md:p-8">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <h2 id={`${id}-check`} className="text-2xl md:text-3xl">{l(['Check yourself', 'اختبر نفسك'])}</h2>
        <div className="flex items-center gap-1.5" role="img" aria-label={l([`${first.filter((f) => f !== null).length} of ${items.length} answered`, `أُجيب عن ${first.filter((f) => f !== null).length} من ${items.length}`])}>
          {items.map((_, k) => <span key={k} className={cx('h-2 rounded-full transition-all duration-300', k === i ? 'w-7 bg-fg' : 'w-2', k !== i && (first[k] === null ? 'bg-white/18' : first[k] ? 'bg-ok' : 'bg-bad'))} />)}
        </div>
      </div>
      <AnimatePresence mode="wait" initial={false}>
        <motion.div key={`${round}-${i}`} initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }} transition={{ duration: 0.25 }} className="mt-6">
          {ex && !done ? (
            <>
              <Head ex={ex} />
              <h3 ref={land} tabIndex={-1} className="mt-2.5 max-w-[60ch] text-[1.14rem] leading-snug tracking-normal outline-none"><Rich t={question(ex)} /></h3>
              <Body ex={ex} id={`${id}:check${i}:${round}`} onAnswer={answer} />
              <div className="mt-6 flex items-center gap-4">
                <button type="button" className="btn btn-main group" onClick={next} {...off(first[i] === null)}>
                  {i === items.length - 1 ? l(['See the result', 'اعرض النتيجة']) : l(['Next question', 'السؤال التالي'])}
                  <Arrow />
                </button>
                {first[i] === null && <span className="text-sm text-dim">{l(['Answer first, then go on.', 'أجب أولًا ثم تابع.'])}</span>}
              </div>
            </>
          ) : (
            <div className="flex flex-wrap items-end gap-x-10 gap-y-6">
              <p ref={land} tabIndex={-1} className="flex items-baseline gap-2 outline-none" dir="ltr">
                <span className="text-7xl font-semibold tracking-tight tabular-nums">{right}</span>
                <span className="text-2xl text-mute">/ {items.length}</span>
              </p>
              <div className="max-w-md flex-1 basis-64">
                <p className="text-mute">
                  {right === items.length ? l(['Every answer right on the first try. You are ready to go on.', 'كل الإجابات صحيحة من المحاولة الأولى. أنت جاهز للمتابعة.'])
                    : right >= items.length / 2 ? l(['Good. Read the explanation of the one you missed once more before going on.', 'جيد. اقرأ شرح ما أخطأت فيه مرة أخرى قبل المتابعة.'])
                    : l(['This one needs another pass, which is normal. Replay the steps above, then try again.', 'يحتاج هذا الدرس إلى جولة ثانية، وهذا طبيعي. أعد مشاهدة الخطوات أعلاه ثم حاول مجددًا.'])}
                </p>
                {saved && saved.tries > 1 && <p className="mt-1 text-sm text-dim">{l([`Your best so far: ${saved.best} of ${saved.total}`, `أفضل نتيجة لك حتى الآن: ${saved.best} من ${saved.total}`])}</p>}
                <button type="button" className="btn btn-soft mt-4" onClick={() => { moving.current = true; setI(0); setFirst(items.map(() => null)); setRound(round + 1); }}>{l(['Take it again', 'أعد الاختبار'])}</button>
              </div>
            </div>
          )}
        </motion.div>
      </AnimatePresence>
    </section>
  );
}
