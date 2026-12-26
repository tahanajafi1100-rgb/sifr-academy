/** Turns lesson content (see content/dsl.ts) into interface. */
import { BadgeCheck, ChevronDown, Lightbulb, Link2, Rocket, Scale, TriangleAlert } from 'lucide-react';
import { motion } from 'motion/react';
import { useId, useState } from 'react';
import { Link, useLocation } from 'react-router';
import type { Block, Loc, Tone } from '../content/dsl.ts';
import { useL } from '../lib/i18n.tsx';
import { slug } from '../lib/slug.ts';
import { Rich } from '../ui/Text.tsx';
import { LangMark, cx } from '../ui/kit.tsx';
import { Visual } from '../visuals/index.tsx';
import { CodeBlock, CodeLines, OutText } from './Code.tsx';
import { Exercise } from './Exercise.tsx';
import { TraceBlock } from './LiveTrace.tsx';

const TONE: Record<Tone, { icon: typeof Lightbulb; name: Loc; cls: string; ink: string }> = {
  tip: { icon: Lightbulb, name: ['Good to know', 'معلومة مفيدة'], cls: 'border-tint/30 bg-tint/7', ink: 'text-tint' },
  warn: { icon: TriangleAlert, name: ['Watch out', 'انتبه'], cls: 'border-orange/35 bg-orange/7', ink: 'text-orange' },
  advanced: { icon: Rocket, name: ['Optional: going deeper', 'اختياري: للتعمق أكثر'], cls: 'border-line-2 bg-white/[0.03]', ink: 'text-mute' },
  analogy: { icon: Scale, name: ['A comparison, not the literal truth', 'تشبيه للتقريب وليس وصفًا حرفيًا'], cls: 'border-cyan/28 bg-cyan/6', ink: 'text-cyan' },
  fact: { icon: BadgeCheck, name: ['Fact', 'حقيقة'], cls: 'border-ok/28 bg-ok/6', ink: 'text-ok' },
};

export function Note({ tone, t }: { tone: Tone; t: Loc }) {
  const l = useL();
  const c = TONE[tone];
  return (
    <aside className={cx('my-6 flex gap-3.5 rounded-2xl border p-4 md:p-5', c.cls)}>
      <c.icon size={20} aria-hidden="true" className={cx('mt-1 shrink-0', c.ink)} />
      <div>
        <p className={cx('text-sm font-semibold', c.ink)}>{l(c.name)}</p>
        <p className="mt-0.5"><Rich t={t} /></p>
      </div>
    </aside>
  );
}

function Reveal({ q, a }: { q: Loc; a: Loc }) {
  const [open, setOpen] = useState(false);
  const id = useId();
  return (
    <div className="panel my-6 overflow-hidden rounded-2xl">
      <button type="button" aria-expanded={open} aria-controls={id} onClick={() => setOpen(!open)} className="flex w-full items-center gap-3 px-5 py-4 text-start font-medium text-fg transition-colors hover:bg-white/[0.035]">
        <span className="flex-1"><Rich t={q} /></span>
        <ChevronDown size={19} aria-hidden="true" className={cx('shrink-0 text-tint transition-transform duration-300', open && 'rotate-180')} />
      </button>
      <motion.div id={id} initial={false} animate={{ height: open ? 'auto' : 0, opacity: open ? 1 : 0 }} transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }} className="overflow-hidden" inert={!open}>
        <p className="border-t border-line px-5 py-4"><Rich t={a} /></p>
      </motion.div>
    </div>
  );
}

function Compare({ b }: { b: Extract<Block, { k: 'cmp' }> }) {
  const l = useL();
  return (
    <figure className="panel my-6 overflow-hidden rounded-2xl">
      <div className="grid md:grid-cols-2">
        {(['java', 'python'] as const).map((lang) => (
          <div key={lang} data-tint={lang} className="min-w-0 border-line max-md:last:border-t md:last:border-s">
            <p className="flex h-11 items-center gap-2 border-b border-line px-4 text-sm text-mute"><LangMark lang={lang} className="h-5 w-5" />{lang === 'java' ? l(['Java', 'جافا']) : l(['Python', 'بايثون'])}</p>
            <CodeLines code={b[lang]} lang={lang} />
          </div>
        ))}
      </div>
      {b.out !== undefined && <div className="border-t border-line bg-black/30 px-4 py-3"><p className="mb-1 text-xs text-dim">{l(['Both print', 'كلاهما يطبع'])}</p><OutText s={b.out} /></div>}
      <figcaption className="border-t border-line px-5 py-4"><Rich t={b.note} /></figcaption>
    </figure>
  );
}

function Heading({ t, opt }: { t: Loc; opt?: boolean }) {
  const l = useL();
  const { pathname } = useLocation();
  const id = slug(t[0]);
  return (
    <h2 id={id} className="group mb-4 mt-14 flex scroll-mt-3 flex-wrap items-baseline gap-x-3 gap-y-1 text-[1.75rem] text-fg md:text-[2.05rem]">
      <span><Rich t={t} /></span>
      {opt && <span className="rounded-full border border-line-2 px-2.5 py-0.5 text-[0.8rem] font-normal tracking-normal text-mute">{l(['optional', 'اختياري'])}</span>}
      <Link to={`${pathname}?s=${id}`} replace preventScrollReset aria-label={l([`Link to “${t[0]}”`, `رابط إلى «${t[1]}»`])} className="-m-1 p-1 text-dim opacity-0 transition-opacity hover:text-tint focus-visible:opacity-100 group-hover:opacity-100"><Link2 size={20} /></Link>
    </h2>
  );
}

export function BlockView({ b, id }: { b: Block; id: string }) {
  const l = useL();
  switch (b.k) {
    case 'h': return <Heading t={b.t} opt={b.opt} />;
    case 'p': return <p className="my-4"><Rich t={b.t} /></p>;
    case 'list': {
      const T = b.ordered ? 'ol' : 'ul';
      return (
        <T className="my-5 grid gap-2.5">
          {b.items.map((t, i) => (
            <li key={i} className="flex gap-3.5">
              {b.ordered ? <span aria-hidden="true" className="mt-[0.3em] grid h-6 w-6 shrink-0 place-items-center rounded-full bg-tint/16 text-[0.8rem] tabular-nums text-tint">{i + 1}</span> : <span aria-hidden="true" className="mt-[0.72em] h-1.5 w-1.5 shrink-0 rotate-45 bg-tint" />}
              <span className="min-w-0"><Rich t={t} /></span>
            </li>
          ))}
        </T>
      );
    }
    case 'code': return <CodeBlock b={b} />;
    case 'trace': return <TraceBlock b={b} />;
    case 'note': return <Note tone={b.tone} t={b.t} />;
    case 'table':
      return (
        <div className="scroll-x my-6 rounded-2xl border border-line" tabIndex={0} role="region" aria-label={l(['Table', 'جدول'])}>
          <table className="w-full min-w-[30rem] border-collapse text-[0.97rem]">
            <thead><tr>{b.head.map((c, i) => <th key={i} scope="col" className="border-b border-line-2 bg-white/[0.04] px-4 py-3 text-start font-semibold text-fg"><Rich t={c} /></th>)}</tr></thead>
            <tbody>{b.rows.map((r, i) => <tr key={i} className="border-b border-line last:border-0">{r.map((c, k) => <td key={k} className="px-4 py-3 align-top">{typeof c === 'string' ? <code className="ic">{c}</code> : <Rich t={c} />}</td>)}</tr>)}</tbody>
          </table>
        </div>
      );
    case 'vis': return <Visual id={b.id} className="my-8" />;
    case 'reveal': return <Reveal q={b.q} a={b.a} />;
    case 'cmp': return <Compare b={b} />;
    case 'ex': return <Exercise ex={b.ex} id={id} />;
  }
}

/** Renders a list of blocks. Exercises get a stable key from the lesson id and their position among the exercises. */
export function Blocks({ blocks, id }: { blocks: Block[]; id: string }) {
  let n = 0;
  return <>{blocks.map((b, i) => <BlockView key={i} b={b} id={b.k === 'ex' ? `${id}:${n++}` : `${id}-${i}`} />)}</>;
}
