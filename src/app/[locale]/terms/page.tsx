import { CmsSystemPage, generateSystemPageMetadata } from '@/components/CmsSystemPage';

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  return generateSystemPageMetadata('terms', locale, '/terms');
}

export default async function TermsPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  return <CmsSystemPage slug="terms" locale={locale} />;
}
