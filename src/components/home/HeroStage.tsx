'use client';

import Link from 'next/link';
import { useEffect, useRef, useState } from 'react';
import { cx, focusRing } from '@/components/ui';
import { HERO_PHOTOS, HERO_SIZES, heroSrcSet, takeNext } from '@/lib/hero-photos';

/** The four columns, placed on the 2000×789 artboard of the reference design (lengths in cqw of the stage). */
const SLOTS = [
  { id: 'lb', size: 'big' },
  { id: 'ls', size: 'small' },
  { id: 'rs', size: 'small' },
  { id: 'rb', size: 'big' },
] as const;
/** Which column changes next: outer left, outer right, inner left, inner right, so the sides alternate. */
const ORDER = [0, 3, 1, 2];
/** One column changes every STEP ms, so each column holds a photo for 4 × STEP. */
const STEP = 2800;

type Slot = { cur: string; prev: string | null; n: number };

export type HeroLabels = {
  title: string;
  cta: string;
  open: string;
  logo: string;
  year: string;
};
/** The ready-made calendar's button: what it says, what the file is, and where it is. */
export type HeroAnnual = { label: string; note: string; href: string };

export function HeroStage({ labels, annual }: { labels: HeroLabels; annual: HeroAnnual | null }) {
  const root = useRef<HTMLElement>(null);
  const [slots, setSlots] = useState<Slot[]>(() =>
    SLOTS.map((_, i) => ({ cur: HERO_PHOTOS[i].src, prev: null, n: 0 })),
  );
  const hovered = useRef(new Set<number>());

  // Rotation: one column at a time, the next photo preloaded before it is revealed. Paused off-screen, in a
  // hidden tab, on the hovered column, and never started when the visitor prefers less motion.
  useEffect(() => {
    const el = root.current;
    if (!el || HERO_PHOTOS.length <= SLOTS.length) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    let visible = true;
    const io = new IntersectionObserver(([e]) => {
      visible = e.isIntersecting;
      // Every loop in the scene stops with it, so reading further down the page costs nothing.
      el.toggleAttribute('data-offscreen', !visible);
    });
    io.observe(el);
    let turn = 0;
    // The photos not on screen, in the order they come round; the first four open in the columns.
    const queue = HERO_PHOTOS.slice(SLOTS.length);
    const onScreen = HERO_PHOTOS.slice(0, SLOTS.length);
    let alive = true;
    const tick = () => {
      if (!visible || document.hidden) return;
      const slot = ORDER[turn % ORDER.length];
      turn++;
      if (hovered.current.has(slot)) return;
      const photo = takeNext(queue, onScreen[slot], SLOTS[slot].size === 'big');
      if (!photo) return;
      onScreen[slot] = photo;
      const next = photo.src;
      const img = new Image();
      img.sizes = HERO_SIZES;
      img.srcset = heroSrcSet(next);
      img.src = next;
      // Decoded off the main thread first, so the change never stalls a scroll.
      img.decode().then(
        () => {
          if (alive) setSlots((all) => all.map((s, i) => (i === slot ? { cur: next, prev: s.cur, n: s.n + 1 } : s)));
        },
        () => {},
      );
    };
    const timer = window.setInterval(tick, STEP);
    return () => {
      alive = false;
      window.clearInterval(timer);
      io.disconnect();
    };
  }, []);

  // Depth: the columns, the year and the logo drift against the pointer at different depths. Fine pointers
  // only, and only when motion is welcome.
  useEffect(() => {
    const el = root.current;
    if (!el) return;
    if (!window.matchMedia('(pointer: fine) and (prefers-reduced-motion: no-preference)').matches) return;
    let tx = 0;
    let ty = 0;
    let x = 0;
    let y = 0;
    let raf = 0;
    const step = () => {
      x += (tx - x) * 0.07;
      y += (ty - y) * 0.07;
      el.style.setProperty('--mx', x.toFixed(4));
      el.style.setProperty('--my', y.toFixed(4));
      raf = Math.abs(tx - x) + Math.abs(ty - y) > 0.0005 ? requestAnimationFrame(step) : 0;
    };
    const kick = () => {
      if (!raf) raf = requestAnimationFrame(step);
    };
    const move = (e: PointerEvent) => {
      const r = el.getBoundingClientRect();
      tx = Math.max(-1, Math.min(1, ((e.clientX - r.left) / r.width) * 2 - 1));
      ty = Math.max(-1, Math.min(1, ((e.clientY - r.top) / r.height) * 2 - 1));
      kick();
    };
    const leave = () => {
      tx = 0;
      ty = 0;
      kick();
    };
    el.addEventListener('pointermove', move);
    el.addEventListener('pointerleave', leave);
    return () => {
      el.removeEventListener('pointermove', move);
      el.removeEventListener('pointerleave', leave);
      cancelAnimationFrame(raf);
    };
  }, []);

  return (
    <section
      ref={root}
      aria-labelledby="hero-title"
      data-testid="hero"
      data-annual={annual ? true : undefined}
      className="rz-hero"
    >
      <h1 id="hero-title" className="sr-only">
        {labels.title}
      </h1>
      <div className="rz-hero__logo">
        <img src="/hero/alhay-yuhayik.png" alt={labels.logo} width={423} height={216} data-testid="hero-logo" />
      </div>

      <div className="rz-hero__stage" aria-hidden>
        {SLOTS.map((slot, i) => {
          const s = slots[i];
          return (
            <div
              key={slot.id}
              className={`rz-col rz-col--${slot.id}`}
              data-testid="hero-photo"
              onPointerEnter={() => hovered.current.add(i)}
              onPointerLeave={() => hovered.current.delete(i)}
            >
              <div className="rz-col__float">
                <div className={`rz-col__frame rz-col__frame--${slot.size}`}>
                  {s.prev && (
                    <img
                      className="rz-col__img rz-col__img--out"
                      key={`p${s.n}`}
                      src={s.prev}
                      srcSet={heroSrcSet(s.prev)}
                      sizes={HERO_SIZES}
                      alt=""
                    />
                  )}
                  <img
                    className={cx('rz-col__img', s.n > 0 && 'rz-col__img--in')}
                    key={`c${s.n}`}
                    src={s.cur}
                    srcSet={heroSrcSet(s.cur)}
                    sizes={HERO_SIZES}
                    alt=""
                    data-src={s.cur}
                  />
                </div>
              </div>
            </div>
          );
        })}

        <div className="rz-hero__center">
          <div className="rz-hero__wave">
            <img
              className="rz-hero__ribbon rz-reveal-ribbon"
              src="/hero/ribbon.webp"
              srcSet="/hero/ribbon-1100.webp 1100w, /hero/ribbon.webp 2000w"
              sizes="(max-width: 47.99rem) 360px, 100vw"
              alt=""
              width={2000}
              height={349}
            />
            <span className="rz-hero__sheen rz-hero__sheen--ribbon rz-reveal-ribbon" />
            <img
              className="rz-hero__year"
              src="/hero/year-2027.webp"
              srcSet="/hero/year-2027-900.webp 900w, /hero/year-2027.webp 2000w"
              sizes="(max-width: 47.99rem) 300px, 46vw"
              fetchPriority="high"
              alt={labels.year}
              width={2000}
              height={609}
              data-testid="hero-year"
            />
            <span className="rz-hero__sheen rz-hero__sheen--year" />
            <img
              className="rz-hero__ribbon rz-hero__ribbon--front rz-reveal-ribbon"
              src="/hero/ribbon.webp"
              srcSet="/hero/ribbon-1100.webp 1100w, /hero/ribbon.webp 2000w"
              sizes="(max-width: 47.99rem) 360px, 100vw"
              alt=""
              width={2000}
              height={349}
            />
            <span className="rz-hero__sheen rz-hero__sheen--front rz-reveal-ribbon" />
          </div>
        </div>
      </div>

      <div className="rz-hero__actions">
        {annual && (
          <a
            href={annual.href}
            download
            data-testid="hero-annual"
            className={cx('rz-hero__btn rz-hero__btn--annual', focusRing)}
          >
            <svg
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth={1.75}
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden
            >
              <path d="M12 15V3" />
              <path d="m7 10 5 5 5-5" />
              <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
            </svg>
            <span>
              <strong>{annual.label}</strong>
              <small>{annual.note}</small>
            </span>
          </a>
        )}
        <Link href="#plan" data-testid="hero-cta" className={cx('rz-hero__btn', focusRing)}>
          {labels.cta}
        </Link>
        <Link href="/calendar" data-testid="hero-open" className={cx('rz-hero__btn', focusRing)}>
          {labels.open}
        </Link>
      </div>
    </section>
  );
}
