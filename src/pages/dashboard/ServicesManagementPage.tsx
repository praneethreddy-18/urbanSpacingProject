import React, { useState } from 'react';
import { Plus, Pencil, Trash2, Power, Eye, MessageSquare, X } from 'lucide-react';
import { useApp } from '@/context/AppContext';
import { InteriorService } from '@/types';
import { SafeImage } from '@/components/common/SafeImage';
import { formatNumber } from '@/utils/formatters';

export const ServicesManagementPage: React.FC = () => {
  const { services, addService, updateService, deleteService, toggleServiceStatus } = useApp();
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<InteriorService | null>(null);

  const [name, setName] = useState('');
  const [shortTagline, setShortTagline] = useState('');
  const [description, setDescription] = useState('');
  const [heroImage, setHeroImage] = useState(
    'https://images.unsplash.com/photo-1600210492486-724fe5c67fb0?auto=format&fit=crop&w=1400&q=85'
  );
  const [startingBudget, setStartingBudget] = useState('₹6 Lakhs onwards');
  const [typicalTimeline, setTypicalTimeline] = useState('5 – 8 Weeks');
  const [benefitsText, setBenefitsText] = useState('');
  const [featuresText, setFeaturesText] = useState('');

  const openAdd = () => {
    setEditing(null);
    setName('');
    setShortTagline('');
    setDescription('');
    setHeroImage(
      'https://images.unsplash.com/photo-1600210492486-724fe5c67fb0?auto=format&fit=crop&w=1400&q=85'
    );
    setStartingBudget('₹6 Lakhs onwards');
    setTypicalTimeline('5 – 8 Weeks');
    setBenefitsText('10-year craftsmanship warranty\nTransparent itemized BOQ');
    setFeaturesText('3D architectural visualizations\nCustom veneer & stone finishes');
    setModalOpen(true);
  };

  const openEdit = (srv: InteriorService) => {
    setEditing(srv);
    setName(srv.name);
    setShortTagline(srv.shortTagline);
    setDescription(srv.description);
    setHeroImage(srv.heroImage);
    setStartingBudget(srv.startingBudget);
    setTypicalTimeline(srv.typicalTimeline);
    setBenefitsText(srv.benefits.join('\n'));
    setFeaturesText(srv.designFeatures.join('\n'));
    setModalOpen(true);
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    const slug = name
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-|-$/g, '');
    const benefits = benefitsText
      .split('\n')
      .map((s) => s.trim())
      .filter(Boolean);
    const designFeatures = featuresText
      .split('\n')
      .map((s) => s.trim())
      .filter(Boolean);

    if (editing) {
      updateService(editing.id, {
        name,
        slug,
        shortTagline,
        description,
        heroImage,
        startingBudget,
        typicalTimeline,
        benefits,
        designFeatures,
      });
    } else {
      addService({
        name,
        slug,
        shortTagline,
        description,
        heroImage,
        gallery: [heroImage],
        startingBudget,
        typicalTimeline,
        benefits,
        designFeatures,
        isActive: true,
      });
    }
    setModalOpen(false);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="font-sans text-2xl font-bold text-slate-900">Services Management</h1>
          <p className="text-sm text-slate-500">
            Manage interior design verticals, pricing tiers, benefits & live website visibility.
          </p>
        </div>

        <button
          type="button"
          onClick={openAdd}
          className="inline-flex items-center gap-2 rounded-xl bg-[#1F1D1B] px-4 py-2.5 text-xs font-semibold text-white hover:bg-[#9A7B4F] transition self-start"
        >
          <Plus className="w-4 h-4" />
          Add Service
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
        {services.map((srv) => (
          <div
            key={srv.id}
            className="flex flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-panel"
          >
            <div className="relative h-44 bg-slate-100">
              <SafeImage src={srv.heroImage} alt={srv.name} className="h-full w-full object-cover" />
              <span
                className={`absolute top-3 right-3 rounded-full px-2.5 py-1 text-[11px] font-semibold ${
                  srv.isActive
                    ? 'bg-emerald-500 text-white'
                    : 'bg-slate-700 text-slate-200'
                }`}
              >
                {srv.isActive ? 'Active' : 'Inactive'}
              </span>
            </div>

            <div className="flex-1 p-5 space-y-3">
              <h3 className="font-sans text-base font-bold text-slate-900">{srv.name}</h3>
              <p className="text-xs text-slate-500 line-clamp-2">{srv.description}</p>

              <div className="flex items-center gap-4 pt-1 text-xs text-slate-600">
                <span className="inline-flex items-center gap-1">
                  <Eye className="w-3.5 h-3.5 text-[#9A7B4F]" />
                  {formatNumber(srv.views)} views
                </span>
                <span className="inline-flex items-center gap-1">
                  <MessageSquare className="w-3.5 h-3.5 text-emerald-600" />
                  {srv.inquiries} inquiries
                </span>
              </div>
            </div>

            <div className="flex items-center justify-between border-t border-slate-100 px-5 py-3 bg-slate-50/60">
              <button
                type="button"
                onClick={() => toggleServiceStatus(srv.id)}
                className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-600 hover:text-slate-900"
              >
                <Power className="w-3.5 h-3.5" />
                {srv.isActive ? 'Deactivate' : 'Activate'}
              </button>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => openEdit(srv)}
                  className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-700 hover:border-[#9A7B4F]"
                >
                  <Pencil className="w-3.5 h-3.5" />
                  Edit
                </button>
                <button
                  type="button"
                  onClick={() => deleteService(srv.id)}
                  className="inline-flex items-center rounded-lg border border-slate-200 bg-white p-1.5 text-slate-400 hover:text-rose-600"
                  aria-label="Delete service"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Modal Form */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-sm">
          <div className="w-full max-w-2xl max-h-[90vh] overflow-y-auto rounded-2xl bg-white p-6 shadow-2xl space-y-5">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <h2 className="font-sans text-lg font-bold text-slate-900">
                {editing ? `Edit ${editing.name}` : 'Add Interior Service'}
              </h2>
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                className="rounded-lg p-1 text-slate-400 hover:bg-slate-100"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSave} className="space-y-4 text-xs">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="font-semibold text-slate-700 block mb-1">Service Name *</label>
                  <input
                    type="text"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    className="w-full rounded-xl border border-slate-200 px-3 py-2"
                  />
                </div>
                <div>
                  <label className="font-semibold text-slate-700 block mb-1">Starting Budget</label>
                  <input
                    type="text"
                    value={startingBudget}
                    onChange={(e) => setStartingBudget(e.target.value)}
                    className="w-full rounded-xl border border-slate-200 px-3 py-2"
                  />
                </div>
              </div>

              <div>
                <label className="font-semibold text-slate-700 block mb-1">Short Tagline *</label>
                <input
                  type="text"
                  required
                  value={shortTagline}
                  onChange={(e) => setShortTagline(e.target.value)}
                  className="w-full rounded-xl border border-slate-200 px-3 py-2"
                />
              </div>

              <div>
                <label className="font-semibold text-slate-700 block mb-1">Full Description *</label>
                <textarea
                  rows={3}
                  required
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  className="w-full rounded-xl border border-slate-200 px-3 py-2"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="font-semibold text-slate-700 block mb-1">Image URL</label>
                  <input
                    type="url"
                    value={heroImage}
                    onChange={(e) => setHeroImage(e.target.value)}
                    className="w-full rounded-xl border border-slate-200 px-3 py-2"
                  />
                </div>
                <div>
                  <label className="font-semibold text-slate-700 block mb-1">Typical Timeline</label>
                  <input
                    type="text"
                    value={typicalTimeline}
                    onChange={(e) => setTypicalTimeline(e.target.value)}
                    className="w-full rounded-xl border border-slate-200 px-3 py-2"
                  />
                </div>
              </div>

              {heroImage && (
                <div className="h-32 overflow-hidden rounded-xl border border-slate-200">
                  <SafeImage src={heroImage} alt="Preview" className="h-full w-full object-cover" />
                </div>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="font-semibold text-slate-700 block mb-1">
                    Design Features (one per line)
                  </label>
                  <textarea
                    rows={3}
                    value={featuresText}
                    onChange={(e) => setFeaturesText(e.target.value)}
                    className="w-full rounded-xl border border-slate-200 px-3 py-2"
                  />
                </div>
                <div>
                  <label className="font-semibold text-slate-700 block mb-1">
                    Client Benefits (one per line)
                  </label>
                  <textarea
                    rows={3}
                    value={benefitsText}
                    onChange={(e) => setBenefitsText(e.target.value)}
                    className="w-full rounded-xl border border-slate-200 px-3 py-2"
                  />
                </div>
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="rounded-xl border border-slate-200 px-4 py-2 font-medium text-slate-600"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="rounded-xl bg-[#1F1D1B] px-5 py-2 font-semibold text-white hover:bg-[#9A7B4F]"
                >
                  Save Service
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
