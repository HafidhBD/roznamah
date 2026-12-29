'use client';

import Link from 'next/link';
import { useEffect, useRef, useState } from 'react';
import { cx, focusRing } from '@/components/ui';

/**
 * Every hero photo, already framed and tinted (rounded card, purple wash, raised tab). Any photo fits any
 * column: big and small columns share one aspect ratio. Add a file to public/hero/photos and list it here
 * to put it in the rotation; the first four open in the four columns.
 */
export const HERO_PHOTOS = ['/hero/photos/01.webp', '/hero/photos/02.webp', '/hero/photos/03.webp', '/hero/photos/04.webp'];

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

export type HeroLabels = { title: string; cta: string; open: string; logo: string; year: string };

export function HeroStage({ labels }: { labels: HeroLabels }) {
  const root = useRef<HTMLElement>(null);
  const [slots, setSlots] = useState<Slot[]>(() =>
    SLOTS.map((_, i) => ({ cur: HERO_PHOTOS[i % HERO_PHOTOS.length], prev: null, n: 0 })),
  );
  const slotsRef = useRef(slots);
  slotsRef.current = slots;
  const hovered = useRef(new Set<number>());

  // Rotation: one column at a time, the next photo preloaded before it is revealed. Paused off-screen, in a
  // hidden tab, on the hovered column, and never started when the visitor prefers less motion.
  useEffect(() => {
    const el = root.current;
    if (!el || HERO_PHOTOS.length < 2) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    let visible = true;
    const io = new IntersectionObserver(([e]) => (visible = e.isIntersecting));
    io.observe(el);
    let turn = 0;
    let pointer = SLOTS.length % HERO_PHOTOS.length;
    let alive = true;
    const tick = () => {
      if (!visible || document.hidden) return;
      const slot = ORDER[turn % ORDER.length];
      turn++;
      if (hovered.current.has(slot)) return;
      const showing = new Set(slotsRef.current.map((s) => s.cur));
      // The next photo not on screen. With no more photos than columns there is none: the column takes the
      // photo of the column that changes after it, so the photos pass from column to column.
      let next = slotsRef.current[ORDER[turn % ORDER.length]].cur;
      for (let k = 0; k < HERO_PHOTOS.length; k++) {
        const cand = HERO_PHOTOS[(pointer + k) % HERO_PHOTOS.length];
        if (!showing.has(cand)) {
          next = cand;
          pointer = (pointer + k + 1) % HERO_PHOTOS.length;
          break;
        }
      }
      if (next === slotsRef.current[slot].cur) return;
      const img = new Image();
      img.onload = () => {
        if (!alive) return;
        setSlots((all) => all.map((s, i) => (i === slot ? { cur: next, prev: s.cur, n: s.n + 1 } : s)));
      };
      img.src = next;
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
    <section ref={root} aria-labelledby="hero-title" data-testid="hero" className="rz-hero">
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
                  {s.prev && <img className="rz-col__img rz-col__img--out" key={`p${s.n}`} src={s.prev} alt="" />}
                  <img
                    className={cx('rz-col__img', s.n > 0 && 'rz-col__img--in')}
                    key={`c${s.n}`}
                    src={s.cur}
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
            <img className="rz-hero__ribbon rz-reveal-ribbon" src="/hero/ribbon.webp" alt="" width={2000} height={349} />
            <span className="rz-hero__sheen rz-hero__sheen--ribbon rz-reveal-ribbon" />
            <img
              className="rz-hero__year"
              src="/hero/year-2027.webp"
              alt={labels.year}
              width={2000}
              height={609}
              data-testid="hero-year"
            />
            <span className="rz-hero__sheen rz-hero__sheen--year" />
            <img
              className="rz-hero__ribbon rz-hero__ribbon--front rz-reveal-ribbon"
              src="/hero/ribbon-front.webp"
              alt=""
              width={2000}
              height={349}
            />
            <span className="rz-hero__sheen rz-hero__sheen--front rz-reveal-ribbon" />
          </div>
        </div>
      </div>

      <div className="rz-hero__actions">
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
