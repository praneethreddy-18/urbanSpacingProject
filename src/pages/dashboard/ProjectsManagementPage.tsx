import React, { useState } from 'react';
import { Plus, Pencil, Trash2, Star, MapPin, Eye, X, Upload } from 'lucide-react';
import { useApp } from '@/context/AppContext';
import { InteriorProject, ProjectCategory } from '@/types';
import { SafeImage } from '@/components/common/SafeImage';
import { formatNumber } from '@/utils/formatters';

const categories: ProjectCategory[] = [
  'Residential',
  'Modular Kitchen',
  'Living Room',
  'Bedroom',
  'Commercial',
];

export const ProjectsManagementPage: React.FC = () => {
  const { projects, addProject, updateProject, deleteProject, toggleFeaturedProject } = useApp();
  const [catFilter, setCatFilter] = useState<'All' | ProjectCategory>('All');
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<InteriorProject | null>(null);

  const [name, setName] = useState('');
  const [category, setCategory] = useState<ProjectCategory>('Residential');
  const [location, setLocation] = useState('');
  const [areaSqFt, setAreaSqFt] = useState('3,200 sq.ft');
  const [duration, setDuration] = useState('10 Weeks');
  const [coverImage, setCoverImage] = useState(
    'https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=1400&q=85'
  );
  const [overview, setOverview] = useState('');
  const [highlightsText, setHighlightsText] = useState('');
  const [featured, setFeatured] = useState(true);

  const visibleProjects = projects.filter(
    (p) => catFilter === 'All' || p.category === catFilter
  );

  const openAdd = () => {
    setEditing(null);
    setName('');
    setCategory('Residential');
    setLocation('Hyderabad');
    setAreaSqFt('3,200 sq.ft');
    setDuration('10 Weeks');
    setCoverImage(
      'https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=1400&q=85'
    );
    setOverview('');
    setHighlightsText('Italian marble flooring\nCustom fluted oak millwork\nAutomated architectural lighting');
    setFeatured(true);
    setModalOpen(true);
  };

  const openEdit = (p: InteriorProject) => {
    setEditing(p);
    setName(p.name);
    setCategory(p.category);
    setLocation(p.location);
    setAreaSqFt(p.areaSqFt);
    setDuration(p.duration);
    setCoverImage(p.coverImage);
    setOverview(p.overview);
    setHighlightsText(p.designHighlights.join('\n'));
    setFeatured(p.featured);
    setModalOpen(true);
  };

  const handleImageFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') setCoverImage(reader.result);
    };
    reader.readAsDataURL(file);
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    const slug = name
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-|-$/g, '');
    const designHighlights = highlightsText
      .split('\n')
      .map((s) => s.trim())
      .filter(Boolean);

    if (editing) {
      updateProject(editing.id, {
        name,
        slug,
        category,
        location,
        areaSqFt,
        duration,
        coverImage,
        overview,
        designHighlights,
        featured,
      });
    } else {
      addProject({
        name,
        slug,
        category,
        location,
        areaSqFt,
        completionYear: '2026',
        duration,
        coverImage,
        gallery: [coverImage],
        overview,
        designHighlights,
        materialsAndFinishes: [
          { label: 'Flooring', detail: 'Honed Italian Marble' },
          { label: 'Millwork', detail: 'Natural Smoked Oak & Brushed Brass' },
        ],
        featured,
      });
    }
    setModalOpen(false);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="font-sans text-2xl font-bold text-slate-900">Project Management</h1>
          <p className="text-sm text-slate-500">
            Curate portfolio case studies, upload project imagery & toggle homepage featured works.
          </p>
        </div>

        <button
          type="button"
          onClick={openAdd}
          className="inline-flex items-center gap-2 rounded-xl bg-[#1F1D1B] px-4 py-2.5 text-xs font-semibold text-white hover:bg-[#9A7B4F] transition self-start"
        >
          <Plus className="w-4 h-4" />
          Add New Project
        </button>
      </div>

      {/* Category Filter */}
      <div className="flex flex-wrap gap-2">
        {(['All', ...categories] as const).map((cat) => (
          <button
            key={cat}
            type="button"
            onClick={() => setCatFilter(cat)}
            className={`rounded-xl px-3.5 py-2 text-xs font-medium ${
              catFilter === cat
                ? 'bg-[#1F1D1B] text-white'
                : 'border border-slate-200 bg-white text-slate-600 hover:bg-slate-50'
            }`}
          >
            {cat}
          </button>
        ))}
      </div>

      {/* Gallery Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
        {visibleProjects.map((p) => (
          <div
            key={p.id}
            className="flex flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-panel"
          >
            <div className="relative h-48 bg-slate-100">
              <SafeImage src={p.coverImage} alt={p.name} className="h-full w-full object-cover" />
              <span className="absolute top-3 left-3 rounded-full bg-white/95 px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider text-slate-800">
                {p.category}
              </span>
              <button
                type="button"
                onClick={() => toggleFeaturedProject(p.id)}
                className={`absolute top-3 right-3 inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-[10px] font-semibold transition ${
                  p.featured
                    ? 'bg-[#B08D57] text-white'
                    : 'bg-black/50 text-white/80 hover:bg-black/70'
                }`}
              >
                <Star className={`w-3 h-3 ${p.featured ? 'fill-white' : ''}`} />
                {p.featured ? 'Featured' : 'Feature'}
              </button>
            </div>

            <div className="flex-1 p-5 space-y-2">
              <h3 className="font-sans text-base font-bold text-slate-900">{p.name}</h3>
              <div className="flex items-center gap-1 text-xs text-[#9A7B4F]">
                <MapPin className="w-3.5 h-3.5" />
                {p.location} · {p.areaSqFt}
              </div>
              <p className="text-xs text-slate-500 line-clamp-2">{p.overview}</p>
              <div className="flex items-center gap-4 pt-2 text-xs text-slate-500">
                <span className="inline-flex items-center gap-1">
                  <Eye className="w-3.5 h-3.5 text-[#9A7B4F]" />
                  {formatNumber(p.views)} views
                </span>
                <span>{p.inquiries} inquiries</span>
              </div>
            </div>

            <div className="flex items-center justify-end gap-2 border-t border-slate-100 px-5 py-3 bg-slate-50/60">
              <button
                type="button"
                onClick={() => openEdit(p)}
                className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 hover:border-[#9A7B4F]"
              >
                <Pencil className="w-3.5 h-3.5" />
                Edit
              </button>
              <button
                type="button"
                onClick={() => deleteProject(p.id)}
                className="inline-flex items-center rounded-lg border border-slate-200 bg-white p-1.5 text-slate-400 hover:text-rose-600"
                aria-label="Delete project"
              >
                <Trash2 className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        ))}
      </div>

      {/* Add/Edit Modal */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-sm">
          <div className="w-full max-w-2xl max-h-[90vh] overflow-y-auto rounded-2xl bg-white p-6 shadow-2xl space-y-5">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <h2 className="font-sans text-lg font-bold text-slate-900">
                {editing ? `Edit ${editing.name}` : 'Add Portfolio Project'}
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
                  <label className="font-semibold text-slate-700 block mb-1">Project Name *</label>
                  <input
                    type="text"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="e.g., Sky Penthouse – Kokapet"
                    className="w-full rounded-xl border border-slate-200 px-3 py-2"
                  />
                </div>
                <div>
                  <label className="font-semibold text-slate-700 block mb-1">Category *</label>
                  <select
                    value={category}
                    onChange={(e) => setCategory(e.target.value as ProjectCategory)}
                    className="w-full rounded-xl border border-slate-200 px-3 py-2"
                  >
                    {categories.map((c) => (
                      <option key={c} value={c}>
                        {c}
                      </option>
                    ))}
                  </select>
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
                <div className="grid grid-cols-2 gap-2">
                  <div>
                    <label className="font-semibold text-slate-700 block mb-1">Area</label>
                    <input
                      type="text"
                      value={areaSqFt}
                      onChange={(e) => setAreaSqFt(e.target.value)}
                      className="w-full rounded-xl border border-slate-200 px-3 py-2"
                    />
                  </div>
                  <div>
                    <label className="font-semibold text-slate-700 block mb-1">Duration</label>
                    <input
                      type="text"
                      value={duration}
                      onChange={(e) => setDuration(e.target.value)}
                      className="w-full rounded-xl border border-slate-200 px-3 py-2"
                    />
                  </div>
                </div>
              </div>

              {/* Image URL + File Upload Preview */}
              <div className="space-y-2">
                <label className="font-semibold text-slate-700 block">
                  Cover Image (URL or Local Preview Upload)
                </label>
                <div className="flex flex-wrap gap-2">
                  <input
                    type="text"
                    value={coverImage}
                    onChange={(e) => setCoverImage(e.target.value)}
                    className="flex-1 rounded-xl border border-slate-200 px-3 py-2"
                  />
                  <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 font-medium text-slate-700 hover:bg-slate-100">
                    <Upload className="w-3.5 h-3.5" />
                    Upload Preview
                    <input
                      type="file"
                      accept="image/*"
                      onChange={handleImageFileChange}
                      className="hidden"
                    />
                  </label>
                </div>
                {coverImage && (
                  <div className="h-36 overflow-hidden rounded-xl border border-slate-200">
                    <SafeImage src={coverImage} alt="Preview" className="h-full w-full object-cover" />
                  </div>
                )}
              </div>

              <div>
                <label className="font-semibold text-slate-700 block mb-1">Project Description *</label>
                <textarea
                  rows={3}
                  required
                  value={overview}
                  onChange={(e) => setOverview(e.target.value)}
                  className="w-full rounded-xl border border-slate-200 px-3 py-2"
                />
              </div>

              <div>
                <label className="font-semibold text-slate-700 block mb-1">
                  Design Highlights (one per line)
                </label>
                <textarea
                  rows={3}
                  value={highlightsText}
                  onChange={(e) => setHighlightsText(e.target.value)}
                  className="w-full rounded-xl border border-slate-200 px-3 py-2"
                />
              </div>

              <label className="inline-flex items-center gap-2 font-medium text-slate-700 cursor-pointer">
                <input
                  type="checkbox"
                  checked={featured}
                  onChange={(e) => setFeatured(e.target.checked)}
                />
                Feature this project on the Homepage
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
                  Save Project
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
