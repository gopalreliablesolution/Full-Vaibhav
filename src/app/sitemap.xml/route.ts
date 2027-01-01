import { NextRequest, NextResponse } from 'next/server';
import { connection } from 'next/server';
import { fetchPublic } from '@/lib/cms';
import { SUPPORTED_LOCALES } from '@/lib/i18n';

const STATIC_PATHS = [
  '',
  '/about-us',
  '/fabrics',
  '/finished-textile-products',
  '/applications',
  '/export',
  '/request-a-quote',
  '/contact-us',
  '/catalogue',
  '/privacy-policy',
  '/terms',
];

interface SitemapApiData {
  pages?: Array<{ slug: string; title?: Record<string, string>; seo?: { noIndex?: boolean } }>;
  categories?: Array<{ slug: string; name?: Record<string, string>; seo?: { noIndex?: boolean } }>;
  products?: Array<{ slug: string; name?: Record<string, string>; categories?: Array<{ slug?: string }>; seo?: { noIndex?: boolean } }>;
  finishedProducts?: Array<{ slug: string; name?: Record<string, string>; seo?: { noIndex?: boolean } }>;
  applications?: Array<{ slug: string; name?: Record<string, string>; seo?: { noIndex?: boolean } }>;
  languages?: Array<{ code: string }>;
}

function hasLoc(map: Record<string, string> | undefined, loc: string): boolean {
  return Boolean(map && typeof map[loc] === 'string' && map[loc].trim().length > 0);
}

export async function GET(request: NextRequest) {
  await connection();
  const host = request.headers.get('host');
  const proto = request.headers.get('x-forwarded-proto') || 'https';
  const envUrl = (process.env.NEXT_PUBLIC_SITE_URL || '').replace(/\/$/, '');
  const siteUrl =
    envUrl && !envUrl.includes('full-vaibhav.vercel.app')
      ? envUrl
      : host
        ? `${proto}://${host}`
        : 'https://vaibhav-silks.vercel.app';

  const live = await fetchPublic<SitemapApiData>('/sitemap-data', ['sitemap'], true);
  const locales = live?.languages?.length ? live.languages.map((l) => l.code) : [...SUPPORTED_LOCALES];
  const seen = new Set<string>();
  const urls: string[] = [];

  const pushUrl = (path: string) => {
    const locUrl = `${siteUrl}${path}`;
    if (seen.has(locUrl)) return;
    seen.add(locUrl);
    urls.push(`<url><loc>${locUrl}</loc></url>`);
  };

  if (live) {
    for (const p of live.pages || []) {
      if (p.seo?.noIndex || p.slug === '404' || p.slug === 'thank-you') continue;
      if (p.slug === 'home') {
        for (const loc of locales) {
          if (hasLoc(p.title, loc)) pushUrl(`/${loc}`);
        }
        continue;
      }
      for (const loc of locales) {
        if (hasLoc(p.title, loc)) pushUrl(`/${loc}/${p.slug}`);
      }
    }
    for (const cat of live.categories || []) {
      if (cat.seo?.noIndex) continue;
      for (const loc of locales) {
        if (hasLoc(cat.name, loc)) pushUrl(`/${loc}/fabrics/${cat.slug}`);
      }
    }
    for (const prod of live.products || []) {
      if (prod.seo?.noIndex) continue;
      const catSlug = prod.categories?.[0]?.slug || 'all';
      for (const loc of locales) {
        if (hasLoc(prod.name, loc)) pushUrl(`/${loc}/fabrics/${catSlug}/${prod.slug}`);
      }
    }
    for (const fin of live.finishedProducts || []) {
      if (fin.seo?.noIndex) continue;
      for (const loc of locales) {
        if (hasLoc(fin.name, loc)) pushUrl(`/${loc}/finished-textile-products/${fin.slug}`);
      }
    }
    for (const app of live.applications || []) {
      if (app.seo?.noIndex) continue;
      for (const loc of locales) {
        if (hasLoc(app.name, loc)) pushUrl(`/${loc}/applications/${app.slug}`);
      }
    }
  } else {
    for (const p of STATIC_PATHS) {
      for (const loc of locales) {
        pushUrl(`/${loc}${p}`);
      }
    }
  }

  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls.join('\n')}
</urlset>`;

  return new NextResponse(xml, {
    headers: { 'Content-Type': 'application/xml; charset=utf-8' },
  });
}
