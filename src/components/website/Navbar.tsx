import React, { useEffect, useState } from 'react';
import { Link, NavLink, useLocation } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Menu, X, ArrowUpRight, MapPin, Phone } from 'lucide-react';
import { useApp } from '@/context/AppContext';
import { BrandLogo } from '@/components/common/BrandLogo';

const navLinks = [
  { label: 'Home', to: '/' },
  { label: 'About', to: '/about' },
  { label: 'Services', to: '/services' },
  { label: 'Projects', to: '/projects' },
  { label: 'Contact', to: '/contact' },
];

export const Navbar: React.FC = () => {
  const { websiteSettings, openJourneyModal } = useApp();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const location = useLocation();

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  return (
    <header className="sticky top-0 z-30">
      {/* Ultra-slim Architectural Atelier Bar */}
      <div className="hidden md:block bg-[#1F1D1B] text-[#D9CEBD] border-b border-white/10">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-1.5 sm:px-6 lg:px-8 text-[10px] tracking-[0.22em] uppercase">
          <span className="inline-flex items-center gap-1.5">
            <MapPin className="w-3 h-3 text-[#C9A978]" />
            Green Hills Colony, Kothapet · Hyderabad
          </span>
          <span className="text-[#C9A978]">Private Studio Consultations By Appointment</span>
          <span className="inline-flex items-center gap-1.5 font-mono">
            <Phone className="w-3 h-3 text-[#C9A978]" />
            {websiteSettings.phone}
          </span>
        </div>
      </div>

      {/* Main Translucent Luxury Navigation */}
      <div
        className={`transition-all duration-300 ${
          scrolled
            ? 'border-b border-[#EAE2D6]/90 bg-[#FAF8F5]/88 backdrop-blur-xl shadow-sm'
            : 'border-b border-[#EAE2D6]/60 bg-[#FAF8F5]/95 backdrop-blur-md'
        }`}
      >
        <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-3.5 sm:px-6 lg:px-8">
          <Link to="/" className="focus:outline-none">
            <BrandLogo name={websiteSettings.companyName} variant="dark" />
          </Link>

          <nav className="hidden lg:flex items-center gap-8">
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
                  className={`relative py-1.5 text-[11px] font-semibold uppercase tracking-[0.18em] transition-colors ${
                    isActive ? 'text-[#9A7B4F]' : 'text-[#4A453F] hover:text-[#1F1D1B]'
                  }`}
                >
                  {item.label}
                  {isActive && (
                    <motion.span
                      layoutId="navbar-active-underline"
                      transition={{ type: 'spring', stiffness: 260, damping: 28 }}
                      className="absolute bottom-0 left-0 right-0 h-[1.5px] bg-[#9A7B4F]"
                    />
                  )}
                </NavLink>
              );
            })}
          </nav>

          <div className="hidden lg:flex items-center gap-3">
            <button
              type="button"
              onClick={openJourneyModal}
              className="inline-flex items-center gap-2 rounded-full bg-[#1F1D1B] px-5 py-2.5 text-[11px] font-semibold uppercase tracking-[0.18em] text-[#FAF8F5] hover:bg-[#9A7B4F] transition-colors"
            >
              Start Consultation
              <ArrowUpRight className="w-3.5 h-3.5" />
            </button>
          </div>

          <button
            type="button"
            onClick={() => setMobileOpen((o) => !o)}
            className="lg:hidden rounded-lg p-2 text-[#1F1D1B] hover:bg-[#EAE2D6]"
            aria-label="Toggle menu"
          >
            {mobileOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
          </button>
        </div>
      </div>

      {mobileOpen && (
        <div className="lg:hidden border-b border-[#EAE2D6] bg-[#FAF8F5] px-4 py-5 space-y-3">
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
            <button
              type="button"
              onClick={() => {
                setMobileOpen(false);
                openJourneyModal();
              }}
              className="flex w-full items-center justify-center gap-2 rounded-full bg-[#1F1D1B] px-5 py-3 text-xs font-semibold uppercase tracking-wider text-white"
            >
              Start Your Consultation
              <ArrowUpRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}
    </header>
  );
};
