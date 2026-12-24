export const SUPPORTED_LOCALES = ['en', 'fr', 'ar', 'es'] as const;
export type Locale = (typeof SUPPORTED_LOCALES)[number];
export const DEFAULT_LOCALE: Locale = 'en';

export function isValidLocale(value: string): value is Locale {
  return SUPPORTED_LOCALES.includes(value as Locale);
}

export function isRtlLocale(locale: Locale): boolean {
  return locale === 'ar';
}

export interface LocalizedText {
  en: string;
  fr?: string;
  ar?: string;
  es?: string;
}

export function pickLocalized(text: LocalizedText | undefined, locale: Locale): string {
  if (!text) return '';
  return text[locale] || text.en || '';
}

export const LOCALE_LABELS: Record<Locale, string> = {
  en: 'English',
  fr: 'Français',
  ar: 'العربية',
  es: 'Español',
};

export interface UiDictionary {
  nav: {
    home: string;
    about: string;
    fabrics: string;
    finished: string;
    applications: string;
    export: string;
    contact: string;
    getQuote: string;
  };
  hero: {
    subtitle: string;
    h1: string;
    explore: string;
  };
  cta: {
    sendEnquiry: string;
    whatsapp: string;
    viewRange: string;
  };
  collection: {
    eyebrow: string;
    heading: string;
    viewRange: string;
    viewAll: string;
    items: [string, string, string, string];
  };
  applicationsSection: {
    heading: string;
    subheading: string;
    sectors: [string, string, string, string, string];
  };
  quality: {
    eyebrow: string;
    heading: string;
    body: string;
    pillars: [string, string, string, string];
  };
  faq: {
    eyebrow: string;
    heading: string;
    subheading: string;
    items: Array<{ q: string; a: string }>;
  };
  blog: {
    eyebrow: string;
    heading: string;
    readGuide: string;
  };
  footer: {
    stats: [string, string, string, string];
    statement: string;
    cta: string;
    catalogueCompany: string;
    resources: string;
    visitUs: string;
    contact: string;
    requestQuote: string;
    catalogue: string;
    privacy: string;
    terms: string;
    whatsapp: string;
    emailSales: string;
    callOffice: string;
    copyright: string;
  };
  enquiry: {
    sec1: string;
    sec2: string;
    company: string;
    contactPerson: string;
    country: string;
    email: string;
    phone: string;
    businessType: string;
    quality: string;
    quantity: string;
    gsm: string;
    width: string;
    colour: string;
    application: string;
    port: string;
    upload: string;
    additional: string;
    consent: string;
    submit: string;
    submitting: string;
  };
}

export const UI_STRINGS: Record<Locale, UiDictionary> = {
  en: {
    nav: {
      home: 'Home',
      about: 'About Us',
      fabrics: 'Fabrics',
      finished: 'Finished Products',
      applications: 'Applications',
      export: 'Export',
      contact: 'Contact Us',
      getQuote: 'Get a quote',
    },
    hero: {
      subtitle: 'Polyester, Viscose, Nylon & Blended Woven Fabrics',
      h1: 'Woven Fabric Manufacturer & Exporter in India',
      explore: 'Explore',
    },
    cta: {
      sendEnquiry: 'Send Bulk Enquiry',
      whatsapp: 'WhatsApp',
      viewRange: 'View Range',
    },
    collection: {
      eyebrow: 'Explore the Collection',
      heading: 'Fabric, with purpose.',
      viewRange: 'View Range',
      viewAll: 'View All Fabric Categories',
      items: ['Chiffon', 'Crepe', 'Satin', 'Georgette'],
    },
    applicationsSection: {
      heading: 'Woven textiles across every garment sector',
      subheading:
        'From embroidery and digital printing to modest fashion, headwear, and institutional uniforms worldwide.',
      sectors: [
        'Embroidery & Embellishment',
        'Modest Fashion & Abayas',
        'Scarves, Hijabs & Headwear',
        'Traditional & Occasion Wear',
        'Uniforms & Apparel',
      ],
    },
    quality: {
      eyebrow: 'Made to Perform',
      heading: 'Consistency is our signature.',
      body: 'Our fabrics are produced according to defined specifications and buyer requirements. Fabric inspection, cutting, and packing are carried out at our own facility in Surat for dependable bulk supply.',
      pillars: [
        'Defined specifications',
        'In-house inspection',
        'Custom cutting & packing',
        'Full-container supply',
      ],
    },
    faq: {
      eyebrow: 'Frequently Asked',
      heading: 'Detailed FAQ to clarify everything you want',
      subheading:
        'Key details on our woven fabric qualities, in-house Surat inspection, and full-container export supply.',
      items: [
        {
          q: 'What types of fabrics do you manufacture?',
          a: 'We specialize in polyester, viscose (rayon), nylon, and blended woven fabrics across 13 core categories including chiffon, crepe, satin, georgette, voile, jacquard, and uniform fabrics, alongside finished scarves, hijabs, stoles, and dupattas.',
        },
        {
          q: 'How are international export orders handled?',
          a: 'International orders are primarily handled in full-container quantities (20-foot or 40-foot containers). Share your required fabric quality, GSM, width, colours, and destination port to discuss availability and commercial terms.',
        },
        {
          q: 'Where are inspection and packing carried out?',
          a: 'Fabric inspection, cutting, and export-grade packing are carried out at our own facility in Surat, Gujarat, India, according to agreed buyer specifications.',
        },
        {
          q: 'How do I request a bulk quotation?',
          a: 'Submit your fabric specifications via our Request a Quote form, or connect directly with our export desk on WhatsApp (+91 8000123187) or email (sales@vaibhavsilks.com).',
        },
      ],
    },
    blog: {
      eyebrow: 'Textile Insights',
      heading: 'From fibers to woven guides and export insights',
      readGuide: 'Read guide →',
    },
    footer: {
      stats: [
        'Established in Surat, India',
        'Core Woven Fabric Categories',
        'Finished Textile Product Lines',
        'Full-Container Export Supply',
      ],
      statement: 'Trusted woven fabric manufacturer & exporter since 1990.',
      cta: 'Request a Bulk Quote',
      catalogueCompany: 'Catalogue & Company',
      resources: 'Resources',
      visitUs: 'Visit us',
      contact: 'Contact',
      requestQuote: 'Request a Quote',
      catalogue: 'Catalogue',
      privacy: 'Privacy Policy',
      terms: 'Terms',
      whatsapp: 'WhatsApp',
      emailSales: 'Email Sales',
      callOffice: 'Call Office',
      copyright: 'Copyright © 2026 Vaibhav Silks. All rights reserved.',
    },
    enquiry: {
      sec1: '1. Company & Contact Details',
      sec2: '2. Fabric & Export Requirements',
      company: 'Company Name *',
      contactPerson: 'Contact Person *',
      country: 'Country *',
      email: 'Email Address *',
      phone: 'Contact Number / WhatsApp Number',
      businessType: 'Business Type',
      quality: 'Required Fabric Quality *',
      quantity: 'Required Quantity *',
      gsm: 'Fabric GSM',
      width: 'Fabric Width',
      colour: 'Colour / Design Requirements',
      application: 'Intended Fabric Application',
      port: 'Destination Port (for export enquiries)',
      upload: 'Reference Image / Sample / Spec Sheet',
      additional: 'Additional Requirements',
      consent:
        'I agree that Vaibhav Silks may use these details to respond to this B2B quotation enquiry.',
      submit: 'Submit B2B Enquiry',
      submitting: 'Submitting...',
    },
  },
  fr: {
    nav: {
      home: 'Accueil',
      about: 'À Propos',
      fabrics: 'Tissus',
      finished: 'Produits Finis',
      applications: 'Applications',
      export: 'Exportation',
      contact: 'Contact',
      getQuote: 'Demander un devis',
    },
    hero: {
      subtitle: 'Tissus Polyester, Viscose, Nylon & Mélangés',
      h1: 'Fabricant & Exportateur de Tissus Tissés en Inde',
      explore: 'Explorer',
    },
    cta: {
      sendEnquiry: 'Envoyer une Demande',
      whatsapp: 'WhatsApp',
      viewRange: 'Voir la Gamme',
    },
    collection: {
      eyebrow: 'Explorer la Collection',
      heading: 'Des tissus conçus pour vos besoins.',
      viewRange: 'Voir la Gamme',
      viewAll: 'Voir toutes les catégories de tissus',
      items: ['Tissu Mousseline', 'Tissu Crêpe', 'Tissu Satin', 'Georgette'],
    },
    applicationsSection: {
      heading: 'Des textiles tissés pour chaque secteur',
      subheading:
        'De la broderie et l’impression numérique à la mode pudique, aux foulards et aux uniformes dans le monde entier.',
      sectors: [
        'Broderie & Ornementation',
        'Mode Pudique & Abayas',
        'Foulards & Hijabs',
        'Vêtements Traditionnels & Caftan',
        'Uniformes & Confection',
      ],
    },
    quality: {
      eyebrow: 'Qualité & Précision',
      heading: 'La régularité est notre signature.',
      body: 'Nos tissus sont produits selon des spécifications définies. L’inspection, la coupe et l’emballage sont effectués dans notre propre installation à Surat pour un approvisionnement fiable en gros.',
      pillars: [
        'Spécifications définies',
        'Inspection en interne',
        'Coupe & emballage sur mesure',
        'Expédition par conteneur',
      ],
    },
    faq: {
      eyebrow: 'Questions Fréquentes',
      heading: 'FAQ détaillée pour tout clarifier',
      subheading:
        'Informations clés sur nos tissus en gros, notre inspection à Surat et nos exportations par conteneur.',
      items: [
        {
          q: 'Quels types de tissus fabriquez-vous ?',
          a: 'Nous sommes spécialisés dans les tissus en polyester, viscose (rayonne), nylon et mélangés sur 13 catégories (tissu mousseline, tissu crêpe, tissu satin, georgette, voile, tissu jacquard, tissus uniformes) ainsi que les foulards, hijabs, étoles et dupattas.',
        },
        {
          q: 'Comment sont gérées les commandes à l’export ?',
          a: 'Les commandes internationales sont principalement traitées par conteneurs complets (20 pieds ou 40 pieds). Indiquez la qualité, le grammage (GSM), la largeur, les coloris et le port de destination.',
        },
        {
          q: 'Où sont réalisés l’inspection et l’emballage ?',
          a: 'L’inspection, la coupe et l’emballage export sont réalisés dans notre propre installation à Surat, Gujarat, Inde.',
        },
        {
          q: 'Comment demander un devis en gros ?',
          a: 'Soumettez vos spécifications via notre formulaire Demander un devis, ou contactez notre équipe export sur WhatsApp (+91 8000123187) ou par e-mail (sales@vaibhavsilks.com).',
        },
      ],
    },
    blog: {
      eyebrow: 'Actualités Textiles',
      heading: 'Des fibres aux guides techniques et conseils d’exportation',
      readGuide: 'Lire le guide →',
    },
    footer: {
      stats: [
        'Fondé à Surat, Inde',
        'Catégories de tissus tissés',
        'Gammes de produits finis',
        'Exportation par conteneur complet',
      ],
      statement: 'Fabricant & exportateur de tissus tissés depuis 1990.',
      cta: 'Demander un devis en gros',
      catalogueCompany: 'Catalogue & Entreprise',
      resources: 'Ressources',
      visitUs: 'Adresse',
      contact: 'Contact',
      requestQuote: 'Demander un devis',
      catalogue: 'Catalogue',
      privacy: 'Confidentialité',
      terms: 'Conditions',
      whatsapp: 'WhatsApp',
      emailSales: 'E-mail Ventes',
      callOffice: 'Appeler le bureau',
      copyright: 'Copyright © 2026 Vaibhav Silks. Tous droits réservés.',
    },
    enquiry: {
      sec1: '1. Coordonnées de l’entreprise',
      sec2: '2. Spécifications du tissu & export',
      company: 'Nom de l’entreprise *',
      contactPerson: 'Personne de contact *',
      country: 'Pays *',
      email: 'Adresse e-mail *',
      phone: 'Téléphone / WhatsApp',
      businessType: 'Type d’activité',
      quality: 'Qualité de tissu requise *',
      quantity: 'Quantité requise *',
      gsm: 'Grammage (GSM)',
      width: 'Largeur du tissu',
      colour: 'Couleur / Dessin requis',
      application: 'Application prévue',
      port: 'Port de destination (export)',
      upload: 'Image de référence / Fiche technique',
      additional: 'Exigences supplémentaires',
      consent:
        'J’accepte que Vaibhav Silks utilise ces informations pour répondre à cette demande de devis B2B.',
      submit: 'Envoyer la demande B2B',
      submitting: 'Envoi en cours...',
    },
  },
  ar: {
    nav: {
      home: 'الرئيسية',
      about: 'من نحن',
      fabrics: 'الأقمشة',
      finished: 'المنتجات الجاهزة',
      applications: 'التطبيقات',
      export: 'التصدير',
      contact: 'اتصل بنا',
      getQuote: 'طلب عرض سعر',
    },
    hero: {
      subtitle: 'أقمشة البوليستر والفيسكوز والنايلون والمخلوطة المنسوجة',
      h1: 'مصنع ومصدر للأقمشة المنسوجة في الهند',
      explore: 'استكشف',
    },
    cta: {
      sendEnquiry: 'إرسال طلب جملة',
      whatsapp: 'واتساب',
      viewRange: 'عرض التشكيلة',
    },
    collection: {
      eyebrow: 'استكشف المجموعة',
      heading: 'أقمشة منسوجة بدقة واحترافية.',
      viewRange: 'عرض التشكيلة',
      viewAll: 'عرض جميع فئات الأقمشة',
      items: ['شيفون', 'كريب', 'ساتان', 'جورجيت'],
    },
    applicationsSection: {
      heading: 'أقمشة منسوجة لجميع قطاعات الملابس',
      subheading:
        'من التطريز والطباعة الرقمية إلى الأزياء المحتشمة والأوشحة والزي الموحد حول العالم.',
      sectors: [
        'التطريز والزخرفة',
        'الأزياء المحتشمة والعبايات',
        'الأوشحة والحجاب والشيلات',
        'الملابس التقليدية والمناسبات',
        'الزي الموحد والملابس',
      ],
    },
    quality: {
      eyebrow: 'صُنعت للأداء',
      heading: 'الثبات والجودة هما بصمتنا.',
      body: 'يتم إنتاج أقمشتنا وفق مواصفات محددة ومتطلبات المشترين. يتم الفحص والقص والتعبئة في منشأتنا الخاصة في سورات لضمان توريد موثوق بالجملة.',
      pillars: [
        'مواصفات محددة بدقة',
        'فحص داخلي للجودة',
        'قص وتعبئة مخصصة',
        'توريد حاويات كاملة',
      ],
    },
    faq: {
      eyebrow: 'الأسئلة الشائعة',
      heading: 'أسئلة شائعة لتوضيح كل ما تحتاجه',
      subheading:
        'تفاصيل أساسية حول أنواع الأقمشة المنسوجة والفحص الداخلي في سورات والشحن بالحاويات.',
      items: [
        {
          q: 'ما أنواع الأقمشة التي تصنعونها؟',
          a: 'نحن متخصصون في أقمشة البوليستر والفيسكوز والنايلون والأقمشة المخلوطة عبر 13 فئة تشمل الشيفون والكريب والساتان والجورجيت والفوال والجاكار وأقمشة الزي الموحد، بالإضافة إلى الأوشحة والحجاب والشيلات.',
        },
        {
          q: 'كيف تتم طلبات التصدير الدولية؟',
          a: 'يتم التعامل مع طلبات التصدير الدولية بشكل أساسي بكميات حاويات كاملة (20 قدماً أو 40 قدماً). شاركنا نوع القماش والوزن (GSM) والعرض والألوان وميناء الوصول.',
        },
        {
          q: 'أين يتم الفحص والتعبئة؟',
          a: 'يتم فحص الأقمشة وقصها وتعبئتها للتصدير في منشأتنا الخاصة في سورات، غوجارات، الهند.',
        },
        {
          q: 'كيف أطلب عرض سعر بالجملة؟',
          a: 'أرسل مواصفاتك عبر نموذج طلب عرض السعر، أو تواصل مباشرة عبر واتساب (+91 8000123187) أو البريد الإلكتروني (sales@vaibhavsilks.com).',
        },
      ],
    },
    blog: {
      eyebrow: 'رؤى النسيج',
      heading: 'من الألياف إلى أدلة الأقمشة والتصدير',
      readGuide: 'اقرأ الدليل ←',
    },
    footer: {
      stats: [
        'تأسست في سورات، الهند',
        'فئات الأقمشة المنسوجة',
        'خطوط المنتجات الجاهزة',
        'توريد حاويات كاملة للتصدير',
      ],
      statement: 'مصنع ومصدر موثوق للأقمشة المنسوجة منذ عام 1990.',
      cta: 'اطلب عرض سعر بالجملة',
      catalogueCompany: 'الكتالوج والشركة',
      resources: 'المصادر',
      visitUs: 'العنوان',
      contact: 'التواصل',
      requestQuote: 'طلب عرض سعر',
      catalogue: 'الكتالوج',
      privacy: 'سياسة الخصوصية',
      terms: 'الشروط والأحكام',
      whatsapp: 'واتساب',
      emailSales: 'بريد المبيعات',
      callOffice: 'اتصل بالمكتب',
      copyright: '© 2026 Vaibhav Silks. جميع الحقوق محفوظة.',
    },
    enquiry: {
      sec1: '1. بيانات الشركة والتواصل',
      sec2: '2. مواصفات القماش والتصدير',
      company: 'اسم الشركة *',
      contactPerson: 'الشخص المسؤول *',
      country: 'الدولة *',
      email: 'البريد الإلكتروني *',
      phone: 'رقم الهاتف / واتساب',
      businessType: 'نوع النشاط',
      quality: 'جودة القماش المطلوبة *',
      quantity: 'الكمية المطلوبة *',
      gsm: 'الوزن (GSM)',
      width: 'عرض القماش',
      colour: 'متطلبات اللون / التصميم',
      application: 'الاستخدام المقصود',
      port: 'ميناء الوصول (لطلبات التصدير)',
      upload: 'صورة مرجعية / ورقة مواصفات',
      additional: 'متطلبات إضافية',
      consent:
        'أوافق على استخدام Vaibhav Silks لهذه البيانات للرد على طلب عرض السعر التجاري.',
      submit: 'إرسال طلب الجملة',
      submitting: 'جارٍ الإرسال...',
    },
  },
  es: {
    nav: {
      home: 'Inicio',
      about: 'Sobre Nosotros',
      fabrics: 'Tejidos',
      finished: 'Productos Terminados',
      applications: 'Aplicaciones',
      export: 'Exportación',
      contact: 'Contacto',
      getQuote: 'Solicitar cotización',
    },
    hero: {
      subtitle: 'Tejidos de Poliéster, Viscosa, Nailon y Mezclas',
      h1: 'Fabricante y Exportador de Tejidos en India',
      explore: 'Explorar',
    },
    cta: {
      sendEnquiry: 'Enviar Consulta',
      whatsapp: 'WhatsApp',
      viewRange: 'Ver Gama',
    },
    collection: {
      eyebrow: 'Explorar la Colección',
      heading: 'Tejidos con propósito.',
      viewRange: 'Ver Gama',
      viewAll: 'Ver todas las categorías de tejidos',
      items: ['Chiffon', 'Crepé', 'Satén', 'Georgette'],
    },
    applicationsSection: {
      heading: 'Textiles tejidos para cada sector de confección',
      subheading:
        'Desde bordado e impresión digital hasta moda modesta, pañuelos y uniformes en todo el mundo.',
      sectors: [
        'Bordado y Ornamentación',
        'Moda Modesta y Abayas',
        'Pañuelos, Hijabs y Tocados',
        'Ropa Tradicional y Ocasión',
        'Uniformes y Confección',
      ],
    },
    quality: {
      eyebrow: 'Hecho para Rendir',
      heading: 'La consistencia es nuestra firma.',
      body: 'Nuestros tejidos se producen según especificaciones definidas. La inspección, el corte y el embalaje se realizan en nuestras propias instalaciones en Surat para un suministro mayorista fiable.',
      pillars: [
        'Especificaciones definidas',
        'Inspección interna',
        'Corte y embalaje a medida',
        'Suministro en contenedor',
      ],
    },
    faq: {
      eyebrow: 'Preguntas Frecuentes',
      heading: 'Preguntas frecuentes para aclarar cada detalle',
      subheading:
        'Detalles clave sobre nuestras calidades de tejido, inspección en Surat y exportación por contenedor.',
      items: [
        {
          q: '¿Qué tipos de tejidos fabrican?',
          a: 'Nos especializamos en poliéster, viscosa (rayón), nailon y mezclas en 13 categorías principales incluyendo chiffon, crepé, satén, georgette, voile, jacquard y tejidos para uniformes, además de pañuelos, hijabs, estolas y dupattas.',
        },
        {
          q: '¿Cómo se gestionan los pedidos de exportación?',
          a: 'Los pedidos internacionales se gestionan principalmente en contenedores completos (20 o 40 pies). Indíquenos calidad, GSM, ancho, colores y puerto de destino.',
        },
        {
          q: '¿Dónde se realizan la inspección y el embalaje?',
          a: 'La inspección, el corte y el embalaje de exportación se realizan en nuestras instalaciones propias en Surat, Gujarat, India.',
        },
        {
          q: '¿Cómo solicito una cotización al por mayor?',
          a: 'Envíe sus especificaciones mediante nuestro formulario Solicitar Cotización, o contáctenos por WhatsApp (+91 8000123187) o correo (sales@vaibhavsilks.com).',
        },
      ],
    },
    blog: {
      eyebrow: 'Guías Textiles',
      heading: 'De fibras a guías técnicas y consejos de exportación',
      readGuide: 'Leer guía →',
    },
    footer: {
      stats: [
        'Establecida en Surat, India',
        'Categorías de tejidos',
        'Líneas de producto terminado',
        'Exportación en contenedor completo',
      ],
      statement: 'Fabricante y exportador de tejidos desde 1990.',
      cta: 'Solicitar Cotización',
      catalogueCompany: 'Catálogo y Empresa',
      resources: 'Recursos',
      visitUs: 'Visítanos',
      contact: 'Contacto',
      requestQuote: 'Solicitar Cotización',
      catalogue: 'Catálogo',
      privacy: 'Privacidad',
      terms: 'Términos',
      whatsapp: 'WhatsApp',
      emailSales: 'Correo Ventas',
      callOffice: 'Llamar Oficina',
      copyright: 'Copyright © 2026 Vaibhav Silks. Todos los derechos reservados.',
    },
    enquiry: {
      sec1: '1. Datos de la Empresa y Contacto',
      sec2: '2. Especificaciones del Tejido y Exportación',
      company: 'Nombre de la Empresa *',
      contactPerson: 'Persona de Contacto *',
      country: 'País *',
      email: 'Correo Electrónico *',
      phone: 'Teléfono / WhatsApp',
      businessType: 'Tipo de Negocio',
      quality: 'Calidad de Tejido Requerida *',
      quantity: 'Cantidad Requerida *',
      gsm: 'Gramaje (GSM)',
      width: 'Ancho del Tejido',
      colour: 'Color / Diseño Requerido',
      application: 'Aplicación Prevista',
      port: 'Puerto de Destino (exportación)',
      upload: 'Imagen de Referencia / Ficha Técnica',
      additional: 'Requisitos Adicionales',
      consent:
        'Acepto que Vaibhav Silks utilice estos datos para responder a esta solicitud de cotización B2B.',
      submit: 'Enviar Consulta B2B',
      submitting: 'Enviando...',
    },
  },
};
