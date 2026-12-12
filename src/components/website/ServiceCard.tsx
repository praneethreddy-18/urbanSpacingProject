import React from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ArrowRight, Check } from 'lucide-react';
import { InteriorService } from '@/types';
import { SafeImage } from '@/components/common/SafeImage';
import { useApp } from '@/context/AppContext';
import { LUXURY_EASE } from '@/components/common/MotionReveal';

interface ServiceCardProps {
  service: InteriorService;
  compact?: boolean;
}

export const ServiceCard: React.FC<ServiceCardProps> = ({ service, compact = false }) => {
  const { trackEvent } = useApp();

  const handleExplore = () => {
    trackEvent({
      eventType: 'service_cta_click',
      pageName: 'Services',
      pagePath: '/services',
      title: `Clicked Explore ${service.name}`,
      details: `Navigated to /services/${service.slug}`,
    });
  };

  return (
    <motion.div
      whileHover={{ y: -6 }}
      transition={{ duration: 0.55, ease: LUXURY_EASE }}
      className="group flex h-full flex-col overflow-hidden rounded-2xl border border-[#EAE2D6] bg-white shadow-card hover:shadow-luxury transition-shadow duration-300"
    >
      <div className="relative h-60 overflow-hidden bg-[#EAE2D6]">
        <SafeImage
          src={service.heroImage}
          alt={service.name}
          className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-105"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-[#1F1D1B]/60 via-transparent to-transparent" />
        <div className="absolute bottom-3 left-4 right-4 flex items-center justify-between text-xs text-white/95">
          <span className="rounded-full bg-[#1F1D1B]/75 backdrop-blur-sm px-3 py-1 font-medium">
            {service.startingBudget}
          </span>
          <span className="rounded-full bg-white/20 backdrop-blur-sm px-3 py-1">
            {service.typicalTimeline}
          </span>
        </div>
      </div>

      <div className="flex flex-1 flex-col p-6">
        <h3 className="font-serif text-2xl font-semibold text-[#1F1D1B] group-hover:text-[#9A7B4F] transition-colors">
          {service.name}
        </h3>
        <p className="mt-2 text-sm leading-relaxed text-[#4A453F] line-clamp-2">
          {service.shortTagline}
        </p>

        {!compact && (
          <ul className="mt-4 space-y-1.5 border-t border-[#F4EFE6] pt-4">
            {service.benefits.slice(0, 2).map((b, i) => (
              <li key={i} className="flex items-start gap-2 text-xs text-[#4A453F]">
                <Check className="h-3.5 w-3.5 text-[#9A7B4F] shrink-0 mt-0.5" />
                <span>{b}</span>
              </li>
            ))}
          </ul>
        )}

        <div className="mt-auto pt-6 flex items-center gap-3">
          <Link
            to={`/services/${service.slug}`}
            onClick={handleExplore}
            className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-full border border-[#1F1D1B] px-4 py-2.5 text-xs font-semibold text-[#1F1D1B] hover:bg-[#1F1D1B] hover:text-white transition"
          >
            Explore Service
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>
          <Link
            to={`/book-consultation?service=${encodeURIComponent(service.name)}`}
            onClick={() =>
              trackEvent({
                eventType: 'service_cta_click',
                pageName: 'Services',
                pagePath: '/services',
                title: `Clicked Get Consultation (${service.name})`,
                details: 'Opened pre-filled consultation form',
              })
            }
            className="inline-flex items-center justify-center rounded-full bg-[#9A7B4F] px-4 py-2.5 text-xs font-semibold text-white hover:bg-[#7D633E] transition"
          >
            Get Consultation
          </Link>
        </div>
      </div>
    </motion.div>
  );
};
