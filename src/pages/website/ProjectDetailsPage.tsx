import React, { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import {
  ArrowLeft,
  ArrowUpRight,
  Calendar,
  CheckCircle2,
  Maximize2,
  MapPin,
  MessageCircle,
  Sparkles,
} from 'lucide-react';
import { useApp } from '@/context/AppContext';
import { usePageTracking } from '@/hooks/usePageTracking';
import { SafeImage } from '@/components/common/SafeImage';
import { ProjectCard } from '@/components/website/ProjectCard';
import { FloatingWhatsAppButton } from '@/components/website/FloatingWhatsAppButton';
import { getGoogleMapsLocationUrl } from '@/utils/mapsLinks';

export const ProjectDetailsPage: React.FC = () => {
  const { slug } = useParams<{ slug: string }>();
  const { projects, recordProjectView, trackEvent, openWhatsAppModal } = useApp();

  const project = projects.find((p) => p.slug === slug) || projects[0];
  const [activeImageIdx, setActiveImageIdx] = useState(0);

  usePageTracking(project.name, `/projects/${project.slug}`);

  useEffect(() => {
    setActiveImageIdx(0);
    recordProjectView(project.id);
    trackEvent({
      eventType: 'project_viewed',
      pageName: project.name,
      pagePath: `/projects/${project.slug}`,
      title: `Viewed ${project.name}`,
      details: `${project.category} · ${project.location} (${project.areaSqFt})`,
      metadata: { projectId: project.id },
    });
  }, [project.id]); // eslint-disable-line react-hooks/exhaustive-deps

  const gallery = project.gallery.length ? project.gallery : [project.coverImage];
  const similarProjects = projects
    .filter((p) => p.id !== project.id)
    .sort((a, b) => (a.category === project.category ? -1 : b.category === project.category ? 1 : 0))
    .slice(0, 3);

  const handleGallerySelect = (idx: number) => {
    setActiveImageIdx(idx);
    trackEvent({
      eventType: 'gallery_interaction',
      pageName: project.name,
      pagePath: `/projects/${project.slug}`,
      title: `Viewed gallery image #${idx + 1} in ${project.name}`,
      details: `Inspected project photograph ${idx + 1} of ${gallery.length}`,
      metadata: { projectId: project.id, imageIndex: idx + 1 },
    });
  };

  return (
    <div className="bg-[#FAF8F5]">
      {/* Cover Hero */}
      <section className="relative h-[58vh] min-h-[440px] flex items-end bg-[#1F1D1B] overflow-hidden">
        <SafeImage
          src={project.coverImage}
          alt={project.name}
          className="absolute inset-0 h-full w-full object-cover opacity-65"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-[#1F1D1B] via-[#1F1D1B]/50 to-transparent" />

        <div className="relative mx-auto w-full max-w-7xl px-4 pb-12 sm:px-6 lg:px-8 text-white">
          <Link
            to="/projects"
            className="inline-flex items-center gap-1.5 text-xs uppercase tracking-widest text-[#C9A978] hover:underline mb-4"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            Back to Portfolio
          </Link>

          <div className="flex flex-wrap items-center gap-2 mb-3">
            <span className="rounded-full bg-[#B08D57] px-3 py-1 text-[11px] font-semibold uppercase tracking-wider text-[#1F1D1B]">
              {project.category}
            </span>
            <a
              href={getGoogleMapsLocationUrl(project.location)}
              target="_blank"
              rel="noreferrer"
              title={`View ${project.location} on Google Maps`}
              className="inline-flex items-center gap-1 rounded-full bg-white/15 px-3 py-1 text-xs backdrop-blur-sm hover:bg-[#C9A978] hover:text-[#1F1D1B] hover:underline transition-colors cursor-pointer"
            >
              <MapPin className="w-3.5 h-3.5 text-[#C9A978]" />
              {project.location}
            </a>
          </div>

          <h1 className="font-serif text-4xl sm:text-6xl font-medium">{project.name}</h1>

          <div className="mt-5 flex flex-wrap gap-6 text-xs text-[#EAE2D6]">
            <span className="inline-flex items-center gap-1.5">
              <Maximize2 className="w-3.5 h-3.5 text-[#C9A978]" />
              Area: {project.areaSqFt}
            </span>
            <span className="inline-flex items-center gap-1.5">
              <Calendar className="w-3.5 h-3.5 text-[#C9A978]" />
              Completed {project.completionYear} ({project.duration})
            </span>
          </div>
        </div>
      </section>

      {/* Project Overview + Interactive Gallery */}
      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-12 gap-12">
        <div className="lg:col-span-8 space-y-12">
          <div>
            <span className="text-xs font-semibold uppercase tracking-[0.2em] text-[#9A7B4F]">
              Architectural Narrative
            </span>
            <p className="mt-3 text-base sm:text-lg leading-relaxed text-[#4A453F]">
              {project.overview}
            </p>
          </div>

          {/* Interactive Image Gallery */}
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="font-serif text-3xl font-medium text-[#1F1D1B]">
                Project Gallery
              </h2>
              <span className="text-xs font-mono text-[#9C8E7D]">
                Photo {activeImageIdx + 1} / {gallery.length}
              </span>
            </div>

            <div className="overflow-hidden rounded-3xl border border-[#D9CEBD] bg-[#EAE2D6] h-[420px] shadow-card">
              <AnimatePresence mode="wait">
                <motion.div
                  key={activeImageIdx}
                  initial={{ opacity: 0, scale: 1.02 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.65, ease: [0.16, 1, 0.3, 1] }}
                  className="h-full w-full"
                >
                  <SafeImage
                    src={gallery[activeImageIdx]}
                    alt={`${project.name} view ${activeImageIdx + 1}`}
                    className="h-full w-full object-cover"
                  />
                </motion.div>
              </AnimatePresence>
            </div>

            <div className="grid grid-cols-4 gap-3">
              {gallery.map((img, idx) => (
                <button
                  key={idx}
                  type="button"
                  onClick={() => handleGallerySelect(idx)}
                  className={`overflow-hidden rounded-xl border-2 h-20 transition ${
                    activeImageIdx === idx
                      ? 'border-[#9A7B4F] ring-2 ring-[#9A7B4F]/30'
                      : 'border-transparent opacity-70 hover:opacity-100'
                  }`}
                >
                  <SafeImage
                    src={img}
                    alt={`Thumbnail ${idx + 1}`}
                    className="h-full w-full object-cover"
                  />
                </button>
              ))}
            </div>
          </div>

          {/* Design Highlights & Materials */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            <div className="rounded-2xl border border-[#EAE2D6] bg-white p-7 shadow-card">
              <h3 className="font-serif text-2xl font-semibold text-[#1F1D1B] flex items-center gap-2">
                <Sparkles className="w-5 h-5 text-[#9A7B4F]" />
                Design Highlights
              </h3>
              <ul className="mt-5 space-y-3">
                {project.designHighlights.map((h, i) => (
                  <li key={i} className="flex items-start gap-2.5 text-sm text-[#4A453F]">
                    <CheckCircle2 className="w-4 h-4 text-[#9A7B4F] shrink-0 mt-0.5" />
                    <span>{h}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="rounded-2xl border border-[#EAE2D6] bg-white p-7 shadow-card">
              <h3 className="font-serif text-2xl font-semibold text-[#1F1D1B]">
                Materials & Finishes
              </h3>
              <dl className="mt-5 space-y-4">
                {project.materialsAndFinishes.map((m, i) => (
                  <div key={i} className="border-b border-[#F4EFE6] pb-3 last:border-0 last:pb-0">
                    <dt className="text-[11px] font-semibold uppercase tracking-wider text-[#9A7B4F]">
                      {m.label}
                    </dt>
                    <dd className="mt-0.5 text-sm text-[#1F1D1B]">{m.detail}</dd>
                  </div>
                ))}
              </dl>
            </div>
          </div>
        </div>

        {/* Sticky CTA Card */}
        <aside className="lg:col-span-4">
          <div className="sticky top-24 rounded-3xl border border-[#D9CEBD] bg-white p-7 shadow-luxury space-y-5">
            <span className="text-[11px] font-semibold uppercase tracking-[0.2em] text-[#9A7B4F]">
              Commission a Similar Space
            </span>
            <h3 className="font-serif text-3xl font-medium text-[#1F1D1B]">
              Want a Similar Design?
            </h3>
            <p className="text-sm text-[#4A453F] leading-relaxed">
              Our studio can adapt the materiality, lighting language, and joinery precision of{' '}
              <strong>{project.name}</strong> to your floor plan.
            </p>

            <div className="space-y-3 pt-2">
              <Link
                to={`/book-consultation?project=${encodeURIComponent(project.name)}`}
                onClick={() =>
                  trackEvent({
                    eventType: 'consultation_opened',
                    pageName: project.name,
                    pagePath: `/projects/${project.slug}`,
                    title: 'Clicked "Want a Similar Design?" CTA',
                    details: `From project: ${project.name}`,
                  })
                }
                className="flex w-full items-center justify-center gap-2 rounded-full bg-[#1F1D1B] px-6 py-3.5 text-xs font-semibold uppercase tracking-widest text-white hover:bg-[#9A7B4F] transition"
              >
                Enquire About Similar Design
                <ArrowUpRight className="w-4 h-4" />
              </Link>

              <button
                type="button"
                onClick={() =>
                  openWhatsAppModal({
                    pageTitle: project.name,
                    pagePath: `/projects/${project.slug}`,
                    contextType: 'project',
                    contextName: project.name,
                  })
                }
                className="flex w-full items-center justify-center gap-2 rounded-full bg-[#25D366] px-6 py-3.5 text-xs font-semibold uppercase tracking-widest text-white hover:bg-[#1EBE5D] transition"
              >
                <MessageCircle className="w-4 h-4" />
                Discuss Project on WhatsApp
              </button>
            </div>
          </div>
        </aside>
      </section>

      {/* Similar Projects */}
      <section className="bg-[#F4EFE6] border-t border-[#EAE2D6] py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <h2 className="font-serif text-3xl sm:text-4xl font-medium text-[#1F1D1B] mb-8">
            Similar Projects
          </h2>
          <div className="grid grid-cols-1 gap-8 md:grid-cols-3">
            {similarProjects.map((p) => (
              <ProjectCard key={p.id} project={p} />
            ))}
          </div>
        </div>
      </section>

      <FloatingWhatsAppButton
        pageTitle={project.name}
        pagePath={`/projects/${project.slug}`}
        contextType="project"
        contextName={project.name}
      />
    </div>
  );
};
