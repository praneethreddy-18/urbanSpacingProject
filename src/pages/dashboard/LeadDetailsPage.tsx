import React, { useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  CalendarPlus,
  ExternalLink,
  FileSpreadsheet,
  Mail,
  MapPin,
  MessageCircle,
  Phone,
  Send,
  UserCheck,
  Activity,
} from 'lucide-react';
import { useApp } from '@/context/AppContext';
import { LeadStatus } from '@/types';
import { StatusBadge } from '@/components/dashboard/StatusBadge';
import { formatDateTime, formatTimeShort } from '@/utils/formatters';
import { buildWhatsAppClickToChatUrl } from '@/services/whatsappService';
import { exportSingleLeadBriefToExcel } from '@/utils/excelExport';

const allStatuses: LeadStatus[] = [
  'New',
  'Contacted',
  'Follow-up Required',
  'Consultation Scheduled',
  'Converted',
  'Lost',
];

export const LeadDetailsPage: React.FC = () => {
  const { leadId } = useParams<{ leadId: string }>();
  const {
    leads,
    activities,
    updateLeadStatus,
    addLeadNote,
    addFollowUp,
    showToast,
  } = useApp();

  const lead = leads.find((l) => l.leadId === leadId) || leads[0];
  const visitorTimeline = activities
    .filter((a) => a.visitorId === lead.visitorId)
    .sort((a, b) => new Date(a.timestamp).getTime() - new Date(b.timestamp).getTime());

  const [noteInput, setNoteInput] = useState('');
  const [showFollowUpBox, setShowFollowUpBox] = useState(false);
  const [fuDate, setFuDate] = useState('2026-12-15');
  const [fuTime, setFuTime] = useState('11:30 AM');
  const [fuAssignee, setFuAssignee] = useState('Rhea Kapoor');
  const [fuNotes, setFuNotes] = useState('');

  const handleAddNote = (e: React.FormEvent) => {
    e.preventDefault();
    if (!noteInput.trim()) return;
    addLeadNote(lead.leadId, noteInput.trim());
    setNoteInput('');
  };

  const handleScheduleFollowUp = (e: React.FormEvent) => {
    e.preventDefault();
    addFollowUp({
      leadId: lead.leadId,
      leadName: lead.fullName,
      phone: lead.phone,
      service: lead.interestedService,
      date: fuDate,
      time: fuTime,
      assignedTo: fuAssignee,
      notes: fuNotes.trim() || `Follow up regarding ${lead.interestedService}`,
      status: 'Pending',
    });
    setShowFollowUpBox(false);
    setFuNotes('');
  };

  const waUrl = buildWhatsAppClickToChatUrl(
    lead.phone,
    `Hello ${lead.fullName}, this is Rhea from FORMA INTERIORS regarding your ${lead.interestedService} inquiry (${lead.leadId}). Shall we connect at your preferred slot?`
  );

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <Link
            to="/admin/leads"
            className="inline-flex h-9 w-9 items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-600 hover:bg-slate-50"
          >
            <ArrowLeft className="w-4 h-4" />
          </Link>
          <div>
            <div className="flex flex-wrap items-center gap-2.5">
              <h1 className="font-sans text-2xl font-bold text-slate-900">{lead.fullName}</h1>
              <span className="font-mono text-xs rounded-md bg-slate-200/70 px-2 py-0.5 text-slate-700">
                {lead.leadId}
              </span>
              <StatusBadge status={lead.status} />
            </div>
            <p className="text-xs text-slate-500 mt-0.5">
              Received {formatDateTime(lead.dateReceived)} via {lead.leadSource}
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={() => {
              exportSingleLeadBriefToExcel(lead, visitorTimeline);
              showToast('Lead Excel downloaded', `Generated forma-lead-${lead.leadId}.xlsx`);
            }}
            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 hover:border-emerald-600 hover:text-emerald-700 transition"
          >
            <FileSpreadsheet className="w-4 h-4 text-emerald-600" />
            Export .xlsx
          </button>
          <a
            href={waUrl}
            target="_blank"
            rel="noreferrer"
            onClick={() =>
              showToast(
                'WhatsApp conversation opened',
                `Click-to-Chat launched for ${lead.fullName} (${lead.phone})`
              )
            }
            className="inline-flex items-center gap-1.5 rounded-xl bg-[#25D366] px-4 py-2 text-xs font-semibold text-white hover:bg-[#1EBE5D] transition"
          >
            <MessageCircle className="w-4 h-4" />
            Open WhatsApp Chat
            <ExternalLink className="w-3 h-3" />
          </a>

          <button
            type="button"
            onClick={() => setShowFollowUpBox((s) => !s)}
            className="inline-flex items-center gap-1.5 rounded-xl bg-[#1F1D1B] px-4 py-2 text-xs font-semibold text-white hover:bg-[#9A7B4F] transition"
          >
            <CalendarPlus className="w-4 h-4" />
            Schedule Follow-up
          </button>
        </div>
      </div>

      {showFollowUpBox && (
        <form
          onSubmit={handleScheduleFollowUp}
          className="rounded-2xl border border-[#D9CEBD] bg-[#FAF8F5] p-5 shadow-panel space-y-4"
        >
          <h3 className="font-sans text-sm font-bold text-slate-900">
            Schedule New Follow-up for {lead.fullName}
          </h3>
          <div className="grid grid-cols-1 sm:grid-cols-4 gap-3">
            <input
              type="date"
              value={fuDate}
              onChange={(e) => setFuDate(e.target.value)}
              className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs"
              required
            />
            <input
              type="text"
              value={fuTime}
              onChange={(e) => setFuTime(e.target.value)}
              placeholder="Time (e.g., 11:30 AM)"
              className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs"
              required
            />
            <select
              value={fuAssignee}
              onChange={(e) => setFuAssignee(e.target.value)}
              className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs"
            >
              <option>Rhea Kapoor</option>
              <option>Arjun Varma</option>
              <option>Karan Mehta</option>
            </select>
            <input
              type="text"
              value={fuNotes}
              onChange={(e) => setFuNotes(e.target.value)}
              placeholder="Action item / agenda..."
              className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs"
            />
          </div>
          <div className="flex justify-end gap-2">
            <button
              type="button"
              onClick={() => setShowFollowUpBox(false)}
              className="rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs text-slate-600"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="rounded-lg bg-[#9A7B4F] px-4 py-1.5 text-xs font-semibold text-white"
            >
              Save Follow-up
            </button>
          </div>
        </form>
      )}

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Left: Lead Details + Status + Notes */}
        <div className="lg:col-span-7 space-y-6">
          <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-panel space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-4">
              <h2 className="font-sans text-base font-semibold text-slate-900">
                Customer & Project Brief
              </h2>
              <div className="flex items-center gap-2">
                <span className="text-xs text-slate-500">Status:</span>
                <select
                  value={lead.status}
                  onChange={(e) => updateLeadStatus(lead.leadId, e.target.value as LeadStatus)}
                  className="rounded-lg border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-semibold text-slate-800"
                >
                  {allStatuses.map((st) => (
                    <option key={st} value={st}>
                      {st}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
              <div className="flex items-center gap-2.5 text-slate-700">
                <Phone className="w-4 h-4 text-[#9A7B4F]" />
                <span>{lead.phone}</span>
              </div>
              <div className="flex items-center gap-2.5 text-slate-700">
                <Mail className="w-4 h-4 text-[#9A7B4F]" />
                <span>{lead.email}</span>
              </div>
              <div className="flex items-center gap-2.5 text-slate-700">
                <MapPin className="w-4 h-4 text-[#9A7B4F]" />
                <span>
                  {lead.city} · {lead.propertyType}
                </span>
              </div>
              <div className="flex items-center gap-2.5 text-slate-700">
                <UserCheck className="w-4 h-4 text-[#9A7B4F]" />
                <span>
                  Visitor:{' '}
                  <Link
                    to={`/admin/visitors/${lead.visitorId}`}
                    className="font-mono font-semibold text-[#9A7B4F] hover:underline"
                  >
                    {lead.visitorId}
                  </Link>
                </span>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 rounded-xl bg-slate-50 p-4 text-xs">
              <div>
                <span className="text-slate-400">Interested Service</span>
                <p className="font-semibold text-slate-900 mt-0.5">{lead.interestedService}</p>
              </div>
              <div>
                <span className="text-slate-400">Estimated Budget</span>
                <p className="font-semibold text-slate-900 mt-0.5">{lead.budget}</p>
              </div>
              <div>
                <span className="text-slate-400">Preferred Consultation</span>
                <p className="font-semibold text-slate-900 mt-0.5">
                  {lead.preferredDate} ({lead.preferredTime})
                </p>
              </div>
            </div>

            <div>
              <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-400 mb-1.5">
                Project Description
              </h3>
              <p className="text-sm leading-relaxed text-slate-700 bg-slate-50/60 rounded-xl p-4 border border-slate-100">
                {lead.projectDescription}
              </p>
            </div>
          </div>

          {/* Internal Notes */}
          <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-panel space-y-4">
            <h2 className="font-sans text-base font-semibold text-slate-900">
              Internal Studio Notes
            </h2>
            <form onSubmit={handleAddNote} className="flex gap-2">
              <input
                type="text"
                value={noteInput}
                onChange={(e) => setNoteInput(e.target.value)}
                placeholder="Add call summary, budget insight, or floor plan remark..."
                className="flex-1 rounded-xl border border-slate-200 px-3.5 py-2.5 text-xs focus:border-[#9A7B4F] focus:outline-none"
              />
              <button
                type="submit"
                className="inline-flex items-center gap-1.5 rounded-xl bg-[#1F1D1B] px-4 py-2.5 text-xs font-semibold text-white hover:bg-[#9A7B4F] transition"
              >
                <Send className="w-3.5 h-3.5" />
                Add Note
              </button>
            </form>

            <div className="space-y-2.5">
              {lead.notes.length === 0 ? (
                <p className="text-xs text-slate-400 italic">No internal notes recorded yet.</p>
              ) : (
                lead.notes.map((n) => (
                  <div
                    key={n.id}
                    className="rounded-xl border border-slate-100 bg-slate-50/70 p-3.5 text-xs"
                  >
                    <div className="flex items-center justify-between text-[11px] text-slate-400 mb-1">
                      <span className="font-semibold text-slate-700">{n.author}</span>
                      <span>{formatDateTime(n.createdAt)}</span>
                    </div>
                    <p className="text-slate-700">{n.content}</p>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>

        {/* Right: Associated Visitor Activity History */}
        <div className="lg:col-span-5 rounded-2xl border border-slate-200 bg-white p-6 shadow-panel">
          <div className="flex items-center justify-between border-b border-slate-100 pb-4 mb-5">
            <div>
              <h2 className="font-sans text-base font-semibold text-slate-900 flex items-center gap-2">
                <Activity className="w-4 h-4 text-[#9A7B4F]" />
                Associated Visitor Journey
              </h2>
              <p className="text-xs text-slate-500">
                What {lead.fullName} explored before submitting
              </p>
            </div>
            <Link
              to={`/admin/visitors/${lead.visitorId}`}
              className="text-xs font-semibold text-[#9A7B4F] hover:underline"
            >
              Full Profile →
            </Link>
          </div>

          <div className="space-y-4">
            {visitorTimeline.length === 0 ? (
              <p className="text-xs text-slate-400">No tracked pre-submission events found.</p>
            ) : (
              visitorTimeline.map((act) => (
                <div
                  key={act.id}
                  className="rounded-xl border border-slate-100 bg-slate-50/70 p-3.5 text-xs"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-semibold text-slate-900">{act.title}</span>
                    <span className="font-mono text-[10px] text-slate-400 shrink-0">
                      {formatTimeShort(act.timestamp)}
                    </span>
                  </div>
                  <p className="text-slate-500 mt-0.5">{act.details}</p>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
