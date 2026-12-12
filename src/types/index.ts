export type DateRangePreset = 'today' | '7d' | '30d' | 'month' | 'custom';

export type ProjectCategory =
  | 'Residential'
  | 'Modular Kitchen'
  | 'Living Room'
  | 'Bedroom'
  | 'Commercial';

export interface InteriorService {
  id: string;
  slug: string;
  name: string;
  shortTagline: string;
  description: string;
  heroImage: string;
  gallery: string[];
  designFeatures: string[];
  benefits: string[];
  startingBudget: string;
  typicalTimeline: string;
  isActive: boolean;
  views: number;
  inquiries: number;
}

export interface InteriorProject {
  id: string;
  slug: string;
  name: string;
  category: ProjectCategory;
  location: string;
  areaSqFt: string;
  completionYear: string;
  duration: string;
  coverImage: string;
  gallery: string[];
  overview: string;
  designHighlights: string[];
  materialsAndFinishes: { label: string; detail: string }[];
  featured: boolean;
  views: number;
  inquiries: number;
}

export interface Testimonial {
  id: string;
  clientName: string;
  location: string;
  projectType: string;
  rating: number;
  quote: string;
  avatar: string;
  isActive: boolean;
  showOnHomepage: boolean;
}

export type VisitorType = 'New' | 'Returning';
export type DeviceType = 'Desktop' | 'Mobile' | 'Tablet';
export type TrafficSource =
  | 'Google Organic'
  | 'Direct'
  | 'Instagram'
  | 'Pinterest'
  | 'Referral'
  | 'Meta Ads';

export interface VisitorSession {
  sessionId: string;
  startedAt: string;
  endedAt: string;
  durationSec: number;
  pagesCount: number;
  entryPage: string;
  exitPage: string;
  trafficSource: TrafficSource;
  utmCampaign?: string;
}

export interface VisitorRecord {
  visitorId: string;
  visitorType: VisitorType;
  firstVisit: string;
  lastActive: string;
  totalSessions: number;
  pagesViewed: number;
  avgSessionDurationSec: number;
  device: DeviceType;
  browser: string;
  os: string;
  trafficSource: TrafficSource;
  utmCampaign?: string;
  city: string;
  lastVisitedPage: string;
  status: 'Active' | 'Completed' | 'Converted';
  associatedLeadId?: string;
  sessions: VisitorSession[];
}

export type ActivityEventType =
  | 'website_entry'
  | 'page_view'
  | 'scroll_depth'
  | 'service_viewed'
  | 'service_cta_click'
  | 'project_viewed'
  | 'gallery_interaction'
  | 'category_filter'
  | 'consultation_opened'
  | 'form_started'
  | 'form_submitted'
  | 'form_abandoned'
  | 'whatsapp_clicked'
  | 'whatsapp_modal_opened'
  | 'whatsapp_message_edited'
  | 'whatsapp_redirected';

export interface VisitorActivity {
  id: string;
  visitorId: string;
  sessionId: string;
  timestamp: string;
  eventType: ActivityEventType;
  pageName: string;
  pagePath: string;
  title: string;
  details: string;
  metadata?: Record<string, string | number | boolean>;
}

export type LeadStatus =
  | 'New'
  | 'Contacted'
  | 'Follow-up Required'
  | 'Consultation Scheduled'
  | 'Converted'
  | 'Lost';

export interface LeadNote {
  id: string;
  author: string;
  createdAt: string;
  content: string;
}

export interface LeadRecord {
  leadId: string;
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
  leadSource: string;
  dateReceived: string;
  status: LeadStatus;
  visitorId: string;
  sessionId: string;
  notes: LeadNote[];
}

export interface FollowUpItem {
  id: string;
  leadId: string;
  leadName: string;
  phone: string;
  service: string;
  date: string;
  time: string;
  assignedTo: string;
  notes: string;
  status: 'Pending' | 'Completed' | 'Rescheduled';
}

export interface WhatsAppInteractionLog {
  id: string;
  visitorId: string;
  sessionId: string;
  pageTitle: string;
  pagePath: string;
  contextType: 'general' | 'service' | 'project' | 'consultation';
  contextName?: string;
  message: string;
  clickedAt: string;
  proceededToWhatsApp: boolean;
}

export interface WhatsAppConfig {
  businessNumber: string;
  displayPhone: string;
  floatingEnabled: boolean;
  defaultGreeting: string;
  consultationMessage: string;
  serviceTemplates: Record<string, string>;
  projectTemplatePattern: string;
  projectSpecificTemplates: Record<string, string>;
}

export interface WebsiteSettings {
  companyName: string;
  tagline: string;
  phone: string;
  secondaryPhone: string;
  email: string;
  address: string;
  city: string;
  workingHours: string;
  heroHeadline: string;
  heroSubtitle: string;
  heroBannerUrl: string;
  socialLinks: {
    instagram: string;
    pinterest: string;
    linkedin: string;
    youtube: string;
  };
  seoTitle: string;
  seoDescription: string;
}

export interface WhatsAppModalContext {
  isOpen: boolean;
  pageTitle: string;
  pagePath: string;
  contextType: 'general' | 'service' | 'project' | 'consultation';
  contextName?: string;
  initialMessage: string;
}
