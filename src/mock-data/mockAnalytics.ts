import { DateRangePreset } from '@/types';

export interface TimeSeriesPoint {
  label: string;
  visitors: number;
  uniqueVisitors: number;
  pageViews: number;
  leads: number;
  whatsappClicks: number;
  conversionRate: number;
}

export const analyticsSeriesByPreset: Record<DateRangePreset, TimeSeriesPoint[]> = {
  today: [
    { label: '08:00', visitors: 42, uniqueVisitors: 34, pageViews: 148, leads: 2, whatsappClicks: 3, conversionRate: 4.76 },
    { label: '10:00', visitors: 78, uniqueVisitors: 61, pageViews: 290, leads: 4, whatsappClicks: 6, conversionRate: 5.13 },
    { label: '12:00', visitors: 96, uniqueVisitors: 74, pageViews: 365, leads: 5, whatsappClicks: 8, conversionRate: 5.21 },
    { label: '14:00', visitors: 84, uniqueVisitors: 67, pageViews: 312, leads: 3, whatsappClicks: 5, conversionRate: 3.57 },
    { label: '16:00', visitors: 112, uniqueVisitors: 86, pageViews: 418, leads: 5, whatsappClicks: 9, conversionRate: 4.46 },
    { label: '18:00', visitors: 68, uniqueVisitors: 54, pageViews: 245, leads: 2, whatsappClicks: 4, conversionRate: 2.94 },
  ],
  '7d': [
    { label: 'Dec 05', visitors: 410, uniqueVisitors: 312, pageViews: 1480, leads: 15, whatsappClicks: 10, conversionRate: 3.66 },
    { label: 'Dec 06', visitors: 465, uniqueVisitors: 350, pageViews: 1690, leads: 18, whatsappClicks: 12, conversionRate: 3.87 },
    { label: 'Dec 07', visitors: 520, uniqueVisitors: 389, pageViews: 1940, leads: 21, whatsappClicks: 15, conversionRate: 4.04 },
    { label: 'Dec 08', visitors: 490, uniqueVisitors: 362, pageViews: 1785, leads: 17, whatsappClicks: 11, conversionRate: 3.47 },
    { label: 'Dec 09', visitors: 580, uniqueVisitors: 432, pageViews: 2140, leads: 24, whatsappClicks: 17, conversionRate: 4.14 },
    { label: 'Dec 10', visitors: 612, uniqueVisitors: 458, pageViews: 2310, leads: 26, whatsappClicks: 19, conversionRate: 4.25 },
    { label: 'Dec 11', visitors: 480, uniqueVisitors: 376, pageViews: 1778, leads: 21, whatsappClicks: 16, conversionRate: 4.38 },
  ],
  '30d': [
    { label: 'Wk 1', visitors: 2640, uniqueVisitors: 1940, pageViews: 9420, leads: 96, whatsappClicks: 62, conversionRate: 3.64 },
    { label: 'Wk 2', visitors: 2980, uniqueVisitors: 2180, pageViews: 10840, leads: 112, whatsappClicks: 71, conversionRate: 3.76 },
    { label: 'Wk 3', visitors: 3340, uniqueVisitors: 2460, pageViews: 12190, leads: 128, whatsappClicks: 83, conversionRate: 3.83 },
    { label: 'Wk 4', visitors: 3885, uniqueVisitors: 2840, pageViews: 14210, leads: 150, whatsappClicks: 96, conversionRate: 3.86 },
  ],
  month: [
    { label: 'Dec 01–03', visitors: 1320, uniqueVisitors: 980, pageViews: 4720, leads: 48, whatsappClicks: 31, conversionRate: 3.64 },
    { label: 'Dec 04–06', visitors: 1490, uniqueVisitors: 1110, pageViews: 5390, leads: 57, whatsappClicks: 38, conversionRate: 3.83 },
    { label: 'Dec 07–09', visitors: 1590, uniqueVisitors: 1183, pageViews: 5865, leads: 62, whatsappClicks: 43, conversionRate: 3.90 },
    { label: 'Dec 10–11', visitors: 1092, uniqueVisitors: 834, pageViews: 4088, leads: 47, whatsappClicks: 35, conversionRate: 4.30 },
  ],
  custom: [
    { label: 'Nov W3', visitors: 2410, uniqueVisitors: 1790, pageViews: 8650, leads: 86, whatsappClicks: 54, conversionRate: 3.57 },
    { label: 'Nov W4', visitors: 2890, uniqueVisitors: 2110, pageViews: 10240, leads: 108, whatsappClicks: 68, conversionRate: 3.74 },
    { label: 'Dec W1', visitors: 3290, uniqueVisitors: 2410, pageViews: 11890, leads: 124, whatsappClicks: 81, conversionRate: 3.77 },
    { label: 'Dec W2', visitors: 3655, uniqueVisitors: 2690, pageViews: 13410, leads: 144, whatsappClicks: 94, conversionRate: 3.94 },
  ],
};

export const baseBaselineByPreset: Record<
  DateRangePreset,
  {
    totalVisitors: number;
    uniqueVisitors: number;
    returningVisitors: number;
    totalPageViews: number;
    baseLeads: number;
    baseWhatsappClicks: number;
    baseConsultations: number;
    avgSessionSec: number;
    avgTimePerPageSec: number;
    bounceRate: number;
    deltas: {
      visitors: number;
      unique: number;
      leads: number;
      whatsapp: number;
      consultations: number;
      conversion: number;
    };
  }
> = {
  today: {
    totalVisitors: 480,
    uniqueVisitors: 376,
    returningVisitors: 104,
    totalPageViews: 1778,
    baseLeads: 13,
    baseWhatsappClicks: 31,
    baseConsultations: 13,
    avgSessionSec: 348,
    avgTimePerPageSec: 94,
    bounceRate: 28.4,
    deltas: { visitors: 14.2, unique: 11.8, leads: 18.5, whatsapp: 22.0, consultations: 16.4, conversion: 0.42 },
  },
  '7d': {
    totalVisitors: 3557,
    uniqueVisitors: 2679,
    returningVisitors: 878,
    totalPageViews: 13123,
    baseLeads: 134,
    baseWhatsappClicks: 96,
    baseConsultations: 52,
    avgSessionSec: 332,
    avgTimePerPageSec: 89,
    bounceRate: 30.1,
    deltas: { visitors: 12.6, unique: 10.4, leads: 16.2, whatsapp: 19.8, consultations: 14.1, conversion: 0.35 },
  },
  '30d': {
    totalVisitors: 12845,
    uniqueVisitors: 9420,
    returningVisitors: 3425,
    totalPageViews: 46660,
    baseLeads: 478,
    baseWhatsappClicks: 308,
    baseConsultations: 166,
    avgSessionSec: 326,
    avgTimePerPageSec: 86,
    bounceRate: 31.2,
    deltas: { visitors: 18.4, unique: 15.2, leads: 21.7, whatsapp: 24.5, consultations: 19.3, conversion: 0.48 },
  },
  month: {
    totalVisitors: 5492,
    uniqueVisitors: 4107,
    returningVisitors: 1385,
    totalPageViews: 20063,
    baseLeads: 206,
    baseWhatsappClicks: 143,
    baseConsultations: 78,
    avgSessionSec: 339,
    avgTimePerPageSec: 91,
    bounceRate: 29.5,
    deltas: { visitors: 15.8, unique: 13.1, leads: 17.9, whatsapp: 20.4, consultations: 15.6, conversion: 0.39 },
  },
  custom: {
    totalVisitors: 12245,
    uniqueVisitors: 9000,
    returningVisitors: 3245,
    totalPageViews: 44190,
    baseLeads: 454,
    baseWhatsappClicks: 293,
    baseConsultations: 158,
    avgSessionSec: 320,
    avgTimePerPageSec: 84,
    bounceRate: 31.8,
    deltas: { visitors: 11.2, unique: 9.7, leads: 13.4, whatsapp: 16.8, consultations: 12.2, conversion: 0.28 },
  },
};

export const trafficSourcesDistribution = [
  { name: 'Google Organic', value: 42, color: '#9A7B4F' },
  { name: 'Instagram', value: 24, color: '#B08D57' },
  { name: 'Direct', value: 18, color: '#2C2621' },
  { name: 'Pinterest', value: 9, color: '#78716C' },
  { name: 'Referral & Ads', value: 7, color: '#C9A978' },
];

export const deviceDistribution = [
  { name: 'Mobile', value: 58, color: '#9A7B4F' },
  { name: 'Desktop', value: 35, color: '#1F1D1B' },
  { name: 'Tablet', value: 7, color: '#C9A978' },
];

export const topVisitedPages = [
  { path: '/', title: 'Homepage — Spaces That Reflect Your Lifestyle', views: 11420, avgTime: '2m 45s', bounce: '24.2%' },
  { path: '/projects', title: 'Portfolio & Projects Gallery', views: 8340, avgTime: '3m 50s', bounce: '21.8%' },
  { path: '/services/full-home-interiors', title: 'Full Home Interiors', views: 5210, avgTime: '3m 18s', bounce: '26.4%' },
  { path: '/services/modular-kitchen', title: 'Modular Kitchen Interiors', views: 4680, avgTime: '3m 05s', bounce: '27.1%' },
  { path: '/book-consultation', title: 'Book a Free Consultation', views: 3420, avgTime: '4m 12s', bounce: '18.5%' },
  { path: '/projects/modern-luxury-apartment-hyderabad', title: 'Modern Luxury Apartment – Hyderabad', views: 2980, avgTime: '3m 42s', bounce: '19.4%' },
];

export const geographicDistribution = [
  { city: 'Hyderabad', visitors: 7420, share: 57.8, leads: 294 },
  { city: 'Secunderabad', visitors: 1640, share: 12.8, leads: 64 },
  { city: 'Warangal', visitors: 1180, share: 9.2, leads: 44 },
  { city: 'Karimnagar', visitors: 940, share: 7.3, leads: 38 },
  { city: 'Vijayawada & Visakhapatnam', visitors: 890, share: 6.9, leads: 26 },
  { city: 'Bengaluru & NRI Enquiries', visitors: 775, share: 6.0, leads: 20 },
];
