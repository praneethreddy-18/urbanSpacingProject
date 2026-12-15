import React, { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  AnimatePresence,
  motion,
  useMotionValue,
  useReducedMotion,
  useScroll,
  useSpring,
  useTransform,
} from 'framer-motion';
import { ArrowUpRight, Play } from 'lucide-react';
import { LUXURY_EASE } from '@/components/common/MotionReveal';

interface HeroSlide {
  id: string;
  num: string;
  eyebrow: string;
  src: string;
  mobileSrc: string;
  mobileObjectPos: string;
  alt: string;
}

const HERO_SLIDES: HeroSlide[] = [
  {
    id: 'residence',
    num: '01',
    eyebrow: 'INTERIORS  /  SPACES  /  LIFESTYLE',
    src: '/assets/interiors/hero-double-height-residence.jpg',
    mobileSrc: '/assets/interiors/hero-mobile-portrait.jpg',
    mobileObjectPos: 'object-[50%_38%]',
    alt: 'Double-height luxury residence with floor-to-ceiling windows, curved boucle sofa, and travertine stone flooring by Urban Spacing Interiors',
  },
  {
    id: 'living',
    num: '02',
    eyebrow: 'LIVING  /  COURTYARD  /  ARCHITECTURE',
    src: '/assets/interiors/contemporary-living-lounge.jpg',
    mobileSrc: '/assets/interiors/contemporary-living-lounge.jpg',
    mobileObjectPos: 'object-[62%_50%]',
    alt: 'Contemporary sunken living lounge with coffered oak ceiling and sunlit courtyard views',
  },
  {
    id: 'kitchen',
    num: '03',
    eyebrow: 'KITCHENS  /  MONOLITHIC STONE  /  CRAFT',
    src: '/assets/interiors/minimalist-modular-kitchen.jpg',
    mobileSrc: '/assets/interiors/minimalist-modular-kitchen.jpg',
    mobileObjectPos: 'object-[52%_50%]',
    alt: 'Minimalist modern modular kitchen with fluted travertine island and smoked-oak cabinetry',
  },
  {
    id: 'bedroom',
    num: '04',
    eyebrow: 'SUITES  /  MATERIALITY  /  SERENITY',
    src: '/assets/interiors/premium-master-bedroom.jpg',
    mobileSrc: '/assets/interiors/premium-master-bedroom.jpg',
    mobileObjectPos: 'object-[54%_45%]',
    alt: 'Premium master bedroom suite with fluted walnut panelling and alabaster pendant lighting',
  },
];

interface ArchitecturalHeroProps {
  onOpenConsultation: () => void;
}

export const ArchitecturalHero: React.FC<ArchitecturalHeroProps> = ({
  onOpenConsultation,
}) => {
  const heroRef = useRef<HTMLElement>(null);
  const prefersReducedMotion = useReducedMotion();
  const [slideIdx, setSlideIdx] = useState(0);
  const [autoPlay, setAutoPlay] = useState(true);

  const activeSlide = HERO_SLIDES[slideIdx];

  // Auto-advance subtly unless user selects a slide
  useEffect(() => {
    if (!autoPlay || prefersReducedMotion) return;
    const id = window.setInterval(() => {
      setSlideIdx((prev) => (prev + 1) % HERO_SLIDES.length);
    }, 6800);
    return () => window.clearInterval(id);
  }, [autoPlay, prefersReducedMotion]);

  // Phase 2: Restrained desktop mouse parallax
  const mouseX = useMotionValue(0);
  const mouseY = useMotionValue(0);
  const smoothX = useSpring(mouseX, { stiffness: 90, damping: 24, mass: 0.8 });
  const smoothY = useSpring(mouseY, { stiffness: 90, damping: 24, mass: 0.8 });

  const handleMouseMove = (e: React.MouseEvent<HTMLElement>) => {
    if (prefersReducedMotion || window.innerWidth < 1024) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const nx = (e.clientX - rect.left) / rect.width - 0.5;
    const ny = (e.clientY - rect.top) / rect.height - 0.5;
    mouseX.set(nx * -18);
    mouseY.set(ny * -12);
  };

  const handleMouseLeave = () => {
    mouseX.set(0);
    mouseY.set(0);
  };

  // Phase 3 & 4: Scroll-driven scale, text fade-out, and seamless transition
  const { scrollYProgress } = useScroll({
    target: heroRef,
    offset: ['start start', 'end start'],
  });

  const scrollBgScale = useTransform(
    scrollYProgress,
    [0, 1],
    prefersReducedMotion ? [1, 1] : [1, 1.12]
  );
  const scrollBgY = useTransform(
    scrollYProgress,
    [0, 1],
    prefersReducedMotion ? [0, 0] : [0, 72]
  );
  const contentOpacity = useTransform(
    scrollYProgress,
    [0, 0.55],
    prefersReducedMotion ? [1, 1] : [1, 0]
  );
  const contentY = useTransform(
    scrollYProgress,
    [0, 0.65],
    prefersReducedMotion ? [0, 0] : [0, -44]
  );

  const selectSlide = (idx: number) => {
    setAutoPlay(false);
    setSlideIdx(idx);
  };

  const desktopHeadlineLines = ['Spaces That', 'Reflect Your', 'Modern Living.'];

  return (
    <section
      ref={heroRef}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      className="relative min-h-[100svh] w-full overflow-hidden bg-[#141210] text-[#FAF8F5] flex flex-col justify-end md:flex-row md:items-center"
    >
      {/* ==================== BACKGROUND MEDIA ==================== */}
      {/* Desktop & Tablet (md+) Background — Unchanged */}
      <motion.div
        style={{
          scale: scrollBgScale,
          y: scrollBgY,
          x: smoothX,
          translateY: smoothY,
        }}
        className="pointer-events-none hidden md:block absolute inset-[-2%]"
      >
        <AnimatePresence mode="sync">
          <motion.div
            key={`desktop-${activeSlide.id}`}
            initial={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, scale: 1.06 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 1.15, ease: LUXURY_EASE }}
            className="absolute inset-0"
          >
            <img
              src={activeSlide.src}
              alt={activeSlide.alt}
              fetchPriority={slideIdx === 0 ? 'high' : 'auto'}
              decoding="async"
              className="h-full w-full object-cover object-center"
            />
          </motion.div>
        </AnimatePresence>
      </motion.div>

      {/* Mobile (< md) Dedicated Portrait Background */}
      <motion.div
        style={{
          scale: scrollBgScale,
        }}
        className="pointer-events-none md:hidden absolute inset-0"
      >
        <AnimatePresence mode="sync">
          <motion.div
            key={`mobile-${activeSlide.id}`}
            initial={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, scale: 1.05 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 1.0, ease: LUXURY_EASE }}
            className="absolute inset-0"
          >
            <img
              src={activeSlide.mobileSrc}
              alt={activeSlide.alt}
              fetchPriority={slideIdx === 0 ? 'high' : 'auto'}
              decoding="async"
              className={`h-full w-full object-cover ${activeSlide.mobileObjectPos}`}
            />
          </motion.div>
        </AnimatePresence>
      </motion.div>

      {/* ==================== OVERLAYS ==================== */}
      {/* Desktop Overlays — Unchanged */}
      <div
        aria-hidden="true"
        className="pointer-events-none hidden md:block absolute inset-0 bg-gradient-to-r from-[#12100E]/88 via-[#12100E]/48 to-transparent"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none hidden md:block absolute inset-0 bg-gradient-to-t from-[#12100E]/75 via-transparent to-[#12100E]/45"
      />

      {/* Mobile Dedicated Overlays: Top Safe-Area Scrim + Lower-Half Readability Gradient */}
      <div
        aria-hidden="true"
        className="pointer-events-none md:hidden absolute inset-x-0 top-0 h-28 bg-gradient-to-b from-[#110F0D]/65 via-[#110F0D]/25 to-transparent"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none md:hidden absolute inset-x-0 bottom-0 h-[62%] bg-gradient-to-t from-[#110F0D]/95 via-[#110F0D]/68 to-transparent"
      />

      {/* Subtle Architectural Arc Accent (Desktop & Tablet) */}
      <svg
        aria-hidden="true"
        viewBox="0 0 800 800"
        className="pointer-events-none hidden md:block absolute left-[10%] top-[6%] h-[86vh] w-auto opacity-25"
        fill="none"
      >
        <path
          d="M 420 20 C 160 120, 60 420, 180 760"
          stroke="url(#heroArcGrad)"
          strokeWidth="1"
        />
        <defs>
          <linearGradient id="heroArcGrad" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#E5C697" stopOpacity="0.8" />
            <stop offset="50%" stopColor="#FAF8F5" stopOpacity="0.35" />
            <stop offset="100%" stopColor="#E5C697" stopOpacity="0" />
          </linearGradient>
        </defs>
      </svg>

      {/* ==================== DESKTOP & TABLET CONTENT (md+) — UNCHANGED ==================== */}
      {/* Left Vertical Slide Indicators (01 - 04) */}
      <motion.div
        style={{ opacity: contentOpacity }}
        className="hidden md:flex flex-col gap-4 absolute left-6 lg:left-10 top-1/2 -translate-y-1/2 z-20"
        aria-label="Hero space slides"
      >
        {HERO_SLIDES.map((s, idx) => {
          const isActive = idx === slideIdx;
          return (
            <button
              key={s.id}
              type="button"
              onClick={() => selectSlide(idx)}
              aria-label={`View space ${s.num}`}
              className="group flex flex-col items-start text-left focus:outline-none"
            >
              <span
                className={`text-[11px] font-medium tracking-[0.2em] transition-colors ${
                  isActive ? 'text-[#FAF8F5]' : 'text-[#FAF8F5]/40 group-hover:text-[#FAF8F5]/80'
                }`}
              >
                {s.num}
              </span>
              <span
                className={`mt-1 h-[1.5px] transition-all duration-300 ${
                  isActive ? 'w-5 bg-[#E5C697]' : 'w-2 bg-transparent group-hover:bg-white/40'
                }`}
              />
            </button>
          );
        })}
      </motion.div>

      {/* Desktop Editorial Content */}
      <motion.div
        style={{ opacity: contentOpacity, y: contentY }}
        className="hidden md:block relative z-10 mx-auto w-full max-w-7xl px-10 pt-28 pb-24 pl-20 lg:pl-24"
      >
        <div className="max-w-xl lg:max-w-2xl">
          <motion.p
            key={`eyebrow-desktop-${activeSlide.id}`}
            initial={prefersReducedMotion ? false : { opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.65, ease: LUXURY_EASE }}
            className="text-[11px] font-medium uppercase tracking-[0.28em] text-[#E5C697]/90"
          >
            {activeSlide.eyebrow}
          </motion.p>

          <h1 className="mt-5 font-sans font-light tracking-[-0.025em] leading-[1.06] text-[clamp(2.55rem,5.4vw,4.75rem)] text-[#FAF8F5]">
            {desktopHeadlineLines.map((line, i) => (
              <span key={line} className="block overflow-hidden">
                <motion.span
                  initial={prefersReducedMotion ? false : { y: '100%', opacity: 0 }}
                  animate={{ y: 0, opacity: 1 }}
                  transition={{
                    duration: 0.8,
                    delay: 0.12 + i * 0.1,
                    ease: LUXURY_EASE,
                  }}
                  className={`block ${
                    i === 2
                      ? 'bg-gradient-to-r from-[#FAF8F5] via-[#E5C697] to-[#C9A978] bg-clip-text text-transparent font-normal'
                      : ''
                  }`}
                >
                  {line}
                </motion.span>
              </span>
            ))}
          </h1>

          <motion.p
            initial={prefersReducedMotion ? false : { opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.75, delay: 0.45, ease: LUXURY_EASE }}
            className="mt-6 max-w-md text-[15px] font-light leading-[1.7] text-[#FAF8F5]/82"
          >
            Thoughtfully designed interiors that bring together architecture, functionality and
            refined living. From the first concept to the final detail, we create spaces that feel
            uniquely yours.
          </motion.p>

          <motion.div
            initial={prefersReducedMotion ? false : { opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.75, delay: 0.58, ease: LUXURY_EASE }}
            className="mt-8 flex items-center gap-6"
          >
            <button
              type="button"
              onClick={onOpenConsultation}
              className="inline-flex min-h-[48px] items-center justify-center gap-2.5 rounded-full bg-[#E2C28E] px-7 py-3.5 text-xs font-semibold tracking-[0.06em] text-[#141210] shadow-[0_14px_34px_rgba(0,0,0,0.35)] hover:bg-[#FAF8F5] active:scale-[0.99] transition-all duration-300"
            >
              Book a Free Consultation
              <ArrowUpRight className="w-4 h-4" />
            </button>

            <Link
              to="/projects"
              className="group inline-flex min-h-[44px] items-center gap-3 text-xs font-medium tracking-[0.06em] text-[#FAF8F5]/90 hover:text-[#E5C697] transition-colors"
            >
              <span className="flex h-10 w-10 items-center justify-center rounded-full border border-white/45 bg-white/5 backdrop-blur-sm group-hover:border-[#E5C697] group-hover:bg-[#E5C697]/15 transition-all">
                <Play className="w-3.5 h-3.5 fill-current ml-0.5" />
              </span>
              Explore Our Work
            </Link>
          </motion.div>
        </div>
      </motion.div>

      {/* ==================== MOBILE DEDICATED HERO CONTENT (< md) ==================== */}
      <motion.div
        style={{ opacity: contentOpacity, y: contentY }}
        className="md:hidden relative z-10 w-full px-5 pt-24 pb-[max(4.75rem,calc(env(safe-area-inset-bottom)+4rem))]"
      >
        <div className="w-full max-w-md">
          {/* Eyebrow */}
          <motion.p
            key={`eyebrow-mobile-${activeSlide.id}`}
            initial={prefersReducedMotion ? false : { opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, ease: LUXURY_EASE }}
            className="text-[10px] font-medium uppercase tracking-[0.26em] text-[#E5C697]"
          >
            {activeSlide.eyebrow}
          </motion.p>

          {/* Balanced Lower-Left Mobile Headline */}
          <h1 className="mt-2.5 font-sans font-light tracking-[-0.02em] leading-[1.08] text-[clamp(1.9rem,8.4vw,2.65rem)] text-[#FAF8F5]">
            <span className="block overflow-hidden">
              <motion.span
                initial={prefersReducedMotion ? false : { y: '100%', opacity: 0 }}
                animate={{ y: 0, opacity: 1 }}
                transition={{ duration: 0.75, delay: 0.1, ease: LUXURY_EASE }}
                className="block"
              >
                Spaces That Reflect
              </motion.span>
            </span>
            <span className="block overflow-hidden">
              <motion.span
                initial={prefersReducedMotion ? false : { y: '100%', opacity: 0 }}
                animate={{ y: 0, opacity: 1 }}
                transition={{ duration: 0.75, delay: 0.2, ease: LUXURY_EASE }}
                className="block font-normal text-[#E5C697]"
              >
                Your Lifestyle.
              </motion.span>
            </span>
          </h1>

          {/* Concise Supporting Description */}
          <motion.p
            initial={prefersReducedMotion ? false : { opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, delay: 0.34, ease: LUXURY_EASE }}
            className="mt-3 max-w-[330px] text-[13.5px] font-light leading-[1.6] text-[#FAF8F5]/85"
          >
            Thoughtfully designed interiors that bring together architecture, functionality and
            refined living.
          </motion.p>

          {/* Full-Width Thumb-Friendly Primary CTA */}
          <motion.div
            initial={prefersReducedMotion ? false : { opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, delay: 0.46, ease: LUXURY_EASE }}
            className="mt-5 space-y-3.5"
          >
            <button
              type="button"
              onClick={onOpenConsultation}
              className="flex w-full min-h-[50px] items-center justify-center gap-2 rounded-full bg-[#E2C28E] px-6 py-3.5 text-xs font-semibold uppercase tracking-[0.14em] text-[#141210] shadow-[0_12px_28px_rgba(0,0,0,0.45)] active:scale-[0.985] transition-transform"
            >
              Book a Free Consultation
              <ArrowUpRight className="w-4 h-4" />
            </button>

            {/* Secondary CTA + Subtle Pagination Dots (Right-padded away from WhatsApp button) */}
            <div className="flex items-center justify-between gap-3 pr-14">
              <Link
                to="/projects"
                className="group inline-flex min-h-[40px] items-center gap-2.5 text-xs font-medium tracking-[0.06em] text-[#FAF8F5]/90 hover:text-[#E5C697] transition-colors"
              >
                <span className="flex h-8 w-8 items-center justify-center rounded-full border border-white/40 bg-white/5 backdrop-blur-sm">
                  <Play className="w-3 h-3 fill-current ml-0.5" />
                </span>
                Explore Our Work
              </Link>

              {/* Minimal Pagination Dots (Mobile Only) */}
              <div className="flex items-center gap-1.5" role="tablist" aria-label="Hero space slides">
                {HERO_SLIDES.map((s, idx) => {
                  const isActive = idx === slideIdx;
                  return (
                    <button
                      key={s.id}
                      type="button"
                      role="tab"
                      aria-selected={isActive}
                      aria-label={`Slide ${s.num}`}
                      onClick={() => selectSlide(idx)}
                      className={`h-1.5 rounded-full transition-all duration-300 ${
                        isActive ? 'w-5 bg-[#E5C697]' : 'w-1.5 bg-white/35'
                      }`}
                    />
                  );
                })}
              </div>
            </div>
          </motion.div>
        </div>

        {/* Minimal Mobile Scroll Indicator (Bottom-Left) */}
        <div className="pointer-events-none mt-4 flex items-center gap-2 text-[10px] tracking-[0.16em] uppercase text-[#FAF8F5]/65">
          <span className="flex h-5 w-3 items-start justify-center rounded-full border border-white/35 p-0.5">
            <motion.span
              animate={prefersReducedMotion ? undefined : { y: [0, 5, 0] }}
              transition={{ duration: 1.8, repeat: Infinity, ease: 'easeInOut' }}
              className="h-1 w-0.5 rounded-full bg-[#E5C697]"
            />
          </span>
          <span>Scroll</span>
        </div>
      </motion.div>

      {/* Bottom-Left Desktop Scroll Indicator */}
      <motion.div
        style={{ opacity: contentOpacity }}
        initial={prefersReducedMotion ? false : { opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 0.8, delay: 0.85 }}
        className="pointer-events-none hidden md:flex items-center gap-3 absolute bottom-7 left-6 lg:left-10 z-20 text-[11px] tracking-[0.14em] text-[#FAF8F5]/75"
      >
        <span className="flex h-7 w-4 items-start justify-center rounded-full border border-white/45 p-1">
          <motion.span
            animate={prefersReducedMotion ? undefined : { y: [0, 8, 0] }}
            transition={{ duration: 1.8, repeat: Infinity, ease: 'easeInOut' }}
            className="h-1.5 w-0.5 rounded-full bg-[#E5C697]"
          />
        </span>
        <span>Scroll to Explore</span>
      </motion.div>

      {/* Smooth Bottom Gradient Blend into Next Section */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute bottom-0 left-0 right-0 h-20 bg-gradient-to-t from-[#141210]/60 to-transparent"
      />
    </section>
  );
};
