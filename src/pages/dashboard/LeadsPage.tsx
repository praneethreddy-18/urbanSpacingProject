import React, { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Search,
  Download,
  FileSpreadsheet,
  ArrowUpDown,
  Eye,
  Users,
  Sparkles,
  PhoneCall,
  CalendarClock,
  CheckCircle2,
  XCircle,
} from 'lucide-react';
import { useApp } from '@/context/AppContext';
import { LeadStatus } from '@/types';
import { KpiCard } from '@/components/dashboard/KpiCard';
import { StatusBadge } from '@/components/dashboard/StatusBadge';
import { DataTablePagination } from '@/components/dashboard/DataTablePagination';
import { EmptyState } from '@/components/common/EmptyState';
import { formatDateTime } from '@/utils/formatters';
import { exportToCsv } from '@/utils/csvExport';
import { exportLeadsToExcel } from '@/utils/excelExport';

export const LeadsPage: React.FC = () => {
  const { leads, followUps, services, showToast } = useApp();
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<'All' | LeadStatus>('All');
  const [serviceFilter, setServiceFilter] = useState('All');
  const [dateFilter, setDateFilter] = useState<'all' | '7d' | 'today'>('all');
  const [sortAsc, setSortAsc] = useState(false);
  const [page, setPage] = useState(1);
  const pageSize = 7;

  const counts = useMemo(() => {
    const byStatus = (st: LeadStatus) => leads.filter((l) => l.status === st).length;
    return {
      total: leads.length,
      newLeads: byStatus('New'),
      contacted: byStatus('Contacted'),
      followUp: byStatus('Follow-up Required'),
      scheduled: byStatus('Consultation Scheduled'),
      converted: byStatus('Converted'),
      lost: byStatus('Lost'),
    };
  }, [leads]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    const now = new Date('2026-12-11T23:59:59+05:30').getTime();

    return leads
      .filter((l) => {
        const matchQ =
          !q ||
          l.fullName.toLowerCase().includes(q) ||
          l.leadId.toLowerCase().includes(q) ||
          l.email.toLowerCase().includes(q) ||
          l.phone.toLowerCase().includes(q) ||
          l.city.toLowerCase().includes(q);
        const matchStatus = statusFilter === 'All' || l.status === statusFilter;
        const matchService = serviceFilter === 'All' || l.interestedService === serviceFilter;

        let matchDate = true;
        if (dateFilter === 'today') {
          matchDate = l.dateReceived.startsWith('2026-12-11');
        } else if (dateFilter === '7d') {
          const t = new Date(l.dateReceived).getTime();
          matchDate = now - t <= 7 * 86400 * 1000;
        }
        return matchQ && matchStatus && matchService && matchDate;
      })
      .sort((a, b) => {
        const diff = new Date(a.dateReceived).getTime() - new Date(b.dateReceived).getTime();
        return sortAsc ? diff : -diff;
      });
  }, [dateFilter, leads, search, serviceFilter, sortAsc, statusFilter]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / pageSize));
  const paginated = filtered.slice((page - 1) * pageSize, page * pageSize);

  const handleExport = () => {
    exportToCsv('forma-leads-export.csv', filtered, [
      { key: 'leadId', header: 'Lead ID' },
      { key: 'fullName', header: 'Customer Name' },
      { key: 'phone', header: 'Phone' },
      { key: 'email', header: 'Email' },
      { key: 'city', header: 'City' },
      { key: 'interestedService', header: 'Interested Service' },
      { key: 'budget', header: 'Budget' },
      { key: 'leadSource', header: 'Lead Source' },
      { key: 'status', header: 'Status' },
      { key: 'dateReceived', header: 'Date Received' },
    ]);
    showToast('Leads exported', `Exported ${filtered.length} lead records to CSV.`);
  };

  const handleExportExcel = () => {
    exportLeadsToExcel(filtered, followUps, 'forma-interiors-leads.xlsx');
    showToast(
      'Excel workbook generated',
      `Downloaded multi-sheet forma-interiors-leads.xlsx (${filtered.length} leads) via SheetJS.`
    );
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="font-sans text-2xl font-bold text-slate-900">Lead Management</h1>
          <p className="text-sm text-slate-500">
            Track consultation requests, qualify project budgets & inspect each customer’s pre-inquiry journey.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 self-start">
          <button
            type="button"
            onClick={handleExportExcel}
            className="inline-flex items-center gap-2 rounded-xl bg-emerald-700 px-4 py-2.5 text-xs font-semibold text-white hover:bg-emerald-800 transition"
          >
            <FileSpreadsheet className="w-3.5 h-3.5" />
            Export Excel (.xlsx)
          </button>
          <button
            type="button"
            onClick={handleExport}
            className="inline-flex items-center gap-2 rounded-xl bg-[#1F1D1B] px-4 py-2.5 text-xs font-semibold text-white hover:bg-[#9A7B4F] transition"
          >
            <Download className="w-3.5 h-3.5" />
            Export CSV
          </button>
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-4">
        <KpiCard label="Total Leads" value={counts.total} icon={Users} accent="bronze" />
        <KpiCard label="New Leads" value={counts.newLeads} icon={Sparkles} accent="sky" />
        <KpiCard label="Contacted" value={counts.contacted} icon={PhoneCall} accent="slate" />
        <KpiCard
          label="Follow-up / Sched."
          value={counts.followUp + counts.scheduled}
          icon={CalendarClock}
          accent="amber"
        />
        <KpiCard label="Converted" value={counts.converted} icon={CheckCircle2} accent="emerald" />
        <KpiCard label="Lost" value={counts.lost} icon={XCircle} accent="slate" />
      </div>

      {/* Search & Filters */}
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
            placeholder="Search by Lead ID, customer name, phone or city..."
            className="w-full rounded-xl border border-slate-200 pl-9 pr-3 py-2 text-xs focus:border-[#9A7B4F] focus:outline-none"
          />
        </div>

        <select
          value={serviceFilter}
          onChange={(e) => {
            setServiceFilter(e.target.value);
            setPage(1);
          }}
          className="rounded-xl border border-slate-200 px-3 py-2 text-xs text-slate-700"
        >
          <option value="All">All Services</option>
          {services.map((s) => (
            <option key={s.id} value={s.name}>
              {s.name}
            </option>
          ))}
        </select>

        <select
          value={statusFilter}
          onChange={(e) => {
            setStatusFilter(e.target.value as 'All' | LeadStatus);
            setPage(1);
          }}
          className="rounded-xl border border-slate-200 px-3 py-2 text-xs text-slate-700"
        >
          <option value="All">All Statuses</option>
          <option value="New">New</option>
          <option value="Contacted">Contacted</option>
          <option value="Follow-up Required">Follow-up Required</option>
          <option value="Consultation Scheduled">Consultation Scheduled</option>
          <option value="Converted">Converted</option>
          <option value="Lost">Lost</option>
        </select>

        <select
          value={dateFilter}
          onChange={(e) => {
            setDateFilter(e.target.value as 'all' | '7d' | 'today');
            setPage(1);
          }}
          className="rounded-xl border border-slate-200 px-3 py-2 text-xs text-slate-700"
        >
          <option value="all">All Dates</option>
          <option value="today">Today</option>
          <option value="7d">Last 7 Days</option>
        </select>
      </div>

      {/* Table */}
      <div className="rounded-2xl border border-slate-200 bg-white shadow-panel overflow-hidden">
        {paginated.length === 0 ? (
          <div className="p-6">
            <EmptyState
              title="No matching leads found"
              description="Try clearing your search or status filter."
            />
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-50 text-slate-500 uppercase tracking-wider">
                <tr>
                  <th className="px-5 py-3.5 font-semibold">Lead ID</th>
                  <th className="px-5 py-3.5 font-semibold">Customer Name</th>
                  <th className="px-5 py-3.5 font-semibold">Contact</th>
                  <th className="px-5 py-3.5 font-semibold">Interested Service</th>
                  <th className="px-5 py-3.5 font-semibold">Budget</th>
                  <th className="px-5 py-3.5 font-semibold">Source</th>
                  <th className="px-5 py-3.5 font-semibold">
                    <button
                      type="button"
                      onClick={() => setSortAsc((s) => !s)}
                      className="inline-flex items-center gap-1 hover:text-slate-900"
                    >
                      Date
                      <ArrowUpDown className="w-3 h-3" />
                    </button>
                  </th>
                  <th className="px-5 py-3.5 font-semibold">Status</th>
                  <th className="px-5 py-3.5 font-semibold text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {paginated.map((lead) => (
                  <tr key={lead.leadId} className="hover:bg-slate-50/70">
                    <td className="px-5 py-3.5 font-mono font-semibold text-slate-900">
                      {lead.leadId}
                    </td>
                    <td className="px-5 py-3.5">
                      <div className="font-semibold text-slate-900">{lead.fullName}</div>
                      <div className="text-[11px] text-slate-400">
                        {lead.city} · {lead.propertyType}
                      </div>
                    </td>
                    <td className="px-5 py-3.5">
                      <div className="text-slate-800">{lead.phone}</div>
                      <div className="text-[11px] text-slate-400">{lead.email}</div>
                    </td>
                    <td className="px-5 py-3.5 font-medium text-slate-800">
                      {lead.interestedService}
                    </td>
                    <td className="px-5 py-3.5 font-semibold text-slate-900">{lead.budget}</td>
                    <td className="px-5 py-3.5 text-slate-600">{lead.leadSource}</td>
                    <td className="px-5 py-3.5 text-slate-600">
                      {formatDateTime(lead.dateReceived)}
                    </td>
                    <td className="px-5 py-3.5">
                      <StatusBadge status={lead.status} />
                    </td>
                    <td className="px-5 py-3.5 text-right">
                      <Link
                        to={`/admin/leads/${lead.leadId}`}
                        className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-3 py-1.5 font-semibold text-slate-700 hover:border-[#9A7B4F] hover:text-[#9A7B4F] transition"
                      >
                        <Eye className="w-3.5 h-3.5" />
                        Open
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
