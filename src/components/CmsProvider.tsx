'use client';

import { createContext, useContext } from 'react';
import { BootstrapPayload } from '@/lib/cms';

const CmsContext = createContext<{
  locale: string;
  bootstrap: BootstrapPayload | null;
}>({
  locale: 'en',
  bootstrap: null,
});

export function CmsProvider({
  locale,
  bootstrap,
  children,
}: {
  locale: string;
  bootstrap: BootstrapPayload | null;
  children: React.ReactNode;
}) {
  return <CmsContext.Provider value={{ locale, bootstrap }}>{children}</CmsContext.Provider>;
}

export function useCms() {
  return useContext(CmsContext);
}
