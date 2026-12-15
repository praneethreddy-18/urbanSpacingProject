import React from 'react';
import { MapPin, Phone, Mail, Clock, MessageCircle, Navigation, Instagram } from 'lucide-react';
import { useApp } from '@/context/AppContext';
import { usePageTracking } from '@/hooks/usePageTracking';
import { EnquiryForm } from '@/components/forms/EnquiryForm';
import { RevealBlock } from '@/components/common/MotionReveal';
import { FloatingWhatsAppButton } from '@/components/website/FloatingWhatsAppButton';
import { STUDIO_GOOGLE_MAPS_URL } from '@/utils/mapsLinks';

export const ContactPage: React.FC = () => {
  usePageTracking('Contact Us', '/contact');
  const { websiteSettings, openWhatsAppModal } = useApp();

  return (
    <div className="bg-[#FAF8F5]">
      <section className="border-b border-[#EAE2D6] bg-[#F4EFE6] py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <span className="text-xs font-semibold uppercase tracking-[0.25em] text-[#9A7B4F]">
            Visit Our Studio
          </span>
          <h1 className="mt-2 font-serif text-5xl sm:text-6xl font-medium text-[#1F1D1B]">
            Contact {websiteSettings.companyName}
          </h1>
          <p className="mt-3 max-w-2xl text-base text-[#4A453F]">
            Walk into our Green Hills Colony, Kothapet studio in Hyderabad to inspect natural stone slabs, German kitchen mechanisms, and custom veneers in person.
          </p>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-12 gap-10">
        {/* Studio Details + Map Placeholder */}
        <RevealBlock className="lg:col-span-5 space-y-6">
          <div className="rounded-3xl border border-[#EAE2D6] bg-white p-7 shadow-card space-y-5">
            <h2 className="font-serif text-2xl font-semibold text-[#1F1D1B]">
              Studio Contact Information
            </h2>

            <div className="space-y-4 text-sm text-[#4A453F]">
              <div className="flex items-start gap-3">
                <MapPin className="w-5 h-5 text-[#9A7B4F] shrink-0 mt-0.5" />
                <div>
                  <div className="font-semibold text-[#1F1D1B]">Flagship Design Studio</div>
                  <a
                    href={STUDIO_GOOGLE_MAPS_URL}
                    target="_blank"
                    rel="noreferrer"
                    title="Open Urban Spacing Interiors on Google Maps"
                    className="hover:text-[#9A7B4F] hover:underline transition-colors cursor-pointer"
                  >
                    {websiteSettings.address}, {websiteSettings.city}
                  </a>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <Phone className="w-5 h-5 text-[#9A7B4F] shrink-0 mt-0.5" />
                <div>
                  <div className="font-semibold text-[#1F1D1B]">Telephone &amp; Advisory</div>
                  <p>{websiteSettings.phone}</p>
                  {websiteSettings.secondaryPhone && (
                    <p className="text-xs text-[#9C8E7D]">{websiteSettings.secondaryPhone}</p>
                  )}
                </div>
              </div>

              <div className="flex items-start gap-3">
                <Mail className="w-5 h-5 text-[#9A7B4F] shrink-0 mt-0.5" />
                <div>
                  <div className="font-semibold text-[#1F1D1B]">Email</div>
                  <p>{websiteSettings.email}</p>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <Clock className="w-5 h-5 text-[#9A7B4F] shrink-0 mt-0.5" />
                <div>
                  <div className="font-semibold text-[#1F1D1B]">Studio Hours</div>
                  <p>{websiteSettings.workingHours}</p>
                </div>
              </div>
            </div>

            <div className="space-y-2.5">
              <button
                type="button"
                onClick={() =>
                  openWhatsAppModal({
                    pageTitle: 'Contact Us',
                    pagePath: '/contact',
                    contextType: 'general',
                  })
                }
                className="flex w-full items-center justify-center gap-2 rounded-full bg-[#25D366] px-6 py-3 text-xs font-semibold uppercase tracking-widest text-white hover:bg-[#1EBE5D] transition"
              >
                <MessageCircle className="w-4 h-4" />
                Chat Directly on WhatsApp
              </button>

              <a
                href={websiteSettings.socialLinks.instagram}
                target="_blank"
                rel="noreferrer"
                className="flex w-full items-center justify-center gap-2 rounded-full border border-[#D9CEBD] bg-[#FAF8F5] px-6 py-2.5 text-xs font-semibold uppercase tracking-widest text-[#1F1D1B] hover:border-[#9A7B4F] hover:text-[#9A7B4F] transition"
              >
                <Instagram className="w-4 h-4 text-[#9A7B4F]" />
                Follow @urbanspacing
              </a>
            </div>
          </div>

          {/* Live Interactive Google Maps Embed for Exact Studio Pin */}
          <div className="overflow-hidden rounded-3xl border border-[#D9CEBD] bg-white shadow-card">
            <div className="relative h-72 w-full bg-[#EAE2D6]">
              <iframe
                title="Urban Spacing Interior Designing Studio — Kothapet Map"
                src="https://maps.google.com/maps?q=Urban+Spacing+Interior+Designing+Studio,+11-13-751,+Green+Hills+Colony+Rd+Number+3,+opposite+Vajra+Indo-Chinese+Restaurant,+Dwarka+Nagar,+Green+Hills+Colony,+Kothapet,+Hyderabad,+Telangana+500035&ftid=0x3bcb99b10fb04237:0xb5b805cdbae2cd3a&t=&z=17&ie=UTF8&iwloc=&output=embed"
                className="h-full w-full border-0"
                loading="lazy"
                referrerPolicy="no-referrer-when-downgrade"
                allowFullScreen
              />
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3 bg-[#FAF8F5] px-5 py-4 border-t border-[#EAE2D6] text-xs">
              <div>
                <div className="font-semibold text-[#1F1D1B]">
                  Urban Spacing Interior Designing Studio
                </div>
                <div className="text-[11px] text-[#4A453F]">
                  2nd Floor, 11-13-751, Green Hills Colony Rd No. 3, Kothapet
                </div>
              </div>
              <a
                href="https://maps.app.goo.gl/e2NzWnPD9T3Q4iDZ8?g_st=iw"
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1.5 rounded-full bg-[#1F1D1B] px-4 py-2 text-[11px] font-semibold text-white hover:bg-[#9A7B4F] transition shrink-0"
              >
                <Navigation className="w-3.5 h-3.5" />
                Get Directions
              </a>
            </div>
          </div>
        </RevealBlock>

        {/* Direct Google Sheets Enquiry Form */}
        <RevealBlock delay={0.08} className="lg:col-span-7">
          <EnquiryForm leadSource="Contact Page Enquiry" />
        </RevealBlock>
      </section>

      <FloatingWhatsAppButton pageTitle="Contact Us" pagePath="/contact" />
    </div>
  );
};
