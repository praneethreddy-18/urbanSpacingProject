import React from 'react';
import { Link } from 'react-router-dom';
import { MapPin, Phone, Mail, Instagram, Linkedin, Youtube } from 'lucide-react';
import { useApp } from '@/context/AppContext';
import { BrandLogo } from '@/components/common/BrandLogo';
import { STUDIO_GOOGLE_MAPS_URL } from '@/utils/mapsLinks';

export const Footer: React.FC = () => {
  const { websiteSettings, services } = useApp();

  return (
    <footer className="bg-[#1F1D1B] text-[#EAE2D6] border-t border-[#9A7B4F]/25">
      <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-12 md:grid-cols-2 lg:grid-cols-4">
          <div className="space-y-5">
            <BrandLogo name={websiteSettings.companyName} variant="light" />
            <p className="text-sm leading-relaxed text-[#D9CEBD]/80">
              {websiteSettings.tagline}. Crafting warm, architectural residences and commercial sanctuaries across Hyderabad & Telangana.
            </p>
            <div className="flex items-center gap-3">
              <a
                href={websiteSettings.socialLinks.instagram}
                target="_blank"
                rel="noreferrer"
                className="flex h-9 w-9 items-center justify-center rounded-full border border-white/15 text-[#D9CEBD] hover:border-[#C9A978] hover:text-[#C9A978] transition"
                aria-label="Instagram"
              >
                <Instagram className="w-4 h-4" />
              </a>
              <a
                href={websiteSettings.socialLinks.linkedin}
                target="_blank"
                rel="noreferrer"
                className="flex h-9 w-9 items-center justify-center rounded-full border border-white/15 text-[#D9CEBD] hover:border-[#C9A978] hover:text-[#C9A978] transition"
                aria-label="LinkedIn"
              >
                <Linkedin className="w-4 h-4" />
              </a>
              <a
                href={websiteSettings.socialLinks.youtube}
                target="_blank"
                rel="noreferrer"
                className="flex h-9 w-9 items-center justify-center rounded-full border border-white/15 text-[#D9CEBD] hover:border-[#C9A978] hover:text-[#C9A978] transition"
                aria-label="YouTube"
              >
                <Youtube className="w-4 h-4" />
              </a>
            </div>
          </div>

          <div>
            <h4 className="font-sans text-xs font-semibold uppercase tracking-[0.2em] text-[#C9A978] mb-5">
              Navigation
            </h4>
            <ul className="space-y-3 text-sm">
              {[
                { label: 'Home', to: '/' },
                { label: 'About Studio', to: '/about' },
                { label: 'Interior Services', to: '/services' },
                { label: 'Featured Projects', to: '/projects' },
                { label: 'Book a Consultation', to: '/book-consultation' },
                { label: 'Contact Us', to: '/contact' },
              ].map((link) => (
                <li key={link.to}>
                  <Link
                    to={link.to}
                    className="text-[#D9CEBD]/80 hover:text-white transition-colors"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h4 className="font-sans text-xs font-semibold uppercase tracking-[0.2em] text-[#C9A978] mb-5">
              Specialties
            </h4>
            <ul className="space-y-3 text-sm">
              {services
                .filter((s) => s.isActive)
                .slice(0, 6)
                .map((srv) => (
                  <li key={srv.id}>
                    <Link
                      to={`/services/${srv.slug}`}
                      className="text-[#D9CEBD]/80 hover:text-white transition-colors"
                    >
                      {srv.name}
                    </Link>
                  </li>
                ))}
            </ul>
          </div>

          <div className="space-y-4">
            <h4 className="font-sans text-xs font-semibold uppercase tracking-[0.2em] text-[#C9A978] mb-5">
              Design Studio
            </h4>
            <a
              href={STUDIO_GOOGLE_MAPS_URL}
              target="_blank"
              rel="noreferrer"
              title="Open Urban Spacing Interiors on Google Maps"
              className="flex items-start gap-3 text-sm text-[#D9CEBD]/85 hover:text-[#C9A978] hover:underline transition-colors cursor-pointer"
            >
              <MapPin className="w-4 h-4 text-[#C9A978] shrink-0 mt-1" />
              <span>
                {websiteSettings.address}, {websiteSettings.city}
              </span>
            </a>
            <div className="flex items-center gap-3 text-sm text-[#D9CEBD]/85">
              <Phone className="w-4 h-4 text-[#C9A978] shrink-0" />
              <span>{websiteSettings.phone}</span>
            </div>
            <div className="flex items-center gap-3 text-sm text-[#D9CEBD]/85">
              <Mail className="w-4 h-4 text-[#C9A978] shrink-0" />
              <span>{websiteSettings.email}</span>
            </div>
          </div>
        </div>

        <div className="mt-14 border-t border-white/10 pt-8 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-[#9C8E7D]">
          <p>© {new Date().getFullYear()} {websiteSettings.companyName}. All rights reserved.</p>
          <p>Bespoke Architectural & Interior Design Studio · Hyderabad & Telangana</p>
        </div>

        {/* Oversized Editorial Brand Watermark */}
        <div className="mt-10 overflow-hidden select-none text-center">
          <div className="font-serif text-[clamp(3.2rem,11vw,8.5rem)] font-medium tracking-[0.22em] leading-none text-white/[0.04]">
            {websiteSettings.companyName}
          </div>
        </div>
      </div>
    </footer>
  );
};
