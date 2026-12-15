import React from 'react';
import { motion } from 'framer-motion';
import { MessageCircle, Phone } from 'lucide-react';
import { useApp } from '@/context/AppContext';

interface FloatingWhatsAppButtonProps {
  pageTitle: string;
  pagePath: string;
  contextType?: 'general' | 'service' | 'project' | 'consultation';
  contextName?: string;
}

export const FloatingWhatsAppButton: React.FC<FloatingWhatsAppButtonProps> = ({
  pageTitle,
  pagePath,
  contextType = 'general',
  contextName,
}) => {
  const { whatsappConfig, websiteSettings, openWhatsAppModal, trackEvent } = useApp();

  const sanitizedPhone = websiteSettings.phone.replace(/[^+\d]/g, '');
  const telHref = `tel:${sanitizedPhone}`;

  const handleWhatsAppClick = () => {
    trackEvent({
      eventType: 'whatsapp_clicked',
      pageName: pageTitle,
      pagePath,
      title: 'Clicked floating WhatsApp button',
      details: contextName ? `${contextType}: ${contextName}` : pageTitle,
    });
    openWhatsAppModal({
      pageTitle,
      pagePath,
      contextType,
      contextName,
    });
  };

  const handleCallClick = () => {
    trackEvent({
      eventType: 'service_cta_click',
      pageName: pageTitle,
      pagePath,
      title: 'Clicked floating Call button',
      details: websiteSettings.phone,
    });
  };

  return (
    <div className="fixed bottom-5 right-5 z-40 flex flex-col items-end gap-2.5">
      {/* Direct Mobile Dialer Call Button */}
      <motion.a
        href={telHref}
        onClick={handleCallClick}
        initial={{ opacity: 0, scale: 0.85, y: 12 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        whileHover={{ scale: 1.05 }}
        whileTap={{ scale: 0.96 }}
        transition={{ duration: 0.35 }}
        className="group flex items-center gap-2.5 rounded-full border border-[#C9A978]/50 bg-[#1F1D1B] p-3.5 sm:pl-4 sm:pr-5 sm:py-3 text-[#FAF8F5] shadow-xl shadow-black/25 hover:border-[#C9A978] hover:bg-[#2C2824] transition-colors"
        aria-label={`Call ${websiteSettings.phone}`}
        title={`Call ${websiteSettings.phone}`}
      >
        <Phone className="h-5 w-5 text-[#C9A978]" />
        <span className="text-xs font-semibold tracking-wide hidden sm:inline">
          Call Studio
        </span>
      </motion.a>

      {/* Floating WhatsApp Button */}
      {whatsappConfig.floatingEnabled && (
        <motion.button
          type="button"
          onClick={handleWhatsAppClick}
          initial={{ opacity: 0, scale: 0.85, y: 16 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.96 }}
          transition={{ duration: 0.35, delay: 0.05 }}
          className="relative group flex items-center gap-2.5 rounded-full bg-[#25D366] p-3.5 sm:pl-4 sm:pr-5 sm:py-3.5 text-white shadow-xl shadow-emerald-950/20 hover:bg-[#1EBE5D] transition-colors"
          aria-label="Inquire on WhatsApp"
        >
          <MessageCircle className="h-5 w-5 fill-white/15" />
          <span className="text-xs font-semibold tracking-wide hidden sm:inline">
            Chat on WhatsApp
          </span>
          <span className="absolute -top-1 -right-1 flex h-3.5 w-3.5">
            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-300 opacity-75" />
            <span className="relative inline-flex rounded-full h-3.5 w-3.5 bg-white border-2 border-[#25D366]" />
          </span>
        </motion.button>
      )}
    </div>
  );
};
