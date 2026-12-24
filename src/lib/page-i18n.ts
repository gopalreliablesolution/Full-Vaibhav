import { Locale } from './i18n';

export interface PageDictionary {
  blogArticles: Array<{ category: string; title: string }>;
  about: {
    eyebrow: string;
    h1: string;
    p1: string;
    p2: string;
    ctaFabrics: string;
    ctaEnquiry: string;
    visionTitle: string;
    visionBody: string;
    missionTitle: string;
    missionBody: string;
  };
  exportPage: {
    eyebrow: string;
    h1: string;
    p1: string;
    p2: string;
    cta: string;
    steps: Array<{ num: string; title: string; body: string }>;
  };
  contact: {
    eyebrow: string;
    h1: string;
    intro: string;
    officeTitle: string;
    addressLabel: string;
    phoneLabel: string;
    emailLabel: string;
    ctaQuote: string;
    ctaWhatsapp: string;
  };
  quote: {
    eyebrow: string;
    h1: string;
    intro: string;
    nextTitle: string;
    step1Label: string;
    step1Body: string;
    step2Label: string;
    step2Body: string;
    step3Label: string;
    step3Body: string;
    directTitle: string;
  };
  fabrics: {
    eyebrow: string;
    h1: string;
    intro: string;
    uniformEyebrow: string;
    uniformCta: string;
  };
  finished: {
    eyebrow: string;
    h1: string;
    intro: string;
    cta: string;
    viewSpecs: string;
  };
  applications: {
    eyebrow: string;
    h1: string;
    intro: string;
    appsHeading: string;
    marketsHeading: string;
    viewMarket: string;
  };
  catalogue: {
    h1: string;
    intro: string;
    cta: string;
  };
}

export const PAGE_STRINGS: Record<Locale, PageDictionary> = {
  en: {
    blogArticles: [
      { category: 'Fabric Guide', title: 'Chiffon & Georgette: GSM and Drape Guide for Importers' },
      { category: 'Export Logistics', title: 'Full-Container (20ft & 40ft) Packing Standards in Surat' },
      { category: 'Regional Markets', title: 'Woven Qualities for North African & Gulf Traditional Wear' },
      { category: 'Production', title: 'Digital Printing & Solid-Dyed Finishes on Polyester & Viscose' },
      { category: 'Institutional', title: 'Uniform Saree & Dupatta Specifications for Bulk Buyers' },
    ],
    about: {
      eyebrow: 'Est. 1990 • Surat, India',
      h1: 'About Vaibhav Silks',
      p1: 'Established in 1990, Vaibhav Silks is a Surat-based manufacturer and exporter of woven fabrics specializing in polyester, viscose (rayon), nylon and blends. Our range includes chiffon, crepe, satin, georgette, voile, metallic and self jacquard, viscose, nylon, dobby, chanderi, slub, microfiber and uniform fabrics, as well as scarves, hijabs, Shaylas, stoles, dupattas, uniform sarees and uniform dupattas.',
      p2: 'Our fabrics are produced to defined specifications. Inspection, cutting and packing are carried out at our own facility in Surat. We serve domestic wholesale buyers and international bulk importers.',
      ctaFabrics: 'Explore 13 Fabric Categories',
      ctaEnquiry: 'Send Bulk Enquiry',
      visionTitle: 'Vision',
      visionBody:
        'To be a trusted global supplier of woven fabrics through product variety, dependable service and long-term relationships.',
      missionTitle: 'Mission',
      missionBody:
        'To understand buyer requirements and offer suitable fabric solutions with consistent specifications and responsive service.',
    },
    exportPage: {
      eyebrow: '20ft & 40ft Container Supply',
      h1: 'Bulk Fabric Exporter from India',
      p1: 'Vaibhav Silks manufactures and exports woven fabrics from Surat, India. Our range includes Chiffon, Crepe, Satin, Georgette, Voile, Metallic Jacquard, Self Jacquard, Viscose, Nylon, Dobby & Chanderi, Slub, Microfiber and Uniform fabrics.',
      p2: 'International orders are primarily handled in full-container quantities (20-foot or 40-foot containers). Please share fabric specifications, colours, quantity and destination port so that we can discuss availability, packing, lead time and commercial terms.',
      cta: 'Request Export Quotation',
      steps: [
        { num: '01', title: 'Specification Intake', body: 'Share fabric quality, GSM, usable width, colour requirements, volume, and destination port.' },
        { num: '02', title: 'Swatch & Quality Review', body: 'Align on reference samples, construction, and finish prior to bulk order confirmation.' },
        { num: '03', title: 'Surat Inspection & Packing', body: 'In-house fabric inspection, cutting, and export-grade roll or bale packing in Surat.' },
        { num: '04', title: 'Container Dispatch', body: '20ft / 40ft container loading with commercial invoice and export packing documentation.' },
      ],
    },
    contact: {
      eyebrow: 'Surat Head Office',
      h1: 'Contact Vaibhav Silks',
      intro: 'Connect with our wholesale and international export sales desk in Surat, Gujarat, India.',
      officeTitle: 'Head Office & Showroom',
      addressLabel: 'Address',
      phoneLabel: 'Mobile & WhatsApp',
      emailLabel: 'Email',
      ctaQuote: 'Open B2B Quote Form',
      ctaWhatsapp: 'WhatsApp',
    },
    quote: {
      eyebrow: 'B2B & Export Desk',
      h1: 'Request a Bulk Quote',
      intro: 'Share your fabric quality, GSM, usable width, and destination port. International orders are primarily handled in 20ft and 40ft container quantities.',
      nextTitle: 'What Happens Next',
      step1Label: '1. Instant Confirmation:',
      step1Body: 'You receive an automatic confirmation email with your reference number.',
      step2Label: '2. Export Team Review:',
      step2Body: 'Our Surat sales team reviews your specifications and destination port.',
      step3Label: '3. Tailored Quotation:',
      step3Body: 'We respond with availability, packing, and commercial terms.',
      directTitle: 'Direct Surat Contact',
    },
    fabrics: {
      eyebrow: '13 Core Categories',
      h1: 'Woven Fabric Categories',
      intro: 'Polyester, viscose (rayon), nylon, and blended woven qualities manufactured in Surat for domestic wholesale and international bulk export.',
      uniformEyebrow: '13. Institutional & Bulk Supply',
      uniformCta: 'Explore Uniform Fabrics →',
    },
    finished: {
      eyebrow: '7 Finished Lines',
      h1: 'Finished Textile Products',
      intro: 'In addition to woven fabrics, Vaibhav Silks supplies scarves, hijabs, Shaylas, stoles, dupattas, uniform sarees and uniform dupattas. Custom finished products can be discussed according to fabric, dimensions, colours, finishing, packing, order volume and production feasibility.',
      cta: 'Request Bulk Quotation',
      viewSpecs: 'View specifications →',
    },
    applications: {
      eyebrow: '11 Applications & 5 Regional Markets',
      h1: 'Applications & Regional Markets',
      intro: 'Woven fabrics tailored to garment manufacturing, embroidery, digital printing, modest fashion, headwear, uniforms, and regional clothing traditions.',
      appsHeading: '11 Fabric Applications',
      marketsHeading: '5 Regional Export Markets',
      viewMarket: 'View market guide →',
    },
    catalogue: {
      h1: 'Product Catalogue',
      intro: 'Request our latest woven fabric and finished textile specification sheet for bulk importers and garment manufacturers.',
      cta: 'Request Catalogue & Specifications',
    },
  },
  fr: {
    blogArticles: [
      { category: 'Guide Tissus', title: 'Mousseline & Georgette : Guide GSM et drapé pour importateurs' },
      { category: 'Logistique Export', title: 'Normes d’emballage conteneur complet (20ft & 40ft) à Surat' },
      { category: 'Marchés Régionaux', title: 'Tissus tissés pour tenues traditionnelles d’Afrique du Nord et du Golfe' },
      { category: 'Production', title: 'Impression numérique & teinture unie sur polyester et viscose' },
      { category: 'Institutionnel', title: 'Spécifications saris et dupattas d’uniforme pour achats en gros' },
    ],
    about: {
      eyebrow: 'Fondée en 1990 • Surat, Inde',
      h1: 'À propos de Vaibhav Silks',
      p1: 'Fondée en 1990, Vaibhav Silks est un fabricant et exportateur de tissus tissés basé à Surat, spécialisé dans le polyester, la viscose (rayonne), le nylon et les mélanges. Notre gamme comprend mousseline, crêpe, satin, georgette, voile, jacquard métallique et uni, viscose, nylon, dobby, chanderi, flammé, microfibre et tissus d’uniforme, ainsi que foulards, hijabs, shaylas, étoles, dupattas et tenues d’uniforme.',
      p2: 'Nos tissus sont produits selon des spécifications précises. L’inspection, la coupe et l’emballage sont réalisés dans notre propre usine à Surat. Nous servons les grossistes nationaux et les importateurs internationaux.',
      ctaFabrics: 'Découvrir les 13 catégories',
      ctaEnquiry: 'Envoyer une demande en gros',
      visionTitle: 'Vision',
      visionBody:
        'Être un fournisseur mondial de confiance de tissus tissés grâce à la variété de nos produits, un service fiable et des relations durables.',
      missionTitle: 'Mission',
      missionBody:
        'Comprendre les exigences des acheteurs et proposer des solutions textiles adaptées avec des spécifications constantes et un service réactif.',
    },
    exportPage: {
      eyebrow: 'Approvisionnement Conteneur 20ft & 40ft',
      h1: 'Exportateur de Tissus en Gros depuis l’Inde',
      p1: 'Vaibhav Silks fabrique et exporte des tissus tissés depuis Surat, en Inde : mousseline, crêpe, satin, georgette, voile, jacquard métallique, jacquard uni, viscose, nylon, dobby & chanderi, flammé, microfibre et tissus d’uniforme.',
      p2: 'Les commandes internationales sont principalement traitées en conteneurs complets (20 pieds ou 40 pieds). Partagez vos spécifications, coloris, quantités et port de destination pour discuter des disponibilités, de l’emballage et des conditions commerciales.',
      cta: 'Demander un devis export',
      steps: [
        { num: '01', title: 'Réception des Spécifications', body: 'Partagez qualité du tissu, GSM, largeur utile, coloris, volume et port de destination.' },
        { num: '02', title: 'Validation Échantillons', body: 'Accord sur les échantillons de référence, la construction et la finition avant confirmation.' },
        { num: '03', title: 'Inspection & Emballage à Surat', body: 'Inspection interne, coupe et conditionnement export en rouleaux ou balles à Surat.' },
        { num: '04', title: 'Expédition en Conteneur', body: 'Chargement conteneur 20ft / 40ft avec facture commerciale et documents d’exportation.' },
      ],
    },
    contact: {
      eyebrow: 'Siège Social à Surat',
      h1: 'Contacter Vaibhav Silks',
      intro: 'Contactez notre service commercial grossiste et export international à Surat, Gujarat, Inde.',
      officeTitle: 'Siège Social & Showroom',
      addressLabel: 'Adresse',
      phoneLabel: 'Mobile & WhatsApp',
      emailLabel: 'E-mail',
      ctaQuote: 'Ouvrir le formulaire B2B',
      ctaWhatsapp: 'WhatsApp',
    },
    quote: {
      eyebrow: 'Bureau B2B & Export',
      h1: 'Demander un Devis en Gros',
      intro: 'Indiquez la qualité de tissu, le GSM, la largeur utile et le port de destination. Les commandes export sont principalement traitées en conteneurs 20ft et 40ft.',
      nextTitle: 'Étapes Suivantes',
      step1Label: '1. Confirmation Immédiate :',
      step1Body: 'Vous recevez un e-mail de confirmation automatique avec votre numéro de référence.',
      step2Label: '2. Étude par l’Équipe Export :',
      step2Body: 'Notre équipe commerciale à Surat examine vos spécifications et le port de destination.',
      step3Label: '3. Devis Personnalisé :',
      step3Body: 'Nous vous répondons avec les disponibilités, l’emballage et les conditions commerciales.',
      directTitle: 'Contact Direct à Surat',
    },
    fabrics: {
      eyebrow: '13 Catégories Principales',
      h1: 'Catégories de Tissus Tissés',
      intro: 'Qualités tissées en polyester, viscose (rayonne), nylon et mélanges fabriquées à Surat pour la vente en gros et l’exportation.',
      uniformEyebrow: '13. Approvisionnement Institutionnel & Gros',
      uniformCta: 'Voir les tissus d’uniforme →',
    },
    finished: {
      eyebrow: '7 Lignes de Produits Finis',
      h1: 'Produits Textiles Finis',
      intro: 'En plus des tissus au mètre, Vaibhav Silks fournit foulards, hijabs, shaylas, étoles, dupattas, saris et dupattas d’uniforme selon vos dimensions, coloris et finitions.',
      cta: 'Demander un devis en gros',
      viewSpecs: 'Voir les spécifications →',
    },
    applications: {
      eyebrow: '11 Applications & 5 Marchés Régionaux',
      h1: 'Applications & Marchés Régionaux',
      intro: 'Tissus tissés adaptés à la confection, la broderie, l’impression numérique, la mode pudique, les coiffes, les uniformes et les tenues régionales.',
      appsHeading: '11 Applications Textiles',
      marketsHeading: '5 Marchés d’Exportation Régionaux',
      viewMarket: 'Voir le guide marché →',
    },
    catalogue: {
      h1: 'Catalogue Produits',
      intro: 'Demandez notre dernière fiche technique de tissus tissés et produits textiles finis pour importateurs et confectionneurs.',
      cta: 'Demander le catalogue et fiches techniques',
    },
  },
  ar: {
    blogArticles: [
      { category: 'دليل الأقمشة', title: 'الشيفون والجورجيت: دليل الوزن (GSM) والانسيابية للمستوردين' },
      { category: 'لوجستيات التصدير', title: 'معايير التعبئة في حاويات كاملة (20 و40 قدماً) في سورات' },
      { category: 'الأسواق الإقليمية', title: 'أقمشة منسوجة للأزياء التقليدية في شمال أفريقيا والخليج' },
      { category: 'الإنتاج', title: 'الطباعة الرقمية والصباغة السادة على البوليستر والفيسكوز' },
      { category: 'القطاع المؤسسي', title: 'مواصفات ساري ودوباتا الزي الموحد لمشتري الجملة' },
    ],
    about: {
      eyebrow: 'تأسست عام 1990 • سورات، الهند',
      h1: 'عن فايبهاف سيلكس',
      p1: 'تأسست فايبهاف سيلكس عام 1990 في سورات بالهند كشركة مصنعة ومصدرة للأقمشة المنسوجة المتخصصة في البوليستر والفيسكوز (رايون) والنايلون والأقمشة المخلوطة، وتشمل الشيفون والكريب والساتان والجورجيت والفوال والجاكار والفيسكوز والنايلون والدوبي والشانديري والسلاب والمايكروفايبر وأقمشة الزي الموحد، إضافة إلى الأوشحة والحجاب والشيلة والشالات والدوباتا.',
      p2: 'يتم إنتاج أقمشتنا وفق مواصفات محددة، وتتم عمليات الفحص والقص والتعبئة في منشأتنا الخاصة بسورات لخدمة تجار الجملة والمستوردين الدوليين.',
      ctaFabrics: 'استكشف 13 فئة أقمشة',
      ctaEnquiry: 'إرسال طلب جملة',
      visionTitle: 'الرؤية',
      visionBody:
        'أن نكون مورداً عالمياً موثوقاً للأقمشة المنسوجة من خلال تنوع المنتجات والخدمة الموثوقة والشراكات طويلة الأمد.',
      missionTitle: 'الرسالة',
      missionBody:
        'فهم متطلبات المشترين وتقديم حلول أقمشة مناسبة بمواصفات ثابتة وخدمة سريعة الاستجابة.',
    },
    exportPage: {
      eyebrow: 'توريد حاويات 20 و40 قدماً',
      h1: 'مُصدّر أقمشة بالجملة من الهند',
      p1: 'تقوم فايبهاف سيلكس بتصنيع وتصدير الأقمشة المنسوجة من سورات بالهند، وتشمل الشيفون والكريب والساتان والجورجيت والفوال والجاكار والفيسكوز والنايلون والدوبي والسلاب والمايكروفايبر وأقمشة الزي الموحد.',
      p2: 'تُعالج طلبات التصدير الدولية بشكل أساسي بكميات حاويات كاملة (20 قدماً أو 40 قدماً). شاركونا مواصفات القماش والألوان والكمية وميناء الوصول لمناقشة التوفر والتعبئة والشروط التجارية.',
      cta: 'طلب عرض سعر للتصدير',
      steps: [
        { num: '01', title: 'استلام المواصفات', body: 'تحديد نوع القماش والوزن (GSM) والعرض والألوان والكمية وميناء الوصول.' },
        { num: '02', title: 'مراجعة العينات والجودة', body: 'الاتفاق على العينات المرجعية والتركيب والتشطيب قبل تأكيد الطلب.' },
        { num: '03', title: 'الفحص والتعبئة في سورات', body: 'فحص داخلي وقص وتعبئة مخصصة للتصدير في منشأتنا بسورات.' },
        { num: '04', title: 'شحن الحاويات', body: 'تحميل حاويات 20 / 40 قدماً مع الفاتورة التجارية ومستندات التصدير.' },
      ],
    },
    contact: {
      eyebrow: 'المكتب الرئيسي في سورات',
      h1: 'تواصل مع فايبهاف سيلكس',
      intro: 'تواصلوا مع فريق مبيعات الجملة والتصدير الدولي في سورات، غوجارات، الهند.',
      officeTitle: 'المكتب الرئيسي وصالة العرض',
      addressLabel: 'العنوان',
      phoneLabel: 'الجوال والواتساب',
      emailLabel: 'البريد الإلكتروني',
      ctaQuote: 'فتح نموذج عرض السعر',
      ctaWhatsapp: 'واتساب',
    },
    quote: {
      eyebrow: 'قسم الأعمال والتصدير',
      h1: 'اطلب عرض سعر بالجملة',
      intro: 'شاركنا جودة القماش والوزن (GSM) والعرض وميناء الوصول. تُعالج طلبات التصدير غالباً بحاويات 20 و40 قدماً.',
      nextTitle: 'الخطوات التالية',
      step1Label: '1. تأكيد فوري:',
      step1Body: 'ستتلقى رسالة تأكيد تلقائية تتضمن رقم المرجع الخاص بطلبك.',
      step2Label: '2. مراجعة فريق التصدير:',
      step2Body: 'يقوم فريق المبيعات في سورات بمراجعة المواصفات وميناء الوصول.',
      step3Label: '3. عرض سعر مخصص:',
      step3Body: 'نرد عليك بالتوفر وخيارات التعبئة والشروط التجارية.',
      directTitle: 'تواصل مباشر مع سورات',
    },
    fabrics: {
      eyebrow: '13 فئة أساسية',
      h1: 'فئات الأقمشة المنسوجة',
      intro: 'أقمشة منسوجة من البوليستر والفيسكوز (رايون) والنايلون والمخلوطات مصنّعة في سورات للبيع بالجملة والتصدير الدولي.',
      uniformEyebrow: '13. التوريد المؤسسي والجملة',
      uniformCta: 'استكشف أقمشة الزي الموحد ←',
    },
    finished: {
      eyebrow: '7 خطوط منتجات جاهزة',
      h1: 'المنتجات النسيجية الجاهزة',
      intro: 'إلى جانب الأقمشة المنسوجة، نوفر الأوشحة والحجاب والشيلات والشالات والدوباتا وساري الزي الموحد وفق المقاسات والألوان والتشطيبات المطلوبة.',
      cta: 'اطلب عرض سعر بالجملة',
      viewSpecs: 'عرض المواصفات ←',
    },
    applications: {
      eyebrow: '11 تطبيقاً و5 أسواق إقليمية',
      h1: 'التطبيقات والأسواق الإقليمية',
      intro: 'أقمشة منسوجة مخصصة لتصنيع الملابس والتطريز والطباعة الرقمية والأزياء المحتشمة وأغطية الرأس والزي الموحد.',
      appsHeading: '11 تطبيقاً للأقمشة',
      marketsHeading: '5 أسواق تصدير إقليمية',
      viewMarket: 'عرض دليل السوق ←',
    },
    catalogue: {
      h1: 'كتالوج المنتجات',
      intro: 'اطلب أحدث كتيب ومواصفات الأقمشة المنسوجة والمنتجات الجاهزة للمستوردين ومصانع الملابس.',
      cta: 'طلب الكتالوج والمواصفات',
    },
  },
  es: {
    blogArticles: [
      { category: 'Guía de Tejidos', title: 'Gasa y Georgette: Guía de GSM y caída para importadores' },
      { category: 'Logística Exportación', title: 'Estándares de embalaje en contenedor completo (20ft y 40ft) en Surat' },
      { category: 'Mercados Regionales', title: 'Tejidos para vestimenta tradicional del Norte de África y el Golfo' },
      { category: 'Producción', title: 'Estampación digital y teñido liso en poliéster y viscosa' },
      { category: 'Institucional', title: 'Especificaciones de saris y dupattas de uniforme para mayoristas' },
    ],
    about: {
      eyebrow: 'Est. 1990 • Surat, India',
      h1: 'Sobre Vaibhav Silks',
      p1: 'Fundada en 1990, Vaibhav Silks es un fabricante y exportador de tejidos con sede en Surat, especializado en poliéster, viscosa (rayón), nailon y mezclas. Nuestra gama incluye gasa, crepé, satén, georgette, voile, jacquard metálico y liso, viscosa, nailon, dobby, chanderi, slub, microfibra y tejidos de uniforme, además de pañuelos, hijabs, shaylas, chales y dupattas.',
      p2: 'Nuestros tejidos se fabrican según especificaciones definidas. La inspección, el corte y el embalaje se realizan en nuestra propia planta de Surat para mayoristas nacionales e importadores internacionales.',
      ctaFabrics: 'Explorar 13 categorías de tejidos',
      ctaEnquiry: 'Enviar consulta al por mayor',
      visionTitle: 'Visión',
      visionBody:
        'Ser un proveedor global de confianza en tejidos mediante variedad de producto, servicio fiable y relaciones duraderas.',
      missionTitle: 'Misión',
      missionBody:
        'Comprender los requisitos de cada comprador y ofrecer soluciones textiles con especificaciones constantes y atención ágil.',
    },
    exportPage: {
      eyebrow: 'Suministro en Contenedor 20ft y 40ft',
      h1: 'Exportador de Tejidos al por Mayor desde la India',
      p1: 'Vaibhav Silks fabrica y exporta tejidos desde Surat, India: gasa, crepé, satén, georgette, voile, jacquard metálico, jacquard liso, viscosa, nailon, dobby y chanderi, slub, microfibra y tejidos de uniforme.',
      p2: 'Los pedidos internacionales se gestionan principalmente en contenedores completos (20 pies o 40 pies). Comparta especificaciones, colores, volumen y puerto de destino para coordinar disponibilidad y condiciones comerciales.',
      cta: 'Solicitar cotización de exportación',
      steps: [
        { num: '01', title: 'Recepción de Especificaciones', body: 'Indique calidad, GSM, ancho útil, colores, volumen y puerto de destino.' },
        { num: '02', title: 'Revisión de Muestras', body: 'Validación de muestras de referencia, construcción y acabado antes de confirmar.' },
        { num: '03', title: 'Inspección y Embalaje en Surat', body: 'Inspección interna, corte y embalaje de exportación en rollos o balas en Surat.' },
        { num: '04', title: 'Despacho en Contenedor', body: 'Carga de contenedor 20ft / 40ft con factura comercial y documentación de exportación.' },
      ],
    },
    contact: {
      eyebrow: 'Sede Central en Surat',
      h1: 'Contactar con Vaibhav Silks',
      intro: 'Comuníquese con nuestro equipo de ventas al por mayor y exportación internacional en Surat, Gujarat, India.',
      officeTitle: 'Oficina Central y Showroom',
      addressLabel: 'Dirección',
      phoneLabel: 'Móvil y WhatsApp',
      emailLabel: 'Correo Electrónico',
      ctaQuote: 'Abrir formulario B2B',
      ctaWhatsapp: 'WhatsApp',
    },
    quote: {
      eyebrow: 'Departamento B2B y Exportación',
      h1: 'Solicitar Cotización al por Mayor',
      intro: 'Indique la calidad del tejido, GSM, ancho útil y puerto de destino. Los pedidos internacionales se gestionan principalmente en contenedores de 20ft y 40ft.',
      nextTitle: 'Próximos Pasos',
      step1Label: '1. Confirmación Inmediata:',
      step1Body: 'Recibirá un correo automático de confirmación con su número de referencia.',
      step2Label: '2. Revisión del Equipo Export:',
      step2Body: 'Nuestro equipo en Surat revisa sus especificaciones y puerto de destino.',
      step3Label: '3. Cotización a Medida:',
      step3Body: 'Respondemos con disponibilidad, embalaje y condiciones comerciales.',
      directTitle: 'Contacto Directo en Surat',
    },
    fabrics: {
      eyebrow: '13 Categorías Principales',
      h1: 'Categorías de Tejidos',
      intro: 'Calidades tejidas en poliéster, viscosa (rayón), nailon y mezclas fabricadas en Surat para venta al por mayor y exportación.',
      uniformEyebrow: '13. Suministro Institucional y Mayorista',
      uniformCta: 'Explorar tejidos de uniforme →',
    },
    finished: {
      eyebrow: '7 Líneas de Producto Terminado',
      h1: 'Productos Textiles Terminados',
      intro: 'Además de tejidos por metro, Vaibhav Silks suministra pañuelos, hijabs, shaylas, chales, dupattas, saris y dupattas de uniforme según medidas, colores y acabados.',
      cta: 'Solicitar cotización al por mayor',
      viewSpecs: 'Ver especificaciones →',
    },
    applications: {
      eyebrow: '11 Aplicaciones y 5 Mercados Regionales',
      h1: 'Aplicaciones y Mercados Regionales',
      intro: 'Tejidos diseñados para confección, bordado, estampación digital, moda modesta, pañuelos, uniformes y vestimenta regional.',
      appsHeading: '11 Aplicaciones Textiles',
      marketsHeading: '5 Mercados Regionales de Exportación',
      viewMarket: 'Ver guía del mercado →',
    },
    catalogue: {
      h1: 'Catálogo de Productos',
      intro: 'Solicite nuestra última ficha técnica de tejidos y productos textiles terminados para importadores y confeccionistas.',
      cta: 'Solicitar catálogo y especificaciones',
    },
  },
};
