import { WebsiteSettings, WhatsAppConfig, WhatsAppInteractionLog } from '@/types';

export const initialWebsiteSettings: WebsiteSettings = {
  companyName: 'URBAN SPACING INTERIORS',
  tagline: 'Architectural Interiors & Bespoke Spatial Design',
  phone: '+91 99029 21099',
  secondaryPhone: '',
  email: 'urbanspacing@gmail.com',
  address:
    'H.No: 11-13-751, 2nd Floor, Road No. 3, Opposite Vajra Indo-Chinese Restaurant, Green Hills Colony, Kothapet',
  city: 'Hyderabad, Telangana – 500035',
  workingHours: 'Mon – Sat · 10:00 AM – 7:30 PM',
  heroHeadline: 'Spaces That Reflect Your Lifestyle.',
  heroSubtitle:
    'Bespoke residential & commercial interior architecture crafted with timeless natural materials, serene spatial proportions, and turnkey precision across Hyderabad & Telangana.',
  heroBannerUrl:
    'https://images.unsplash.com/photo-1600210492486-724fe5c67fb0?auto=format&fit=crop&w=1920&q=85',
  socialLinks: {
    instagram: 'https://www.instagram.com/urbanspacing?hvrq=MWk2d2F1c3ZleDRjdw==',
    pinterest: 'https://pinterest.com/urbanspacinginteriors',
    linkedin: 'https://linkedin.com/company/urban-spacing-interiors',
    youtube: 'https://youtube.com/@urbanspacinginteriors',
  },
  seoTitle: 'URBAN SPACING INTERIORS | Luxury Interior Design Studio in Hyderabad & Telangana',
  seoDescription:
    'Turnkey full home interiors, German-engineered modular kitchens, luxury villas, and executive commercial spaces by URBAN SPACING INTERIORS.',
};

export const initialWhatsAppConfig: WhatsAppConfig = {
  businessNumber: '919902921099',
  displayPhone: '+91 99029 21099',
  floatingEnabled: true,
  defaultGreeting:
    'Hello, I visited Urban Spacing Interiors and would like to know more about your interior design services.',
  consultationMessage:
    'Hello, I have submitted a consultation request on URBAN SPACING INTERIORS and would like to discuss my interior design requirements.',
  serviceTemplates: {
    'Floor Plans':
      'Hello, I am interested in your Floor Plans service. Could you share consultation details and deliverables?',
    'Furniture Layouts':
      'Hello, I would like to discuss Furniture Layouts for my property with URBAN SPACING INTERIORS.',
    '3D Visualisations':
      'Hello, I am interested in your 3D Visualisations service. Could you share pricing and turnaround timelines?',
    'Production Drawings':
      'Hello, I would like to know more about your GFC Production Drawings package for site execution.',
    'False Ceiling Designs':
      'Hello, I am looking for False Ceiling Designs and lighting layouts and would like to speak with your team.',
  },
  projectTemplatePattern:
    'Hello, I saw your {{projectName}} project and would like to discuss a similar design for my property.',
  projectSpecificTemplates: {
    'Modern Luxury Apartment – Hyderabad':
      'Hello, I saw your Modern Luxury Apartment – Hyderabad project and would like to discuss a similar full-home design for my residence.',
  },
};

export const initialWhatsAppLogs: WhatsAppInteractionLog[] = [
  {
    id: 'wa-101',
    visitorId: 'VIS-8841',
    sessionId: 'SES-4409',
    pageTitle: 'Modern Luxury Apartment – Hyderabad',
    pagePath: '/projects/modern-luxury-apartment-hyderabad',
    contextType: 'project',
    contextName: 'Modern Luxury Apartment – Hyderabad',
    message:
      'Hello, I saw your Modern Luxury Apartment – Hyderabad project and would like to discuss a similar full-home design for my residence.',
    clickedAt: '2026-12-11T09:45:00+05:30',
    proceededToWhatsApp: true,
  },
  {
    id: 'wa-102',
    visitorId: 'VIS-8839',
    sessionId: 'SES-4402',
    pageTitle: 'Modular Kitchen',
    pagePath: '/services/modular-kitchen',
    contextType: 'service',
    contextName: 'Modular Kitchen',
    message:
      'Hello, I am interested in your Modular Kitchen Interior Design service. Could you share the available designs and pricing?',
    clickedAt: '2026-12-11T08:22:00+05:30',
    proceededToWhatsApp: true,
  },
  {
    id: 'wa-103',
    visitorId: 'VIS-8834',
    sessionId: 'SES-4391',
    pageTitle: 'Homepage',
    pagePath: '/',
    contextType: 'general',
    message:
      'Hello, I visited your website and would like to know more about your interior design services.',
    clickedAt: '2026-12-10T19:14:00+05:30',
    proceededToWhatsApp: false,
  },
  {
    id: 'wa-104',
    visitorId: 'VIS-8828',
    sessionId: 'SES-4375',
    pageTitle: 'Book a Consultation',
    pagePath: '/book-consultation',
    contextType: 'consultation',
    message:
      'Hello, I have submitted a consultation request on URBAN SPACING INTERIORS and would like to discuss my interior design requirements.',
    clickedAt: '2026-12-10T16:40:00+05:30',
    proceededToWhatsApp: true,
  },
];
