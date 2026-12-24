'use client';

import { useState, useSyncExternalStore } from 'react';
import { settingStr, tr } from '@/lib/cms';
import { useCms } from './CmsProvider';

const subscribe = () => () => {};

export function CookieConsentBanner() {
  const { bootstrap } = useCms();
  const [dismissed, setDismissed] = useState(false);
  const needsConsent = useSyncExternalStore(
    subscribe,
    () => !localStorage.getItem('vs_consent'),
    () => false
  );

  const enabled = bootstrap?.settings?.['legal.cookieBannerEnabled'];
  const body = tr(bootstrap?.translations, 'cookie.body') || settingStr(bootstrap?.settings, 'legal.cookieText');
  const acceptLabel = tr(bootstrap?.translations, 'cookie.accept');
  const essentialLabel = tr(bootstrap?.translations, 'cookie.essential');

  // Golden Rule §1.1: Cookie banner text empty or toggle off -> Banner does not render.
  if (enabled === false || !body || !needsConsent || dismissed) return null;

  const accept = (choice: 'accepted' | 'essential') => {
    localStorage.setItem('vs_consent', choice);
    setDismissed(true);
  };

  return (
    <div className="fixed bottom-16 left-4 right-4 z-50 mx-auto max-w-xl rounded-xl border border-[#E2E8F0] bg-white p-4 shadow-xl md:bottom-6 md:left-6 md:right-auto">
      <p className="text-xs leading-relaxed text-[#475569]">{body}</p>
      {(acceptLabel || essentialLabel) && (
        <div className="mt-3 flex gap-2">
          {acceptLabel && (
            <button
              type="button"
              onClick={() => accept('accepted')}
              className="min-h-[40px] rounded-lg bg-[var(--vs-primary,#0072BC)] px-3.5 py-1.5 text-xs font-semibold text-white hover:opacity-90"
            >
              {acceptLabel}
            </button>
          )}
          {essentialLabel && (
            <button
              type="button"
              onClick={() => accept('essential')}
              className="min-h-[40px] rounded-lg border border-[#E2E8F0] px-3.5 py-1.5 text-xs font-medium text-[#475569] hover:bg-[#F8FAFC]"
            >
              {essentialLabel}
            </button>
          )}
        </div>
      )}
    </div>
  );
}
