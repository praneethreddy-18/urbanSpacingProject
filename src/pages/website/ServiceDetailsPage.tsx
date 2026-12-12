import React, { useEffect } from 'react';
import { Link, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  ArrowUpRight,
  CheckCircle2,
  Clock,
  MessageCircle,
  Sparkles,
  Wallet,
} from 'lucide-react';
import { useApp } from '@/context/AppContext';
import { usePageTracking } from '@/hooks/usePageTracking';
import { SafeImage } from '@/components/common/SafeImage';
import { ProjectCard } from '@/components/website/ProjectCard';
import { TestimonialCard } from '@/components/website/TestimonialCard';
import { FloatingWhatsAppButton } from '@/components/website/FloatingWhatsAppButton';

export const ServiceDetailsPage: React.FC = () => {
  const { slug } = useParams<{ slug: string }>();
  const {
    services,
    projects,
    testimonials,
    recordServiceView,
    trackEvent,
    openWhatsAppModal,
  } = useApp();

  const service =
    services.find((s) => s.slug === slug) || services.find((s) => s.isActive) || services[0];

  usePageTracking(service.name, `/services/${service.slug}`);

  useEffect(() => {
    if (!service) return;
    recordServiceView(service.id);
    trackEvent({
      eventType: 'service_viewed',
      pageName: service.name,
      pagePath: `/services/${service.slug}`,
      title: `Opened ${service.name}`,
      details: `Viewed features, timeline (${service.typicalTimeline}), and starting investment`,
      metadata: { serviceId: service.id },
    });
  }, [service.id]); // eslint-disable-line react-hooks/exhaustive-deps

  const relatedProjects = projects.slice(0, 3);
  const serviceTestimonials = testimonials.filter((t) => t.isActive).slice(0, 2);

  return (
    <div className="bg-[#FAF8F5]">
      {/* Hero Banner */}
      <section className="relative h-[54vh] min-h-[420px] flex items-end bg-[#1F1D1B] overflow-hidden">
        <SafeImage
          src={service.heroImage}
          alt={service.name}
          className="absolute inset-0 h-full w-full object-cover opacity-60"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-[#1F1D1B] via-[#1F1D1B]/55 to-transparent" />

        <div className="relative mx-auto w-full max-w-7xl px-4 pb-12 sm:px-6 lg:px-8 text-white">
          <Link
            to="/services"
            className="inline-flex items-center gap-1.5 text-xs uppercase tracking-widest text-[#C9A978] hover:underline mb-4"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            All Services
          </Link>
          <h1 className="font-serif text-4xl sm:text-6xl font-medium">{service.name}</h1>
          <p className="mt-3 max-w-2xl text-base text-[#EAE2D6]">{service.shortTagline}</p>

          <div className="mt-6 flex flex-wrap items-center gap-4 text-xs">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-white/10 px-4 py-2 backdrop-blur-sm">
              <Wallet className="w-3.5 h-3.5 text-[#C9A978]" />
              Starting {service.startingBudget}
            </span>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-white/10 px-4 py-2 backdrop-blur-sm">
              <Clock className="w-3.5 h-3.5 text-[#C9A978]" />
              Timeline: {service.typicalTimeline}
            </span>
          </div>
        </div>
      </section>

      {/* Main Content */}
      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-12 gap-12">
        <div className="lg:col-span-8 space-y-12">
          <div>
            <span className="text-xs font-semibold uppercase tracking-[0.2em] text-[#9A7B4F]">
              Service Overview
            </span>
            <p className="mt-3 text-base sm:text-lg leading-relaxed text-[#4A453F]">
              {service.description}
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-8">
            <div className="rounded-2xl border border-[#EAE2D6] bg-white p-7 shadow-card">
              <h2 className="font-serif text-2xl font-semibold text-[#1F1D1B] flex items-center gap-2">
                <Sparkles className="w-5 h-5 text-[#9A7B4F]" />
                Design Features
              </h2>
              <ul className="mt-5 space-y-3">
                {service.designFeatures.map((f, i) => (
                  <li key={i} className="flex items-start gap-2.5 text-sm text-[#4A453F]">
                    <CheckCircle2 className="w-4 h-4 text-[#9A7B4F] shrink-0 mt-0.5" />
                    <span>{f}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="rounded-2xl border border-[#EAE2D6] bg-white p-7 shadow-card">
              <h2 className="font-serif text-2xl font-semibold text-[#1F1D1B]">
                Client Benefits
              </h2>
              <ul className="mt-5 space-y-3">
                {service.benefits.map((b, i) => (
                  <li key={i} className="flex items-start gap-2.5 text-sm text-[#4A453F]">
                    <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                    <span>{b}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>

          {/* Gallery */}
          {service.gallery.length > 0 && (
            <div>
              <h2 className="font-serif text-3xl font-medium text-[#1F1D1B] mb-5">
                Material & Design Gallery
              </h2>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                {service.gallery.map((img, idx) => (
                  <div
                    key={idx}
                    onClick={() =>
                      trackEvent({
                        eventType: 'gallery_interaction',
                        pageName: service.name,
                        pagePath: `/services/${service.slug}`,
                        title: `Inspected ${service.name} gallery photo #${idx + 1}`,
                        details: 'Clicked service gallery thumbnail',
                      })
                    }
                    className="cursor-pointer overflow-hidden rounded-2xl border border-[#EAE2D6] h-52 group"
                  >
                    <SafeImage
                      src={img}
                      alt={`${service.name} gallery ${idx + 1}`}
                      className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                    />
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Sticky Sidebar CTA */}
        <aside className="lg:col-span-4">
          <div className="sticky top-24 rounded-3xl border border-[#D9CEBD] bg-white p-7 shadow-luxury space-y-5">
            <span className="text-[11px] font-semibold uppercase tracking-[0.2em] text-[#9A7B4F]">
              Start Your Project
            </span>
            <h3 className="font-serif text-3xl font-medium text-[#1F1D1B]">
              Interested in {service.name}?
            </h3>
            <p className="text-sm text-[#4A453F] leading-relaxed">
              Share your floor plan or schedule a studio walkthrough for an itemized budget estimate and 3D concept preview.
            </p>

            <div className="space-y-3 pt-2">
              <Link
                to={`/book-consultation?service=${encodeURIComponent(service.name)}`}
                onClick={() =>
                  trackEvent({
                    eventType: 'service_cta_click',
                    pageName: service.name,
                    pagePath: `/services/${service.slug}`,
                    title: `Clicked Book Consultation (${service.name})`,
                    details: 'Opened consultation booking from Service Details',
                  })
                }
                className="flex w-full items-center justify-center gap-2 rounded-full bg-[#1F1D1B] px-6 py-3.5 text-xs font-semibold uppercase tracking-widest text-white hover:bg-[#9A7B4F] transition"
              >
                Book Free Consultation
                <ArrowUpRight className="w-4 h-4" />
              </Link>

              <button
                type="button"
                onClick={() =>
                  openWhatsAppModal({
                    pageTitle: service.name,
                    pagePath: `/services/${service.slug}`,
                    contextType: 'service',
                    contextName: service.name,
                  })
                }
                className="flex w-full items-center justify-center gap-2 rounded-full bg-[#25D366] px-6 py-3.5 text-xs font-semibold uppercase tracking-widest text-white hover:bg-[#1EBE5D] transition"
              >
                <MessageCircle className="w-4 h-4" />
                WhatsApp Service Inquiry
              </button>
            </div>
          </div>
        </aside>
      </section>

      {/* Related Projects */}
      <section className="bg-[#F4EFE6] border-t border-[#EAE2D6] py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <h2 className="font-serif text-3xl sm:text-4xl font-medium text-[#1F1D1B] mb-8">
            Related Portfolio Works
          </h2>
          <div className="grid grid-cols-1 gap-8 md:grid-cols-3">
            {relatedProjects.map((prj) => (
              <ProjectCard key={prj.id} project={prj} />
            ))}
          </div>
        </div>
      </section>

      {/* Testimonials */}
      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <h2 className="font-serif text-3xl font-medium text-[#1F1D1B] mb-8">
          Client Testimonials
        </h2>
        <div className="grid grid-cols-1 gap-8 md:grid-cols-2">
          {serviceTestimonials.map((t) => (
            <TestimonialCard key={t.id} testimonial={t} />
          ))}
        </div>
      </section>

      <FloatingWhatsAppButton
        pageTitle={service.name}
        pagePath={`/services/${service.slug}`}
        contextType="service"
        contextName={service.name}
      />
    </div>
  );
};
