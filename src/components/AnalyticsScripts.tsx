'use client';

import Script from 'next/script';
import { BootstrapPayload, settingStr } from '@/lib/cms';

declare global {
  interface Window {
    gtag?: (...args: unknown[]) => void;
  }
}

export function trackCmsEvent(eventName: string, params: Record<string, string | number> = {}) {
  if (typeof window === 'undefined' || !eventName) return;
  if (typeof window.gtag === 'function') {
    window.gtag('event', eventName, params);
  }
}

export function AnalyticsScripts({ bootstrap }: { bootstrap: BootstrapPayload | null }) {
  const s = bootstrap?.settings;
  const ga4Id = settingStr(s, 'analytics.ga4Id');
  const gscTag = settingStr(s, 'analytics.gscTag');

  return (
    <>
      {gscTag && <meta name="google-site-verification" content={gscTag} />}
      {ga4Id && (
        <>
          <Script
            src={`https://www.googletagmanager.com/gtag/js?id=${encodeURIComponent(ga4Id)}`}
            strategy="afterInteractive"
          />
          <Script id="cms-ga4-init" strategy="afterInteractive">
            {`window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments);}gtag('js',new Date());gtag('config','${ga4Id}');`}
          </Script>
        </>
      )}
    </>
  );
}
