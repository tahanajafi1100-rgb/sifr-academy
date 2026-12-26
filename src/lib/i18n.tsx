import { useCallback, useEffect } from 'react';
import type { Loc, TextLike } from '../content/dsl.ts';
import { type Lang, setPrefs, usePrefs } from './store.ts';

export type { Lang } from './store.ts';

export const pick = (t: TextLike, lang: Lang): string => (typeof t === 'string' ? t : t[lang === 'ar' ? 1 : 0]);

export const useLang = (): Lang => usePrefs((p) => p.lang);

/** `const l = useL(); l(['Run', 'شغّل'])` */
export function useL(): (t: TextLike) => string {
  const lang = useLang();
  return useCallback((t: TextLike) => pick(t, lang), [lang]);
}

export function setLang(lang: Lang) {
  setPrefs({ lang });
}

/** Keeps <html lang dir> and the document title in step with the chosen language. */
export function useDocumentLang() {
  const lang = useLang();
  useEffect(() => {
    document.documentElement.lang = lang;
    document.documentElement.dir = lang === 'ar' ? 'rtl' : 'ltr';
  }, [lang]);
}

export const SITE: Loc = ['Sifr Academy', 'أكاديمية صِفر'];

export function useTitle(t: TextLike | undefined) {
  const l = useL();
  const text = t ? l(t).replace(/[`*]/g, '') : undefined;
  const site = l(SITE);
  useEffect(() => {
    document.title = text ? `${text} · ${site}` : `${site} · Java & Python`;
  }, [text, site]);
}

/** Arabic has its own plural rules, so counts never go through string concatenation. */
export function lessonsCount(n: number, lang: Lang): string {
  if (lang === 'en') return n === 1 ? '1 lesson' : `${n} lessons`;
  if (n === 0) return 'لا دروس';
  if (n === 1) return 'درس واحد';
  if (n === 2) return 'درسان';
  const r = n % 100;
  return r >= 3 && r <= 10 ? `${n} دروس` : r >= 11 ? `${n} درسًا` : `${n} درس`;
}
export function minutesCount(n: number, lang: Lang): string {
  if (lang === 'en') return `${n} min`;
  const r = n % 100;
  return n === 1 ? 'دقيقة واحدة' : n === 2 ? 'دقيقتان' : r >= 3 && r <= 10 ? `${n} دقائق` : `${n} دقيقة`;
}
/** “about 3 h”. After نحو the dual stands in the genitive: نحو ساعتين. */
export function aboutHours(n: number, lang: Lang): string {
  if (lang === 'en') return `about ${n} h`;
  return n === 1 ? 'نحو ساعة' : n === 2 ? 'نحو ساعتين' : `نحو ${n} ساعات`;
}
export function daysCount(n: number, lang: Lang): string {
  if (lang === 'en') return n === 1 ? '1 day' : `${n} days`;
  if (n === 0) return '0 يوم';
  const r = n % 100;
  return n === 1 ? 'يوم واحد' : n === 2 ? 'يومان' : r >= 3 && r <= 10 ? `${n} أيام` : `${n} يومًا`;
}
