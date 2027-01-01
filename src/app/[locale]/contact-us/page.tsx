import { CmsSystemPage, generateSystemPageMetadata } from '@/components/CmsSystemPage';

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  return generateSystemPageMetadata('contact-us', locale, '/contact-us');
}

export default async function ContactPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  return <CmsSystemPage slug="contact-us" locale={locale} />;
}
