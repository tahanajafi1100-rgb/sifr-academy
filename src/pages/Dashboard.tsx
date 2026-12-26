import { Bookmark, CloudOff, Download, Flame, NotebookPen, Trash2, Undo2, Upload } from 'lucide-react';
import { type ReactNode, useMemo, useRef, useState } from 'react';
import { Link } from 'react-router';
import { ALL_LESSONS, type LessonMeta, MODULES, TRACKS, TRACK_NAME, lessonById, lessonPath, lessonsOf } from '../content/catalog.ts';
import type { Loc, Track } from '../content/dsl.ts';
import { PROJECT_INDEX } from '../content/projects/index.ts';
import { daysCount, useL, useLang, useTitle } from '../lib/i18n.tsx';
import { type Progress, actions, getProgress, localDay, parseProgress, storageAvailable, streak, useProgress } from '../lib/store.ts';
import { Dialog } from '../ui/Dialog.tsx';
import { Arrow, Bit, LinkBtn, Meter, PageHead, cx } from '../ui/kit.tsx';

const Box = ({ title, children, className, tint }: { title: string; children: ReactNode; className?: string; tint?: string }) => (
  <section data-tint={tint} className={cx('panel rounded-3xl p-5 md:p-7', className)}>
    <h2 className="text-xl">{title}</h2>
    <div className="mt-4">{children}</div>
  </section>
);
const LessonLink = ({ x, end }: { x: LessonMeta; end?: ReactNode }) => {
  const l = useL();
  return (
    <Link to={lessonPath(x)} data-tint={x.track} className="group flex min-h-11 items-center gap-3 py-2">
      <span className="h-2 w-2 shrink-0 rotate-45 bg-tint" aria-hidden="true" />
      <span className="min-w-0 flex-1 truncate group-hover:text-tint">{l(x.title)}</span>
      {end}
    </Link>
  );
};

export default function Dashboard() {
  const l = useL();
  const lang = useLang();
  const p = useProgress((s) => s);
  const [ask, setAsk] = useState(false);
  const [msg, setMsg] = useState<{ ok: boolean; t: Loc } | null>(null);
  /** Notes deleted since this page was opened. Each keeps its place, with a way back. */
  const [gone, setGone] = useState<Progress['notes']>({});
  const file = useRef<HTMLInputElement>(null);
  useTitle(['My progress', 'تقدمي']);

  const done = ALL_LESSONS.filter((x) => p.done[x.id]);
  const days = useMemo(() => streak(p.days), [p.days]);
  const track: Track = (lessonById(p.recent[0]?.id ?? '')?.track ?? 'fundamentals') as Track;
  const next = lessonsOf(track).find((x) => !p.done[x.id]) ?? ALL_LESSONS.find((x) => !p.done[x.id]);
  const scores = Object.entries(p.checks).flatMap(([id, c]) => { const x = lessonById(id); return x ? [{ x, c }] : []; }).sort((a, b) => b.c.at - a.c.at);
  const marks = Object.entries(p.marks).sort((a, b) => b[1] - a[1]).flatMap(([id]) => lessonById(id) ?? []);
  const notes = Object.entries({ ...gone, ...p.notes }).sort((a, b) => b[1].at - a[1].at).flatMap(([id, n]) => { const x = lessonById(id); return x ? [{ x, n, deleted: !p.notes[id] }] : []; });
  const recent = p.recent.flatMap((r) => lessonById(r.id) ?? []).slice(0, 6);
  const solved = Object.values(p.ex).filter((e) => e.ok).length;
  const projects = PROJECT_INDEX.filter((x) => p.projects[x.id]?.length);
  const week = Array.from({ length: 14 }, (_, i) => { const d = new Date(); d.setDate(d.getDate() - 13 + i); return d; });
  const none = (t: Loc) => <p className="text-mute">{l(t)}</p>;

  const save = () => {
    const url = URL.createObjectURL(new Blob([JSON.stringify(getProgress(), null, 2)], { type: 'application/json' }));
    const a = document.createElement('a');
    a.href = url;
    a.download = `sifr-progress-${localDay()}.json`;
    a.click();
    setTimeout(() => URL.revokeObjectURL(url), 2000);
    setMsg({ ok: true, t: ['The backup file is in your downloads.', 'ملف النسخة الاحتياطية في مجلد التنزيلات.'] });
  };
  const load = async (f: File | undefined) => {
    if (!f) return;
    try {
      const got = parseProgress(JSON.parse(await f.text()));
      if (!got) throw new Error('shape');
      actions.merge(got);
      setMsg({ ok: true, t: ['The backup was merged with the progress already here. Nothing was removed.', 'دُمجت النسخة الاحتياطية مع التقدم الموجود هنا، ولم يُحذف أي شيء.'] });
    } catch {
      setMsg({ ok: false, t: ['That file is not a backup from this site, so nothing was changed.', 'هذا الملف ليس نسخة احتياطية من هذا الموقع، لذلك لم يتغير شيء.'] });
    }
    if (file.current) file.current.value = '';
  };

  return (
    <>
      <PageHead tint={track} title={done.length ? ['Your bits so far', 'بتاتك حتى الآن'] : ['Everything starts at zero', 'كل شيء يبدأ من الصفر']} lead={done.length ? undefined : ['Each lesson is a 0. Finish one and it becomes a 1. This page fills up with what you really did, and with nothing else.', 'كل درس هو صفر، وعندما تنهيه يصبح واحدًا. تمتلئ هذه الصفحة بما أنجزته فعلًا ولا شيء غير ذلك.']}>
        {next && <LinkBtn to={lessonPath(next)} arrow>{l(done.length ? [`Continue: ${next.title[0]}`, `تابع: ${next.title[1]}`] : [`Start: ${next.title[0]}`, `ابدأ: ${next.title[1]}`])}</LinkBtn>}
      </PageHead>
      <div className="wrap grid gap-4 pb-28 lg:grid-cols-6">
        <section className="panel lit rounded-3xl p-5 md:p-8 lg:col-span-4" aria-label={l(['Overall progress', 'التقدم الكلي'])}>
          <div className="flex flex-wrap items-end justify-between gap-4">
            <p><span className="text-6xl font-semibold tabular-nums md:text-7xl">{done.length}</span><span className="text-2xl text-mute"> {l([`of ${ALL_LESSONS.length} lessons`, `من ${ALL_LESSONS.length} درسًا`])}</span></p>
            <p className="text-mute">{l([`${solved} ${solved === 1 ? 'exercise or question' : 'exercises and questions'} solved`, `التمارين والأسئلة المحلولة: ${solved}`])}</p>
          </div>
          <div className="mt-6 space-y-4">
            {TRACKS.map((t) => (
              <div key={t} data-tint={t} className="grid items-center gap-x-5 gap-y-1.5 sm:grid-cols-[7rem_1fr]">
                <Link to={`/${t}`} className="text-[0.95rem] text-mute hover:text-tint">{l(TRACK_NAME[t])}</Link>
                <ul className="flex flex-wrap">{lessonsOf(t).map((x) => <li key={x.id}><Link to={lessonPath(x)} title={l(x.title)} aria-label={`${l(x.title)}: ${p.done[x.id] ? l(['finished', 'مكتمل']) : l(['not finished', 'غير مكتمل'])}`} className="block rounded-md p-0.5 hover:bg-white/10"><Bit on={!!p.done[x.id]} /></Link></li>)}</ul>
              </div>
            ))}
          </div>
        </section>

        <section className="panel rounded-3xl p-5 md:p-8 lg:col-span-2" aria-label={l(['Learning streak', 'أيام التعلم المتتالية'])}>
          <Flame size={26} aria-hidden="true" className={days.current ? 'text-orange' : 'text-dim'} />
          <p className="mt-4 text-4xl font-semibold tabular-nums">{daysCount(days.current, lang)}</p>
          <p className="mt-1 text-mute">{days.current ? l(['in a row. A day counts when you finish a lesson or answer an exercise.', 'على التوالي. يُحسب اليوم عندما تنهي درسًا أو تجيب عن تمرين.']) : l(['No streak yet. Finish a lesson or answer an exercise and today counts.', 'لا توجد سلسلة بعد. أنهِ درسًا أو أجب عن تمرين فيُحسب اليوم.'])}</p>
          <div className="mt-6 flex items-end justify-between" role="img" aria-label={l([`Active on ${week.filter((d) => p.days.includes(localDay(d))).length} of the last 14 days`, `نشط في ${week.filter((d) => p.days.includes(localDay(d))).length} من آخر 14 يومًا`])}>
            {week.map((d) => { const on = p.days.includes(localDay(d)); return <span key={+d} title={d.toLocaleDateString(lang)} className={cx('w-3 rounded-full', on ? 'h-10 bg-orange' : 'h-3 border-2 border-white/22')} />; })}
          </div>
          {days.best > 1 && <p className="mt-4 text-sm text-dim">{l([`Longest so far: ${daysCount(days.best, 'en')}`, `أطول سلسلة: ${daysCount(days.best, 'ar')}`])}</p>}
        </section>

        <Box title={l([`Current path: ${TRACK_NAME[track][0]}`, `المسار الحالي: ${TRACK_NAME[track][1]}`])} tint={track} className="lg:col-span-3">
          <ul className="space-y-3.5">
            {MODULES[track].map((m) => {
              const n = m.lessons.filter((x) => p.done[x.id]).length;
              return <li key={m.id}><div className="mb-1.5 flex justify-between gap-4 text-[0.95rem]"><span>{m.n}. {l(m.title)}</span><span className="tabular-nums text-dim">{n}/{m.lessons.length}</span></div><Meter value={n / m.lessons.length} label={l(m.title)} /></li>;
            })}
          </ul>
        </Box>
        <Box title={l(['Knowledge checks', 'نتائج الاختبارات'])} className="lg:col-span-3">
          {scores.length ? <ul className="max-h-[26rem] divide-y divide-line overflow-y-auto">{scores.map(({ x, c }) => <li key={x.id}><LessonLink x={x} end={<span className="text-sm tabular-nums text-mute">{l([`best ${c.best}/${c.total}, ${c.tries} ${c.tries === 1 ? 'try' : 'tries'}`, `الأفضل ${c.best}/${c.total}، المحاولات ${c.tries}`])}</span>} /></li>)}</ul>
            : none(['The check at the end of each lesson puts its score here.', 'تظهر هنا نتيجة الاختبار الموجود في نهاية كل درس.'])}
        </Box>
        <Box title={l(['Recently opened', 'آخر ما فتحته'])} className="lg:col-span-2">{recent.length ? <ul className="divide-y divide-line">{recent.map((x) => <li key={x.id}><LessonLink x={x} /></li>)}</ul> : none(['Lessons you open appear here.', 'تظهر هنا الدروس التي تفتحها.'])}</Box>
        <Box title={l(['Bookmarks', 'المفضلة'])} className="lg:col-span-2">{marks.length ? <ul className="divide-y divide-line">{marks.map((x) => <li key={x.id} className="flex items-center"><div className="min-w-0 flex-1"><LessonLink x={x} /></div><button type="button" className="icon-btn text-violet" aria-label={l([`Remove bookmark: ${x.title[0]}`, `أزل من المفضلة: ${x.title[1]}`])} onClick={() => actions.toggleMark(x.id)}><Bookmark size={17} fill="currentColor" /></button></li>)}</ul> : none(['Press “Bookmark” at the top of a lesson to keep it here.', 'اضغط «أضف إلى المفضلة» في أعلى أي درس ليظهر هنا.'])}</Box>
        <Box title={l(['Projects', 'المشاريع'])} className="lg:col-span-2">{projects.length ? <ul className="divide-y divide-line">{projects.map((x) => <li key={x.id}><Link to={`/projects/${x.id}`} className="flex min-h-11 items-center gap-3 py-2 hover:text-orange"><span className="flex-1">{l(x.title)}</span><span className="text-sm text-mute">{l([`${p.projects[x.id]!.length} steps`, `الخطوات: ${p.projects[x.id]!.length}`])}</span></Link></li>)}</ul> : <>{none(['Tick off the steps of a project and it appears here.', 'علّم خطوات أي مشروع كمنجزة فيظهر هنا.'])}<Link to="/projects" className="link mt-3 inline-flex items-center gap-1.5">{l(['See the projects', 'شاهد المشاريع'])}<Arrow size={15} /></Link></>}</Box>

        <Box title={l(['Your notes', 'ملاحظاتك'])} className="lg:col-span-6">
          {notes.length ? (
            <ul className="grid gap-3 md:grid-cols-2 xl:grid-cols-3">
              {notes.map(({ x, n, deleted }) => (
                <li key={x.id} data-tint={x.track} className={cx('flex flex-col rounded-2xl border p-4', deleted ? 'border-dashed border-line-2' : 'border-line bg-black/25')}>
                  {deleted ? <p role="status" className="flex-1 text-mute">{l(['This note was deleted.', 'حُذفت هذه الملاحظة.'])}</p> : <p dir="auto" className="flex-1 whitespace-pre-wrap break-words text-[0.97rem]">{n.text}</p>}
                  <div className="mt-3 flex items-center gap-2 text-sm">
                    <Link to={lessonPath(x)} className="link min-w-0 truncate">{l(x.title)}</Link>
                    {deleted
                      ? <button type="button" className="btn btn-soft btn-sm ms-auto shrink-0" onClick={() => actions.note(x.id, n.text, n.at)}><Undo2 size={15} aria-hidden="true" />{l(['Undo', 'تراجع'])}</button>
                      : <button type="button" className="icon-btn ms-auto h-8 w-8" aria-label={l([`Delete the note for ${x.title[0]}`, `احذف ملاحظة ${x.title[1]}`])} onClick={() => { setGone({ ...gone, [x.id]: n }); actions.note(x.id, ''); }}><Trash2 size={15} /></button>}
                  </div>
                </li>
              ))}
            </ul>
          )
            : <p className="flex items-center gap-3 text-mute"><NotebookPen size={19} aria-hidden="true" className="shrink-0" />{l(['Every lesson has a place for notes. What you write there is collected here.', 'في كل درس مكان للملاحظات، وما تكتبه هناك يُجمع هنا.'])}</p>}
        </Box>

        <section className="rounded-3xl border border-line-2 p-5 md:p-7 lg:col-span-6">
          <div className="flex items-start gap-4">
            <CloudOff size={23} aria-hidden="true" className="mt-1 shrink-0 text-mute" />
            <div className="min-w-0 flex-1">
              <h2 className="text-xl">{l(['Your progress lives in this browser', 'تقدمك محفوظ في هذا المتصفح'])}</h2>
              <p className="mt-2 max-w-[75ch] text-mute">{storageAvailable
                ? l(['There is no account and nothing is sent anywhere. The other side of that: your phone and your laptop do not know about each other, and clearing the browser’s data for this site erases everything here. To move to another device, download a backup and open it there.', 'لا يوجد حساب ولا يُرسَل أي شيء إلى أي مكان. والوجه الآخر لذلك: هاتفك وحاسوبك لا يعرف أحدهما شيئًا عن الآخر، ومسح بيانات هذا الموقع من المتصفح يحذف كل ما هنا. للانتقال إلى جهاز آخر، نزّل نسخة احتياطية وافتحها هناك.'])
                : l(['This browser is blocking storage (often because of a private window), so everything here will be gone when you close the page. Download a backup if you want to keep it.', 'هذا المتصفح يمنع التخزين (غالبًا بسبب نافذة خاصة)، لذلك سيختفي كل ما هنا عند إغلاق الصفحة. نزّل نسخة احتياطية إن أردت الاحتفاظ به.'])}</p>
              <div className="mt-5 flex flex-wrap gap-2.5">
                <button type="button" className="btn btn-soft" onClick={save}><Download size={17} aria-hidden="true" />{l(['Download a backup', 'نزّل نسخة احتياطية'])}</button>
                <button type="button" className="btn btn-soft" onClick={() => file.current?.click()}><Upload size={17} aria-hidden="true" />{l(['Open a backup', 'افتح نسخة احتياطية'])}</button>
                <input ref={file} type="file" accept="application/json,.json" className="hidden" tabIndex={-1} aria-hidden="true" onChange={(e) => void load(e.target.files?.[0])} />
                <button type="button" className="btn text-bad hover:bg-bad/10" onClick={() => setAsk(true)}><Trash2 size={17} aria-hidden="true" />{l(['Erase everything', 'امسح كل شيء'])}</button>
              </div>
              {msg && <p role="status" className={cx('mt-4', msg.ok ? 'text-ok' : 'text-bad')}>{l(msg.t)}</p>}
            </div>
          </div>
        </section>
      </div>
      <Dialog open={ask} onClose={() => setAsk(false)} label={l(['Erase everything?', 'هل تريد مسح كل شيء؟'])} className="w-[min(28rem,94vw)]">
        <div className="p-6">
          <h2 className="text-2xl">{l(['Erase everything?', 'هل تريد مسح كل شيء؟'])}</h2>
          <p className="mt-3 text-mute">{l(['Finished lessons, scores, bookmarks, notes, your streak and the code you wrote in the editors will be removed from this browser. This cannot be undone.', 'ستُحذف من هذا المتصفح الدروس المكتملة والنتائج والمفضلة والملاحظات وأيامك المتتالية والشيفرة التي كتبتها في المحررات، ولا يمكن التراجع عن ذلك.'])}</p>
          <div className="mt-6 flex flex-wrap justify-end gap-2.5"><button type="button" className="btn btn-soft" onClick={() => setAsk(false)}>{l(['Keep it', 'احتفظ به'])}</button><button type="button" className="btn bg-bad text-void" onClick={() => { actions.reset(); setGone({}); setAsk(false); setMsg({ ok: true, t: ['Everything was erased. Back to zero.', 'مُسح كل شيء. عدنا إلى الصفر.'] }); }}>{l(['Erase', 'امسح'])}</button></div>
        </div>
      </Dialog>
    </>
  );
}
