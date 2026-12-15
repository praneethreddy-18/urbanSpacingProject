import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowUpRight } from 'lucide-react';
import { useApp } from '@/context/AppContext';
import { usePageTracking } from '@/hooks/usePageTracking';
import { ServiceCard } from '@/components/website/ServiceCard';
import { RevealBlock, StaggerGrid, StaggerItem } from '@/components/common/MotionReveal';
import { FloatingWhatsAppButton } from '@/components/website/FloatingWhatsAppButton';

export const ServicesPage: React.FC = () => {
  usePageTracking('Services', '/services');
  const { services } = useApp();
  const activeServices = services.filter((s) => s.isActive);

  return (
    <div className="bg-[#FAF8F5]">
      <section className="border-b border-[#EAE2D6] bg-[#F4EFE6] py-16">
        <RevealBlock className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 flex flex-col lg:flex-row lg:items-end justify-between gap-6">
          <div className="max-w-2xl">
            <span className="text-xs font-semibold uppercase tracking-[0.25em] text-[#9A7B4F]">
              Tailored Interior Disciplines
            </span>
            <h1 className="mt-2 font-serif text-5xl sm:text-6xl font-medium text-[#1F1D1B]">
              Design & Turnkey Services
            </h1>
            <p className="mt-4 text-base text-[#4A453F]">
              From scaled Floor Plans and Furniture Layouts to photorealistic 3D Visualisations, GFC Production Drawings, and False Ceiling Designs, explore our five core architectural disciplines.
            </p>
          </div>
          <Link
            to="/book-consultation"
            className="inline-flex items-center gap-2 rounded-full bg-[#1F1D1B] px-6 py-3.5 text-xs font-semibold uppercase tracking-widest text-white hover:bg-[#9A7B4F] transition self-start"
          >
            Request Custom Proposal
            <ArrowUpRight className="w-4 h-4" />
          </Link>
        </RevealBlock>
      </section>

      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <StaggerGrid className="grid grid-cols-1 gap-8 md:grid-cols-2 lg:grid-cols-3">
          {activeServices.map((srv) => (
            <StaggerItem key={srv.id}>
              <ServiceCard service={srv} />
            </StaggerItem>
          ))}
        </StaggerGrid>
      </section>

      <FloatingWhatsAppButton pageTitle="Services" pagePath="/services" contextType="general" />
    </div>
  );
};
