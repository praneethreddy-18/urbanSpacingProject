import React, { useRef, useState } from 'react';
import { MoveHorizontal, Sparkles } from 'lucide-react';
import { RevealBlock } from '@/components/common/MotionReveal';
import { SafeImage } from '@/components/common/SafeImage';

export const BeforeAfterShowcase: React.FC = () => {
  const [sliderPct, setSliderPct] = useState(54);
  const containerRef = useRef<HTMLDivElement>(null);
  const draggingRef = useRef(false);

  const updateFromClientX = (clientX: number) => {
    const el = containerRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const raw = ((clientX - rect.left) / rect.width) * 100;
    setSliderPct(Math.min(92, Math.max(8, raw)));
  };

  return (
    <section className="mx-auto max-w-7xl px-4 py-24 sm:px-6 lg:px-8">
      <RevealBlock className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-12">
        <div>
          <span className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-[0.25em] text-[#9A7B4F]">
            <Sparkles className="w-3.5 h-3.5" />
            Spatial Transformation
          </span>
          <h2 className="mt-2 font-serif text-4xl sm:text-5xl font-medium text-[#1F1D1B]">
            From Architectural Shell to{' '}
            <span className="italic text-[#9A7B4F]">Turnkey Sanctuary</span>
          </h2>
        </div>
        <p className="max-w-md text-sm text-[#4A453F] leading-relaxed">
          Drag the slider across our Jubilee Hills residence study to compare the raw civil shell against our finished Botticino marble, fluted oak, and cove-lit execution.
        </p>
      </RevealBlock>

      <RevealBlock delay={0.1}>
        <div
          ref={containerRef}
          onPointerDown={(e) => {
            draggingRef.current = true;
            e.currentTarget.setPointerCapture(e.pointerId);
            updateFromClientX(e.clientX);
          }}
          onPointerMove={(e) => {
            if (!draggingRef.current) return;
            updateFromClientX(e.clientX);
          }}
          onPointerUp={() => {
            draggingRef.current = false;
          }}
          onPointerCancel={() => {
            draggingRef.current = false;
          }}
          className="relative h-[380px] sm:h-[520px] w-full overflow-hidden rounded-[2rem] border border-[#D9CEBD] bg-[#1F1D1B] shadow-luxury select-none cursor-ew-resize touch-none"
        >
          {/* AFTER IMAGE (Full Background) */}
          <SafeImage
            src="https://images.unsplash.com/photo-1600210492486-724fe5c67fb0?auto=format&fit=crop&w=1600&q=85"
            alt="FORMA Turnkey Handover Interior"
            className="absolute inset-0 h-full w-full object-cover pointer-events-none"
          />

          {/* BEFORE IMAGE (Clipped Left Overlay) */}
          <div
            className="absolute inset-0 overflow-hidden pointer-events-none"
            style={{ clipPath: `inset(0 ${100 - sliderPct}% 0 0)` }}
          >
            <SafeImage
              src="https://images.unsplash.com/photo-1503387762-592deb58ef4e?auto=format&fit=crop&w=1600&q=80"
              alt="Architectural Structural Bare Shell"
              className="h-full w-full object-cover grayscale contrast-110 brightness-90"
            />
            <div className="absolute inset-0 bg-[#1F1D1B]/20" />
          </div>

          {/* Labels */}
          <span className="pointer-events-none absolute top-5 left-5 rounded-full bg-[#1F1D1B]/80 backdrop-blur-md border border-white/15 px-4 py-1.5 text-[11px] font-semibold uppercase tracking-[0.2em] text-[#FAF8F5]">
            Before · Bare Civil Shell
          </span>
          <span className="pointer-events-none absolute top-5 right-5 rounded-full bg-[#FAF8F5]/95 backdrop-blur-md border border-[#D9CEBD] px-4 py-1.5 text-[11px] font-semibold uppercase tracking-[0.2em] text-[#1F1D1B]">
            After · FORMA Handover (11 Weeks)
          </span>

          {/* Vertical Divider Line + Draggable Bronze Handle */}
          <div
            className="pointer-events-none absolute top-0 bottom-0 w-[2px] bg-[#C9A978] shadow-[0_0_20px_rgba(0,0,0,0.45)]"
            style={{ left: `${sliderPct}%` }}
          >
            <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 flex h-12 w-12 items-center justify-center rounded-full border-2 border-[#FAF8F5] bg-[#1F1D1B] text-[#C9A978] shadow-xl">
              <MoveHorizontal className="w-5 h-5" />
            </div>
          </div>
        </div>
      </RevealBlock>
    </section>
  );
};
