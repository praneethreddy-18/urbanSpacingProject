import React, { createContext, useCallback, useContext, useMemo, useState } from 'react';
import {
  ActivityEventType,
  FollowUpItem,
  InteriorProject,
  InteriorService,
  LeadRecord,
  LeadStatus,
  Testimonial,
  VisitorActivity,
  VisitorRecord,
  WebsiteSettings,
  WhatsAppConfig,
  WhatsAppInteractionLog,
  WhatsAppModalContext,
} from '@/types';
import { initialServices } from '@/mock-data/mockServices';
import { initialProjects } from '@/mock-data/mockProjects';
import { initialTestimonials } from '@/mock-data/mockTestimonials';
import { initialVisitors } from '@/mock-data/mockVisitors';
import { initialActivities } from '@/mock-data/mockActivities';
import { initialFollowUps, initialLeads } from '@/mock-data/mockLeads';
import {
  initialWebsiteSettings,
  initialWhatsAppConfig,
  initialWhatsAppLogs,
} from '@/mock-data/mockSettings';
import { buildContextualWhatsAppMessage } from '@/services/whatsappService';

export interface ProgressiveEnquiryDraft {
  fullName: string;
  email: string;
  phone: string;
  location: string;
  projectType: string;
  budgetRange: string;
  expectedTimeline: string;
  message: string;
  privacyConsent: boolean;
  websiteUrl: string;
}

const emptyProgressiveDraft: ProgressiveEnquiryDraft = {
  fullName: '',
  email: '',
  phone: '',
  location: '',
  projectType: '',
  budgetRange: '',
  expectedTimeline: '',
  message: '',
  privacyConsent: false,
  websiteUrl: '',
};

export interface ToastMessage {
  id: string;
  title: string;
  description?: string;
  variant?: 'success' | 'info' | 'warning' | 'error';
}

export interface ConsultationSubmissionInput {
  fullName: string;
  phone: string;
  email: string;
  city: string;
  propertyType: string;
  interestedService: string;
  budget: string;
  preferredDate: string;
  preferredTime: string;
  projectDescription: string;
  leadSource?: string;
}

interface AppContextValue {
  // Live visitor identity for the current demo browser session
  currentVisitorId: string;
  currentSessionId: string;

  // Admin auth (mock)
  isAdminAuthenticated: boolean;
  loginAdmin: (email: string) => void;
  logoutAdmin: () => void;

  // Entities
  services: InteriorService[];
  addService: (service: Omit<InteriorService, 'id' | 'views' | 'inquiries'>) => void;
  updateService: (id: string, patch: Partial<InteriorService>) => void;
  deleteService: (id: string) => void;
  toggleServiceStatus: (id: string) => void;
  recordServiceView: (serviceId: string) => void;

  projects: InteriorProject[];
  addProject: (project: Omit<InteriorProject, 'id' | 'views' | 'inquiries'>) => void;
  updateProject: (id: string, patch: Partial<InteriorProject>) => void;
  deleteProject: (id: string) => void;
  toggleFeaturedProject: (id: string) => void;
  recordProjectView: (projectId: string) => void;

  testimonials: Testimonial[];
  addTestimonial: (t: Omit<Testimonial, 'id'>) => void;
  updateTestimonial: (id: string, patch: Partial<Testimonial>) => void;
  deleteTestimonial: (id: string) => void;

  visitors: VisitorRecord[];
  activities: VisitorActivity[];
  trackEvent: (params: {
    eventType: ActivityEventType;
    pageName: string;
    pagePath: string;
    title: string;
    details: string;
    metadata?: Record<string, string | number | boolean>;
  }) => void;

  leads: LeadRecord[];
  submitConsultationLead: (input: ConsultationSubmissionInput) => LeadRecord;
  updateLeadStatus: (leadId: string, status: LeadStatus) => void;
  addLeadNote: (leadId: string, content: string, author?: string) => void;

  followUps: FollowUpItem[];
  addFollowUp: (item: Omit<FollowUpItem, 'id'>) => void;
  updateFollowUp: (id: string, patch: Partial<FollowUpItem>) => void;
  deleteFollowUp: (id: string) => void;

  whatsappConfig: WhatsAppConfig;
  updateWhatsAppConfig: (patch: Partial<WhatsAppConfig>) => void;
  whatsappLogs: WhatsAppInteractionLog[];
  whatsappModal: WhatsAppModalContext;
  openWhatsAppModal: (params: {
    pageTitle: string;
    pagePath: string;
    contextType: 'general' | 'service' | 'project' | 'consultation';
    contextName?: string;
    customMessage?: string;
  }) => void;
  closeWhatsAppModal: () => void;
  logWhatsAppProceed: (finalMessage: string) => void;

  websiteSettings: WebsiteSettings;
  updateWebsiteSettings: (patch: Partial<WebsiteSettings>) => void;

  // Progressive scroll-captured enquiry draft
  progressiveDraft: ProgressiveEnquiryDraft;
  updateProgressiveDraft: (patch: Partial<ProgressiveEnquiryDraft>) => void;
  resetProgressiveDraft: () => void;
  progressiveConfirmedLead: { leadId: string; submissionDate?: string } | null;
  setProgressiveConfirmedLead: (
    info: { leadId: string; submissionDate?: string } | null
  ) => void;

  // 6-step consultation journey modal
  journeyModalOpen: boolean;
  openJourneyModal: () => void;
  closeJourneyModal: () => void;

  // Toast feedback
  toast: ToastMessage | null;
  showToast: (title: string, description?: string, variant?: ToastMessage['variant']) => void;
  dismissToast: () => void;
}

const AppContext = createContext<AppContextValue | undefined>(undefined);

function detectDeviceInfo() {
  const ua = typeof navigator !== 'undefined' ? navigator.userAgent : '';
  const device: 'Desktop' | 'Mobile' | 'Tablet' = /Mobi|Android/i.test(ua)
    ? 'Mobile'
    : /Tablet|iPad/i.test(ua)
      ? 'Tablet'
      : 'Desktop';
  const browser = /Edg/i.test(ua)
    ? 'Edge'
    : /Chrome/i.test(ua)
      ? 'Chrome'
      : /Safari/i.test(ua)
        ? 'Safari'
        : 'Browser';
  const os = /Windows/i.test(ua)
    ? 'Windows 11'
    : /Mac/i.test(ua)
      ? 'macOS'
      : /Android/i.test(ua)
        ? 'Android'
        : /iPhone|iPad/i.test(ua)
          ? 'iOS'
          : 'Desktop OS';
  return { device, browser, os };
}

export const AppProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [currentVisitorId] = useState<string>(() => {
    const existing = sessionStorage.getItem('forma_visitor_id');
    if (existing) return existing;
    const created = 'VIS-8842';
    sessionStorage.setItem('forma_visitor_id', created);
    return created;
  });

  const [currentSessionId] = useState<string>(() => {
    const existing = sessionStorage.getItem('forma_session_id');
    if (existing) return existing;
    const created = 'SES-4410';
    sessionStorage.setItem('forma_session_id', created);
    return created;
  });

  const [isAdminAuthenticated, setIsAdminAuthenticated] = useState<boolean>(() => {
    return sessionStorage.getItem('forma_admin_auth') === 'true';
  });

  const [services, setServices] = useState<InteriorService[]>(initialServices);
  const [projects, setProjects] = useState<InteriorProject[]>(initialProjects);
  const [testimonials, setTestimonials] = useState<Testimonial[]>(initialTestimonials);
  const [visitors, setVisitors] = useState<VisitorRecord[]>(() => {
    const { device, browser, os } = detectDeviceInfo();
    const now = new Date().toISOString();
    const liveVisitor: VisitorRecord = {
      visitorId: 'VIS-8842',
      visitorType: 'New',
      firstVisit: now,
      lastActive: now,
      totalSessions: 1,
      pagesViewed: 1,
      avgSessionDurationSec: 45,
      device,
      browser,
      os,
      trafficSource: 'Direct',
      utmCampaign: 'client-live-demo',
      city: 'Hyderabad',
      lastVisitedPage: '/',
      status: 'Active',
      sessions: [
        {
          sessionId: 'SES-4410',
          startedAt: now,
          endedAt: now,
          durationSec: 45,
          pagesCount: 1,
          entryPage: '/',
          exitPage: '/',
          trafficSource: 'Direct',
          utmCampaign: 'client-live-demo',
        },
      ],
    };
    return [liveVisitor, ...initialVisitors];
  });

  const [activities, setActivities] = useState<VisitorActivity[]>(() => {
    const now = new Date().toISOString();
    const entryActivity: VisitorActivity = {
      id: `act-live-${Date.now()}`,
      visitorId: 'VIS-8842',
      sessionId: 'SES-4410',
      timestamp: now,
      eventType: 'website_entry',
      pageName: 'Homepage',
      pagePath: '/',
      title: 'Live Demo Session Started',
      details: 'Entered URBAN SPACING INTERIORS website · Active visitor tracking initialized',
    };
    return [entryActivity, ...initialActivities];
  });

  const [leads, setLeads] = useState<LeadRecord[]>(initialLeads);
  const [followUps, setFollowUps] = useState<FollowUpItem[]>(initialFollowUps);
  const [whatsappConfig, setWhatsappConfig] = useState<WhatsAppConfig>(initialWhatsAppConfig);
  const [whatsappLogs, setWhatsappLogs] = useState<WhatsAppInteractionLog[]>(initialWhatsAppLogs);
  const [websiteSettings, setWebsiteSettings] = useState<WebsiteSettings>(initialWebsiteSettings);

  const [progressiveDraft, setProgressiveDraft] = useState<ProgressiveEnquiryDraft>(() => {
    try {
      const saved = sessionStorage.getItem('forma_progressive_draft');
      if (saved) return { ...emptyProgressiveDraft, ...JSON.parse(saved) };
    } catch {
      // ignore storage errors
    }
    return emptyProgressiveDraft;
  });

  const [progressiveConfirmedLead, setProgressiveConfirmedLead] = useState<{
    leadId: string;
    submissionDate?: string;
  } | null>(null);

  const updateProgressiveDraft = useCallback((patch: Partial<ProgressiveEnquiryDraft>) => {
    setProgressiveDraft((prev) => {
      const next = { ...prev, ...patch };
      try {
        sessionStorage.setItem('forma_progressive_draft', JSON.stringify(next));
      } catch {
        // ignore storage errors
      }
      return next;
    });
  }, []);

  const resetProgressiveDraft = useCallback(() => {
    setProgressiveDraft(emptyProgressiveDraft);
    try {
      sessionStorage.removeItem('forma_progressive_draft');
    } catch {
      // ignore
    }
  }, []);

  const [whatsappModal, setWhatsappModal] = useState<WhatsAppModalContext>({
    isOpen: false,
    pageTitle: 'Homepage',
    pagePath: '/',
    contextType: 'general',
    initialMessage: initialWhatsAppConfig.defaultGreeting,
  });

  const [journeyModalOpen, setJourneyModalOpen] = useState(false);
  const openJourneyModal = useCallback(() => setJourneyModalOpen(true), []);
  const closeJourneyModal = useCallback(() => setJourneyModalOpen(false), []);

  const [toast, setToast] = useState<ToastMessage | null>(null);

  const showToast = useCallback(
    (title: string, description?: string, variant: ToastMessage['variant'] = 'success') => {
      const id = `toast-${Date.now()}`;
      setToast({ id, title, description, variant });
      setTimeout(() => {
        setToast((prev) => (prev?.id === id ? null : prev));
      }, 4200);
    },
    []
  );

  const dismissToast = useCallback(() => setToast(null), []);

  const loginAdmin = useCallback((email: string) => {
    sessionStorage.setItem('forma_admin_auth', 'true');
    sessionStorage.setItem('forma_admin_email', email);
    setIsAdminAuthenticated(true);
  }, []);

  const logoutAdmin = useCallback(() => {
    sessionStorage.removeItem('forma_admin_auth');
    setIsAdminAuthenticated(false);
  }, []);

  const trackEvent = useCallback(
    (params: {
      eventType: ActivityEventType;
      pageName: string;
      pagePath: string;
      title: string;
      details: string;
      metadata?: Record<string, string | number | boolean>;
    }) => {
      const now = new Date().toISOString();
      const newActivity: VisitorActivity = {
        id: `act-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
        visitorId: currentVisitorId,
        sessionId: currentSessionId,
        timestamp: now,
        eventType: params.eventType,
        pageName: params.pageName,
        pagePath: params.pagePath,
        title: params.title,
        details: params.details,
        metadata: params.metadata,
      };

      setActivities((prev) => [newActivity, ...prev]);

      setVisitors((prev) =>
        prev.map((v) => {
          if (v.visitorId !== currentVisitorId) return v;
          const isPageView =
            params.eventType === 'page_view' ||
            params.eventType === 'service_viewed' ||
            params.eventType === 'project_viewed' ||
            params.eventType === 'consultation_opened';
          const updatedSessions = v.sessions.map((s) =>
            s.sessionId === currentSessionId
              ? {
                ...s,
                endedAt: now,
                exitPage: params.pagePath,
                pagesCount: isPageView ? s.pagesCount + 1 : s.pagesCount,
                durationSec: Math.max(
                  s.durationSec + 18,
                  Math.round((Date.now() - new Date(s.startedAt).getTime()) / 1000)
                ),
              }
              : s
          );
          return {
            ...v,
            lastActive: now,
            lastVisitedPage: params.pagePath,
            pagesViewed: isPageView ? v.pagesViewed + 1 : v.pagesViewed,
            avgSessionDurationSec: updatedSessions[0]?.durationSec ?? v.avgSessionDurationSec,
            status: params.eventType === 'form_submitted' ? 'Converted' : v.status,
            associatedLeadId:
              params.metadata?.leadId && typeof params.metadata.leadId === 'string'
                ? params.metadata.leadId
                : v.associatedLeadId,
            sessions: updatedSessions,
          };
        })
      );
    },
    [currentSessionId, currentVisitorId]
  );

  // Services CRUD
  const addService = useCallback(
    (service: Omit<InteriorService, 'id' | 'views' | 'inquiries'>) => {
      const created: InteriorService = {
        ...service,
        id: `srv-${Date.now()}`,
        views: 0,
        inquiries: 0,
      };
      setServices((prev) => [created, ...prev]);
      showToast('Service created', `${service.name} is now live in the catalog.`);
    },
    [showToast]
  );

  const updateService = useCallback(
    (id: string, patch: Partial<InteriorService>) => {
      setServices((prev) => prev.map((s) => (s.id === id ? { ...s, ...patch } : s)));
      showToast('Service updated', 'Changes saved and synced to the public website.');
    },
    [showToast]
  );

  const deleteService = useCallback(
    (id: string) => {
      setServices((prev) => prev.filter((s) => s.id !== id));
      showToast('Service removed', 'The service has been deleted from the catalog.', 'info');
    },
    [showToast]
  );

  const toggleServiceStatus = useCallback((id: string) => {
    setServices((prev) =>
      prev.map((s) => (s.id === id ? { ...s, isActive: !s.isActive } : s))
    );
  }, []);

  const recordServiceView = useCallback((serviceId: string) => {
    setServices((prev) =>
      prev.map((s) => (s.id === serviceId ? { ...s, views: s.views + 1 } : s))
    );
  }, []);

  // Projects CRUD
  const addProject = useCallback(
    (project: Omit<InteriorProject, 'id' | 'views' | 'inquiries'>) => {
      const created: InteriorProject = {
        ...project,
        id: `prj-${Date.now()}`,
        views: 0,
        inquiries: 0,
      };
      setProjects((prev) => [created, ...prev]);
      showToast('Project published', `${project.name} added to the portfolio.`);
    },
    [showToast]
  );

  const updateProject = useCallback(
    (id: string, patch: Partial<InteriorProject>) => {
      setProjects((prev) => prev.map((p) => (p.id === id ? { ...p, ...patch } : p)));
      showToast('Project updated', 'Portfolio details saved.');
    },
    [showToast]
  );

  const deleteProject = useCallback(
    (id: string) => {
      setProjects((prev) => prev.filter((p) => p.id !== id));
      showToast('Project deleted', 'Removed from portfolio.', 'info');
    },
    [showToast]
  );

  const toggleFeaturedProject = useCallback((id: string) => {
    setProjects((prev) =>
      prev.map((p) => (p.id === id ? { ...p, featured: !p.featured } : p))
    );
  }, []);

  const recordProjectView = useCallback((projectId: string) => {
    setProjects((prev) =>
      prev.map((p) => (p.id === projectId ? { ...p, views: p.views + 1 } : p))
    );
  }, []);

  // Testimonials CRUD
  const addTestimonial = useCallback(
    (t: Omit<Testimonial, 'id'>) => {
      const created: Testimonial = { ...t, id: `tst-${Date.now()}` };
      setTestimonials((prev) => [created, ...prev]);
      showToast('Testimonial added', `Client review from ${t.clientName} saved.`);
    },
    [showToast]
  );

  const updateTestimonial = useCallback(
    (id: string, patch: Partial<Testimonial>) => {
      setTestimonials((prev) => prev.map((t) => (t.id === id ? { ...t, ...patch } : t)));
      showToast('Testimonial updated');
    },
    [showToast]
  );

  const deleteTestimonial = useCallback(
    (id: string) => {
      setTestimonials((prev) => prev.filter((t) => t.id !== id));
      showToast('Testimonial removed', undefined, 'info');
    },
    [showToast]
  );

  // Leads & Consultations
  const submitConsultationLead = useCallback(
    (input: ConsultationSubmissionInput): LeadRecord => {
      const nextNum = 2049 + Math.max(0, leads.length - initialLeads.length);
      const leadId = `LD-${nextNum}`;
      const now = new Date().toISOString();

      const newLead: LeadRecord = {
        leadId,
        fullName: input.fullName,
        phone: input.phone,
        email: input.email,
        city: input.city,
        propertyType: input.propertyType,
        interestedService: input.interestedService,
        budget: input.budget,
        preferredDate: input.preferredDate,
        preferredTime: input.preferredTime,
        projectDescription: input.projectDescription,
        leadSource: input.leadSource || 'Website Consultation Form',
        dateReceived: now,
        status: 'New',
        visitorId: currentVisitorId,
        sessionId: currentSessionId,
        notes: [],
      };

      setLeads((prev) => [newLead, ...prev]);

      // Increment inquiries on matching service
      setServices((prev) =>
        prev.map((s) =>
          s.name.toLowerCase() === input.interestedService.toLowerCase()
            ? { ...s, inquiries: s.inquiries + 1 }
            : s
        )
      );

      trackEvent({
        eventType: 'form_submitted',
        pageName: 'Book a Consultation',
        pagePath: '/book-consultation',
        title: `Submitted consultation form (${leadId})`,
        details: `${input.interestedService} · ${input.propertyType} · ${input.city} · Budget: ${input.budget}`,
        metadata: { leadId, service: input.interestedService },
      });

      return newLead;
    },
    [currentSessionId, currentVisitorId, leads.length, trackEvent]
  );

  const updateLeadStatus = useCallback(
    (leadId: string, status: LeadStatus) => {
      setLeads((prev) => prev.map((l) => (l.leadId === leadId ? { ...l, status } : l)));
      showToast('Lead status updated', `${leadId} marked as ${status}.`);
    },
    [showToast]
  );

  const addLeadNote = useCallback(
    (leadId: string, content: string, author = 'Studio Admin') => {
      const note = {
        id: `note-${Date.now()}`,
        author,
        createdAt: new Date().toISOString(),
        content,
      };
      setLeads((prev) =>
        prev.map((l) => (l.leadId === leadId ? { ...l, notes: [note, ...l.notes] } : l))
      );
      showToast('Internal note added', `Saved to ${leadId}.`);
    },
    [showToast]
  );

  // Follow-ups
  const addFollowUp = useCallback(
    (item: Omit<FollowUpItem, 'id'>) => {
      const created: FollowUpItem = { ...item, id: `fu-${Date.now()}` };
      setFollowUps((prev) => [created, ...prev]);
      showToast('Follow-up scheduled', `${item.leadName} on ${item.date} at ${item.time}`);
    },
    [showToast]
  );

  const updateFollowUp = useCallback(
    (id: string, patch: Partial<FollowUpItem>) => {
      setFollowUps((prev) => prev.map((f) => (f.id === id ? { ...f, ...patch } : f)));
      showToast('Follow-up updated');
    },
    [showToast]
  );

  const deleteFollowUp = useCallback(
    (id: string) => {
      setFollowUps((prev) => prev.filter((f) => f.id !== id));
      showToast('Follow-up removed', undefined, 'info');
    },
    [showToast]
  );

  // WhatsApp
  const updateWhatsAppConfig = useCallback(
    (patch: Partial<WhatsAppConfig>) => {
      setWhatsappConfig((prev) => ({ ...prev, ...patch }));
      showToast('WhatsApp configuration saved');
    },
    [showToast]
  );

  const openWhatsAppModal = useCallback(
    (params: {
      pageTitle: string;
      pagePath: string;
      contextType: 'general' | 'service' | 'project' | 'consultation';
      contextName?: string;
      customMessage?: string;
    }) => {
      const initialMessage =
        params.customMessage ||
        buildContextualWhatsAppMessage(whatsappConfig, {
          contextType: params.contextType,
          contextName: params.contextName,
        });

      setWhatsappModal({
        isOpen: true,
        pageTitle: params.pageTitle,
        pagePath: params.pagePath,
        contextType: params.contextType,
        contextName: params.contextName,
        initialMessage,
      });

      const newLog: WhatsAppInteractionLog = {
        id: `wa-${Date.now()}`,
        visitorId: currentVisitorId,
        sessionId: currentSessionId,
        pageTitle: params.pageTitle,
        pagePath: params.pagePath,
        contextType: params.contextType,
        contextName: params.contextName,
        message: initialMessage,
        clickedAt: new Date().toISOString(),
        proceededToWhatsApp: false,
      };
      setWhatsappLogs((prev) => [newLog, ...prev]);

      trackEvent({
        eventType: 'whatsapp_modal_opened',
        pageName: params.pageTitle,
        pagePath: params.pagePath,
        title: 'Opened WhatsApp inquiry modal',
        details: params.contextName
          ? `Context: ${params.contextName} (${params.contextType})`
          : 'General studio inquiry',
      });
    },
    [currentSessionId, currentVisitorId, trackEvent, whatsappConfig]
  );

  const closeWhatsAppModal = useCallback(() => {
    setWhatsappModal((prev) => ({ ...prev, isOpen: false }));
  }, []);

  const logWhatsAppProceed = useCallback(
    (finalMessage: string) => {
      setWhatsappLogs((prev) => {
        if (!prev.length) return prev;
        const [latest, ...rest] = prev;
        return [
          { ...latest, message: finalMessage, proceededToWhatsApp: true },
          ...rest,
        ];
      });

      trackEvent({
        eventType: 'whatsapp_redirected',
        pageName: whatsappModal.pageTitle,
        pagePath: whatsappModal.pagePath,
        title: 'Clicked Continue to WhatsApp',
        details: `Prepared click-to-chat redirect · "${finalMessage.slice(0, 75)}${finalMessage.length > 75 ? '…' : ''}"`,
      });
    },
    [trackEvent, whatsappModal.pagePath, whatsappModal.pageTitle]
  );

  const updateWebsiteSettings = useCallback(
    (patch: Partial<WebsiteSettings>) => {
      setWebsiteSettings((prev) => ({ ...prev, ...patch }));
      showToast('Website settings published', 'Live storefront updated immediately.');
    },
    [showToast]
  );

  const value = useMemo<AppContextValue>(
    () => ({
      currentVisitorId,
      currentSessionId,
      isAdminAuthenticated,
      loginAdmin,
      logoutAdmin,
      services,
      addService,
      updateService,
      deleteService,
      toggleServiceStatus,
      recordServiceView,
      projects,
      addProject,
      updateProject,
      deleteProject,
      toggleFeaturedProject,
      recordProjectView,
      testimonials,
      addTestimonial,
      updateTestimonial,
      deleteTestimonial,
      visitors,
      activities,
      trackEvent,
      leads,
      submitConsultationLead,
      updateLeadStatus,
      addLeadNote,
      followUps,
      addFollowUp,
      updateFollowUp,
      deleteFollowUp,
      whatsappConfig,
      updateWhatsAppConfig,
      whatsappLogs,
      whatsappModal,
      openWhatsAppModal,
      closeWhatsAppModal,
      logWhatsAppProceed,
      websiteSettings,
      updateWebsiteSettings,
      progressiveDraft,
      updateProgressiveDraft,
      resetProgressiveDraft,
      progressiveConfirmedLead,
      setProgressiveConfirmedLead,
      journeyModalOpen,
      openJourneyModal,
      closeJourneyModal,
      toast,
      showToast,
      dismissToast,
    }),
    [
      currentVisitorId,
      currentSessionId,
      isAdminAuthenticated,
      loginAdmin,
      logoutAdmin,
      services,
      addService,
      updateService,
      deleteService,
      toggleServiceStatus,
      recordServiceView,
      projects,
      addProject,
      updateProject,
      deleteProject,
      toggleFeaturedProject,
      recordProjectView,
      testimonials,
      addTestimonial,
      updateTestimonial,
      deleteTestimonial,
      visitors,
      activities,
      trackEvent,
      leads,
      submitConsultationLead,
      updateLeadStatus,
      addLeadNote,
      followUps,
      addFollowUp,
      updateFollowUp,
      deleteFollowUp,
      whatsappConfig,
      updateWhatsAppConfig,
      whatsappLogs,
      whatsappModal,
      openWhatsAppModal,
      closeWhatsAppModal,
      logWhatsAppProceed,
      websiteSettings,
      updateWebsiteSettings,
      progressiveDraft,
      updateProgressiveDraft,
      resetProgressiveDraft,
      progressiveConfirmedLead,
      setProgressiveConfirmedLead,
      journeyModalOpen,
      openJourneyModal,
      closeJourneyModal,
      toast,
      showToast,
      dismissToast,
    ]
  );

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
};

export function useApp(): AppContextValue {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used inside AppProvider');
  return ctx;
}
