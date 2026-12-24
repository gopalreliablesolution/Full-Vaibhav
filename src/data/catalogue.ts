export interface FabricQuality {
  slug: string;
  name: string;
  categorySlug: string;
  description: string;
  specs: {
    composition: string;
    weave?: string;
    finish: string;
    colours: string;
    packing: string;
    applications: string[];
  };
}

export interface FabricCategory {
  order: number;
  slug: string;
  name: string;
  shortIntro: string;
  regionalCopy?: string;
  image: string;
  qualities: string[];
}

export interface FinishedProductItem {
  slug: string;
  name: string;
  products: string;
  intro: string;
  fabrics: string;
  dimensions: string;
  finishing: string;
}

export interface ApplicationItem {
  slug: string;
  name: string;
  examples: string;
  summary: string;
}

export interface RegionalMarketItem {
  slug: string;
  title: string;
  h1: string;
  metaDescription: string;
  intro: string;
  highlights: Array<{ region: string; copy: string }>;
}

export const COMPANY_INFO = {
  name: 'Vaibhav Silks',
  foundedYear: 1990,
  address:
    '580–581, Upper Ground Floor, Jash Textile Market, Ring Road, Surat – 395002, Gujarat, INDIA',
  mobile: '+91 8000123187',
  whatsappDigits: '918000123187',
  emailSales: 'sales@vaibhavsilks.com',
  emailInfo: 'info@vaibhavsilks.com',
  website: 'https://www.vaibhavsilks.com',
};

export function toSlug(text: string): string {
  return text
    .toLowerCase()
    .replace(/×/g, 'x')
    .replace(/&/g, 'and')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');
}

// 13 Fabric Categories in exact order of Vaibhav_Silks_Product_Category_Master.pdf
export const FABRIC_CATEGORIES: FabricCategory[] = [
  {
    order: 1,
    slug: 'chiffon',
    name: 'Chiffon Fabrics',
    shortIntro: 'Hi-Multi Chiffon, Weightless Chiffon, 60 Gram Chiffon, Dani Chiffon, Satin Chiffon, and Nylon Chiffon.',
    regionalCopy:
      'Selected Chiffon qualities may be considered for scarves, hijabs, Shaylas (Sheilas), embroidery and lightweight garments. Gulf applications include headscarves and Jalabiya layers. In North Africa (Morocco, Algeria, Egypt), suitable qualities may be used for Caftan, Gandoura and Galabeya decorative layers. Somali Dirac (Diraac) and Garbasaar applications depend on fabric specifications.',
    image: '/images/collection/c1.jpg',
    qualities: [
      'Hi-Multi Chiffon',
      'Weightless Chiffon',
      '60 Gram Chiffon',
      'Dani Chiffon',
      'Satin Chiffon',
      'Nylon Chiffon',
    ],
  },
  {
    order: 2,
    slug: 'crepe',
    name: 'Crepe Fabrics',
    shortIntro: 'American Crepe, French Crepe, Moss Crepe, Satin Crepe, and Viscose Natural Crepe.',
    regionalCopy:
      'American, French, Satin and Moss Crepe qualities may be considered for dresses, robes, embroidery and modest fashion. North African applications include Caftan, Gandoura and Galabeya styles; Gulf applications include Abaya and Jalabiya (Jellabiya). Selected qualities may suit women’s West African Boubou (Bubu) garments.',
    image: '/images/collection/c2.jpg',
    qualities: [
      'American Crepe',
      'French Crepe',
      'Moss Crepe',
      'Satin Crepe',
      'Viscose Natural Crepe',
    ],
  },
  {
    order: 3,
    slug: 'satin',
    name: 'Satin Fabrics',
    shortIntro: 'Japanese Satin Crepe (Japan Satin), Moss Satin, Dull Satin, and Plain Satin.',
    regionalCopy:
      'Japanese Satin Crepe, Moss Satin and Dull Satin may suit dresses, nightwear and robes. Selected qualities may be considered for Moroccan Caftan and Takchita, Algerian occasion-wear details, Egyptian Galabeya styles and Gulf Jalabiya, kimono-style robes and dressing gowns.',
    image: '/images/collection/c3.jpg',
    qualities: [
      'Japanese Satin Crepe (Japan Satin)',
      'Moss Satin',
      'Dull Satin',
      'Plain Satin',
    ],
  },
  {
    order: 4,
    slug: 'georgette',
    name: 'Georgette Fabrics',
    shortIntro: 'Russian Georgette, Lion Georgette, and 70 × 68 Georgette.',
    regionalCopy:
      'Georgette fabrics may be considered for dresses, sarees, dupattas, uniforms, Gulf Abaya overlays and Jalabiya, North African decorative garment layers and women’s West African Boubou-style clothing.',
    image: '/images/collection/c4.jpg',
    qualities: ['Russian Georgette', 'Lion Georgette', '70 × 68 Georgette'],
  },
  {
    order: 5,
    slug: 'voile',
    name: 'Voile Fabrics',
    shortIntro: 'Voile and Cotton Feel Voile (actual fibre composition stated in specifications).',
    regionalCopy:
      'Cotton Feel Voile offers a soft, cotton-like feel for scarves, hijabs, Shaylas (Sheilas), dupattas and lightweight headwear. Selected qualities may be considered for Gulf headscarves, Mauritanian Melhfa (Malahfa) and Somali Garbasaar, depending on dimensions, opacity and finish.',
    image: '/images/hero-fabric-rolls.jpg',
    qualities: ['Voile', 'Cotton Feel Voile'],
  },
  {
    order: 6,
    slug: 'metallic-jacquard',
    name: 'Metallic Jacquard Fabrics',
    shortIntro: 'Metallic Chiffon Jacquard, Metallic Satin Jacquard, Zari Roto Jacquard, and Lurex Jacquard.',
    regionalCopy:
      'Decorative woven designs with metallic-effect yarns may suit selected North African Caftan, Takchita, Gandoura and Karakou decorative applications, Gulf Jalabiya and West African occasion wear. Exact yarn composition and garment suitability vary by quality.',
    image: '/images/quality-banner.jpg',
    qualities: [
      'Metallic Chiffon Jacquard',
      'Metallic Satin Jacquard',
      'Zari Roto Jacquard',
      'Lurex Jacquard',
    ],
  },
  {
    order: 7,
    slug: 'self-jacquard',
    name: 'Self Jacquard Fabrics',
    shortIntro: 'Chiffon Jacquard, Chiffon Butti, Satin Jacquard, Legend Satin Jacquard, French Crepe Jacquard, and Roto Jacquard.',
    regionalCopy:
      'Self Jacquard fabrics feature woven patterns in Chiffon, Satin, Crepe and other constructions. Selected qualities may suit dresses, robes, North African Caftan, Gandoura and Jabador, Gulf Jalabiya and Abaya overlays, depending on garment requirements.',
    image: '/images/faq-1.jpg',
    qualities: [
      'Chiffon Jacquard',
      'Chiffon Butti',
      'Satin Jacquard',
      'Legend Satin Jacquard',
      'French Crepe Jacquard',
      'Roto Jacquard',
    ],
  },
  {
    order: 8,
    slug: 'viscose-rayon',
    name: 'Viscose / Rayon Fabrics',
    shortIntro: 'LIVA Rayon Solid Dyed, Viscose Natural Crepe, and Digitally Printed Viscose Natural Crepe.',
    image: '/images/faq-2.jpg',
    qualities: [
      'LIVA Rayon Solid Dyed',
      'Viscose Natural Crepe',
      'Digitally Printed Viscose Natural Crepe',
    ],
  },
  {
    order: 9,
    slug: 'nylon',
    name: 'Nylon Fabrics',
    shortIntro: 'Nylon Chiffon and Nylon Chiffon Dupatta Fabric.',
    image: '/images/faq-3.jpg',
    qualities: ['Nylon Chiffon', 'Nylon Chiffon Dupatta Fabric'],
  },
  {
    order: 10,
    slug: 'dobby-chanderi',
    name: 'Dobby & Chanderi Fabrics',
    shortIntro: 'Polyester Viscose (PV) Dobby, Polyester Viscose (PV) Chanderi Dobby, Chanderi Chiffon, and Tissue Chiffon.',
    image: '/images/faq-4.jpg',
    qualities: [
      'Polyester Viscose (PV) Dobby',
      'Polyester Viscose (PV) Chanderi Dobby',
      'Chanderi Chiffon',
      'Tissue Chiffon',
    ],
  },
  {
    order: 11,
    slug: 'slub-linen-look',
    name: 'Slub & Linen-Look Fabrics',
    shortIntro: 'Linen Slub, Poly Linen Slub, and Poly Linen woven qualities.',
    image: '/images/sectors/s1.jpg',
    qualities: ['Linen Slub', 'Poly Linen Slub', 'Poly Linen'],
  },
  {
    order: 12,
    slug: 'microfiber-roto',
    name: 'Microfiber & Roto Fabrics',
    shortIntro: 'Micro Roto, Microfiber Lining, Lightweight & Heavyweight Microfiber, Cotton Feel Microfiber Shirting, and Peached Finish Microfiber.',
    image: '/images/sectors/s2.jpg',
    qualities: [
      'Micro Roto Fabric',
      'Microfiber Lining Fabric',
      'Lightweight Microfiber Fabric',
      'Heavyweight Microfiber Fabric',
      'Cotton Feel Microfiber Shirting',
      'Peached Finish Microfiber Fabric',
    ],
  },
  {
    order: 13,
    slug: 'uniform-fabrics',
    name: 'Uniform Fabrics',
    shortIntro: 'Georgette Uniform Dupatta Fabric, Micro Uniform Dupatta Fabric, Russian Georgette Uniform Fabric, and Poly Crepe Uniform Fabric.',
    regionalCopy:
      'Vaibhav Silks manufactures and supplies woven fabrics for uniform applications, including Uniform Saree Fabrics and Uniform Dupatta Fabrics. We cater to uniform wholesalers, distributors, institutions and garment manufacturers. Finished uniform sarees and dupattas are also available for suitable bulk orders.',
    image: '/images/sectors/s5.jpg',
    qualities: [
      'Georgette Uniform Dupatta Fabric',
      'Micro Uniform Dupatta Fabric',
      'Russian Georgette Uniform Fabric',
      'Poly Crepe Uniform Fabric',
    ],
  },
];

// 7 Finished Textile Products
export const FINISHED_PRODUCTS: FinishedProductItem[] = [
  {
    slug: 'scarves',
    name: 'Scarves',
    products: 'Scarves',
    intro: 'Custom woven scarves in chiffon, crepe, voile, and georgette bases for wholesale and export.',
    fabrics: 'Chiffon, Voile, Georgette, Crepe & Blends',
    dimensions: 'Custom width and length per buyer specification',
    finishing: 'Solid-dyed, digitally printed, baby hem / overlock / fringe',
  },
  {
    slug: 'hijabs',
    name: 'Hijabs',
    products: 'Hijabs',
    intro: 'Lightweight and opaque woven hijabs tailored for modest fashion importers and distributors.',
    fabrics: 'Cotton Feel Voile, Chiffon, Crepe, Georgette',
    dimensions: 'Custom export dimensions per market requirement',
    finishing: 'Solid-dyed, printed, clean rolled or pin hem',
  },
  {
    slug: 'shaylas-sheilas',
    name: 'Shaylas / Sheilas',
    products: 'Shaylas',
    intro: 'Gulf-style rectangular Shaylas / Sheilas in breathable chiffon, voile, and lightweight georgette.',
    fabrics: 'Chiffon, Cotton Feel Voile, Nylon Chiffon, Georgette',
    dimensions: 'Custom rectangular dimensions per buyer spec',
    finishing: 'Solid-dyed, decorative borders, custom packing',
  },
  {
    slug: 'stoles',
    name: 'Stoles',
    products: 'Stoles',
    intro: 'Woven stoles across solid-dyed, printed, and jacquard constructions for bulk supply.',
    fabrics: 'Viscose/Rayon, Chiffon, Jacquard, Slub',
    dimensions: 'Custom width and length per order',
    finishing: 'Solid-dyed, digital print, tassel or hemmed edges',
  },
  {
    slug: 'dupattas',
    name: 'Dupattas',
    products: 'Nylon Chiffon Dupattas',
    intro: 'Nylon Chiffon Dupattas and woven dupatta qualities for domestic wholesale and export.',
    fabrics: 'Nylon Chiffon, Chiffon, Chanderi, Georgette',
    dimensions: 'Standard and custom cut lengths per requirement',
    finishing: 'Solid-dyed, printed, or ready for dyeing/embroidery',
  },
  {
    slug: 'uniform-sarees',
    name: 'Uniform Sarees',
    products: 'Russian Georgette Uniform Sarees; Poly Crepe Uniform Sarees',
    intro: 'Durable, colour-consistent uniform sarees for institutional, corporate, and educational buyers.',
    fabrics: 'Russian Georgette, Poly Crepe',
    dimensions: 'Standard saree length with blouse piece as required',
    finishing: 'Uniform-grade dyeing, printing, and bulk packing',
  },
  {
    slug: 'uniform-dupattas',
    name: 'Uniform Dupattas',
    products: 'Georgette Uniform Dupattas; Micro Uniform Dupattas',
    intro: 'Bulk uniform dupattas manufactured to institutional colour and fabric specifications.',
    fabrics: 'Georgette Uniform Fabric, Micro Uniform Fabric',
    dimensions: 'Custom institutional dimensions per order',
    finishing: 'Colour-matched solid dyeing and overlock/hem finishing',
  },
];

// 11 Fabric Applications
export const APPLICATIONS_LIST: ApplicationItem[] = [
  { slug: 'womens-apparel', name: "Women's Apparel", examples: 'Dresses, tops, blouses, skirts and gowns', summary: 'Chiffon, Crepe, Satin, Georgette, Viscose/Rayon and Dobby qualities for women’s apparel.' },
  { slug: 'modest-fashion', name: 'Modest Fashion', examples: 'Abayas, hijabs, Shaylas and kaftans', summary: 'Voile, Chiffon, Crepe, Georgette and Jacquard qualities suited to modest wear.' },
  { slug: 'traditional-ethnic-wear', name: 'Traditional & Ethnic Wear', examples: 'Sarees, dupattas and traditional garments', summary: 'Georgette, Chiffon, Satin, Jacquard and Chanderi qualities for traditional clothing.' },
  { slug: 'north-african-garments', name: 'North African Garments', examples: 'Caftan, Takchita, Gandoura, Djellaba and Galabeya', summary: 'Satin, French Crepe, Chiffon and Metallic/Self Jacquard qualities for North African styles.' },
  { slug: 'african-wraps-headwear', name: 'African Wraps & Headwear', examples: 'Melhfa, Toub, Dirac, Garbasaar and head wraps', summary: 'Cotton Feel Voile, Chiffon and lightweight woven fabrics subject to dimensions and finish.' },
  { slug: 'lingerie-nightwear', name: 'Lingerie & Nightwear', examples: 'Lingerie, kimono robes, dressing gowns and sleepwear', summary: 'Japanese Satin Crepe, French Crepe, and French Crepe Self Jacquard qualities.' },
  { slug: 'uniforms', name: 'Uniforms', examples: 'Uniform sarees, dupattas and institutional clothing', summary: 'Russian Georgette, 70×68 Georgette, Poly Crepe and Micro uniform fabrics and finished sets.' },
  { slug: 'garment-lining', name: 'Garment Lining', examples: 'Garment lining and bottom lining', summary: 'Microfiber Lining Fabric, Lightweight Microfiber and Plain Satin lining qualities.' },
  { slug: 'shirting', name: 'Shirting', examples: 'Cotton-feel and peached-finish shirting', summary: 'Cotton Feel Microfiber Shirting, Peached Finish Microfiber and Slub/Linen-look fabrics.' },
  { slug: 'decoration-events', name: 'Decoration & Events', examples: 'Lightweight decorative fabrics', summary: 'Chiffon, Voile, Satin and Metallic Jacquard decorative woven fabrics.' },
  { slug: 'embroidery-printing', name: 'Embroidery & Printing', examples: 'Suitable base fabrics for further processing', summary: 'Viscose Natural Crepe, Chiffon, Georgette and Crepe bases for embroidery and digital printing.' },
];

// 5 Regional Market Landing Pages
export const REGIONAL_MARKETS: RegionalMarketItem[] = [
  {
    slug: 'north-african-traditional-wear-fabrics',
    title: 'North African Traditional Wear Fabrics | Vaibhav Silks',
    h1: 'Fabrics for Moroccan, Algerian & Egyptian Traditional Clothing',
    metaDescription: 'Explore fabrics for Moroccan Caftans, Algerian Gandouras and Egyptian Galabeyas: chiffon, crepe, satin and jacquard.',
    intro: 'Vaibhav Silks offers woven fabrics for importers, wholesalers and garment manufacturers targeting North Africa, including Morocco, Algeria, Egypt, Tunisia and Libya.',
    highlights: [
      { region: 'Morocco', copy: 'Selected Satin, French Crepe, Chiffon and Jacquard qualities may be considered for Caftans (Kaftans), Takchita, Gandoura, Jabador and selected Djellaba designs.' },
      { region: 'Algeria', copy: 'Selected Satin, Crepe and decorative Jacquard qualities may suit Gandoura, Caftan and decorative elements of Karakou-style occasion wear, depending on construction and finish.' },
      { region: 'Egypt', copy: 'Selected woven fabrics may suit Egyptian Galabeya (Galabiya / Gallabeya), Kaftan-style garments, robes and dresses, depending on weight, opacity and drape.' },
    ],
  },
  {
    slug: 'gulf-traditional-wear-fabrics',
    title: 'Gulf Traditional Wear & Modest Fashion Fabrics | Vaibhav Silks',
    h1: 'Fabrics for Gulf Traditional Wear & Modest Fashion',
    metaDescription: 'Chiffon, voile, crepe, satin and jacquard for selected Gulf headwear and modest fashion applications.',
    intro: 'Vaibhav Silks welcomes fabric enquiries from buyers in UAE, Saudi Arabia, Oman, Qatar, Kuwait and Bahrain.',
    highlights: [
      { region: 'Headwear', copy: 'Selected Chiffon and Cotton Feel Voile may suit Shayla, Sheila and Hijab headwear. Custom finished headwear can be discussed for suitable bulk quantities.' },
      { region: 'Modest Fashion', copy: 'Crepe, Satin, Georgette and decorative Jacquard may suit Jalabiya (Jellabiya), selected Abaya designs and modest fashion.' },
    ],
  },
  {
    slug: 'west-african-clothing-fabrics',
    title: 'West African Clothing Fabrics | Vaibhav Silks',
    h1: 'Fabrics for West African Traditional Clothing',
    metaDescription: 'Explore crepe, satin, chiffon and decorative jacquard for selected West African clothing and occasion wear.',
    intro: 'For buyers in Senegal, Mali, Guinea, Nigeria and Ghana, selected Crepe, Satin, Chiffon, Georgette and Jacquard qualities may suit women’s Boubou (Bubu), flowing dresses, embroidery and occasion wear.',
    highlights: [
      { region: 'Specification Guidance', copy: 'Confirm required weight, width and opacity; lightweight chiffon is not a universal base for structured Agbada garments.' },
    ],
  },
  {
    slug: 'east-african-clothing-fabrics',
    title: 'East African Clothing Fabrics | Vaibhav Silks',
    h1: 'Fabrics for East African Traditional Clothing',
    metaDescription: 'Lightweight woven fabric options for Somali Dirac, Garbasaar and other selected clothing applications.',
    intro: 'For buyers in Somalia, Djibouti, Ethiopia and Kenya, selected Chiffon, Voile and decorative woven fabrics may be considered for Somali Dirac (Diraac), Garbasaar head coverings and other lightweight clothing applications.',
    highlights: [
      { region: 'Selection Note', copy: 'Confirm reference fabric, width, transparency and finish for target market alignment.' },
    ],
  },
  {
    slug: 'african-wraps-headwear',
    title: 'African Wrap & Headwear Fabrics | Vaibhav Silks',
    h1: 'Fabrics for African Wraps & Headwear',
    metaDescription: 'Lightweight woven fabrics for selected African wraps, scarves and headwear.',
    intro: 'Selected lightweight fabrics may be considered for Mauritanian Melhfa (Malahfa), Sudanese Toub (Toob), scarves and wraps, subject to required dimensions, drape and finish.',
    highlights: [
      { region: 'Custom Dimensions', copy: 'Full-container (20ft/40ft) export supply tailored to buyer width, opacity, and packing requirements.' },
    ],
  },
];

export function findCategoryBySlug(slug: string): FabricCategory | undefined {
  return FABRIC_CATEGORIES.find((c) => c.slug === slug);
}

export function findQualityBySlugs(
  categorySlug: string,
  productSlug: string
): { category: FabricCategory; qualityName: string } | undefined {
  const category = findCategoryBySlug(categorySlug);
  if (!category) return undefined;
  const qualityName = category.qualities.find((q) => toSlug(q) === productSlug);
  if (!qualityName) return undefined;
  return { category, qualityName };
}
