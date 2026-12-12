import React from 'react';
import { Outlet, useLocation } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { Navbar } from '@/components/website/Navbar';
import { Footer } from '@/components/website/Footer';
import { WhatsAppInquiryModal } from '@/components/modals/WhatsAppInquiryModal';
import { MultiStepConsultationModal } from '@/components/modals/MultiStepConsultationModal';
import { LUXURY_EASE, ScrollProgressBar } from '@/components/common/MotionReveal';

export const PublicLayout: React.FC = () => {
  const location = useLocation();

  return (
    <div className="min-h-screen flex flex-col bg-[#FAF8F5] text-[#1F1D1B]">
      <ScrollProgressBar />
      <Navbar />
      <main className="flex-1">
        <AnimatePresence mode="wait">
          <motion.div
            key={location.pathname}
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            transition={{ duration: 0.6, ease: LUXURY_EASE }}
          >
            <Outlet />
          </motion.div>
        </AnimatePresence>
      </main>
      <Footer />
      <MultiStepConsultationModal />
      <WhatsAppInquiryModal />
    </div>
  );
};
