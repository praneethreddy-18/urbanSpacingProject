import React, { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  AnimatePresence,
  motion,
  useMotionValue,
  useScroll,
  useSpring,
  useTransform,
} from 'framer-motion';
import {
  ArrowRight,
  ArrowUpRight,
  ShieldCheck,
  Clock,
  Compass,
  Sparkles,
  CheckCircle2,
  Layers,
  MapPin,
  Moon,
  Star,
  Sun,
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
import { ServicesScrollFlow } from '@/components/website/ServicesScrollFlow';
import { SpaceEstimatorSection } from '@/components/website/SpaceEstimatorSection';
import { MoodboardExplorer } from '@/components/website/MoodboardExplorer';
import { QuickPhoneCallbackForm } from '@/components/forms/QuickPhoneCallbackForm';
import { FloatingWhatsAppButton } from '@/components/website/FloatingWhatsAppButton';
import {
  GooglePlaceReview,
  fetchGoogleFourFiveStarReviews,
} from '@/services/googleSheetsService';

const HERO_SCENES = [
  {
    code: '01',
    title: 'Jubilee Hills Sky Residence',
    subtitle: 'Italian Botticino Marble · Fluted Walnut',
    image:
      'https://images.unsplash.com/photo-1600210492486-724fe5c67fb0?auto=format&fit=crop&w=1920&q=85',
  },
  {
    code: '02',
    title: 'Karimnagar Courtyard Villa',
    subtitle: 'Roman Travertine · Natural Burma Teak',
    image:
      'https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=1920&q=85',
  },
  {
    code: '03',
    title: 'Gachibowli Culinary Monolith',
    subtitle: 'Cashmere Matte · Calacatta Waterfall',
    image:
      'https://images.unsplash.com/photo-1556912172-45b7abe8b7e1?auto=format&fit=crop&w=1920&q=85',
  },
];

const HERO_DESIGN_STAGES = [
  {
    code: '01',
    label: 'Floor Plan',
    title: 'Floor Plans',
    slug: 'floor-plans',
    spec: '2D AutoCAD Spatial Zoning · Vaastu & Circulation',
    image: '/images/services/floor-plans.jpg',
    palette: ['#EAE2D6', '#8C7A65', '#2A2622'],
  },
  {
    code: '02',
    label: 'Layout',
    title: 'Furniture Layouts',
    slug: 'furniture-layouts',
    spec: 'Ergonomic Clearances · Bespoke Furniture Scale',
    image: '/images/services/furniture-layouts.jpg',
    palette: ['#DFD5C5', '#9A7B4F', '#4A453F'],
  },
  {
    code: '03',
    label: '3D Render',
    title: '3D Visualisations',
    slug: '3d-visualisations',
    spec: 'Photorealistic Lighting · Botticino & Fluted Oak',
    image: '/images/services/3d-visualisations.jpg',
    palette: ['#FAF8F5', '#C9A978', '#1F1D1B'],
  },
  {
    code: '04',
    label: 'Ceiling',
    title: 'False Ceiling Designs',
    slug: 'false-ceiling-designs',
    spec: 'Sculpted Gypsum · Concealed 3000K Cove LED',
    image: '/images/services/false-ceiling-designs.jpg',
    palette: ['#F4EFE6', '#D4A857', '#1F1D1B'],
  },
];

export const HomePage: React.FC = () => {
  usePageTracking('Homepage', '/');
  const { websiteSettings, projects, testimonials, openWhatsAppModal, openJourneyModal } =
    useApp();

  const [heroSceneIdx, setHeroSceneIdx] = useState(0);
  const [stageIdx, setStageIdx] = useState(2);
  const [stagePaused, setStagePaused] = useState(false);
  const [lightingMood, setLightingMood] = useState<'daylight' | 'cove'>('cove');
  const [googleReviews, setGoogleReviews] = useState<GooglePlaceReview[]>([]);
  const [googleRating, setGoogleRating] = useState<{ rating?: number; count?: number }>({});

  const tiltX = useMotionValue(0);
  const tiltY = useMotionValue(0);
  const smoothTiltX = useSpring(tiltX, { stiffness: 120, damping: 20 });
  const smoothTiltY = useSpring(tiltY, { stiffness: 120, damping: 20 });

  useEffect(() => {
    const timer = window.setInterval(() => {
      setHeroSceneIdx((i) => (i + 1) % HERO_SCENES.length);
    }, 6500);
    return () => window.clearInterval(timer);
  }, []);

  useEffect(() => {
    if (stagePaused) return;
    const timer = window.setInterval(() => {
      setStageIdx((i) => (i + 1) % HERO_DESIGN_STAGES.length);
    }, 4500);
    return () => window.clearInterval(timer);
  }, [stagePaused]);

  const activeStage = HERO_DESIGN_STAGES[stageIdx];

  const handleCardMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const xPct = (e.clientX - rect.left) / rect.width - 0.5;
    const yPct = (e.clientY - rect.top) / rect.height - 0.5;
    tiltX.set(xPct * 12);
    tiltY.set(yPct * -10);
  };

  const handleCardMouseLeave = () => {
    setStagePaused(false);
    tiltX.set(0);
    tiltY.set(0);
  };

  useEffect(() => {
    fetchGoogleFourFiveStarReviews().then((res) => {
      if (res.configured && res.reviews.length > 0) {
        setGoogleReviews(res.reviews.filter((r) => r.rating >= 4));
        setGoogleRating({ rating: res.overallRating, count: res.totalReviews });
      }
    });
  }, []);

  const heroRef = useRef<HTMLElement>(null);
  const { scrollYProgress: heroScroll } = useScroll({
    target: heroRef,
    offset: ['start start', 'end start'],
  });
  const heroBgY = useTransform(heroScroll, [0, 1], ['0%', '18%']);
  const heroContentOpacity = useTransform(heroScroll, [0, 0.85], [1, 0.25]);

  const featuredProjects = projects.filter((p) => p.featured).slice(0, 3);

  const homeTestimonials = testimonials
    .filter((t) => t.isActive && t.showOnHomepage)
    .slice(0, 3);

  const whyChooseUs = [
    {
      icon: Compass,
      title: 'Bespoke Architectural Vision',
      desc: 'Every residence and workspace is drafted around natural light, human circulation, and tactile material harmony—never cookie-cutter templates.',
    },
    {
      icon: Clock,
      title: '60–90 Day Turnkey Guarantee',
      desc: 'Milestone-tracked project execution with weekly photo audits and dedicated site engineers for predictable, stress-free handovers.',
    },
    {
      icon: ShieldCheck,
      title: '10-Year Craftsmanship Warranty',
      desc: 'BWR marine-grade plywood, German Blum hardware, and Italian stone detailing backed by a decade of structural assurance.',
    },
    {
      icon: Layers,
      title: 'Transparent Itemized BOQ',
      desc: 'Clear line-by-line material specifications and fixed pricing upfront—eliminating mid-project surprises or hidden escalations.',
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
    'Italian Natural Stone',
    'German Blum Engineering',
    'Bespoke Veneer Millwork',
    'Sculptural Architectural Lighting',
    'Turnkey 60–90 Day Delivery',
    '10-Year Craft Warranty',
  ];

  return (
    <div className="bg-[#FAF8F5] overflow-x-clip">
      {/* 1. Full-bleed Editorial Luxury Hero with Cinematic Motion, Mood Toggle & Interactive Design Stage */}
      <section
        ref={heroRef}
        className="relative min-h-[92vh] flex items-center overflow-hidden bg-[#161412]"
      >
        {/* Slow Ken Burns Cinematic Background */}
        <motion.div style={{ y: heroBgY }} className="absolute inset-0">
          <AnimatePresence mode="wait">
            <motion.div
              key={HERO_SCENES[heroSceneIdx].code}
              initial={{ opacity: 0, scale: 1.0 }}
              animate={{ opacity: 1, scale: 1.09 }}
              exit={{ opacity: 0 }}
              transition={{
                opacity: { duration: 1.2, ease: LUXURY_EASE },
                scale: { duration: 7.5, ease: 'linear' },
              }}
              className="h-full w-full"
            >
              <SafeImage
                src={HERO_SCENES[heroSceneIdx].image}
                alt={HERO_SCENES[heroSceneIdx].title}
                className={`h-full w-full object-cover transition-all duration-1000 ${
                  lightingMood === 'daylight'
                    ? 'opacity-65 brightness-110 contrast-[1.03]'
                    : 'opacity-45 brightness-90 saturate-[1.08]'
                }`}
              />
            </motion.div>
          </AnimatePresence>

          {/* Dynamic Lighting Mood Vignette */}
          <div
            className={`absolute inset-0 transition-all duration-1000 ${
              lightingMood === 'daylight'
                ? 'bg-gradient-to-r from-[#1F1D1B]/90 via-[#1F1D1B]/58 to-[#1F1D1B]/20'
                : 'bg-gradient-to-r from-[#12100E]/95 via-[#181512]/78 to-[#1F1D1B]/40'
            }`}
          />
          <motion.div
            animate={{
              opacity: lightingMood === 'cove' ? 0.55 : 0.18,
              scale: lightingMood === 'cove' ? 1.05 : 0.95,
            }}
            transition={{ duration: 1.1, ease: LUXURY_EASE }}
            className="pointer-events-none absolute -top-24 right-1/4 h-[460px] w-[560px] rounded-full bg-[radial-gradient(circle,rgba(201,169,120,0.42)_0%,rgba(201,169,120,0)_70%)] blur-2xl"
          />
        </motion.div>

        {/* Subtle Architectural Hairline Framing Grid */}
        <div className="pointer-events-none absolute inset-0 overflow-hidden">
          <div className="mx-auto h-full max-w-7xl border-x border-white/[0.06]" />
          <div className="absolute inset-x-0 top-24 border-t border-white/[0.05]" />
          <div className="absolute inset-x-0 bottom-12 border-t border-white/[0.05]" />
        </div>

        <motion.div
          style={{ opacity: heroContentOpacity }}
          className="relative mx-auto grid max-w-7xl grid-cols-1 items-center gap-12 px-4 py-20 sm:px-6 lg:grid-cols-12 lg:px-8"
        >
          <motion.div
            initial={{ opacity: 0, y: 28 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 1.1, ease: LUXURY_EASE }}
            className="lg:col-span-7 space-y-6"
          >
            {/* Eyebrow + Ambient Lighting Mood Switcher */}
            <div className="flex flex-wrap items-center gap-3">
              <div className="inline-flex items-center gap-2 rounded-full border border-[#C9A978]/40 bg-[#1F1D1B]/65 px-4 py-1.5 backdrop-blur-md">
                <Sparkles className="w-3.5 h-3.5 text-[#C9A978]" />
                <span className="text-[11px] font-medium uppercase tracking-[0.22em] text-[#EAE2D6]">
                  Urban Spacing · Hyderabad
                </span>
              </div>

              <div
                className="inline-flex items-center rounded-full border border-white/15 bg-[#1F1D1B]/75 p-1 backdrop-blur-md"
                role="group"
                aria-label="Hero Ambient Lighting Mood"
              >
                <button
                  type="button"
                  onClick={() => setLightingMood('daylight')}
                  className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-[10px] font-semibold uppercase tracking-wider transition ${
                    lightingMood === 'daylight'
                      ? 'bg-[#FAF8F5] text-[#1F1D1B] shadow-sm'
                      : 'text-[#D9CEBD]/80 hover:text-white'
                  }`}
                >
                  <Sun className="w-3 h-3" />
                  Daylight
                </button>
                <button
                  type="button"
                  onClick={() => setLightingMood('cove')}
                  className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-[10px] font-semibold uppercase tracking-wider transition ${
                    lightingMood === 'cove'
                      ? 'bg-[#C9A978] text-[#1F1D1B] shadow-sm'
                      : 'text-[#D9CEBD]/80 hover:text-white'
                  }`}
                >
                  <Moon className="w-3 h-3" />
                  Warm Cove
                </button>
              </div>
            </div>

            {/* Staggered Editorial Headline Reveal */}
            <h1 className="font-serif text-5xl sm:text-6xl lg:text-[4.75rem] font-medium leading-[1.03] tracking-tight text-[#FAF8F5]">
              <span className="block overflow-hidden">
                <motion.span
                  initial={{ y: '100%', opacity: 0 }}
                  animate={{ y: 0, opacity: 1 }}
                  transition={{ duration: 0.9, delay: 0.1, ease: LUXURY_EASE }}
                  className="block"
                >
                  Spaces That Reflect
                </motion.span>
              </span>
              <span className="block overflow-hidden">
                <motion.span
                  initial={{ y: '100%', opacity: 0 }}
                  animate={{ y: 0, opacity: 1 }}
                  transition={{ duration: 0.95, delay: 0.24, ease: LUXURY_EASE }}
                  className="block italic font-normal text-[#C9A978]"
                >
                  Your Lifestyle.
                </motion.span>
              </span>
            </h1>

            <p className="max-w-2xl text-base sm:text-lg leading-relaxed text-[#D9CEBD]">
              {websiteSettings.heroSubtitle}
            </p>

            {/* Direct Phone-Only Instant Callback Bar */}
            <div className="max-w-lg pt-1">
              <QuickPhoneCallbackForm
                variant="dark"
                leadSource="Homepage Hero Phone Callback"
                buttonLabel="Call Me Back"
              />
            </div>

            <div className="flex flex-wrap items-center gap-4">
              <Link
                to="/projects"
                className="inline-flex items-center gap-2.5 rounded-full border border-[#FAF8F5]/40 bg-white/5 px-6 py-3 text-xs font-semibold uppercase tracking-[0.18em] text-[#FAF8F5] backdrop-blur-sm hover:bg-white/15 transition-all"
              >
                Explore Our Projects
                <ArrowRight className="w-4 h-4" />
              </Link>
              <button
                type="button"
                onClick={openJourneyModal}
                className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.18em] text-[#C9A978] hover:underline"
              >
                Or Fill 6-Step Project Brief
                <ArrowUpRight className="w-3.5 h-3.5" />
              </button>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-6 border-t border-white/15 pt-7 max-w-xl">
              <div className="grid grid-cols-3 gap-6">
                <div>
                  <div className="font-serif text-3xl font-semibold text-[#C9A978]">340+</div>
                  <div className="text-xs text-[#D9CEBD]/80 mt-0.5">Spaces Delivered</div>
                </div>
                <div>
                  <div className="font-serif text-3xl font-semibold text-[#C9A978]">12+ Yrs</div>
                  <div className="text-xs text-[#D9CEBD]/80 mt-0.5">Design Legacy</div>
                </div>
                <div>
                  <div className="font-serif text-3xl font-semibold text-[#C9A978]">10 Yr</div>
                  <div className="text-xs text-[#D9CEBD]/80 mt-0.5">Craft Warranty</div>
                </div>
              </div>

              {/* Architectural Scene Switcher with Animated Progress Line */}
              <div className="space-y-2">
                <div className="flex items-center gap-2">
                  {HERO_SCENES.map((sc, idx) => (
                    <button
                      key={sc.code}
                      type="button"
                      onClick={() => setHeroSceneIdx(idx)}
                      className={`relative overflow-hidden rounded-full px-3.5 py-1 font-mono text-[10px] transition border ${
                        idx === heroSceneIdx
                          ? 'border-[#C9A978] bg-[#C9A978] text-[#1F1D1B] font-bold'
                          : 'border-white/20 text-[#D9CEBD] hover:border-[#C9A978]/60'
                      }`}
                      title={sc.title}
                    >
                      {sc.code}
                    </button>
                  ))}
                </div>
                <div className="h-[2px] w-full overflow-hidden rounded-full bg-white/15">
                  <motion.div
                    key={heroSceneIdx}
                    initial={{ width: '0%' }}
                    animate={{ width: '100%' }}
                    transition={{ duration: 6.5, ease: 'linear' }}
                    className="h-full bg-[#C9A978]"
                  />
                </div>
              </div>
            </div>
          </motion.div>

          {/* Interactive Blueprint -> Layout -> 3D Render -> False Ceiling Stage Card */}
          <motion.div
            initial={{ opacity: 0, y: 26 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 1.25, delay: 0.25, ease: LUXURY_EASE }}
            className="hidden lg:flex lg:col-span-5 flex-col items-end"
          >
            <motion.div
              onMouseEnter={() => setStagePaused(true)}
              onMouseMove={handleCardMouseMove}
              onMouseLeave={handleCardMouseLeave}
              style={{
                rotateX: smoothTiltY,
                rotateY: smoothTiltX,
                transformPerspective: 1000,
              }}
              className="w-full max-w-md rounded-3xl border border-[#C9A978]/40 bg-[#1F1D1B]/80 p-4 backdrop-blur-md shadow-2xl"
            >
              <div className="flex items-center justify-between px-1 pb-3">
                <span className="text-[10px] font-semibold uppercase tracking-[0.25em] text-[#C9A978]">
                  Concept to Ceiling Stage
                </span>
                <span className="font-mono text-[11px] text-[#D9CEBD]/80">
                  STAGE {activeStage.code} / 04
                </span>
              </div>

              {/* Interactive Stage Pills */}
              <div className="grid grid-cols-4 gap-1.5 mb-3">
                {HERO_DESIGN_STAGES.map((st, idx) => (
                  <button
                    key={st.code}
                    type="button"
                    onClick={() => setStageIdx(idx)}
                    className={`rounded-xl px-2 py-1.5 text-[10px] font-semibold transition border text-center ${
                      idx === stageIdx
                        ? 'border-[#C9A978] bg-[#C9A978] text-[#1F1D1B] shadow-sm'
                        : 'border-white/10 bg-white/5 text-[#D9CEBD]/85 hover:border-[#C9A978]/50 hover:text-white'
                    }`}
                  >
                    {st.label}
                  </button>
                ))}
              </div>

              {/* Morphing Visual Preview */}
              <Link
                to={`/services/${activeStage.slug}`}
                className="group relative block h-64 overflow-hidden rounded-2xl border border-white/15 bg-[#161412]"
              >
                <AnimatePresence mode="wait">
                  <motion.div
                    key={activeStage.slug}
                    initial={{ opacity: 0, scale: 1.06 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0, scale: 0.98 }}
                    transition={{ duration: 0.65, ease: LUXURY_EASE }}
                    className="h-full w-full"
                  >
                    <SafeImage
                      src={activeStage.image}
                      alt={activeStage.title}
                      className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-105"
                    />
                  </motion.div>
                </AnimatePresence>
                <div className="absolute inset-0 bg-gradient-to-t from-[#1F1D1B]/95 via-[#1F1D1B]/25 to-transparent" />
                <div className="absolute bottom-4 left-4 right-4 flex items-end justify-between gap-3">
                  <div>
                    <div className="text-[10px] uppercase tracking-[0.2em] text-[#C9A978]">
                      {activeStage.spec}
                    </div>
                    <div className="font-serif text-xl font-medium text-white mt-0.5">
                      {activeStage.title}
                    </div>
                  </div>
                  <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-white text-[#1F1D1B] group-hover:bg-[#C9A978] transition">
                    <ArrowUpRight className="w-4 h-4" />
                  </span>
                </div>
              </Link>

              <div className="mt-4 flex items-center justify-between gap-3 border-t border-white/10 pt-3.5 px-1">
                <div className="flex items-center gap-2">
                  {activeStage.palette.map((hex) => (
                    <span
                      key={hex}
                      className="h-4 w-4 rounded-full border border-white/30"
                      style={{ backgroundColor: hex }}
                    />
                  ))}
                  <span className="text-[11px] text-[#D9CEBD] ml-1">
                    {activeStage.title}
                  </span>
                </div>
                <Link
                  to={`/services/${activeStage.slug}`}
                  className="text-[11px] font-semibold text-[#C9A978] hover:underline shrink-0"
                >
                  Explore Stage →
                </Link>
              </div>
            </motion.div>
          </motion.div>
        </motion.div>
      </section>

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
                      <span className="inline-flex items-center gap-1">
                        <MapPin className="w-3 h-3" />
                        {featuredProjects[0].location}
                      </span>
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

      {/* 5. Interactive Moodboard & Material Palette Explorer */}
      <MoodboardExplorer />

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
                Luxury interior design requires equal parts poetic vision and disciplined site engineering. From Italian marble selection to millimeter-accurate German kitchen cabinetry, our in-house atelier owns every detail.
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
            <a
              href="https://maps.app.goo.gl/e2NzWnPD9T3Q4iDZ8?g_st=iw"
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-2 rounded-full border border-[#D9CEBD] bg-white px-5 py-2.5 text-xs font-semibold text-[#1F1D1B] hover:border-[#9A7B4F] transition self-start"
            >
              View on Google Maps
              <ArrowUpRight className="w-3.5 h-3.5 text-[#9A7B4F]" />
            </a>
          </RevealBlock>

          {googleReviews.length > 0 ? (
            <StaggerGrid className="grid grid-cols-1 gap-8 md:grid-cols-3">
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
                  <button
                    type="button"
                    onClick={openJourneyModal}
                    className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#C9A978] hover:underline"
                  >
                    Prefer a detailed 6-step brief? Open here
                    <ArrowUpRight className="w-3.5 h-3.5" />
                  </button>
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
    </div>
  );
};
