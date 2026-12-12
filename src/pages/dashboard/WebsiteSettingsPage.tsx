import React, { useState } from 'react';
import { Save, Globe } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useApp } from '@/context/AppContext';
import { BrandLogo } from '@/components/common/BrandLogo';
import { SafeImage } from '@/components/common/SafeImage';

export const WebsiteSettingsPage: React.FC = () => {
  const { websiteSettings, updateWebsiteSettings } = useApp();
  const [form, setForm] = useState(websiteSettings);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    updateWebsiteSettings(form);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="font-sans text-2xl font-bold text-slate-900">Website Settings</h1>
          <p className="text-sm text-slate-500">
            Update brand identity, homepage hero copy, contact details & SEO metadata reflected live on the public site.
          </p>
        </div>
        <Link
          to="/"
          className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50 self-start"
        >
          <Globe className="w-4 h-4 text-[#9A7B4F]" />
          Preview Live Homepage
        </Link>
      </div>

      <form onSubmit={handleSubmit} className="grid grid-cols-1 lg:grid-cols-12 gap-6 text-xs">
        <div className="lg:col-span-8 space-y-6">
          <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-panel space-y-4">
            <h2 className="font-sans text-base font-semibold text-slate-900">
              Brand & Studio Contact Details
            </h2>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="font-semibold text-slate-700 block mb-1">Company Name</label>
                <input
                  type="text"
                  value={form.companyName}
                  onChange={(e) => setForm({ ...form, companyName: e.target.value })}
                  className="w-full rounded-xl border border-slate-200 px-3 py-2"
                />
              </div>
              <div>
                <label className="font-semibold text-slate-700 block mb-1">Tagline</label>
                <input
                  type="text"
                  value={form.tagline}
                  onChange={(e) => setForm({ ...form, tagline: e.target.value })}
                  className="w-full rounded-xl border border-slate-200 px-3 py-2"
                />
              </div>
              <div>
                <label className="font-semibold text-slate-700 block mb-1">Primary Phone</label>
                <input
                  type="text"
                  value={form.phone}
                  onChange={(e) => setForm({ ...form, phone: e.target.value })}
                  className="w-full rounded-xl border border-slate-200 px-3 py-2"
                />
              </div>
              <div>
                <label className="font-semibold text-slate-700 block mb-1">Studio Email</label>
                <input
                  type="email"
                  value={form.email}
                  onChange={(e) => setForm({ ...form, email: e.target.value })}
                  className="w-full rounded-xl border border-slate-200 px-3 py-2"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="font-semibold text-slate-700 block mb-1">Office Address</label>
                <input
                  type="text"
                  value={form.address}
                  onChange={(e) => setForm({ ...form, address: e.target.value })}
                  className="w-full rounded-xl border border-slate-200 px-3 py-2"
                />
              </div>
              <div>
                <label className="font-semibold text-slate-700 block mb-1">City & Pincode</label>
                <input
                  type="text"
                  value={form.city}
                  onChange={(e) => setForm({ ...form, city: e.target.value })}
                  className="w-full rounded-xl border border-slate-200 px-3 py-2"
                />
              </div>
            </div>
          </div>

          <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-panel space-y-4">
            <h2 className="font-sans text-base font-semibold text-slate-900">
              Homepage Hero & SEO Configuration
            </h2>

            <div>
              <label className="font-semibold text-slate-700 block mb-1">Homepage Headline</label>
              <input
                type="text"
                value={form.heroHeadline}
                onChange={(e) => setForm({ ...form, heroHeadline: e.target.value })}
                className="w-full rounded-xl border border-slate-200 px-3 py-2"
              />
            </div>

            <div>
              <label className="font-semibold text-slate-700 block mb-1">Homepage Subtitle</label>
              <textarea
                rows={3}
                value={form.heroSubtitle}
                onChange={(e) => setForm({ ...form, heroSubtitle: e.target.value })}
                className="w-full rounded-xl border border-slate-200 px-3 py-2"
              />
            </div>

            <div>
              <label className="font-semibold text-slate-700 block mb-1">
                Hero Banner Image URL
              </label>
              <input
                type="url"
                value={form.heroBannerUrl}
                onChange={(e) => setForm({ ...form, heroBannerUrl: e.target.value })}
                className="w-full rounded-xl border border-slate-200 px-3 py-2"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
              <div>
                <label className="font-semibold text-slate-700 block mb-1">SEO Title</label>
                <input
                  type="text"
                  value={form.seoTitle}
                  onChange={(e) => setForm({ ...form, seoTitle: e.target.value })}
                  className="w-full rounded-xl border border-slate-200 px-3 py-2"
                />
              </div>
              <div>
                <label className="font-semibold text-slate-700 block mb-1">Instagram URL</label>
                <input
                  type="url"
                  value={form.socialLinks.instagram}
                  onChange={(e) =>
                    setForm({
                      ...form,
                      socialLinks: { ...form.socialLinks, instagram: e.target.value },
                    })
                  }
                  className="w-full rounded-xl border border-slate-200 px-3 py-2"
                />
              </div>
            </div>

            <div>
              <label className="font-semibold text-slate-700 block mb-1">SEO Meta Description</label>
              <textarea
                rows={2}
                value={form.seoDescription}
                onChange={(e) => setForm({ ...form, seoDescription: e.target.value })}
                className="w-full rounded-xl border border-slate-200 px-3 py-2"
              />
            </div>
          </div>

          <button
            type="submit"
            className="inline-flex items-center gap-2 rounded-xl bg-[#1F1D1B] px-6 py-3 font-semibold text-white hover:bg-[#9A7B4F] transition"
          >
            <Save className="w-4 h-4" />
            Save & Publish Website Settings
          </button>
        </div>

        {/* Right: Logo & Banner Live Preview */}
        <div className="lg:col-span-4 space-y-6">
          <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-panel space-y-4">
            <h2 className="font-sans text-base font-semibold text-slate-900">
              Brand Logo Preview
            </h2>
            <div className="rounded-xl border border-[#EAE2D6] bg-[#FAF8F5] p-5 flex justify-center">
              <BrandLogo name={form.companyName} variant="dark" />
            </div>
            <div className="rounded-xl bg-[#1F1D1B] p-5 flex justify-center">
              <BrandLogo name={form.companyName} variant="light" />
            </div>
          </div>

          <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-panel space-y-3">
            <h2 className="font-sans text-base font-semibold text-slate-900">
              Hero Banner Preview
            </h2>
            <div className="relative h-48 overflow-hidden rounded-xl bg-[#1F1D1B]">
              <SafeImage
                src={form.heroBannerUrl}
                alt="Hero preview"
                className="h-full w-full object-cover opacity-60"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/30 to-transparent p-4 flex flex-col justify-end text-white">
                <div className="font-serif text-lg font-medium leading-tight">
                  {form.heroHeadline}
                </div>
              </div>
            </div>
          </div>
        </div>
      </form>
    </div>
  );
};
