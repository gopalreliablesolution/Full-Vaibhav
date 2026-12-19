import { NextResponse } from 'next/server';
import { connection } from 'next/server';
import {
  APPLICATIONS_LIST,
  FABRIC_CATEGORIES,
  FINISHED_PRODUCTS,
  REGIONAL_MARKETS,
  toSlug,
} from '@/data/catalogue';
import { fetchPublic } from '@/lib/cms';
import { SUPPORTED_LOCALES } from '@/lib/i18n';

const SITE_URL = (process.env.NEXT_PUBLIC_SITE_URL || 'https://vaibhav-silks.vercel.app').replace(/\/$/, '');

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
  pages?: Array<{ slug: string }>;
  categories?: Array<{ slug: string }>;
  products?: Array<{ slug: string; categories?: Array<{ slug?: string }> }>;
  finishedProducts?: Array<{ slug: string }>;
  applications?: Array<{ slug: string }>;
  languages?: Array<{ code: string }>;
}

export async function GET() {
  await connection();
  const live = await fetchPublic<SitemapApiData>('/sitemap-data', ['sitemap'], true);
  const locales = live?.languages?.length ? live.languages.map((l) => l.code) : [...SUPPORTED_LOCALES];
  const seen = new Set<string>();
  const urls: string[] = [];

  const pushUrl = (path: string) => {
    const locUrl = `${SITE_URL}${path}`;
    if (seen.has(locUrl)) return;
    seen.add(locUrl);
    urls.push(`<url><loc>${locUrl}</loc></url>`);
  };

  for (const p of STATIC_PATHS) {
    for (const loc of locales) {
      pushUrl(`/${loc}${p}`);
    }
  }

  if (live) {
    for (const p of live.pages || []) {
      if (p.slug === 'home') continue;
      for (const loc of locales) pushUrl(`/${loc}/${p.slug}`);
    }
    for (const cat of live.categories || []) {
      for (const loc of locales) pushUrl(`/${loc}/fabrics/${cat.slug}`);
    }
    for (const prod of live.products || []) {
      const catSlug = prod.categories?.[0]?.slug || 'all';
      for (const loc of locales) pushUrl(`/${loc}/fabrics/${catSlug}/${prod.slug}`);
    }
    for (const fin of live.finishedProducts || []) {
      for (const loc of locales) pushUrl(`/${loc}/finished-textile-products/${fin.slug}`);
    }
    for (const app of live.applications || []) {
      for (const loc of locales) pushUrl(`/${loc}/applications/${app.slug}`);
    }
  } else {
    for (const cat of FABRIC_CATEGORIES) {
      for (const loc of locales) {
        pushUrl(`/${loc}/fabrics/${cat.slug}`);
        for (const q of cat.qualities) {
          pushUrl(`/${loc}/fabrics/${cat.slug}/${toSlug(q)}`);
        }
      }
    }
    for (const fin of FINISHED_PRODUCTS) {
      for (const loc of locales) pushUrl(`/${loc}/finished-textile-products/${fin.slug}`);
    }
    for (const app of [...APPLICATIONS_LIST, ...REGIONAL_MARKETS]) {
      for (const loc of locales) pushUrl(`/${loc}/applications/${app.slug}`);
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
