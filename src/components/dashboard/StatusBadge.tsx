import React from 'react';

const badgeMap: Record<string, string> = {
  New: 'bg-sky-50 text-sky-700 border-sky-200',
  Contacted: 'bg-indigo-50 text-indigo-700 border-indigo-200',
  'Follow-up Required': 'bg-amber-50 text-amber-700 border-amber-200',
  'Consultation Scheduled': 'bg-purple-50 text-purple-700 border-purple-200',
  Converted: 'bg-emerald-50 text-emerald-700 border-emerald-200',
  Lost: 'bg-rose-50 text-rose-700 border-rose-200',
  Active: 'bg-emerald-50 text-emerald-700 border-emerald-200',
  Completed: 'bg-slate-100 text-slate-700 border-slate-200',
  Returning: 'bg-[#F4EFE6] text-[#9A7B4F] border-[#D9CEBD]',
  Pending: 'bg-amber-50 text-amber-700 border-amber-200',
  Rescheduled: 'bg-sky-50 text-sky-700 border-sky-200',
};

export const StatusBadge: React.FC<{ status: string }> = ({ status }) => {
  const cls = badgeMap[status] || 'bg-slate-100 text-slate-700 border-slate-200';
  return (
    <span
      className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-[11px] font-semibold ${cls}`}
    >
      {status}
    </span>
  );
};
