import React, { useEffect, useRef, useState } from 'react';
import { motion, useMotionValue, useSpring, useTransform } from 'framer-motion';
import { ArrowLeftRight, Box, Compass, Layers, Sparkles } from 'lucide-react';
import { SafeImage } from '@/components/common/SafeImage';
import { RevealBlock } from '@/components/common/MotionReveal';

interface ComparisonStudy {
  id: string;
  tabLabel: string;
  beforeLabel: string;
  afterLabel: string;
  beforeSrc: string;
  afterSrc: string;
  caption: string;
}

type ViewMode = 'wipe-3d' | 'explode-3d';

const COMPARISON_STUDIES: ComparisonStudy[] = [
  {
    id: 'plan-to-3d',
    tabLabel: 'Floor Plan → 3D Render',
    beforeLabel: '2D Architectural CAD View',
    afterLabel: 'Photorealistic 3D Visualisation',
    beforeSrc: '/images/comparisons/jubilee-2d-cad.jpg',
    afterSrc: '/images/comparisons/jubilee-3d-render.jpg',
    caption:
      'From scaled 2D room divisions and Vaastu circulation straight to material-accurate 3D living and dining clarity.',
  },
  {
    id: 'gfc-to-ceiling',
    tabLabel: 'GFC Drawings → Ceiling Execution',
    beforeLabel: 'GFC Ceiling RCP CAD View',
    afterLabel: 'False Ceiling & Cove Lighting',
    beforeSrc: '/images/comparisons/ceiling-2d-cad.jpg',
    afterSrc: '/images/services/false-ceiling-designs.jpg',
    caption:
      'Millimeter-accurate carpentry joinery, electrical looping, and RCP levels built cleanly into sculpted ceiling lighting.',
  },
];

interface PlanToVisualShowcaseProps {
  onRequestCallback?: () => void;
}

export const PlanToVisualShowcase: React.FC<PlanToVisualShowcaseProps> = ({
  onRequestCallback,
}) => {
  const [studyIdx, setStudyIdx] = useState(0);
  const [viewMode, setViewMode] = useState<ViewMode>('wipe-3d');
  const [progress, setProgress] = useState(52);
  const [dragging, setDragging] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  const study = COMPARISON_STUDIES[studyIdx];

  // Smooth spring-driven motion values for 60fps 3D transforms
  const rawProgress = useMotionValue(52);
  const smoothProgress = useSpring(rawProgress, {
    stiffness: 220,
    damping: 28,
    mass: 0.6,
  });

  const pointerY = useMotionValue(0);
  const smoothPointerY = useSpring(pointerY, {
    stiffness: 180,
    damping: 26,
  });

  useEffect(() => {
    rawProgress.set(progress);
  }, [progress, rawProgress]);

  // 3D Stage rotation driven by drag progress + vertical pointer offset
  const stageRotateY = useTransform(
    smoothProgress,
    [0, 50, 100],
    viewMode === 'explode-3d' ? [-20, -10, 0] : [-6.5, 0, 6.5]
  );
  const stageRotateX = useTransform(
    [smoothProgress, smoothPointerY],
    ([p, py]: number[]) => {
      if (viewMode === 'explode-3d') {
        const explodeFactor = 1 - p / 100;
        return 24 * explodeFactor + py * -4;
      }
      return py * -5;
    }
  );
  const stageScale = useTransform(
    smoothProgress,
    [0, 100],
    viewMode === 'explode-3d' ? [0.84, 1] : [0.97, 0.97]
  );

  // Z-depth separation for Exploded 3D mode (100% = assembled, 0% = exploded)
  const basePlateZ = useTransform(smoothProgress, [0, 100], [-85, 0]);
  const gridPlateZ = useTransform(smoothProgress, [0, 100], [-20, 0]);
  const gridPlateOpacity = useTransform(smoothProgress, [0, 75, 100], [0.85, 0.45, 0]);
  const renderPlateZ = useTransform(smoothProgress, [0, 100], [55, 0]);
  const renderPlateOpacity = useTransform(smoothProgress, [0, 20, 100], [0.35, 0.78, 1]);
  const accentPlateZ = useTransform(smoothProgress, [0, 100], [120, 0]);
  const accentPlateOpacity = useTransform(smoothProgress, [0, 60, 100], [0.95, 0.4, 0]);

  // Subtle Y offset so exploded layers fan vertically as well as in Z-depth
  const basePlateY = useTransform(smoothProgress, [0, 100], [28, 0]);
  const renderPlateY = useTransform(smoothProgress, [0, 100], [-18, 0]);
  const accentPlateY = useTransform(smoothProgress, [0, 100], [-42, 0]);

  // Wipe-3D clip & parallax transforms
  const wipeClip = useTransform(smoothProgress, (p) => `inset(0 ${100 - p}% 0 0)`);
  const wipeDividerLeft = useTransform(smoothProgress, (p) => `${p}%`);
  const wipeParallaxX = useTransform(smoothProgress, [0, 100], [10, -10]);
  const wipeSheenX = useTransform(smoothProgress, [0, 100], ['-30%', '70%']);

  const updateFromPointer = (clientX: number, clientY: number) => {
    const el = containerRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const rawX = ((clientX - rect.left) / rect.width) * 100;
    const clampedX = Math.max(4, Math.min(96, Math.round(rawX)));
    setProgress(clampedX);

    const normY = ((clientY - rect.top) / rect.height) * 2 - 1;
    pointerY.set(Math.max(-1, Math.min(1, normY)));
  };

  const handleModeSwitch = (mode: ViewMode) => {
    setViewMode(mode);
    setProgress(mode === 'explode-3d' ? 25 : 52);
  };

  const presets =
    viewMode === 'wipe-3d'
      ? [
          { label: 'Focus 2D Plan', pct: 82 },
          { label: '50 / 50 Split', pct: 50 },
          { label: 'Focus 3D View', pct: 18 },
        ]
      : [
          { label: 'Exploded 3D', pct: 12 },
          { label: 'Mid Assembly', pct: 52 },
          { label: 'Assembled Room', pct: 96 },
        ];

  return (
    <section className="mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8">
      <RevealBlock className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-10">
        <div className="max-w-2xl">
          <span className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-[0.25em] text-[#9A7B4F]">
            <Sparkles className="w-3.5 h-3.5" />
            Interactive 3D Architectural Comparison
          </span>
          <h2 className="mt-2 font-serif text-4xl sm:text-5xl font-medium text-[#1F1D1B]">
            From 2D Blueprint to{' '}
            <span className="italic text-[#9A7B4F]">Finished Reality</span>
          </h2>
          <p className="mt-3 text-sm sm:text-base text-[#4A453F]">{study.caption}</p>
        </div>

        {/* Study Switcher — Top Right */}
        <div className="inline-flex flex-wrap items-center gap-1.5 rounded-full border border-[#D9CEBD] bg-white p-1.5 shadow-sm self-start lg:self-end shrink-0">
          {COMPARISON_STUDIES.map((item, idx) => (
            <button
              key={item.id}
              type="button"
              onClick={() => setStudyIdx(idx)}
              className={`rounded-full px-4 py-2 text-xs font-semibold whitespace-nowrap transition ${
                idx === studyIdx
                  ? 'bg-[#1F1D1B] text-[#FAF8F5] shadow-sm'
                  : 'text-[#4A453F] hover:text-[#1F1D1B]'
              }`}
            >
              {item.tabLabel}
            </button>
          ))}
        </div>
      </RevealBlock>

      <RevealBlock>
        {/* 3D Perspective Stage */}
        <div
          ref={containerRef}
          onPointerDown={(e) => {
            setDragging(true);
            (e.currentTarget as HTMLDivElement).setPointerCapture(e.pointerId);
            updateFromPointer(e.clientX, e.clientY);
          }}
          onPointerMove={(e) => {
            if (dragging) {
              updateFromPointer(e.clientX, e.clientY);
            } else {
              const el = containerRef.current;
              if (!el) return;
              const rect = el.getBoundingClientRect();
              const normY = ((e.clientY - rect.top) / rect.height) * 2 - 1;
              pointerY.set(Math.max(-1, Math.min(1, normY)));
            }
          }}
          onPointerUp={() => setDragging(false)}
          onPointerCancel={() => setDragging(false)}
          onPointerLeave={() => {
            if (!dragging) pointerY.set(0);
          }}
          style={{ perspective: '1400px' }}
          className="relative aspect-[16/9] max-h-[580px] w-full overflow-hidden rounded-[2rem] border border-[#D9CEBD] bg-gradient-to-br from-[#191715] via-[#221F1B] to-[#141210] shadow-luxury select-none touch-none cursor-ew-resize"
        >
          {/* Subtle architectural studio grid backdrop */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 opacity-20"
            style={{
              backgroundImage:
                'radial-gradient(circle at 50% 45%, rgba(201,169,120,0.28), transparent 65%), linear-gradient(to right, rgba(201,169,120,0.08) 1px, transparent 1px), linear-gradient(to bottom, rgba(201,169,120,0.08) 1px, transparent 1px)',
              backgroundSize: '100% 100%, 48px 48px, 48px 48px',
            }}
          />

          {/* 3D Transformed Layer Assembly */}
          <motion.div
            style={{
              rotateY: stageRotateY,
              rotateX: stageRotateX,
              scale: stageScale,
              transformStyle: 'preserve-3d',
            }}
            className="relative h-full w-full pointer-events-none"
          >
            {viewMode === 'wipe-3d' ? (
              <>
                {/* Layer 1 (Z: 0px) — Photorealistic 3D Render */}
                <motion.div
                  style={{ transform: 'translateZ(0px)' }}
                  className="absolute inset-0 overflow-hidden rounded-[1.75rem] shadow-2xl"
                >
                  <SafeImage
                    src={study.afterSrc}
                    alt={study.afterLabel}
                    className="h-full w-full object-cover"
                  />
                </motion.div>

                {/* Layer 2 (Z: 28px) — Elevated 2D Architectural CAD Blueprint (Clipped) */}
                <motion.div
                  style={{
                    clipPath: wipeClip,
                    transform: 'translateZ(28px)',
                  }}
                  className="absolute inset-0 overflow-hidden rounded-[1.75rem] shadow-[14px_0_36px_rgba(0,0,0,0.45)]"
                >
                  <SafeImage
                    src={study.beforeSrc}
                    alt={study.beforeLabel}
                    className="h-full w-full object-cover"
                  />

                  {/* Subtle 3D Parallax Technical Grid Overlay on CAD side */}
                  <motion.div
                    style={{ x: wipeParallaxX }}
                    className="absolute inset-0 opacity-25 mix-blend-multiply"
                  >
                    <div
                      className="h-full w-full"
                      style={{
                        backgroundImage:
                          'linear-gradient(to right, rgba(154,123,79,0.35) 1px, transparent 1px), linear-gradient(to bottom, rgba(154,123,79,0.35) 1px, transparent 1px)',
                        backgroundSize: '36px 36px',
                      }}
                    />
                  </motion.div>
                </motion.div>

                {/* Layer 3 (Z: 46px) — Specular Light Sweep + Champagne Divider */}
                <motion.div
                  style={{
                    left: wipeDividerLeft,
                    transform: 'translateZ(46px)',
                  }}
                  className="absolute inset-y-0 z-20 w-[2px] bg-[#C9A978] shadow-[0_0_24px_rgba(201,169,120,0.95)]"
                >
                  <div className="absolute top-1/2 -translate-x-1/2 -translate-y-1/2 flex h-12 w-12 items-center justify-center rounded-full border-2 border-[#C9A978] bg-[#1F1D1B]/95 text-[#FAF8F5] shadow-2xl">
                    <ArrowLeftRight className="w-4 h-4 text-[#C9A978]" />
                  </div>
                </motion.div>

                {/* Subtle glass sheen across the 3D card */}
                <motion.div
                  style={{ x: wipeSheenX, transform: 'translateZ(50px)' }}
                  className="absolute inset-y-0 w-1/3 bg-gradient-to-r from-transparent via-white/10 to-transparent skew-x-[-18deg]"
                />
              </>
            ) : (
              <>
                {/* EXPLODED 3D STACK MODE — 4 Independent Z-Depth Plates */}
                {/* Plate 1: Base 2D CAD Blueprint */}
                <motion.div
                  style={{
                    z: basePlateZ,
                    y: basePlateY,
                    transformStyle: 'preserve-3d',
                  }}
                  className="absolute inset-4 overflow-hidden rounded-[1.5rem] border border-[#C9A978]/40 shadow-[0_30px_70px_rgba(0,0,0,0.65)]"
                >
                  <SafeImage
                    src={study.beforeSrc}
                    alt={study.beforeLabel}
                    className="h-full w-full object-cover"
                  />
                  <span className="absolute bottom-3 left-4 rounded-full bg-[#1F1D1B]/85 px-3 py-1 text-[10px] font-semibold uppercase tracking-widest text-[#FAF8F5] border border-white/15">
                    Layer 01 · {study.beforeLabel}
                  </span>
                </motion.div>

                {/* Plate 2: Technical Grid & Elevation Framing */}
                <motion.div
                  style={{
                    z: gridPlateZ,
                    opacity: gridPlateOpacity,
                  }}
                  className="absolute inset-4 rounded-[1.5rem] border border-[#C9A978]/50 bg-[#C9A978]/5 backdrop-blur-[1px]"
                >
                  <div
                    className="h-full w-full rounded-[1.5rem]"
                    style={{
                      backgroundImage:
                        'linear-gradient(to right, rgba(201,169,120,0.22) 1px, transparent 1px), linear-gradient(to bottom, rgba(201,169,120,0.22) 1px, transparent 1px)',
                      backgroundSize: '42px 42px',
                    }}
                  />
                  <span className="absolute bottom-3 right-4 rounded-full bg-[#1F1D1B]/85 px-3 py-1 text-[10px] font-semibold uppercase tracking-widest text-[#C9A978] border border-[#C9A978]/30">
                    Layer 02 · Elevation &amp; Grid Alignment
                  </span>
                </motion.div>

                {/* Plate 3: Photorealistic 3D Visualisation */}
                <motion.div
                  style={{
                    z: renderPlateZ,
                    y: renderPlateY,
                    opacity: renderPlateOpacity,
                  }}
                  className="absolute inset-4 overflow-hidden rounded-[1.5rem] border border-[#C9A978]/55 shadow-[0_35px_80px_rgba(0,0,0,0.7)]"
                >
                  <SafeImage
                    src={study.afterSrc}
                    alt={study.afterLabel}
                    className="h-full w-full object-cover"
                  />
                  <span className="absolute top-3 right-4 rounded-full bg-[#1F1D1B]/85 px-3 py-1 text-[10px] font-semibold uppercase tracking-widest text-[#C9A978] border border-[#C9A978]/40">
                    Layer 03 · {study.afterLabel}
                  </span>
                </motion.div>

                {/* Plate 4: Floating Studio Callout Frame */}
                <motion.div
                  style={{
                    z: accentPlateZ,
                    y: accentPlateY,
                    opacity: accentPlateOpacity,
                  }}
                  className="absolute inset-4 rounded-[1.5rem] border-2 border-dashed border-[#C9A978]/55 shadow-[0_20px_50px_rgba(201,169,120,0.12)]"
                >
                  <div className="absolute top-3 left-4 rounded-full bg-[#9A7B4F] px-3 py-1 text-[10px] font-semibold uppercase tracking-widest text-white shadow">
                    Layer 04 · Drag Right to Assemble ({progress}%)
                  </div>
                </motion.div>
              </>
            )}
          </motion.div>

          {/* Corner HUD Labels (only in 3D Depth Wipe mode) */}
          {viewMode === 'wipe-3d' && (
            <>
              <div className="pointer-events-none absolute top-4 left-4 z-30 inline-flex items-center gap-1.5 rounded-full border border-white/20 bg-[#1F1D1B]/85 px-3.5 py-1.5 text-[10px] font-semibold uppercase tracking-widest text-[#FAF8F5] backdrop-blur-md">
                <Compass className="w-3.5 h-3.5 text-[#C9A978]" />
                {study.beforeLabel}
              </div>

              <div className="pointer-events-none absolute top-4 right-4 z-30 inline-flex items-center gap-1.5 rounded-full border border-[#C9A978]/40 bg-[#1F1D1B]/85 px-3.5 py-1.5 text-[10px] font-semibold uppercase tracking-widest text-[#C9A978] backdrop-blur-md">
                <Layers className="w-3.5 h-3.5" />
                {study.afterLabel}
              </div>
            </>
          )}

          {/* Drag Hint Pill */}
          <div className="pointer-events-none absolute bottom-4 left-1/2 -translate-x-1/2 z-30 rounded-full border border-white/15 bg-[#1F1D1B]/80 px-4 py-1 text-[11px] font-medium text-[#FAF8F5]/90 backdrop-blur-md">
            {viewMode === 'wipe-3d'
              ? 'Drag horizontally to tilt & reveal in 3D'
              : `Drag horizontally to assemble 3D layers (${progress}%)`}
          </div>

          {/* Accessible Keyboard Range Control */}
          <input
            type="range"
            min={4}
            max={96}
            value={progress}
            onChange={(e) => setProgress(Number(e.target.value))}
            aria-label="Interactive 3D architectural comparison slider"
            className="sr-only"
          />
        </div>

        {/* Bottom Control Bar: Mode Toggle + Presets + Primary CTA */}
        <div className="mt-6 flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
          <div className="flex flex-wrap items-center gap-3">
            {/* 3D Interaction Mode Switcher */}
            <div className="inline-flex rounded-full border border-[#D9CEBD] bg-white p-1 shadow-sm">
              <button
                type="button"
                onClick={() => handleModeSwitch('wipe-3d')}
                className={`inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-semibold whitespace-nowrap transition ${
                  viewMode === 'wipe-3d'
                    ? 'bg-[#9A7B4F] text-white shadow-sm'
                    : 'text-[#4A453F] hover:text-[#1F1D1B]'
                }`}
              >
                <ArrowLeftRight className="w-3.5 h-3.5" />
                3D Depth Wipe
              </button>
              <button
                type="button"
                onClick={() => handleModeSwitch('explode-3d')}
                className={`inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-semibold whitespace-nowrap transition ${
                  viewMode === 'explode-3d'
                    ? 'bg-[#9A7B4F] text-white shadow-sm'
                    : 'text-[#4A453F] hover:text-[#1F1D1B]'
                }`}
              >
                <Box className="w-3.5 h-3.5" />
                3D Exploded Stack
              </button>
            </div>

            <span className="hidden sm:inline-block h-5 w-px bg-[#D9CEBD]" aria-hidden="true" />

            {/* Quick Position Presets */}
            <div className="flex flex-wrap items-center gap-2 text-xs">
              {presets.map((preset) => {
                const isActive = Math.abs(progress - preset.pct) <= 3;
                return (
                  <button
                    key={preset.label}
                    type="button"
                    onClick={() => setProgress(preset.pct)}
                    className={`rounded-full border px-4 py-1.5 font-semibold whitespace-nowrap transition ${
                      isActive
                        ? 'border-[#1F1D1B] bg-[#1F1D1B] text-[#FAF8F5] shadow-sm'
                        : 'border-[#D9CEBD] bg-white text-[#4A453F] hover:border-[#9A7B4F] hover:text-[#1F1D1B]'
                    }`}
                  >
                    {preset.label}
                  </button>
                );
              })}
            </div>
          </div>

          {onRequestCallback && (
            <button
              type="button"
              onClick={onRequestCallback}
              className="self-start lg:self-auto rounded-full bg-[#1F1D1B] px-6 py-2.5 text-xs font-semibold uppercase tracking-widest text-white whitespace-nowrap hover:bg-[#9A7B4F] transition shadow-sm"
            >
              Discuss Your Floor Plan →
            </button>
          )}
        </div>
      </RevealBlock>
    </section>
  );
};
