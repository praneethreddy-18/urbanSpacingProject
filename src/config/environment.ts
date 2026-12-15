/**
 * Centralized Environment Configuration
 *
 * Reads Vite environment variables from `.env`.
 * Never hardcode Power Automate SAS URLs, Microsoft tokens, or Apps Script URLs in components.
 */

export const environment = {
  googleScriptUrl: (import.meta.env.VITE_GOOGLE_SCRIPT_URL || '').trim(),
  powerAutomateUrl: (import.meta.env.VITE_POWER_AUTOMATE_URL || '').trim(),
  featurableWidgetId: (import.meta.env.VITE_FEATURABLE_WIDGET_ID || '').trim(),
} as const;

export function isFeaturableConfigured(): boolean {
  const id = environment.featurableWidgetId;
  return id.length > 0 && !id.includes('YOUR_WIDGET_ID');
}

export function isGoogleScriptConfigured(): boolean {
  const url = environment.googleScriptUrl;
  return (
    url.length > 0 &&
    url.startsWith('https://script.google.com/') &&
    !url.includes('YOUR_DEPLOYMENT_ID')
  );
}

export function isPowerAutomateConfigured(): boolean {
  const url = environment.powerAutomateUrl;
  return (
    url.length > 0 &&
    (url.startsWith('https://') || url.startsWith('/api/')) &&
    !url.includes('YOUR_POWER_AUTOMATE')
  );
}
