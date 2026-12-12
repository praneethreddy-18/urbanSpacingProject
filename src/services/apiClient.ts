/**
 * API Client Adapter (Prototype Mode)
 *
 * Designed so the frontend can connect cleanly to an ASP.NET Core Web API + PostgreSQL
 * backend in Phase 2 without rewriting UI components or hooks.
 * Currently backed by in-memory state + local mock datasets.
 */

export interface ApiServiceContract {
  baseUrl: string;
  mode: 'mock' | 'api';
  endpoints: {
    services: string;
    projects: string;
    leads: string;
    visitors: string;
    activities: string;
    followUps: string;
    whatsapp: string;
    settings: string;
  };
}

export const apiConfig: ApiServiceContract = {
  baseUrl: import.meta.env.VITE_API_BASE_URL || '/api/v1',
  mode: 'mock',
  endpoints: {
    services: '/services',
    projects: '/projects',
    leads: '/leads',
    visitors: '/analytics/visitors',
    activities: '/analytics/activities',
    followUps: '/crm/follow-ups',
    whatsapp: '/integrations/whatsapp',
    settings: '/cms/settings',
  },
};
