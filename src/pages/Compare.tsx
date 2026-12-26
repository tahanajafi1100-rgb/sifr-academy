import { ChevronDown, Search } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { useEffect, useMemo, useState } from 'react';
import { useLocation, useSearchParams } from 'react-router';
import { DIMENSIONS } from '../content/compare/dimensions.ts';
import { COMPARE_INDEX, GROUPS, type Group } from '../content/compare/index.ts';
import { SCENARIOS } from '../content/compare/scenarios.ts';
import { TASKS } from '../content/compare/tasks.ts';
import { type Dimension, TASK_GROUPS, type Task } from '../content/compare/types.ts';
import type { Loc } from '../content/dsl.ts';
import { refById } from '../content/references.ts';
import { CodeLines, OutText } from '../learn/Code.tsx';
import { Duel, type DuelView, ViewSwitch } from '../learn/Duel.tsx';
import { useL, useTitle } from '../lib/i18n.tsx';
import { cameBack, holdAt } from '../lib/place.ts';
import { norm } from '../lib/search.ts';
import { Rich } from '../ui/Text.tsx';
import { LangMark, PageHead, Reveal, cx, off } from '../ui/kit.tsx';

const H = 'text-[clamp(2rem,4.6vw,3.4rem)]';

function SideBySide() {
  const l = useL();
  const [q, setQ] = useSearchParams();
  const task: Task = TASKS.find((t) => t.id === q.get('code')) ?? TASKS[0]!;
  const [view, setView] = useState<DuelView>('both');
  const choose = (id: string) => {
    const next = new URLSearchParams(q);
    next.set('code', id);
    next.delete('s');
    setQ(next, { replace: true, preventScrollReset: true });
  };
  return (
    <section className="wrap" aria-labelledby="same-program">
      <div className="flex flex-wrap items-end justify-between gap-6">
        <h2 id="same-program" className={cx(H, 'max-w-2xl')}>{l(['The same program, twice', 'البرنامج نفسه مرتين'])}</h2>
        <ViewSwitch view={view} onView={setView} />
      </div>
      <div className="mt-7 grid gap-x-8 gap-y-6 xl:grid-cols-[13.5rem_minmax(0,1fr)]">
        <div className="no-bar -mx-1 flex gap-x-2 overflow-x-auto px-1 pb-1 xl:block xl:space-y-5 xl:overflow-visible">
          {TASK_GROUPS.map((g) => (
            <div key={g.id} role="group" aria-label={l(g.t)} className="max-xl:contents">
              <p className="mb-1.5 text-sm text-dim max-xl:hidden">{l(g.t)}</p>
              {TASKS.filter((t) => t.group === g.id).map((t) => (
                <button key={t.id} type="button" aria-pressed={t.id === task.id} onClick={() => choose(t.id)} className={cx('min-h-10 shrink-0 whitespace-nowrap rounded-xl px-3 py-1.5 text-start text-[0.95rem] transition-colors max-xl:border max-xl:border-line xl:block xl:w-full xl:whitespace-normal', t.id === task.id ? 'bg-white/12 text-fg' : 'text-mute hover:text-fg')}>{l(t.title)}</button>
              ))}
            </div>
          ))}
        </div>
        <div className="min-w-0">
          <Duel key={task.id} task={task} view={view} />
          <dl className="mt-6 grid gap-x-8 gap-y-6 md:grid-cols-2">
            {([['java', ['Why Java needs this', 'لماذا تحتاج جافا إلى هذا'], task.whyJava], ['python', ['Why Python looks different', 'لماذا تبدو بايثون مختلفة'], task.whyPython]] as const).map(([k, t, body]) => (
              <div key={k} data-tint={k} className="border-t-2 border-tint/60 pt-4"><dt className="font-semibold">{l(t)}</dt><dd className="mt-1.5 text-[#d3d3dc]"><Rich t={body} /></dd></div>
            ))}
            <div className="border-t border-line-2 pt-4"><dt className="font-semibold">{l(['What happens when it runs', 'ماذا يحدث عند التشغيل'])}</dt><dd className="mt-1.5 text-[#d3d3dc]"><Rich t={task.run} /></dd></div>
            <div className="border-t border-line-2 pt-4"><dt className="font-semibold">{l(['The output, from both', 'الإخراج من كلتيهما'])}</dt><dd className="mt-2"><OutText s={task.out} className="rounded-xl bg-black/40 p-3.5 text-[0.88rem]" /></dd></div>
          </dl>
        </div>
      </div>
    </section>
  );
}

function Row({ d, title, sub, open, onToggle }: { d: Dimension; title: Loc; sub: Loc; open: boolean; onToggle: () => void }) {
  const l = useL();
  return (
    <li id={`c-${d.id}`} className={cx('border-b border-line transition-colors', open && 'bg-white/[0.025]')}>
      <h3 className="text-base font-normal tracking-normal">
        <button type="button" aria-expanded={open} aria-controls={open ? `b-${d.id}` : undefined} onClick={onToggle} className="grid w-full items-start gap-x-8 gap-y-3 px-2 py-5 text-start leading-relaxed lg:grid-cols-[14rem_1fr_1fr_1.5rem] lg:px-4">
          <span className="flex items-start justify-between gap-4"><span><span className="block text-[1.15rem] font-semibold"><Rich t={title} /></span><span className="mt-0.5 block text-[0.92rem] text-dim"><Rich t={sub} /></span></span><ChevronDown size={20} aria-hidden="true" className={cx('mt-1 shrink-0 text-mute transition-transform duration-300 lg:hidden', open && 'rotate-180')} /></span>
          {(['java', 'python'] as const).map((k) => (
            <span key={k} data-tint={k} className="flex gap-3 text-[0.98rem] text-[#d3d3dc]"><LangMark lang={k} className="mt-0.5 h-5 w-5 shrink-0" /><span className="sr-only">{k === 'java' ? l(['Java:', 'جافا:']) : l(['Python:', 'بايثون:'])}</span><span><Rich t={d[k]} /></span></span>
          ))}
          <ChevronDown size={20} aria-hidden="true" className={cx('mt-1 text-mute transition-transform duration-300 max-lg:hidden', open && 'rotate-180')} />
        </button>
      </h3>
      <AnimatePresence initial={false}>
        {open && (
          <motion.div id={`b-${d.id}`} initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }} exit={{ height: 0, opacity: 0 }} transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }} className="overflow-hidden">
            <div className="grid gap-x-10 gap-y-6 px-2 pb-8 lg:grid-cols-[minmax(0,1.05fr)_minmax(0,1fr)] lg:px-4">
              <div className="space-y-4 text-[1.03rem] leading-relaxed text-[#d3d3dc]">
                {d.more.map((t, i) => <p key={i}><Rich t={t} /></p>)}
                <div className="rounded-2xl border border-line-2 p-4">
                  <p className="text-mute"><span className="font-semibold text-dim">{l(['Often said:', 'يُقال كثيرًا:'])}</span> <s className="decoration-bad/70 decoration-2"><Rich t={d.claim[0]} /></s></p>
                  <p className="mt-2 text-fg"><span className="font-semibold text-ok">{l(['More accurate:', 'الأدق:'])}</span> <Rich t={d.claim[1]} /></p>
                </div>
              </div>
              <div className="min-w-0 space-y-3">
                {d.ex && (['java', 'python'] as const).map((k) => (
                  <div key={k} data-tint={k} className="panel overflow-hidden rounded-2xl"><p className="flex items-center gap-2 border-b border-line px-4 py-2 text-xs text-mute"><LangMark lang={k} className="h-4 w-4" />{k === 'java' ? l(['Java', 'جافا']) : l(['Python', 'بايثون'])}</p><CodeLines code={d.ex![k]} lang={k} />{d.ex!.each && <div className="border-t border-line bg-black/40 px-4 py-3"><p className="mb-1 text-xs text-dim">{d.ex!.each[k].err ? l(['Stops with', 'يتوقف مع الرسالة']) : l(['Prints', 'يطبع'])}</p><OutText s={d.ex!.each[k].err ?? d.ex!.each[k].out ?? ''} className={cx('text-[0.86rem]', d.ex!.each[k].err && 'text-bad')} /></div>}</div>
                ))}
                {d.ex?.norun && <p className="text-sm text-mute"><Rich t={d.ex.norun} /></p>}
                {d.ex?.out && <div className="rounded-2xl bg-black/40 px-4 py-3"><p className="mb-1 text-xs text-dim">{l(['Both print', 'كلتاهما تطبع'])}</p><OutText s={d.ex.out} className="text-[0.86rem]" /></div>}
                <p className="text-sm text-dim">{l(['Sources:', 'المصادر:'])} {d.src.map((id, i) => { const r = refById(id); return r && <span key={id}>{i > 0 && l([', ', '، '])}<a className="link" href={r.url} target="_blank" rel="noreferrer"><bdi>{r.title}</bdi></a></span>; })}</p>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </li>
  );
}

function Matrix() {
  const l = useL();
  const [q] = useSearchParams();
  const target = q.get('s');
  const { key } = useLocation();
  const [group, setGroup] = useState<Group | 'all'>('all');
  const [text, setText] = useState('');
  const [open, setOpen] = useState<Set<string>>(() => new Set(target ? [target] : []));
  const rows = useMemo(() => {
    const words = norm(text).split(' ').filter(Boolean);
    return COMPARE_INDEX.flatMap((m) => {
      const d = DIMENSIONS.find((x) => x.id === m.id);
      if (!d || (group !== 'all' && m.group !== group)) return [];
      const hay = norm([m.title, m.sub, d.java, d.python, ...d.more, ...d.claim].flat().join(' '));
      return words.every((w) => hay.includes(w)) ? [{ m, d }] : [];
    });
  }, [group, text]);
  useEffect(() => {
    if (!target) return;
    setGroup('all');
    setText('');
    setOpen((s) => new Set(s).add(target));
    if (cameBack()) return;
    return holdAt(`c-${target}`);
  }, [target, key]);
  const all = rows.length > 0 && rows.every((r) => open.has(r.d.id));
  return (
    <section className="wrap mt-32 md:mt-44" aria-labelledby="matrix">
      <h2 id="matrix" className={cx(H, 'max-w-3xl')}>{l([`${COMPARE_INDEX.length} ways they differ, and why`, `${COMPARE_INDEX.length} جانبًا يختلفان فيه، ولماذا`])}</h2>
      <p className="mt-4 max-w-2xl text-lg text-mute">{l(['Open a row for the details, an example, and the shortcut people usually take when they talk about it.', 'افتح أي صف لترى التفاصيل ومثالًا، والاختصار الذي يقع فيه الناس عادة عند الحديث عنه.'])}</p>
      <div className="mt-8 flex flex-wrap items-center gap-2.5">
        <div className="relative w-full sm:w-64"><Search size={17} aria-hidden="true" className="pointer-events-none absolute start-3.5 top-1/2 -translate-y-1/2 text-mute" /><input type="search" dir="auto" value={text} onChange={(e) => setText(e.target.value)} aria-label={l(['Filter the comparison', 'صفِّ المقارنة'])} placeholder={l(['Filter by a word', 'صفِّ بكلمة'])} className="field ps-10" /></div>
        <div role="group" aria-label={l(['Topic', 'الموضوع'])} className="flex flex-wrap gap-2">
          {[{ id: 'all' as const, t: ['All', 'الكل'] as Loc }, ...GROUPS].map((g) => <button key={g.id} type="button" className="chip" aria-pressed={group === g.id} onClick={() => setGroup(g.id)}>{l(g.t)}</button>)}
        </div>
        <button type="button" className="btn btn-soft btn-sm ms-auto" onClick={() => setOpen(all ? new Set() : new Set(rows.map((r) => r.d.id)))} {...off(!rows.length)}>{all ? l(['Close all', 'أغلق الكل']) : l(['Open all', 'افتح الكل'])}</button>
      </div>
      {rows.length ? <ul className="mt-6 border-t border-line">{rows.map(({ m, d }) => <Row key={d.id} d={d} title={m.title} sub={m.sub} open={open.has(d.id)} onToggle={() => setOpen((s) => { const n = new Set(s); if (!n.delete(d.id)) n.add(d.id); return n; })} />)}</ul>
        : <p role="status" className="mt-10 text-mute">{l(['No row contains that word. Try another one, or choose “All”.', 'لا يوجد صف يحتوي هذه الكلمة. جرّب كلمة أخرى أو اختر «الكل».'])}</p>}
    </section>
  );
}

const LEAN: Record<'java' | 'python' | 'both', Loc> = {
  java: ['Many teams would pick Java', 'تختار فرق كثيرة جافا'],
  python: ['Many teams would pick Python', 'تختار فرق كثيرة بايثون'],
  both: ['Both are common choices', 'كلتاهما خيار شائع'],
};

function Situations() {
  const l = useL();
  const [at, setAt] = useState(0);
  const s = SCENARIOS[at]!;
  return (
    <section className="wrap mt-32 pb-32 md:mt-44" aria-labelledby="situations">
      <h2 id="situations" className={cx(H, 'max-w-3xl')}>{l(['It depends. Here is what it depends on.', 'الجواب: حسب الحالة. وهذه هي الحالات.'])}</h2>
      <div className="mt-9 grid gap-6 lg:grid-cols-[1fr_1.15fr] lg:gap-12">
        <ul className="border-t border-line">
          {SCENARIOS.map((x, i) => <li key={x.id} className="border-b border-line"><button type="button" aria-pressed={i === at} onClick={() => setAt(i)} className={cx('flex min-h-13 w-full items-center gap-4 py-3 text-start text-lg transition-colors', i === at ? 'text-fg' : 'text-mute hover:text-fg')}><span aria-hidden="true" className={cx('h-2.5 w-2.5 shrink-0 rotate-45 rounded-[2px] transition-colors', i === at ? 'bg-orange' : 'bg-white/20')} />{l(x.q)}</button></li>)}
        </ul>
        <motion.div key={s.id} initial={{ opacity: 0, x: 14 }} animate={{ opacity: 1, x: 0 }} transition={{ duration: 0.35 }} data-tint={s.lean === 'both' ? 'compare' : s.lean} aria-live="polite" className="panel lit self-start rounded-3xl p-6 md:p-9 lg:sticky lg:top-28">
          <p className="flex items-center gap-3 text-2xl font-semibold">{(s.lean === 'both' ? (['java', 'python'] as const) : [s.lean]).map((k) => <LangMark key={k} lang={k} className="h-8 w-8" />)}{l(LEAN[s.lean])}</p>
          <p className="mt-5 text-lg text-[#d3d3dc]"><Rich t={s.a} /></p>
          <p className="mt-6 font-semibold">{l(['When the answer changes', 'متى يتغير الجواب'])}</p>
          <p className="mt-1.5 text-lg text-[#d3d3dc]"><Rich t={s.but} /></p>
        </motion.div>
      </div>
    </section>
  );
}

export default function ComparePage() {
  useTitle(['Java vs Python', 'جافا أم بايثون']);
  return (
    <div data-tint="compare">
      <PageHead tint="compare" title={['Java and Python, side by side', 'جافا وبايثون جنبًا إلى جنب']} lead={['Not which one wins. What each one asks from you, what it gives back, and when that is a good deal.', 'ليس السؤال أيهما تفوز، بل ما الذي تطلبه كل لغة منك، وماذا تعطيك مقابله، ومتى تكون الصفقة جيدة.']} />
      <SideBySide />
      <Matrix />
      <Reveal><Situations /></Reveal>
    </div>
  );
}
