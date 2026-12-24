import { Locale } from './i18n';

type LocMap = Partial<Record<Exclude<Locale, 'en'>, string>>;

export const CATEGORY_I18N: Record<string, { name: LocMap; shortIntro?: LocMap }> = {
  chiffon: {
    name: { fr: 'Tissus Mousseline', ar: 'أقمشة الشيفون', es: 'Tejidos de Gasa (Chiffon)' },
    shortIntro: {
      fr: 'Mousseline Hi-Multi, Weightless, 60 g, Dani, Satin Mousseline et Nylon.',
      ar: 'شيفون هاي ملتي، شيفون خفيف الوزن، شيفون 60 جرام، شيفون داني، شيفون ساتان وشيفون نايلون.',
      es: 'Chiffon Hi-Multi, Weightless, 60 g, Dani, Satén Chiffon y Chiffon de Nailon.',
    },
  },
  crepe: {
    name: { fr: 'Tissus Crêpe', ar: 'أقمشة الكريب', es: 'Tejidos Crepé' },
    shortIntro: {
      fr: 'Crêpe Américain, Crêpe Français, Moss Crêpe, Crêpe Satin et Viscose Naturelle.',
      ar: 'كريب أمريكي، كريب فرنسي، موس كريب، كريب ساتان وكريب فيسكوز طبيعي.',
      es: 'Crepé Americano, Crepé Francés, Moss Crepé, Crepé Satén y Viscosa Natural.',
    },
  },
  satin: {
    name: { fr: 'Tissus Satin', ar: 'أقمشة الساتان', es: 'Tejidos Satén' },
    shortIntro: {
      fr: 'Satin Crêpe Japonais, Moss Satin, Satin Mat et Satin Uni.',
      ar: 'ساتان كريب ياباني، موس ساتان، ساتان مطفي وساتان سادة.',
      es: 'Satén Crepé Japonés, Moss Satén, Satén Mate y Satén Liso.',
    },
  },
  georgette: {
    name: { fr: 'Tissus Georgette', ar: 'أقمشة الجورجيت', es: 'Tejidos Georgette' },
    shortIntro: {
      fr: 'Georgette Russe, Lion Georgette et Georgette 70 × 68.',
      ar: 'جورجيت روسي، لايون جورجيت وجورجيت 70 × 68.',
      es: 'Georgette Ruso, Lion Georgette y Georgette 70 × 68.',
    },
  },
  voile: {
    name: { fr: 'Tissus Voile', ar: 'أقمشة الفوال', es: 'Tejidos Voile' },
    shortIntro: {
      fr: 'Voile et Voile Toucher Coton (construction tissée synthétique).',
      ar: 'فوال وفوال بملمس القطن (نسيج صناعي منسوج).',
      es: 'Voile y Voile Tacto Algodón (construcción tejida sintética).',
    },
  },
  'metallic-jacquard': {
    name: { fr: 'Jacquard Métallique', ar: 'جاكار معدني', es: 'Jacquard Metálico' },
    shortIntro: {
      fr: 'Mousseline Jacquard Métallique, Satin Jacquard Métallique, Zari Roto et Lurex.',
      ar: 'شيفون جاكار معدني، ساتان جاكار معدني، زاري روتو ولوريكس جاكار.',
      es: 'Gasa Jacquard Metálica, Satén Jacquard Metálico, Zari Roto y Lurex.',
    },
  },
  'self-jacquard': {
    name: { fr: 'Jacquard Uni (Self)', ar: 'جاكار سادة', es: 'Jacquard Liso (Self)' },
    shortIntro: {
      fr: 'Jacquard Mousseline, Butti, Satin, Legend Satin, Crêpe Français et Roto.',
      ar: 'شيفون جاكار، شيفون بوتي، ساتان جاكار، كريب فرنسي جاكار وروتو جاكار.',
      es: 'Jacquard Gasa, Butti, Satén, Crepé Francés y Roto Jacquard.',
    },
  },
  'viscose-rayon': {
    name: { fr: 'Tissus Viscose / Rayonne', ar: 'أقمشة الفيسكوز / الرايون', es: 'Tejidos Viscosa / Rayón' },
    shortIntro: {
      fr: 'Rayonne LIVA teinte unie, Crêpe Naturel Viscose et imprimé numérique.',
      ar: 'رايون LIVA مصبوغ سادة، كريب فيسكوز طبيعي وكريب فيسكوز مطبوع رقمياً.',
      es: 'Rayón LIVA teñido liso, Crepé Natural Viscosa e impresión digital.',
    },
  },
  nylon: {
    name: { fr: 'Tissus Nylon', ar: 'أقمشة النايلون', es: 'Tejidos Nailon' },
    shortIntro: {
      fr: 'Mousseline Nylon et Tissu Dupatta en Mousseline Nylon.',
      ar: 'شيفون نايلون وقماش دوباتا شيفون نايلون.',
      es: 'Gasa de Nailon y Tejido Dupatta de Gasa Nailon.',
    },
  },
  'dobby-chanderi': {
    name: { fr: 'Tissus Dobby & Chanderi', ar: 'أقمشة دوبي وشانديري', es: 'Tejidos Dobby y Chanderi' },
    shortIntro: {
      fr: 'Dobby PV, Chanderi Dobby PV, Chanderi Mousseline et Tissue Mousseline.',
      ar: 'دوبي PV، شانديري دوبي PV، شانديري شيفون وتيشو شيفون.',
      es: 'Dobby PV, Chanderi Dobby PV, Chanderi Gasa y Tissue Gasa.',
    },
  },
  'slub-linen-look': {
    name: { fr: 'Tissus Slub & Aspect Lin', ar: 'أقمشة سلاب ومظهر الكتان', es: 'Tejidos Slub y Aspecto Lino' },
    shortIntro: {
      fr: 'Lin Slub, Poly Lin Slub et qualités tissées Poly Lin.',
      ar: 'كتان سلاب، بولي لينن سلاب وأقمشة بولي لينن منسوجة.',
      es: 'Lino Slub, Poli Lino Slub y calidades tejidas Poli Lino.',
    },
  },
  'microfiber-roto': {
    name: { fr: 'Tissus Microfibre & Roto', ar: 'أقمشة مايكروفايبر وروتو', es: 'Tejidos Microfibra y Roto' },
    shortIntro: {
      fr: 'Micro Roto, Doublure Microfibre, Microfibre Légère/Lourde et Toucher Pêche.',
      ar: 'مايكرو روتو، بطانة مايكروفايبر، مايكروفايبر خفيف وثقيل وملمس الخوخ.',
      es: 'Micro Roto, Forro Microfibra, Microfibra Ligera/Pesada y Tacto Melocotón.',
    },
  },
  'uniform-fabrics': {
    name: { fr: 'Tissus d’Uniforme', ar: 'أقمشة الزي الموحد', es: 'Tejidos para Uniformes' },
    shortIntro: {
      fr: 'Georgette Dupatta Uniforme, Micro Dupatta, Georgette Russe et Poly Crêpe Uniforme.',
      ar: 'جورجيت دوباتا للزي الموحد، مايكرو دوباتا، جورجيت روسي وبولي كريب للزي الموحد.',
      es: 'Georgette Dupatta Uniforme, Micro Dupatta, Georgette Ruso y Poli Crepé Uniforme.',
    },
  },
};

export const FINISHED_I18N: Record<string, { name: LocMap; intro?: LocMap }> = {
  scarves: {
    name: { fr: 'Foulards', ar: 'أوشحة', es: 'Pañuelos / Bufandas' },
    intro: {
      fr: 'Foulards tissés sur mesure en mousseline, crêpe, voile et georgette pour gros et export.',
      ar: 'أوشحة منسوجة مخصصة من الشيفون والكريب والفوال والجورجيت للجملة والتصدير.',
      es: 'Pañuelos tejidos a medida en gasa, crepé, voile y georgette para mayoristas y exportación.',
    },
  },
  hijabs: {
    name: { fr: 'Hijabs', ar: 'حجاب', es: 'Hijabs' },
    intro: {
      fr: 'Hijabs tissés légers et opaques conçus pour les importateurs et distributeurs de mode pudique.',
      ar: 'حجاب منسوج خفيف وغير شفاف مصمم لمستوردي وموزعي الأزياء المحتشمة.',
      es: 'Hijabs tejidos ligeros y opacos para importadores y distribuidores de moda modesta.',
    },
  },
  'shaylas-sheilas': {
    name: { fr: 'Shaylas / Sheilas', ar: 'شيلات', es: 'Shaylas / Sheilas' },
    intro: {
      fr: 'Shaylas rectangulaires style Golfe en mousseline respirante, voile et georgette légère.',
      ar: 'شيلات مستطيلة بأسلوب الخليج من الشيفون والفوال والجورجيت الخفيف.',
      es: 'Shaylas rectangulares estilo Golfo en gasa transpirable, voile y georgette ligera.',
    },
  },
  stoles: {
    name: { fr: 'Étoles', ar: 'شالات', es: 'Estolas' },
    intro: {
      fr: 'Étoles tissées teintes unies, imprimées et jacquard pour approvisionnement en gros.',
      ar: 'شالات منسوجة مصبوغة سادة ومطبوعة وجاكار للتوريد بالجملة.',
      es: 'Estolas tejidas teñidas lisas, estampadas y jacquard para suministro al por mayor.',
    },
  },
  dupattas: {
    name: { fr: 'Dupattas', ar: 'دوباتا', es: 'Dupattas' },
    intro: {
      fr: 'Dupattas en mousseline nylon et qualités tissées pour le marché national et l’export.',
      ar: 'دوباتا شيفون نايلون وأقمشة منسوجة للسوق المحلي والتصدير.',
      es: 'Dupattas en gasa de nailon y calidades tejidas para mercado nacional y exportación.',
    },
  },
  'uniform-sarees': {
    name: { fr: 'Saris d’Uniforme', ar: 'ساري الزي الموحد', es: 'Saris de Uniforme' },
    intro: {
      fr: 'Saris d’uniforme durables à couleur constante pour écoles, entreprises et institutions.',
      ar: 'ساري زي موحد متين بثبات ألوان عالٍ للمدارس والشركات والمؤسسات.',
      es: 'Saris de uniforme duraderos con consistencia de color para colegios y empresas.',
    },
  },
  'uniform-dupattas': {
    name: { fr: 'Dupattas d’Uniforme', ar: 'دوباتا الزي الموحد', es: 'Dupattas de Uniforme' },
    intro: {
      fr: 'Dupattas d’uniforme en gros fabriquées selon les spécifications institutionnelles.',
      ar: 'دوباتا زي موحد بالجملة مصنعة وفق مواصفات الألوان والأقمشة المؤسسية.',
      es: 'Dupattas de uniforme al por mayor fabricadas según especificaciones institucionales.',
    },
  },
};

export const APPLICATION_I18N: Record<string, { name: LocMap; summary?: LocMap }> = {
  'womens-apparel': { name: { fr: 'Prêt-à-porter féminin', ar: 'ملابس نسائية', es: 'Moda Femenina' } },
  'modest-fashion': { name: { fr: 'Mode Pudique (Modest Fashion)', ar: 'الأزياء المحتشمة', es: 'Moda Modesta' } },
  'traditional-ethnic-wear': { name: { fr: 'Tenues Traditionnelles & Ethniques', ar: 'الأزياء التقليدية والتراثية', es: 'Ropa Tradicional y Étnica' } },
  'north-african-garments': { name: { fr: 'Vêtements d’Afrique du Nord', ar: 'ملابس شمال أفريقيا', es: 'Prendas del Norte de África' } },
  'african-wraps-headwear': { name: { fr: 'Voiles & Coiffes Africaines', ar: 'الأغطية واللفات الأفريقية', es: 'Envolturas y Tocados Africanos' } },
  'lingerie-nightwear': { name: { fr: 'Lingerie & Nuit', ar: 'لانجيري وملابس نوم', es: 'Lencería y Ropa de Dormir' } },
  uniforms: { name: { fr: 'Uniformes Institutionnels', ar: 'الزي الموحد', es: 'Uniformes' } },
  'garment-lining': { name: { fr: 'Doublure de Vêtements', ar: 'بطانة الملابس', es: 'Forro para Prendas' } },
  shirting: { name: { fr: 'Chemiserie', ar: 'أقمشة القمصان', es: 'Camisería' } },
  'decoration-events': { name: { fr: 'Décoration & Événements', ar: 'الديكور والمناسبات', es: 'Decoración y Eventos' } },
  'embroidery-printing': { name: { fr: 'Broderie & Impression', ar: 'التطريز والطباعة', es: 'Bordado e Impresión' } },
};

export function localizeCategory<T extends { slug: string; name: string; shortIntro?: string }>(
  cat: T,
  locale: Locale
): T {
  if (locale === 'en') return cat;
  const entry = CATEGORY_I18N[cat.slug];
  if (!entry) return cat;
  return {
    ...cat,
    name: entry.name[locale] || cat.name,
    shortIntro: (entry.shortIntro?.[locale] || cat.shortIntro) as T['shortIntro'],
  };
}

export function localizeFinished<T extends { slug: string; name: string; intro: string }>(
  item: T,
  locale: Locale
): T {
  if (locale === 'en') return item;
  const entry = FINISHED_I18N[item.slug];
  if (!entry) return item;
  return {
    ...item,
    name: entry.name[locale] || item.name,
    intro: entry.intro?.[locale] || item.intro,
  };
}

export function localizeApplication<T extends { slug: string; name: string }>(
  item: T,
  locale: Locale
): T {
  if (locale === 'en') return item;
  const entry = APPLICATION_I18N[item.slug];
  if (!entry) return item;
  return {
    ...item,
    name: entry.name[locale] || item.name,
  };
}
