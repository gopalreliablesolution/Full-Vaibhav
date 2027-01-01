import { CmsSystemPage, generateSystemPageMetadata } from '@/components/CmsSystemPage';

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  return generateSystemPageMetadata('privacy-policy', locale, '/privacy-policy');
}

export default async function PrivacyPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  return <CmsSystemPage slug="privacy-policy" locale={locale} />;
}
