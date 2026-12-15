import React, { useEffect, useState } from 'react';
import { Link, NavLink, useLocation } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Menu, X, ArrowUpRight, MapPin, Phone } from 'lucide-react';
import { useApp } from '@/context/AppContext';
import { BrandLogo } from '@/components/common/BrandLogo';
import { STUDIO_GOOGLE_MAPS_URL } from '@/utils/mapsLinks';

const navLinks = [
  { label: 'Home', to: '/' },
  { label: 'About', to: '/about' },
  { label: 'Services', to: '/services' },
  { label: 'Projects', to: '/projects' },
  { label: 'Contact', to: '/contact' },
];

export const Navbar: React.FC = () => {
  const { websiteSettings } = useApp();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const location = useLocation();

  const isHome = location.pathname === '/';
  const isTransparentHero = isHome && !scrolled && !mobileOpen;

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 36);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, [location.pathname]);

  return (
    <header className={isHome ? 'fixed top-0 left-0 right-0 z-40' : 'sticky top-0 z-40'}>
      {/* Ultra-slim Architectural Atelier Bar (hidden while transparent over homepage hero) */}
      {!isTransparentHero && (
        <div className="hidden md:block bg-[#1F1D1B] text-[#D9CEBD] border-b border-white/10">
          <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-1.5 sm:px-6 lg:px-8 text-[10px] tracking-[0.22em] uppercase">
            <a
              href={STUDIO_GOOGLE_MAPS_URL}
              target="_blank"
              rel="noreferrer"
              title="Open Urban Spacing Interiors on Google Maps"
              className="inline-flex items-center gap-1.5 hover:text-[#C9A978] hover:underline transition-colors cursor-pointer"
            >
              <MapPin className="w-3 h-3 text-[#C9A978]" />
              Green Hills Colony, Kothapet · Hyderabad
            </a>
            <span className="text-[#C9A978]">Private Studio Consultations By Appointment</span>
            <span className="inline-flex items-center gap-1.5 font-mono">
              <Phone className="w-3 h-3 text-[#C9A978]" />
              {websiteSettings.phone}
            </span>
          </div>
        </div>
      )}

      {/* Main Translucent / Transparent Navigation */}
      <div
        className={`transition-all duration-500 ${
          isTransparentHero
            ? 'bg-gradient-to-b from-[#141210]/60 via-[#141210]/25 to-transparent border-b border-white/[0.06]'
            : scrolled
              ? 'border-b border-[#EAE2D6]/90 bg-[#FAF8F5]/95 backdrop-blur-xl shadow-sm'
              : 'border-b border-[#EAE2D6]/60 bg-[#FAF8F5]/95 backdrop-blur-md'
        }`}
      >
        <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-4 sm:px-6 lg:px-8">
          <Link to="/" className="focus:outline-none">
            <BrandLogo
              name={websiteSettings.companyName}
              variant={isTransparentHero ? 'light' : 'dark'}
            />
          </Link>

          <nav className="hidden lg:flex items-center gap-9">
            {navLinks.map((item) => {
              const isActive =
                item.to === '/'
                  ? location.pathname === '/'
                  : location.pathname.startsWith(item.to);
              return (
                <NavLink
                  key={item.to}
                  to={item.to}
                  end={item.to === '/'}
                  className={`relative py-1.5 text-xs font-medium tracking-[0.08em] transition-colors ${
                    isTransparentHero
                      ? isActive
                        ? 'text-white'
                        : 'text-white/80 hover:text-white'
                      : isActive
                        ? 'text-[#9A7B4F] font-semibold'
                        : 'text-[#4A453F] hover:text-[#1F1D1B]'
                  }`}
                >
                  {item.label}
                  {isActive && (
                    <motion.span
                      layoutId="navbar-active-underline"
                      transition={{ type: 'spring', stiffness: 260, damping: 28 }}
                      className={`absolute bottom-0 left-0 right-0 h-[1.5px] ${
                        isTransparentHero ? 'bg-[#E5C697]' : 'bg-[#9A7B4F]'
                      }`}
                    />
                  )}
                </NavLink>
              );
            })}
          </nav>

          <div className="hidden lg:flex items-center gap-3">
            <Link
              to="/book-consultation"
              className={`inline-flex items-center gap-2 rounded-full px-5 py-2 text-xs font-medium tracking-[0.06em] transition-all duration-300 ${
                isTransparentHero
                  ? 'border border-white/45 bg-white/[0.06] text-white backdrop-blur-md hover:border-[#E5C697] hover:bg-[#E5C697] hover:text-[#141210]'
                  : 'border border-[#9A7B4F]/35 bg-[#1F1D1B] text-[#FAF8F5] hover:border-[#9A7B4F] hover:bg-[#9A7B4F]'
              }`}
            >
              Book Consultation
              <ArrowUpRight className="w-3.5 h-3.5" />
            </Link>
          </div>

          <button
            type="button"
            onClick={() => setMobileOpen((o) => !o)}
            className={`lg:hidden rounded-lg p-2 transition-colors ${
              isTransparentHero
                ? 'text-white hover:bg-white/10'
                : 'text-[#1F1D1B] hover:bg-[#EAE2D6]'
            }`}
            aria-label="Toggle menu"
          >
            {mobileOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
          </button>
        </div>
      </div>

      {mobileOpen && (
        <div className="lg:hidden border-b border-[#EAE2D6] bg-[#FAF8F5] px-4 py-5 space-y-3 shadow-xl">
          {navLinks.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.to === '/'}
              onClick={() => setMobileOpen(false)}
              className={({ isActive }) =>
                `block rounded-xl px-4 py-2.5 text-sm font-medium ${
                  isActive ? 'bg-[#EAE2D6] text-[#1F1D1B]' : 'text-[#4A453F]'
                }`
              }
            >
              {item.label}
            </NavLink>
          ))}
          <div className="pt-2">
            <Link
              to="/book-consultation"
              onClick={() => setMobileOpen(false)}
              className="flex w-full items-center justify-center gap-2 rounded-full bg-[#1F1D1B] px-5 py-3 text-xs font-semibold uppercase tracking-wider text-white"
            >
              Book Consultation
              <ArrowUpRight className="w-4 h-4" />
            </Link>
          </div>
        </div>
      )}
    </header>
  );
};
