import { type KeyboardEvent as KeyPress, type MouseEvent as Click, type ReactNode, useCallback, useEffect, useId, useLayoutEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { Link } from 'react-router';
import type { TextLike } from '../content/dsl.ts';
import type { GlossaryEntry } from '../content/glossary.ts';
import { pieces } from '../lib/bidi.ts';
import { useL, useLang } from '../lib/i18n.tsx';

const RE = /`([^`]+)`|\*\*([\s\S]+?)\*\*|\[\[([\w-]+)\|([^\]]+)\]\]|\[([^\]]+)\]\((https:\/\/[^)\s]+)\)/g;

/** Turns the inline markup used in the content files into React nodes. No HTML strings are involved. `rtl`: Arabic text. */
export function parseInline(s: string, rtl: boolean): ReactNode[] {
  const out: ReactNode[] = [];
  let last = 0;
  const plain = (end: number) => {
    const text = s.slice(last, end);
    if (rtl) for (const p of pieces(text)) out.push(p.ltr ? <bdi key={last + p.at} dir="ltr">{p.text}</bdi> : p.text);
    else if (text) out.push(text);
  };
  for (const m of s.matchAll(RE)) {
    plain(m.index);
    const key = m.index;
    if (m[1] !== undefined) out.push(<code key={key} className={m[1].length > 22 ? 'ic' : 'ic whitespace-nowrap'}>{m[1]}</code>);
    else if (m[2] !== undefined) out.push(<strong key={key}>{parseInline(m[2], rtl)}</strong>);
    else if (m[3] !== undefined) out.push(<Term key={key} id={m[3]}>{parseInline(m[4]!, rtl)}</Term>);
    else out.push(<a key={key} href={m[6]} target="_blank" rel="noreferrer" className="link">{m[5]}</a>);
    last = m.index + m[0].length;
  }
  plain(s.length);
  return out;
}

export function Rich({ t }: { t: TextLike }) {
  const l = useL();
  const rtl = useLang() === 'ar';
  return <>{parseInline(l(t), rtl)}</>;
}

/** A word with a definition: opens a small card that explains it and links to the lesson that teaches it. */
export function Term({ id, children }: { id: string; children: ReactNode }) {
  const l = useL();
  const lang = useLang();
  const btn = useRef<HTMLButtonElement>(null);
  const card = useRef<HTMLDivElement>(null);
  const [entry, setEntry] = useState<GlossaryEntry | null>(null);
  const [open, setOpen] = useState(false);
  const [pos, setPos] = useState({ left: 0, top: 0 });
  const cardId = useId();
  const close = useCallback(() => setOpen(false), []);
  const byKeys = useRef(false);

  const toggle = async (e: Click) => {
    if (open) return close();
    byKeys.current = e.detail === 0;
    if (!entry) {
      const { GLOSSARY } = await import('../content/glossary.ts');
      setEntry(GLOSSARY.find((g) => g.id === id) ?? null);
    }
    setOpen(true);
  };
  useLayoutEffect(() => {
    if (!open || !btn.current || !card.current) return;
    const b = btn.current.getBoundingClientRect();
    const c = card.current.getBoundingClientRect();
    const left = Math.min(Math.max(12, b.left + b.width / 2 - c.width / 2), window.innerWidth - c.width - 12);
    const below = b.bottom + 10 + c.height < window.innerHeight;
    setPos({ left: left + window.scrollX, top: (below ? b.bottom + 8 : b.top - c.height - 8) + window.scrollY });
    // The card is the last thing in the document, out of the keyboard's way. So the keyboard is taken there, and back again.
    if (byKeys.current) card.current.focus({ preventScroll: true });
  }, [open, entry]);
  const leave = (e: KeyPress<HTMLDivElement>) => {
    if (e.key !== 'Tab') return;
    const last = [...e.currentTarget.querySelectorAll('a, button')].at(-1);
    if (!e.shiftKey && last && document.activeElement !== last) return;
    e.preventDefault();
    close();
    btn.current?.focus();
  };
  useEffect(() => {
    if (!open) return;
    const away = (e: PointerEvent) => {
      if (!card.current?.contains(e.target as Node) && !btn.current?.contains(e.target as Node)) close();
    };
    const esc = (e: KeyboardEvent) => {
      if (e.key !== 'Escape') return;
      close();
      btn.current?.focus();
    };
    document.addEventListener('pointerdown', away);
    document.addEventListener('keydown', esc);
    window.addEventListener('resize', close);
    return () => {
      document.removeEventListener('pointerdown', away);
      document.removeEventListener('keydown', esc);
      window.removeEventListener('resize', close);
    };
  }, [open, close]);

  return (
    <>
      <button ref={btn} type="button" className="term" aria-expanded={open} aria-controls={open ? cardId : undefined} onClick={toggle}>
        {children}
      </button>
      {open && entry && createPortal(
        <div ref={card} id={cardId} role="dialog" aria-labelledby={`${cardId}-t`} aria-describedby={`${cardId}-d`} tabIndex={-1} onKeyDown={leave} lang={lang} style={{ left: pos.left, top: pos.top }} className="absolute z-[80] w-[min(21rem,calc(100vw-1.5rem))] rounded-2xl border border-line-2 bg-slate/95 p-4 text-[0.95rem] leading-relaxed text-mute shadow-2xl shadow-black/70 backdrop-blur-xl">
          <p id={`${cardId}-t`} className="mb-1.5 flex flex-wrap items-baseline gap-x-2 text-base font-semibold text-fg">
            {l(entry.name)}
            {lang === 'ar' && <bdi className="font-mono text-xs font-normal text-dim">{entry.name[0]}</bdi>}
          </p>
          <p id={`${cardId}-d`}><Rich t={entry.def} /></p>
          {entry.lesson && (
            <Link to={entry.lesson} onClick={close} className="link mt-2.5 inline-block text-sm">
              {l(['Open the lesson', 'افتح الدرس'])}
            </Link>
          )}
        </div>,
        document.body,
      )}
    </>
  );
}
