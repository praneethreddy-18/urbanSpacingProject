import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { ArrowUpRight, Layers, Sparkles } from 'lucide-react';
import { SafeImage } from '@/components/common/SafeImage';
import { LUXURY_EASE, RevealBlock } from '@/components/common/MotionReveal';

interface MoodboardStyle {
  id: string;
  name: string;
  subtitle: string;
  description: string;
  image: string;
  materials: string[];
  swatches: { name: string; hex: string }[];
  idealFor: string;
}

const MOODBOARDS: MoodboardStyle[] = [
  {
    id: 'warm-minimalism',
    name: 'Warm Minimalism',
    subtitle: 'Quiet Limestone · Bouclé · Diffused Daylight',
    description:
      'Clean architectural planes softened by lime-washed plaster, curved upholstered silhouettes, and concealed warm cove illumination.',
    image:
      'https://images.unsplash.com/photo-1618221195710-dd6b41faaea6?auto=format&fit=crop&w=1400&q=85',
    materials: ['Honed Botticino Marble', 'White Ash Veneer', 'Belgian Bouclé', 'Satin Champagne Trim'],
    swatches: [
      { name: 'Chalk Lime', hex: '#FAF8F5' },
      { name: 'Sandstone', hex: '#E3D8C8' },
      { name: 'Warm Ash', hex: '#B8A690' },
      { name: 'Muted Bronze', hex: '#9A7B4F' },
    ],
    idealFor: 'Sky Apartments & Modern Penthouses',
  },
  {
    id: 'roman-travertine',
    name: 'Roman Travertine',
    subtitle: 'Monolithic Stone · Teak · Indoor Courtyard Calm',
    description:
      'Inspired by tropical courtyard architecture—pairing unfilled vein-cut travertine monoliths with natural Burma teakwood and linen.',
    image:
      'https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=1400&q=85',
    materials: ['Unfilled Travertine', 'Burma Teak Joinery', 'Woven Rattan', 'Handloom Cotton'],
    swatches: [
      { name: 'Bone Plaster', hex: '#F4EFE6' },
      { name: 'Travertine', hex: '#D4C3AA' },
      { name: 'Raw Teak', hex: '#8A6240' },
      { name: 'Deep Espresso', hex: '#2C2621' },
    ],
    idealFor: 'Independent Villas & Duplex Homes',
  },
  {
    id: 'walnut-brass',
    name: 'Smoked Walnut & Brass',
    subtitle: 'Tailored Luxury · Fluted Glass · Statement Hosting',
    description:
      'Dramatic evening warmth built around book-matched dark marble, smoked oak fluting, bronze-tinted glass vitrines, and sculptural pendants.',
    image:
      'https://images.unsplash.com/photo-1600210492486-724fe5c67fb0?auto=format&fit=crop&w=1400&q=85',
    materials: ['Smoked European Oak', 'Calacatta Gold Quartz', 'Fluted Bronze Glass', 'Brushed Brass'],
    swatches: [
      { name: 'Cashmere', hex: '#EAE2D6' },
      { name: 'Antique Brass', hex: '#B08D57' },
      { name: 'Smoked Walnut', hex: '#543D2B' },
      { name: 'Obsidian', hex: '#1F1D1B' },
    ],
    idealFor: 'Formal Living Lounges & Executive Suites',
  },
  {
    id: 'monolith-kitchen',
    name: 'Culinary Monolith',
    subtitle: 'Handleless Matte · Sintered Stone · German Precision',
    description:
      'Ergonomic open-plan culinary studios engineered with anti-fingerprint FENIX matte cabinetry and seamless waterfall stone islands.',
    image:
      'https://images.unsplash.com/photo-1556912172-45b7abe8b7e1?auto=format&fit=crop&w=1400&q=85',
    materials: ['FENIX NTM Matte', 'Dekton Sintered Stone', 'Blum Legrabox', 'CRI 95+ Linear LED'],
    swatches: [
      { name: 'Alabaster', hex: '#F7F4EE' },
      { name: 'Greige Matte', hex: '#C7BDB0' },
      { name: 'Taupe Lacquer', hex: '#8D8173' },
      { name: 'Charcoal Iron', hex: '#2B2927' },
    ],
    idealFor: 'Show Kitchens & Island Dining Spaces',
  },
];

export const MoodboardExplorer: React.FC = () => {
  const [activeId, setActiveId] = useState(MOODBOARDS[0].id);
  const active = MOODBOARDS.find((m) => m.id === activeId) || MOODBOARDS[0];

  return (
    <section className="mx-auto max-w-7xl px-4 py-24 sm:px-6 lg:px-8">
      <RevealBlock className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-12">
        <div>
          <span className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-[0.25em] text-[#9A7B4F]">
            <Sparkles className="w-3.5 h-3.5" />
            Interactive Studio Moodboard
          </span>
          <h2 className="mt-2 font-serif text-4xl sm:text-5xl font-medium text-[#1F1D1B]">
            Curated Materiality &amp; Spatial Palettes
          </h2>
        </div>

        <div className="flex flex-wrap gap-2">
          {MOODBOARDS.map((style) => {
            const isSelected = style.id === active.id;
            return (
              <button
                key={style.id}
                type="button"
                onClick={() => setActiveId(style.id)}
                className={`relative rounded-full px-4 py-2 text-xs font-semibold transition-colors ${
                  isSelected
                    ? 'bg-[#1F1D1B] text-[#FAF8F5]'
                    : 'border border-[#D9CEBD] bg-white text-[#4A453F] hover:border-[#9A7B4F]'
                }`}
              >
                {style.name}
              </button>
            );
          })}
        </div>
      </RevealBlock>

      <RevealBlock delay={0.1}>
        <div className="grid grid-cols-1 lg:grid-cols-12 overflow-hidden rounded-[2rem] border border-[#EAE2D6] bg-white shadow-luxury">
          {/* Left Visual Canvas */}
          <div className="lg:col-span-7 relative h-[360px] sm:h-[460px] bg-[#1F1D1B] overflow-hidden">
            <AnimatePresence mode="wait">
              <motion.div
                key={active.id}
                initial={{ opacity: 0, scale: 1.04 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.75, ease: LUXURY_EASE }}
                className="h-full w-full"
              >
                <SafeImage
                  src={active.image}
                  alt={active.name}
                  className="h-full w-full object-cover"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#1F1D1B]/70 via-transparent to-transparent" />
              </motion.div>
            </AnimatePresence>

            <div className="absolute bottom-6 left-6 right-6 flex flex-wrap items-center justify-between gap-3">
              <span className="rounded-full bg-[#FAF8F5]/95 px-4 py-1.5 text-[11px] font-semibold uppercase tracking-wider text-[#1F1D1B] backdrop-blur-sm">
                Ideal For: {active.idealFor}
              </span>
            </div>
          </div>

          {/* Right Tactile Spec Panel */}
          <div className="lg:col-span-5 p-8 sm:p-10 flex flex-col justify-between bg-[#FAF8F5]/60">
            <AnimatePresence mode="wait">
              <motion.div
                key={active.id}
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -8 }}
                transition={{ duration: 0.5, ease: LUXURY_EASE }}
                className="space-y-6"
              >
                <div>
                  <div className="text-[11px] font-semibold uppercase tracking-[0.22em] text-[#9A7B4F]">
                    {active.subtitle}
                  </div>
                  <h3 className="mt-2 font-serif text-3xl sm:text-4xl font-medium text-[#1F1D1B]">
                    {active.name}
                  </h3>
                  <p className="mt-3 text-sm leading-relaxed text-[#4A453F]">
                    {active.description}
                  </p>
                </div>

                {/* Color Swatches */}
                <div>
                  <div className="text-[11px] font-semibold uppercase tracking-wider text-[#9C8E7D] mb-3">
                    Tactile Color &amp; Finish Swatches
                  </div>
                  <div className="grid grid-cols-4 gap-3">
                    {active.swatches.map((sw) => (
                      <div key={sw.name} className="space-y-1.5">
                        <div
                          className="h-12 w-full rounded-xl border border-[#D9CEBD] shadow-sm"
                          style={{ backgroundColor: sw.hex }}
                        />
                        <div className="text-[10px] font-medium text-[#4A453F] truncate">
                          {sw.name}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Signature Materials */}
                <div>
                  <div className="flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-[#9C8E7D] mb-2.5">
                    <Layers className="w-3.5 h-3.5 text-[#9A7B4F]" />
                    Signature Material Pairing
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {active.materials.map((m) => (
                      <span
                        key={m}
                        className="rounded-full border border-[#D9CEBD] bg-white px-3 py-1 text-xs text-[#1F1D1B]"
                      >
                        {m}
                      </span>
                    ))}
                  </div>
                </div>
              </motion.div>
            </AnimatePresence>

            <div className="pt-8 mt-6 border-t border-[#EAE2D6]">
              <Link
                to="/book-consultation"
                className="inline-flex w-full items-center justify-center gap-2 rounded-full bg-[#1F1D1B] px-6 py-3.5 text-xs font-semibold uppercase tracking-widest text-white hover:bg-[#9A7B4F] transition"
              >
                Request This Aesthetic for Your Space
                <ArrowUpRight className="w-4 h-4" />
              </Link>
            </div>
          </div>
        </div>
      </RevealBlock>
    </section>
  );
};
