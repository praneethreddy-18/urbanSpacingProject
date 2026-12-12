import React, { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Users,
  UserPlus,
  UserCheck,
  MessageCircle,
  CalendarCheck2,
  Percent,
  ArrowUpRight,
  Calendar,
} from 'lucide-react';
import { useApp } from '@/context/AppContext';
import { DateRangePreset } from '@/types';
import {
  analyticsSeriesByPreset,
  baseBaselineByPreset,
  deviceDistribution,
  topVisitedPages,
  trafficSourcesDistribution,
} from '@/mock-data/mockAnalytics';
import { KpiCard } from '@/components/dashboard/KpiCard';
import { StatusBadge } from '@/components/dashboard/StatusBadge';
import { VisitorsAreaChart } from '@/components/charts/VisitorsAreaChart';
import { LeadsBarChart } from '@/components/charts/LeadsBarChart';
import { DistributionDonutChart } from '@/components/charts/DistributionDonutChart';
import { HorizontalBarChart } from '@/components/charts/HorizontalBarChart';
import { formatNumber, formatTimeShort } from '@/utils/formatters';

const presets: { id: DateRangePreset; label: string }[] = [
  { id: 'today', label: 'Today' },
  { id: '7d', label: 'Last 7 Days' },
  { id: '30d', label: 'Last 30 Days' },
  { id: 'month', label: 'This Month' },
  { id: 'custom', label: 'Custom Range' },
];

export const OverviewPage: React.FC = () => {
  const { leads, visitors, activities, services, projects, whatsappLogs } = useApp();
  const [dateRange, setDateRange] = useState<DateRangePreset>('30d');
  const [customStart, setCustomStart] = useState('2026-11-15');
  const [customEnd, setCustomEnd] = useState('2026-12-11');

  const metrics = useMemo(() => {
    const base = baseBaselineByPreset[dateRange];
    const liveNewLeads = Math.max(0, leads.length - 8);
    const liveNewVisitors = Math.max(0, visitors.length - 11);
    const liveNewWa = Math.max(0, whatsappLogs.length - 4);

    const totalVisitors = base.totalVisitors + liveNewVisitors;
    const uniqueVisitors = base.uniqueVisitors + liveNewVisitors;
    const totalLeads = base.baseLeads + leads.length;
    const whatsappClicks = base.baseWhatsappClicks + whatsappLogs.length;
    const consultationRequests = base.baseConsultations + leads.length;
    const conversionRate = ((totalLeads / totalVisitors) * 100).toFixed(2);

    return {
      totalVisitors,
      uniqueVisitors,
      totalLeads,
      whatsappClicks,
      consultationRequests,
      conversionRate,
      deltas: base.deltas,
    };
  }, [dateRange, leads.length, visitors.length, whatsappLogs.length]);

  const series = analyticsSeriesByPreset[dateRange];

  const mostViewedServicesData = useMemo(
    () =>
      [...services]
        .sort((a, b) => b.views - a.views)
        .slice(0, 6)
        .map((s) => ({ name: s.name, value: s.views })),
    [services]
  );

  const topProjects = useMemo(
    () => [...projects].sort((a, b) => b.views - a.views).slice(0, 4),
    [projects]
  );

  return (
    <div className="space-y-6">
      {/* Header & Date Filters */}
      <div className="flex flex-col xl:flex-row xl:items-center justify-between gap-4">
        <div>
          <h1 className="font-sans text-2xl font-bold text-slate-900">Dashboard Overview</h1>
          <p className="text-sm text-slate-500">
            Real-time website performance, lead conversions & visitor intelligence.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="inline-flex flex-wrap items-center gap-1 rounded-xl border border-slate-200 bg-white p-1">
            {presets.map((p) => (
              <button
                key={p.id}
                type="button"
                onClick={() => setDateRange(p.id)}
                className={`rounded-lg px-3 py-1.5 text-xs font-medium transition ${
                  dateRange === p.id
                    ? 'bg-[#1F1D1B] text-white'
                    : 'text-slate-600 hover:bg-slate-100'
                }`}
              >
                {p.label}
              </button>
            ))}
          </div>
          {dateRange === 'custom' && (
            <div className="flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-xs">
              <Calendar className="w-3.5 h-3.5 text-[#9A7B4F]" />
              <input
                type="date"
                value={customStart}
                onChange={(e) => setCustomStart(e.target.value)}
                className="text-xs text-slate-700 focus:outline-none"
              />
              <span className="text-slate-400">to</span>
              <input
                type="date"
                value={customEnd}
                onChange={(e) => setCustomEnd(e.target.value)}
                className="text-xs text-slate-700 focus:outline-none"
              />
            </div>
          )}
        </div>
      </div>

      {/* 6 Top KPI Cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6">
        <KpiCard
          label="Total Visitors"
          value={formatNumber(metrics.totalVisitors)}
          delta={metrics.deltas.visitors}
          icon={Users}
          accent="bronze"
        />
        <KpiCard
          label="Unique Visitors"
          value={formatNumber(metrics.uniqueVisitors)}
          delta={metrics.deltas.unique}
          icon={UserPlus}
          accent="slate"
        />
        <KpiCard
          label="Total Leads"
          value={formatNumber(metrics.totalLeads)}
          delta={metrics.deltas.leads}
          icon={UserCheck}
          accent="emerald"
        />
        <KpiCard
          label="WhatsApp Clicks"
          value={formatNumber(metrics.whatsappClicks)}
          delta={metrics.deltas.whatsapp}
          icon={MessageCircle}
          accent="emerald"
        />
        <KpiCard
          label="Consultation Requests"
          value={formatNumber(metrics.consultationRequests)}
          delta={metrics.deltas.consultations}
          icon={CalendarCheck2}
          accent="sky"
        />
        <KpiCard
          label="Conversion Rate"
          value={`${metrics.conversionRate}%`}
          delta={metrics.deltas.conversion}
          icon={Percent}
          accent="amber"
        />
      </div>

      {/* Primary Charts Row */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <div className="lg:col-span-7 rounded-2xl border border-slate-200 bg-white p-6 shadow-panel">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h2 className="font-sans text-base font-semibold text-slate-900">
                Website Visitors Over Time
              </h2>
              <p className="text-xs text-slate-500">Total sessions vs unique visitors</p>
            </div>
          </div>
          <VisitorsAreaChart data={series} />
        </div>

        <div className="lg:col-span-5 rounded-2xl border border-slate-200 bg-white p-6 shadow-panel">
          <div className="mb-4">
            <h2 className="font-sans text-base font-semibold text-slate-900">
              Leads & WhatsApp Engagement
            </h2>
            <p className="text-xs text-slate-500">Consultation leads vs WhatsApp clicks</p>
          </div>
          <LeadsBarChart data={series} />
        </div>
      </div>

      {/* Secondary Charts Row */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <div className="lg:col-span-4 rounded-2xl border border-slate-200 bg-white p-6 shadow-panel">
          <h2 className="font-sans text-base font-semibold text-slate-900 mb-1">
            Visitor Sources
          </h2>
          <p className="text-xs text-slate-500 mb-4">Acquisition channel share</p>
          <DistributionDonutChart data={trafficSourcesDistribution} />
        </div>

        <div className="lg:col-span-4 rounded-2xl border border-slate-200 bg-white p-6 shadow-panel">
          <h2 className="font-sans text-base font-semibold text-slate-900 mb-1">
            Device Distribution
          </h2>
          <p className="text-xs text-slate-500 mb-4">Sessions by visitor device</p>
          <DistributionDonutChart data={deviceDistribution} />
        </div>

        <div className="lg:col-span-4 rounded-2xl border border-slate-200 bg-white p-6 shadow-panel">
          <h2 className="font-sans text-base font-semibold text-slate-900 mb-1">
            Most Viewed Services
          </h2>
          <p className="text-xs text-slate-500 mb-2">Interest volume by service vertical</p>
          <HorizontalBarChart data={mostViewedServicesData} valueLabel="Page Views" />
        </div>
      </div>

      {/* Tables Row: Recent Leads + Recent Visitor Activities */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <div className="lg:col-span-7 rounded-2xl border border-slate-200 bg-white shadow-panel overflow-hidden">
          <div className="flex items-center justify-between border-b border-slate-200 px-6 py-4">
            <div>
              <h2 className="font-sans text-base font-semibold text-slate-900">Recent Leads</h2>
              <p className="text-xs text-slate-500">Latest consultation & inquiry submissions</p>
            </div>
            <Link
              to="/admin/leads"
              className="inline-flex items-center gap-1 text-xs font-semibold text-[#9A7B4F] hover:underline"
            >
              View All
              <ArrowUpRight className="w-3.5 h-3.5" />
            </Link>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-50 text-slate-500 uppercase tracking-wider">
                <tr>
                  <th className="px-5 py-3 font-semibold">Lead</th>
                  <th className="px-5 py-3 font-semibold">Service</th>
                  <th className="px-5 py-3 font-semibold">Budget</th>
                  <th className="px-5 py-3 font-semibold">Status</th>
                  <th className="px-5 py-3 font-semibold text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {leads.slice(0, 5).map((lead) => (
                  <tr key={lead.leadId} className="hover:bg-slate-50/70">
                    <td className="px-5 py-3.5">
                      <div className="font-semibold text-slate-900">{lead.fullName}</div>
                      <div className="text-[11px] text-slate-400 font-mono">
                        {lead.leadId} · {lead.city}
                      </div>
                    </td>
                    <td className="px-5 py-3.5 text-slate-700">{lead.interestedService}</td>
                    <td className="px-5 py-3.5 font-medium text-slate-800">{lead.budget}</td>
                    <td className="px-5 py-3.5">
                      <StatusBadge status={lead.status} />
                    </td>
                    <td className="px-5 py-3.5 text-right">
                      <Link
                        to={`/admin/leads/${lead.leadId}`}
                        className="font-semibold text-[#9A7B4F] hover:underline"
                      >
                        Details
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        <div className="lg:col-span-5 rounded-2xl border border-slate-200 bg-white shadow-panel overflow-hidden">
          <div className="flex items-center justify-between border-b border-slate-200 px-6 py-4">
            <div>
              <h2 className="font-sans text-base font-semibold text-slate-900">
                Recent Visitor Activities
              </h2>
              <p className="text-xs text-slate-500">Live website journey stream</p>
            </div>
            <Link
              to="/admin/activity"
              className="inline-flex items-center gap-1 text-xs font-semibold text-[#9A7B4F] hover:underline"
            >
              Full Feed
              <ArrowUpRight className="w-3.5 h-3.5" />
            </Link>
          </div>
          <div className="divide-y divide-slate-100">
            {activities.slice(0, 6).map((act) => (
              <Link
                key={act.id}
                to={`/admin/visitors/${act.visitorId}`}
                className="flex items-start justify-between gap-3 px-6 py-3.5 hover:bg-slate-50 transition"
              >
                <div className="min-w-0">
                  <div className="text-xs font-semibold text-slate-900 truncate">
                    {act.title}
                  </div>
                  <div className="text-[11px] text-slate-500 truncate mt-0.5">
                    <span className="font-mono text-[#9A7B4F]">{act.visitorId}</span> ·{' '}
                    {act.pageName}
                  </div>
                </div>
                <span className="text-[11px] font-mono text-slate-400 shrink-0">
                  {formatTimeShort(act.timestamp)}
                </span>
              </Link>
            ))}
          </div>
        </div>
      </div>

      {/* Bottom Row: Top Performing Projects & Most Visited Pages */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <div className="lg:col-span-6 rounded-2xl border border-slate-200 bg-white p-6 shadow-panel">
          <div className="flex items-center justify-between mb-4">
            <h2 className="font-sans text-base font-semibold text-slate-900">
              Top Performing Projects
            </h2>
            <Link to="/admin/projects" className="text-xs font-semibold text-[#9A7B4F] hover:underline">
              Manage Projects
            </Link>
          </div>
          <div className="space-y-3">
            {topProjects.map((p) => (
              <div
                key={p.id}
                className="flex items-center justify-between gap-3 rounded-xl border border-slate-100 bg-slate-50/70 p-3"
              >
                <div className="flex items-center gap-3 min-w-0">
                  <img
                    src={p.coverImage}
                    alt={p.name}
                    className="h-11 w-14 rounded-lg object-cover shrink-0"
                  />
                  <div className="min-w-0">
                    <div className="text-xs font-semibold text-slate-900 truncate">{p.name}</div>
                    <div className="text-[11px] text-slate-500">
                      {p.category} · {p.location}
                    </div>
                  </div>
                </div>
                <div className="text-right shrink-0 text-xs">
                  <div className="font-bold text-slate-900">{formatNumber(p.views)} views</div>
                  <div className="text-[11px] text-[#9A7B4F]">{p.inquiries} inquiries</div>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="lg:col-span-6 rounded-2xl border border-slate-200 bg-white p-6 shadow-panel">
          <div className="flex items-center justify-between mb-4">
            <h2 className="font-sans text-base font-semibold text-slate-900">
              Most Visited Pages
            </h2>
            <Link to="/admin/analytics" className="text-xs font-semibold text-[#9A7B4F] hover:underline">
              Full Analytics
            </Link>
          </div>
          <div className="space-y-2.5">
            {topVisitedPages.slice(0, 5).map((pg) => (
              <div
                key={pg.path}
                className="flex items-center justify-between gap-3 rounded-xl border border-slate-100 px-3.5 py-2.5 text-xs"
              >
                <div className="min-w-0">
                  <div className="font-semibold text-slate-900 truncate">{pg.title}</div>
                  <div className="font-mono text-[11px] text-slate-400">{pg.path}</div>
                </div>
                <div className="text-right shrink-0">
                  <div className="font-semibold text-slate-900">{formatNumber(pg.views)}</div>
                  <div className="text-[11px] text-slate-500">Avg {pg.avgTime}</div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};
