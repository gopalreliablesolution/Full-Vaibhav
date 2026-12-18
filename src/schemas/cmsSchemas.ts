import { z } from 'zod';

const localizedMapSchema = z.record(z.string(), z.string()).default({});
const publishStatusSchema = z.enum(['draft', 'published']).default('published');
const seoSchema = z
  .object({
    title: localizedMapSchema,
    description: localizedMapSchema,
    ogImage: z.string().optional().default(''),
    canonical: z.string().optional().default(''),
    noIndex: z.boolean().optional().default(false),
  })
  .default({ title: {}, description: {} });

export const languageSchema = z.object({
  code: z.string().min(2).max(10).toLowerCase(),
  name: z.string().min(1).max(80),
  nativeName: z.string().min(1).max(80),
  dir: z.enum(['ltr', 'rtl']).default('ltr'),
  flag: z.string().max(16).optional().default(''),
  enabled: z.boolean().default(true),
  isDefault: z.boolean().default(false),
  order: z.coerce.number().int().default(0),
});

export const translationSchema = z.object({
  namespace: z.string().min(1).max(60).default('common'),
  key: z.string().min(1).max(120),
  fullKey: z.string().min(1).max(180).optional(),
  values: localizedMapSchema,
  status: z.record(z.string(), z.enum(['missing', 'draft', 'reviewed', 'approved'])).default({}),
});

export const navigationSchema = z.object({
  location: z.enum(['header', 'footer', 'mobile']),
  items: z.array(z.record(z.string(), z.unknown())).default([]),
  columns: z.array(z.record(z.string(), z.unknown())).default([]),
});

export const sectionTypeSchema = z.object({
  type: z.string().min(1).max(60),
  name: z.string().min(1).max(100),
  description: z.string().max(300).optional().default(''),
  fieldsSchema: z.array(z.record(z.string(), z.unknown())).default([]),
  settingsSchema: z.array(z.record(z.string(), z.unknown())).default([]),
});

export const pageSchema = z.object({
  slug: z.string().min(1).max(120).toLowerCase(),
  title: localizedMapSchema,
  sections: z
    .array(
      z.object({
        id: z.string().min(1),
        type: z.string().min(1),
        order: z.coerce.number().int().default(0),
        visible: z.boolean().default(true),
        scheduledAt: z.string().datetime().nullable().optional(),
        content: z.record(z.string(), z.unknown()).default({}),
        settings: z.record(z.string(), z.unknown()).default({}),
      })
    )
    .default([]),
  status: publishStatusSchema,
  publishedAt: z.string().datetime().nullable().optional(),
  scheduledAt: z.string().datetime().nullable().optional(),
  seo: seoSchema,
});

export const attributeDefinitionSchema = z.object({
  key: z.string().min(1).max(60),
  label: localizedMapSchema,
  type: z.enum(['text', 'number', 'select', 'multiselect', 'boolean']).default('text'),
  unit: z.string().max(30).optional().default(''),
  options: z
    .array(
      z.object({
        value: z.string().min(1),
        label: localizedMapSchema,
      })
    )
    .default([]),
  filterable: z.boolean().default(true),
  showOnCard: z.boolean().default(false),
  required: z.boolean().default(false),
  order: z.coerce.number().int().default(0),
});

export const categorySchema = z.object({
  slug: z.string().min(1).max(120).toLowerCase(),
  localizedSlugs: localizedMapSchema.optional(),
  name: localizedMapSchema,
  intro: localizedMapSchema,
  regionalParagraph: localizedMapSchema,
  heroImage: z.string().optional().default(''),
  heroImageAlt: localizedMapSchema,
  order: z.coerce.number().int().default(0),
  status: publishStatusSchema,
  scheduledAt: z.string().datetime().nullable().optional(),
  translationStatus: z.record(z.string(), z.enum(['missing', 'draft', 'reviewed', 'approved'])).default({}),
  seo: seoSchema,
});

export const productSchema = z.object({
  slug: z.string().min(1).max(160).toLowerCase(),
  sku: z.string().max(80).optional().default(''),
  name: localizedMapSchema,
  categories: z.array(z.string()).default([]),
  applications: z.array(z.string()).default([]),
  relatedProducts: z.array(z.string()).default([]),
  images: z
    .array(
      z.object({
        url: z.string().min(1),
        alt: localizedMapSchema,
        kind: z.enum(['product', 'texture', 'drape']).default('product'),
      })
    )
    .default([]),
  attributes: z.record(z.string(), z.unknown()).default({}),
  description: localizedMapSchema,
  whatsappTemplate: localizedMapSchema.optional(),
  status: publishStatusSchema,
  scheduledAt: z.string().datetime().nullable().optional(),
  translationStatus: z.record(z.string(), z.enum(['missing', 'draft', 'reviewed', 'approved'])).default({}),
  order: z.coerce.number().int().default(0),
  seo: seoSchema,
});

export const finishedProductSchema = z.object({
  slug: z.string().min(1).max(160).toLowerCase(),
  name: localizedMapSchema,
  intro: localizedMapSchema,
  dimensions: localizedMapSchema,
  fabricChoices: localizedMapSchema,
  finishing: localizedMapSchema,
  images: z.array(z.object({ url: z.string().min(1), alt: localizedMapSchema })).default([]),
  attributes: z.record(z.string(), z.unknown()).default({}),
  status: publishStatusSchema,
  scheduledAt: z.string().datetime().nullable().optional(),
  order: z.coerce.number().int().default(0),
  seo: seoSchema,
});

export const applicationSchema = z.object({
  slug: z.string().min(1).max(160).toLowerCase(),
  kind: z.enum(['application', 'region']).default('application'),
  name: localizedMapSchema,
  intro: localizedMapSchema,
  criteria: localizedMapSchema,
  sections: z.array(z.object({ heading: localizedMapSchema, body: localizedMapSchema })).default([]),
  heroImage: z.string().optional().default(''),
  heroImageAlt: localizedMapSchema,
  linkedProducts: z.array(z.string()).default([]),
  status: publishStatusSchema,
  scheduledAt: z.string().datetime().nullable().optional(),
  order: z.coerce.number().int().default(0),
  seo: seoSchema,
});

export const certificationSchema = z.object({
  name: localizedMapSchema,
  issuer: z.string().max(160).optional().default(''),
  certificateNo: z.string().max(120).optional().default(''),
  imageUrl: z.string().optional().default(''),
  proofVerified: z.boolean().default(false),
  visible: z.boolean().default(false),
  order: z.coerce.number().int().default(0),
});

export const formDefinitionSchema = z.object({
  slug: z.string().min(1).max(100).toLowerCase(),
  name: localizedMapSchema,
  description: localizedMapSchema,
  submitLabel: localizedMapSchema,
  successMessage: localizedMapSchema,
  redirectUrl: z.string().max(300).optional().default(''),
  fields: z.array(z.record(z.string(), z.unknown())).default([]),
  isActive: z.boolean().default(true),
});

export const enquiryStatusSchema = z.object({
  key: z.string().min(1).max(40).toLowerCase(),
  label: localizedMapSchema,
  color: z.string().regex(/^#[0-9a-fA-F]{3,8}$/).optional().default(''),
  order: z.coerce.number().int().default(0),
  isDefault: z.boolean().default(false),
  isTerminal: z.boolean().default(false),
});

export const emailTemplateSchema = z.object({
  key: z.string().min(1).max(80).toLowerCase(),
  name: z.string().min(1).max(120),
  description: z.string().max(300).optional().default(''),
  subject: localizedMapSchema,
  bodyHtml: localizedMapSchema,
  variables: z.array(z.string()).default([]),
  enabled: z.boolean().default(true),
});

export const emailRuleSchema = z.object({
  name: z.string().min(1).max(120),
  event: z.enum(['form_submitted', 'status_changed']).default('form_submitted'),
  formSlug: z.string().max(100).optional().default(''),
  templateKey: z.string().min(1).max(80),
  fromAddress: z.string().max(180).optional().default(''),
  replyTo: z.string().max(180).optional().default(''),
  recipients: z.array(z.string().email()).default([]),
  sendToSubmitter: z.boolean().default(false),
  submitterEmailField: z.string().max(60).optional().default('email'),
  enabled: z.boolean().default(true),
  order: z.coerce.number().int().default(0),
});

export const redirectSchema = z.object({
  fromPath: z.string().min(1).max(300),
  toPath: z.string().max(300).optional().default(''),
  statusCode: z.coerce.number().refine((v) => v === 301 || v === 302 || v === 410, 'Invalid status code').default(301),
  isActive: z.boolean().default(true),
});

export const roleSchema = z.object({
  key: z.string().min(1).max(40).toLowerCase(),
  name: z.string().min(1).max(80),
  description: z.string().max(240).optional().default(''),
  isSystem: z.boolean().optional().default(false),
  permissions: z
    .array(
      z.object({
        resource: z.string().min(1),
        actions: z.array(z.enum(['read', 'create', 'update', 'delete', 'publish', 'export'])),
      })
    )
    .default([]),
});

export const userWriteSchema = z.object({
  name: z.string().min(1).max(120),
  email: z.string().email().toLowerCase(),
  password: z.string().min(8).optional(),
  roleKey: z.string().min(1).max(40).toLowerCase(),
  isActive: z.boolean().default(true),
});

export const settingWriteSchema = z.object({
  group: z.string().min(1).max(60).toLowerCase(),
  key: z.string().min(1).max(120),
  label: z.string().min(1).max(120),
  description: z.string().max(300).optional().default(''),
  valueType: z.enum(['string', 'number', 'boolean', 'json', 'color', 'image', 'richtext']).default('string'),
  value: z.unknown(),
  isSecret: z.boolean().default(false),
  isPublic: z.boolean().default(true),
  order: z.coerce.number().int().default(0),
});

export interface AdminFieldDescriptor {
  name: string;
  label: string;
  type: 'text' | 'number' | 'boolean' | 'select' | 'localized' | 'json' | 'image' | 'color';
  required?: boolean;
  options?: string[];
}

export const ADMIN_RESOURCE_SCHEMAS: Record<string, { title: string; fields: AdminFieldDescriptor[] }> = {
  categories: {
    title: 'Fabric Categories',
    fields: [
      { name: 'name', label: 'Category Name', type: 'localized', required: true },
      { name: 'slug', label: 'URL Slug', type: 'text', required: true },
      { name: 'heroImage', label: 'Category Photo', type: 'image' },
      { name: 'intro', label: 'Short Introduction', type: 'localized' },
      { name: 'regionalParagraph', label: 'Regional Market Notes', type: 'localized' },
      { name: 'order', label: 'Display Order', type: 'number' },
      { name: 'status', label: 'Visibility Status', type: 'select', options: ['published', 'draft'] },
    ],
  },
  products: {
    title: 'Fabric Products',
    fields: [
      { name: 'name', label: 'Product Name', type: 'localized', required: true },
      { name: 'slug', label: 'URL Slug', type: 'text', required: true },
      { name: 'categories', label: 'Fabric Category', type: 'select' },
      { name: 'applications', label: 'Target Markets & Applications', type: 'select' },
      { name: 'sku', label: 'SKU / Item Code', type: 'text' },
      { name: 'images', label: 'Product Photos', type: 'json' },
      { name: 'description', label: 'Description', type: 'localized' },
      { name: 'attributes', label: 'Technical Specifications', type: 'json' },
      { name: 'order', label: 'Display Order', type: 'number' },
      { name: 'status', label: 'Visibility Status', type: 'select', options: ['published', 'draft'] },
    ],
  },
  'finished-products': {
    title: 'Finished Textile Products',
    fields: [
      { name: 'name', label: 'Product Line Name', type: 'localized', required: true },
      { name: 'slug', label: 'URL Slug', type: 'text', required: true },
      { name: 'images', label: 'Product Photos', type: 'json' },
      { name: 'intro', label: 'Introduction', type: 'localized' },
      { name: 'dimensions', label: 'Dimensions', type: 'localized' },
      { name: 'fabricChoices', label: 'Fabric Choices', type: 'localized' },
      { name: 'finishing', label: 'Finishing Options', type: 'localized' },
      { name: 'order', label: 'Display Order', type: 'number' },
      { name: 'status', label: 'Visibility Status', type: 'select', options: ['published', 'draft'] },
    ],
  },
  applications: {
    title: 'Markets & Applications',
    fields: [
      { name: 'name', label: 'Title', type: 'localized', required: true },
      { name: 'slug', label: 'URL Slug', type: 'text', required: true },
      { name: 'kind', label: 'Type', type: 'select', options: ['application', 'region'] },
      { name: 'heroImage', label: 'Cover Photo', type: 'image' },
      { name: 'intro', label: 'Summary / Intro', type: 'localized' },
      { name: 'criteria', label: 'Selection Criteria', type: 'localized' },
      { name: 'order', label: 'Display Order', type: 'number' },
      { name: 'status', label: 'Visibility Status', type: 'select', options: ['published', 'draft'] },
    ],
  },
  attributes: {
    title: 'Product Specs (Attributes)',
    fields: [
      { name: 'label', label: 'Spec Name (e.g. GSM, Width)', type: 'localized', required: true },
      { name: 'key', label: 'Spec Key (e.g. gsm)', type: 'text', required: true },
      { name: 'type', label: 'Input Type', type: 'select', options: ['text', 'number', 'select', 'multiselect', 'boolean'] },
      { name: 'unit', label: 'Unit (e.g. GSM, inches)', type: 'text' },
      { name: 'options', label: 'Dropdown Options', type: 'json' },
      { name: 'filterable', label: 'Show in Catalogue Filters', type: 'boolean' },
      { name: 'showOnCard', label: 'Show on Product Card', type: 'boolean' },
      { name: 'order', label: 'Display Order', type: 'number' },
    ],
  },
  languages: {
    title: 'Languages',
    fields: [
      { name: 'code', label: 'Locale Code', type: 'text', required: true },
      { name: 'name', label: 'Name', type: 'text', required: true },
      { name: 'nativeName', label: 'Native Name', type: 'text', required: true },
      { name: 'dir', label: 'Direction', type: 'select', options: ['ltr', 'rtl'] },
      { name: 'flag', label: 'Flag', type: 'text' },
      { name: 'enabled', label: 'Enabled', type: 'boolean' },
      { name: 'isDefault', label: 'Default', type: 'boolean' },
      { name: 'order', label: 'Order', type: 'number' },
    ],
  },
  translations: {
    title: 'Translations',
    fields: [
      { name: 'namespace', label: 'Namespace', type: 'text', required: true },
      { name: 'key', label: 'Key', type: 'text', required: true },
      { name: 'values', label: 'Values', type: 'localized' },
    ],
  },
  'enquiry-statuses': {
    title: 'Enquiry Statuses',
    fields: [
      { name: 'key', label: 'Key', type: 'text', required: true },
      { name: 'label', label: 'Label', type: 'localized', required: true },
      { name: 'color', label: 'Badge Color', type: 'color' },
      { name: 'order', label: 'Order', type: 'number' },
      { name: 'isDefault', label: 'Default', type: 'boolean' },
      { name: 'isTerminal', label: 'Terminal', type: 'boolean' },
    ],
  },
  'email-templates': {
    title: 'Email Templates',
    fields: [
      { name: 'key', label: 'Template Key', type: 'text', required: true },
      { name: 'name', label: 'Name', type: 'text', required: true },
      { name: 'subject', label: 'Subject', type: 'localized' },
      { name: 'bodyHtml', label: 'HTML Body', type: 'localized' },
      { name: 'enabled', label: 'Enabled', type: 'boolean' },
    ],
  },
  'email-rules': {
    title: 'Email Rules',
    fields: [
      { name: 'name', label: 'Rule Name', type: 'text', required: true },
      { name: 'event', label: 'Event', type: 'select', options: ['form_submitted', 'status_changed'] },
      { name: 'formSlug', label: 'Form Slug', type: 'text' },
      { name: 'templateKey', label: 'Template Key', type: 'text', required: true },
      { name: 'recipients', label: 'Recipients (JSON)', type: 'json' },
      { name: 'sendToSubmitter', label: 'Send to Submitter', type: 'boolean' },
      { name: 'enabled', label: 'Enabled', type: 'boolean' },
    ],
  },
  redirects: {
    title: 'URL Redirects',
    fields: [
      { name: 'fromPath', label: 'From Path', type: 'text', required: true },
      { name: 'toPath', label: 'To Path', type: 'text' },
      { name: 'statusCode', label: 'Status Code', type: 'select', options: ['301', '302', '410'] },
      { name: 'isActive', label: 'Active', type: 'boolean' },
    ],
  },
  certifications: {
    title: 'Certifications',
    fields: [
      { name: 'name', label: 'Name', type: 'localized', required: true },
      { name: 'issuer', label: 'Issuer', type: 'text' },
      { name: 'certificateNo', label: 'Certificate No', type: 'text' },
      { name: 'imageUrl', label: 'Document/Image', type: 'image' },
      { name: 'proofVerified', label: 'Proof Verified', type: 'boolean' },
      { name: 'visible', label: 'Visible', type: 'boolean' },
      { name: 'order', label: 'Order', type: 'number' },
    ],
  },
};
