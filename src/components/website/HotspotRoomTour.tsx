import React, { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { ArrowUpRight, MapPin, MessageCircle, Plus, Sparkles } from 'lucide-react';
import { useApp } from '@/context/AppContext';
import { LUXURY_EASE, RevealBlock } from '@/components/common/MotionReveal';
import { SafeImage } from '@/components/common/SafeImage';

interface HotspotPin {
  id: string;
  xPct: number;
  yPct: number;
  title: string;
  category: string;
  materialSpec: string;
  finishHex: string;
  tierBadge: string;
}

interface RoomScene {
  id: string;
  name: string;
  location: string;
  image: string;
  pins: HotspotPin[];
}

const ROOM_SCENES: RoomScene[] = [
  {
    id: 'living-pavilion',
    name: 'Signature Living Pavilion',
    location: 'Jubilee Hills · 3,850 sq.ft Residence',
    image:
      'https://images.unsplash.com/photo-1618221195710-dd6b41faaea6?auto=format&fit=crop&w=1600&q=85',
    pins: [
      {
        id: 'pin-ceiling',
        xPct: 48,
        yPct: 18,
        title: 'Recessed Architectural Cove & 2700K Spots',
        category: 'False Ceiling & Lighting',
        materialSpec: 'Saint-Gobain Gyproc board with anti-glare UGR<16 warm dimmable LEDs',
        finishHex: '#FAF8F5',
        tierBadge: 'Signature Atelier',
      },
      {
        id: 'pin-wall',
        xPct: 24,
        yPct: 44,
        title: 'Lime-Washed Acoustic Feature Wall',
        category: 'Wall Finishes',
        materialSpec: 'Breathable mineral lime plaster with concealed champagne brass inlay trims',
        finishHex: '#D9CEBD',
        tierBadge: 'Bespoke Architectural',
      },
      {
        id: 'pin-seating',
        xPct: 55,
        yPct: 62,
        title: 'Curved Belgian Bouclé Lounge Sofa',
        category: 'Bespoke Furniture',
        materialSpec: 'Kiln-dried Burma teak frame upholstered in stain-resistant oatmeal bouclé',
        finishHex: '#EAE2D6',
        tierBadge: 'Custom Fabrication',
      },
      {
        id: 'pin-floor',
        xPct: 36,
        yPct: 82,
        title: 'Honed Italian Botticino & Wool Rug',
        category: 'Flooring & Textiles',
        materialSpec: '20mm honed natural stone slabs paired with hand-tufted New Zealand wool rug',
        finishHex: '#C9B99F',
        tierBadge: 'Bespoke Architectural',
      },
      {
        id: 'pin-console',
        xPct: 78,
        yPct: 56,
        title: 'Fluted Smoked Oak Side Credenza',
        category: 'Custom Millwork',
        materialSpec: 'Natural smoked oak veneer with push-to-open Blum hardware & travertine top',
        finishHex: '#6F533B',
        tierBadge: 'Signature Atelier',
      },
    ],
  },
  {
    id: 'culinary-kitchen',
    name: 'Culinary Monolith Kitchen',
    location: 'Gachibowli · Open Show Kitchen',
    image:
      'https://images.unsplash.com/photo-1556912172-45b7abe8b7e1?auto=format&fit=crop&w=1600&q=85',
    pins: [
      {
        id: 'pin-island',
        xPct: 48,
        yPct: 68,
        title: 'Calacatta Gold Waterfall Island',
        category: 'Countertop & Stone',
        materialSpec: '20mm mitred engineered quartz waterfall plinth with concealed power pop-up',
        finishHex: '#F7F4EE',
        tierBadge: 'Bespoke Architectural',
      },
      {
        id: 'pin-cabinets',
        xPct: 24,
        yPct: 54,
        title: 'Handleless FENIX NTM Matte Cabinetry',
        category: 'Modular Joinery',
        materialSpec: 'Anti-fingerprint Italian matte shutters on BWR marine ply & Blum Legrabox',
        finishHex: '#C7BDB0',
        tierBadge: 'Signature Atelier',
      },
      {
        id: 'pin-task',
        xPct: 66,
        yPct: 44,
        title: 'Under-Cabinet CRI 95+ Linear Illumination',
        category: 'Task Lighting',
        materialSpec: 'Warm 3000K recessed bronze-channel strip illumination for shadow-free prep',
        finishHex: '#B08D57',
        tierBadge: 'Essential +',
      },
      {
        id: 'pin-pantry',
        xPct: 82,
        yPct: 38,
        title: 'Tall Pull-Out Pantry & Appliance Garage',
        category: 'Storage Engineering',
        materialSpec: 'Full-extension Blum Space Tower columns with soft-close internal drawers',
        finishHex: '#4A453F',
        tierBadge: 'Signature Atelier',
      },
    ],
  },
];

export const HotspotRoomTour: React.FC = () => {
  const { openJourneyModal, openWhatsAppModal } = useApp();
  const [sceneIdx, setSceneIdx] = useState(0);
  const scene = ROOM_SCENES[sceneIdx];
  const [activePinId, setActivePinId] = useState<string>(scene.pins[0].id);

  const activePin = scene.pins.find((p) => p.id === activePinId) || scene.pins[0];

  const handleSceneSwitch = (idx: number) => {
    setSceneIdx(idx);
    setActivePinId(ROOM_SCENES[idx].pins[0].id);
  };

  return (
    <section className="mx-auto max-w-7xl px-4 py-24 sm:px-6 lg:px-8">
      <RevealBlock className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-12">
        <div>
          <span className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-[0.25em] text-[#9A7B4F]">
            <Sparkles className="w-3.5 h-3.5" />
            Interactive Room Spec Tour
          </span>
          <h2 className="mt-2 font-serif text-4xl sm:text-5xl font-medium text-[#1F1D1B]">
            Inspect Every{' '}
            <span className="italic text-[#9A7B4F]">Material &amp; Finish</span>
          </h2>
        </div>

        <div className="flex flex-wrap gap-2">
          {ROOM_SCENES.map((sc, idx) => (
            <button
              key={sc.id}
              type="button"
              onClick={() => handleSceneSwitch(idx)}
              className={`rounded-full px-5 py-2.5 text-xs font-semibold transition ${
                idx === sceneIdx
                  ? 'bg-[#1F1D1B] text-[#FAF8F5]'
                  : 'border border-[#D9CEBD] bg-white text-[#4A453F] hover:border-[#9A7B4F]'
              }`}
            >
              {sc.name}
            </button>
          ))}
        </div>
      </RevealBlock>

      <RevealBlock delay={0.1}>
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
          {/* Interactive Photo Stage with Pulsing Hotspot Pins */}
          <div className="lg:col-span-8 relative h-[380px] sm:h-[500px] overflow-hidden rounded-[2rem] border border-[#D9CEBD] bg-[#1F1D1B] shadow-luxury">
            <AnimatePresence mode="wait">
              <motion.div
                key={scene.id}
                initial={{ opacity: 0, scale: 1.03 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.75, ease: LUXURY_EASE }}
                className="h-full w-full"
              >
                <SafeImage
                  src={scene.image}
                  alt={scene.name}
                  className="h-full w-full object-cover"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#1F1D1B]/55 via-transparent to-transparent" />
              </motion.div>
            </AnimatePresence>

            {/* Scene Badge */}
            <div className="absolute top-5 left-5 inline-flex items-center gap-1.5 rounded-full bg-[#1F1D1B]/80 backdrop-blur-md border border-white/15 px-3.5 py-1.5 text-[11px] font-medium text-[#FAF8F5]">
              <MapPin className="w-3.5 h-3.5 text-[#C9A978]" />
              {scene.location}
            </div>

            {/* Hotspot Pins */}
            {scene.pins.map((pin) => {
              const selected = pin.id === activePin.id;
              return (
                <button
                  key={pin.id}
                  type="button"
                  onClick={() => setActivePinId(pin.id)}
                  onMouseEnter={() => setActivePinId(pin.id)}
                  style={{ left: `${pin.xPct}%`, top: `${pin.yPct}%` }}
                  className="absolute -translate-x-1/2 -translate-y-1/2 z-10 group focus:outline-none"
                  aria-label={`Inspect ${pin.title}`}
                >
                  {!selected && (
                    <span className="absolute inset-0 rounded-full bg-[#C9A978] animate-ping opacity-60" />
                  )}
                  <span
                    className={`relative flex h-9 w-9 items-center justify-center rounded-full border-2 shadow-xl transition-transform duration-300 ${
                      selected
                        ? 'scale-115 border-white bg-[#1F1D1B] text-[#C9A978]'
                        : 'border-[#FAF8F5] bg-[#B08D57] text-[#1F1D1B] group-hover:scale-110'
                    }`}
                  >
                    <Plus
                      className={`w-4 h-4 transition-transform duration-300 ${
                        selected ? 'rotate-45' : ''
                      }`}
                    />
                  </span>
                </button>
              );
            })}
          </div>

          {/* Right Spec Inspector Card */}
          <div className="lg:col-span-4 rounded-[2rem] border border-[#EAE2D6] bg-white p-7 sm:p-8 shadow-luxury flex flex-col justify-between space-y-6">
            <AnimatePresence mode="wait">
              <motion.div
                key={activePin.id}
                initial={{ opacity: 0, y: 14 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                transition={{ duration: 0.45, ease: LUXURY_EASE }}
                className="space-y-5"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="text-[10px] font-semibold uppercase tracking-[0.22em] text-[#9A7B4F]">
                    {activePin.category}
                  </span>
                  <span className="rounded-full bg-[#F4EFE6] border border-[#D9CEBD] px-3 py-1 text-[10px] font-semibold text-[#1F1D1B]">
                    {activePin.tierBadge}
                  </span>
                </div>

                <h3 className="font-serif text-3xl font-medium text-[#1F1D1B] leading-snug">
                  {activePin.title}
                </h3>

                <p className="text-sm leading-relaxed text-[#4A453F]">
                  {activePin.materialSpec}
                </p>

                <div className="flex items-center gap-3 rounded-2xl border border-[#EAE2D6] bg-[#FAF8F5] p-3.5">
                  <span
                    className="h-9 w-9 rounded-xl border border-[#D9CEBD] shrink-0 shadow-sm"
                    style={{ backgroundColor: activePin.finishHex }}
                  />
                  <div className="text-xs">
                    <div className="font-semibold text-[#1F1D1B]">Verified Studio Swatch</div>
                    <div className="text-[11px] text-[#9C8E7D]">
                      Available to inspect at Kothapet Studio
                    </div>
                  </div>
                </div>
              </motion.div>
            </AnimatePresence>

            {/* Quick Pin Selector Chips */}
            <div className="space-y-4 pt-2 border-t border-[#F4EFE6]">
              <div className="flex flex-wrap gap-1.5">
                {scene.pins.map((p, idx) => (
                  <button
                    key={p.id}
                    type="button"
                    onClick={() => setActivePinId(p.id)}
                    className={`rounded-full px-3 py-1 text-[10px] font-semibold transition ${
                      p.id === activePin.id
                        ? 'bg-[#1F1D1B] text-[#C9A978]'
                        : 'bg-[#F4EFE6] text-[#4A453F] hover:bg-[#EAE2D6]'
                    }`}
                  >
                    0{idx + 1} · {p.category.split(' ')[0]}
                  </button>
                ))}
              </div>

              <div className="flex flex-col gap-2.5">
                <button
                  type="button"
                  onClick={openJourneyModal}
                  className="inline-flex w-full items-center justify-center gap-2 rounded-full bg-[#1F1D1B] px-5 py-3 text-xs font-semibold uppercase tracking-widest text-white hover:bg-[#9A7B4F] transition"
                >
                  Use This Finish In My Home
                  <ArrowUpRight className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={() =>
                    openWhatsAppModal({
                      pageTitle: activePin.title,
                      pagePath: '/',
                      contextType: 'general',
                      customMessage: `Hello Urban Spacing Interiors, I loved the "${activePin.title}" (${activePin.materialSpec}) in your ${scene.name} showcase and would like pricing details for my home.`,
                    })
                  }
                  className="inline-flex w-full items-center justify-center gap-2 rounded-full border border-[#D9CEBD] px-5 py-2.5 text-xs font-semibold text-[#1F1D1B] hover:border-[#25D366] hover:text-emerald-700 transition"
                >
                  <MessageCircle className="w-4 h-4 text-[#25D366]" />
                  Ask Spec on WhatsApp
                </button>
              </div>
            </div>
          </div>
        </div>
      </RevealBlock>
    </section>
  );
};
