import React from 'react';
import { motion } from 'framer-motion';
import { MessageCircle } from 'lucide-react';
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
  const { whatsappConfig, openWhatsAppModal, trackEvent } = useApp();

  if (!whatsappConfig.floatingEnabled) return null;

  const handleClick = () => {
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

  return (
    <motion.button
      type="button"
      onClick={handleClick}
      initial={{ opacity: 0, scale: 0.85, y: 16 }}
      animate={{ opacity: 1, scale: 1, y: 0 }}
      whileHover={{ scale: 1.05 }}
      whileTap={{ scale: 0.96 }}
      transition={{ duration: 0.35 }}
      className="fixed bottom-5 right-5 z-40 group flex items-center gap-2.5 rounded-full bg-[#25D366] pl-4 pr-5 py-3.5 text-white shadow-xl shadow-emerald-950/20 hover:bg-[#1EBE5D] transition-colors"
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
  );
};
