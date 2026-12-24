export type LocalizedMap = Record<string, string>;

export interface CmsLanguage {
  _id: string;
  code: string;
  name: string;
  nativeName: string;
  dir: 'ltr' | 'rtl';
  flag?: string;
  enabled: boolean;
  isDefault: boolean;
  order: number;
}

export interface CmsSeo {
  title?: LocalizedMap;
  description?: LocalizedMap;
  ogImage?: string;
  canonical?: string;
  noIndex?: boolean;
}

export interface CmsSection {
  id: string;
  type: string;
  order: number;
  visible: boolean;
  content: Record<string, unknown>;
  settings: Record<string, unknown>;
}

export interface CmsPage {
  _id: string;
  slug: string;
  title: LocalizedMap;
  sections: CmsSection[];
  seo?: CmsSeo;
}

export interface CmsCategory {
  _id: string;
  slug: string;
  name: LocalizedMap;
  intro: LocalizedMap;
  regionalParagraph: LocalizedMap;
  heroImage: string;
  heroImageAlt?: LocalizedMap;
  order: number;
  seo?: CmsSeo;
}

export interface CmsProduct {
  _id: string;
  slug: string;
  sku?: string;
  name: LocalizedMap;
  categories: Array<{ _id?: string; slug: string; name: LocalizedMap } | string>;
  applications: Array<{ _id?: string; slug: string; name: LocalizedMap; kind?: string } | string>;
  relatedProducts?: CmsProduct[];
  images: Array<{ url: string; alt?: LocalizedMap; kind?: string }>;
  attributes: Record<string, unknown>;
  description: LocalizedMap;
  whatsappTemplate?: LocalizedMap;
  seo?: CmsSeo;
}

export interface CmsFinishedProduct {
  _id: string;
  slug: string;
  name: LocalizedMap;
  intro: LocalizedMap;
  dimensions: LocalizedMap;
  fabricChoices: LocalizedMap;
  finishing: LocalizedMap;
  images?: Array<{ url: string; alt?: LocalizedMap }>;
  attributes?: Record<string, unknown>;
  seo?: CmsSeo;
}

export interface CmsApplication {
  _id: string;
  slug: string;
  kind: 'application' | 'region';
  name: LocalizedMap;
  intro: LocalizedMap;
  criteria: LocalizedMap;
  sections: Array<{ heading: LocalizedMap; body: LocalizedMap }>;
  heroImage?: string;
  heroImageAlt?: LocalizedMap;
  linkedProducts?: CmsProduct[];
  seo?: CmsSeo;
}

export interface CmsAttributeDefinition {
  _id: string;
  key: string;
  label: LocalizedMap;
  type: 'text' | 'number' | 'select' | 'multiselect' | 'boolean';
  unit?: string;
  options?: Array<{ value: string; label: LocalizedMap }>;
  filterable: boolean;
  showOnCard: boolean;
  order: number;
}

export interface CmsFormField {
  id: string;
  name: string;
  type: 'text' | 'email' | 'tel' | 'number' | 'textarea' | 'select' | 'multiselect' | 'checkbox' | 'file';
  label: LocalizedMap;
  placeholder?: LocalizedMap;
  helpText?: LocalizedMap;
  required: boolean;
  validation?: {
    minLength?: number;
    maxLength?: number;
    pattern?: string;
    maxFileMb?: number;
    allowedExtensions?: string[];
  };
  options?: Array<{ value: string; label: LocalizedMap }>;
  conditional?: { field: string; equals: string } | null;
  width?: 'full' | 'half';
  order: number;
  visible: boolean;
}

export interface CmsFormDefinition {
  _id: string;
  slug: string;
  name: LocalizedMap;
  description: LocalizedMap;
  submitLabel: LocalizedMap;
  successMessage: LocalizedMap;
  redirectUrl?: string;
  fields: CmsFormField[];
}

export interface NavItemNode {
  id: string;
  label: LocalizedMap;
  href: string;
  type: string;
  openInNewTab?: boolean;
  visible: boolean;
  order: number;
  children?: NavItemNode[];
}

export interface FooterColumn {
  id: string;
  title: LocalizedMap;
  order: number;
  items: NavItemNode[];
}

export interface CmsNavigation {
  location: 'header' | 'footer' | 'mobile';
  items: NavItemNode[];
  columns: FooterColumn[];
}

export interface BootstrapPayload {
  locale: string;
  fallbackLocale: string;
  activeLanguage: CmsLanguage | null;
  languages: CmsLanguage[];
  settings: Record<string, unknown>;
  settingsByGroup: Record<string, Record<string, unknown>>;
  translations: Record<string, string>;
  navigation: Record<string, CmsNavigation>;
  categories: CmsCategory[];
  finishedProducts: CmsFinishedProduct[];
  applications: CmsApplication[];
  certifications: Array<{ _id: string; name: LocalizedMap; issuer: string; certificateNo: string; imageUrl: string }>;
  enquiryForm: CmsFormDefinition | null;
}

export function getApiBaseUrl(): string {
  const raw = process.env.NEXT_PUBLIC_API_URL || '';
  return raw.replace(/\/+$/, '');
}

export function getMediaBaseUrl(): string {
  return getApiBaseUrl().replace(/\/api(\/v1)?$/, '');
}

export function resolveMediaUrl(url: string | undefined): string {
  if (!url) return '';
  if (url.startsWith('http://') || url.startsWith('https://') || url.startsWith('data:')) return url;
  if (url.startsWith('/uploads/')) {
    const base = getMediaBaseUrl();
    return base ? `${base}${url}` : url;
  }
  return url;
}

export async function fetchPublic<T>(
  path: string,
  tags: string[] = ['bootstrap'],
  noStore = false
): Promise<T | null> {
  const base = getApiBaseUrl();
  if (!base) return null;
  const normalizedBase = base.endsWith('/v1') ? base : `${base}/v1`;
  try {
    const res = await fetch(
      `${normalizedBase}/public${path}`,
      noStore ? { cache: 'no-store' } : { next: { revalidate: 60, tags } }
    );
    if (!res.ok) return null;
    return (await res.json()) as T;
  } catch {
    return null;
  }
}

export async function fetchBootstrap(locale: string, noStore = false): Promise<BootstrapPayload | null> {
  return fetchPublic<BootstrapPayload>(`/bootstrap?locale=${encodeURIComponent(locale)}`, ['bootstrap'], noStore);
}

export function pickLoc(
  map: LocalizedMap | unknown,
  locale: string,
  _fallbackLocale = ''
): string {
  if (!map || typeof map !== 'object' || !locale) return '';
  const rec = map as Record<string, string>;
  const val = rec[locale];
  return typeof val === 'string' ? val.trim() : '';
}

export function tr(translations: Record<string, string> | undefined, key: string): string {
  if (!translations) return '';
  return translations[key] || '';
}

export function stripHtml(html: string | undefined): string {
  if (!html) return '';
  return html.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim();
}

export function sanitizeHtml(html: string | undefined): string {
  if (!html) return '';
  return html
    .replace(/<script[\s\S]*?>[\s\S]*?<\/script>/gi, '')
    .replace(/<iframe[\s\S]*?>[\s\S]*?<\/iframe>/gi, '')
    .replace(/\son\w+\s*=\s*(['"]).*?\1/gi, '')
    .replace(/javascript:/gi, '');
}

export function settingStr(
  settings: Record<string, unknown> | undefined,
  key: string,
  locale = 'en'
): string {
  if (!settings) return '';
  const v = settings[key];
  if (v === undefined || v === null) return '';
  if (typeof v === 'string') return v;
  if (typeof v === 'number' || typeof v === 'boolean') return String(v);
  if (typeof v === 'object') {
    return pickLoc(v, locale);
  }
  return '';
}
