/** Multiple choice and "predict the output". */
import { Play } from 'lucide-react';
import { useMemo, useState } from 'react';
import type { Mcq, Predict } from '../../content/dsl.ts';
import { normaliseOut } from '../../engine/run.ts';
import { useL } from '../../lib/i18n.tsx';
import { Rich } from '../../ui/Text.tsx';
import { cx, off } from '../../ui/kit.tsx';
import { CodeLines, OutText } from '../Code.tsx';
import { LiveTrace } from '../LiveTrace.tsx';
import { Actions, Again, type ExProps, Feedback, Why, shuffled } from './shared.tsx';

const Frame = ({ children }: { children: React.ReactNode }) => <div className="mt-4 overflow-hidden rounded-xl border border-line bg-black/30">{children}</div>;

export function McqEx({ ex, id, onAnswer }: ExProps<Mcq>) {
  const l = useL();
  const opts = useMemo(() => shuffled(ex.opts, id), [ex, id]);
  const [tried, setTried] = useState<number[]>([]);
  const last = tried[tried.length - 1];
  const solved = tried.some((i) => opts[i]!.ok);
  return (
    <>
      {ex.code && <Frame><CodeLines code={ex.code.code} lang={ex.code.lang} /></Frame>}
      <div role="group" className="mt-4 grid gap-2.5">
        {opts.map((o, i) => {
          const hit = tried.includes(i);
          const code = typeof o.t === 'string';
          return (
            <button
              key={i}
              type="button"
              onClick={() => {
                setTried([...tried, i]);
                onAnswer(!!o.ok);
              }}
              {...off(hit || solved)}
              className={cx('flex min-h-12 items-start gap-3 rounded-xl border px-4 py-3 text-start transition-[background-color,border-color,opacity,transform] duration-200 not-aria-disabled:hover:border-line-2 not-aria-disabled:hover:bg-white/[0.06] not-aria-disabled:active:scale-[0.99]', hit ? (o.ok ? 'border-ok/60 bg-ok/12' : 'border-bad/45 bg-bad/8') : 'border-line bg-white/[0.025]', solved && !hit && 'opacity-60')}
            >
              <span aria-hidden="true" className={cx('mt-0.5 grid h-6 w-6 shrink-0 place-items-center rounded-full border text-xs', hit ? (o.ok ? 'border-ok bg-ok text-void' : 'border-bad text-bad') : 'border-line-2 text-mute')}>{hit ? (o.ok ? '✓' : '✕') : String.fromCharCode(65 + i)}</span>
              {hit && <span className="sr-only">{l(o.ok ? ['Right:', 'صحيح:'] : ['Wrong:', 'خطأ:'])}</span>}
              {code ? <span className="code whitespace-pre-wrap">{o.t as string}</span> : <span><Rich t={o.t} /></span>}
            </button>
          );
        })}
      </div>
      {last !== undefined && <Feedback key={last} ok={!!opts[last]!.ok}><Why t={opts[last]!.why} /></Feedback>}
      {solved && opts.length > tried.length && (
        <details className="mt-3 rounded-xl border border-line px-4 py-3 text-[0.95rem]">
          <summary className="text-mute hover:text-fg">{l(['Why the other answers are wrong', 'لماذا الإجابات الأخرى خاطئة'])}</summary>
          <ul className="mt-3 space-y-2.5 text-[#cfcfda]">
            {opts.map((o, i) => !tried.includes(i) && <li key={i}><span className={cx('font-medium text-fg', typeof o.t === 'string' && 'code')}><Rich t={o.t} /></span><br /><Rich t={o.why} /></li>)}
          </ul>
        </details>
      )}
    </>
  );
}

export function PredictEx({ ex, onAnswer }: ExProps<Predict>) {
  const l = useL();
  const [text, setText] = useState('');
  const [sent, setSent] = useState<string | null>(null);
  const [tries, setTries] = useState(0);
  const [reveal, setReveal] = useState(false);
  const [watch, setWatch] = useState(false);
  const want = normaliseOut(ex.answer);
  const ok = sent !== null && normaliseOut(sent) === want;
  const rows = Math.max(2, want.split('\n').length);
  return (
    <>
      <Frame><CodeLines code={ex.code} lang={ex.lang} /></Frame>
      <form
        onSubmit={(e) => {
          e.preventDefault();
          if (!text.trim()) return;
          setSent(text);
          setTries(tries + 1);
          onAnswer(normaliseOut(text) === want);
        }}
      >
        <label className="mt-4 block text-sm text-mute">
          {rows > 2 ? l(['Type what will be printed, one line per line', 'اكتب ما سيُطبع، كل سطر في سطر']) : l(['Type what will be printed', 'اكتب ما سيُطبع'])}
          <textarea dir="ltr" rows={rows} value={text} disabled={ok || reveal} onChange={(e) => setText(e.target.value)} spellCheck={false} autoCapitalize="off" autoCorrect="off" className="field mt-1.5 block resize-y font-mono text-[0.92rem] text-fg" />
        </label>
        <Actions>
          {!ok && !reveal && <button type="submit" className="btn btn-tint btn-sm" {...off(!text.trim())}>{l(['Check', 'تحقق'])}</button>}
          {!ok && !reveal && tries > 0 && <button type="button" className="btn btn-soft btn-sm" onClick={() => setReveal(true)}>{l(['Show the answer', 'اعرض الإجابة'])}</button>}
          {(ok || reveal) && (
            <button type="button" className="btn btn-soft btn-sm" aria-expanded={watch} onClick={() => setWatch(!watch)}>
              {!watch && <Play size={14} aria-hidden="true" />}
              {watch ? l(['Hide the steps', 'أخفِ الخطوات']) : l(['Watch it run', 'شاهده وهو يعمل'])}
            </button>
          )}
          {(ok || reveal) && <Again onClick={() => { setText(''); setSent(null); setReveal(false); setWatch(false); setTries(0); }} />}
        </Actions>
      </form>
      {sent !== null && !reveal && (ok
        ? <Feedback ok><Why t={ex.why} /></Feedback>
        : (
          <Feedback key={tries} ok={false}>
            <p>{l(['Run the lines in your head once more, one at a time, and write down each variable as it changes. The coloured lines below do not match yet.', 'نفّذ الأسطر في ذهنك مرة أخرى واحدًا تلو الآخر، ودوّن كل متغير كلما تغيّر. الأسطر الملوّنة في الأسفل لا تطابق بعد.'])}</p>
            <Mismatch got={normaliseOut(sent)} want={want} />
          </Feedback>
        ))}
      {reveal && <Feedback ok={false} title={['The program prints', 'يطبع البرنامج']}><OutText s={ex.answer} /><Why t={ex.why} /></Feedback>}
      {watch && <LiveTrace lang={ex.lang} code={ex.code} stdin={ex.stdin} className="mt-4" />}
    </>
  );
}

/** Marks which of the learner's lines are wrong without giving the right ones away. */
function Mismatch({ got, want }: { got: string; want: string }) {
  const l = useL();
  const a = got.split('\n');
  const b = want.split('\n');
  return (
    <div className="rounded-xl bg-black/35 p-3">
      <div className="code scroll-x text-[0.86rem]">
        {a.map((r, i) => <div key={i} className={cx('whitespace-pre rounded px-1.5', r.trimEnd() === (b[i] ?? '\u0000').trimEnd() ? 'text-ok' : 'bg-bad/18')}>{r || '\u200b'}</div>)}
      </div>
      {a.length !== b.length && <p className="mt-1.5 text-sm text-mute">{l([`You wrote ${a.length} ${a.length === 1 ? 'line' : 'lines'}; the program prints ${b.length}.`, `عدد أسطرك ${a.length}، بينما يطبع البرنامج ${b.length}.`])}</p>}
    </div>
  );
}
