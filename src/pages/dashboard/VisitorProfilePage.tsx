import React from 'react';
import { Link, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  Clock,
  Eye,
  FileCheck2,
  Globe,
  Laptop,
  MapPin,
  MessageCircle,
  MousePointerClick,
  UserCheck,
} from 'lucide-react';
import { useApp } from '@/context/AppContext';
import { StatusBadge } from '@/components/dashboard/StatusBadge';
import { formatDateTime, formatDuration, formatTimeShort } from '@/utils/formatters';

export const VisitorProfilePage: React.FC = () => {
  const { visitorId } = useParams<{ visitorId: string }>();
  const { visitors, activities, leads } = useApp();

  const visitor = visitors.find((v) => v.visitorId === visitorId) || visitors[0];
  const timeline = activities
    .filter((a) => a.visitorId === visitor.visitorId)
    .sort((a, b) => new Date(a.timestamp).getTime() - new Date(b.timestamp).getTime());

  const linkedLead = leads.find(
    (l) => l.leadId === visitor.associatedLeadId || l.visitorId === visitor.visitorId
  );

  const visitedPagesSummary = Array.from(
    timeline.reduce((acc, item) => {
      const prev = acc.get(item.pagePath) || {
        pagePath: item.pagePath,
        pageName: item.pageName,
        hits: 0,
        lastSeen: item.timestamp,
      };
      acc.set(item.pagePath, {
        ...prev,
        hits: prev.hits + 1,
        lastSeen: item.timestamp,
      });
      return acc;
    }, new Map<string, { pagePath: string; pageName: string; hits: number; lastSeen: string }>())
  ).map(([, val]) => val);

  const eventStyle = (type: string) => {
    if (type.startsWith('whatsapp')) {
      return { icon: MessageCircle, bg: 'bg-emerald-50 text-emerald-600 border-emerald-200' };
    }
    if (type === 'form_submitted') {
      return { icon: FileCheck2, bg: 'bg-[#F4EFE6] text-[#9A7B4F] border-[#D9CEBD]' };
    }
    if (type === 'website_entry') {
      return { icon: Globe, bg: 'bg-sky-50 text-sky-600 border-sky-200' };
    }
    if (type === 'scroll_depth' || type.includes('cta')) {
      return { icon: MousePointerClick, bg: 'bg-amber-50 text-amber-600 border-amber-200' };
    }
    return { icon: Eye, bg: 'bg-slate-100 text-slate-700 border-slate-200' };
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <Link
            to="/admin/visitors"
            className="inline-flex h-9 w-9 items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-600 hover:bg-slate-50"
          >
            <ArrowLeft className="w-4 h-4" />
          </Link>
          <div>
            <div className="flex items-center gap-2.5">
              <h1 className="font-sans text-2xl font-bold text-slate-900 font-mono">
                {visitor.visitorId}
              </h1>
              <StatusBadge status={visitor.visitorType} />
              <StatusBadge status={visitor.status} />
            </div>
            <p className="text-xs text-slate-500 mt-0.5">
              Complete visitor profile, session metadata & chronological activity journey
            </p>
          </div>
        </div>

        {linkedLead && (
          <Link
            to={`/admin/leads/${linkedLead.leadId}`}
            className="inline-flex items-center gap-2 rounded-xl bg-emerald-600 px-4 py-2 text-xs font-semibold text-white hover:bg-emerald-700 transition"
          >
            <UserCheck className="w-4 h-4" />
            Associated Lead: {linkedLead.fullName} ({linkedLead.leadId})
          </Link>
        )}
      </div>

      {/* Visitor Profile Metadata Grid */}
      <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-5 gap-4">
        {[
          { label: 'First Visit', value: formatDateTime(visitor.firstVisit), icon: Clock },
          { label: 'Last Visit', value: formatDateTime(visitor.lastActive), icon: Clock },
          {
            label: 'Device & Browser',
            value: `${visitor.device} · ${visitor.browser}`,
            icon: Laptop,
          },
          {
            label: 'Traffic Source',
            value: visitor.utmCampaign
              ? `${visitor.trafficSource} (${visitor.utmCampaign})`
              : visitor.trafficSource,
            icon: Globe,
          },
          {
            label: 'Engagement Summary',
            value: `${visitor.totalSessions} Sessions · ${visitor.pagesViewed} Pages · ${visitor.city}`,
            icon: MapPin,
          },
        ].map((item) => {
          const Icon = item.icon;
          return (
            <div
              key={item.label}
              className="rounded-2xl border border-slate-200 bg-white p-4 shadow-panel"
            >
              <div className="flex items-center gap-1.5 text-[11px] font-medium text-slate-400">
                <Icon className="w-3.5 h-3.5 text-[#9A7B4F]" />
                {item.label}
              </div>
              <div className="mt-1.5 text-xs font-semibold text-slate-900 break-words">
                {item.value}
              </div>
            </div>
          );
        })}
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Chronological Activity Timeline */}
        <div className="lg:col-span-7 rounded-2xl border border-slate-200 bg-white p-6 shadow-panel">
          <div className="flex items-center justify-between border-b border-slate-100 pb-4 mb-6">
            <div>
              <h2 className="font-sans text-base font-semibold text-slate-900">
                Chronological Activity Timeline
              </h2>
              <p className="text-xs text-slate-500">
                Step-by-step customer journey across pages, projects & inquiries
              </p>
            </div>
            <span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-semibold text-slate-700">
              {timeline.length} Events
            </span>
          </div>

          <div className="relative pl-6 space-y-6 before:absolute before:left-[15px] before:top-2 before:bottom-2 before:w-[2px] before:bg-slate-200">
            {timeline.map((event) => {
              const style = eventStyle(event.eventType);
              const Icon = style.icon;
              return (
                <div key={event.id} className="relative flex items-start gap-4">
                  <div
                    className={`absolute -left-6 flex h-8 w-8 items-center justify-center rounded-full border ${style.bg} shadow-sm`}
                  >
                    <Icon className="w-3.5 h-3.5" />
                  </div>

                  <div className="flex-1 rounded-xl border border-slate-100 bg-slate-50/70 p-4 ml-3">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="text-xs font-bold text-slate-900">
                        {formatTimeShort(event.timestamp)} – {event.title}
                      </span>
                      <span className="rounded-md bg-white border border-slate-200 px-2 py-0.5 font-mono text-[10px] text-slate-500">
                        {event.sessionId}
                      </span>
                    </div>
                    <p className="mt-1 text-xs text-slate-600">{event.details}</p>
                    <div className="mt-2 flex items-center gap-3 text-[11px] text-slate-400">
                      <span>Page: {event.pageName}</span>
                      <span className="font-mono">({event.pagePath})</span>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Right Panels: Visited Pages + Session History */}
        <div className="lg:col-span-5 space-y-6">
          <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-panel">
            <h2 className="font-sans text-base font-semibold text-slate-900 mb-4">
              Visited Pages Summary
            </h2>
            <div className="space-y-2.5">
              {visitedPagesSummary.map((p) => (
                <div
                  key={p.pagePath}
                  className="flex items-center justify-between rounded-xl border border-slate-100 bg-slate-50/60 px-3.5 py-2.5 text-xs"
                >
                  <div className="min-w-0">
                    <div className="font-semibold text-slate-900 truncate">{p.pageName}</div>
                    <div className="font-mono text-[11px] text-slate-400 truncate">{p.pagePath}</div>
                  </div>
                  <div className="text-right shrink-0">
                    <span className="rounded-full bg-[#F4EFE6] px-2.5 py-0.5 font-semibold text-[#9A7B4F]">
                      {p.hits} interactions
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-panel">
            <h2 className="font-sans text-base font-semibold text-slate-900 mb-4">
              Session History
            </h2>
            <div className="space-y-3">
              {visitor.sessions.map((sess) => (
                <div
                  key={sess.sessionId}
                  className="rounded-xl border border-slate-200 p-4 text-xs space-y-1.5"
                >
                  <div className="flex items-center justify-between">
                    <span className="font-mono font-bold text-slate-900">{sess.sessionId}</span>
                    <span className="rounded-full bg-slate-100 px-2.5 py-0.5 font-medium text-slate-700">
                      {formatDuration(sess.durationSec)} · {sess.pagesCount} pages
                    </span>
                  </div>
                  <div className="text-slate-500">
                    Started: {formatDateTime(sess.startedAt)}
                  </div>
                  <div className="flex items-center justify-between text-[11px] text-slate-500 pt-1 border-t border-slate-100">
                    <span>Entry: {sess.entryPage}</span>
                    <span>Exit: {sess.exitPage}</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
