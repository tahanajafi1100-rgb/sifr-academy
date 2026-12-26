import { LayoutDashboard, Menu, Search, X } from 'lucide-react';
import { motion, useMotionValueEvent, useScroll } from 'motion/react';
import { useState } from 'react';
import { Link, NavLink, useLocation } from 'react-router';
import { ALL_LESSONS } from '../content/catalog.ts';
import type { Loc } from '../content/dsl.ts';
import { SITE, setLang, useL, useLang } from '../lib/i18n.tsx';
import { useProgress } from '../lib/store.ts';
import { Dialog } from '../ui/Dialog.tsx';
import { Logo, cx } from '../ui/kit.tsx';
import { openSearch } from './bus.ts';

const LINKS: { to: string; t: Loc; tint?: string }[] = [
  { to: '/fundamentals', t: ['Fundamentals', 'الأساسيات'], tint: 'fundamentals' },
  { to: '/python', t: ['Python', 'بايثون'], tint: 'python' },
  { to: '/java', t: ['Java', 'جافا'], tint: 'java' },
  { to: '/compare', t: ['Java vs Python', 'جافا أم بايثون'], tint: 'compare' },
  { to: '/playground', t: ['Playground', 'المختبر'] },
  { to: '/projects', t: ['Projects', 'المشاريع'] },
];

export function LangSwitch({ big }: { big?: boolean }) {
  const lang = useLang();
  return (
    <div role="group" aria-label="Language / اللغة" className={cx('relative flex rounded-xl border border-line bg-black/30 p-1', big ? 'w-fit text-base' : 'text-sm')}>
      {(['en', 'ar'] as const).map((k) => (
        <button key={k} type="button" lang={k} aria-pressed={lang === k} aria-label={k === 'en' ? 'English' : 'العربية'} onClick={() => setLang(k)} className={cx('relative rounded-lg font-medium transition-colors', big ? 'min-h-11 px-5' : 'min-h-8 min-w-9 px-2.5', lang === k ? 'text-void' : 'text-mute hover:text-fg')}>
          {lang === k && <motion.span layoutId={big ? 'lang-big' : 'lang'} className="absolute inset-0 rounded-lg bg-[#f1f1f5]" transition={{ type: 'spring', stiffness: 480, damping: 36 }} />}
          <span className="relative">{k === 'en' ? (big ? 'English' : 'EN') : big ? 'العربية' : 'ع'}</span>
        </button>
      ))}
    </div>
  );
}

/** How much of the academy is done, as a ring that fills. */
function ProgressRing() {
  const done = useProgress((p) => p.done);
  const n = ALL_LESSONS.filter((x) => done[x.id]).length;
  const r = 8.5;
  const c = 2 * Math.PI * r;
  return (
    <svg viewBox="0 0 24 24" className="h-6 w-6 -rotate-90" aria-hidden="true" fill="none" strokeWidth="3">
      <circle cx="12" cy="12" r={r} stroke="rgb(255 255 255 / .22)" />
      <motion.circle cx="12" cy="12" r={r} stroke="#5fe0a0" strokeLinecap="round" strokeDasharray={c} initial={false} animate={{ strokeDashoffset: c * (1 - n / ALL_LESSONS.length), opacity: n ? 1 : 0 }} />
    </svg>
  );
}

export function Nav() {
  const l = useL();
  const lang = useLang();
  const { pathname } = useLocation();
  const [menu, setMenu] = useState(false);
  const [solid, setSolid] = useState(false);
  const { scrollY } = useScroll();
  useMotionValueEvent(scrollY, 'change', (y) => setSolid(y > 24));
  const active = (to: string) => pathname === to || pathname.startsWith(`${to}/`);

  return (
    <header className="no-print fixed inset-x-0 top-0 z-50 pt-[max(0.6rem,env(safe-area-inset-top))]">
      <nav aria-label={l(['Main', 'الرئيسية'])} className={cx('wrap flex h-14 items-center gap-1 rounded-2xl px-2.5 transition-[background-color,box-shadow,border-color] duration-300', solid || menu ? 'glass bg-ink/88' : 'border border-transparent')}>
        <Link to="/" className="me-2 flex items-center gap-2.5 rounded-lg px-1.5 py-1" aria-label={l(SITE)}>
          <Logo className="h-7 w-auto" />
          <span className={cx('text-lg font-semibold max-[359px]:hidden', lang === 'en' && 'tracking-tight')}>{l(['Sifr', 'صِفر'])}</span>
        </Link>
        <ul className="hidden items-center lg:flex">
          {LINKS.map(({ to, t }) => (
            <li key={to}>
              <NavLink to={to} className={cx('relative block rounded-[10px] px-3 py-2 text-[0.92rem] transition-colors', active(to) ? 'text-fg' : 'text-mute hover:text-fg')}>
                {active(to) && <motion.span layoutId="nav-pill" className="absolute inset-0 rounded-[10px] bg-white/10" transition={{ type: 'spring', stiffness: 420, damping: 36 }} />}
                <span className="relative">{l(t)}</span>
              </NavLink>
            </li>
          ))}
        </ul>
        <div className="ms-auto flex items-center gap-1">
          <button type="button" onClick={openSearch} className="hidden h-9 items-center gap-2 rounded-[10px] border border-line bg-black/25 px-3 text-sm text-mute transition-colors hover:text-fg xl:flex" aria-keyshortcuts="Control+K Meta+K">
            <Search size={15} aria-hidden="true" />
            {l(['Search', 'بحث'])}
            <kbd className="rounded-md bg-white/8 px-1.5 text-[0.7rem] text-mute">Ctrl K</kbd>
          </button>
          <button type="button" onClick={openSearch} className="icon-btn xl:hidden" aria-label={l(['Search', 'بحث'])}>
            <Search size={19} aria-hidden="true" />
          </button>
          <Link to="/dashboard" className="icon-btn max-sm:hidden" aria-label={l(['My progress', 'تقدمي'])} title={l(['My progress', 'تقدمي'])}>
            <ProgressRing />
          </Link>
          <LangSwitch />
          <button type="button" className="icon-btn lg:hidden" aria-label={l(['Open the menu', 'افتح القائمة'])} aria-expanded={menu} onClick={() => setMenu(true)}>
            <Menu size={21} aria-hidden="true" />
          </button>
        </div>
      </nav>

      <Dialog open={menu} onClose={() => setMenu(false)} label={l(['Menu', 'القائمة'])} className="sheet-full">
        <div className="flex min-h-dvh flex-col px-6 pb-10 pt-5">
          <div className="flex items-center justify-between">
            <Logo className="h-8 w-auto" />
            <button type="button" className="icon-btn" aria-label={l(['Close the menu', 'أغلق القائمة'])} onClick={() => setMenu(false)}>
              <X size={22} aria-hidden="true" />
            </button>
          </div>
          <ul className="my-auto py-8">
            {[...LINKS, { to: '/dashboard', t: ['My progress', 'تقدمي'] as Loc, tint: undefined }].map(({ to, t, tint }, i) => (
              <motion.li key={to} data-tint={tint} initial={{ opacity: 0, y: 18 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.04 + i * 0.045, ease: [0.22, 1, 0.36, 1], duration: 0.5 }}>
                <Link to={to} onClick={() => setMenu(false)} className={cx('flex items-center gap-3 border-b border-line py-3.5 text-[1.7rem] font-medium', active(to) ? 'text-fg' : 'text-mute')}>
                  {active(to) && <span className="h-2.5 w-2.5 rotate-45 rounded-[2px] bg-tint" />}
                  {to === '/dashboard' && <LayoutDashboard size={22} aria-hidden="true" />}
                  {l(t)}
                </Link>
              </motion.li>
            ))}
          </ul>
          <LangSwitch big />
        </div>
      </Dialog>
    </header>
  );
}
