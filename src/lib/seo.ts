import type { Metadata } from 'next';
import { Locale, SUPPORTED_LOCALES } from './i18n';

const ENV_SITE_URL = (process.env.NEXT_PUBLIC_SITE_URL || '').replace(/\/$/, '');
const SITE_URL =
  ENV_SITE_URL && !ENV_SITE_URL.includes('full-vaibhav.vercel.app')
    ? ENV_SITE_URL
    : 'https://vaibhav-silks.vercel.app';

export function buildMetadata(params: {
  title?: string;
  description?: string;
  ogImage?: string;
  locale: Locale;
  path: string;
  approvedLocales?: Locale[];
  noIndex?: boolean;
}): Metadata {
  const cleanPath = params.path.startsWith('/') ? params.path : `/${params.path}`;
  const suffix = cleanPath === '/' ? '' : cleanPath;
  const canonical = `${SITE_URL}/${params.locale}${suffix}`;
  const approved = params.approvedLocales || [...SUPPORTED_LOCALES];

  const languages: Record<string, string> = {};
  for (const loc of approved) {
    languages[loc] = `${SITE_URL}/${loc}${suffix}`;
  }
  languages['x-default'] = `${SITE_URL}/en${suffix}`;

  return {
    ...(params.title ? { title: params.title } : {}),
    ...(params.description ? { description: params.description } : {}),
    alternates: {
      canonical,
      languages,
    },
    robots: params.noIndex ? { index: false, follow: false } : { index: true, follow: true },
    openGraph: {
      ...(params.title ? { title: params.title } : {}),
      ...(params.description ? { description: params.description } : {}),
      ...(params.ogImage ? { images: [{ url: params.ogImage }] } : {}),
      url: canonical,
      type: 'website',
    },
  };
}

export function buildOrganizationJsonLd() {
  return {
    '@context': 'https://schema.org',
    '@type': 'Organization',
    name: 'Vaibhav Silks',
    url: SITE_URL,
    foundingDate: '1990',
    email: 'sales@vaibhavsilks.com',
    telephone: '+918000123187',
    address: {
      '@type': 'PostalAddress',
      streetAddress: '580-581, Upper Ground Floor, Jash Textile Market, Ring Road',
      addressLocality: 'Surat',
      addressRegion: 'Gujarat',
      postalCode: '395002',
      addressCountry: 'IN',
    },
  };
}

export function buildProductJsonLd(params: {
  name: string;
  description: string;
  url: string;
  image?: string;
}) {
  // Strictly NO offers, price, availability, or aggregateRating (B2B non-retail rule)
  return {
    '@context': 'https://schema.org',
    '@type': 'Product',
    name: params.name,
    description: params.description,
    url: params.url,
    ...(params.image ? { image: params.image } : {}),
    brand: {
      '@type': 'Brand',
      name: 'Vaibhav Silks',
    },
  };
}

export function buildBreadcrumbJsonLd(items: Array<{ name: string; url: string }>) {
  return {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: items.map((item, idx) => ({
      '@type': 'ListItem',
      position: idx + 1,
      name: item.name,
      item: item.url,
    })),
  };
}
