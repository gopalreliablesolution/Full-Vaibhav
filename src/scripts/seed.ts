import bcrypt from 'bcryptjs';
import { connectDatabase } from '../config/db';
import { Application } from '../models/Application';
import { Category } from '../models/Category';
import { FinishedProduct } from '../models/FinishedProduct';
import { Language } from '../models/Language';
import { Page } from '../models/Page';
import { Setting } from '../models/Setting';
import { User } from '../models/User';

const LANGUAGES = [
  { code: 'en', name: 'English', nativeName: 'English', dir: 'ltr', enabled: true, isDefault: true, order: 1 },
  { code: 'fr', name: 'French', nativeName: 'Français', dir: 'ltr', enabled: true, isDefault: false, order: 2 },
  { code: 'ar', name: 'Arabic', nativeName: 'العربية', dir: 'rtl', enabled: true, isDefault: false, order: 3 },
  { code: 'es', name: 'Spanish', nativeName: 'Español', dir: 'ltr', enabled: true, isDefault: false, order: 4 },
];

const FABRIC_CATEGORIES = [
  { name: 'Chiffon', slug: 'chiffon', intro: 'Hi-Multi, Weightless, 60 Gram, Dani, Satin Chiffon & Nylon Chiffon qualities.' },
  { name: 'Crepe', slug: 'crepe', intro: 'American Crepe, French Crepe, Moss Crepe, Satin Crepe & Viscose Natural Crepe.' },
  { name: 'Satin', slug: 'satin', intro: 'Japanese Satin Crepe, Moss Satin, Dull Satin & Satin Plain qualities.' },
  { name: 'Georgette', slug: 'georgette', intro: 'Russian Georgette, Lion Georgette & Uniform Georgette qualities.' },
  { name: 'Voile', slug: 'voile', intro: 'Cotton Feel Voile qualities (synthetic woven construction stated accurately).' },
  { name: 'Metallic Jacquard', slug: 'metallic-jacquard', intro: 'Metallic Chiffon, Metallic Satin & decorative jacquard qualities.' },
  { name: 'Self Jacquard', slug: 'self-jacquard', intro: 'Self Jacquard Chiffon, Satin & French Crepe qualities.' },
  { name: 'Viscose / Rayon', slug: 'viscose-rayon', intro: 'Spun viscose, natural crepe & digitally printed viscose/rayon qualities.' },
  { name: 'Nylon', slug: 'nylon', intro: 'Nylon Chiffon, Dupatta Fabric & Mesh/Filter woven qualities.' },
  { name: 'Dobby & Chanderi', slug: 'dobby-chanderi', intro: 'PV Dobby, PV Chanderi Dobby, Chanderi Chiffon & Tissue Chiffon.' },
  { name: 'Slub & Linen-Look', slug: 'slub-linen-look', intro: 'Linen Slub, Poly Linen Slub & Poly Linen-look woven qualities.' },
  { name: 'Specialty', slug: 'specialty', intro: 'Sofelene, Sapphire, Saffron Plus, Honey Silk, Rich Look & Semi Lazer.' },
  { name: 'Uniform Fabrics', slug: 'uniform-fabrics', intro: 'Russian Georgette, 70x68 Georgette & Poly Crepe for uniform programs.' },
];

const FINISHED_PRODUCTS = [
  'Scarves',
  'Hijabs',
  'Shaylas / Sheilas',
  'Stoles',
  'Dupattas',
  'Uniform Sarees',
  'Uniform Dupattas',
];

const REGIONS = [
  { slug: 'north-african-traditional-wear-fabrics', name: 'North African Traditional Wear Fabrics' },
  { slug: 'gulf-traditional-wear-fabrics', name: 'Gulf Traditional Wear & Modest Fashion Fabrics' },
  { slug: 'west-african-clothing-fabrics', name: 'West African Traditional Clothing Fabrics' },
  { slug: 'east-african-clothing-fabrics', name: 'East African Traditional Clothing Fabrics' },
  { slug: 'african-wraps-headwear', name: 'African Wraps & Headwear Fabrics' },
];

const APPLICATIONS = [
  'Embroidery & Embellishment',
  'Digital Printing',
  'Modest Fashion',
  'Scarves & Headwear',
  'Traditional Clothing',
  'Robes & Nightwear',
  'Uniforms',
  'Occasion Wear',
  'Fashion Apparel',
];


function toSlug(value: string): string {
  return value
    .toLowerCase()
    .replace(/&/g, 'and')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');
}

async function seed() {
  await connectDatabase();

  const adminEmail = 'admin@vaibhavsilks.com';
  const existingAdmin = await User.findOne({ email: adminEmail });
  if (!existingAdmin) {
    const passwordHash = await bcrypt.hash('VaibhavAdmin@2026', 10);
    await User.create({
      name: 'Vaibhav Super Admin',
      email: adminEmail,
      passwordHash,
      role: 'super_admin',
    });
  }

  for (const lang of LANGUAGES) {
    await Language.findOneAndUpdate({ code: lang.code }, lang, { upsert: true });
  }

  await Setting.findOneAndUpdate(
    { key: 'global' },
    {
      key: 'global',
      companyName: 'Vaibhav Silks',
      foundingYear: 1990,
      address: {
        en: '580–581, Upper Ground Floor, Jash Textile Market, Ring Road, Surat – 395002, Gujarat, India',
      },
      phones: ['+91 8000123187'],
      whatsappNumber: '+918000123187',
      whatsappDefaultMessage: {
        en: 'Hello Vaibhav Silks, I would like to enquire about bulk woven fabrics.',
      },
      emails: {
        sales: 'sales@vaibhavsilks.com',
        info: 'info@vaibhavsilks.com',
        owner: 'vaibhav@vaibhavsilks.com',
      },
      enabledLanguages: ['en', 'fr', 'ar', 'es'],
      defaultLanguage: 'en',
    },
    { upsert: true }
  );

  for (let i = 0; i < FABRIC_CATEGORIES.length; i++) {
    const cat = FABRIC_CATEGORIES[i];
    await Category.findOneAndUpdate(
      { slug: cat.slug },
      {
        slug: cat.slug,
        name: { en: cat.name },
        intro: { en: cat.intro },
        order: i + 1,
        isPublished: true,
      },
      { upsert: true }
    );
  }

  for (let i = 0; i < FINISHED_PRODUCTS.length; i++) {
    const name = FINISHED_PRODUCTS[i];
    await FinishedProduct.findOneAndUpdate(
      { slug: toSlug(name) },
      { slug: toSlug(name), name: { en: name }, order: i + 1, isPublished: true },
      { upsert: true }
    );
  }

  for (let i = 0; i < REGIONS.length; i++) {
    const region = REGIONS[i];
    await Application.findOneAndUpdate(
      { slug: region.slug },
      { slug: region.slug, kind: 'region', name: { en: region.name }, order: i + 1, isPublished: true },
      { upsert: true }
    );
  }

  for (let i = 0; i < APPLICATIONS.length; i++) {
    const appName = APPLICATIONS[i];
    await Application.findOneAndUpdate(
      { slug: toSlug(appName) },
      { slug: toSlug(appName), kind: 'application', name: { en: appName }, order: i + 1, isPublished: true },
      { upsert: true }
    );
  }

  await Page.findOneAndUpdate(
    { slug: 'about-us' },
    {
      slug: 'about-us',
      title: { en: 'About Vaibhav Silks' },
      isPublished: true,
    },
    { upsert: true }
  );

  console.log('[Seed] Completed Vaibhav Silks v2 seed.');
  process.exit(0);
}

seed().catch((err) => {
  console.error('[Seed Error]', err);
  process.exit(1);
});
