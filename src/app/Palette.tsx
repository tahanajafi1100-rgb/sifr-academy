/** Quick search: Ctrl/Cmd + K or "/" from anywhere. */
import { CornerDownLeft, Search } from 'lucide-react';
import { type KeyboardEvent, useDeferredValue, useEffect, useId, useMemo, useRef, useState } from 'react';
import { useNavigate } from 'react-router';
import { useL } from '../lib/i18n.tsx';
import { KIND, search } from '../lib/search.ts';
import { Dialog } from '../ui/Dialog.tsx';
import { Rich } from '../ui/Text.tsx';
import { cx } from '../ui/kit.tsx';

const IDEAS = ['Variable', 'Loop', 'Class', 'JVM', 'Dictionary', 'مصفوفة', 'دالة'];

export default function Palette({ onClose }: { onClose: () => void }) {
  const l = useL();
  const go = useNavigate();
  const [q, setQ] = useState('');
  const [at, setAt] = useState(0);
  const dq = useDeferredValue(q);
  const hits = useMemo(() => search(dq, 'all', 9), [dq]);
  const list = useRef<HTMLUListElement>(null);
  const field = useRef<HTMLInputElement>(null);
  const id = useId();
  useEffect(() => {
    setAt(0);
  }, [dq]);
  // The braces matter: browsers have begun to return a promise here, and an effect may only return a clean-up function.
  useEffect(() => {
    list.current?.children[at]?.scrollIntoView({ block: 'nearest' });
  }, [at]);
  const open = (to: string) => {
    onClose();
    void go(to);
  };
  const key = (e: KeyboardEvent) => {
    if (e.key === 'ArrowDown') setAt((n) => Math.min(n + 1, hits.length - 1));
    else if (e.key === 'ArrowUp') setAt((n) => Math.max(n - 1, 0));
    else if (e.key === 'Enter') {
      if (!hits.length) return;
      open(hits[at]!.to);
    } else return;
    e.preventDefault();
  };
  return (
    <Dialog open onClose={onClose} label={l(['Search', 'بحث'])} className="mt-[12vh] w-[min(42rem,94vw)]">
      <div
        onKeyDown={(e) => {
          // The shortcut that opened the window starts a new search in it.
          if (!(e.ctrlKey || e.metaKey) || e.key.toLowerCase() !== 'k') return;
          field.current?.focus();
          field.current?.select();
        }}
      >
        <div className="flex items-center gap-3 border-b border-line px-5">
          <Search size={19} aria-hidden="true" className="shrink-0 text-mute" />
          <input ref={field} autoFocus type="text" dir="auto" value={q} onChange={(e) => setQ(e.target.value)} onKeyDown={key} role="combobox" aria-expanded={hits.length > 0} aria-controls={`${id}-l`} aria-activedescendant={hits.length ? `${id}-${at}` : undefined} aria-label={l(['Search lessons, terms, comparisons and projects', 'ابحث في الدروس والمصطلحات والمقارنات والمشاريع'])} placeholder={l(['What are you looking for?', 'عمّ تبحث؟'])} className="h-16 min-w-0 flex-1 bg-transparent text-lg outline-none placeholder:text-dim" />
          <kbd className="rounded-md bg-white/8 px-2 py-0.5 text-xs text-mute">Esc</kbd>
        </div>
        {!q.trim() && (
          <div className="flex flex-wrap gap-2 p-5">
            {IDEAS.map((w) => <button key={w} type="button" className="chip" onClick={() => { setQ(w); field.current?.focus(); }}>{w}</button>)}
          </div>
        )}
        {q.trim() && !hits.length && dq === q && <p className="p-6 text-mute" role="status">{l([`Nothing found for “${q}”. Try a shorter word, or the English term.`, `لا نتائج عن «${q}». جرّب كلمة أقصر أو المصطلح الإنجليزي.`])}</p>}
        <ul ref={list} id={`${id}-l`} role="listbox" tabIndex={-1} aria-label={l(['Results', 'النتائج'])} className="max-h-[52vh] overflow-y-auto p-2 empty:hidden">
          {hits.map((h, i) => (
            <li key={`${h.kind}${h.to}${h.title[0]}`} id={`${id}-${i}`} role="option" aria-selected={i === at}>
              <button type="button" tabIndex={-1} onMouseMove={() => setAt(i)} onClick={() => open(h.to)} data-tint={h.areas[0]} className={cx('flex w-full items-center gap-4 rounded-xl px-4 py-2.5 text-start', i === at && 'bg-white/9')}>
                <span className="w-20 shrink-0 text-xs text-tint">{l(KIND[h.kind])}</span>
                <span className="min-w-0 flex-1"><span className="block font-medium"><Rich t={h.title} /></span><span className="block truncate text-sm text-mute"><Rich t={h.sub} /></span></span>
                {i === at && <CornerDownLeft size={16} aria-hidden="true" className="flip shrink-0 text-dim" />}
              </button>
            </li>
          ))}
        </ul>
        {hits.length > 0 && <button type="button" className="w-full border-t border-line px-5 py-3 text-start text-sm text-mute hover:text-fg" onClick={() => open(`/search?q=${encodeURIComponent(q)}`)}>{l(['All results, with definitions and examples', 'كل النتائج مع التعريفات والأمثلة'])}</button>}
      </div>
    </Dialog>
  );
}
