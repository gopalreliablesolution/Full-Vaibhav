import { notFound } from 'next/navigation';
import { AnalyticsScripts } from '@/components/AnalyticsScripts';
import { CookieConsentBanner } from '@/components/CookieConsentBanner';
import { WhatsAppFloating } from '@/components/WhatsAppFloating';
import { fetchBootstrap } from '@/lib/cms';
import { Locale, SUPPORTED_LOCALES, isRtlLocale, isValidLocale } from '@/lib/i18n';

export function generateStaticParams() {
  return SUPPORTED_LOCALES.map((locale) => ({ locale }));
}

export default async function LocaleLayout({
  children,
  params,
}: {
  children: React.ReactNode;
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  if (!isValidLocale(locale)) {
    notFound();
  }

  const rtl = isRtlLocale(locale as Locale);
  const bootstrap = await fetchBootstrap(locale);
  const s = bootstrap?.settings || {};
  const themeVars = `:root {
    --vs-primary: ${String(s['theme.primary'] || '#0072BC')};
    --vs-primary-hover: ${String(s['theme.primaryHover'] || '#005a96')};
    --vs-dark: ${String(s['theme.dark'] || '#0B2A4A')};
    --vs-accent: ${String(s['theme.accent'] || '#0072BC')};
    --vs-whatsapp: ${String(s['theme.whatsapp'] || '#25D366')};
    --vs-bg-base: ${String(s['theme.bgBase'] || '#FFFFFF')};
    --vs-bg-surface: ${String(s['theme.bgSurface'] || '#F8FAFC')};
    --vs-text-primary: ${String(s['theme.textPrimary'] || '#0F172A')};
    --vs-text-secondary: ${String(s['theme.textSecondary'] || '#475569')};
    --vs-border-subtle: ${String(s['theme.borderSubtle'] || '#E2E8F0')};
  }`;

  return (
    <div dir={rtl ? 'rtl' : 'ltr'}>
      <style dangerouslySetInnerHTML={{ __html: themeVars }} />
      <AnalyticsScripts bootstrap={bootstrap} />
      {children}
      <WhatsAppFloating locale={locale as Locale} />
      <CookieConsentBanner />
    </div>
  );
}
