import React, { useState } from 'react';
import { Plus, Pencil, Trash2, Star, Eye, EyeOff, Home, X } from 'lucide-react';
import { useApp } from '@/context/AppContext';
import { Testimonial } from '@/types';
import { SafeImage } from '@/components/common/SafeImage';

export const TestimonialsManagementPage: React.FC = () => {
  const { testimonials, addTestimonial, updateTestimonial, deleteTestimonial } = useApp();
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<Testimonial | null>(null);

  const [clientName, setClientName] = useState('');
  const [location, setLocation] = useState('');
  const [projectType, setProjectType] = useState('');
  const [rating, setRating] = useState(5);
  const [quote, setQuote] = useState('');
  const [avatar, setAvatar] = useState(
    'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=200&q=80'
  );
  const [showOnHomepage, setShowOnHomepage] = useState(true);

  const openAdd = () => {
    setEditing(null);
    setClientName('');
    setLocation('Hyderabad');
    setProjectType('Full Home Interiors');
    setRating(5);
    setQuote('');
    setShowOnHomepage(true);
    setModalOpen(true);
  };

  const openEdit = (t: Testimonial) => {
    setEditing(t);
    setClientName(t.clientName);
    setLocation(t.location);
    setProjectType(t.projectType);
    setRating(t.rating);
    setQuote(t.quote);
    setAvatar(t.avatar);
    setShowOnHomepage(t.showOnHomepage);
    setModalOpen(true);
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (editing) {
      updateTestimonial(editing.id, {
        clientName,
        location,
        projectType,
        rating,
        quote,
        avatar,
        showOnHomepage,
      });
    } else {
      addTestimonial({
        clientName,
        location,
        projectType,
        rating,
        quote,
        avatar,
        isActive: true,
        showOnHomepage,
      });
    }
    setModalOpen(false);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="font-sans text-2xl font-bold text-slate-900">
            Testimonials Management
          </h1>
          <p className="text-sm text-slate-500">
            Curate verified client reviews and configure homepage showcase visibility.
          </p>
        </div>

        <button
          type="button"
          onClick={openAdd}
          className="inline-flex items-center gap-2 rounded-xl bg-[#1F1D1B] px-4 py-2.5 text-xs font-semibold text-white hover:bg-[#9A7B4F] transition self-start"
        >
          <Plus className="w-4 h-4" />
          Add Testimonial
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {testimonials.map((t) => (
          <div
            key={t.id}
            className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-6 shadow-panel space-y-4"
          >
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-1 text-[#B08D57]">
                  {Array.from({ length: t.rating }).map((_, idx) => (
                    <Star key={idx} className="w-4 h-4 fill-[#B08D57]" />
                  ))}
                </div>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => updateTestimonial(t.id, { showOnHomepage: !t.showOnHomepage })}
                    className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-[11px] font-semibold border ${
                      t.showOnHomepage
                        ? 'bg-[#F4EFE6] text-[#9A7B4F] border-[#D9CEBD]'
                        : 'bg-slate-50 text-slate-400 border-slate-200'
                    }`}
                  >
                    <Home className="w-3 h-3" />
                    {t.showOnHomepage ? 'On Homepage' : 'Hidden on Home'}
                  </button>
                  <button
                    type="button"
                    onClick={() => updateTestimonial(t.id, { isActive: !t.isActive })}
                    className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-[11px] font-semibold ${
                      t.isActive
                        ? 'bg-emerald-50 text-emerald-700'
                        : 'bg-slate-100 text-slate-500'
                    }`}
                  >
                    {t.isActive ? <Eye className="w-3 h-3" /> : <EyeOff className="w-3 h-3" />}
                    {t.isActive ? 'Enabled' : 'Disabled'}
                  </button>
                </div>
              </div>

              <p className="text-sm italic text-slate-700">“{t.quote}”</p>
            </div>

            <div className="flex items-center justify-between border-t border-slate-100 pt-4">
              <div className="flex items-center gap-3">
                <SafeImage
                  src={t.avatar}
                  alt={t.clientName}
                  className="h-10 w-10 rounded-full object-cover"
                />
                <div>
                  <div className="text-xs font-bold text-slate-900">{t.clientName}</div>
                  <div className="text-[11px] text-slate-500">
                    {t.projectType} · {t.location}
                  </div>
                </div>
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => openEdit(t)}
                  className="rounded-lg border border-slate-200 p-1.5 text-slate-600 hover:border-[#9A7B4F]"
                >
                  <Pencil className="w-3.5 h-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => deleteTestimonial(t.id)}
                  className="rounded-lg border border-slate-200 p-1.5 text-slate-400 hover:text-rose-600"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>

      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-sm">
          <div className="w-full max-w-lg rounded-2xl bg-white p-6 shadow-2xl space-y-4">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <h2 className="font-sans text-lg font-bold text-slate-900">
                {editing ? 'Edit Testimonial' : 'Add Client Testimonial'}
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
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="font-semibold text-slate-700 block mb-1">Client Name *</label>
                  <input
                    type="text"
                    required
                    value={clientName}
                    onChange={(e) => setClientName(e.target.value)}
                    className="w-full rounded-xl border border-slate-200 px-3 py-2"
                  />
                </div>
                <div>
                  <label className="font-semibold text-slate-700 block mb-1">Location *</label>
                  <input
                    type="text"
                    required
                    value={location}
                    onChange={(e) => setLocation(e.target.value)}
                    className="w-full rounded-xl border border-slate-200 px-3 py-2"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="font-semibold text-slate-700 block mb-1">Project Type</label>
                  <input
                    type="text"
                    value={projectType}
                    onChange={(e) => setProjectType(e.target.value)}
                    className="w-full rounded-xl border border-slate-200 px-3 py-2"
                  />
                </div>
                <div>
                  <label className="font-semibold text-slate-700 block mb-1">Rating</label>
                  <select
                    value={rating}
                    onChange={(e) => setRating(Number(e.target.value))}
                    className="w-full rounded-xl border border-slate-200 px-3 py-2"
                  >
                    <option value={5}>5 Stars</option>
                    <option value={4}>4 Stars</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="font-semibold text-slate-700 block mb-1">Review Quote *</label>
                <textarea
                  rows={3}
                  required
                  value={quote}
                  onChange={(e) => setQuote(e.target.value)}
                  className="w-full rounded-xl border border-slate-200 px-3 py-2"
                />
              </div>

              <label className="inline-flex items-center gap-2 font-medium text-slate-700 cursor-pointer">
                <input
                  type="checkbox"
                  checked={showOnHomepage}
                  onChange={(e) => setShowOnHomepage(e.target.checked)}
                />
                Display on Homepage
              </label>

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
                  Save Testimonial
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
