import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  ArrowRight,
  ArrowUpRight,
  Compass,
  PhoneCall,
  ShieldCheck,
  Sparkles,
  CheckCircle2,
  Layers,
  MapPin,
  Star,
} from 'lucide-react';
import { useApp } from '@/context/AppContext';
import { usePageTracking } from '@/hooks/usePageTracking';
import { SafeImage } from '@/components/common/SafeImage';
import {
  LUXURY_EASE,
  RevealBlock,
  StaggerGrid,
  StaggerItem,
} from '@/components/common/MotionReveal';
import { TestimonialCard } from '@/components/website/TestimonialCard';
import { ArchitecturalHero } from '@/components/website/ArchitecturalHero';
import { ServicesScrollFlow } from '@/components/website/ServicesScrollFlow';
import { SpaceEstimatorSection } from '@/components/website/SpaceEstimatorSection';
import { PlanToVisualShowcase } from '@/components/website/PlanToVisualShowcase';
import { ClientFaqSection } from '@/components/website/ClientFaqSection';
import { QuickPhoneCallbackForm } from '@/components/forms/QuickPhoneCallbackForm';
import { ScrollTriggeredContactModal } from '@/components/modals/ScrollTriggeredContactModal';
import { FloatingWhatsAppButton } from '@/components/website/FloatingWhatsAppButton';
import {
  GooglePlaceReview,
  fetchGoogleFourFiveStarReviews,
} from '@/services/googleSheetsService';
import { STUDIO_GOOGLE_MAPS_URL, getGoogleMapsLocationUrl } from '@/utils/mapsLinks';

const PHONE_SUBMITTED_STORAGE_KEY = 'urban_spacing_phone_submitted';

export const HomePage: React.FC = () => {
  usePageTracking('Homepage', '/');
  const { websiteSettings, services, projects, testimonials, openWhatsAppModal } = useApp();

  const activeServices = services.filter((s) => s.isActive);

  const [phoneSubmitted, setPhoneSubmitted] = useState<boolean>(
    () => localStorage.getItem(PHONE_SUBMITTED_STORAGE_KEY) === '1'
  );
  const [dismissedWithoutPhone, setDismissedWithoutPhone] = useState(false);
  const [contactPopupOpen, setContactPopupOpen] = useState(false);
  const [popupSource, setPopupSource] = useState('Scroll-Triggered Contact Popup');
  const [googleReviews, setGoogleReviews] = useState<GooglePlaceReview[]>([]);
  const [googleRating, setGoogleRating] = useState<{ rating?: number; count?: number }>({});
  const [testimonialIdx, setTestimonialIdx] = useState(0);

  const openContactPopup = (source: string) => {
    setPopupSource(source);
    setContactPopupOpen(true);
  };

  const handlePhoneSubmitted = () => {
    localStorage.setItem(PHONE_SUBMITTED_STORAGE_KEY, '1');
    setPhoneSubmitted(true);
    setDismissedWithoutPhone(false);
  };

  const handleCloseContactPopup = () => {
    setContactPopupOpen(false);
    if (!phoneSubmitted) {
      setDismissedWithoutPhone(true);
    }
  };

  useEffect(() => {
    if (phoneSubmitted) return;

    let firstScrollTriggered = false;
    let deepScrollTriggered = false;

    const onScrollCheck = () => {
      if (localStorage.getItem(PHONE_SUBMITTED_STORAGE_KEY) === '1') {
        window.removeEventListener('scroll', onScrollCheck, true);
        return;
      }

      const scrollTop =
        window.scrollY || document.documentElement.scrollTop || document.body.scrollTop || 0;
      const maxScroll = Math.max(
        1,
        document.documentElement.scrollHeight - window.innerHeight
      );
      const scrollRatio = scrollTop / maxScroll;

      // 1. Trigger at the beginning of scrolling
      if (!firstScrollTriggered && scrollTop > 30) {
        firstScrollTriggered = true;
        setPopupSource('Scroll-Triggered Contact Popup (Initial Scroll)');
        setContactPopupOpen(true);
        return;
      }

      // 2. If user closed without submitting phone, gently re-prompt once at ~55% scroll
      if (!deepScrollTriggered && scrollRatio > 0.55) {
        deepScrollTriggered = true;
        setPopupSource('Scroll-Triggered Contact Reminder (55% Scroll)');
        setContactPopupOpen(true);
        window.removeEventListener('scroll', onScrollCheck, true);
      }
    };

    window.addEventListener('scroll', onScrollCheck, { capture: true, passive: true });
    return () => window.removeEventListener('scroll', onScrollCheck, true);
  }, [phoneSubmitted]);

  useEffect(() => {
    fetchGoogleFourFiveStarReviews().then((res) => {
      if (res.configured && res.reviews.length > 0) {
        setGoogleReviews(res.reviews.filter((r) => r.rating >= 4));
        setGoogleRating({ rating: res.overallRating, count: res.totalReviews });
      }
    });
  }, []);

  const featuredProjects = projects.filter((p) => p.featured).slice(0, 3);

  const homeTestimonials = testimonials
    .filter((t) => t.isActive && t.showOnHomepage)
    .slice(0, 3);

  const whyChooseUs = [
    {
      icon: Compass,
      title: 'Bespoke Floor & Furniture Plans',
      desc: 'Every residence and workspace is drafted around natural light, Vaastu circulation, and ergonomic furniture proportions—never cookie-cutter templates.',
    },
    {
      icon: Sparkles,
      title: 'Photorealistic 3D Visualisations',
      desc: 'Step inside your designed space with accurate stone, fluted veneer, fabric, and cove lighting previews before execution begins.',
    },
    {
      icon: ShieldCheck,
      title: 'GFC Production Drawings',
      desc: 'Millimeter-accurate carpentry elevations, electrical looping, and false ceiling RCPs so site teams execute without guesswork.',
    },
    {
      icon: Layers,
      title: 'Led by Prudhvi Jonnalagadda',
      desc: 'Direct principal guidance from our Kothapet, Hyderabad studio—ensuring design intent and site execution stay aligned.',
    },
  ];

  const processSteps = [
    {
      step: '01',
      title: 'Discovery & Spatial Audit',
      desc: 'On-site laser measurements, lifestyle mapping, and architectural feasibility assessment with our principal designer.',
    },
    {
      step: '02',
      title: '3D Concept & Material Board',
      desc: 'Photorealistic 3D renders paired with physical marble, veneer, brass, and fabric swatches curated in our studio.',
    },
    {
      step: '03',
      title: 'Precision Millwork & Execution',
      desc: 'Factory-finished modular fabrication combined with supervised civil, MEP, lighting, and custom carpentry works.',
    },
    {
      step: '04',
      title: 'Styling & White-Glove Handover',
      desc: 'Art curation, bespoke drapery installation, deep architectural cleaning, and 45-point quality sign-off.',
    },
  ];

  const marqueeItems = [
    'Floor Plans',
    'Furniture Layouts',
    '3D Visualisations',
    'Production Drawings',
    'False Ceiling Designs',
    'Kothapet · Hyderabad Studio',
  ];

  return (
    <div className="bg-[#FAF8F5] overflow-x-clip">
      {/* 1. Contemporary Architectural Editorial Hero */}
      <ArchitecturalHero onOpenConsultation={() => openContactPopup('Hero Consultation Button')} />

      {/* Slow Architectural Marquee Strip */}
      <div className="border-b border-[#EAE2D6] bg-[#F4EFE6] overflow-hidden py-4">
        <motion.div
          animate={{ x: ['0%', '-50%'] }}
          transition={{ duration: 34, repeat: Infinity, ease: 'linear' }}
          className="flex w-max items-center gap-10 whitespace-nowrap text-[11px] font-semibold uppercase tracking-[0.26em] text-[#4A453F]"
        >
          {[...marqueeItems, ...marqueeItems].map((item, idx) => (
            <span key={idx} className="inline-flex items-center gap-10">
              <span>{item}</span>
              <span className="text-[#B08D57]">✦</span>
            </span>
          ))}
        </motion.div>
      </div>

      {/* 2. Asymmetric Editorial Bento Lookbook (Featured Portfolio) */}
      <section className="mx-auto max-w-7xl px-4 py-24 sm:px-6 lg:px-8">
        <RevealBlock className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-12">
          <div>
            <span className="text-xs font-semibold uppercase tracking-[0.25em] text-[#9A7B4F]">
              Curated Portfolio
            </span>
            <h2 className="mt-2 font-serif text-4xl sm:text-5xl font-medium text-[#1F1D1B]">
              Signature Residences &amp; Workspaces
            </h2>
          </div>
          <Link
            to="/projects"
            className="inline-flex items-center gap-2 rounded-full border border-[#D9CEBD] bg-white px-5 py-2.5 text-xs font-semibold uppercase tracking-widest text-[#1F1D1B] hover:border-[#9A7B4F] hover:text-[#9A7B4F] transition self-start"
          >
            View Full Archive
            <ArrowRight className="w-4 h-4" />
          </Link>
        </RevealBlock>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-7">
          {/* Primary Hero Bento Card */}
          {featuredProjects[0] && (
            <RevealBlock className="lg:col-span-7">
              <Link
                to={`/projects/${featuredProjects[0].slug}`}
                className="group relative flex h-[430px] lg:h-[560px] flex-col justify-end overflow-hidden rounded-[2rem] border border-[#EAE2D6] bg-[#1F1D1B] shadow-card"
              >
                <SafeImage
                  src={featuredProjects[0].coverImage}
                  alt={featuredProjects[0].name}
                  className="absolute inset-0 h-full w-full object-cover transition-transform duration-1000 group-hover:scale-105"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#1F1D1B]/90 via-[#1F1D1B]/25 to-transparent" />

                <div className="relative z-10 p-7 sm:p-9 text-white flex items-end justify-between gap-4">
                  <div className="space-y-2">
                    <div className="flex flex-wrap items-center gap-2 text-[11px] uppercase tracking-[0.2em] text-[#C9A978]">
                      <span>{featuredProjects[0].category}</span>
                      <span>·</span>
                      <button
                        type="button"
                        onClick={(e) => {
                          e.preventDefault();
                          e.stopPropagation();
                          window.open(
                            getGoogleMapsLocationUrl(featuredProjects[0].location),
                            '_blank',
                            'noopener,noreferrer'
                          );
                        }}
                        title={`Open ${featuredProjects[0].location} in Google Maps`}
                        className="inline-flex items-center gap-1 hover:text-white hover:underline transition-colors cursor-pointer"
                      >
                        <MapPin className="w-3 h-3" />
                        {featuredProjects[0].location}
                      </button>
                    </div>
                    <h3 className="font-serif text-3xl sm:text-4xl font-medium">
                      {featuredProjects[0].name}
                    </h3>
                    <p className="text-xs text-[#EAE2D6]/85 max-w-md line-clamp-2">
                      {featuredProjects[0].overview}
                    </p>
                  </div>
                  <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-white text-[#1F1D1B] group-hover:bg-[#B08D57] transition">
                    <ArrowUpRight className="w-5 h-5" />
                  </span>
                </div>
              </Link>
            </RevealBlock>
          )}

          {/* Stacked Secondary Bento Cards */}
          <div className="lg:col-span-5 grid grid-cols-1 gap-7">
            {featuredProjects.slice(1, 3).map((prj, idx) => (
              <RevealBlock key={prj.id} delay={0.12 * (idx + 1)}>
                <Link
                  to={`/projects/${prj.slug}`}
                  className="group relative flex h-[266px] flex-col justify-end overflow-hidden rounded-[2rem] border border-[#EAE2D6] bg-[#1F1D1B] shadow-card"
                >
                  <SafeImage
                    src={prj.coverImage}
                    alt={prj.name}
                    className="absolute inset-0 h-full w-full object-cover transition-transform duration-1000 group-hover:scale-105"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-[#1F1D1B]/90 via-[#1F1D1B]/25 to-transparent" />

                  <div className="relative z-10 p-6 text-white flex items-end justify-between gap-3">
                    <div>
                      <div className="text-[10px] uppercase tracking-[0.2em] text-[#C9A978]">
                        {prj.category} · {prj.location}
                      </div>
                      <h3 className="mt-1 font-serif text-2xl font-medium">{prj.name}</h3>
                    </div>
                    <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-white/90 text-[#1F1D1B] group-hover:bg-[#B08D57] transition">
                      <ArrowUpRight className="w-4 h-4" />
                    </span>
                  </div>
                </Link>
              </RevealBlock>
            ))}
          </div>
        </div>
      </section>

      {/* 3. Scroll-Driven Flow Motion Services Journey */}
      <ServicesScrollFlow />

      {/* 4. Interactive Space & Budget Explorer with Direct Lead Capture */}
      <SpaceEstimatorSection />

      {/* 5. Interactive 2D Plan -> 3D Visualisation Transformation & Client FAQ */}
      <PlanToVisualShowcase onRequestCallback={() => openContactPopup('2D to 3D Showcase')} />
      <ClientFaqSection onRequestCallback={() => openContactPopup('Client FAQ Section')} />

      {/* 5. Why Choose Us */}
      <section className="bg-[#F4EFE6] border-y border-[#EAE2D6] py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 gap-12 lg:grid-cols-12 items-center">
            <RevealBlock className="lg:col-span-5 space-y-6">
              <span className="text-xs font-semibold uppercase tracking-[0.25em] text-[#9A7B4F]">
                The Urban Spacing Standard
              </span>
              <h2 className="font-serif text-4xl sm:text-5xl font-medium leading-tight text-[#1F1D1B]">
                Why Discerning Homeowners Trust Our Studio
              </h2>
              <p className="text-sm sm:text-base leading-relaxed text-[#4A453F]">
                Great interiors combine thoughtful spatial planning with disciplined technical documentation. From scaled floor plans and 3D visualisations to false ceiling designs and GFC drawings, our Kothapet studio owns every detail.
              </p>
              <div className="pt-2">
                <Link
                  to="/about"
                  className="inline-flex items-center gap-2 rounded-full border border-[#1F1D1B] px-6 py-3 text-xs font-semibold uppercase tracking-widest text-[#1F1D1B] hover:bg-[#1F1D1B] hover:text-white transition"
                >
                  Discover Our Story
                  <ArrowRight className="w-4 h-4" />
                </Link>
              </div>
            </RevealBlock>

            <StaggerGrid className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-2 gap-6">
              {whyChooseUs.map((item) => {
                const Icon = item.icon;
                return (
                  <StaggerItem key={item.title}>
                    <motion.div
                      whileHover={{ y: -5 }}
                      transition={{ duration: 0.55, ease: LUXURY_EASE }}
                      className="h-full rounded-2xl border border-[#EAE2D6] bg-white p-6 shadow-card hover:border-[#C9A978] transition-colors"
                    >
                      <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#F4EFE6] text-[#9A7B4F]">
                        <Icon className="w-5 h-5" />
                      </div>
                      <h3 className="mt-4 font-serif text-2xl font-semibold text-[#1F1D1B]">
                        {item.title}
                      </h3>
                      <p className="mt-2 text-sm leading-relaxed text-[#4A453F]">{item.desc}</p>
                    </motion.div>
                  </StaggerItem>
                );
              })}
            </StaggerGrid>
          </div>
        </div>
      </section>

      {/* 6. Design Process */}
      <section className="mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8">
        <RevealBlock className="max-w-2xl mb-14">
          <span className="text-xs font-semibold uppercase tracking-[0.25em] text-[#9A7B4F]">
            How We Work
          </span>
          <h2 className="mt-2 font-serif text-4xl sm:text-5xl font-medium text-[#1F1D1B]">
            From Architectural Blueprint to Lived Sanctuary
          </h2>
        </RevealBlock>

        <StaggerGrid className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {processSteps.map((step) => (
            <StaggerItem key={step.step}>
              <motion.div
                whileHover={{ y: -5 }}
                transition={{ duration: 0.55, ease: LUXURY_EASE }}
                className="h-full rounded-2xl border border-[#EAE2D6] bg-white p-6 shadow-card hover:border-[#C9A978] transition-colors"
              >
                <div className="font-serif text-4xl font-semibold text-[#9A7B4F]">
                  {step.step}
                </div>
                <h3 className="mt-4 font-serif text-2xl font-medium text-[#1F1D1B]">
                  {step.title}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-[#4A453F]">{step.desc}</p>
              </motion.div>
            </StaggerItem>
          ))}
        </StaggerGrid>
      </section>

      {/* 7. Google 4★ & 5★ Reviews / Client Perspectives */}
      <section className="bg-[#F4EFE6] border-t border-[#EAE2D6] py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <RevealBlock className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-12">
            <div>
              <span className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.25em] text-[#9A7B4F]">
                <Star className="w-3.5 h-3.5 fill-[#B08D57] text-[#B08D57]" />
                {googleReviews.length > 0
                  ? `Verified Google Reviews · ${googleRating.rating || 4.9}★ (${googleRating.count || googleReviews.length} reviews)`
                  : 'Verified 4★ & 5★ Client Perspectives'}
              </span>
              <h2 className="mt-2 font-serif text-4xl sm:text-5xl font-medium text-[#1F1D1B]">
                Homes &amp; Studios That Speak for Us
              </h2>
            </div>
            <div className="flex flex-wrap items-center gap-2.5 self-start">
              <a
                href={STUDIO_GOOGLE_MAPS_URL}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-2 rounded-full border border-[#D9CEBD] bg-white px-5 py-2.5 text-xs font-semibold text-[#1F1D1B] hover:border-[#9A7B4F] transition"
              >
                View on Google Maps
                <ArrowUpRight className="w-3.5 h-3.5 text-[#9A7B4F]" />
              </a>
              <a
                href={STUDIO_GOOGLE_MAPS_URL}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-2 rounded-full bg-[#1F1D1B] px-5 py-2.5 text-xs font-semibold text-[#FAF8F5] hover:bg-[#9A7B4F] transition"
              >
                Write a Review
                <Star className="w-3.5 h-3.5 fill-[#C9A978] text-[#C9A978]" />
              </a>
            </div>
          </RevealBlock>

          {googleReviews.length > 0 ? (
            <>
              <StaggerGrid className="hidden md:grid grid-cols-3 gap-8">
                {googleReviews.slice(0, 3).map((rev, idx) => (
                  <StaggerItem key={idx}>
                    <div className="flex h-full flex-col justify-between rounded-2xl border border-[#EAE2D6] bg-white p-7 shadow-card">
                      <div>
                        <div className="flex items-center justify-between mb-4">
                          <div className="flex items-center gap-1 text-[#B08D57]">
                            {Array.from({ length: rev.rating }).map((_, sIdx) => (
                              <Star key={sIdx} className="w-4 h-4 fill-[#B08D57]" />
                            ))}
                          </div>
                          <span className="rounded-full bg-[#FAF8F5] border border-[#EAE2D6] px-2.5 py-0.5 text-[10px] font-semibold text-[#4A453F]">
                            Google {rev.rating}.0★
                          </span>
                        </div>
                        <p className="text-sm leading-relaxed text-[#4A453F] italic">
                          “{rev.text}”
                        </p>
                      </div>
                      <div className="mt-6 flex items-center gap-3 border-t border-[#F4EFE6] pt-4">
                        {rev.authorPhoto ? (
                          <img
                            src={rev.authorPhoto}
                            alt={rev.authorName}
                            className="h-10 w-10 rounded-full object-cover border border-[#D9CEBD]"
                          />
                        ) : (
                          <div className="flex h-10 w-10 items-center justify-center rounded-full bg-[#1F1D1B] text-xs font-bold text-[#C9A978]">
                            {rev.authorName.slice(0, 1)}
                          </div>
                        )}
                        <div>
                          <div className="text-sm font-semibold text-[#1F1D1B]">
                            {rev.authorName}
                          </div>
                          <div className="text-xs text-[#9C8E7D]">{rev.relativeTime}</div>
                        </div>
                      </div>
                    </div>
                  </StaggerItem>
                ))}
              </StaggerGrid>

              {/* Mobile Google Reviews Carousel */}
              {(() => {
                const list = googleReviews.slice(0, 5);
                const rev = list[testimonialIdx % list.length];
                return (
                  <div className="md:hidden">
                    <motion.div
                      key={`${rev.authorName}-${testimonialIdx}`}
                      initial={{ opacity: 0, y: 12 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ duration: 0.4, ease: LUXURY_EASE }}
                      className="flex flex-col justify-between rounded-2xl border border-[#EAE2D6] bg-white p-6 shadow-card"
                    >
                      <div>
                        <div className="flex items-center justify-between mb-4">
                          <div className="flex items-center gap-1 text-[#B08D57]">
                            {Array.from({ length: rev.rating }).map((_, sIdx) => (
                              <Star key={sIdx} className="w-4 h-4 fill-[#B08D57]" />
                            ))}
                          </div>
                          <span className="rounded-full bg-[#FAF8F5] border border-[#EAE2D6] px-2.5 py-0.5 text-[10px] font-semibold text-[#4A453F]">
                            Google {rev.rating}.0★
                          </span>
                        </div>
                        <p className="text-sm leading-relaxed text-[#4A453F] italic">
                          “{rev.text}”
                        </p>
                      </div>
                      <div className="mt-6 flex items-center gap-3 border-t border-[#F4EFE6] pt-4">
                        {rev.authorPhoto ? (
                          <img
                            src={rev.authorPhoto}
                            alt={rev.authorName}
                            className="h-10 w-10 rounded-full object-cover border border-[#D9CEBD]"
                          />
                        ) : (
                          <div className="flex h-10 w-10 items-center justify-center rounded-full bg-[#1F1D1B] text-xs font-bold text-[#C9A978]">
                            {rev.authorName.slice(0, 1)}
                          </div>
                        )}
                        <div>
                          <div className="text-sm font-semibold text-[#1F1D1B]">
                            {rev.authorName}
                          </div>
                          <div className="text-xs text-[#9C8E7D]">{rev.relativeTime}</div>
                        </div>
                      </div>
                    </motion.div>
                    {list.length > 1 && (
                      <div className="mt-5 flex items-center justify-center gap-2">
                        {list.map((_, idx) => (
                          <button
                            key={idx}
                            type="button"
                            onClick={() => setTestimonialIdx(idx)}
                            aria-label={`Show Google review ${idx + 1}`}
                            className={`h-2 rounded-full transition-all duration-300 ${
                              idx === testimonialIdx % list.length
                                ? 'w-6 bg-[#9A7B4F]'
                                : 'w-2 bg-[#D9CEBD]'
                            }`}
                          />
                        ))}
                      </div>
                    )}
                  </div>
                );
              })()}
            </>
          ) : (
            <StaggerGrid className="grid grid-cols-1 gap-8 md:grid-cols-3">
              {homeTestimonials
                .filter((t) => t.rating >= 4)
                .map((t) => (
                  <StaggerItem key={t.id}>
                    <TestimonialCard testimonial={t} />
                  </StaggerItem>
                ))}
            </StaggerGrid>
          )}
        </div>
      </section>

      {/* 8. Instant Phone Callback / Consultation CTA Banner */}
      <section
        id="start-journey"
        className="mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8"
      >
        <RevealBlock>
          <div className="relative overflow-hidden rounded-[2rem] bg-gradient-to-br from-[#2C2621] via-[#1F1D1B] to-[#3B3229] px-8 py-14 sm:px-14 text-white shadow-luxury">
            <div className="relative z-10 grid grid-cols-1 lg:grid-cols-12 items-center gap-10">
              <div className="lg:col-span-6 space-y-4">
                <div className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.25em] text-[#C9A978]">
                  <CheckCircle2 className="w-4 h-4" />
                  1-Click Studio Callback
                </div>
                <h2 className="font-serif text-3xl sm:text-5xl font-medium leading-tight">
                  Drop Your Number. Our Design Team Does the Rest.
                </h2>
                <p className="text-sm sm:text-base text-[#D9CEBD]">
                  Leave your mobile number and our Kothapet studio advisor will call you back to discuss floor plans, budgets, and material samples.
                </p>
              </div>
              <div className="lg:col-span-6 space-y-4">
                <QuickPhoneCallbackForm
                  variant="dark"
                  leadSource="Homepage Bottom Phone Callback"
                  buttonLabel="Request Callback"
                />
                <div className="flex flex-wrap items-center gap-4 pl-2">
                  <Link
                    to="/book-consultation"
                    className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#C9A978] hover:underline"
                  >
                    Prefer a full consultation form? Open here
                    <ArrowUpRight className="w-3.5 h-3.5" />
                  </Link>
                  <button
                    type="button"
                    onClick={() =>
                      openWhatsAppModal({
                        pageTitle: 'Homepage CTA',
                        pagePath: '/',
                        contextType: 'general',
                      })
                    }
                    className="inline-flex items-center gap-1.5 text-xs font-semibold text-white/85 hover:text-white"
                  >
                    Chat on WhatsApp →
                  </button>
                </div>
              </div>
            </div>
          </div>
        </RevealBlock>
      </section>

      <FloatingWhatsAppButton pageTitle="Homepage" pagePath="/" contextType="general" />

      {/* Gentle Persistent Reminder Pill if visitor closed popup without submitting phone number */}
      {!phoneSubmitted && dismissedWithoutPhone && !contactPopupOpen && (
        <button
          type="button"
          onClick={() => openContactPopup('Callback Reminder Pill')}
          className="fixed bottom-6 left-4 sm:left-6 z-40 inline-flex items-center gap-2.5 rounded-full border border-[#C9A978]/60 bg-[#1F1D1B] px-4 py-3 text-xs font-semibold text-[#FAF8F5] shadow-2xl hover:bg-[#9A7B4F] hover:text-[#1F1D1B] transition"
        >
          <span className="relative flex h-2.5 w-2.5">
            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-[#C9A978] opacity-75" />
            <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-[#C9A978]" />
          </span>
          <PhoneCall className="w-3.5 h-3.5 text-[#C9A978]" />
          <span>Get Free Design Callback</span>
        </button>
      )}

      <ScrollTriggeredContactModal
        isOpen={contactPopupOpen}
        onClose={handleCloseContactPopup}
        onPhoneSubmitted={handlePhoneSubmitted}
        triggerSource={popupSource}
      />
    </div>
  );
};
