/** Small building blocks used on every page. */
import { ArrowRight, Check, Copy } from 'lucide-react';
import { motion, useMotionValue, useReducedMotion, useSpring } from 'motion/react';
import { type ComponentProps, type CSSProperties, Fragment, type ReactNode, useEffect, useId, useRef, useState } from 'react';
import { Link } from 'react-router';
import type { TextLike, Track } from '../content/dsl.ts';
import { useL } from '../lib/i18n.tsx';
import { Rich } from './Text.tsx';

export const cx = (...c: (string | false | null | undefined)[]) => c.filter(Boolean).join(' ');

/**
 * Switches a button off but leaves it in the keyboard's path. A `disabled` button drops the focus when its own press
 * disables it: think of "next step" on the last step. Spread it after `onClick`.
 */
export const off = (yes: boolean): { 'aria-disabled'?: true; onClick?: undefined } => (yes ? { 'aria-disabled': true, onClick: undefined } : {});

/** The dotted zero: the Western 0 is a ring, the Arabic zero is a dot. The mark is both. */
export function Logo({ className }: { className?: string }) {
  const g = useId();
  return (
    <svg viewBox="0 0 40 52" className={className} aria-hidden="true">
      <defs>
        <linearGradient id={g} x1="4" y1="2" x2="36" y2="50" gradientUnits="userSpaceOnUse">
          <stop stopColor="#a993ff" />
          <stop offset=".5" stopColor="#5d8bff" />
          <stop offset="1" stopColor="#55e0ea" />
        </linearGradient>
      </defs>
      <ellipse cx="20" cy="26" rx="15.5" ry="21.5" fill="none" stroke={`url(#${g})`} strokeWidth="7" />
      <rect x="15.6" y="21.6" width="8.8" height="8.8" rx="1.3" transform="rotate(45 20 26)" fill="#ff9d57" />
    </svg>
  );
}

export function Fog({ className, style }: { className?: string; style?: CSSProperties }) {
  return (
    <div aria-hidden="true" className={cx('pointer-events-none absolute inset-0 -z-10 overflow-hidden', className)} style={style}>
      <div className="fog" />
      <div className="grain" />
      <div className="absolute inset-x-0 bottom-0 h-1/2 bg-gradient-to-b from-transparent to-void" />
    </div>
  );
}

/** Fades content in the first time it scrolls into view. */
export function Reveal({ children, delay = 0, y = 26, className, as = 'div' }: { children: ReactNode; delay?: number; y?: number; className?: string; as?: 'div' | 'li' | 'section' }) {
  const M = motion[as];
  return (
    <M className={className} initial={{ opacity: 0, y }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, margin: '0px 0px -8% 0px' }} transition={{ duration: 0.75, delay, ease: [0.22, 1, 0.36, 1] }}>
      {children}
    </M>
  );
}

/** A headline whose words rise in one after another. Splits by word, never by letter: Arabic letters join. */
export function Words({ text, className, delay = 0 }: { text: string; className?: string; delay?: number }) {
  return (
    <span className={className}>
      {text.split(' ').map((w, i) => (
        <Fragment key={`${w}${i}`}>
          <motion.span className="inline-block" initial={{ y: '0.7em', opacity: 0 }} whileInView={{ y: 0, opacity: 1 }} viewport={{ once: true }} transition={{ duration: 0.8, delay: delay + i * 0.07, ease: [0.22, 1, 0.36, 1] }}>
            <Rich t={w} />
          </motion.span>{' '}
        </Fragment>
      ))}
    </span>
  );
}

/** Leans towards the pointer. Mouse only; does nothing on touch screens or with reduced motion. */
export function Magnetic({ children, strength = 0.28, className }: { children: ReactNode; strength?: number; className?: string }) {
  const ref = useRef<HTMLSpanElement>(null);
  const calm = useReducedMotion();
  const x = useMotionValue(0);
  const y = useMotionValue(0);
  const cfg = { stiffness: 260, damping: 18, mass: 0.5 };
  const sx = useSpring(x, cfg);
  const sy = useSpring(y, cfg);
  return (
    <motion.span
      ref={ref}
      className={cx('inline-block', className)}
      style={{ x: sx, y: sy }}
      onPointerMove={(e) => {
        if (calm || e.pointerType !== 'mouse' || !ref.current) return;
        const r = ref.current.getBoundingClientRect();
        x.set((e.clientX - r.left - r.width / 2) * strength);
        y.set((e.clientY - r.top - r.height / 2) * strength);
      }}
      onPointerLeave={() => {
        x.set(0);
        y.set(0);
      }}
    >
      {children}
    </motion.span>
  );
}

/** Points forward in reading direction: right in English, left in Arabic. */
export const Arrow = ({ size = 17, className }: { size?: number; className?: string }) => <ArrowRight size={size} aria-hidden="true" className={cx('flip shrink-0', className)} />;

export function LinkBtn({ to, kind = 'main', arrow, children, className, ...rest }: { to: string; kind?: 'main' | 'soft' | 'tint'; arrow?: boolean; children: ReactNode; className?: string } & Omit<ComponentProps<typeof Link>, 'to'>) {
  return (
    <Link to={to} className={cx('btn group max-w-full max-sm:text-balance max-sm:whitespace-normal', `btn-${kind}`, className)} {...rest}>
      {children}
      {arrow && <Arrow className="group-hover:translate-x-1 rtl:group-hover:-translate-x-1" />}
    </Link>
  );
}

export function CopyBtn({ text, label, className }: { text: string; label?: TextLike; className?: string }) {
  const l = useL();
  const [done, setDone] = useState<'' | 'ok' | 'fail'>('');
  useEffect(() => {
    if (!done) return;
    const t = setTimeout(() => setDone(''), 1600);
    return () => clearTimeout(t);
  }, [done]);
  const name = done === 'ok' ? l(['Copied', 'تم النسخ']) : done === 'fail' ? l(['Copy failed', 'تعذّر النسخ']) : l(label ?? ['Copy', 'نسخ']);
  return (
    <button
      type="button"
      className={cx(label ? 'btn btn-soft btn-sm' : 'icon-btn', className)}
      aria-label={label ? undefined : name}
      title={label ? undefined : name}
      onClick={() => {
        const ok = navigator.clipboard?.writeText(text);
        if (ok) ok.then(() => setDone('ok'), () => setDone('fail'));
        else setDone('fail');
      }}
    >
      {done === 'ok' ? <Check size={16} className="text-ok" aria-hidden="true" /> : <Copy size={16} aria-hidden="true" />}
      {label && name}
      <span className="sr-only" role="status">{done && name}</span>
    </button>
  );
}

export function LangMark({ lang, className }: { lang: 'python' | 'java'; className?: string }) {
  // Abstract marks of our own: two interlocking coils, and a rising wisp. Not the official logos.
  return lang === 'python' ? (
    <svg viewBox="0 0 24 24" className={className} aria-hidden="true" fill="none" strokeWidth="3.4" strokeLinecap="round">
      <path d="M5 12V8a4 4 0 0 1 4-4h2a4 4 0 0 1 4 4v1a3 3 0 0 1-3 3" stroke="#6d9bff" />
      <path d="M19 12v4a4 4 0 0 1-4 4h-2a4 4 0 0 1-4-4v-1a3 3 0 0 1 3-3" stroke="#55e0ea" />
    </svg>
  ) : (
    <svg viewBox="0 0 24 24" className={className} aria-hidden="true" fill="none" strokeWidth="3" strokeLinecap="round">
      <path d="M12.6 2.8c2.6 2.6-3.6 4-1.2 7.2" stroke="#ff7d86" />
      <path d="M4.5 13h12v2.6a5 5 0 0 1-5 5h-2a5 5 0 0 1-5-5V13Zm12 1h1a2.4 2.4 0 0 1 0 4.8h-1.6" stroke="#ff9d57" />
    </svg>
  );
}

export function PageHead({ tint, title, lead, children }: { tint?: Track | 'compare'; title: TextLike; lead?: TextLike; children?: ReactNode }) {
  const l = useL();
  return (
    <header data-tint={tint} className="relative isolate overflow-hidden pb-14 pt-32 md:pb-20 md:pt-44">
      <Fog />
      <div className="wrap">
        <h1 className="max-w-4xl text-[clamp(2.5rem,6.4vw,4.9rem)]">
          <Words text={l(title)} />
        </h1>
        {lead && (
          <Reveal delay={0.15}>
            <p className="mt-5 max-w-2xl text-lg text-mute md:text-xl">{l(lead)}</p>
          </Reveal>
        )}
        {children && <Reveal delay={0.25} className="mt-8">{children}</Reveal>}
      </div>
    </header>
  );
}

/** Same row of dots everywhere: an empty ring is 0 (not done), a filled bar is 1 (done). */
export function Bit({ on, className }: { on: boolean; className?: string }) {
  return (
    <span aria-hidden="true" className={cx('inline-grid h-5 w-5 place-items-center', className)}>
      <motion.span
        initial={false}
        animate={on ? { width: 5, borderRadius: 3, backgroundColor: 'var(--tint)', borderColor: 'var(--tint)' } : { width: 13, borderRadius: 9, backgroundColor: 'rgba(0,0,0,0)', borderColor: 'rgba(255,255,255,0.28)' }}
        transition={{ type: 'spring', stiffness: 420, damping: 26 }}
        className="block h-[17px] border-[2.5px]"
      />
    </span>
  );
}

export function Meter({ value, label }: { value: number; label: string }) {
  const pct = Math.round(value * 100);
  return (
    <div role="progressbar" aria-valuenow={pct} aria-valuemin={0} aria-valuemax={100} aria-label={label} className="h-1.5 w-full overflow-hidden rounded-full bg-white/10">
      <motion.div className="h-full rounded-full bg-gradient-to-r from-tint to-tint-2 rtl:bg-gradient-to-l" initial={{ width: 0 }} whileInView={{ width: `${pct}%` }} viewport={{ once: true }} transition={{ duration: 0.9, ease: [0.22, 1, 0.36, 1] }} />
    </div>
  );
}
