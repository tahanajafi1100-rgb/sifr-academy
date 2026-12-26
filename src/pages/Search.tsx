import { Search as Icon } from 'lucide-react';
import { useDeferredValue, useMemo } from 'react';
import { Link, useSearchParams } from 'react-router';
import { TRACK_NAME, lessonById, lessonPath } from '../content/catalog.ts';
import type { GlossaryEntry } from '../content/glossary.ts';
import { GLOSSARY } from '../content/glossary.ts';
import { CodeLines } from '../learn/Code.tsx';
import { useL, useLang, useTitle } from '../lib/i18n.tsx';
import { AREAS, type Area, KIND, search } from '../lib/search.ts';
import { Rich } from '../ui/Text.tsx';
import { Arrow, LangMark, PageHead, cx } from '../ui/kit.tsx';

function TermCard({ g }: { g: GlossaryEntry }) {
  const l = useL();
  const lang = useLang();
  const both = !!g.py && !!g.java;
  return (
    <article className="panel overflow-hidden rounded-2xl">
      <div className="p-5 md:p-6">
        <h2 className="flex flex-wrap items-baseline gap-x-3 text-2xl">{l(g.name)}{lang === 'ar' && !g.name[1].includes(g.name[0]) && <bdi className="font-mono text-sm font-normal text-dim">{g.name[0]}</bdi>}</h2>
        <p className="mt-2 max-w-[62ch] text-[#d3d3dc]"><Rich t={g.def} /></p>
      </div>
      {(g.py || g.java) && (
        <div className={cx('grid border-t border-line', both && 'md:grid-cols-2')}>
          {(['java', 'python'] as const).map((k) => {
            const code = k === 'java' ? g.java : g.py;
            return code && (
              <div key={k} data-tint={k} className="min-w-0 border-line max-md:last:border-t md:last:border-s">
                <p className="flex items-center gap-2 px-4 pt-3 text-xs text-dim"><LangMark lang={k} className="h-4 w-4" />{l(TRACK_NAME[k])}</p>
                <CodeLines code={code} lang={k} />
              </div>
            );
          })}
        </div>
      )}
      <ul className="flex flex-wrap gap-2 border-t border-line p-4 md:px-6">
        {g.lessons.map((id) => {
          const x = lessonById(id);
          return x && <li key={id}><Link data-tint={x.track} to={lessonPath(x)} className="chip hover:border-tint/60"><span className="h-2 w-2 rounded-full bg-tint" />{l(TRACK_NAME[x.track])}: {l(x.title)}</Link></li>;
        })}
      </ul>
    </article>
  );
}

export default function SearchPage() {
  const l = useL();
  const lang = useLang();
  const [params, setParams] = useSearchParams();
  const q = params.get('q') ?? '';
  const area = (AREAS.find((a) => a.v === params.get('in'))?.v ?? 'all') as Area | 'all';
  const dq = useDeferredValue(q);
  const hits = useMemo(() => search(dq, area), [dq, area]);
  const terms = hits.filter((h) => h.term).slice(0, 6);
  const rest = hits.filter((h) => !h.term);
  const all = useMemo(() => GLOSSARY.filter((g) => area === 'all' || (area === 'python' ? g.lessons.some((x) => x.startsWith('py-')) : area === 'java' ? g.lessons.some((x) => x.startsWith('ja-')) : area === 'fundamentals' ? g.lessons.some((x) => x.startsWith('f-')) : false)).sort((a, b) => l(a.name).localeCompare(l(b.name), lang)), [area, lang, l]);
  const set = (patch: Record<string, string>) => {
    const next = new URLSearchParams(params);
    for (const [k, v] of Object.entries(patch)) if (v) next.set(k, v); else next.delete(k);
    setParams(next, { replace: true, preventScrollReset: true });
  };
  useTitle(['Search and knowledge center', 'البحث ومركز المعرفة']);
  return (
    <>
      <PageHead title={['Look something up', 'ابحث عن أي شيء']} lead={['Every term, lesson, comparison and project, in English or Arabic.', 'كل المصطلحات والدروس والمقارنات والمشاريع، بالعربية أو الإنجليزية.']}>
        <div role="search" className="relative max-w-2xl">
          <Icon size={20} aria-hidden="true" className="pointer-events-none absolute start-4 top-1/2 -translate-y-1/2 text-mute" />
          <input type="search" dir="auto" value={q} onChange={(e) => set({ q: e.target.value })} aria-label={l(['Search', 'بحث'])} placeholder={l(['Variable, loop, class, JVM…', 'متغير، حلقة، صنف، JVM…'])} className="field h-15 ps-12 text-lg" />
        </div>
        <div className="mt-4 flex flex-wrap gap-2" role="group" aria-label={l(['Where to search', 'نطاق البحث'])}>{AREAS.map((a) => <button key={a.v} type="button" className="chip" aria-pressed={area === a.v} onClick={() => set({ in: a.v === 'all' ? '' : a.v })}>{l(a.t)}</button>)}</div>
      </PageHead>
      <div className="wrap pb-28">
        {dq.trim() ? (
          <>
            <p role="status" className="mb-6 text-mute">{hits.length ? l([`${hits.length} ${hits.length === 1 ? 'result' : 'results'} for “${dq}”`, `عدد النتائج عن «${dq}»: ${hits.length}`]) : l([`Nothing found for “${dq}”. Try a shorter word, the English term, or remove the filter.`, `لا نتائج عن «${dq}». جرّب كلمة أقصر، أو المصطلح الإنجليزي، أو أزل التصفية.`])}</p>
            {terms.length > 0 && <div className="grid gap-5">{terms.map((h) => <TermCard key={h.term!.id} g={h.term!} />)}</div>}
            {rest.length > 0 && (
              <ul className="mt-8 divide-y divide-line border-y border-line">
                {rest.map((h) => (
                  <li key={`${h.kind}${h.to}`} data-tint={h.areas[0]}>
                    <Link to={h.to} className="group flex items-center gap-5 py-4 transition-colors">
                      <span className="w-20 shrink-0 text-sm text-tint">{l(KIND[h.kind])}</span>
                      <span className="min-w-0 flex-1"><span className="block text-lg font-medium group-hover:text-tint"><Rich t={h.title} /></span><span className="block text-mute"><Rich t={h.sub} /></span></span>
                      <Arrow className="text-dim group-hover:text-tint" />
                    </Link>
                  </li>
                ))}
              </ul>
            )}
          </>
        ) : (
          <>
            <h2 className="text-2xl">{l(['All terms', 'كل المصطلحات'])}</h2>
            {all.length ? <div className="mt-5 flex flex-wrap gap-2">{all.map((g) => <button key={g.id} type="button" className="chip" onClick={() => { set({ q: g.name[lang === 'ar' ? 1 : 0].replace(/ ?\(.*\)/, '') }); window.scrollTo({ top: 0 }); }}>{l(g.name)}</button>)}</div>
              : <p className="mt-4 text-mute">{l(['Type a word to search here.', 'اكتب كلمة للبحث هنا.'])}</p>}
          </>
        )}
      </div>
    </>
  );
}
