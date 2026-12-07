import { useCallback, useEffect } from 'react';
import { useAppData } from '../context/AppDataContext';
import {
  sanitizeGaMeasurementId,
  type AnalyticsEventCategory,
  type AnalyticsEventName,
} from '../types';

declare global {
  interface Window {
    dataLayer?: unknown[];
    gtag?: (...args: unknown[]) => void;
  }
}

let gaInitializedForId: string | null = null;

function resolveActiveGaMeasurementId(adminSettingId: string | undefined): string {
  const fromAdmin = sanitizeGaMeasurementId(adminSettingId || '');
  if (fromAdmin) return fromAdmin;
  const fromEnv = sanitizeGaMeasurementId(
    (import.meta.env.VITE_GA_MEASUREMENT_ID as string | undefined) || ''
  );
  return fromEnv;
}

function ensureGtagLoaded(measurementId: string) {
  if (!measurementId || typeof window === 'undefined' || gaInitializedForId === measurementId) {
    return;
  }
  gaInitializedForId = measurementId;

  window.dataLayer = window.dataLayer || [];
  if (!window.gtag) {
    window.gtag = function gtag(...args: unknown[]) {
      window.dataLayer?.push(args);
    };
  }
  window.gtag('js', new Date());
  window.gtag('config', measurementId, { send_page_view: true });

  const existingScript = document.getElementById('ga4-gtag-script') as HTMLScriptElement | null;
  const targetSrc = `https://www.googletagmanager.com/gtag/js?id=${encodeURIComponent(measurementId)}`;
  if (!existingScript) {
    const script = document.createElement('script');
    script.id = 'ga4-gtag-script';
    script.async = true;
    script.src = targetSrc;
    document.head.appendChild(script);
  } else if (existingScript.src !== targetSrc) {
    existingScript.remove();
    const script = document.createElement('script');
    script.id = 'ga4-gtag-script';
    script.async = true;
    script.src = targetSrc;
    document.head.appendChild(script);
  }
}

/**
 * Dual-channel event tracking hook (No-Code & Spark-Plan Ready):
 * 1. Reads GA4 Measurement ID directly from Admin Dashboard (`siteSettings.gaMeasurementId`),
 *    with fallback to `VITE_GA_MEASUREMENT_ID` so copied CSOs never touch code or .env files.
 * 2. Respects `siteSettings.firestoreAnalyticsEnabled`: when turned off on Spark plan while
 *    GA4 is active, skips Firestore writes (0 daily writes) while still forwarding all events to GA4.
 */
export function useAnalytics() {
  const { lang, themeMode, siteSettings, trackAnalyticsEvent } = useAppData();
  const gaMeasurementId = resolveActiveGaMeasurementId(siteSettings.gaMeasurementId);
  const firestoreAnalyticsEnabled = siteSettings.firestoreAnalyticsEnabled !== false;

  useEffect(() => {
    if (gaMeasurementId) {
      ensureGtagLoaded(gaMeasurementId);
    }
  }, [gaMeasurementId]);

  const trackEvent = useCallback(
    (eventName: AnalyticsEventName, category: AnalyticsEventCategory, label: string) => {
      // 1. First-party Firestore engagement store (skipped when Spark Saver mode disables Firestore writes)
      if (firestoreAnalyticsEnabled) {
        trackAnalyticsEvent(eventName, category, label);
      }

      // 2. Forward to Google Analytics 4 (gtag) whenever Measurement ID is configured
      if (gaMeasurementId && typeof window !== 'undefined' && typeof window.gtag === 'function') {
        try {
          window.gtag('event', eventName, {
            event_category: category,
            event_label: label,
            language: lang,
            theme_mode: themeMode,
          });
        } catch {
          // ignore third-party analytics errors
        }
      }
    },
    [firestoreAnalyticsEnabled, gaMeasurementId, lang, themeMode, trackAnalyticsEvent]
  );

  return {
    trackEvent,
    gaMeasurementId,
    isGaConnected: Boolean(gaMeasurementId),
    firestoreAnalyticsEnabled,
  };
}
