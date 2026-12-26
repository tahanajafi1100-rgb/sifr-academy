import { Link } from 'react-router';
import type { Loc } from '../content/dsl.ts';
import { useL } from '../lib/i18n.tsx';
import { Logo } from '../ui/kit.tsx';
import { openSearch } from './bus.ts';

const COLS: { t: Loc; links: [string, Loc][] }[] = [
  { t: ['Learn', 'تعلّم'], links: [['/fundamentals', ['Fundamentals', 'الأساسيات']], ['/python', ['Python path', 'مسار بايثون']], ['/java', ['Java path', 'مسار جافا']], ['/compare', ['Java vs Python', 'جافا أم بايثون']]] },
  { t: ['Practise', 'تدرّب'], links: [['/playground', ['Playground', 'المختبر']], ['/projects', ['Twelve projects', 'اثنا عشر مشروعًا']]] },
  { t: ['You', 'أنت'], links: [['/dashboard', ['My progress', 'تقدمي']], ['/search', ['Search and glossary', 'البحث والمصطلحات']], ['/references', ['References', 'المراجع']]] },
];

export function Footer() {
  const l = useL();
  return (
    <footer className="no-print relative mt-24 border-t border-line bg-ink">
      <div className="wrap grid gap-12 py-14 md:grid-cols-[1.5fr_1fr_1fr_1fr]">
        <div>
          <Logo className="h-12 w-auto" />
          <p className="mt-5 max-w-xs text-mute">{l(['Programming from zero, in English and Arabic.', 'البرمجة من الصفر، بالعربية والإنجليزية.'])}</p>
          <button type="button" onClick={openSearch} className="btn btn-soft btn-sm mt-5">{l(['Search the academy', 'ابحث في الأكاديمية'])}</button>
        </div>
        {COLS.map((c) => (
          <nav key={c.t[0]} aria-label={l(c.t)}>
            <h2 className="text-base text-fg">{l(c.t)}</h2>
            <ul className="mt-3 space-y-1">
              {c.links.map(([to, t]) => (
                <li key={to}>
                  <Link to={to} className="inline-block py-1 text-mute transition-colors hover:text-fg">{l(t)}</Link>
                </li>
              ))}
            </ul>
          </nav>
        ))}
      </div>
      <div className="wrap border-t border-line py-6 text-sm text-dim">
        <p className="max-w-3xl">
          {l([
            'An independent learning project. Java is a trademark of Oracle and Python is a trademark of the Python Software Foundation; neither is affiliated with this site. Your progress stays in this browser. There are no accounts and no trackers.',
            'مشروع تعليمي مستقل. جافا علامة تجارية لشركة أوراكل، وبايثون علامة تجارية لمؤسسة برمجيات بايثون، ولا علاقة لأي منهما بهذا الموقع. يبقى تقدمك في هذا المتصفح، ولا توجد حسابات ولا أدوات تتبع.',
          ])}
        </p>
      </div>
    </footer>
  );
}
