import React from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowUpRight,
  CheckCircle2,
  Compass,
  Eye,
  Mail,
  MapPin,
  MessageCircle,
  Phone,
  Target,
  UserCheck,
} from 'lucide-react';
import { useApp } from '@/context/AppContext';
import { usePageTracking } from '@/hooks/usePageTracking';
import { SafeImage } from '@/components/common/SafeImage';
import { RevealBlock, StaggerGrid, StaggerItem } from '@/components/common/MotionReveal';
import { FloatingWhatsAppButton } from '@/components/website/FloatingWhatsAppButton';
import { STUDIO_GOOGLE_MAPS_URL } from '@/utils/mapsLinks';

export const AboutPage: React.FC = () => {
  usePageTracking('About Us', '/about');
  const { websiteSettings, services, openWhatsAppModal } = useApp();
  const activeServices = services.filter((s) => s.isActive);

  return (
    <div className="bg-[#FAF8F5]">
      {/* Studio Introduction Header */}
      <section className="border-b border-[#EAE2D6] bg-[#F4EFE6] py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
          <div className="lg:col-span-7 space-y-5">
            <span className="text-xs font-semibold uppercase tracking-[0.25em] text-[#9A7B4F]">
              About {websiteSettings.companyName}
            </span>
            <h1 className="font-serif text-5xl sm:text-6xl font-medium leading-tight text-[#1F1D1B]">
              Designing Beautiful Spaces with Architectural Clarity
            </h1>
            <p className="text-base leading-relaxed text-[#4A453F]">
              Headquartered in Kothapet, Hyderabad, {websiteSettings.companyName} is an architectural interior design studio led by Founder &amp; Interior Architect{' '}
              <strong className="text-[#1F1D1B]">Prudhvi Jonnalagadda</strong>. We bring structured spatial planning, 3D clarity, and millimeter-accurate technical documentation to residential and commercial interiors.
            </p>
          </div>
          <div className="lg:col-span-5">
            <div className="overflow-hidden rounded-3xl border border-[#D9CEBD] shadow-luxury">
              <SafeImage
                src="/images/services/3d-visualisations.jpg"
                alt="URBAN SPACING INTERIORS design studio"
                className="h-80 w-full object-cover"
              />
            </div>
          </div>
        </div>
      </section>

      {/* Founder & Interior Architect Spotlight */}
      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <RevealBlock className="overflow-hidden rounded-[2rem] border border-[#D9CEBD] bg-[#1F1D1B] text-[#FAF8F5] shadow-luxury">
          <div className="grid grid-cols-1 lg:grid-cols-12">
            <div className="lg:col-span-5 relative flex flex-col justify-between bg-[#1F1D1B] border-b lg:border-b-0 lg:border-r border-[#C9A978]/20">
              <div className="relative h-80 sm:h-96 overflow-hidden bg-[#2A2622]">
                <SafeImage
                  src="/images/founder-prudhvi.jpg"
                  alt="Prudhvi Jonnalagadda — Founder & Interior Architect"
                  className="h-full w-full object-cover object-[50%_20%]"
                />
                <div className="pointer-events-none absolute inset-x-0 bottom-0 h-16 bg-gradient-to-t from-[#1F1D1B] to-transparent" />
                <div className="absolute top-5 left-5">
                  <span className="inline-flex items-center gap-2 rounded-full border border-[#C9A978]/45 bg-[#1F1D1B]/80 backdrop-blur-sm px-3.5 py-1.5 text-[11px] font-semibold uppercase tracking-[0.2em] text-[#C9A978]">
                    <UserCheck className="w-3.5 h-3.5" />
                    Principal Leadership
                  </span>
                </div>
              </div>

              <div className="p-6 sm:px-8 space-y-5 bg-[#1F1D1B]">
                <div>
                  <h2 className="font-serif text-3xl sm:text-4xl font-medium text-white leading-tight">
                    Prudhvi Jonnalagadda
                  </h2>
                  <p className="mt-1 text-xs font-semibold uppercase tracking-[0.22em] text-[#C9A978]">
                    Founder &amp; Interior Architect
                  </p>
                </div>

                <div className="space-y-3 border-t border-white/10 pt-5 text-xs text-[#D9CEBD]">
                  <div className="flex items-center gap-2.5">
                    <Phone className="w-4 h-4 text-[#C9A978] shrink-0" />
                    <a href={`tel:${websiteSettings.phone}`} className="hover:text-white transition">
                      {websiteSettings.phone}
                    </a>
                  </div>
                  <div className="flex items-center gap-2.5">
                    <Mail className="w-4 h-4 text-[#C9A978] shrink-0" />
                    <a href={`mailto:${websiteSettings.email}`} className="hover:text-white transition">
                      {websiteSettings.email}
                    </a>
                  </div>
                  <div className="flex items-start gap-2.5">
                    <MapPin className="w-4 h-4 text-[#C9A978] shrink-0 mt-0.5" />
                    <a
                      href={STUDIO_GOOGLE_MAPS_URL}
                      target="_blank"
                      rel="noreferrer"
                      title="Open Urban Spacing Interiors on Google Maps"
                      className="leading-relaxed hover:text-[#C9A978] hover:underline transition-colors cursor-pointer"
                    >
                      {websiteSettings.address}, {websiteSettings.city}
                    </a>
                  </div>
                </div>
              </div>
            </div>

            <div className="lg:col-span-7 p-8 sm:p-12 flex flex-col justify-between space-y-6 bg-[#FAF8F5] text-[#1F1D1B]">
              <div className="space-y-4">
                <span className="text-xs font-semibold uppercase tracking-[0.22em] text-[#9A7B4F]">
                  Architectural Direction
                </span>
                <h3 className="font-serif text-3xl font-medium text-[#1F1D1B]">
                  From Measured Space Planning to Site-Ready Drawings
                </h3>
                <p className="text-sm sm:text-base leading-relaxed text-[#4A453F]">
                  At {websiteSettings.companyName}, every commission is personally guided by{' '}
                  <strong className="text-[#1F1D1B]">Prudhvi Jonnalagadda</strong>—ensuring that spatial circulation, furniture proportions, ceiling lighting levels, and technical carpentry joinery work harmoniously before site execution begins.
                </p>
                <div className="pt-2">
                  <div className="text-[11px] font-semibold uppercase tracking-[0.18em] text-[#4A453F] mb-3">
                    Core Studio Deliverables
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {activeServices.map((srv) => (
                      <Link
                        key={srv.id}
                        to={`/services/${srv.slug}`}
                        className="rounded-full border border-[#D9CEBD] bg-white px-4 py-1.5 text-xs font-semibold text-[#1F1D1B] hover:border-[#9A7B4F] hover:text-[#9A7B4F] transition"
                      >
                        {srv.name}
                      </Link>
                    ))}
                  </div>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-3 pt-4 border-t border-[#EAE2D6]">
                <Link
                  to="/book-consultation"
                  className="inline-flex items-center gap-2 rounded-full bg-[#1F1D1B] px-6 py-3 text-xs font-semibold uppercase tracking-widest text-white hover:bg-[#9A7B4F] transition"
                >
                  Book a Consultation
                  <ArrowUpRight className="w-4 h-4" />
                </Link>
                <button
                  type="button"
                  onClick={() =>
                    openWhatsAppModal({
                      pageTitle: 'About Us — Urban Spacing Interiors',
                      pagePath: '/about',
                      contextType: 'general',
                    })
                  }
                  className="inline-flex items-center gap-2 rounded-full border border-[#D9CEBD] bg-white px-5 py-3 text-xs font-semibold text-[#1F1D1B] hover:border-[#25D366] hover:text-[#1EBE5D] transition"
                >
                  <MessageCircle className="w-4 h-4 text-[#25D366]" />
                  Connect on WhatsApp
                </button>
              </div>
            </div>
          </div>
        </RevealBlock>
      </section>

      {/* Vision, Mission, Philosophy */}
      <section className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
        <StaggerGrid className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {[
            {
              icon: Eye,
              title: 'Our Vision',
              text: 'To craft thoughtful, livable spaces across Hyderabad and Telangana through clean architectural proportions, natural materiality, and timeless detail.',
            },
            {
              icon: Target,
              title: 'Our Mission',
              text: 'To give homeowners and businesses complete visual and technical clarity—bridging concept 3D visualisations and site-ready production drawings seamlessly.',
            },
            {
              icon: Compass,
              title: 'Design Philosophy',
              text: 'We design around daily ergonomics, natural daylight, and restrained elegance—pairing durable stone, wood veneer, and warm lighting for lasting comfort.',
            },
          ].map((card) => {
            const Icon = card.icon;
            return (
              <StaggerItem key={card.title}>
                <div className="h-full rounded-2xl border border-[#EAE2D6] bg-white p-8 shadow-card">
                  <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#F4EFE6] text-[#9A7B4F]">
                    <Icon className="w-5 h-5" />
                  </div>
                  <h2 className="mt-5 font-serif text-3xl font-medium text-[#1F1D1B]">{card.title}</h2>
                  <p className="mt-3 text-sm leading-relaxed text-[#4A453F]">{card.text}</p>
                </div>
              </StaggerItem>
            );
          })}
        </StaggerGrid>
      </section>

      {/* Studio Process & Consultation CTA */}
      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <RevealBlock className="rounded-3xl border border-[#EAE2D6] bg-white p-8 sm:p-12 shadow-card grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
          <div className="lg:col-span-7 space-y-4">
            <span className="text-xs font-semibold uppercase tracking-[0.2em] text-[#9A7B4F]">
              How We Work
            </span>
            <h2 className="font-serif text-3xl sm:text-4xl font-medium text-[#1F1D1B]">
              Structured Architectural Workflow from Floor Plan to Ceiling Detail
            </h2>
            <ul className="space-y-2.5 pt-2 text-sm text-[#4A453F]">
              {[
                'Scaled 2D Floor Plans & Ergonomic Furniture Layouts tailored to your property',
                'Photorealistic 3D Visualisations to preview finishes and lighting with confidence',
                'Complete GFC Production Drawings & False Ceiling Plans ready for site execution',
              ].map((item) => (
                <li key={item} className="flex items-start gap-2.5">
                  <CheckCircle2 className="w-4 h-4 text-[#9A7B4F] shrink-0 mt-0.5" />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </div>
          <div className="lg:col-span-5 flex lg:justify-end">
            <Link
              to="/book-consultation"
              className="inline-flex items-center gap-2 rounded-full bg-[#1F1D1B] px-8 py-4 text-xs font-semibold uppercase tracking-widest text-white hover:bg-[#9A7B4F] transition"
            >
              Schedule a Studio Meeting
              <ArrowUpRight className="w-4 h-4" />
            </Link>
          </div>
        </RevealBlock>
      </section>

      <FloatingWhatsAppButton pageTitle="About Us" pagePath="/about" contextType="general" />
    </div>
  );
};
