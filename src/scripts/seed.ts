import bcrypt from 'bcryptjs';
import { connectDatabase } from '../config/db';
import { Application } from '../models/Application';
import { Category } from '../models/Category';
import { FinishedProduct } from '../models/FinishedProduct';
import { Setting } from '../models/Setting';
import { User } from '../models/User';

const FABRIC_CATEGORIES = [
  'Chiffon',
  'Crepe',
  'Satin',
  'Georgette',
  'Voile',
  'Metallic Jacquard',
  'Self Jacquard',
  'Viscose / Rayon',
  'Nylon',
  'Dobby & Chanderi',
  'Slub & Linen-Look',
  'Specialty',
  'Uniform Fabrics',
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
  { slug: 'north-africa', name: 'North Africa (Morocco, Algeria, Egypt)' },
  { slug: 'gulf', name: 'Gulf & Middle East' },
  { slug: 'west-africa', name: 'West Africa' },
  { slug: 'east-africa', name: 'East Africa' },
  { slug: 'african-wraps-headwear', name: 'African Wraps & Headwear' },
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

  // 1. Default Super Admin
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
    console.log('[Seed] Created default super_admin:', adminEmail);
  }

  // 2. Global Settings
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

  // 3. 13 Fabric Categories
  for (let i = 0; i < FABRIC_CATEGORIES.length; i++) {
    const name = FABRIC_CATEGORIES[i];
    const slug = toSlug(name);
    await Category.findOneAndUpdate(
      { slug },
      {
        slug,
        name: { en: name },
        order: i + 1,
        isPublished: true,
      },
      { upsert: true }
    );
  }

  // 4. 7 Finished Products
  for (let i = 0; i < FINISHED_PRODUCTS.length; i++) {
    const name = FINISHED_PRODUCTS[i];
    const slug = toSlug(name);
    await FinishedProduct.findOneAndUpdate(
      { slug },
      {
        slug,
        name: { en: name },
        order: i + 1,
        isPublished: true,
      },
      { upsert: true }
    );
  }

  // 5. 5 Regional Landing Pages
  for (let i = 0; i < REGIONS.length; i++) {
    const region = REGIONS[i];
    await Application.findOneAndUpdate(
      { slug: region.slug },
      {
        slug: region.slug,
        kind: 'region',
        name: { en: region.name },
        order: i + 1,
        isPublished: true,
      },
      { upsert: true }
    );
  }

  console.log('[Seed] Completed Vaibhav Silks initial seed.');
  process.exit(0);
}

seed().catch((err) => {
  console.error('[Seed Error]', err);
  process.exit(1);
});
