import React, { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { ChevronDown, HelpCircle, MessageCircle, PhoneCall } from 'lucide-react';
import { useApp } from '@/context/AppContext';
import { LUXURY_EASE, RevealBlock } from '@/components/common/MotionReveal';

const STUDIO_FAQS = [
  {
    q: 'Do you provide standalone design & drawings, or full turnkey execution as well?',
    a: 'We support both. You can commission us exclusively for Floor Plans, Furniture Layouts, 3D Visualisations, GFC Production Drawings, and False Ceiling Designs—or engage our Kothapet studio for complete end-to-end execution across Hyderabad & Telangana.',
  },
  {
    q: 'How long does it take to receive Floor Plans, 3D Visualisations & Production Drawings?',
    a: 'Measured 2D Floor Plans and Furniture Layouts typically take 5–10 days. Photorealistic 3D Visualisations take 10–18 days depending on room count, and complete GFC Production Drawings + False Ceiling RCP packages take 10–15 days after design sign-off.',
  },
  {
    q: 'What do I need to share to start my Floor Plan or Furniture Layout?',
    a: 'Simply share your builder floor plan PDF/photo (or approximate room dimensions) along with your family requirements. For existing sites in Hyderabad, our team schedules an on-site laser measurement visit.',
  },
  {
    q: 'Can site carpenters and electricians work directly from your Production Drawings?',
    a: 'Yes. Every GFC Production Drawing includes millimeter-accurate internal carcass divisions, hardware callouts, laminate/veneer codes, switchboard heights, and ceiling drop levels so site teams execute cleanly without guesswork.',
  },
  {
    q: 'How are Urban Spacing Interiors’ design fees structured?',
    a: 'Fees depend on whether you need individual design deliverables (such as Floor Plans, 3D Visualisations, or False Ceiling Designs) or a full package, scaled transparently by total sq.ft or number of rooms. Request a quick callback for a clear upfront estimate.',
  },
] as const;

interface ClientFaqSectionProps {
  onRequestCallback?: () => void;
}

export const ClientFaqSection: React.FC<ClientFaqSectionProps> = ({ onRequestCallback }) => {
  const { openWhatsAppModal } = useApp();
  const [openIdx, setOpenIdx] = useState<number>(0);

  return (
    <section className="border-t border-[#EAE2D6] bg-white py-20">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-12 gap-12 items-start">
        <RevealBlock className="lg:col-span-5 space-y-5 lg:sticky lg:top-28">
          <span className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-[0.25em] text-[#9A7B4F]">
            <HelpCircle className="w-3.5 h-3.5" />
            Client Guide
          </span>
          <h2 className="font-serif text-4xl sm:text-5xl font-medium leading-tight text-[#1F1D1B]">
            Questions Before You Begin?
          </h2>
          <p className="text-sm sm:text-base leading-relaxed text-[#4A453F]">
            Clear answers on how our architectural drawings, 3D visualisations, timelines, and studio consultation process work for Hyderabad homes and commercial spaces.
          </p>

          <div className="flex flex-wrap items-center gap-3 pt-2">
            {onRequestCallback && (
              <button
                type="button"
                onClick={onRequestCallback}
                className="inline-flex items-center gap-2 rounded-full bg-[#1F1D1B] px-6 py-3 text-xs font-semibold uppercase tracking-widest text-white hover:bg-[#9A7B4F] transition"
              >
                <PhoneCall className="w-3.5 h-3.5" />
                Request Callback
              </button>
            )}
            <button
              type="button"
              onClick={() =>
                openWhatsAppModal({
                  pageTitle: 'Client FAQ Section',
                  pagePath: '/',
                  contextType: 'general',
                })
              }
              className="inline-flex items-center gap-2 rounded-full border border-[#D9CEBD] px-5 py-3 text-xs font-semibold text-[#1F1D1B] hover:border-[#25D366] hover:text-[#1EBE5D] transition"
            >
              <MessageCircle className="w-4 h-4 text-[#25D366]" />
              Ask on WhatsApp
            </button>
          </div>
        </RevealBlock>

        <div className="lg:col-span-7 space-y-3">
          {STUDIO_FAQS.map((item, idx) => {
            const isOpen = openIdx === idx;
            return (
              <div
                key={item.q}
                className={`rounded-2xl border transition-colors ${
                  isOpen
                    ? 'border-[#C9A978] bg-[#FAF8F5]'
                    : 'border-[#EAE2D6] bg-white hover:border-[#D9CEBD]'
                }`}
              >
                <button
                  type="button"
                  onClick={() => setOpenIdx(isOpen ? -1 : idx)}
                  aria-expanded={isOpen}
                  className="flex w-full items-center justify-between gap-4 px-6 py-5 text-left"
                >
                  <span className="font-serif text-xl sm:text-2xl font-medium text-[#1F1D1B]">
                    {item.q}
                  </span>
                  <ChevronDown
                    className={`w-5 h-5 shrink-0 text-[#9A7B4F] transition-transform duration-300 ${
                      isOpen ? 'rotate-180' : ''
                    }`}
                  />
                </button>

                <AnimatePresence initial={false}>
                  {isOpen && (
                    <motion.div
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: 'auto', opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                      transition={{ duration: 0.35, ease: LUXURY_EASE }}
                      className="overflow-hidden"
                    >
                      <p className="px-6 pb-6 text-sm leading-relaxed text-[#4A453F]">
                        {item.a}
                      </p>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
};
