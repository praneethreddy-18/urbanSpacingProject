import React, { useState } from 'react';
import {
  Eye,
  Users,
  Clock,
  TrendingDown,
  Repeat,
  Percent,
  Download,
  FileSpreadsheet,
  MapPin,
} from 'lucide-react';
import {
  analyticsSeriesByPreset,
  baseBaselineByPreset,
  deviceDistribution,
  geographicDistribution,
  topVisitedPages,
  trafficSourcesDistribution,
} from '@/mock-data/mockAnalytics';
import { DateRangePreset } from '@/types';
import { useApp } from '@/context/AppContext';
import { KpiCard } from '@/components/dashboard/KpiCard';
import { VisitorsAreaChart } from '@/components/charts/VisitorsAreaChart';
import { DistributionDonutChart } from '@/components/charts/DistributionDonutChart';
import { HorizontalBarChart } from '@/components/charts/HorizontalBarChart';
import { formatDuration, formatNumber } from '@/utils/formatters';
import { exportToCsv } from '@/utils/csvExport';
import { exportAnalyticsToExcel } from '@/utils/excelExport';

export const AnalyticsPage: React.FC = () => {
  const { leads, showToast } = useApp();
  const [preset, setPreset] = useState<DateRangePreset>('30d');

  const base = baseBaselineByPreset[preset];
  const series = analyticsSeriesByPreset[preset];
  const totalLeads = base.baseLeads + leads.length;
  const conversionRate = ((totalLeads / base.totalVisitors) * 100).toFixed(2);

  const handleExport = () => {
    exportToCsv(`forma-analytics-${preset}.csv`, topVisitedPages, [
      { key: 'title', header: 'Page Title' },
      { key: 'path', header: 'URL Path' },
      { key: 'views', header: 'Total Page Views' },
      { key: 'avgTime', header: 'Avg Time On Page' },
      { key: 'bounce', header: 'Bounce Rate' },
    ]);
    showToast('Analytics report exported', `Downloaded forma-analytics-${preset}.csv`);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="font-sans text-2xl font-bold text-slate-900">
            Website Analytics & Reports
          </h1>
          <p className="text-sm text-slate-500">
            Traffic acquisition, engagement depth, device breakdown & regional demand.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="inline-flex rounded-xl border border-slate-200 bg-white p-1">
            {(['today', '7d', '30d', 'month'] as DateRangePreset[]).map((p) => (
              <button
                key={p}
                type="button"
                onClick={() => setPreset(p)}
                className={`rounded-lg px-3 py-1.5 text-xs font-medium uppercase ${
                  preset === p
                    ? 'bg-[#1F1D1B] text-white'
                    : 'text-slate-600 hover:bg-slate-100'
                }`}
              >
                {p}
              </button>
            ))}
          </div>
          <button
            type="button"
            onClick={() => {
              exportAnalyticsToExcel(preset, series, topVisitedPages, geographicDistribution);
              showToast(
                'Excel report generated',
                `Downloaded multi-sheet forma-analytics-${preset}.xlsx via SheetJS.`
              );
            }}
            className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-700 px-4 py-2 text-xs font-semibold text-white hover:bg-emerald-800 transition"
          >
            <FileSpreadsheet className="w-3.5 h-3.5" />
            Export Excel (.xlsx)
          </button>
          <button
            type="button"
            onClick={handleExport}
            className="inline-flex items-center gap-1.5 rounded-xl bg-[#9A7B4F] px-4 py-2 text-xs font-semibold text-white hover:bg-[#7D633E] transition"
          >
            <Download className="w-3.5 h-3.5" />
            Export CSV
          </button>
        </div>
      </div>

      {/* 6 Comprehensive Metrics */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6">
        <KpiCard
          label="Total Page Views"
          value={formatNumber(base.totalPageViews)}
          delta={14.6}
          icon={Eye}
          accent="bronze"
        />
        <KpiCard
          label="Unique Visitors"
          value={formatNumber(base.uniqueVisitors)}
          delta={base.deltas.unique}
          icon={Users}
          accent="slate"
        />
        <KpiCard
          label="Avg Session Duration"
          value={formatDuration(base.avgSessionSec)}
          delta={6.4}
          icon={Clock}
          accent="sky"
        />
        <KpiCard
          label="Bounce Rate"
          value={`${base.bounceRate}%`}
          delta={-2.8}
          icon={TrendingDown}
          accent="amber"
        />
        <KpiCard
          label="Returning Visitors"
          value={formatNumber(base.returningVisitors)}
          delta={11.2}
          icon={Repeat}
          accent="bronze"
        />
        <KpiCard
          label="Lead Conversion Rate"
          value={`${conversionRate}%`}
          delta={base.deltas.conversion}
          icon={Percent}
          accent="emerald"
        />
      </div>

      {/* Traffic Trend + Acquisition */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <div className="lg:col-span-8 rounded-2xl border border-slate-200 bg-white p-6 shadow-panel">
          <h2 className="font-sans text-base font-semibold text-slate-900 mb-1">
            Traffic & Engagement Trend
          </h2>
          <p className="text-xs text-slate-500 mb-4">Total visitors vs unique visitors over period</p>
          <VisitorsAreaChart data={series} />
        </div>

        <div className="lg:col-span-4 rounded-2xl border border-slate-200 bg-white p-6 shadow-panel">
          <h2 className="font-sans text-base font-semibold text-slate-900 mb-1">
            Acquisition Channels
          </h2>
          <p className="text-xs text-slate-500 mb-4">Where visitors discover FORMA INTERIORS</p>
          <DistributionDonutChart data={trafficSourcesDistribution} />
        </div>
      </div>

      {/* Top Pages + Device */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <div className="lg:col-span-7 rounded-2xl border border-slate-200 bg-white p-6 shadow-panel">
          <h2 className="font-sans text-base font-semibold text-slate-900 mb-1">
            Pages With Highest Views
          </h2>
          <p className="text-xs text-slate-500 mb-3">Page-wise engagement & average time spent</p>
          <HorizontalBarChart
            data={topVisitedPages.map((p) => ({
              name: p.title.split('—')[0].trim().slice(0, 22),
              value: p.views,
            }))}
            valueLabel="Page Views"
          />
        </div>

        <div className="lg:col-span-5 rounded-2xl border border-slate-200 bg-white p-6 shadow-panel">
          <h2 className="font-sans text-base font-semibold text-slate-900 mb-1">
            Traffic by Device
          </h2>
          <p className="text-xs text-slate-500 mb-4">Mobile-first browsing dominance</p>
          <DistributionDonutChart data={deviceDistribution} />
        </div>
      </div>

      {/* Geographic Distribution */}
      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-panel">
        <div className="flex items-center gap-2 mb-4">
          <MapPin className="w-4 h-4 text-[#9A7B4F]" />
          <h2 className="font-sans text-base font-semibold text-slate-900">
            Geographic Distribution (Mock Telangana & Regional Traffic)
          </h2>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {geographicDistribution.map((geo) => (
            <div
              key={geo.city}
              className="rounded-xl border border-slate-100 bg-slate-50/70 p-4 space-y-2"
            >
              <div className="flex items-center justify-between text-xs">
                <span className="font-semibold text-slate-900">{geo.city}</span>
                <span className="font-mono text-slate-500">{geo.share}%</span>
              </div>
              <div className="h-2 w-full rounded-full bg-slate-200 overflow-hidden">
                <div
                  className="h-full rounded-full bg-[#9A7B4F]"
                  style={{ width: `${geo.share}%` }}
                />
              </div>
              <div className="flex items-center justify-between text-[11px] text-slate-500">
                <span>{formatNumber(geo.visitors)} visitors</span>
                <span className="font-semibold text-emerald-700">{geo.leads} leads</span>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
