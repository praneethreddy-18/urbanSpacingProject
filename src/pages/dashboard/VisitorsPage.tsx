import React, { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { Search, ArrowUpDown, Eye } from 'lucide-react';
import { useApp } from '@/context/AppContext';
import { StatusBadge } from '@/components/dashboard/StatusBadge';
import { DataTablePagination } from '@/components/dashboard/DataTablePagination';
import { EmptyState } from '@/components/common/EmptyState';
import { formatDateTime, formatDuration } from '@/utils/formatters';

export const VisitorsPage: React.FC = () => {
  const { visitors } = useApp();
  const [search, setSearch] = useState('');
  const [typeFilter, setTypeFilter] = useState('All');
  const [deviceFilter, setDeviceFilter] = useState('All');
  const [sourceFilter, setSourceFilter] = useState('All');
  const [sortBy, setSortBy] = useState<'lastActive' | 'pagesViewed' | 'avgSessionDurationSec'>(
    'lastActive'
  );
  const [sortAsc, setSortAsc] = useState(false);
  const [page, setPage] = useState(1);
  const pageSize = 7;

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return visitors
      .filter((v) => {
        const matchQ =
          !q ||
          v.visitorId.toLowerCase().includes(q) ||
          v.city.toLowerCase().includes(q) ||
          v.trafficSource.toLowerCase().includes(q) ||
          v.lastVisitedPage.toLowerCase().includes(q);
        const matchType = typeFilter === 'All' || v.visitorType === typeFilter;
        const matchDevice = deviceFilter === 'All' || v.device === deviceFilter;
        const matchSource = sourceFilter === 'All' || v.trafficSource === sourceFilter;
        return matchQ && matchType && matchDevice && matchSource;
      })
      .sort((a, b) => {
        let cmp = 0;
        if (sortBy === 'lastActive') {
          cmp = new Date(a.lastActive).getTime() - new Date(b.lastActive).getTime();
        } else {
          cmp = a[sortBy] - b[sortBy];
        }
        return sortAsc ? cmp : -cmp;
      });
  }, [deviceFilter, search, sortAsc, sortBy, sourceFilter, typeFilter, visitors]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / pageSize));
  const paginated = filtered.slice((page - 1) * pageSize, page * pageSize);

  const toggleSort = (col: typeof sortBy) => {
    if (sortBy === col) setSortAsc((s) => !s);
    else {
      setSortBy(col);
      setSortAsc(false);
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-sans text-2xl font-bold text-slate-900">Visitor Management</h1>
        <p className="text-sm text-slate-500">
          Inspect anonymous visitor profiles, session durations, traffic sources & click into full activity timelines.
        </p>
      </div>

      {/* Filters */}
      <div className="flex flex-wrap items-center gap-3 rounded-2xl border border-slate-200 bg-white p-4 shadow-panel">
        <div className="relative flex-1 min-w-[220px]">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              setPage(1);
            }}
            placeholder="Search Visitor ID, city, or page..."
            className="w-full rounded-xl border border-slate-200 pl-9 pr-3 py-2 text-xs focus:border-[#9A7B4F] focus:outline-none"
          />
        </div>

        <select
          value={typeFilter}
          onChange={(e) => {
            setTypeFilter(e.target.value);
            setPage(1);
          }}
          className="rounded-xl border border-slate-200 px-3 py-2 text-xs text-slate-700"
        >
          <option value="All">All Visitor Types</option>
          <option value="New">New Visitors</option>
          <option value="Returning">Returning Visitors</option>
        </select>

        <select
          value={deviceFilter}
          onChange={(e) => {
            setDeviceFilter(e.target.value);
            setPage(1);
          }}
          className="rounded-xl border border-slate-200 px-3 py-2 text-xs text-slate-700"
        >
          <option value="All">All Devices</option>
          <option value="Desktop">Desktop</option>
          <option value="Mobile">Mobile</option>
          <option value="Tablet">Tablet</option>
        </select>

        <select
          value={sourceFilter}
          onChange={(e) => {
            setSourceFilter(e.target.value);
            setPage(1);
          }}
          className="rounded-xl border border-slate-200 px-3 py-2 text-xs text-slate-700"
        >
          <option value="All">All Sources</option>
          <option value="Google Organic">Google Organic</option>
          <option value="Instagram">Instagram</option>
          <option value="Direct">Direct</option>
          <option value="Pinterest">Pinterest</option>
          <option value="Referral">Referral</option>
          <option value="Meta Ads">Meta Ads</option>
        </select>
      </div>

      {/* Table */}
      <div className="rounded-2xl border border-slate-200 bg-white shadow-panel overflow-hidden">
        {paginated.length === 0 ? (
          <div className="p-6">
            <EmptyState
              title="No matching visitors"
              description="Adjust your search or device/source filters to inspect visitor sessions."
            />
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-50 text-slate-500 uppercase tracking-wider">
                <tr>
                  <th className="px-5 py-3.5 font-semibold">Visitor ID</th>
                  <th className="px-5 py-3.5 font-semibold">Type</th>
                  <th className="px-5 py-3.5 font-semibold">First Visit</th>
                  <th className="px-5 py-3.5 font-semibold">
                    <button
                      type="button"
                      onClick={() => toggleSort('lastActive')}
                      className="inline-flex items-center gap-1 hover:text-slate-900"
                    >
                      Last Active
                      <ArrowUpDown className="w-3 h-3" />
                    </button>
                  </th>
                  <th className="px-5 py-3.5 font-semibold">
                    <button
                      type="button"
                      onClick={() => toggleSort('pagesViewed')}
                      className="inline-flex items-center gap-1 hover:text-slate-900"
                    >
                      Pages Viewed
                      <ArrowUpDown className="w-3 h-3" />
                    </button>
                  </th>
                  <th className="px-5 py-3.5 font-semibold">
                    <button
                      type="button"
                      onClick={() => toggleSort('avgSessionDurationSec')}
                      className="inline-flex items-center gap-1 hover:text-slate-900"
                    >
                      Duration
                      <ArrowUpDown className="w-3 h-3" />
                    </button>
                  </th>
                  <th className="px-5 py-3.5 font-semibold">Device</th>
                  <th className="px-5 py-3.5 font-semibold">Traffic Source</th>
                  <th className="px-5 py-3.5 font-semibold">Status</th>
                  <th className="px-5 py-3.5 font-semibold text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {paginated.map((v) => (
                  <tr key={v.visitorId} className="hover:bg-slate-50/70">
                    <td className="px-5 py-3.5">
                      <div className="font-mono font-semibold text-slate-900">{v.visitorId}</div>
                      <div className="text-[11px] text-slate-400">{v.city}</div>
                    </td>
                    <td className="px-5 py-3.5">
                      <StatusBadge status={v.visitorType} />
                    </td>
                    <td className="px-5 py-3.5 text-slate-600">{formatDateTime(v.firstVisit)}</td>
                    <td className="px-5 py-3.5 text-slate-600">{formatDateTime(v.lastActive)}</td>
                    <td className="px-5 py-3.5 font-semibold text-slate-900">
                      {v.pagesViewed} pages ({v.totalSessions} sess.)
                    </td>
                    <td className="px-5 py-3.5 font-mono text-slate-700">
                      {formatDuration(v.avgSessionDurationSec)}
                    </td>
                    <td className="px-5 py-3.5 text-slate-700">
                      {v.device} · <span className="text-slate-400">{v.browser}</span>
                    </td>
                    <td className="px-5 py-3.5 text-slate-700">{v.trafficSource}</td>
                    <td className="px-5 py-3.5">
                      <StatusBadge status={v.status} />
                    </td>
                    <td className="px-5 py-3.5 text-right">
                      <Link
                        to={`/admin/visitors/${v.visitorId}`}
                        className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-3 py-1.5 font-semibold text-slate-700 hover:border-[#9A7B4F] hover:text-[#9A7B4F] transition"
                      >
                        <Eye className="w-3.5 h-3.5" />
                        View Details
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        <DataTablePagination
          currentPage={page}
          totalPages={totalPages}
          totalItems={filtered.length}
          pageSize={pageSize}
          onPageChange={setPage}
        />
      </div>
    </div>
  );
};
