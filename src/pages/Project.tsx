import { Check, CircleCheck, CircleX, ExternalLink, Keyboard, Sparkles } from 'lucide-react';
import { useEffect, useState } from 'react';
import { Link, useParams, useSearchParams } from 'react-router';
import { NotFound } from '../app/ErrorPage.tsx';
import { TRACK_NAME, lessonById, lessonPath } from '../content/catalog.ts';
import type { ProgLang } from '../content/dsl.ts';
import { LEVELS, type ProjectBody, type ProjectMeta, projectById } from '../content/projects/index.ts';
import { refById } from '../content/references.ts';
import { Blocks } from '../learn/Blocks.tsx';
import { CodeBlock, playgroundLink } from '../learn/Code.tsx';
import { Waiting } from '../learn/LiveTrace.tsx';
import { loadProject } from '../lib/bodies.ts';
import { useL, useTitle } from '../lib/i18n.tsx';
import { actions, useProgress } from '../lib/store.ts';
import { Rich } from '../ui/Text.tsx';
import { Arrow, LangMark, Meter, PageHead, Reveal, cx } from '../ui/kit.tsx';

function View({ p }: { p: ProjectMeta }) {
  const l = useL();
  const [q, setQ] = useSearchParams();
  const lang: ProgLang = p.langs.find((k) => k === q.get('lang')) ?? p.langs[0]!;
  const [b, setB] = useState<ProjectBody | null | undefined>(undefined);
  const done = useProgress((s) => s.projects[p.id]);
  useTitle(p.title);
  useEffect(() => {
    let live = true;
    loadProject(p.id).then((x) => live && setB(x ?? null), () => live && setB(null));
    return () => {
      live = false;
    };
  }, [p.id]);
  const code = b?.code[lang];
  const steps = b?.steps.map((s, i) => ({ ...s, i })).filter((s) => !s.only || s.only === lang) ?? [];
  const n = steps.filter((s) => done?.includes(s.i)).length;
  const H = ({ children }: { children: string }) => <h2 className="mb-5 mt-20 text-3xl md:text-4xl">{children}</h2>;
  return (
    <div data-tint={lang}>
      <PageHead tint={lang} title={p.title} lead={p.sub}>
        <div className="flex flex-wrap items-center gap-3">
          <span className="rounded-full border border-line-2 px-3.5 py-1 text-[0.95rem] text-mute">{l(LEVELS.find((x) => x.id === p.level)!.t)}</span>
          {p.langs.map((k) => <button key={k} type="button" className="chip" aria-pressed={lang === k} onClick={() => setQ({ lang: k }, { replace: true, preventScrollReset: true })}><LangMark lang={k} className="h-4 w-4" />{l(TRACK_NAME[k])}</button>)}
        </div>
      </PageHead>
      <div className="mx-auto w-[min(100%-2.25rem,54rem)] pb-28">
        {b === undefined && <Waiting />}
        {b === null && <p role="alert" className="text-bad">{l(['This project could not be loaded. Check your connection and reload the page.', 'تعذّر تحميل هذا المشروع. تحقق من اتصالك ثم أعد تحميل الصفحة.'])}</p>}
        {b && (
          <div className="read">
            <p className="text-[1.25rem] text-fg"><Rich t={b.what} /></p>
            {!!b.before[lang]?.length && (
              <p className="mt-5 flex flex-wrap items-center gap-2 text-[0.98rem] text-mute">{l(['Read first:', 'اقرأ أولًا:'])}
                {b.before[lang].map((id) => { const x = lessonById(id); return x && <Link key={id} to={lessonPath(x)} className="chip hover:border-tint/60">{l(x.title)}</Link>; })}
              </p>
            )}
            <H>{l(['Requirements', 'المتطلبات'])}</H>
            <ul className="grid gap-3">{b.needs.map((t, i) => <li key={i} className="flex gap-3"><CircleCheck size={20} aria-hidden="true" className="mt-1.5 shrink-0 text-tint" /><span><Rich t={t} /></span></li>)}</ul>

            <H>{l(['Step by step', 'خطوة بخطوة'])}</H>
            <div className="mb-8"><p className="mb-2 text-sm text-mute">{l([`${n} of ${steps.length} steps done`, `أُنجز ${n} من ${steps.length} خطوات`])}</p><Meter value={steps.length ? n / steps.length : 0} label={l(['Project progress', 'التقدم في المشروع'])} /></div>
            <ol className="space-y-5">
              {steps.map((s, k) => {
                const on = !!done?.includes(s.i);
                return (
                  <li key={s.i} className={cx('rounded-3xl border p-5 transition-colors md:p-7', on ? 'border-tint/45 bg-tint/6' : 'border-line bg-white/[0.02]')}>
                    <div className="flex items-start gap-4">
                      <span aria-hidden="true" className="mt-0.5 text-3xl font-semibold tabular-nums text-tint/80">{k + 1}</span>
                      <h3 className="flex-1 pt-1 text-[1.35rem]"><Rich t={s.t} /></h3>
                      <button type="button" role="checkbox" aria-checked={on} aria-label={l([`Step ${k + 1} done`, `أنجزت الخطوة ${k + 1}`])} onClick={() => actions.projectStep(p.id, s.i, !on)} className={cx('grid h-9 w-9 shrink-0 place-items-center rounded-xl border transition-colors', on ? 'border-tint bg-tint text-void' : 'border-line-2 text-transparent hover:text-mute')}><Check size={19} strokeWidth={3} /></button>
                    </div>
                    <div className="mt-2"><Blocks blocks={s.blocks} id={`p-${p.id}-${s.i}`} /></div>
                  </li>
                );
              })}
            </ol>

            {code && (
              <>
                <H>{l(['The complete program', 'البرنامج كاملًا'])}</H>
                <p>{l(['Lines with a dot have an explanation. Press the line, or go through them one by one below the code.', 'الأسطر التي بجانبها نقطة لها شرح. اضغط على السطر، أو تنقّل بين الشروح أسفل الشيفرة.'])}{code.stdin && l([' “Run” replays the sample input.', ' ويعيد زر «شغّل» إدخال المثال نفسه.'])}</p>
                <CodeBlock key={lang} b={{ k: 'code', lang, code: code.code, out: code.out, notes: code.notes, file: lang === 'python' ? 'main.py' : 'Main.java', ...(code.stdin ? { stdin: code.stdin } : {}), ...(code.files ? { files: code.files } : {}), ...(code.norun ? { norun: code.norun } : {}) }} />
                {code.stdin && !code.files && <Link to={playgroundLink(lang, code.code)} className="btn btn-soft"><Keyboard size={18} aria-hidden="true" />{l(['Try it with your own input', 'جرّبه بإدخالك أنت'])}</Link>}
              </>
            )}

            <H>{l(['Common mistakes', 'أخطاء شائعة'])}</H>
            <ul className="grid gap-4">{b.mistakes.map(([w, r], i) => (
              <Reveal as="li" key={i} className="rounded-2xl border border-line bg-white/[0.02] p-5">
                <p className="flex gap-3 text-fg"><CircleX size={20} aria-hidden="true" className="mt-1.5 shrink-0 text-bad" /><span><Rich t={w} /></span></p>
                <p className="mt-2 flex gap-3"><CircleCheck size={20} aria-hidden="true" className="mt-1.5 shrink-0 text-ok" /><span><Rich t={r} /></span></p>
              </Reveal>
            ))}</ul>

            <H>{l(['Make it yours', 'اجعله مشروعك'])}</H>
            <ul className="grid gap-3">{b.more.map((t, i) => <li key={i} className="flex gap-3"><Sparkles size={19} aria-hidden="true" className="mt-1.5 shrink-0 text-tint" /><span><Rich t={t} /></span></li>)}</ul>

            <h2 className="mt-16 text-lg">{l(['Sources', 'المصادر'])}</h2>
            <ul className="mt-3 grid gap-2 text-[0.97rem]">{b.src.map((id) => { const r = refById(id); return r && <li key={id}><a className="link" href={r.url} target="_blank" rel="noreferrer"><bdi>{r.title}</bdi><ExternalLink size={13} aria-hidden="true" className="ms-1.5 inline" /></a></li>; })}</ul>
            <Link to="/projects" className="btn btn-soft mt-14"><span className="rotate-180"><Arrow /></span>{l(['All projects', 'كل المشاريع'])}</Link>
          </div>
        )}
      </div>
    </div>
  );
}

export default function ProjectPage() {
  const p = projectById(useParams().id ?? '');
  return p ? <View key={p.id} p={p} /> : <NotFound />;
}
