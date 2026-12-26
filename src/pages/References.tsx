import { ExternalLink } from 'lucide-react';
import { REFS, REF_GROUPS, type Ref } from '../content/references.ts';
import { useL, useTitle } from '../lib/i18n.tsx';
import { Rich } from '../ui/Text.tsx';
import { PageHead, Reveal } from '../ui/kit.tsx';

export default function ReferencesPage() {
  const l = useL();
  useTitle(['References', 'المراجع']);
  return (
    <>
      <PageHead title={['Where the facts come from', 'من أين جاءت الحقائق']} lead={['Lessons are written from official documentation first. Every lesson names the pages it relies on; this is the full list.', 'كُتبت الدروس اعتمادًا على الوثائق الرسمية أولًا. يذكر كل درس الصفحات التي يستند إليها، وهذه القائمة الكاملة.']}>
        <ul className="grid max-w-3xl gap-3 text-[#d3d3dc]">
          <li>{l(['Versions used: Python 3.14, which is also the one that runs inside this site, and Java 25, the newest Java with long-term support. In December 2026 the newest releases of all are Python 3.15 and Java 27.', 'الإصدارات المستخدمة: بايثون 3.14، وهو نفسه الذي يعمل داخل هذا الموقع، وجافا 25، وهو أحدث إصدار من جافا بدعم طويل الأمد. أما أحدث الإصدارات عمومًا في ديسمبر 2026 فهي بايثون 3.15 وجافا 27.'])}</li>
          <li>{l(['Comparisons with everyday life are marked as comparisons, with a note on where they stop being true.', 'التشبيهات من الحياة اليومية مُعلَّمة على أنها تشبيهات، مع توضيح أين تتوقف عن الصحة.'])}</li>
          <li>{l(['Program outputs were produced by running the programs with Python and the JDK, not written by hand.', 'مخرجات البرامج نتجت عن تشغيلها فعلًا ببايثون وJDK، ولم تُكتب باليد.'])}</li>
        </ul>
      </PageHead>
      <div className="wrap space-y-16 pb-28">
        {(Object.keys(REF_GROUPS) as Ref['group'][]).map((g) => (
          <section key={g} aria-labelledby={`g-${g}`}>
            <h2 id={`g-${g}`} className="text-2xl md:text-3xl">{l(REF_GROUPS[g])}</h2>
            <ul className="mt-5 divide-y divide-line border-y border-line">
              {(Object.values(REFS) as Ref[]).filter((r) => r.group === g).map((r) => (
                <Reveal as="li" key={r.url} y={12}>
                  <a href={r.url} target="_blank" rel="noreferrer" className="group grid gap-x-8 gap-y-1 py-4 md:grid-cols-[1fr_1.2fr]">
                    <span className="flex items-baseline gap-2 font-medium group-hover:text-violet"><bdi>{r.title}</bdi><ExternalLink size={14} aria-hidden="true" className="shrink-0 text-dim" /></span>
                    <span className="text-mute"><Rich t={r.about} /></span>
                  </a>
                </Reveal>
              ))}
            </ul>
          </section>
        ))}
      </div>
    </>
  );
}
