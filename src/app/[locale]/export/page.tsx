import { CmsSystemPage, generateSystemPageMetadata } from '@/components/CmsSystemPage';

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  return generateSystemPageMetadata('export', locale, '/export');
}

export default async function ExportPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  return <CmsSystemPage slug="export" locale={locale} />;
}
