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
import { MediaAsset } from '../models/MediaAsset';
import { Navigation } from '../models/Navigation';
import { Page } from '../models/Page';
import { Product } from '../models/Product';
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
  { slug: 'chiffon', heroImage: '/images/collection/c1.jpg', name: { en: 'Chiffon Fabrics', fr: 'Tissus Mousseline', ar: 'أقمشة الشيفون', es: 'Tejidos de Gasa' }, intro: { en: 'Hi-Multi Chiffon, Weightless Chiffon, 60 Gram Chiffon, Dani Chiffon, Satin Chiffon, and Nylon Chiffon.' }, regionalParagraph: { en: 'Selected Chiffon qualities may be considered for scarves, hijabs, Shaylas (Sheilas), embroidery and lightweight garments across Gulf, North African and East African markets.' }, qualities: ['Hi-Multi Chiffon', 'Weightless Chiffon', '60 Gram Chiffon', 'Dani Chiffon', 'Satin Chiffon', 'Nylon Chiffon'] },
  { slug: 'crepe', heroImage: '/images/collection/c2.jpg', name: { en: 'Crepe Fabrics', fr: 'Tissus Crêpe', ar: 'أقمشة الكريب', es: 'Tejidos Crepé' }, intro: { en: 'American Crepe, French Crepe, Moss Crepe, Satin Crepe, and Viscose Natural Crepe.' }, regionalParagraph: { en: 'American, French, Satin and Moss Crepe qualities suit dresses, robes, embroidery, Abaya, Jalabiya, Caftan, Gandoura and West African Boubou garments.' }, qualities: ['American Crepe', 'French Crepe', 'Moss Crepe', 'Satin Crepe', 'Viscose Natural Crepe'] },
  { slug: 'satin', heroImage: '/images/collection/c3.jpg', name: { en: 'Satin Fabrics', fr: 'Tissus Satin', ar: 'أقمشة الساتان', es: 'Tejidos Satén' }, intro: { en: 'Japanese Satin Crepe (Japan Satin), Moss Satin, Dull Satin, and Plain Satin.' }, regionalParagraph: { en: 'Japanese Satin Crepe, Moss Satin and Dull Satin suit dresses, nightwear, robes, Moroccan Caftan, Takchita, Egyptian Galabeya and Gulf Jalabiya.' }, qualities: ['Japanese Satin Crepe (Japan Satin)', 'Moss Satin', 'Dull Satin', 'Plain Satin'] },
  { slug: 'georgette', heroImage: '/images/collection/c4.jpg', name: { en: 'Georgette Fabrics', fr: 'Tissus Georgette', ar: 'أقمشة الجورجيت', es: 'Tejidos Georgette' }, intro: { en: 'Russian Georgette, Lion Georgette, and 70 × 68 Georgette.' }, regionalParagraph: { en: 'Georgette fabrics suit dresses, sarees, dupattas, uniforms, Gulf Abaya overlays, Jalabiya and West African Boubou-style clothing.' }, qualities: ['Russian Georgette', 'Lion Georgette', '70 × 68 Georgette'] },
  { slug: 'voile', heroImage: '/images/hero-fabric-rolls.jpg', name: { en: 'Voile Fabrics', fr: 'Tissus Voile', ar: 'أقمشة الفوال', es: 'Tejidos Voile' }, intro: { en: 'Voile and Cotton Feel Voile (synthetic woven construction).' }, regionalParagraph: { en: 'Cotton Feel Voile offers a soft handfeel for scarves, hijabs, Shaylas, dupattas, Mauritanian Melhfa and Somali Garbasaar.' }, qualities: ['Voile', 'Cotton Feel Voile'] },
  { slug: 'metallic-jacquard', heroImage: '/images/quality-banner.jpg', name: { en: 'Metallic Jacquard Fabrics', fr: 'Jacquard Métallique', ar: 'جاكار معدني', es: 'Jacquard Metálico' }, intro: { en: 'Metallic Chiffon Jacquard, Metallic Satin Jacquard, Zari Roto Jacquard, and Lurex Jacquard.' }, regionalParagraph: { en: 'Decorative woven designs with metallic-effect yarns for North African Caftan, Takchita, Karakou, Gulf Jalabiya and West African occasion wear.' }, qualities: ['Metallic Chiffon Jacquard', 'Metallic Satin Jacquard', 'Zari Roto Jacquard', 'Lurex Jacquard'] },
  { slug: 'self-jacquard', heroImage: '/images/faq-1.jpg', name: { en: 'Self Jacquard Fabrics', fr: 'Jacquard Uni', ar: 'جاكار سادة', es: 'Jacquard Liso' }, intro: { en: 'Chiffon Jacquard, Chiffon Butti, Satin Jacquard, Legend Satin Jacquard, French Crepe Jacquard, and Roto Jacquard.' }, regionalParagraph: { en: 'Self Jacquard fabrics feature woven patterns in Chiffon, Satin and Crepe constructions for dresses, robes, Caftan, Gandoura and Abaya overlays.' }, qualities: ['Chiffon Jacquard', 'Chiffon Butti', 'Satin Jacquard', 'Legend Satin Jacquard', 'French Crepe Jacquard', 'Roto Jacquard'] },
  { slug: 'viscose-rayon', heroImage: '/images/faq-2.jpg', name: { en: 'Viscose / Rayon Fabrics', fr: 'Viscose / Rayonne', ar: 'فيسكوز / رايون', es: 'Viscosa / Rayón' }, intro: { en: 'LIVA Rayon Solid Dyed, Viscose Natural Crepe, and Digitally Printed Viscose Natural Crepe.' }, regionalParagraph: { en: 'Breathable spun viscose and natural crepe bases for solid dyeing, embroidery and digital printing.' }, qualities: ['LIVA Rayon Solid Dyed', 'Viscose Natural Crepe', 'Digitally Printed Viscose Natural Crepe'] },
  { slug: 'nylon', heroImage: '/images/faq-3.jpg', name: { en: 'Nylon Fabrics', fr: 'Tissus Nylon', ar: 'أقمشة النايلون', es: 'Tejidos Nailon' }, intro: { en: 'Nylon Chiffon and Nylon Chiffon Dupatta Fabric.' }, regionalParagraph: { en: 'Lightweight crisp nylon chiffon constructions for dupattas, scarves and decorative overlays.' }, qualities: ['Nylon Chiffon', 'Nylon Chiffon Dupatta Fabric'] },
  { slug: 'dobby-chanderi', heroImage: '/images/faq-4.jpg', name: { en: 'Dobby & Chanderi Fabrics', fr: 'Dobby & Chanderi', ar: 'دوبي وشانديري', es: 'Dobby y Chanderi' }, intro: { en: 'Polyester Viscose (PV) Dobby, PV Chanderi Dobby, Chanderi Chiffon, and Tissue Chiffon.' }, regionalParagraph: { en: 'Textured dobby and sheer chanderi/tissue weaves suited for ethnic wear, dupattas and festive apparel.' }, qualities: ['Polyester Viscose (PV) Dobby', 'Polyester Viscose (PV) Chanderi Dobby', 'Chanderi Chiffon', 'Tissue Chiffon'] },
  { slug: 'slub-linen-look', heroImage: '/images/sectors/s1.jpg', name: { en: 'Slub & Linen-Look Fabrics', fr: 'Slub & Aspect Lin', ar: 'سلاب ومظهر الكتان', es: 'Slub y Aspecto Lino' }, intro: { en: 'Linen Slub, Poly Linen Slub, and Poly Linen woven qualities.' }, regionalParagraph: { en: 'Natural slub-textured woven qualities for shirting, kurtis, tunics and casual apparel.' }, qualities: ['Linen Slub', 'Poly Linen Slub', 'Poly Linen'] },
  { slug: 'microfiber-roto', heroImage: '/images/sectors/s2.jpg', name: { en: 'Microfiber & Roto Fabrics', fr: 'Microfibre & Roto', ar: 'مايكروفايبر وروتو', es: 'Microfibra y Roto' }, intro: { en: 'Micro Roto, Microfiber Lining, Lightweight & Heavyweight Microfiber, Cotton Feel Microfiber Shirting, and Peached Finish Microfiber.' }, regionalParagraph: { en: 'Versatile microfiber and roto weaves for garment lining, shirting, bottom wear and uniform applications.' }, qualities: ['Micro Roto Fabric', 'Microfiber Lining Fabric', 'Lightweight Microfiber Fabric', 'Heavyweight Microfiber Fabric', 'Cotton Feel Microfiber Shirting', 'Peached Finish Microfiber Fabric'] },
  { slug: 'uniform-fabrics', heroImage: '/images/sectors/s5.jpg', name: { en: 'Uniform Fabrics', fr: 'Tissus d’Uniforme', ar: 'أقمشة الزي الموحد', es: 'Tejidos de Uniforme' }, intro: { en: 'Georgette Uniform Dupatta Fabric, Micro Uniform Dupatta Fabric, Russian Georgette Uniform Fabric, and Poly Crepe Uniform Fabric.' }, regionalParagraph: { en: 'Uniform saree and dupatta fabrics manufactured with institutional colour consistency for schools, corporates and wholesalers.' }, qualities: ['Georgette Uniform Dupatta Fabric', 'Micro Uniform Dupatta Fabric', 'Russian Georgette Uniform Fabric', 'Poly Crepe Uniform Fabric'] },
];

const FINISHED = [
  { slug: 'scarves', name: { en: 'Scarves', fr: 'Foulards', ar: 'أوشحة', es: 'Pañuelos' }, intro: { en: 'Custom woven scarves in chiffon, crepe, voile, and georgette bases for wholesale and export.' }, fabricChoices: { en: 'Chiffon, Voile, Georgette, Crepe & Blends' }, dimensions: { en: 'Custom width and length per buyer specification' }, finishing: { en: 'Solid-dyed, digitally printed, baby hem / overlock / fringe' }, images: [{ url: '/images/collection/c1.jpg', alt: { en: 'Scarves' } }] },
  { slug: 'hijabs', name: { en: 'Hijabs', fr: 'Hijabs', ar: 'حجاب', es: 'Hijabs' }, intro: { en: 'Lightweight and opaque woven hijabs tailored for modest fashion importers and distributors.' }, fabricChoices: { en: 'Cotton Feel Voile, Chiffon, Crepe, Georgette' }, dimensions: { en: 'Custom export dimensions per market requirement' }, finishing: { en: 'Solid-dyed, printed, clean rolled or pin hem' }, images: [{ url: '/images/collection/c2.jpg', alt: { en: 'Hijabs' } }] },
  { slug: 'shaylas-sheilas', name: { en: 'Shaylas / Sheilas', fr: 'Shaylas', ar: 'شيلات', es: 'Shaylas' }, intro: { en: 'Gulf-style rectangular Shaylas / Sheilas in breathable chiffon, voile, and lightweight georgette.' }, fabricChoices: { en: 'Chiffon, Cotton Feel Voile, Nylon Chiffon, Georgette' }, dimensions: { en: 'Custom rectangular dimensions per buyer spec' }, finishing: { en: 'Solid-dyed, decorative borders, custom packing' }, images: [{ url: '/images/collection/c3.jpg', alt: { en: 'Shaylas / Sheilas' } }] },
  { slug: 'stoles', name: { en: 'Stoles', fr: 'Étoles', ar: 'شالات', es: 'Estolas' }, intro: { en: 'Woven stoles across solid-dyed, printed, and jacquard constructions for bulk supply.' }, fabricChoices: { en: 'Viscose/Rayon, Chiffon, Jacquard, Slub' }, dimensions: { en: 'Custom width and length per order' }, finishing: { en: 'Solid-dyed, digital print, tassel or hemmed edges' }, images: [{ url: '/images/collection/c4.jpg', alt: { en: 'Stoles' } }] },
  { slug: 'dupattas', name: { en: 'Dupattas', fr: 'Dupattas', ar: 'دوباتا', es: 'Dupattas' }, intro: { en: 'Nylon Chiffon Dupattas and woven dupatta qualities for domestic wholesale and export.' }, fabricChoices: { en: 'Nylon Chiffon, Chiffon, Chanderi, Georgette' }, dimensions: { en: 'Standard and custom cut lengths per requirement' }, finishing: { en: 'Solid-dyed, printed, or ready for dyeing/embroidery' }, images: [{ url: '/images/faq-3.jpg', alt: { en: 'Dupattas' } }] },
  { slug: 'uniform-sarees', name: { en: 'Uniform Sarees', fr: 'Saris d’Uniforme', ar: 'ساري الزي الموحد', es: 'Saris de Uniforme' }, intro: { en: 'Durable, colour-consistent uniform sarees for institutional, corporate, and educational buyers.' }, fabricChoices: { en: 'Russian Georgette, Poly Crepe' }, dimensions: { en: 'Standard saree length with blouse piece as required' }, finishing: { en: 'Uniform-grade dyeing, printing, and bulk packing' }, images: [{ url: '/images/sectors/s5.jpg', alt: { en: 'Uniform Sarees' } }] },
  { slug: 'uniform-dupattas', name: { en: 'Uniform Dupattas', fr: 'Dupattas d’Uniforme', ar: 'دوباتا الزي الموحد', es: 'Dupattas de Uniforme' }, intro: { en: 'Bulk uniform dupattas manufactured to institutional colour and fabric specifications.' }, fabricChoices: { en: 'Georgette Uniform Fabric, Micro Uniform Fabric' }, dimensions: { en: 'Custom institutional dimensions per order' }, finishing: { en: 'Colour-matched solid dyeing and overlock/hem finishing' }, images: [{ url: '/images/sectors/s4.jpg', alt: { en: 'Uniform Dupattas' } }] },
];

const MEDIA_SEED = [
  { filename: 'vaibhav-logo.svg', originalName: 'vaibhav-logo.svg', url: '/images/vaibhav-logo.svg', mimeType: 'image/svg+xml', size: 9397, folder: 'brand', alt: { en: 'Vaibhav Silks Logo' } },
  { filename: 'hero-fabric-rolls.jpg', originalName: 'hero-fabric-rolls.jpg', url: '/images/hero-fabric-rolls.jpg', mimeType: 'image/jpeg', size: 64884, folder: 'hero', alt: { en: 'Woven Fabric Rolls Warehouse' } },
  { filename: 'hero-inset.jpg', originalName: 'hero-inset.jpg', url: '/images/hero-inset.jpg', mimeType: 'image/jpeg', size: 229871, folder: 'hero', alt: { en: 'Vaibhav Silks Textile Mill' } },
  { filename: 'quality-banner.jpg', originalName: 'quality-banner.jpg', url: '/images/quality-banner.jpg', mimeType: 'image/jpeg', size: 197356, folder: 'hero', alt: { en: 'Fabric Quality Inspection' } },
  { filename: 'footer-bg.jpg', originalName: 'footer-bg.jpg', url: '/images/footer-bg.jpg', mimeType: 'image/jpeg', size: 55443, folder: 'brand', alt: { en: 'Textile Drape Background' } },
  { filename: 'c1.jpg', originalName: 'c1.jpg', url: '/images/collection/c1.jpg', mimeType: 'image/jpeg', size: 41173, folder: 'collection', alt: { en: 'Chiffon Fabrics' } },
  { filename: 'c2.jpg', originalName: 'c2.jpg', url: '/images/collection/c2.jpg', mimeType: 'image/jpeg', size: 113087, folder: 'collection', alt: { en: 'Crepe Fabrics' } },
  { filename: 'c3.jpg', originalName: 'c3.jpg', url: '/images/collection/c3.jpg', mimeType: 'image/jpeg', size: 69807, folder: 'collection', alt: { en: 'Satin Fabrics' } },
  { filename: 'c4.jpg', originalName: 'c4.jpg', url: '/images/collection/c4.jpg', mimeType: 'image/jpeg', size: 50178, folder: 'collection', alt: { en: 'Georgette Fabrics' } },
  { filename: 'p2.jpg', originalName: 'p2.jpg', url: '/images/collection/p2.jpg', mimeType: 'image/jpeg', size: 242097, folder: 'collection', alt: { en: 'Dyed Fabric Swatches' } },
  { filename: 'p3.jpg', originalName: 'p3.jpg', url: '/images/collection/p3.jpg', mimeType: 'image/jpeg', size: 202684, folder: 'collection', alt: { en: 'Woven Satin Drape' } },
  { filename: 'p4.jpg', originalName: 'p4.jpg', url: '/images/collection/p4.jpg', mimeType: 'image/jpeg', size: 248824, folder: 'collection', alt: { en: 'Jacquard Fabric Texture' } },
  { filename: 'p5.jpg', originalName: 'p5.jpg', url: '/images/collection/p5.jpg', mimeType: 'image/jpeg', size: 283237, folder: 'collection', alt: { en: 'Printed Viscose Fabric' } },
  { filename: 'p6.jpg', originalName: 'p6.jpg', url: '/images/collection/p6.jpg', mimeType: 'image/jpeg', size: 207000, folder: 'collection', alt: { en: 'Export Fabric Rolls' } },
  { filename: 'p8.jpg', originalName: 'p8.jpg', url: '/images/collection/p8.jpg', mimeType: 'image/jpeg', size: 222887, folder: 'collection', alt: { en: 'Fine Woven Textile' } },
  { filename: 'v1.jpg', originalName: 'v1.jpg', url: '/images/collection/v1.jpg', mimeType: 'image/jpeg', size: 205692, folder: 'collection', alt: { en: 'Voile Fabric Texture' } },
  { filename: 's1.jpg', originalName: 's1.jpg', url: '/images/sectors/s1.jpg', mimeType: 'image/jpeg', size: 71656, folder: 'sectors', alt: { en: 'Slub & Linen-Look Sector' } },
  { filename: 's2.jpg', originalName: 's2.jpg', url: '/images/sectors/s2.jpg', mimeType: 'image/jpeg', size: 78180, folder: 'sectors', alt: { en: 'Microfiber & Roto Sector' } },
  { filename: 's3.jpg', originalName: 's3.jpg', url: '/images/sectors/s3.jpg', mimeType: 'image/jpeg', size: 62813, folder: 'sectors', alt: { en: 'Garment Manufacturing Sector' } },
  { filename: 's4.jpg', originalName: 's4.jpg', url: '/images/sectors/s4.jpg', mimeType: 'image/jpeg', size: 56717, folder: 'sectors', alt: { en: 'Modest Fashion Sector' } },
  { filename: 's5.jpg', originalName: 's5.jpg', url: '/images/sectors/s5.jpg', mimeType: 'image/jpeg', size: 59762, folder: 'sectors', alt: { en: 'Uniform Fabrics Sector' } },
  { filename: 'faq-1.jpg', originalName: 'faq-1.jpg', url: '/images/faq-1.jpg', mimeType: 'image/jpeg', size: 132554, folder: 'faq', alt: { en: 'Self Jacquard Fabric' } },
  { filename: 'faq-2.jpg', originalName: 'faq-2.jpg', url: '/images/faq-2.jpg', mimeType: 'image/jpeg', size: 240527, folder: 'faq', alt: { en: 'Viscose Rayon Fabric' } },
  { filename: 'faq-3.jpg', originalName: 'faq-3.jpg', url: '/images/faq-3.jpg', mimeType: 'image/jpeg', size: 310625, folder: 'faq', alt: { en: 'Nylon Chiffon Fabric' } },
  { filename: 'faq-4.jpg', originalName: 'faq-4.jpg', url: '/images/faq-4.jpg', mimeType: 'image/jpeg', size: 245792, folder: 'faq', alt: { en: 'Dobby & Chanderi Fabric' } },
];

const APPLICATIONS = [
  { slug: 'womens-apparel', kind: 'application', heroImage: '/images/collection/c1.jpg', name: { en: "Women's Apparel" }, intro: { en: 'Chiffon, Crepe, Satin, Georgette, Viscose/Rayon and Dobby qualities for dresses, tops, blouses and gowns.' } },
  { slug: 'modest-fashion', kind: 'application', heroImage: '/images/sectors/s4.jpg', name: { en: 'Modest Fashion' }, intro: { en: 'Voile, Chiffon, Crepe, Georgette and Jacquard qualities suited to abayas, hijabs, Shaylas and kaftans.' } },
  { slug: 'traditional-ethnic-wear', kind: 'application', heroImage: '/images/collection/p4.jpg', name: { en: 'Traditional & Ethnic Wear' }, intro: { en: 'Georgette, Chiffon, Satin, Jacquard and Chanderi qualities for sarees, dupattas and ethnic wear.' } },
  { slug: 'north-african-garments', kind: 'application', heroImage: '/images/collection/p3.jpg', name: { en: 'North African Garments' }, intro: { en: 'Satin, French Crepe, Chiffon and Metallic/Self Jacquard qualities for Caftan, Takchita, Gandoura and Galabeya.' } },
  { slug: 'african-wraps-headwear', kind: 'application', heroImage: '/images/collection/v1.jpg', name: { en: 'African Wraps & Headwear' }, intro: { en: 'Cotton Feel Voile, Chiffon and lightweight woven fabrics for Melhfa, Toub, Dirac and Garbasaar.' } },
  { slug: 'lingerie-nightwear', kind: 'application', heroImage: '/images/collection/c3.jpg', name: { en: 'Lingerie & Nightwear' }, intro: { en: 'Japanese Satin Crepe, French Crepe, and French Crepe Self Jacquard qualities for robes and sleepwear.' } },
  { slug: 'uniforms', kind: 'application', heroImage: '/images/sectors/s5.jpg', name: { en: 'Uniforms' }, intro: { en: 'Russian Georgette, 70×68 Georgette, Poly Crepe and Micro uniform fabrics and finished uniform sets.' } },
  { slug: 'garment-lining', kind: 'application', heroImage: '/images/sectors/s2.jpg', name: { en: 'Garment Lining' }, intro: { en: 'Microfiber Lining Fabric, Lightweight Microfiber and Plain Satin lining qualities.' } },
  { slug: 'shirting', kind: 'application', heroImage: '/images/sectors/s1.jpg', name: { en: 'Shirting' }, intro: { en: 'Cotton Feel Microfiber Shirting, Peached Finish Microfiber and Slub/Linen-look fabrics.' } },
  { slug: 'decoration-events', kind: 'application', heroImage: '/images/quality-banner.jpg', name: { en: 'Decoration & Events' }, intro: { en: 'Chiffon, Voile, Satin and Metallic Jacquard decorative woven fabrics.' } },
  { slug: 'embroidery-printing', kind: 'application', heroImage: '/images/collection/p5.jpg', name: { en: 'Embroidery & Printing' }, intro: { en: 'Viscose Natural Crepe, Chiffon, Georgette and Crepe bases for embroidery and digital printing.' } },
  { slug: 'north-african-traditional-wear-fabrics', kind: 'region', heroImage: '/images/collection/p2.jpg', name: { en: 'North African Traditional Wear Fabrics' }, intro: { en: 'Fabrics for Morocco, Algeria, Egypt, Tunisia and Libya (Caftan, Takchita, Gandoura, Galabeya).' } },
  { slug: 'gulf-traditional-wear-fabrics', kind: 'region', heroImage: '/images/sectors/s3.jpg', name: { en: 'Gulf Traditional Wear & Modest Fashion Fabrics' }, intro: { en: 'Chiffon, Voile, Crepe, Satin and Jacquard for UAE, Saudi Arabia, Oman, Qatar, Kuwait and Bahrain.' } },
  { slug: 'west-african-clothing-fabrics', kind: 'region', heroImage: '/images/collection/p6.jpg', name: { en: 'West African Traditional Clothing Fabrics' }, intro: { en: 'Crepe, Satin, Chiffon and Jacquard for Senegal, Mali, Guinea, Nigeria and Ghana.' } },
  { slug: 'east-african-clothing-fabrics', kind: 'region', heroImage: '/images/collection/p8.jpg', name: { en: 'East African Traditional Clothing Fabrics' }, intro: { en: 'Chiffon, Voile and decorative weaves for Somalia, Djibouti, Ethiopia and Kenya.' } },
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

  // 8. Categories, Products, FinishedProducts, Applications & MediaAssets
  let productOrder = 1;
  for (let i = 0; i < CATEGORIES.length; i++) {
    const { qualities, ...catData } = CATEGORIES[i];
    const catDoc = await Category.findOneAndUpdate(
      { slug: catData.slug },
      { ...catData, heroImageAlt: { en: catData.name.en }, order: i + 1, status: 'published' },
      { upsert: true, new: true }
    );
    for (const qName of qualities) {
      const pSlug = qName
        .toLowerCase()
        .replace(/×/g, 'x')
        .replace(/&/g, 'and')
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/^-|-$/g, '');
      await Product.findOneAndUpdate(
        { slug: pSlug },
        {
          slug: pSlug,
          name: { en: qName },
          categories: catDoc ? [catDoc._id] : [],
          images: [{ url: catData.heroImage, alt: { en: qName }, kind: 'product' }],
          description: { en: `${qName} manufactured and exported in bulk by Vaibhav Silks, Surat, India.` },
          attributes: {
            composition: catData.slug.includes('viscose') ? 'Viscose / Rayon' : catData.slug.includes('nylon') ? 'Nylon' : 'Polyester / Blended Woven',
            finish: 'RFD / Solid Dyed / Printed',
            colours: 'Custom Pantone & Shade Card',
            packing: 'Export Roll / Bale Packing',
          },
          attributeTokens: ['RFD / Solid Dyed / Printed'],
          status: 'published',
          order: productOrder++,
        },
        { upsert: true }
      );
    }
  }
  for (const m of MEDIA_SEED) {
    await MediaAsset.findOneAndUpdate({ url: m.url }, m, { upsert: true });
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
