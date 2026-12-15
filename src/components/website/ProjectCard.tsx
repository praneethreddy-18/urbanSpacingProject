import React from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { MapPin, ArrowUpRight } from 'lucide-react';
import { InteriorProject } from '@/types';
import { SafeImage } from '@/components/common/SafeImage';
import { LUXURY_EASE } from '@/components/common/MotionReveal';
import { getGoogleMapsLocationUrl } from '@/utils/mapsLinks';

interface ProjectCardProps {
  project: InteriorProject;
}

export const ProjectCard: React.FC<ProjectCardProps> = ({ project }) => {
  return (
    <motion.div
      whileHover={{ y: -6 }}
      transition={{ duration: 0.55, ease: LUXURY_EASE }}
      className="h-full"
    >
      <Link
        to={`/projects/${project.slug}`}
        className="group block h-full overflow-hidden rounded-2xl border border-[#EAE2D6] bg-white shadow-card hover:shadow-luxury transition-shadow duration-300"
      >
      <div className="relative h-72 overflow-hidden bg-[#EAE2D6]">
        <SafeImage
          src={project.coverImage}
          alt={project.name}
          className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-105"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-[#1F1D1B]/70 via-[#1F1D1B]/10 to-transparent" />
        <div className="absolute top-4 left-4 flex items-center gap-2">
          <span className="rounded-full bg-[#FAF8F5]/95 px-3 py-1 text-[11px] font-semibold uppercase tracking-wider text-[#1F1D1B]">
            {project.category}
          </span>
          {project.featured && (
            <span className="rounded-full bg-[#B08D57] px-2.5 py-1 text-[10px] font-semibold uppercase tracking-wider text-white">
              Featured
            </span>
          )}
        </div>
        <div className="absolute bottom-4 right-4 flex h-10 w-10 items-center justify-center rounded-full bg-white/90 text-[#1F1D1B] opacity-0 translate-y-2 group-hover:opacity-100 group-hover:translate-y-0 transition-all duration-300">
          <ArrowUpRight className="w-4 h-4" />
        </div>
      </div>

      <div className="p-6">
        <div className="flex items-center gap-1.5 text-xs font-medium text-[#9A7B4F]">
          <button
            type="button"
            onClick={(e) => {
              e.preventDefault();
              e.stopPropagation();
              window.open(
                getGoogleMapsLocationUrl(project.location),
                '_blank',
                'noopener,noreferrer'
              );
            }}
            title={`Open ${project.location} in Google Maps`}
            className="inline-flex items-center gap-1.5 hover:text-[#1F1D1B] hover:underline transition-colors cursor-pointer"
          >
            <MapPin className="w-3.5 h-3.5" />
            <span>{project.location}</span>
          </button>
          <span className="text-[#D9CEBD]">·</span>
          <span className="text-[#9C8E7D]">{project.areaSqFt}</span>
        </div>
        <h3 className="mt-2 font-serif text-2xl font-semibold text-[#1F1D1B] group-hover:text-[#9A7B4F] transition-colors">
          {project.name}
        </h3>
        <div className="mt-4 flex items-center justify-between border-t border-[#F4EFE6] pt-3 text-xs font-semibold text-[#1F1D1B]">
          <span>View Project Case Study</span>
          <ArrowUpRight className="w-4 h-4 text-[#9A7B4F] transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
        </div>
      </div>
    </Link>
    </motion.div>
  );
};
