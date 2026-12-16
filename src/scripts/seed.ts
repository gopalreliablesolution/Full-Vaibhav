import bcrypt from 'bcryptjs';
import mongoose from 'mongoose';
import { connectDatabase } from '../config/db';
import { logger } from '../config/logger';
import { Application } from '../models/Application';
import { AttributeDefinition } from '../models/AttributeDefinition';
import { Category } from '../models/Category';
import { EmailRule } from '../models/EmailRule';
import { EmailTemplate } from '../models/EmailTemplate';
import { EnquiryStatus } from '../models/EnquiryStatus';
import { FinishedProduct } from '../models/FinishedProduct';
import { FormDefinition } from '../models/FormDefinition';
import { Language } from '../models/Language';
import { Navigation } from '../models/Navigation';
import { Page } from '../models/Page';
import { Role } from '../models/Role';
import { Setting } from '../models/Setting';
import { Translation } from '../models/Translation';
import { User } from '../models/User';

const LANGUAGES = [
  { code: 'en', name: 'English', nativeName: 'English', dir: 'ltr', flag: 'GB', enabled: true, isDefault: true, order: 1 },
  { code: 'fr', name: 'French', nativeName: 'Français', dir: 'ltr', flag: 'FR', enabled: true, isDefault: false, order: 2 },
  { code: 'ar', name: 'Arabic', nativeName: 'العربية', dir: 'rtl', flag: 'AE', enabled: true, isDefault: false, order: 3 },
  { code: 'es', name: 'Spanish', nativeName: 'Español', dir: 'ltr', flag: 'ES', enabled: true, isDefault: false, order: 4 },
];

const CATEGORIES = [
  { slug: 'chiffon', name: { en: 'Chiffon Fabrics', fr: 'Tissus Mousseline', ar: 'أقمشة الشيفون', es: 'Tejidos de Gasa' }, intro: { en: 'Hi-Multi, Weightless, 60 Gram, Dani, Satin Chiffon & Nylon Chiffon qualities.' } },
  { slug: 'crepe', name: { en: 'Crepe Fabrics', fr: 'Tissus Crêpe', ar: 'أقمشة الكريب', es: 'Tejidos Crepé' }, intro: { en: 'American Crepe, French Crepe, Moss Crepe, Satin Crepe & Viscose Natural Crepe.' } },
  { slug: 'satin', name: { en: 'Satin Fabrics', fr: 'Tissus Satin', ar: 'أقمشة الساتان', es: 'Tejidos Satén' }, intro: { en: 'Japanese Satin Crepe, Moss Satin, Dull Satin & Plain Satin qualities.' } },
  { slug: 'georgette', name: { en: 'Georgette Fabrics', fr: 'Tissus Georgette', ar: 'أقمشة الجورجيت', es: 'Tejidos Georgette' }, intro: { en: 'Russian Georgette, Lion Georgette & 70x68 Georgette qualities.' } },
  { slug: 'voile', name: { en: 'Voile Fabrics', fr: 'Tissus Voile', ar: 'أقمشة الفوال', es: 'Tejidos Voile' }, intro: { en: 'Voile and Cotton Feel Voile qualities (synthetic woven construction).' } },
  { slug: 'metallic-jacquard', name: { en: 'Metallic Jacquard', fr: 'Jacquard Métallique', ar: 'جاكار معدني', es: 'Jacquard Metálico' }, intro: { en: 'Metallic Chiffon, Metallic Satin, Zari Roto & Lurex Jacquard.' } },
  { slug: 'self-jacquard', name: { en: 'Self Jacquard', fr: 'Jacquard Uni', ar: 'جاكار سادة', es: 'Jacquard Liso' }, intro: { en: 'Chiffon Jacquard, Chiffon Butti, Satin Jacquard & French Crepe Jacquard.' } },
  { slug: 'viscose-rayon', name: { en: 'Viscose / Rayon', fr: 'Viscose / Rayonne', ar: 'فيسكوز / رايون', es: 'Viscosa / Rayón' }, intro: { en: 'Spun viscose, natural crepe & digitally printed viscose/rayon qualities.' } },
  { slug: 'nylon', name: { en: 'Nylon Fabrics', fr: 'Tissus Nylon', ar: 'أقمشة النايلون', es: 'Tejidos Nailon' }, intro: { en: 'Nylon Chiffon & Nylon Chiffon Dupatta Fabric qualities.' } },
  { slug: 'dobby-chanderi', name: { en: 'Dobby & Chanderi', fr: 'Dobby & Chanderi', ar: 'دوبي وشانديري', es: 'Dobby y Chanderi' }, intro: { en: 'PV Dobby, PV Chanderi Dobby, Chanderi Chiffon & Tissue Chiffon.' } },
  { slug: 'slub-linen-look', name: { en: 'Slub & Linen-Look', fr: 'Slub & Aspect Lin', ar: 'سلاب ومظهر الكتان', es: 'Slub y Aspecto Lino' }, intro: { en: 'Linen Slub, Poly Linen Slub & Poly Linen woven qualities.' } },
  { slug: 'microfiber-roto', name: { en: 'Microfiber & Roto', fr: 'Microfibre & Roto', ar: 'مايكروفايبر وروتو', es: 'Microfibra y Roto' }, intro: { en: 'Micro Roto, Microfiber Lining, Lightweight, Heavyweight & Peached Finish.' } },
  { slug: 'uniform-fabrics', name: { en: 'Uniform Fabrics', fr: 'Tissus d’Uniforme', ar: 'أقمشة الزي الموحد', es: 'Tejidos de Uniforme' }, intro: { en: 'Georgette Uniform Dupatta, Micro Uniform Dupatta, Russian Georgette & Poly Crepe Uniform.' } },
];

const FINISHED = [
  { slug: 'scarves', name: { en: 'Scarves', fr: 'Foulards', ar: 'أوشحة', es: 'Pañuelos' } },
  { slug: 'hijabs', name: { en: 'Hijabs', fr: 'Hijabs', ar: 'حجاب', es: 'Hijabs' } },
  { slug: 'shaylas-sheilas', name: { en: 'Shaylas / Sheilas', fr: 'Shaylas', ar: 'شيلات', es: 'Shaylas' } },
  { slug: 'stoles', name: { en: 'Stoles', fr: 'Étoles', ar: 'شالات', es: 'Estolas' } },
  { slug: 'dupattas', name: { en: 'Dupattas', fr: 'Dupattas', ar: 'دوباتا', es: 'Dupattas' } },
  { slug: 'uniform-sarees', name: { en: 'Uniform Sarees', fr: 'Saris d’Uniforme', ar: 'ساري الزي الموحد', es: 'Saris de Uniforme' } },
  { slug: 'uniform-dupattas', name: { en: 'Uniform Dupattas', fr: 'Dupattas d’Uniforme', ar: 'دوباتا الزي الموحد', es: 'Dupattas de Uniforme' } },
];

const APPLICATIONS = [
  { slug: 'womens-apparel', kind: 'application', name: { en: "Women's Apparel" } },
  { slug: 'modest-fashion', kind: 'application', name: { en: 'Modest Fashion' } },
  { slug: 'traditional-ethnic-wear', kind: 'application', name: { en: 'Traditional & Ethnic Wear' } },
  { slug: 'north-african-garments', kind: 'application', name: { en: 'North African Garments' } },
  { slug: 'african-wraps-headwear', kind: 'application', name: { en: 'African Wraps & Headwear' } },
  { slug: 'lingerie-nightwear', kind: 'application', name: { en: 'Lingerie & Nightwear' } },
  { slug: 'uniforms', kind: 'application', name: { en: 'Uniforms' } },
  { slug: 'garment-lining', kind: 'application', name: { en: 'Garment Lining' } },
  { slug: 'shirting', kind: 'application', name: { en: 'Shirting' } },
  { slug: 'decoration-events', kind: 'application', name: { en: 'Decoration & Events' } },
  { slug: 'embroidery-printing', kind: 'application', name: { en: 'Embroidery & Printing' } },
  { slug: 'north-african-traditional-wear-fabrics', kind: 'region', name: { en: 'North African Traditional Wear Fabrics' } },
  { slug: 'gulf-traditional-wear-fabrics', kind: 'region', name: { en: 'Gulf Traditional Wear & Modest Fashion Fabrics' } },
  { slug: 'west-african-clothing-fabrics', kind: 'region', name: { en: 'West African Traditional Clothing Fabrics' } },
  { slug: 'east-african-clothing-fabrics', kind: 'region', name: { en: 'East African Traditional Clothing Fabrics' } },
];

export async function runSeed() {
  await connectDatabase();

  // 1. Roles
  await Role.findOneAndUpdate(
    { key: 'super_admin' },
    {
      key: 'super_admin',
      name: 'Super Administrator',
      isSystem: true,
      permissions: [{ resource: '*', actions: ['read', 'create', 'update', 'delete', 'publish', 'export'] }],
    },
    { upsert: true }
  );
  await Role.findOneAndUpdate(
    { key: 'editor' },
    {
      key: 'editor',
      name: 'Content Editor',
      isSystem: true,
      permissions: [
        'categories', 'products', 'finished-products', 'applications', 'attributes',
        'pages', 'section-types', 'navigation', 'translations', 'media', 'certifications', 'dashboard',
      ].map((resource) => ({ resource, actions: ['read', 'create', 'update', 'publish'] })),
    },
    { upsert: true }
  );
  await Role.findOneAndUpdate(
    { key: 'sales' },
    {
      key: 'sales',
      name: 'Export Sales',
      isSystem: true,
      permissions: [
        { resource: 'dashboard', actions: ['read'] },
        { resource: 'submissions', actions: ['read', 'update', 'export'] },
      ],
    },
    { upsert: true }
  );

  // 2. Super Admin user from ENV (never hardcoded password)
  const adminEmail = process.env.SEED_ADMIN_EMAIL?.trim().toLowerCase();
  const adminPassword = process.env.SEED_ADMIN_PASSWORD;
  if (adminEmail && adminPassword) {
    const existing = await User.findOne({ email: adminEmail }).lean();
    if (!existing) {
      await User.create({
        name: process.env.SEED_ADMIN_NAME || 'Super Admin',
        email: adminEmail,
        passwordHash: await bcrypt.hash(adminPassword, 10),
        roleKey: 'super_admin',
        isActive: true,
      });
      logger.info({ email: adminEmail }, 'Created initial super_admin user');
    }
  }

  // 3. Languages
  for (const lang of LANGUAGES) {
    await Language.findOneAndUpdate({ code: lang.code }, lang, { upsert: true });
  }

  // 4. Settings (Brand, Theme, Contact, SMTP, SEO, Analytics, Legal)
  const settings = [
    { group: 'brand', key: 'brand.name', label: 'Company Name', valueType: 'string', value: 'Vaibhav Silks', isPublic: true, isSecret: false, order: 1 },
    { group: 'brand', key: 'brand.foundingYear', label: 'Founding Year', valueType: 'string', value: '1990', isPublic: true, isSecret: false, order: 2 },
    { group: 'brand', key: 'brand.tagline', label: 'Tagline', valueType: 'json', value: { en: 'Woven Fabric Manufacturer & Exporter since 1990.', fr: 'Fabricant & exportateur de tissus tissés depuis 1990.', ar: 'الشركة المصنعة والمصدرة للأقمشة المنسوجة منذ عام 1990.', es: 'Fabricante y exportador de tejidos desde 1990.' }, isPublic: true, isSecret: false, order: 3 },
    { group: 'brand', key: 'brand.logoUrl', label: 'Logo URL (Light)', valueType: 'image', value: '', isPublic: true, isSecret: false, order: 4 },
    { group: 'brand', key: 'brand.logoDarkUrl', label: 'Logo URL (Dark)', valueType: 'image', value: '', isPublic: true, isSecret: false, order: 5 },
    { group: 'brand', key: 'brand.faviconUrl', label: 'Favicon URL', valueType: 'image', value: '/favicon.svg', isPublic: true, isSecret: false, order: 6 },
    { group: 'brand', key: 'nav.ctaHref', label: 'Header CTA Route', valueType: 'string', value: '/request-a-quote', isPublic: true, isSecret: false, order: 7 },
    { group: 'theme', key: 'theme.primary', label: 'Primary Color', valueType: 'color', value: '#0072BC', isPublic: true, isSecret: false, order: 1 },
    { group: 'theme', key: 'theme.primaryHover', label: 'Primary Hover Color', valueType: 'color', value: '#005B96', isPublic: true, isSecret: false, order: 2 },
    { group: 'theme', key: 'theme.dark', label: 'Dark Navy Color', valueType: 'color', value: '#0B2A4A', isPublic: true, isSecret: false, order: 3 },
    { group: 'theme', key: 'theme.accent', label: 'Accent Color', valueType: 'color', value: '#E8821E', isPublic: true, isSecret: false, order: 4 },
    { group: 'theme', key: 'theme.whatsapp', label: 'WhatsApp Color', valueType: 'color', value: '#25D366', isPublic: true, isSecret: false, order: 5 },
    { group: 'theme', key: 'theme.bgBase', label: 'Base Background', valueType: 'color', value: '#FFFFFF', isPublic: true, isSecret: false, order: 6 },
    { group: 'theme', key: 'theme.bgSurface', label: 'Surface Background', valueType: 'color', value: '#F8FAFC', isPublic: true, isSecret: false, order: 7 },
    { group: 'theme', key: 'theme.textPrimary', label: 'Primary Text', valueType: 'color', value: '#0F172A', isPublic: true, isSecret: false, order: 8 },
    { group: 'theme', key: 'theme.textSecondary', label: 'Secondary Text', valueType: 'color', value: '#475569', isPublic: true, isSecret: false, order: 9 },
    { group: 'theme', key: 'theme.borderSubtle', label: 'Border Color', valueType: 'color', value: '#E2E8F0', isPublic: true, isSecret: false, order: 10 },
    { group: 'contact', key: 'contact.address', label: 'Office Address', valueType: 'json', value: { en: '580–581, Upper Ground Floor, Jash Textile Market, Ring Road, Surat – 395002, Gujarat, India' }, isPublic: true, isSecret: false, order: 1 },
    { group: 'contact', key: 'contact.city', label: 'City', valueType: 'string', value: 'Surat', isPublic: true, isSecret: false, order: 2 },
    { group: 'contact', key: 'contact.region', label: 'State/Region', valueType: 'string', value: 'Gujarat', isPublic: true, isSecret: false, order: 3 },
    { group: 'contact', key: 'contact.postalCode', label: 'Postal Code', valueType: 'string', value: '395002', isPublic: true, isSecret: false, order: 4 },
    { group: 'contact', key: 'contact.country', label: 'Country', valueType: 'string', value: 'IN', isPublic: true, isSecret: false, order: 5 },
    { group: 'contact', key: 'contact.phonePrimary', label: 'Phone', valueType: 'string', value: '+91 8000123187', isPublic: true, isSecret: false, order: 6 },
    { group: 'contact', key: 'contact.whatsappNumber', label: 'WhatsApp Number', valueType: 'string', value: '+918000123187', isPublic: true, isSecret: false, order: 7 },
    { group: 'contact', key: 'contact.whatsappDefaultMessage', label: 'WhatsApp Prefill', valueType: 'json', value: { en: 'Hello Vaibhav Silks, I would like a bulk quotation for' }, isPublic: true, isSecret: false, order: 8 },
    { group: 'contact', key: 'contact.emailSales', label: 'Sales Email', valueType: 'string', value: 'sales@vaibhavsilks.com', isPublic: true, isSecret: false, order: 9 },
    { group: 'contact', key: 'contact.mapEmbedUrl', label: 'Google Maps Embed URL', valueType: 'string', value: 'https://maps.google.com/maps?q=Jash+Textile+Market,+Ring+Road,+Surat,+Gujarat+395002&t=&z=15&ie=UTF8&iwloc=&output=embed', isPublic: true, isSecret: false, order: 10 },
    { group: 'legal', key: 'legal.copyright', label: 'Copyright Notice', valueType: 'json', value: { en: 'Copyright © 2026 Vaibhav Silks. All rights reserved.' }, isPublic: true, isSecret: false, order: 1 },
    { group: 'smtp', key: 'smtp.host', label: 'SMTP Host', valueType: 'string', value: '', isPublic: false, isSecret: false, order: 1 },
    { group: 'smtp', key: 'smtp.port', label: 'SMTP Port', valueType: 'number', value: 587, isPublic: false, isSecret: false, order: 2 },
    { group: 'smtp', key: 'smtp.secure', label: 'SMTP Secure (TLS)', valueType: 'boolean', value: false, isPublic: false, isSecret: false, order: 3 },
    { group: 'smtp', key: 'smtp.user', label: 'SMTP Username', valueType: 'string', value: '', isPublic: false, isSecret: false, order: 4 },
    { group: 'smtp', key: 'smtp.pass', label: 'SMTP Password', valueType: 'string', value: '', isPublic: false, isSecret: true, order: 5 },
    { group: 'smtp', key: 'smtp.from', label: 'Sender Email', valueType: 'string', value: 'info@vaibhavsilks.com', isPublic: false, isSecret: false, order: 6 },
    { group: 'smtp', key: 'smtp.replyTo', label: 'Reply-To Email', valueType: 'string', value: 'sales@vaibhavsilks.com', isPublic: false, isSecret: false, order: 7 },
    { group: 'seo', key: 'seo.siteUrl', label: 'Canonical Site URL', valueType: 'string', value: 'https://www.vaibhavsilks.com', isPublic: true, isSecret: false, order: 1 },
    { group: 'seo', key: 'seo.titleSuffix', label: 'SEO Title Suffix', valueType: 'string', value: '| Vaibhav Silks', isPublic: true, isSecret: false, order: 2 },
    { group: 'seo', key: 'seo.robotsTxt', label: 'Custom robots.txt', valueType: 'string', value: '', isPublic: true, isSecret: false, order: 3 },
    { group: 'analytics', key: 'analytics.ga4Id', label: 'GA4 Measurement ID', valueType: 'string', value: '', isPublic: true, isSecret: false, order: 1 },
    { group: 'analytics', key: 'analytics.gscTag', label: 'Search Console Verification', valueType: 'string', value: '', isPublic: true, isSecret: false, order: 2 },
    { group: 'analytics', key: 'analytics.eventLead', label: 'Lead Event Name', valueType: 'string', value: 'generate_lead', isPublic: true, isSecret: false, order: 3 },
    { group: 'analytics', key: 'analytics.eventWhatsapp', label: 'WhatsApp Event Name', valueType: 'string', value: 'whatsapp_click', isPublic: true, isSecret: false, order: 4 },
  ];

  for (const s of settings) {
    await Setting.findOneAndUpdate({ key: s.key }, s, { upsert: true });
  }

  // 5. Core UI Translations
  const translations = [
    { namespace: 'nav', key: 'cta', values: { en: 'Request a Quote', fr: 'Demander un Devis', ar: 'اطلب عرض سعر', es: 'Solicitar Cotización' } },
    { namespace: 'cta', key: 'sendEnquiry', values: { en: 'Send Bulk Enquiry', fr: 'Envoyer une Demande', ar: 'إرسال طلب جملة', es: 'Enviar Consulta' } },
    { namespace: 'cta', key: 'requestQuote', values: { en: 'Request a Quote', fr: 'Demander un Devis', ar: 'اطلب عرض سعر', es: 'Solicitar Cotización' } },
    { namespace: 'cta', key: 'whatsapp', values: { en: 'WhatsApp', fr: 'WhatsApp', ar: 'واتساب', es: 'WhatsApp' } },
    { namespace: 'fabrics', key: 'eyebrow', values: { en: '13 Core Categories', fr: '13 Catégories Principales', ar: '13 فئة أساسية', es: '13 Categorías' } },
    { namespace: 'fabrics', key: 'heading', values: { en: 'Woven Fabric Categories', fr: 'Catégories de Tissus Tissés', ar: 'فئات الأقمشة المنسوجة', es: 'Categorías de Tejidos' } },
    { namespace: 'fabrics', key: 'intro', values: { en: 'Polyester, viscose (rayon), nylon, and blended woven qualities manufactured in Surat for wholesale and export.' } },
    { namespace: 'finished', key: 'heading', values: { en: 'Finished Textile Products', fr: 'Produits Textiles Finis', ar: 'المنتجات النسيجية الجاهزة', es: 'Productos Textiles Terminados' } },
    { namespace: 'finished', key: 'intro', values: { en: 'Scarves, hijabs, Shaylas, stoles, dupattas, uniform sarees and uniform dupattas.' } },
    { namespace: 'applications', key: 'heading', values: { en: 'Applications & Regional Markets', fr: 'Applications & Marchés Régionaux', ar: 'التطبيقات والأسواق الإقليمية', es: 'Aplicaciones y Mercados Regionales' } },
    { namespace: 'applications', key: 'appsHeading', values: { en: 'Fabric Applications', fr: 'Applications Textiles', ar: 'تطبيقات الأقمشة', es: 'Aplicaciones Textiles' } },
    { namespace: 'applications', key: 'regionsHeading', values: { en: 'Regional Export Markets', fr: 'Marchés d’Exportation', ar: 'أسواق التصدير الإقليمية', es: 'Mercados Regionales' } },
    { namespace: 'form', key: 'required', values: { en: 'Required', fr: 'Requis', ar: 'مطلوب', es: 'Requerido' } },
    { namespace: 'form', key: 'submitting', values: { en: 'Submitting...', fr: 'Envoi...', ar: 'جارٍ الإرسال...', es: 'Enviando...' } },
    { namespace: 'thankYou', key: 'title', values: { en: 'Enquiry Received', fr: 'Demande Reçue', ar: 'تم استلام الطلب', es: 'Consulta Recibida' } },
    { namespace: 'thankYou', key: 'referenceLabel', values: { en: 'Reference:', fr: 'Référence :', ar: 'المرجع:', es: 'Referencia:' } },
    { namespace: 'thankYou', key: 'backHome', values: { en: 'Back to Home', fr: 'Retour à l’accueil', ar: 'العودة للرئيسية', es: 'Volver al Inicio' } },
    { namespace: 'notFound', key: 'title', values: { en: 'Page not found', fr: 'Page introuvable', ar: 'الصفحة غير موجودة', es: 'Página no encontrada' } },
    { namespace: 'notFound', key: 'cta', values: { en: 'Return Home', fr: 'Accueil', ar: 'الرئيسية', es: 'Inicio' } },
  ];

  for (const t of translations) {
    const fullKey = `${t.namespace}.${t.key}`;
    await Translation.findOneAndUpdate({ fullKey }, { ...t, fullKey }, { upsert: true });
  }

  // 6. Navigation
  await Navigation.findOneAndUpdate(
    { location: 'header' },
    {
      location: 'header',
      items: [
        { id: 'home', label: { en: 'Home', fr: 'Accueil', ar: 'الرئيسية', es: 'Inicio' }, href: '/', type: 'page', visible: true, order: 1 },
        { id: 'about', label: { en: 'About Us', fr: 'À Propos', ar: 'من نحن', es: 'Nosotros' }, href: '/about-us', type: 'page', visible: true, order: 2 },
        { id: 'fabrics', label: { en: 'Fabrics', fr: 'Tissus', ar: 'الأقمشة', es: 'Tejidos' }, href: '/fabrics', type: 'page', visible: true, order: 3 },
        { id: 'finished', label: { en: 'Finished Products', fr: 'Produits Finis', ar: 'المنتجات الجاهزة', es: 'Productos' }, href: '/finished-textile-products', type: 'page', visible: true, order: 4 },
        { id: 'apps', label: { en: 'Applications', fr: 'Applications', ar: 'التطبيقات', es: 'Aplicaciones' }, href: '/applications', type: 'page', visible: true, order: 5 },
        { id: 'export', label: { en: 'Export', fr: 'Exportation', ar: 'التصدير', es: 'Exportación' }, href: '/export', type: 'page', visible: true, order: 6 },
        { id: 'contact', label: { en: 'Contact', fr: 'Contact', ar: 'اتصل بنا', es: 'Contacto' }, href: '/contact-us', type: 'page', visible: true, order: 7 },
      ],
      columns: [],
    },
    { upsert: true }
  );

  await Navigation.findOneAndUpdate(
    { location: 'footer' },
    {
      location: 'footer',
      items: [],
      columns: [
        {
          id: 'col-1',
          title: { en: 'Catalogue & Company', fr: 'Catalogue & Entreprise', ar: 'الكتالوج والشركة', es: 'Catálogo y Empresa' },
          order: 1,
          items: [
            { id: 'f-fabrics', label: { en: 'Fabrics' }, href: '/fabrics', type: 'page', visible: true, order: 1 },
            { id: 'f-finished', label: { en: 'Finished Products' }, href: '/finished-textile-products', type: 'page', visible: true, order: 2 },
            { id: 'f-about', label: { en: 'About Us' }, href: '/about-us', type: 'page', visible: true, order: 3 },
            { id: 'f-export', label: { en: 'Export' }, href: '/export', type: 'page', visible: true, order: 4 },
          ],
        },
        {
          id: 'col-2',
          title: { en: 'Resources', fr: 'Ressources', ar: 'الموارد', es: 'Recursos' },
          order: 2,
          items: [
            { id: 'f-quote', label: { en: 'Request a Quote' }, href: '/request-a-quote', type: 'page', visible: true, order: 1 },
            { id: 'f-contact', label: { en: 'Contact Us' }, href: '/contact-us', type: 'page', visible: true, order: 2 },
            { id: 'f-privacy', label: { en: 'Privacy Policy' }, href: '/privacy-policy', type: 'page', visible: true, order: 3 },
            { id: 'f-terms', label: { en: 'Terms' }, href: '/terms', type: 'page', visible: true, order: 4 },
          ],
        },
      ],
    },
    { upsert: true }
  );

  // 7. AttributeDefinitions
  const attrs = [
    { key: 'composition', label: { en: 'Composition' }, type: 'text', unit: '', filterable: true, showOnCard: true, order: 1 },
    { key: 'gsm', label: { en: 'GSM' }, type: 'text', unit: 'GSM', filterable: true, showOnCard: true, order: 2 },
    { key: 'width', label: { en: 'Usable Width' }, type: 'text', unit: '', filterable: true, showOnCard: true, order: 3 },
    { key: 'weave', label: { en: 'Weave / Construction' }, type: 'text', unit: '', filterable: false, showOnCard: false, order: 4 },
    { key: 'finish', label: { en: 'Finish / Processing' }, type: 'text', unit: '', filterable: true, showOnCard: false, order: 5 },
    { key: 'colours', label: { en: 'Colour Availability' }, type: 'text', unit: '', filterable: false, showOnCard: false, order: 6 },
    { key: 'packing', label: { en: 'Packing' }, type: 'text', unit: '', filterable: false, showOnCard: false, order: 7 },
    { key: 'moq', label: { en: 'MOQ' }, type: 'text', unit: '', filterable: false, showOnCard: false, order: 8 },
  ];
  for (const a of attrs) {
    await AttributeDefinition.findOneAndUpdate({ key: a.key }, a, { upsert: true });
  }

  // 8. Categories, FinishedProducts, Applications
  for (let i = 0; i < CATEGORIES.length; i++) {
    await Category.findOneAndUpdate(
      { slug: CATEGORIES[i].slug },
      { ...CATEGORIES[i], order: i + 1, status: 'published' },
      { upsert: true }
    );
  }
  for (let i = 0; i < FINISHED.length; i++) {
    await FinishedProduct.findOneAndUpdate(
      { slug: FINISHED[i].slug },
      { ...FINISHED[i], order: i + 1, status: 'published' },
      { upsert: true }
    );
  }
  for (let i = 0; i < APPLICATIONS.length; i++) {
    await Application.findOneAndUpdate(
      { slug: APPLICATIONS[i].slug },
      { ...APPLICATIONS[i], order: i + 1, status: 'published' },
      { upsert: true }
    );
  }

  // 9. Pages
  const pages = [
    {
      slug: 'home',
      title: { en: 'Fabric Manufacturer & Exporter in India' },
      status: 'published',
      sections: [
        {
          id: 'home-hero',
          type: 'hero',
          order: 1,
          visible: true,
          content: {
            eyebrow: { en: 'Est. 1990 • Surat, India' },
            heading: { en: 'Woven Fabric Manufacturer & Exporter in India', fr: 'Fabricant & Exportateur de Tissus Tissés en Inde', ar: 'الشركة المصنعة والمصدرة للأقمشة المنسوجة في الهند', es: 'Fabricante y Exportador de Tejidos en India' },
            subheading: { en: 'Polyester, Viscose, Nylon & Blended Woven Fabrics for global importers and garment manufacturers.' },
            primaryCtaLabel: { en: 'Explore Fabrics' },
            primaryCtaHref: '/fabrics',
            secondaryCtaLabel: { en: 'Send Bulk Enquiry' },
            secondaryCtaHref: '/request-a-quote',
          },
          settings: {},
        },
        {
          id: 'home-stats',
          type: 'stats',
          order: 2,
          visible: true,
          content: {
            items: [
              { value: '1990', label: { en: 'Established in Surat, India' } },
              { value: '13', label: { en: 'Core Woven Fabric Categories' } },
              { value: '7', label: { en: 'Finished Textile Product Lines' } },
              { value: '20ft / 40ft', label: { en: 'Full-Container Export Supply' } },
            ],
          },
          settings: {},
        },
        {
          id: 'home-cats',
          type: 'category_grid',
          order: 3,
          visible: true,
          content: { heading: { en: 'Our Woven Fabric Range' }, subheading: { en: '13 specialized woven fabric categories manufactured for wholesale & export.' } },
          settings: {},
        },
        {
          id: 'home-finished',
          type: 'finished_grid',
          order: 4,
          visible: true,
          content: { heading: { en: 'Finished Textile Products' } },
          settings: {},
        },
        {
          id: 'home-cta',
          type: 'cta_band',
          order: 5,
          visible: true,
          content: {
            heading: { en: 'Need container-load specifications or shade cards?' },
            body: { en: 'Share your fabric quality, GSM, usable width, and destination port.' },
            ctaLabel: { en: 'Request Bulk Quote' },
            ctaHref: '/request-a-quote',
          },
          settings: {},
        },
      ],
    },
    {
      slug: 'about-us',
      title: { en: 'About Vaibhav Silks' },
      status: 'published',
      sections: [
        {
          id: 'about-main',
          type: 'rich_text',
          order: 1,
          visible: true,
          content: {
            eyebrow: { en: 'Est. 1990 • Surat, India' },
            heading: { en: 'About Vaibhav Silks' },
            body: { en: 'Established in 1990, Vaibhav Silks is a Surat-based manufacturer and exporter of woven fabrics specializing in polyester, viscose (rayon), nylon and blends. Inspection, cutting and packing are carried out at our own facility in Surat.' },
          },
          settings: {},
        },
      ],
    },
    {
      slug: 'export',
      title: { en: 'Bulk Fabric Exporter from India' },
      status: 'published',
      sections: [
        {
          id: 'export-main',
          type: 'rich_text',
          order: 1,
          visible: true,
          content: {
            eyebrow: { en: '20ft & 40ft Container Supply' },
            heading: { en: 'Bulk Fabric Exporter from India' },
            body: { en: 'International orders are primarily handled in full-container quantities (20-foot or 40-foot containers). Share your fabric specifications, colours, quantity and destination port for commercial terms.' },
          },
          settings: {},
        },
      ],
    },
    {
      slug: 'contact-us',
      title: { en: 'Contact Vaibhav Silks' },
      status: 'published',
      sections: [
        { id: 'contact-panel', type: 'contact_panel', order: 1, visible: true, content: {}, settings: {} },
      ],
    },
    { slug: 'catalogue', title: { en: 'Product Catalogue' }, status: 'published', sections: [{ id: 'cat-form', type: 'form_embed', order: 1, visible: true, content: {}, settings: {} }] },
    { slug: 'privacy-policy', title: { en: 'Privacy Policy' }, status: 'published', sections: [{ id: 'priv-text', type: 'rich_text', order: 1, visible: true, content: { heading: { en: 'Privacy Policy' }, body: { en: 'Business contact and enquiry details submitted through this website are used solely to respond to B2B quotation requests.' } }, settings: {} }] },
    { slug: 'terms', title: { en: 'Terms of Business' }, status: 'published', sections: [{ id: 'terms-text', type: 'rich_text', order: 1, visible: true, content: { heading: { en: 'Terms of Business' }, body: { en: 'All wholesale and international container orders are subject to written specification confirmation and commercial terms.' } }, settings: {} }] },
  ];

  for (const p of pages) {
    await Page.findOneAndUpdate({ slug: p.slug }, p, { upsert: true });
  }

  // 10. Dynamic B2B Form Definition
  await FormDefinition.findOneAndUpdate(
    { slug: 'b2b-enquiry' },
    {
      slug: 'b2b-enquiry',
      name: { en: 'Request a Bulk Quote', fr: 'Demander un Devis', ar: 'اطلب عرض سعر', es: 'Solicitar Cotización' },
      description: { en: 'Share your fabric quality, GSM, usable width, and destination port.' },
      submitLabel: { en: 'Submit B2B Enquiry', fr: 'Envoyer la Demande', ar: 'إرسال الطلب', es: 'Enviar Consulta' },
      successMessage: { en: 'Your B2B enquiry has been received.' },
      redirectUrl: '/request-a-quote/thank-you',
      isActive: true,
      fields: [
        { id: 'f1', name: 'companyName', type: 'text', label: { en: 'Company Name' }, required: true, width: 'half', order: 1, visible: true },
        { id: 'f2', name: 'contactPerson', type: 'text', label: { en: 'Contact Person' }, required: true, width: 'half', order: 2, visible: true },
        { id: 'f3', name: 'country', type: 'text', label: { en: 'Country' }, required: true, width: 'half', order: 3, visible: true },
        { id: 'f4', name: 'email', type: 'email', label: { en: 'Email Address' }, required: true, width: 'half', order: 4, visible: true },
        { id: 'f5', name: 'phoneWhatsapp', type: 'tel', label: { en: 'Phone / WhatsApp Number' }, required: false, width: 'half', order: 5, visible: true },
        {
          id: 'f6',
          name: 'businessType',
          type: 'select',
          label: { en: 'Business Type' },
          required: false,
          width: 'half',
          order: 6,
          visible: true,
          options: [
            { value: 'Importer', label: { en: 'Importer' } },
            { value: 'Wholesaler', label: { en: 'Wholesaler' } },
            { value: 'Distributor', label: { en: 'Distributor' } },
            { value: 'Garment Manufacturer', label: { en: 'Garment Manufacturer' } },
            { value: 'Other', label: { en: 'Other' } },
          ],
        },
        { id: 'f7', name: 'requiredFabricQuality', type: 'text', label: { en: 'Required Fabric Quality' }, required: true, width: 'half', order: 7, visible: true },
        { id: 'f8', name: 'requiredQuantity', type: 'text', label: { en: 'Required Quantity' }, required: true, width: 'half', order: 8, visible: true },
        { id: 'f9', name: 'gsm', type: 'text', label: { en: 'Fabric GSM' }, required: false, width: 'half', order: 9, visible: true },
        { id: 'f10', name: 'width', type: 'text', label: { en: 'Fabric Width' }, required: false, width: 'half', order: 10, visible: true },
        { id: 'f11', name: 'colourDesign', type: 'text', label: { en: 'Colour / Design Requirements' }, required: false, width: 'half', order: 11, visible: true },
        { id: 'f12', name: 'destinationPort', type: 'text', label: { en: 'Destination Port' }, required: false, width: 'half', order: 12, visible: true },
        { id: 'f13', name: 'attachment', type: 'file', label: { en: 'Reference Image / Spec Sheet' }, required: false, width: 'full', order: 13, visible: true },
        { id: 'f14', name: 'additionalRequirements', type: 'textarea', label: { en: 'Additional Requirements' }, required: false, width: 'full', order: 14, visible: true },
        { id: 'f15', name: 'consent', type: 'checkbox', label: { en: 'I agree to the use of these details for B2B quotation response.' }, required: true, width: 'full', order: 15, visible: true },
      ],
    },
    { upsert: true }
  );

  // 11. Enquiry Statuses
  const statuses = [
    { key: 'new', label: { en: 'New' }, color: '#0072BC', order: 1, isDefault: true, isTerminal: false },
    { key: 'in_review', label: { en: 'In Review' }, color: '#E8821E', order: 2, isDefault: false, isTerminal: false },
    { key: 'quoted', label: { en: 'Quoted' }, color: '#0F766E', order: 3, isDefault: false, isTerminal: false },
    { key: 'closed', label: { en: 'Closed' }, color: '#64748B', order: 4, isDefault: false, isTerminal: true },
  ];
  for (const st of statuses) {
    await EnquiryStatus.findOneAndUpdate({ key: st.key }, st, { upsert: true });
  }

  // 12. Email Templates & Rules
  await EmailTemplate.findOneAndUpdate(
    { key: 'sales_notification' },
    {
      key: 'sales_notification',
      name: 'Sales Team Enquiry Alert',
      subject: { en: '[{{referenceNumber}}] New B2B Enquiry from {{companyName}} ({{country}})' },
      bodyHtml: {
        en: '<h2>New B2B Enquiry: {{referenceNumber}}</h2><p><strong>Company:</strong> {{companyName}}</p><p><strong>Contact:</strong> {{contactPerson}} ({{email}})</p><p><strong>Quality:</strong> {{requiredFabricQuality}} — {{requiredQuantity}}</p>',
      },
      variables: ['referenceNumber', 'companyName', 'contactPerson', 'country', 'email', 'requiredFabricQuality', 'requiredQuantity'],
      enabled: true,
    },
    { upsert: true }
  );

  await EmailTemplate.findOneAndUpdate(
    { key: 'customer_confirmation' },
    {
      key: 'customer_confirmation',
      name: 'Customer Auto-Confirmation',
      subject: { en: 'Vaibhav Silks — Enquiry Received ({{referenceNumber}})' },
      bodyHtml: {
        en: '<p>Dear {{contactPerson}},</p><p>We have received your B2B requirement under reference <strong>{{referenceNumber}}</strong> for <strong>{{requiredFabricQuality}}</strong>.</p><p>Our export desk will respond shortly.</p>',
      },
      variables: ['referenceNumber', 'contactPerson', 'requiredFabricQuality'],
      enabled: true,
    },
    { upsert: true }
  );

  await EmailRule.findOneAndUpdate(
    { name: 'Notify Export Sales' },
    {
      name: 'Notify Export Sales',
      event: 'form_submitted',
      formSlug: 'b2b-enquiry',
      templateKey: 'sales_notification',
      fromAddress: 'info@vaibhavsilks.com',
      replyTo: 'sales@vaibhavsilks.com',
      recipients: ['sales@vaibhavsilks.com', 'vaibhav@vaibhavsilks.com'],
      sendToSubmitter: false,
      enabled: true,
      order: 1,
    },
    { upsert: true }
  );

  await EmailRule.findOneAndUpdate(
    { name: 'Auto-Confirm Submitter' },
    {
      name: 'Auto-Confirm Submitter',
      event: 'form_submitted',
      formSlug: 'b2b-enquiry',
      templateKey: 'customer_confirmation',
      fromAddress: 'info@vaibhavsilks.com',
      replyTo: 'sales@vaibhavsilks.com',
      recipients: [],
      sendToSubmitter: true,
      submitterEmailField: 'email',
      enabled: true,
      order: 2,
    },
    { upsert: true }
  );

  logger.info('Seed completed idempotently.');
}

if (require.main === module) {
  runSeed()
    .then(() => mongoose.disconnect())
    .then(() => process.exit(0))
    .catch((err) => {
      logger.error({ err }, 'Seed failed');
      process.exit(1);
    });
}
