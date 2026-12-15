import React, { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { ArrowRight, ChevronDown, PhoneCall, Sparkles } from 'lucide-react';

gsap.registerPlugin(ScrollTrigger);

const MASTER_HERO_IMAGE = '/images/services/3d-visualisations.jpg';

interface ImageLayerSpec {
  id: string;
  orderLabel: string;
  serviceTitle: string;
  layerSubtitle: string;
  slug: string;
  /** CSS clip-path inset covering an exact horizontal architectural band of the 16:9 master image */
  clipPath: string;
  /** Initial 3D exploded state transforms */
  explodedY: number;
  explodedZ: number;
  explodedRotateX: number;
  explodedScale: number;
  /** Timeline start offset (0..0.65) for staggered architectural assembly */
  staggerStart: number;
}

const IMAGE_LAYERS: ImageLayerSpec[] = [
  {
    id: 'false-ceiling',
    orderLabel: '01',
    serviceTitle: 'False Ceiling Designs',
    layerSubtitle: 'Gypsum false ceiling, warm LED strip coves & chandelier drops',
    slug: 'false-ceiling-designs',
    clipPath: 'inset(0% 0% 73% 0% round 14px)',
    explodedY: -120,
    explodedZ: 60,
    explodedRotateX: 11,
    explodedScale: 0.94,
    staggerStart: 0.18,
  },
  {
    id: 'visualisations',
    orderLabel: '02',
    serviceTitle: '3D Visualisations',
    layerSubtitle: 'Fluted walnut wall panels, brass inlays & sunlit curtain architecture',
    slug: '3d-visualisations',
    clipPath: 'inset(26.6% 0% 45% 0% round 12px)',
    explodedY: -56,
    explodedZ: 24,
    explodedRotateX: 7,
    explodedScale: 0.965,
    staggerStart: 0.12,
  },
  {
    id: 'furniture-layouts',
    orderLabel: '03',
    serviceTitle: 'Furniture Layouts',
    layerSubtitle: 'Curved bouclé sofa, accent lounge chair & marble dining suite',
    slug: 'furniture-layouts',
    clipPath: 'inset(54.6% 0% 24% 0% round 12px)',
    explodedY: 0,
    explodedZ: 88,
    explodedRotateX: 4,
    explodedScale: 0.99,
    staggerStart: 0.08,
  },
  {
    id: 'production-drawings',
    orderLabel: '04',
    serviceTitle: 'Production Drawings',
    layerSubtitle: 'Precision credenza millwork, coffee table & spatial alignments',
    slug: 'production-drawings',
    clipPath: 'inset(75.6% 0% 11.5% 0% round 12px)',
    explodedY: 58,
    explodedZ: 42,
    explodedRotateX: 8,
    explodedScale: 0.96,
    staggerStart: 0.04,
  },
  {
    id: 'floor-plans',
    orderLabel: '05',
    serviceTitle: 'Floor Plans',
    layerSubtitle: 'Botticino marble flooring foundation & room circulation footprint',
    slug: 'floor-plans',
    clipPath: 'inset(88.1% 0% 0% 0% round 14px)',
    explodedY: 118,
    explodedZ: 10,
    explodedRotateX: 12,
    explodedScale: 0.93,
    staggerStart: 0.0,
  },
];

interface ScrollHero3DProps {
  onOpenCallbackModal?: () => void;
}

export const ScrollHero3D: React.FC<ScrollHero3DProps> = ({ onOpenCallbackModal }) => {
  const heroPinRef = useRef<HTMLElement>(null);
  const stageZoomRef = useRef<HTMLDivElement>(null);
  const fullMasterOverlayRef = useRef<HTMLImageElement>(null);
  const ambientGlowRef = useRef<HTMLDivElement>(null);
  const progressBarRef = useRef<HTMLDivElement>(null);
  const scrollCueRef = useRef<HTMLDivElement>(null);
  const layerRefs = useRef<(HTMLDivElement | null)[]>([]);
  const outlineRefs = useRef<(HTMLDivElement | null)[]>([]);

  const [percentUI, setPercentUI] = useState(0);
  const [hoveredLayerId, setHoveredLayerId] = useState<string | null>(null);
  const [mobileExploded, setMobileExploded] = useState(false);

  const handleMasterImageLoad = () => {
    ScrollTrigger.refresh();
  };

  useEffect(() => {
    const heroEl = heroPinRef.current;
    if (!heroEl) return;

    const mm = gsap.matchMedia();

    // Desktop & Tablet: True GSAP ScrollTrigger Pinned Scroll-Synchronized Assembly
    mm.add('(min-width: 768px) and (prefers-reduced-motion: no-preference)', () => {
      // Set explicit exploded initial state immediately
      IMAGE_LAYERS.forEach((layer, idx) => {
        const el = layerRefs.current[idx];
        const outlineEl = outlineRefs.current[idx];
        if (el) {
          gsap.set(el, {
            y: layer.explodedY,
            z: layer.explodedZ,
            rotationX: layer.explodedRotateX,
            scale: layer.explodedScale,
            transformOrigin: 'center center',
            force3D: true,
          });
        }
        if (outlineEl) {
          gsap.set(outlineEl, { opacity: 0.85 });
        }
      });

      if (stageZoomRef.current) {
        gsap.set(stageZoomRef.current, { scale: 0.96, force3D: true });
      }
      if (fullMasterOverlayRef.current) {
        gsap.set(fullMasterOverlayRef.current, { opacity: 0 });
      }
      if (ambientGlowRef.current) {
        gsap.set(ambientGlowRef.current, { opacity: 0.35, scale: 0.9 });
      }

      const tl = gsap.timeline({
        scrollTrigger: {
          trigger: heroEl,
          pin: true,
          pinSpacing: true,
          start: 'top top',
          end: () => `+=${Math.min(2100, Math.max(1550, Math.round(window.innerHeight * 2.0)))}`,
          scrub: 1,
          anticipatePin: 1,
          invalidateOnRefresh: true,
          onUpdate: (self) => {
            const nextPct = Math.round(self.progress * 100);
            setPercentUI((prev) => (prev !== nextPct ? nextPct : prev));
          },
        },
      });

      // Animate all 5 clipped photorealistic layers cleanly into unified alignment
      IMAGE_LAYERS.forEach((layer, idx) => {
        const el = layerRefs.current[idx];
        const outlineEl = outlineRefs.current[idx];
        if (el) {
          tl.to(
            el,
            {
              y: 0,
              z: 0,
              rotationX: 0,
              scale: 1,
              ease: 'power2.out',
              duration: 0.72,
            },
            layer.staggerStart
          );
        }
        if (outlineEl) {
          tl.to(
            outlineEl,
            {
              opacity: 0,
              ease: 'power1.out',
              duration: 0.35,
            },
            0.55
          );
        }
      });

      // Subtle camera zoom & warm studio lighting transition as room completes
      if (stageZoomRef.current) {
        tl.to(
          stageZoomRef.current,
          {
            scale: 1.03,
            ease: 'power1.inOut',
            duration: 1,
          },
          0
        );
      }

      if (ambientGlowRef.current) {
        tl.to(
          ambientGlowRef.current,
          {
            opacity: 0.85,
            scale: 1.08,
            ease: 'power1.inOut',
            duration: 0.8,
          },
          0.2
        );
      }

      // Seamless full-frame master photograph crossfade at final assembly (82% -> 100%)
      if (fullMasterOverlayRef.current) {
        tl.to(
          fullMasterOverlayRef.current,
          {
            opacity: 1,
            ease: 'none',
            duration: 0.18,
          },
          0.82
        );
      }

      if (progressBarRef.current) {
        tl.fromTo(
          progressBarRef.current,
          { scaleX: 0 },
          { scaleX: 1, ease: 'none', duration: 1 },
          0
        );
      }

      if (scrollCueRef.current) {
        tl.to(
          scrollCueRef.current,
          {
            opacity: 0,
            y: 8,
            duration: 0.15,
            ease: 'power2.out',
          },
          0.02
        );
      }
    });

    // Reduced-motion fallback: show clean assembled interior photograph immediately
    mm.add('(prefers-reduced-motion: reduce)', () => {
      setPercentUI(100);
      IMAGE_LAYERS.forEach((_, idx) => {
        const el = layerRefs.current[idx];
        const outlineEl = outlineRefs.current[idx];
        if (el) gsap.set(el, { y: 0, z: 0, rotationX: 0, scale: 1 });
        if (outlineEl) gsap.set(outlineEl, { opacity: 0 });
      });
      if (fullMasterOverlayRef.current) {
        gsap.set(fullMasterOverlayRef.current, { opacity: 1 });
      }
    });

    return () => {
      mm.revert();
    };
  }, []);

  const activeIndexByScroll = Math.min(
    IMAGE_LAYERS.length - 1,
    Math.floor((percentUI / 100) * IMAGE_LAYERS.length)
  );
  const activeLayerId =
    hoveredLayerId ?? IMAGE_LAYERS[IMAGE_LAYERS.length - 1 - activeIndexByScroll]?.id ?? 'floor-plans';

  return (
    <section
      ref={heroPinRef}
      className="relative min-h-[100dvh] w-full overflow-hidden bg-gradient-to-b from-[#11100F] via-[#171513] to-[#11100F] text-[#FAF8F5] flex flex-col justify-between"
    >
      {/* Warm Charcoal & Champagne Studio Lighting Backdrop */}
      <div className="pointer-events-none absolute inset-0 overflow-hidden">
        <div
          ref={ambientGlowRef}
          className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 h-[540px] w-[780px] rounded-full bg-[radial-gradient(circle,rgba(201,169,120,0.22)_0%,rgba(201,169,120,0)_70%)] blur-3xl opacity-50"
        />
        <div className="mx-auto h-full max-w-[1440px] border-x border-white/[0.04]" />
      </div>

      {/* Main 3-Column Hero Layout (Left Text · Center Large 5-Layer Image · Right 5 Services) */}
      <div className="relative z-10 mx-auto w-full max-w-[1440px] flex-1 grid grid-cols-1 lg:grid-cols-12 items-center gap-8 lg:gap-6 px-4 py-8 sm:px-6 lg:px-8">
        {/* LEFT SECTION */}
        <div className="lg:col-span-3 space-y-5">
          <div className="inline-flex items-center gap-2 rounded-full border border-[#C9A978]/35 bg-[#1C1A17]/85 px-3.5 py-1.5 backdrop-blur-md">
            <Sparkles className="w-3.5 h-3.5 text-[#C9A978]" />
            <span className="text-[10px] font-semibold uppercase tracking-[0.22em] text-[#EAE2D6]">
              Urban Spacing Interiors
            </span>
          </div>

          <h1 className="font-serif text-4xl sm:text-5xl xl:text-[3.3rem] font-medium leading-[1.06] tracking-tight text-[#FAF8F5]">
            From Concept to{' '}
            <span className="italic font-normal text-[#C9A978]">Complete Space</span>
          </h1>

          <p className="text-sm sm:text-[15px] leading-relaxed text-[#D9CEBD]/90">
            From thoughtful planning to stunning visualisation and precise execution, we transform
            spaces into extraordinary experiences.
          </p>

          <div className="flex flex-wrap items-center gap-3 pt-1">
            <Link
              to="/services"
              className="inline-flex items-center gap-2 rounded-full bg-[#C9A978] px-6 py-3 text-xs font-semibold uppercase tracking-[0.18em] text-[#1F1D1B] shadow-luxury hover:bg-[#FAF8F5] transition"
            >
              Explore Our Services
              <ArrowRight className="w-4 h-4" />
            </Link>
            {onOpenCallbackModal && (
              <button
                type="button"
                onClick={onOpenCallbackModal}
                className="inline-flex items-center gap-1.5 rounded-full border border-white/20 bg-white/5 px-4 py-3 text-[11px] font-semibold uppercase tracking-wider text-[#EAE2D6] hover:border-[#C9A978] hover:text-[#C9A978] transition"
              >
                <PhoneCall className="w-3.5 h-3.5" />
                Callback
              </button>
            )}
          </div>
        </div>

        {/* CENTER SECTION: Large (~50-60% width) Exploded-to-Assembled Master Image Stage */}
        <div className="lg:col-span-6 flex flex-col items-center justify-center py-4 lg:py-0">
          {/* Desktop / Tablet: 5 Vertically Separated Photorealistic Layers with CSS Perspective */}
          <div
            className="hidden md:flex relative w-full max-w-[780px] items-center justify-center"
            style={{ perspective: '1400px' }}
          >
            <div
              ref={stageZoomRef}
              className="relative w-full aspect-[16/9]"
              style={{ transformStyle: 'preserve-3d' }}
            >
              {IMAGE_LAYERS.map((layer, idx) => {
                const isHovered = hoveredLayerId === layer.id;

                return (
                  <div
                    key={layer.id}
                    ref={(el) => {
                      layerRefs.current[idx] = el;
                    }}
                    className="absolute inset-0 will-change-transform"
                    style={{ transformStyle: 'preserve-3d' }}
                  >
                    {/* Clipped Photorealistic Slice of Master Living Room Image */}
                    <div
                      className="relative h-full w-full overflow-hidden shadow-[0_24px_55px_rgba(0,0,0,0.65)]"
                      style={{ clipPath: layer.clipPath }}
                    >
                      <img
                        src={MASTER_HERO_IMAGE}
                        alt={layer.serviceTitle}
                        onLoad={idx === 0 ? handleMasterImageLoad : undefined}
                        className={`h-full w-full object-cover select-none transition-[filter] duration-300 ${isHovered ? 'brightness-110 saturate-105' : 'brightness-100'
                          }`}
                        draggable={false}
                      />

                      {/* Subtle Champagne Gold Rim Accent visible while layers are exploded */}
                      <div
                        ref={(el) => {
                          outlineRefs.current[idx] = el;
                        }}
                        className={`pointer-events-none absolute inset-0 border-y transition-colors duration-300 ${isHovered
                          ? 'border-[#E7C080] bg-[#C9A978]/10'
                          : 'border-[#C9A978]/45'
                          }`}
                        style={{ clipPath: layer.clipPath }}
                      />
                    </div>
                  </div>
                );
              })}

              {/* Seamless Full Master Image Overlay (fades in smoothly at 82%->100% assembly) */}
              <img
                ref={fullMasterOverlayRef}
                src={MASTER_HERO_IMAGE}
                alt="Completed Luxury Living Room Interior"
                className="pointer-events-none absolute inset-0 h-full w-full rounded-2xl object-cover shadow-[0_32px_80px_rgba(0,0,0,0.75)] ring-1 ring-[#C9A978]/35 select-none opacity-0"
                draggable={false}
              />
            </div>
          </div>

          {/* Mobile Friendly Interactive Exploded / Complete Fallback */}
          <div className="md:hidden w-full space-y-3">
            <div className="relative w-full aspect-[16/9] overflow-visible">
              {mobileExploded ? (
                <div className="relative h-full w-full flex flex-col justify-between gap-1.5">
                  {IMAGE_LAYERS.map((layer) => (
                    <div
                      key={layer.id}
                      className="relative flex-1 overflow-hidden rounded-lg border border-[#C9A978]/45 shadow-lg"
                    >
                      <img
                        src={MASTER_HERO_IMAGE}
                        alt={layer.serviceTitle}
                        className="absolute inset-0 h-full w-full object-cover"
                        style={{
                          objectPosition: `center ${layer.orderLabel === '01'
                            ? '10%'
                            : layer.orderLabel === '02'
                              ? '36%'
                              : layer.orderLabel === '03'
                                ? '60%'
                                : layer.orderLabel === '04'
                                  ? '78%'
                                  : '94%'
                            }`,
                        }}
                      />
                      <span className="relative z-10 inline-block m-1 rounded bg-[#121110]/80 px-1.5 py-0.5 text-[9px] font-semibold text-[#C9A978]">
                        {layer.serviceTitle}
                      </span>
                    </div>
                  ))}
                </div>
              ) : (
                <img
                  src={MASTER_HERO_IMAGE}
                  alt="Urban Spacing Interiors Luxury Living Room"
                  className="h-full w-full rounded-2xl object-cover border border-[#C9A978]/35 shadow-2xl"
                />
              )}
            </div>
            <div className="flex justify-center">
              <button
                type="button"
                onClick={() => setMobileExploded((prev) => !prev)}
                className="rounded-full border border-[#C9A978]/45 bg-[#1C1A17] px-4 py-1.5 text-[11px] font-semibold uppercase tracking-wider text-[#C9A978]"
              >
                {mobileExploded ? 'Assemble Complete Room' : 'View Exploded Layers'}
              </button>
            </div>
          </div>
        </div>

        {/* RIGHT SECTION: 5 Services Complementing the Central Photorealistic Image */}
        <div className="lg:col-span-3 space-y-2.5">
          <div className="text-[10px] font-semibold uppercase tracking-[0.25em] text-[#C9A978] mb-2">
            Five Architectural Disciplines
          </div>
          {IMAGE_LAYERS.map((layer) => {
            const isHighlighted = activeLayerId === layer.id;
            return (
              <Link
                key={layer.id}
                to={`/services/${layer.slug}`}
                onMouseEnter={() => setHoveredLayerId(layer.id)}
                onMouseLeave={() => setHoveredLayerId(null)}
                className={`group flex items-start gap-3 rounded-xl border px-3.5 py-2.5 transition-all duration-300 ${isHighlighted
                  ? 'border-[#C9A978]/80 bg-[#211D18] shadow-md'
                  : 'border-white/10 bg-[#181614]/80 hover:border-[#C9A978]/45 hover:bg-[#1E1B18]'
                  }`}
              >
                <span
                  className={`mt-1 font-mono text-[10px] font-bold transition-colors ${isHighlighted ? 'text-[#E7C080]' : 'text-[#9A7B4F]'
                    }`}
                >
                  {layer.orderLabel}
                </span>
                <div className="min-w-0 flex-1">
                  <div className="flex items-center justify-between gap-2">
                    <h3 className="font-serif text-base font-medium text-white group-hover:text-[#C9A978] transition-colors truncate">
                      {layer.serviceTitle}
                    </h3>
                    <ArrowRight className="w-3.5 h-3.5 shrink-0 text-[#9C8E7D] group-hover:text-[#C9A978] group-hover:translate-x-0.5 transition" />
                  </div>
                  <p className="mt-0.5 text-[11px] leading-snug text-[#D9CEBD]/75 line-clamp-1">
                    {layer.layerSubtitle}
                  </p>
                </div>
              </Link>
            );
          })}
        </div>
      </div>

      {/* Bottom Scroll Progress & Synchronization Bar */}
      <div className="relative z-20 mx-auto w-full max-w-[1440px] border-t border-white/10 px-4 py-3 sm:px-6 lg:px-8 flex items-center justify-between gap-4">
        <div className="flex-1 max-w-md space-y-1.5">
          <div className="flex items-center justify-between text-[11px] text-[#D9CEBD]">
            <span className="uppercase tracking-[0.2em] text-[10px] text-[#C9A978] font-semibold">
              {percentUI < 95 ? 'Exploded Architectural Layers' : 'Completed Interior Assembly'}
            </span>
            <span className="font-mono font-semibold text-[#C9A978]">{percentUI}%</span>
          </div>
          <div className="h-[2.5px] w-full overflow-hidden rounded-full bg-white/15">
            <div
              ref={progressBarRef}
              className="h-full w-full origin-left bg-gradient-to-r from-[#9A7B4F] via-[#C9A978] to-[#FAF8F5]"
              style={{ transform: 'scaleX(0)' }}
            />
          </div>
        </div>

        <div
          ref={scrollCueRef}
          className="hidden md:inline-flex items-center gap-1.5 rounded-full border border-[#C9A978]/35 bg-[#1C1A17]/85 px-3.5 py-1.5 text-[10px] font-semibold uppercase tracking-[0.2em] text-[#C9A978]"
        >
          <span>Scroll to Assemble</span>
          <ChevronDown className="w-3.5 h-3.5 animate-bounce" />
        </div>
      </div>
    </section>
  );
};
