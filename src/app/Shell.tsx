import { MotionConfig, motion } from 'motion/react';
import { Suspense, lazy, useEffect, useRef, useState } from 'react';
import { ScrollRestoration, useLocation, useNavigation, useOutlet } from 'react-router';
import { tameDoubleClicks } from '../lib/clicks.ts';
import { keepFocus } from '../lib/focus.ts';
import { useDocumentLang, useL } from '../lib/i18n.tsx';
import { useOldPlace } from '../lib/place.ts';
import { Footer } from './Footer.tsx';
import { Nav } from './Nav.tsx';
import { onOpenSearch } from './bus.ts';

const Palette = lazy(() => import('./Palette.tsx'));

export function Shell() {
  useDocumentLang();
  const l = useL();
  const outlet = useOutlet();
  const { pathname } = useLocation();
  const loading = useNavigation().state === 'loading';
  const main = useRef<HTMLElement>(null);
  const first = useRef(true);
  const [search, setSearch] = useState(false);

  useEffect(() => {
    const off = onOpenSearch(() => setSearch(true));
    const key = (e: KeyboardEvent) => {
      const typing = e.target instanceof HTMLElement && (e.target.isContentEditable || /^(input|textarea|select)$/i.test(e.target.tagName));
      if (((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') || (e.key === '/' && !typing && !e.ctrlKey && !e.metaKey && !e.altKey)) {
        e.preventDefault();
        setSearch(true);
      }
    };
    window.addEventListener('keydown', key);
    return () => {
      off();
      window.removeEventListener('keydown', key);
    };
  }, []);

  useEffect(keepFocus, []);
  useEffect(tameDoubleClicks, []);
  useOldPlace();
  // After a navigation, put keyboard and screen-reader focus on the new page.
  useEffect(() => {
    if (first.current) first.current = false;
    else main.current?.focus({ preventScroll: true });
  }, [pathname]);

  // The playground fills the screen and needs no footer.
  const bare = pathname === '/playground';
  return (
    <MotionConfig reducedMotion="user">
      <button
        type="button"
        onClick={() => {
          main.current?.focus();
          main.current?.scrollIntoView();
        }}
        className="btn btn-main fixed start-4 top-3 z-[90] -translate-y-24 focus:translate-y-0"
      >
        {l(['Skip to the content', 'انتقل إلى المحتوى'])}
      </button>
      <Nav />
      {loading && <div aria-hidden="true" className="fixed inset-x-0 top-0 z-[60] h-0.5 animate-pulse bg-gradient-to-r from-violet via-cyan to-orange" />}
      <motion.main key={pathname} ref={main} tabIndex={-1} className="outline-none" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.45 }}>
        {outlet}
      </motion.main>
      {!bare && <Footer />}
      {search && (
        <Suspense fallback={null}>
          <Palette onClose={() => setSearch(false)} />
        </Suspense>
      )}
      <ScrollRestoration />
    </MotionConfig>
  );
}

/** Shown for the moment before the first page's code has arrived. */
export function Boot() {
  return (
    <div className="grid min-h-dvh place-items-center" role="status" aria-label="Loading / جارٍ التحميل">
      <span className="h-14 w-10 animate-pulse rounded-[50%] border-[7px] border-violet" />
    </div>
  );
}
