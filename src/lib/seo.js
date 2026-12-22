const SEO_META = {
  '/': {
    ar: {
      title: 'فاطمة الفهرية ستور | مكتبة متعددة الخدمات في طنجة — الطباعة، التصميم والخدمات الرقمية',
      desc: 'مكتبة متعددة الخدمات في طنجة، المغرب. طباعة وفوتوكوبي، تصميم CV وبطاقات المناسبات، خدمات رقمية وتسجيلات إلكترونية، كتب وأدوات مدرسية. تواصل معنا عبر واتساب.',
    },
    fr: {
      title: 'FATIMA AL FIHRIA STORE | Librairie multiservices à Tanger — Impression, CV & Digital',
      desc: 'Librairie multiservices à Tanger, Maroc : impression, photocopie, création de CV, design graphique, démarches en ligne, livres et fournitures scolaires.',
    },
    en: {
      title: 'FATIMA AL FIHRIA STORE | Multi-Service Library in Tangier — Printing, Design & Digital',
      desc: 'Multi-service library in Tangier, Morocco offering printing, photocopying, CV design, online digital assistance, books, and school supplies. Contact via WhatsApp.',
    },
  },
  '/about': {
    ar: {
      title: 'من نحن | فاطمة الفهرية ستور — طنجة',
      desc: 'تعرف على فاطمة الفهرية ستور في طنجة، قيمنا في الدقة والخصوصية ومواكبة الطلبة والأسر والمهنيين.',
    },
    fr: {
      title: 'À propos | FATIMA AL FIHRIA STORE — Tanger',
      desc: 'Découvrez Fatima Al Fihria Store à Tanger : notre mission, nos valeurs de soin, de confidentialité et d’accompagnement.',
    },
    en: {
      title: 'About Us | FATIMA AL FIHRIA STORE — Tangier',
      desc: 'Learn about Fatima Al Fihria Store in Tangier, Morocco and our commitment to careful service and confidentiality.',
    },
  },
  '/services': {
    ar: {
      title: 'خدماتنا | طباعة، تصميم CV، خدمات رقمية وأدوات مدرسية في طنجة',
      desc: 'استكشف خدمات الطباعة والفوتوكوبي، التصميم الجرافيكي، التسجيلات الإلكترونية (RNP/RSU/مسار والمنح)، واللوازم المدرسية في طنجة.',
    },
    fr: {
      title: 'Nos Services | Impression, CV, Démarches en ligne & Fournitures à Tanger',
      desc: 'Découvrez tous nos services à Tanger : impression, photocopie, création de CV, cartes d’événements, RNP/RSU/Massar et papeterie.',
    },
    en: {
      title: 'Our Services | Printing, CV Design, Digital Services & Supplies in Tangier',
      desc: 'Browse our printing, photocopying, graphic & CV design, online registration support, and school supply categories in Tangier.',
    },
  },
  '/products': {
    ar: {
      title: 'المنتجات والفئات | كتب، دفاتر وأدوات مدرسية — فاطمة الفهرية ستور',
      desc: 'تصفح فئات الكتب، الدفاتر، الأدوات المدرسية واللوازم التعليمية واستفسر عن التوفر عبر واتساب في طنجة.',
    },
    fr: {
      title: 'Produits & Catégories | Livres, cahiers & fournitures — Tanger',
      desc: 'Consultez nos catégories de livres, cahiers, papeterie scolaire et fournitures éducatives. Disponibilité sur demande via WhatsApp.',
    },
    en: {
      title: 'Products & Categories | Books, Notebooks & Stationery — Tangier',
      desc: 'Browse editable book, notebook, stationery, and educational supply categories. Check current availability on WhatsApp.',
    },
  },
  '/contact': {
    ar: {
      title: 'تواصل معنا | فاطمة الفهرية ستور — طنجة',
      desc: 'راسل فاطمة الفهرية ستور عبر واتساب +212669120680 أو إنستغرام @fatima_alfihria_store أو أرسل طلب خدمة مباشرة.',
    },
    fr: {
      title: 'Contact | FATIMA AL FIHRIA STORE — Tanger',
      desc: 'Contactez Fatima Al Fihria Store sur WhatsApp (+212669120680), Instagram (@fatima_alfihria_store) ou via notre formulaire.',
    },
    en: {
      title: 'Contact Us | FATIMA AL FIHRIA STORE — Tangier',
      desc: 'Message Fatima Al Fihria Store on WhatsApp (+212669120680), Instagram (@fatima_alfihria_store), or submit an inquiry.',
    },
  },
  '/admin': {
    ar: { title: 'لوحة الإدارة | فاطمة الفهرية ستور', desc: 'إدارة محتوى وخدمات وطلبات فاطمة الفهرية ستور.' },
    fr: { title: 'Administration | FATIMA AL FIHRIA STORE', desc: 'Gestion du site Fatima Al Fihria Store.' },
    en: { title: 'Admin Dashboard | FATIMA AL FIHRIA STORE', desc: 'Manage Fatima Al Fihria Store content and inquiries.' },
  },
};

export function applySeoMeta(pathname, lang) {
  const normalized = (pathname || '/').replace(/\/+$/, '') || '/';
  const cleanPath = normalized.startsWith('/admin') ? '/admin' : normalized;
  const entry = SEO_META[cleanPath]?.[lang] || SEO_META['/'][lang] || SEO_META['/'].ar;
  document.title = entry.title;
  const descTag = document.querySelector('meta[name="description"]');
  if (descTag) descTag.setAttribute('content', entry.desc);
  const ogTitle = document.querySelector('meta[property="og:title"]');
  if (ogTitle) ogTitle.setAttribute('content', entry.title);
  const ogDesc = document.querySelector('meta[property="og:description"]');
  if (ogDesc) ogDesc.setAttribute('content', entry.desc);
}
