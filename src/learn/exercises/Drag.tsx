/** Drag-and-drop exercises. Both can also be done with taps or the keyboard alone. */
import { ChevronDown, ChevronUp, GripVertical } from 'lucide-react';
import { Reorder, motion, useDragControls } from 'motion/react';
import { useMemo, useRef, useState } from 'react';
import type { Order, Sort, TextLike } from '../../content/dsl.ts';
import { useL } from '../../lib/i18n.tsx';
import { Rich } from '../../ui/Text.tsx';
import { cx, off } from '../../ui/kit.tsx';
import { CodeLine, OutText } from '../Code.tsx';
import { Actions, Again, type ExProps, Feedback, Why, shuffled } from './shared.tsx';

/* ------------------------------------------------------------------ put in order */
function Item({ k, n, count, text, lang, state, locked, onMove }: { k: number; n: number; count: number; text: TextLike; lang?: 'python' | 'java'; state?: 'ok' | 'bad'; locked: boolean; onMove: (d: -1 | 1) => void }) {
  const l = useL();
  const drag = useDragControls();
  // On a phone a line of code may need two rows. The second one starts further in, so it does not look like a new line.
  const inset = typeof text === 'string' ? Math.max(0, text.search(/\S/)) + 2 : 0;
  return (
    <Reorder.Item
      value={k}
      dragListener={false}
      dragControls={drag}
      whileDrag={{ scale: 1.02, zIndex: 5, boxShadow: '0 18px 40px -12px #000' }}
      className={cx('flex min-h-12 items-center gap-1 rounded-xl border bg-coal ps-1 pe-1.5 max-sm:gap-0.5 max-sm:pe-1', state === 'ok' ? 'border-ok/50' : state === 'bad' ? 'border-bad/50' : 'border-line-2')}
    >
      <span aria-hidden="true" onPointerDown={(e) => !locked && drag.start(e)} className={cx('grid h-11 w-9 shrink-0 touch-none place-items-center text-dim max-sm:w-7', !locked && 'cursor-grab active:cursor-grabbing')}>
        <GripVertical size={18} />
      </span>
      <span className="w-5 shrink-0 text-sm tabular-nums text-dim max-sm:w-4">{n + 1}</span>
      <span className={cx('min-w-0 flex-1 py-2', typeof text === 'string' && 'code whitespace-pre-wrap wrap-anywhere max-sm:text-[0.84rem]')} style={inset ? { paddingInlineStart: `${inset}ch`, textIndent: `-${inset}ch` } : undefined}>
        {typeof text === 'string' ? (lang ? <CodeLine code={text} lang={lang} i={0} /> : text) : <Rich t={text} />}
      </span>
      {!locked && (
        // One above the other on a phone, to leave room for the text.
        <span className="flex shrink-0 max-sm:flex-col">
          <button type="button" className="icon-btn h-10 w-9 max-sm:h-8" onClick={() => onMove(-1)} {...off(n === 0)} aria-label={l([`Move item ${n + 1} up`, `انقل العنصر ${n + 1} إلى أعلى`])}><ChevronUp size={18} /></button>
          <button type="button" className="icon-btn h-10 w-9 max-sm:h-8" onClick={() => onMove(1)} {...off(n === count - 1)} aria-label={l([`Move item ${n + 1} down`, `انقل العنصر ${n + 1} إلى أسفل`])}><ChevronDown size={18} /></button>
        </span>
      )}
    </Reorder.Item>
  );
}

export function OrderEx({ ex, id, onAnswer }: ExProps<Order>) {
  const l = useL();
  const start = useMemo(() => {
    const idx = ex.items.map((_, i) => i);
    const s = shuffled(idx, id);
    return s.every((v, i) => v === i) ? [...s.slice(1), s[0]!] : s;
  }, [ex, id]);
  const [list, setList] = useState(start);
  const [res, setRes] = useState<{ ok: boolean; other?: boolean } | null>(null);
  const [tries, setTries] = useState(0);
  // Equal lines (two closing braces, say) are interchangeable.
  const fits = (goal: number[], k: number, i: number) => goal[i] === k || JSON.stringify(ex.items[k]) === JSON.stringify(ex.items[goal[i]!]);
  const score = (goal: number[]) => list.filter((k, i) => fits(goal, k, i)).length;
  // Some programs work in more than one order. Compare with the one that is closest to the learner's.
  const main = ex.items.map((_, i) => i);
  const goal = (ex.also ?? []).reduce((best, o) => (score(o) > score(best) ? o : best), main);
  const good = score(goal);
  const check = () => {
    const ok = good === list.length;
    setTries(tries + 1);
    setRes({ ok, other: goal !== main });
    onAnswer(ok);
  };
  return (
    <>
      <Reorder.Group axis="y" values={list} onReorder={(v) => { setList(v); setRes(null); }} className="mt-4 grid gap-2">
        {list.map((k, n) => (
          <Item key={k} k={k} n={n} count={list.length} text={ex.items[k]!} lang={ex.lang} locked={!!res?.ok} state={res ? (res.ok || fits(goal, k, n) ? 'ok' : 'bad') : undefined} onMove={(d) => { const v = [...list]; [v[n], v[n + d]] = [v[n + d]!, v[n]!]; setList(v); setRes(null); }} />
        ))}
      </Reorder.Group>
      <Actions>
        {!res?.ok && <button type="button" className="btn btn-tint btn-sm" onClick={check}>{l(['Check the order', 'تحقق من الترتيب'])}</button>}
        {!res?.ok && tries > 0 && <button type="button" className="btn btn-soft btn-sm" onClick={() => { setList(main); setRes({ ok: true }); }}>{l(['Show the answer', 'اعرض الإجابة'])}</button>}
        {res?.ok && <Again onClick={() => { setList(start); setRes(null); setTries(0); }} />}
      </Actions>
      {res && (res.ok
        ? <Feedback ok title={res.other ? ['Correct: a different order that also works', 'صحيح: ترتيب مختلف ويعمل أيضًا'] : undefined}><Why t={ex.why} />{ex.out !== undefined && <div className="rounded-xl bg-black/35 p-3"><p className="mb-1 text-xs text-dim">{l(['It prints', 'يطبع'])}</p><OutText s={ex.out} className="text-[0.86rem]" /></div>}</Feedback>
        : <Feedback key={tries} ok={false}><p>{l([`${good} of ${list.length} are in the right place. For each red one, ask: does it need something that only happens later?`, `${good} من ${list.length} في المكان الصحيح. اسأل عن كل عنصر أحمر: هل يحتاج إلى شيء لا يحدث إلا بعده؟`])}</p></Feedback>)}
    </>
  );
}

/* ------------------------------------------------------------------ sort into groups */
export function SortEx({ ex, id, onAnswer }: ExProps<Sort>) {
  const l = useL();
  const pile = useMemo(() => shuffled(ex.items.map((_, i) => i), id), [ex, id]);
  const [at, setAt] = useState<Record<number, number>>({});
  const [held, setHeld] = useState<number | null>(null);
  const [said, setSaid] = useState<{ i: number; ok: boolean; n: number } | null>(null);
  const [missed, setMissed] = useState(false);
  const [over, setOver] = useState<number | null>(null);
  const area = useRef<HTMLDivElement>(null);
  const dragged = useRef(false);
  const left = pile.filter((i) => at[i] === undefined);

  const put = (i: number, bin: number) => {
    const ok = ex.items[i]!.bin === bin;
    setSaid({ i, ok, n: (said?.n ?? 0) + 1 });
    setHeld(null);
    if (!ok) return setMissed(true);
    const next = { ...at, [i]: bin };
    setAt(next);
    if (Object.keys(next).length === ex.items.length) onAnswer(!missed);
  };
  const binAt = (x: number, y: number) => {
    const el = [...(area.current?.querySelectorAll<HTMLElement>('[data-bin]') ?? [])].find((b) => {
      const r = b.getBoundingClientRect();
      return x >= r.left && x <= r.right && y >= r.top && y <= r.bottom;
    });
    return el ? Number(el.dataset.bin) : null;
  };
  const face = (t: TextLike) => (typeof t === 'string' ? <span className="code">{t}</span> : <Rich t={t} />);

  return (
    <div ref={area}>
      <p className="mt-2 text-sm text-mute">{l(['Drag each card into its group, or tap a card and then a group.', 'اسحب كل بطاقة إلى مجموعتها، أو اضغط على البطاقة ثم على المجموعة.'])}</p>
      <div className="mt-4 flex min-h-14 flex-wrap gap-2.5">
        {left.map((i) => (
          <motion.button
            key={i}
            type="button"
            layout
            layoutId={`${id}-${i}`}
            drag
            dragSnapToOrigin
            dragMomentum={false}
            aria-pressed={held === i}
            onPointerDown={() => { dragged.current = false; }}
            onDragStart={() => { dragged.current = true; }}
            // Not Motion's `onTap`: the space bar and screen readers send a click. The click that ends a drag does not count.
            onClick={(e) => { if (!e.detail || !dragged.current) setHeld(held === i ? null : i); }}
            onDrag={(_, info) => setOver(binAt(info.point.x - window.scrollX, info.point.y - window.scrollY))}
            onDragEnd={(_, info) => {
              const b = binAt(info.point.x - window.scrollX, info.point.y - window.scrollY);
              setOver(null);
              if (b !== null) put(i, b);
            }}
            whileDrag={{ scale: 1.06, zIndex: 20 }}
            className={cx('min-h-11 cursor-grab touch-none rounded-xl border bg-slate px-4 py-2 text-start shadow-lg shadow-black/40 active:cursor-grabbing', held === i ? 'border-tint bg-tint/20' : 'border-line-2')}
          >
            {face(ex.items[i]!.t)}
          </motion.button>
        ))}
        {!left.length && <p className="self-center text-ok">{l(['All sorted.', 'اكتمل التصنيف.'])}</p>}
      </div>
      <div className={cx('mt-4 grid gap-3', ex.bins.length === 3 ? 'sm:grid-cols-3' : 'sm:grid-cols-2')}>
        {ex.bins.map((b, n) => (
          // A click anywhere in the box counts. The one on its title, by mouse or keyboard, ends up here as well.
          <div key={n} data-bin={n} onClick={() => held !== null && put(held, n)} className={cx('min-h-32 rounded-2xl border-2 border-dashed p-3 transition-colors', over === n || held !== null ? 'border-tint/70 bg-tint/8' : 'border-line-2', held !== null && 'cursor-pointer')}>
            <button type="button" {...off(held === null)} className="mb-2.5 w-full rounded-lg px-1 py-1 text-start text-sm font-semibold not-aria-disabled:hover:bg-white/8 aria-disabled:cursor-default">
              <Rich t={b} />
              {held !== null && <>{' '}<span className="ms-1 font-normal text-tint">{l(['put it here', 'ضعها هنا'])}</span></>}
            </button>
            <div className="flex flex-wrap gap-2">
              {pile.filter((i) => at[i] === n).map((i) => (
                <motion.span key={i} layoutId={`${id}-${i}`} className="rounded-lg border border-ok/40 bg-ok/10 px-3 py-1.5 text-[0.95rem]">{face(ex.items[i]!.t)}</motion.span>
              ))}
            </div>
          </div>
        ))}
      </div>
      {said && (
        <Feedback key={said.n} ok={said.ok}>
          <p><span className="font-medium text-fg">{face(ex.items[said.i]!.t)}</span></p>
          <Why t={ex.items[said.i]!.why} />
        </Feedback>
      )}
      {!left.length && <Actions><Again onClick={() => { setAt({}); setSaid(null); setMissed(false); }} /></Actions>}
    </div>
  );
}
