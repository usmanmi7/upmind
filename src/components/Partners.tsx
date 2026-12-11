'use client';

/**
 * Partners
 * ---------
 * Endless logo marquee for the "Trusted by teams at" strip.
 *
 * Implementation notes:
 *  - Track is duplicated ([...partners, ...partners]) so the visible row
 *    always has a seamless neighbor as it scrolls.
 *  - Animation is driven by GSAP (not CSS keyframes) so it stays perfectly
 *    smooth and in sync with the Lenis / ScrollTrigger setup elsewhere on
 *    the page. A CSS keyframe marquee can stutter when the browser throttles
 *    RAF in background tabs; GSAP's ticker keeps this buttery.
 *  - We measure the natural width of ONE copy of the list, then tween x
 *    from 0 → -thatWidth with `repeat: -1, ease: 'none'`. The duplicated
 *    copy takes the original's place at the exact moment the loop resets,
 *    so there is zero visible jump.
 *  - Pauses on hover. Honors prefers-reduced-motion (renders static row).
 *  - Refreshes the width measurement on window resize / font load so the
 *    seam never drifts.
 */

import { useEffect, useRef } from 'react';
import { gsap } from 'gsap';

// ─── Inline SVG wordmarks ───────────────────────────────────────────────────
// Clean monogram + wordmark style, self-contained, no external image deps.

function Wordmark({ mono, name, color = '#3B82F6' }: { mono: string; name: string; color?: string }) {
  return (
    <svg viewBox="0 0 200 80" className="h-10 sm:h-12 lg:h-14 w-auto" aria-label={name} role="img">
      <g transform="translate(28, 40)">
        <rect x="-16" y="-16" width="32" height="32" rx="8" fill="none" stroke={color} strokeWidth="1.5" />
        <text
          x="0"
          y="6"
          textAnchor="middle"
          fontFamily="Inter, sans-serif"
          fontWeight="700"
          fontSize="16"
          fill="#FFFFFF"
        >
          {mono}
        </text>
      </g>
      <text
        x="58"
        y="48"
        fontFamily="Inter, sans-serif"
        fontWeight="700"
        fontSize="20"
        fill="#FFFFFF"
        letterSpacing="0.5"
      >
        {name}
      </text>
    </svg>
  );
}

const partners = [
  { name: 'Cactus', Logo: () => <Wordmark mono="C" name="Cactus" /> },
  { name: 'Vision', Logo: () => <Wordmark mono="V" name="Vision" color="#93C5FD" /> },
  { name: 'Greenish', Logo: () => <Wordmark mono="G" name="Greenish" /> },
  { name: 'Umbrella', Logo: () => <Wordmark mono="U" name="Umbrella" color="#93C5FD" /> },
  { name: 'Network', Logo: () => <Wordmark mono="N" name="Network" /> },
  { name: 'Leaf Labs', Logo: () => <Wordmark mono="L" name="Leaf Labs" color="#93C5FD" /> },
];

// Duplicate the list so the track can scroll infinitely with no visible jump.
const track = [...partners, ...partners];

export default function Partners() {
  const trackRef = useRef<HTMLDivElement>(null);
  const wrapRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const trackEl = trackRef.current;
    const wrapEl = wrapRef.current;
    if (!trackEl || !wrapEl) return;

    // Reduced motion → render static row, no animation.
    const prefersReducedMotion = window.matchMedia(
      '(prefers-reduced-motion: reduce)'
    ).matches;
    if (prefersReducedMotion) return;

    // Measure ONE copy of the list (total width ÷ 2 because we duplicated).
    // We use scrollWidth / 2 instead of getBoundingClientRect on a child
    // because the track is `w-max` and includes both copies.
    const measureAndRun = () => {
      const oneCopyWidth = trackEl.scrollWidth / 2;
      if (!oneCopyWidth || oneCopyWidth <= 0) return;

      // Kill any prior tween so resize doesn't stack tweens.
      gsap.killTweensOf(trackEl);

      // Reset to start so a re-measure never drifts the seam.
      gsap.set(trackEl, { x: 0 });

      // ~25s for one full cycle. Linear ease = perfect loop.
      // Slower = more elegant; faster = more energetic. Tune to taste.
      const duration = 30;

      gsap.to(trackEl, {
        x: -oneCopyWidth,
        duration,
        ease: 'none',
        repeat: -1,
      });
    };

    // Initial run — wait a frame so layout / fonts are settled.
    const raf = requestAnimationFrame(measureAndRun);

    // Re-measure on resize so the seam stays perfect across breakpoints.
    const onResize = () => {
      gsap.killTweensOf(trackEl);
      measureAndRun();
    };
    window.addEventListener('resize', onResize);

    // Re-measure once webfonts finish loading (logos shift width slightly).
    if (document.fonts && 'ready' in document.fonts) {
      document.fonts.ready.then(measureAndRun);
    }

    // Pause on hover, resume on leave — smooth ease in/out.
    const pauseTween = () => gsap.to(trackEl, { timeScale: 0, duration: 0.4, overwrite: 'auto' });
    const resumeTween = () => gsap.to(trackEl, { timeScale: 1, duration: 0.4, overwrite: 'auto' });
    wrapEl.addEventListener('mouseenter', pauseTween);
    wrapEl.addEventListener('mouseleave', resumeTween);

    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener('resize', onResize);
      wrapEl.removeEventListener('mouseenter', pauseTween);
      wrapEl.removeEventListener('mouseleave', resumeTween);
      gsap.killTweensOf(trackEl);
    };
  }, []);

  return (
    <section className="bg-[#0F1B3D] py-12 sm:py-16 border-t border-white/5 overflow-hidden">
      <div className="max-w-[85rem] mx-auto px-4 sm:px-6 lg:px-8">
        <p
          className="text-center text-white/40 text-xs sm:text-sm font-semibold tracking-[0.2em] uppercase mb-8"
          data-reveal="fade"
        >
          Trusted by teams at
        </p>
      </div>

      {/* Marquee container with fade edges */}
      <div
        ref={wrapRef}
        className="relative w-full"
      >
        {/* Left fade */}
        <div
          className="pointer-events-none absolute left-0 top-0 bottom-0 z-10 w-16 sm:w-32 lg:w-48"
          style={{
            background:
              'linear-gradient(to right, #0F1B3D 0%, rgba(15,27,61,0.85) 40%, rgba(15,27,61,0) 100%)',
          }}
        />
        {/* Right fade */}
        <div
          className="pointer-events-none absolute right-0 top-0 bottom-0 z-10 w-16 sm:w-32 lg:w-48"
          style={{
            background:
              'linear-gradient(to left, #0F1B3D 0%, rgba(15,27,61,0.85) 40%, rgba(15,27,61,0) 100%)',
          }}
        />

        {/* Scrolling track — GSAP drives the x transform */}
        <div
          ref={trackRef}
          className="flex w-max will-change-transform"
        >
          {track.map((partner, i) => {
            const Logo = partner.Logo;
            return (
              <div
                key={`${partner.name}-${i}`}
                className="flex items-center justify-center shrink-0 px-2 sm:px-3 lg:px-4"
              >
                <div className="opacity-60 hover:opacity-100 transition-opacity duration-300">
                  <Logo />
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
