import { useEffect, useRef } from 'react';
import { useApp } from '@/context/AppContext';

export function usePageTracking(pageName: string, pagePath: string) {
  const { trackEvent } = useApp();
  const trackedRef = useRef<string>('');

  useEffect(() => {
    const key = `${pageName}:${pagePath}`;
    if (trackedRef.current === key) return;
    trackedRef.current = key;

    trackEvent({
      eventType: 'page_view',
      pageName,
      pagePath,
      title: `Viewed ${pageName}`,
      details: `Navigated to ${pagePath}`,
    });

    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, [pageName, pagePath, trackEvent]);
}
