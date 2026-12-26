import { Clock3 } from 'lucide-react';
import { useState } from 'react';
import { Link } from 'react-router';
import { TRACK_NAME } from '../content/catalog.ts';
import type { ProgLang } from '../content/dsl.ts';
import { LEVELS, PROJECT_INDEX, type ProjectMeta } from '../content/projects/index.ts';
import { aboutHours, useL, useLang, useTitle } from '../lib/i18n.tsx';
import { useProgress } from '../lib/store.ts';
import { Arrow, LangMark, PageHead, Reveal } from '../ui/kit.tsx';

export function ProjectCard({ p }: { p: ProjectMeta }) {
  const l = useL();
  const lang = useLang();
  const steps = useProgress((s) => s.projects[p.id]?.length ?? 0);
  return (
    <Link to={`/projects/${p.id}`} data-tint={p.langs.length === 2 ? 'compare' : p.langs[0]} className="group panel relative flex h-full flex-col overflow-hidden rounded-3xl p-6 transition-[transform,border-color] duration-300 hover:-translate-y-1 hover:border-tint/50">
      <span aria-hidden="true" className="absolute -end-10 -top-14 h-40 w-40 rounded-full bg-tint/16 blur-3xl transition-opacity duration-500 group-hover:opacity-100 md:opacity-50" />
      <span className="flex items-center gap-2">{p.langs.map((k) => <LangMark key={k} lang={k} className="h-6 w-6" />)}<span className="ms-auto flex items-center gap-1.5 text-sm text-dim"><Clock3 size={14} aria-hidden="true" />{aboutHours(p.hours, lang)}</span></span>
      <span className="mt-8 block text-[1.45rem] font-semibold leading-tight">{l(p.title)}</span>
      <span className="mt-2.5 block flex-1 text-mute">{l(p.sub)}</span>
      <span className="mt-5 flex items-center gap-2 text-[0.95rem] text-tint">{steps ? l([`Continue: ${steps} ${steps === 1 ? 'step' : 'steps'} done`, `تابع: الخطوات المنجزة ${steps}`]) : l(['Open the project', 'افتح المشروع'])}<Arrow className="group-hover:translate-x-1 rtl:group-hover:-translate-x-1" /></span>
    </Link>
  );
}

export default function ProjectsPage() {
  const l = useL();
  const [lang, setLang] = useState<ProgLang | 'all'>('all');
  const list = PROJECT_INDEX.filter((p) => lang === 'all' || p.langs.includes(lang));
  useTitle(['Projects', 'المشاريع']);
  return (
    <>
      <PageHead tint="java" title={['Twelve things to build', 'اثنا عشر مشروعًا تبنيها']} lead={['Each one comes with requirements, steps, complete code you can run here, the usual mistakes, and ideas for making it your own.', 'لكل مشروع متطلبات وخطوات وشيفرة كاملة تشغّلها هنا، والأخطاء المعتادة، وأفكار لتجعله مشروعك أنت.']}>
        <div className="flex flex-wrap gap-2" role="group" aria-label={l(['Language', 'اللغة'])}>
          <button type="button" className="chip" aria-pressed={lang === 'all'} onClick={() => setLang('all')}>{l(['Both languages', 'اللغتان'])}</button>
          {(['python', 'java'] as const).map((k) => <button key={k} type="button" className="chip" aria-pressed={lang === k} onClick={() => setLang(k)}><LangMark lang={k} className="h-4 w-4" />{l(TRACK_NAME[k])}</button>)}
        </div>
      </PageHead>
      <div className="wrap space-y-20 pb-28">
        {LEVELS.map((v) => {
          const items = list.filter((p) => p.level === v.id);
          return items.length > 0 && (
            <section key={v.id} aria-labelledby={`lv-${v.id}`}>
              <Reveal><h2 id={`lv-${v.id}`} className="text-3xl md:text-4xl">{l(v.t)}</h2><p className="mt-2 text-mute">{l(v.sub)}</p></Reveal>
              <ul className="mt-7 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">{items.map((p, i) => <Reveal as="li" key={p.id} delay={i * 0.06}><ProjectCard p={p} /></Reveal>)}</ul>
            </section>
          );
        })}
      </div>
    </>
  );
}
