import React, { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { MessageCircle, X, ExternalLink, ShieldCheck, CheckCircle2, Phone } from 'lucide-react';
import { useApp } from '@/context/AppContext';
import { buildWhatsAppClickToChatUrl } from '@/services/whatsappService';
import { LUXURY_EASE } from '@/components/common/MotionReveal';

export const WhatsAppInquiryModal: React.FC = () => {
  const {
    whatsappModal,
    whatsappConfig,
    closeWhatsAppModal,
    logWhatsAppProceed,
    trackEvent,
    showToast,
  } = useApp();

  const [message, setMessage] = useState(whatsappModal.initialMessage);
  const [hasTrackedEdit, setHasTrackedEdit] = useState(false);
  const [preparedState, setPreparedState] = useState(false);

  useEffect(() => {
    setMessage(whatsappModal.initialMessage);
    setHasTrackedEdit(false);
    setPreparedState(false);
  }, [whatsappModal.initialMessage, whatsappModal.isOpen]);

  const handleEdit = (value: string) => {
    setMessage(value);
    if (!hasTrackedEdit && value !== whatsappModal.initialMessage) {
      setHasTrackedEdit(true);
      trackEvent({
        eventType: 'whatsapp_message_edited',
        pageName: whatsappModal.pageTitle,
        pagePath: whatsappModal.pagePath,
        title: 'Edited pre-filled WhatsApp message',
        details: `Customized inquiry text on ${whatsappModal.pageTitle}`,
      });
    }
  };

  const handleContinue = () => {
    logWhatsAppProceed(message);
    setPreparedState(true);
    const url = buildWhatsAppClickToChatUrl(whatsappConfig.businessNumber, message);
    window.open(url, '_blank', 'noopener,noreferrer');
    showToast(
      'WhatsApp Click-to-Chat Opened',
      'Your contextual enquiry message is ready to send on WhatsApp.'
    );
  };

  return (
    <AnimatePresence>
      {whatsappModal.isOpen && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.35 }}
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#1F1D1B]/60 backdrop-blur-sm p-4"
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.94, y: 18 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96, y: 12 }}
            transition={{ duration: 0.48, ease: LUXURY_EASE }}
            className="w-full max-w-lg overflow-hidden rounded-2xl border border-[#D9CEBD] bg-[#FAF8F5] shadow-2xl"
          >
        {/* Header */}
        <div className="flex items-center justify-between bg-[#1F1D1B] px-6 py-4 text-[#FAF8F5]">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-full bg-emerald-500 text-white">
              <MessageCircle className="h-5 w-5" />
            </div>
            <div>
              <h3 className="font-serif text-xl font-semibold tracking-wide text-white">
                WhatsApp Studio Concierge
              </h3>
              <p className="text-xs text-[#D9CEBD]">
                Direct conversation with URBAN SPACING INTERIORS
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={closeWhatsAppModal}
            className="rounded-lg p-1.5 text-[#D9CEBD] hover:bg-white/10 hover:text-white transition"
            aria-label="Close WhatsApp modal"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="p-6 space-y-5">
          {/* Business Contact Card */}
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[#EAE2D6] bg-white px-4 py-3">
            <div className="flex items-center gap-3">
              <div className="flex h-9 w-9 items-center justify-center rounded-full bg-emerald-50 text-emerald-700">
                <Phone className="h-4 w-4" />
              </div>
              <div>
                <div className="text-[11px] uppercase tracking-wider text-[#9C8E7D]">
                  Verified Studio WhatsApp
                </div>
                <div className="font-mono text-sm font-semibold text-[#1F1D1B]">
                  {whatsappConfig.displayPhone}
                </div>
              </div>
            </div>
            <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2.5 py-1 text-[11px] font-medium text-emerald-700">
              <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
              Context: {whatsappModal.contextName || whatsappModal.pageTitle}
            </span>
          </div>

          {/* Editable Pre-filled Message */}
          <div>
            <div className="flex items-center justify-between mb-1.5">
              <label
                htmlFor="wa-message-box"
                className="text-xs font-semibold uppercase tracking-wider text-[#4A453F]"
              >
                Pre-filled Contextual Message (Editable)
              </label>
              <button
                type="button"
                onClick={() => setMessage(whatsappModal.initialMessage)}
                className="text-xs text-[#9A7B4F] hover:underline"
              >
                Reset template
              </button>
            </div>
            <textarea
              id="wa-message-box"
              rows={4}
              value={message}
              onChange={(e) => handleEdit(e.target.value)}
              className="w-full rounded-xl border border-[#D9CEBD] bg-white px-4 py-3 text-sm text-[#1F1D1B] focus:border-[#9A7B4F] focus:outline-none focus:ring-2 focus:ring-[#9A7B4F]/20"
              placeholder="Write your message..."
            />
          </div>

          {preparedState && (
            <div className="flex items-start gap-2.5 rounded-xl border border-emerald-200 bg-emerald-50 p-3 text-xs text-emerald-900">
              <CheckCircle2 className="h-4 w-4 text-emerald-600 shrink-0 mt-0.5" />
              <div>
                <p className="font-semibold">Click-to-Chat launch recorded</p>
              <p className="text-emerald-800/80 mt-0.5">
                WhatsApp Click-to-Chat opened in a new tab with your message ready to send.
              </p>
            </div>
          </div>
        )}

        <div className="flex items-start gap-2 rounded-xl bg-[#F4EFE6] p-3 text-[11px] text-[#4A453F]">
          <ShieldCheck className="h-4 w-4 text-[#9A7B4F] shrink-0 mt-0.5" />
          <span>
            Clicking <strong>Continue to WhatsApp</strong> opens an external WhatsApp Click-to-Chat window with your pre-filled enquiry.
          </span>
        </div>

          <div className="flex items-center justify-end gap-3 pt-1">
            <button
              type="button"
              onClick={closeWhatsAppModal}
              className="rounded-xl border border-[#D9CEBD] px-4 py-2.5 text-sm font-medium text-[#4A453F] hover:bg-[#EAE2D6]/50 transition"
            >
              Cancel
            </button>
            <button
              type="button"
              onClick={handleContinue}
              disabled={!message.trim()}
              className="inline-flex items-center gap-2 rounded-xl bg-[#25D366] px-5 py-2.5 text-sm font-semibold text-white shadow-md hover:bg-[#1EBE5D] disabled:opacity-50 transition"
            >
              <MessageCircle className="h-4 w-4" />
              Continue to WhatsApp
              <ExternalLink className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>
      </motion.div>
    </motion.div>
      )}
    </AnimatePresence>
  );
};
