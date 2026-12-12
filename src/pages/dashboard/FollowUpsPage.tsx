import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { Plus, CheckCircle2, Trash2, CalendarClock } from 'lucide-react';
import { useApp } from '@/context/AppContext';
import { StatusBadge } from '@/components/dashboard/StatusBadge';

export const FollowUpsPage: React.FC = () => {
  const { followUps, leads, addFollowUp, updateFollowUp, deleteFollowUp } = useApp();
  const [statusFilter, setStatusFilter] = useState<'All' | 'Pending' | 'Completed' | 'Rescheduled'>('All');
  const [showAdd, setShowAdd] = useState(false);

  const [selectedLeadId, setSelectedLeadId] = useState(leads[0]?.leadId || '');
  const [date, setDate] = useState('2026-12-14');
  const [time, setTime] = useState('11:00 AM');
  const [assignedTo, setAssignedTo] = useState('Rhea Kapoor');
  const [notes, setNotes] = useState('');

  const filtered = followUps.filter(
    (f) => statusFilter === 'All' || f.status === statusFilter
  );

  const handleCreate = (e: React.FormEvent) => {
    e.preventDefault();
    const lead = leads.find((l) => l.leadId === selectedLeadId) || leads[0];
    if (!lead) return;
    addFollowUp({
      leadId: lead.leadId,
      leadName: lead.fullName,
      phone: lead.phone,
      service: lead.interestedService,
      date,
      time,
      assignedTo,
      notes: notes.trim() || `Follow-up call for ${lead.interestedService}`,
      status: 'Pending',
    });
    setNotes('');
    setShowAdd(false);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="font-sans text-2xl font-bold text-slate-900">
            Follow-up Management
          </h1>
          <p className="text-sm text-slate-500">
            Coordinate architect callbacks, studio visits, and proposal follow-ups.
          </p>
        </div>

        <button
          type="button"
          onClick={() => setShowAdd((s) => !s)}
          className="inline-flex items-center gap-2 rounded-xl bg-[#1F1D1B] px-4 py-2.5 text-xs font-semibold text-white hover:bg-[#9A7B4F] transition self-start"
        >
          <Plus className="w-4 h-4" />
          Schedule Follow-up
        </button>
      </div>

      {showAdd && (
        <form
          onSubmit={handleCreate}
          className="rounded-2xl border border-[#D9CEBD] bg-white p-5 shadow-panel space-y-4"
        >
          <h2 className="font-sans text-sm font-bold text-slate-900">New Follow-up Task</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
            <select
              value={selectedLeadId}
              onChange={(e) => setSelectedLeadId(e.target.value)}
              className="rounded-xl border border-slate-200 px-3 py-2 text-xs"
            >
              {leads.map((l) => (
                <option key={l.leadId} value={l.leadId}>
                  {l.fullName} ({l.leadId})
                </option>
              ))}
            </select>
            <input
              type="date"
              value={date}
              onChange={(e) => setDate(e.target.value)}
              className="rounded-xl border border-slate-200 px-3 py-2 text-xs"
              required
            />
            <input
              type="text"
              value={time}
              onChange={(e) => setTime(e.target.value)}
              placeholder="Time"
              className="rounded-xl border border-slate-200 px-3 py-2 text-xs"
              required
            />
            <select
              value={assignedTo}
              onChange={(e) => setAssignedTo(e.target.value)}
              className="rounded-xl border border-slate-200 px-3 py-2 text-xs"
            >
              <option>Rhea Kapoor</option>
              <option>Arjun Varma</option>
              <option>Karan Mehta</option>
            </select>
          </div>
          <input
            type="text"
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            placeholder="Follow-up notes or deliverable (e.g., Share modular kitchen 3D estimate)..."
            className="w-full rounded-xl border border-slate-200 px-3 py-2 text-xs"
          />
          <div className="flex justify-end gap-2">
            <button
              type="button"
              onClick={() => setShowAdd(false)}
              className="rounded-lg border border-slate-200 px-3 py-1.5 text-xs text-slate-600"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="rounded-lg bg-[#9A7B4F] px-4 py-1.5 text-xs font-semibold text-white"
            >
              Create Follow-up
            </button>
          </div>
        </form>
      )}

      <div className="flex items-center gap-2">
        {(['All', 'Pending', 'Completed', 'Rescheduled'] as const).map((st) => (
          <button
            key={st}
            type="button"
            onClick={() => setStatusFilter(st)}
            className={`rounded-xl px-3.5 py-2 text-xs font-medium ${
              statusFilter === st
                ? 'bg-[#1F1D1B] text-white'
                : 'bg-white border border-slate-200 text-slate-600 hover:bg-slate-50'
            }`}
          >
            {st}
          </button>
        ))}
      </div>

      <div className="rounded-2xl border border-slate-200 bg-white shadow-panel overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-50 text-slate-500 uppercase tracking-wider">
              <tr>
                <th className="px-5 py-3.5 font-semibold">Lead Name</th>
                <th className="px-5 py-3.5 font-semibold">Schedule</th>
                <th className="px-5 py-3.5 font-semibold">Assigned To</th>
                <th className="px-5 py-3.5 font-semibold">Notes</th>
                <th className="px-5 py-3.5 font-semibold">Status</th>
                <th className="px-5 py-3.5 font-semibold text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filtered.map((item) => (
                <tr key={item.id} className="hover:bg-slate-50/70">
                  <td className="px-5 py-3.5">
                    <Link
                      to={`/admin/leads/${item.leadId}`}
                      className="font-semibold text-slate-900 hover:text-[#9A7B4F]"
                    >
                      {item.leadName}
                    </Link>
                    <div className="text-[11px] text-slate-400">
                      {item.leadId} · {item.phone}
                    </div>
                  </td>
                  <td className="px-5 py-3.5">
                    <div className="inline-flex items-center gap-1.5 font-medium text-slate-800">
                      <CalendarClock className="w-3.5 h-3.5 text-[#9A7B4F]" />
                      {item.date} · {item.time}
                    </div>
                  </td>
                  <td className="px-5 py-3.5 text-slate-700">{item.assignedTo}</td>
                  <td className="px-5 py-3.5 text-slate-600 max-w-xs">{item.notes}</td>
                  <td className="px-5 py-3.5">
                    <StatusBadge status={item.status} />
                  </td>
                  <td className="px-5 py-3.5 text-right space-x-2">
                    {item.status !== 'Completed' && (
                      <button
                        type="button"
                        onClick={() => updateFollowUp(item.id, { status: 'Completed' })}
                        className="inline-flex items-center gap-1 rounded-lg bg-emerald-50 border border-emerald-200 px-2.5 py-1 text-[11px] font-semibold text-emerald-700 hover:bg-emerald-100"
                      >
                        <CheckCircle2 className="w-3 h-3" />
                        Complete
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={() => deleteFollowUp(item.id)}
                      className="inline-flex items-center rounded-lg border border-slate-200 p-1.5 text-slate-400 hover:text-rose-600"
                      aria-label="Delete follow-up"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
