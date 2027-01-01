import { notFound } from 'next/navigation';
import { connection } from 'next/server';
import { Footer } from '@/components/Footer';
import { CmsSectionItem, SectionRenderer } from '@/components/SectionRenderer';
import { SiteHeader } from '@/components/SiteHeader';
import { fetchBootstrap, fetchPublic, pickLoc } from '@/lib/cms';
import { Locale, isValidLocale } from '@/lib/i18n';
import { buildMetadata } from '@/lib/seo';

export interface SystemPageDoc {
  slug: string;
  title?: Record<string, string>;
  seo?: {
    title?: Record<string, string>;
    description?: Record<string, string>;
    ogImage?: string;
    noIndex?: boolean;
  };
  sections?: CmsSectionItem[];
}

export async function generateSystemPageMetadata(slug: string, locale: string, path: string) {
  await connection();
  if (!isValidLocale(locale)) return {};
  const data = await fetchPublic<{ page: SystemPageDoc }>(
    `/pages/${encodeURIComponent(slug)}?locale=${encodeURIComponent(locale)}`,
    ['pages'],
    true
  );
  if (!data?.page) return {};
  const title = pickLoc(data.page.seo?.title, locale) || pickLoc(data.page.title, locale);
  const description = pickLoc(data.page.seo?.description, locale);
  return buildMetadata({
    title,
    description,
    ogImage: data.page.seo?.ogImage,
    noIndex: data.page.seo?.noIndex,
    locale: locale as Locale,
    path,
  });
}

export async function CmsSystemPage({
  slug,
  locale,
}: {
  slug: string;
  locale: string;
}) {
  await connection();
  if (!isValidLocale(locale)) notFound();
  const loc = locale as Locale;

  const [pageData, bootstrap] = await Promise.all([
    fetchPublic<{ page: SystemPageDoc }>(
      `/pages/${encodeURIComponent(slug)}?locale=${encodeURIComponent(loc)}`,
      ['pages'],
      true
    ),
    fetchBootstrap(loc, true),
  ]);

  if (!pageData?.page) notFound();

  return (
    <div className="min-h-screen bg-white">
      <SiteHeader locale={loc} />
      <main>
        <SectionRenderer
          sections={pageData.page.sections || []}
          locale={loc}
          bootstrap={bootstrap}
          fallbackTitle={pickLoc(pageData.page.title, loc)}
        />
      </main>
      <Footer />
    </div>
  );
}
