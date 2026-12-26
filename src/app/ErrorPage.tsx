import { useEffect } from 'react';
import { Link, isRouteErrorResponse, useRouteError } from 'react-router';
import { useDocumentLang, useL, useTitle } from '../lib/i18n.tsx';
import { Fog, Logo } from '../ui/kit.tsx';

/** Pages load on demand. After a new version is deployed, an old tab may ask for a file that is gone. */
const isStale = (e: unknown) => e instanceof Error && /dynamically imported module|module script|Importing a module/i.test(e.message);

export function NotFound() {
  const l = useL();
  useTitle(['Page not found', 'الصفحة غير موجودة']);
  return (
    <section className="relative isolate grid min-h-dvh place-items-center overflow-hidden px-6 text-center">
      <Fog />
      <div>
        <Logo className="mx-auto h-24 w-auto" />
        <h1 className="mt-8 text-4xl md:text-5xl">{l(['Nothing here. Not even a zero.', 'لا شيء هنا، ولا حتى صفر.'])}</h1>
        <p className="mx-auto mt-4 max-w-md text-mute">{l(['This address does not lead to a page. It may be mistyped or out of date.', 'هذا العنوان لا يؤدي إلى أي صفحة. ربما كُتب خطأً أو أصبح قديمًا.'])}</p>
        <Link to="/" className="btn btn-main mt-8">{l(['Go to the home page', 'اذهب إلى الصفحة الرئيسية'])}</Link>
      </div>
    </section>
  );
}

export function ErrorPage() {
  useDocumentLang();
  const l = useL();
  const err = useRouteError();
  const stale = isStale(err);
  useEffect(() => {
    // One automatic reload fixes the stale-tab case; the flag prevents a reload loop when offline.
    if (!stale) return;
    try {
      if (sessionStorage.getItem('sifr.reloaded')) return;
      sessionStorage.setItem('sifr.reloaded', '1');
      location.reload();
    } catch {
      /* storage blocked: the button below does the same */
    }
  }, [stale]);
  if (isRouteErrorResponse(err) && err.status === 404) return <NotFound />;
  return (
    <section className="grid min-h-dvh place-items-center px-6 text-center">
      <div>
        <h1 className="text-3xl md:text-4xl">{stale ? l(['This page could not be loaded', 'تعذّر تحميل هذه الصفحة']) : l(['Something broke on this page', 'حدث خلل في هذه الصفحة'])}</h1>
        <p className="mx-auto mt-4 max-w-md text-mute">
          {stale
            ? l(['Check your connection, then reload. Your progress is safe in this browser.', 'تحقق من اتصالك ثم أعد التحميل. تقدمك محفوظ في هذا المتصفح.'])
            : l(['Your progress is safe in this browser. Reload the page, or go back to the start.', 'تقدمك محفوظ في هذا المتصفح. أعد تحميل الصفحة أو عد إلى البداية.'])}
        </p>
        {!stale && err instanceof Error && <pre className="mx-auto mt-5 max-w-xl overflow-x-auto rounded-xl bg-coal p-3 text-start text-xs text-dim">{err.message}</pre>}
        <div className="mt-8 flex justify-center gap-3">
          <button type="button" className="btn btn-main" onClick={() => location.reload()}>{l(['Reload', 'أعد التحميل'])}</button>
          <a href="#/" className="btn btn-soft">{l(['Home page', 'الصفحة الرئيسية'])}</a>
        </div>
      </div>
    </section>
  );
}
