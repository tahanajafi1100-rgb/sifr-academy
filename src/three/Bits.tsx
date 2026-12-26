import { type MotionValue, useMotionValueEvent, useReducedMotion } from 'motion/react';
import { useEffect, useRef, useState } from 'react';
import { useLang } from '../lib/i18n.tsx';
import { Logo, cx } from '../ui/kit.tsx';
import { type BitsScene, createBits } from './bits.ts';

/** Canvas for the story scene. Decorative: everything it shows is also said in the text beside it. */
export default function Bits({ progress }: { progress: MotionValue<number> }) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const scene = useRef<BitsScene | null>(null);
  const calm = !!useReducedMotion();
  const rtl = useLang() === 'ar';
  const [state, setState] = useState<'wait' | 'on' | 'off'>('wait');
  const [fade, setFade] = useState(false);

  // Hold each object for a while around its chapter, and move in between.
  const eased = (p: number) => {
    const i = Math.floor(p);
    const f = Math.min(1, Math.max(0, (p - i - 0.22) / 0.56));
    return Math.min(5, Math.max(0, i + f));
  };

  useEffect(() => {
    const c = canvas.current;
    if (!c) return;
    let s: BitsScene;
    try {
      s = createBits(c, { calm, small: window.innerWidth < 900, onLost: () => setState('off') });
    } catch {
      setState('off'); // no WebGL: the still picture below takes over
      return;
    }
    scene.current = s;
    s.progress(calm ? Math.round(progress.get()) : eased(progress.get()));
    setState('on');
    let seen = false;
    const go = () => s.run(seen && !document.hidden);
    const io = new IntersectionObserver(([e]) => {
      seen = !!e?.isIntersecting;
      go();
    });
    io.observe(c);
    document.addEventListener('visibilitychange', go);
    const move = (e: PointerEvent) => {
      if (e.pointerType !== 'mouse') return;
      const r = c.getBoundingClientRect();
      s.pointer(((e.clientX - r.left) / r.width) * 2 - 1, -(((e.clientY - r.top) / r.height) * 2 - 1), e.clientY <= r.bottom);
    };
    const leave = () => s.pointer(0, 0, false);
    window.addEventListener('pointermove', move, { passive: true });
    document.documentElement.addEventListener('pointerleave', leave);
    return () => {
      io.disconnect();
      document.removeEventListener('visibilitychange', go);
      window.removeEventListener('pointermove', move);
      document.documentElement.removeEventListener('pointerleave', leave);
      scene.current = null;
      s.dispose();
    };
  }, [calm, progress]);

  useEffect(() => {
    scene.current?.rtl(rtl);
  }, [rtl, state]);

  const at = useRef(0);
  useMotionValueEvent(progress, 'change', (p) => {
    if (!calm) {
      scene.current?.progress(eased(p));
      return;
    }
    // Reduced motion: no flying cubes. The picture fades out and the next one fades in.
    const n = Math.round(p);
    if (n === at.current) return;
    at.current = n;
    setFade(true);
    setTimeout(() => {
      scene.current?.progress(at.current);
      setFade(false);
    }, 220);
  });

  return (
    <div aria-hidden="true" className="absolute inset-0">
      <canvas ref={canvas} className={cx('h-full w-full transition-opacity duration-300', state === 'on' && !fade ? 'opacity-100' : 'opacity-0')} />
      {state === 'off' && <Logo className="absolute end-[14%] top-1/2 h-[46vh] w-auto -translate-y-1/2 max-lg:end-1/2 max-lg:top-[30%] max-lg:h-[32vh] ltr:max-lg:translate-x-1/2 rtl:max-lg:-translate-x-1/2" />}
    </div>
  );
}
