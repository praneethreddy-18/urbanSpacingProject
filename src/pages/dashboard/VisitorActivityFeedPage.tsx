import React, { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Activity,
  Eye,
  FileText,
  Globe,
  MessageCircle,
  MousePointerClick,
  Search,
} from 'lucide-react';
import { useApp } from '@/context/AppContext';
import { formatDateTime } from '@/utils/formatters';

export const VisitorActivityFeedPage: React.FC = () => {
  const { activities, currentVisitorId } = useApp();
  const [search, setSearch] = useState('');
  const [eventFilter, setEventFilter] = useState('All');

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return activities.filter((a) => {
      const matchQ =
        !q ||
        a.visitorId.toLowerCase().includes(q) ||
        a.title.toLowerCase().includes(q) ||
        a.pageName.toLowerCase().includes(q);
      const matchType =
        eventFilter === 'All' ||
        (eventFilter === 'whatsapp' && a.eventType.startsWith('whatsapp')) ||
        (eventFilter === 'forms' &&
          (a.eventType.startsWith('form') || a.eventType === 'consultation_opened')) ||
        (eventFilter === 'projects' &&
          (a.eventType === 'project_viewed' || a.eventType === 'gallery_interaction')) ||
        (eventFilter === 'services' && a.eventType.startsWith('service'));
      return matchQ && matchType;
    });
  }, [activities, eventFilter, search]);

  const getIcon = (type: string) => {
    if (type.startsWith('whatsapp')) return MessageCircle;
    if (type.startsWith('form') || type === 'consultation_opened') return FileText;
    if (type === 'website_entry') return Globe;
    if (type === 'scroll_depth' || type.includes('cta')) return MousePointerClick;
    return Eye;
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="font-sans text-2xl font-bold text-slate-900">
            Live Visitor Activity Stream
          </h1>
          <p className="text-sm text-slate-500">
            Chronological log of all website visits, project views, scroll engagement, form starts & WhatsApp clicks.
          </p>
        </div>
        <Link
          to={`/admin/visitors/${currentVisitorId}`}
          className="inline-flex items-center gap-2 rounded-xl bg-[#1F1D1B] px-4 py-2 text-xs font-semibold text-white hover:bg-[#9A7B4F] transition self-start"
        >
          <Activity className="w-4 h-4 text-[#C9A978]" />
          Inspect Current Session ({currentVisitorId})
        </Link>
      </div>

      <div className="flex flex-wrap items-center gap-3 rounded-2xl border border-slate-200 bg-white p-4 shadow-panel">
        <div className="relative flex-1 min-w-[220px]">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Filter by Visitor ID, page, or activity..."
            className="w-full rounded-xl border border-slate-200 pl-9 pr-3 py-2 text-xs focus:border-[#9A7B4F] focus:outline-none"
          />
        </div>

        <select
          value={eventFilter}
          onChange={(e) => setEventFilter(e.target.value)}
          className="rounded-xl border border-slate-200 px-3 py-2 text-xs text-slate-700"
        >
          <option value="All">All Event Categories</option>
          <option value="services">Service Exploration</option>
          <option value="projects">Project & Gallery Views</option>
          <option value="forms">Consultations & Forms</option>
          <option value="whatsapp">WhatsApp Interactions</option>
        </select>
      </div>

      <div className="rounded-2xl border border-slate-200 bg-white shadow-panel divide-y divide-slate-100">
        {filtered.map((act) => {
          const Icon = getIcon(act.eventType);
          return (
            <div
              key={act.id}
              className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 px-6 py-4 hover:bg-slate-50/70"
            >
              <div className="flex items-start gap-3.5">
                <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#F4EFE6] text-[#9A7B4F] shrink-0">
                  <Icon className="w-4 h-4" />
                </div>
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="text-sm font-semibold text-slate-900">{act.title}</span>
                    <span className="rounded-md bg-slate-100 px-2 py-0.5 font-mono text-[10px] text-slate-600">
                      {act.eventType}
                    </span>
                  </div>
                  <p className="text-xs text-slate-500 mt-0.5">{act.details}</p>
                  <div className="mt-1 flex flex-wrap items-center gap-2 text-[11px] text-slate-400">
                    <Link
                      to={`/admin/visitors/${act.visitorId}`}
                      className="font-mono font-semibold text-[#9A7B4F] hover:underline"
                    >
                      {act.visitorId}
                    </Link>
                    <span>·</span>
                    <span className="font-mono">{act.sessionId}</span>
                    <span>·</span>
                    <span>{act.pagePath}</span>
                  </div>
                </div>
              </div>

              <div className="text-xs font-mono text-slate-400 shrink-0">
                {formatDateTime(act.timestamp)}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
