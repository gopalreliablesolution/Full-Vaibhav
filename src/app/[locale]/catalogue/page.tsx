import { CmsSystemPage, generateSystemPageMetadata } from '@/components/CmsSystemPage';

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  return generateSystemPageMetadata('catalogue', locale, '/catalogue');
}

export default async function CataloguePage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  return <CmsSystemPage slug="catalogue" locale={locale} />;
}
