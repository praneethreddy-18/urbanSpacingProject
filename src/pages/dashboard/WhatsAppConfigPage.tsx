import React, { useState } from 'react';
import { MessageCircle, ExternalLink, Save, Phone, CheckCircle2, Clock } from 'lucide-react';
import { useApp } from '@/context/AppContext';
import {
  buildContextualWhatsAppMessage,
  buildWhatsAppClickToChatUrl,
} from '@/services/whatsappService';
import { formatDateTime } from '@/utils/formatters';

export const WhatsAppConfigPage: React.FC = () => {
  const { whatsappConfig, updateWhatsAppConfig, whatsappLogs, services, projects } = useApp();

  const [businessNumber, setBusinessNumber] = useState(whatsappConfig.businessNumber);
  const [displayPhone, setDisplayPhone] = useState(whatsappConfig.displayPhone);
  const [floatingEnabled, setFloatingEnabled] = useState(whatsappConfig.floatingEnabled);
  const [defaultGreeting, setDefaultGreeting] = useState(whatsappConfig.defaultGreeting);
  const [consultationMessage, setConsultationMessage] = useState(
    whatsappConfig.consultationMessage
  );
  const [projectTemplatePattern, setProjectTemplatePattern] = useState(
    whatsappConfig.projectTemplatePattern
  );
  const [serviceTemplates, setServiceTemplates] = useState<Record<string, string>>(
    whatsappConfig.serviceTemplates
  );

  // Live preview state
  const [previewContextType, setPreviewContextType] = useState<
    'general' | 'service' | 'project' | 'consultation'
  >('service');
  const [previewService, setPreviewService] = useState(services[1]?.name || 'Modular Kitchen');
  const [previewProject, setPreviewProject] = useState(
    projects[0]?.name || 'Modern Luxury Apartment – Hyderabad'
  );

  const previewConfig = {
    ...whatsappConfig,
    businessNumber,
    displayPhone,
    floatingEnabled,
    defaultGreeting,
    consultationMessage,
    projectTemplatePattern,
    serviceTemplates,
  };

  const previewMessage = buildContextualWhatsAppMessage(previewConfig, {
    contextType: previewContextType,
    contextName:
      previewContextType === 'service'
        ? previewService
        : previewContextType === 'project'
          ? previewProject
          : undefined,
  });

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    updateWhatsAppConfig({
      businessNumber,
      displayPhone,
      floatingEnabled,
      defaultGreeting,
      consultationMessage,
      projectTemplatePattern,
      serviceTemplates,
    });
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-sans text-2xl font-bold text-slate-900">
          WhatsApp Configuration & Activity
        </h1>
        <p className="text-sm text-slate-500">
          Configure studio WhatsApp routing, contextual templates & inspect click-to-chat logs.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Left: Configuration Form */}
        <form
          onSubmit={handleSave}
          className="lg:col-span-7 rounded-2xl border border-slate-200 bg-white p-6 shadow-panel space-y-5 text-xs"
        >
          <div className="flex items-center justify-between border-b border-slate-100 pb-4">
            <h2 className="font-sans text-base font-semibold text-slate-900">
              Channel & Template Settings
            </h2>
            <label className="inline-flex items-center gap-2 font-semibold text-slate-700 cursor-pointer">
              <input
                type="checkbox"
                checked={floatingEnabled}
                onChange={(e) => setFloatingEnabled(e.target.checked)}
                className="rounded text-[#25D366]"
              />
              Enable Floating WhatsApp Button
            </label>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="font-semibold text-slate-700 block mb-1">
                WhatsApp Number (Digits w/ Country Code)
              </label>
              <input
                type="text"
                value={businessNumber}
                onChange={(e) => setBusinessNumber(e.target.value)}
                className="w-full rounded-xl border border-slate-200 px-3 py-2 font-mono"
              />
            </div>
            <div>
              <label className="font-semibold text-slate-700 block mb-1">
                Display Phone Number
              </label>
              <input
                type="text"
                value={displayPhone}
                onChange={(e) => setDisplayPhone(e.target.value)}
                className="w-full rounded-xl border border-slate-200 px-3 py-2 font-mono"
              />
            </div>
          </div>

          <div>
            <label className="font-semibold text-slate-700 block mb-1">
              Default Homepage Greeting Message
            </label>
            <textarea
              rows={2}
              value={defaultGreeting}
              onChange={(e) => setDefaultGreeting(e.target.value)}
              className="w-full rounded-xl border border-slate-200 px-3 py-2"
            />
          </div>

          <div>
            <label className="font-semibold text-slate-700 block mb-1">
              Project Page Template Pattern (supports {'{{projectName}}'})
            </label>
            <textarea
              rows={2}
              value={projectTemplatePattern}
              onChange={(e) => setProjectTemplatePattern(e.target.value)}
              className="w-full rounded-xl border border-slate-200 px-3 py-2"
            />
          </div>

          <div>
            <label className="font-semibold text-slate-700 block mb-2">
              Service-Specific Templates
            </label>
            <div className="space-y-3 max-h-60 overflow-y-auto pr-1">
              {services.map((srv) => (
                <div key={srv.id} className="rounded-xl border border-slate-100 bg-slate-50/70 p-3">
                  <div className="font-semibold text-slate-800 mb-1">{srv.name}</div>
                  <input
                    type="text"
                    value={serviceTemplates[srv.name] || ''}
                    onChange={(e) =>
                      setServiceTemplates((prev) => ({ ...prev, [srv.name]: e.target.value }))
                    }
                    placeholder={`Message for ${srv.name}...`}
                    className="w-full rounded-lg border border-slate-200 bg-white px-3 py-1.5"
                  />
                </div>
              ))}
            </div>
          </div>

          <button
            type="submit"
            className="inline-flex items-center gap-2 rounded-xl bg-[#1F1D1B] px-5 py-2.5 font-semibold text-white hover:bg-[#9A7B4F] transition"
          >
            <Save className="w-4 h-4" />
            Save WhatsApp Configuration
          </button>
        </form>

        {/* Right: Live Customer Preview Panel */}
        <div className="lg:col-span-5 space-y-4">
          <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-panel space-y-4">
            <h2 className="font-sans text-base font-semibold text-slate-900">
              Live Customer Modal Preview
            </h2>

            <div className="grid grid-cols-2 gap-2 text-xs">
              <select
                value={previewContextType}
                onChange={(e) =>
                  setPreviewContextType(
                    e.target.value as 'general' | 'service' | 'project' | 'consultation'
                  )
                }
                className="rounded-xl border border-slate-200 px-3 py-2"
              >
                <option value="general">Homepage (General)</option>
                <option value="service">Service Page</option>
                <option value="project">Project Details</option>
                <option value="consultation">Consultation Page</option>
              </select>

              {previewContextType === 'service' && (
                <select
                  value={previewService}
                  onChange={(e) => setPreviewService(e.target.value)}
                  className="rounded-xl border border-slate-200 px-3 py-2"
                >
                  {services.map((s) => (
                    <option key={s.id} value={s.name}>
                      {s.name}
                    </option>
                  ))}
                </select>
              )}

              {previewContextType === 'project' && (
                <select
                  value={previewProject}
                  onChange={(e) => setPreviewProject(e.target.value)}
                  className="rounded-xl border border-slate-200 px-3 py-2"
                >
                  {projects.map((p) => (
                    <option key={p.id} value={p.name}>
                      {p.name}
                    </option>
                  ))}
                </select>
              )}
            </div>

            {/* Simulated WhatsApp Card */}
            <div className="overflow-hidden rounded-2xl border border-[#D9CEBD] bg-[#FAF8F5] shadow-sm">
              <div className="flex items-center gap-2.5 bg-[#1F1D1B] px-4 py-3 text-white">
                <div className="flex h-8 w-8 items-center justify-center rounded-full bg-[#25D366]">
                  <MessageCircle className="w-4 h-4" />
                </div>
                <div className="text-xs">
                  <div className="font-semibold">WhatsApp Studio Concierge</div>
                  <div className="text-[10px] text-[#D9CEBD] flex items-center gap-1">
                    <Phone className="w-2.5 h-2.5" />
                    {displayPhone}
                  </div>
                </div>
              </div>
              <div className="p-4 space-y-3">
                <div className="rounded-xl border border-[#D9CEBD] bg-white p-3 text-xs text-slate-800 leading-relaxed">
                  {previewMessage}
                </div>
                <a
                  href={buildWhatsAppClickToChatUrl(businessNumber, previewMessage)}
                  target="_blank"
                  rel="noreferrer"
                  className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#25D366] px-4 py-2.5 text-xs font-semibold text-white hover:bg-[#1EBE5D] transition"
                >
                  Test Click-to-Chat URL
                  <ExternalLink className="w-3.5 h-3.5" />
                </a>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* WhatsApp Click Activity Log */}
      <div className="rounded-2xl border border-slate-200 bg-white shadow-panel overflow-hidden">
        <div className="border-b border-slate-200 px-6 py-4">
          <h2 className="font-sans text-base font-semibold text-slate-900">
            WhatsApp Click & Redirect Tracking
          </h2>
          <p className="text-xs text-slate-500">
            Distinguishes modal opens from confirmed Click-to-Chat redirects (ready for WhatsApp Business API webhook verification).
          </p>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-50 text-slate-500 uppercase tracking-wider">
              <tr>
                <th className="px-5 py-3 font-semibold">Visitor / Session</th>
                <th className="px-5 py-3 font-semibold">Source Page</th>
                <th className="px-5 py-3 font-semibold">Prepared Message</th>
                <th className="px-5 py-3 font-semibold">Timestamp</th>
                <th className="px-5 py-3 font-semibold">Intent Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {whatsappLogs.map((log) => (
                <tr key={log.id} className="hover:bg-slate-50/70">
                  <td className="px-5 py-3 font-mono">
                    <div className="font-semibold text-slate-900">{log.visitorId}</div>
                    <div className="text-[11px] text-slate-400">{log.sessionId}</div>
                  </td>
                  <td className="px-5 py-3">
                    <div className="font-medium text-slate-800">{log.pageTitle}</div>
                    <div className="text-[11px] text-slate-400">{log.pagePath}</div>
                  </td>
                  <td className="px-5 py-3 max-w-md text-slate-600">{log.message}</td>
                  <td className="px-5 py-3 text-slate-500">{formatDateTime(log.clickedAt)}</td>
                  <td className="px-5 py-3">
                    {log.proceededToWhatsApp ? (
                      <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2.5 py-0.5 text-[11px] font-semibold text-emerald-700">
                        <CheckCircle2 className="w-3 h-3" />
                        Proceeded to wa.me
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1 rounded-full bg-amber-50 px-2.5 py-0.5 text-[11px] font-semibold text-amber-700">
                        <Clock className="w-3 h-3" />
                        Modal Opened Only
                      </span>
                    )}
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
