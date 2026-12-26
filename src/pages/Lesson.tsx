import { Bookmark, BookmarkCheck, Check, Clock3, ExternalLink, List, NotebookPen, X } from 'lucide-react';
import { motion } from 'motion/react';
import { useEffect, useId, useMemo, useRef, useState } from 'react';
import { Link, useLocation, useNavigate, useParams, useSearchParams } from 'react-router';
import { NotFound } from '../app/ErrorPage.tsx';
import { type LessonMeta, MODULES, TRACK_NAME, lessonById, lessonPath, moduleById, neighbours } from '../content/catalog.ts';
import type { Block, ConceptBody, LessonBody, Loc } from '../content/dsl.ts';
import { refById } from '../content/references.ts';
import { Blocks, Note } from '../learn/Blocks.tsx';
import { Exercise, KnowledgeCheck } from '../learn/Exercise.tsx';
import { Waiting } from '../learn/LiveTrace.tsx';
import { isConcept, loadBody } from '../lib/bodies.ts';
import { goTo } from '../lib/focus.ts';
import { minutesCount, useL, useLang, useTitle } from '../lib/i18n.tsx';
import { cameBack, holdAt } from '../lib/place.ts';
import { slug } from '../lib/slug.ts';
import { actions, storageAvailable, useProgress } from '../lib/store.ts';
import { Dialog } from '../ui/Dialog.tsx';
import { Rich } from '../ui/Text.tsx';
import { Arrow, Bit, Fog, Words, cx } from '../ui/kit.tsx';
import { Visual } from '../visuals/index.tsx';

const S: Record<string, Loc> = {
  like: ['Like something you know', 'مثل شيء تعرفه'],
  really: ['What really happens', 'ما الذي يحدث فعلًا'],
  see: ['See it work', 'شاهده وهو يعمل'],
  example: ['A practical example', 'مثال عملي'],
  try: ['Try it', 'جرّب بنفسك'],
};
const CHECK: Loc = ['Check yourself', 'اختبر نفسك'];

function Outline({ lesson, onPick }: { lesson: LessonMeta; onPick?: () => void }) {
  const l = useL();
  const done = useProgress((p) => p.done);
  return (
    <nav aria-label={l(['Lessons in this path', 'دروس هذا المسار'])} className="text-[0.92rem]">
      {MODULES[lesson.track].map((m) => (
        <details key={m.id} open={m.id === lesson.mod} className="group border-b border-line last:border-0">
          <summary className="flex min-h-11 list-none items-center gap-2 py-2 text-mute transition-colors hover:text-fg [&::-webkit-details-marker]:hidden">
            <span className="w-5 tabular-nums text-dim">{m.n}</span>
            <span className={cx('flex-1', m.id === lesson.mod && 'font-medium text-fg')}>{l(m.title)}</span>
            <span className="text-xs tabular-nums text-dim">{m.lessons.filter((x) => done[x.id]).length}/{m.lessons.length}</span>
          </summary>
          <ul className="pb-3">
            {m.lessons.map((x) => (
              <li key={x.id}>
                <Link to={lessonPath(x)} onClick={onPick} aria-current={x.id === lesson.id ? 'page' : undefined} className={cx('flex items-center gap-2 rounded-lg px-1 py-1.5 transition-colors', x.id === lesson.id ? 'bg-tint/15 text-fg' : 'text-mute hover:text-fg')}>
                  <Bit on={!!done[x.id]} />
                  <span className="flex-1 leading-snug">{l(x.title)}</span>
                </Link>
              </li>
            ))}
          </ul>
        </details>
      ))}
    </nav>
  );
}

function Notes({ id }: { id: string }) {
  const l = useL();
  const field = useId();
  const saved = useProgress((p) => p.notes[id]?.text ?? '');
  const [text, setText] = useState(saved);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  const latest = useRef(text);
  // The page holds this field twice, beside the text and below it on narrow screens. Both show the same note.
  useEffect(() => {
    if (timer.current) return;
    setText(saved);
    latest.current = saved;
  }, [id, saved]);
  // A note is saved half a second after the last key, or at once when the learner leaves or switches to another app.
  useEffect(() => {
    const now = () => {
      if (!timer.current) return;
      clearTimeout(timer.current);
      timer.current = undefined;
      actions.note(id, latest.current);
    };
    document.addEventListener('visibilitychange', now);
    return () => {
      document.removeEventListener('visibilitychange', now);
      now();
    };
  }, [id]);
  return (
    <div>
      <label className="flex items-center gap-2 text-[0.95rem] font-semibold" htmlFor={field}>
        <NotebookPen size={16} aria-hidden="true" className="text-tint" />
        {l(['Your notes', 'ملاحظاتك'])}
      </label>
      <textarea
        id={field}
        dir="auto"
        rows={5}
        value={text}
        placeholder={l(['Write it in your own words. That is how it sticks.', 'اكتبها بكلماتك أنت، فهكذا تثبت في الذاكرة.'])}
        onChange={(e) => {
          setText(e.target.value);
          latest.current = e.target.value;
          clearTimeout(timer.current);
          timer.current = setTimeout(() => {
            timer.current = undefined;
            actions.note(id, latest.current);
          }, 500);
        }}
        className="field mt-2.5 resize-y text-[0.95rem]"
      />
      <p className="mt-1.5 text-xs text-dim">{storageAvailable ? l(['Saved in this browser only.', 'تُحفظ في هذا المتصفح فقط.']) : l(['This browser blocks storage, so notes are lost when you close the page.', 'هذا المتصفح يمنع التخزين، لذلك تضيع الملاحظات عند إغلاق الصفحة.'])}</p>
    </div>
  );
}

function Sources({ ids }: { ids: string[] }) {
  const l = useL();
  return (
    <section className="mt-12" aria-labelledby="sources">
      <h2 id="sources" className="text-lg">{l(['Sources for this lesson', 'مصادر هذا الدرس'])}</h2>
      <ul className="mt-3 grid gap-2 text-[0.97rem]">
        {ids.map((id) => {
          const r = refById(id);
          return r && (
            <li key={id}>
              <a href={r.url} target="_blank" rel="noreferrer" className="link"><bdi>{r.title}</bdi><ExternalLink size={13} aria-hidden="true" className="ms-1.5 inline" /></a>
              <span className="text-dim">. <Rich t={r.about} /></span>
            </li>
          );
        })}
      </ul>
    </section>
  );
}

function Concept({ b, id }: { b: ConceptBody; id: string }) {
  const l = useL();
  const H = ({ t }: { t: Loc }) => <h2 id={slug(t[0])} className="mb-4 mt-14 scroll-mt-3 text-[1.75rem] md:text-[2.05rem]"><Rich t={t} /></h2>;
  return (
    <>
      <p className="text-[1.45rem] leading-relaxed text-fg md:text-[1.7rem] md:leading-relaxed"><Rich t={b.def} /></p>
      <H t={S.like!} />
      <Note tone="analogy" t={b.analogy} />
      <p className="text-mute"><strong>{l(['Where the comparison ends:', 'أين ينتهي التشبيه:'])}</strong> <Rich t={b.limit} /></p>
      <H t={S.really!} />
      {b.tech.map((t, i) => <p key={i} className="my-4"><Rich t={t} /></p>)}
      <H t={S.see!} />
      <Visual id={b.visual} className="xl:-mx-6" />
      <p className="mt-4 text-mute"><strong>{l(['What to look for:', 'ماذا تلاحظ:'])}</strong> <Rich t={b.look} /></p>
      <H t={S.example!} />
      <Blocks blocks={b.example} id={id} />
      <H t={S.try!} />
      <Exercise ex={b.exercise} id={`${id}:main`} />
    </>
  );
}

function sections(b: LessonBody | ConceptBody): Loc[] {
  if (isConcept(b)) return [S.like!, S.really!, S.see!, S.example!, S.try!];
  return b.blocks.filter((x): x is Extract<Block, { k: 'h' }> => x.k === 'h').map((x) => x.t);
}

/** "On this page", with the section currently being read marked. */
function Toc({ items }: { items: Loc[] }) {
  const l = useL();
  const [on, setOn] = useState('');
  useEffect(() => {
    const els = items.map((t) => document.getElementById(slug(t[0]))).filter((e): e is HTMLElement => !!e);
    const look = () => setOn(els.filter((e) => e.getBoundingClientRect().top < 180).at(-1)?.id ?? '');
    look();
    window.addEventListener('scroll', look, { passive: true });
    return () => window.removeEventListener('scroll', look);
  }, [items]);
  return (
    <nav aria-label={l(['On this page', 'في هذه الصفحة'])}>
      <p className="text-[0.95rem] font-semibold">{l(['On this page', 'في هذه الصفحة'])}</p>
      <ul className="mt-2.5 border-s border-line text-[0.92rem]">
        {items.map((t) => {
          const id = slug(t[0]);
          return (
            <li key={id}>
              <button type="button" onClick={() => goTo(id)} className={cx('-ms-px block w-full border-s-2 py-1.5 ps-3.5 text-start leading-snug transition-colors', on === id ? 'border-tint text-fg' : 'border-transparent text-mute hover:text-fg')}><Rich t={t} /></button>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}

function View({ lesson }: { lesson: LessonMeta }) {
  const l = useL();
  const lang = useLang();
  const go = useNavigate();
  const [q] = useSearchParams();
  const [body, setBody] = useState<LessonBody | ConceptBody | null | undefined>(undefined);
  const [menu, setMenu] = useState(false);
  const marked = useProgress((p) => !!p.marks[lesson.id]);
  const done = useProgress((p) => !!p.done[lesson.id]);
  const mod = moduleById(lesson.mod)!;
  const { prev, next } = neighbours(lesson.id);
  useTitle(lesson.title);

  useEffect(() => {
    let live = true;
    setBody(undefined);
    loadBody(lesson).then((b) => live && setBody(b ?? null), () => live && setBody(null));
    actions.visit(lesson.id);
    return () => {
      live = false;
    };
  }, [lesson]);
  // An address may name a section. The key makes the same address work a second time.
  const s = q.get('s');
  const { key } = useLocation();
  useEffect(() => {
    if (!body || !s || cameBack()) return;
    return holdAt(s);
  }, [body, s, key]);
  const toc = useMemo(() => (body ? [...sections(body), CHECK] : []), [body]);

  const after = next ? lessonPath(next) : lesson.track === 'fundamentals' ? '/python' : '/projects';
  return (
    <div data-tint={lesson.track} className="relative isolate">
      <div className="absolute inset-x-0 top-0 -z-10 h-[34rem]"><Fog /></div>
      <div className="mx-auto grid w-[min(100%-2.25rem,88rem)] gap-10 pt-28 md:pt-32 lg:grid-cols-[minmax(0,1fr)_15rem] xl:grid-cols-[15.5rem_minmax(0,1fr)_15rem] xl:gap-12">
        <aside className="no-bar sticky top-24 hidden max-h-[calc(100dvh-7rem)] self-start overflow-y-auto pb-8 xl:block">
          <Link to={`/${lesson.track}`} className="mb-3 inline-block text-lg font-semibold hover:text-tint">{l(TRACK_NAME[lesson.track])}</Link>
          <Outline lesson={lesson} />
        </aside>

        <article className="mx-auto w-full min-w-0 max-w-[50rem]">
          <header>
            <div className="flex flex-wrap items-center gap-x-4 gap-y-2 text-[0.95rem] text-mute">
              <button type="button" className="btn btn-soft btn-sm xl:hidden" onClick={() => setMenu(true)}><List size={16} aria-hidden="true" />{l(['Lessons', 'الدروس'])}</button>
              <span>{l(['Module', 'الوحدة'])} {mod.n}: {l(mod.title)}</span>
              {mod.level === 'optional' && <span className="rounded-full border border-line-2 px-2.5 py-0.5 text-[0.82rem]">{l(['optional', 'اختيارية'])}</span>}
              <span className="flex items-center gap-1.5"><Clock3 size={15} aria-hidden="true" />{minutesCount(lesson.min, lang)}</span>
              <button type="button" aria-pressed={marked} onClick={() => actions.toggleMark(lesson.id)} className={cx('ms-auto flex min-h-10 items-center gap-1.5 transition-colors', marked ? 'text-tint' : 'hover:text-fg')}>
                {marked ? <BookmarkCheck size={18} aria-hidden="true" /> : <Bookmark size={18} aria-hidden="true" />}
                {marked ? l(['Bookmarked', 'في المفضلة']) : l(['Bookmark', 'أضف إلى المفضلة'])}
              </button>
            </div>
            <h1 className="mt-5 text-[clamp(2.2rem,5.4vw,3.9rem)]"><Words text={l(lesson.title)} /></h1>
          </header>

          {body === undefined && <Waiting className="mt-10" />}
          {body === null && <p role="alert" className="mt-10 text-bad">{l(['This lesson could not be loaded. Check your connection and reload the page.', 'تعذّر تحميل هذا الدرس. تحقق من اتصالك ثم أعد تحميل الصفحة.'])}</p>}
          {body && (
            <motion.div key={lesson.id} initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5 }} className="read mt-7">
              {isConcept(body) ? <Concept b={body} id={lesson.id} /> : (
                <>
                  <p className="border-s-2 border-tint ps-4 text-[1.2rem] leading-relaxed text-fg md:text-[1.32rem]"><Rich t={body.goal} /></p>
                  <Blocks blocks={body.blocks} id={lesson.id} />
                </>
              )}
              <div id={slug(CHECK[0])}><KnowledgeCheck key={lesson.id} items={body.check} id={lesson.id} /></div>
              <Sources ids={body.src} />

              <div className="mt-12 lg:hidden"><Notes key={lesson.id} id={lesson.id} /></div>

              <footer className="panel lit mt-12 rounded-3xl p-6 md:p-8">
                <div className="flex flex-wrap items-center gap-5">
                  <Bit on={done} className="scale-[1.9]" />
                  <p className="min-w-52 flex-1 text-lg text-fg">{done ? l(['Finished. Your 0 is now a 1.', 'اكتمل الدرس. أصبح الصفر واحدًا.']) : l(['Done with this lesson? Turn its 0 into a 1.', 'أنهيت هذا الدرس؟ حوّل الصفر إلى واحد.'])}</p>
                  {done
                    ? <button type="button" className="btn text-mute hover:text-fg" onClick={() => actions.uncomplete(lesson.id)}>{l(['Mark as not finished', 'اجعله غير مكتمل'])}</button>
                    : <button type="button" className="btn btn-tint" onClick={() => actions.complete(lesson.id)}><Check size={17} aria-hidden="true" />{l(['Finish', 'أنهِ الدرس'])}</button>}
                </div>
                <div className="mt-6 grid gap-3 border-t border-line pt-6 sm:grid-cols-2">
                  {prev ? (
                    <Link to={lessonPath(prev)} className="group rounded-2xl border border-line p-4 transition-colors hover:border-line-2">
                      <span className="flex items-center gap-2 text-sm text-dim"><span className="rotate-180"><Arrow size={15} /></span>{l(['Previous', 'السابق'])}</span>
                      <span className="mt-1 block font-medium text-fg">{l(prev.title)}</span>
                    </Link>
                  ) : <span className="max-sm:hidden" />}
                  <button type="button" onClick={() => { actions.complete(lesson.id); void go(after); }} className="group rounded-2xl border border-tint/45 bg-tint/10 p-4 text-start transition-colors hover:bg-tint/18">
                    <span className="flex items-center gap-2 text-sm text-tint">{done ? l(['Next', 'التالي']) : l(['Finish and go on', 'أنهِ الدرس وتابع'])}<Arrow size={15} className="group-hover:translate-x-1 rtl:group-hover:-translate-x-1" /></span>
                    <span className="mt-1 block font-medium text-fg">{next ? l(next.title) : lesson.track === 'fundamentals' ? l(['Choose a language: Python', 'اختر لغة: بايثون']) : l(['Build something: the projects', 'ابنِ شيئًا: المشاريع'])}</span>
                  </button>
                </div>
              </footer>
            </motion.div>
          )}
        </article>

        <aside className="sticky top-24 hidden max-h-[calc(100dvh-7rem)] self-start overflow-y-auto pb-8 lg:block">
          {body && <Toc items={toc} />}
          <div className="mt-8"><Notes key={lesson.id} id={lesson.id} /></div>
        </aside>
      </div>

      <Dialog open={menu} onClose={() => setMenu(false)} label={l(['Lessons', 'الدروس'])} className="w-[min(30rem,94vw)]">
        <div data-tint={lesson.track} className="p-5">
          <div className="mb-3 flex items-center justify-between">
            <p className="text-lg font-semibold">{l(TRACK_NAME[lesson.track])}</p>
            <button type="button" className="icon-btn" aria-label={l(['Close', 'إغلاق'])} onClick={() => setMenu(false)}><X size={20} aria-hidden="true" /></button>
          </div>
          <Outline lesson={lesson} onPick={() => setMenu(false)} />
        </div>
      </Dialog>
    </div>
  );
}

export default function LessonPage() {
  const { track, id } = useParams();
  const lesson = lessonById(id ?? '');
  return lesson && lesson.track === track ? <View key={lesson.id} lesson={lesson} /> : <NotFound />;
}
