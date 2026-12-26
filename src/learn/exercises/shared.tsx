import { Check, RotateCcw, X } from 'lucide-react';
import { motion } from 'motion/react';
import type { ReactNode } from 'react';
import type { Exercise, Loc, TextLike } from '../../content/dsl.ts';
import { difference } from '../../lib/difference.ts';
import { useL } from '../../lib/i18n.tsx';
import { Rich } from '../../ui/Text.tsx';
import { cx } from '../../ui/kit.tsx';

/** What every exercise component receives. `onAnswer` is called with the result of each attempt. */
export interface ExProps<E extends Exercise> {
  ex: E;
  /** stable key, also used to shuffle options the same way every time */
  id: string;
  /** Is code that the learner types kept for the next visit? Not in a knowledge check: that starts empty every time. */
  keep?: boolean;
  onAnswer: (ok: boolean) => void;
}

export const KIND_NAME: Record<Exercise['t'], Loc> = {
  mcq: ['Choose an answer', 'اختر إجابة'],
  predict: ['Predict the output', 'توقّع الإخراج'],
  fill: ['Complete the code', 'أكمل الشيفرة'],
  bug: ['Find the error', 'جد الخطأ'],
  order: ['Put it in order', 'رتّب بالترتيب الصحيح'],
  sort: ['Sort into groups', 'صنّف في مجموعات'],
  write: ['Write the code', 'اكتب الشيفرة'],
};

const seedOf = (s: string) => [...s].reduce((h, c) => (Math.imul(h, 31) + c.charCodeAt(0)) >>> 0, 7);
/** A shuffle that is the same for the same key, so options do not jump around between visits. */
export function shuffled<T>(items: readonly T[], key: string): T[] {
  const out = [...items];
  let s = seedOf(key) || 1;
  for (let i = out.length - 1; i > 0; i--) {
    s = (Math.imul(s, 1103515245) + 12345) >>> 0;
    const j = (s >>> 8) % (i + 1);
    [out[i], out[j]] = [out[j]!, out[i]!];
  }
  return out;
}

export function Feedback({ ok, title, children }: { ok: boolean; title?: TextLike; children?: ReactNode }) {
  const l = useL();
  return (
    <motion.div role="status" initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.3 }} className={cx('mt-4 flex gap-3 rounded-xl border p-4', ok ? 'border-ok/35 bg-ok/8' : 'border-bad/35 bg-bad/8')}>
      <motion.span initial={{ scale: 0.4, rotate: ok ? -30 : 0 }} animate={{ scale: 1, rotate: 0 }} transition={{ type: 'spring', stiffness: 500, damping: 16 }} className={cx('mt-0.5 grid h-6 w-6 shrink-0 place-items-center rounded-full text-void', ok ? 'bg-ok' : 'bg-bad')}>
        {ok ? <Check size={15} strokeWidth={3} aria-hidden="true" /> : <X size={15} strokeWidth={3} aria-hidden="true" />}
      </motion.span>
      <div className="min-w-0 flex-1 text-[0.98rem] text-[#dcdce5]">
        <p className="font-semibold text-fg">{l(title ?? (ok ? ['Correct', 'صحيح'] : ['Not yet', 'ليس بعد']))}</p>
        {children && <div className="mt-1 space-y-2">{children}</div>}
      </div>
    </motion.div>
  );
}
export const Why = ({ t }: { t: Loc }) => <p><Rich t={t} /></p>;

export function Actions({ children }: { children: ReactNode }) {
  return <div className="mt-4 flex flex-wrap items-center gap-2.5">{children}</div>;
}
export function Again({ onClick }: { onClick: () => void }) {
  const l = useL();
  return (
    <button type="button" className="btn btn-soft btn-sm" onClick={onClick}>
      <RotateCcw size={15} aria-hidden="true" />
      {l(['Try again', 'حاول مرة أخرى'])}
    </button>
  );
}

/** Two outputs that differ, line by line, and in words where they part. */
export function OutputDiff({ got, want, gotName }: { got: string; want: string; gotName: Loc }) {
  const l = useL();
  const a = got.split('\n');
  const b = want.split('\n');
  const col = (rows: string[], other: string[], name: Loc) => (
    <div className="min-w-0 rounded-xl bg-black/35 p-3">
      <p className="mb-1.5 text-xs text-dim">{l(name)}</p>
      <div className="code scroll-x text-[0.84rem]">
        {rows.map((r, i) => <div key={i} className={cx('whitespace-pre px-1.5', r.trimEnd() !== (other[i] ?? '\u0000').trimEnd() && 'rounded bg-bad/18')}>{r || '\u200b'}</div>)}
      </div>
    </div>
  );
  return (
    <>
      <p><Rich t={difference(got, want)} /></p>
      <div className="grid gap-2.5 sm:grid-cols-2">{col(a, b, gotName)}{col(b, a, ['What it should print', 'ما يجب أن يُطبع'])}</div>
    </>
  );
}
