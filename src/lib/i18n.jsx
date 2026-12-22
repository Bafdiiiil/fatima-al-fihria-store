import { createContext, useContext, useEffect, useState } from 'react';

export const LANGUAGES = [
  { code: 'ar', label: 'العربية', short: 'AR', dir: 'rtl' },
  { code: 'fr', label: 'Français', short: 'FR', dir: 'ltr' },
  { code: 'en', label: 'English', short: 'EN', dir: 'ltr' },
];

export const UI = {
  ar: {
    brandShort: 'فاطمة الفهرية ستور',
    brandSub: 'مكتبة متعددة الخدمات • طنجة',
    nav: {
      home: 'الرئيسية',
      about: 'من نحن',
      services: 'خدماتنا',
      products: 'المنتجات والفئات',
      contact: 'تواصل معنا',
      admin: 'لوحة الإدارة',
      whatsappCta: 'راسلنا واتساب',
    },
    home: {
      categoriesEyebrow: 'الأقسام الرئيسية',
      categoriesTitle: 'أربع خدمات أساسية تلبي احتياجاتك اليومية',
      categoriesLead: 'من الطباعة المتقنة وتصميم السير الذاتية إلى المواكبة في المنصات الرقمية واللوازم المدرسية في طنجة.',
      viewCategory: 'عرض الخدمات',
      askCategory: 'استفسر عبر واتساب',
      featuredEyebrow: 'خدمات مختارة',
      featuredTitle: 'الخدمات الأكثر طلباً لدى زبائننا',
      featuredLead: 'كل خدمة يتم إنجازها بعناية وتواصل مباشر — لا توجد أسعار منشورة، المرجو مراسلتنا عبر واتساب للحصول على المعلومات.',
      viewAllServices: 'تصفح جميع الخدمات',
      introPoints: [
        'طباعة وتصوير واضح للمستندات',
        'تصميم CV وبطاقات مخصصة باحترافية',
        'مساعدة دقيقة في التسجيلات الإلكترونية',
        'تواصل مباشر وشفاف عبر واتساب',
      ],
      ctaTitle: 'عندك ملف للطباعة، تصميم أو تسجيل إلكتروني؟',
      ctaBody: 'تواصل معنا الآن عبر واتساب في طنجة أو تابعنا على إنستغرام. نرحب باستفساراتكم ونرشدكم لكل التفاصيل بكل وضوح.',
      ctaWhatsapp: 'ابدأ المحادثة على واتساب',
      ctaInstagram: 'تابعنا على إنستغرام',
      ctaForm: 'أرسل طلباً عبر الموقع',
      logoCaption: 'طنجة، المغرب',
    },
    about: {
      eyebrow: 'تعرف علينا',
      valuesTitle: 'قيمنا في خدمة زبائننا',
      valuesLead: 'نحرص في كل تواصل على الوضوح، الاحترافية واحترام خصوصية ملفاتكم.',
      values: [
        {
          title: 'الدقة والعناية',
          body: 'نراجع كل ملف وتصميم بعناية قبل التسليم لضمان وضوح القراءة وجودة الإخراج النهائي.',
        },
        {
          title: 'حماية الخصوصية',
          body: 'نتعامل مع وثائقكم ومعطياتكم الشخصية والإدارية بسرية تامة ومسؤولية.',
        },
        {
          title: 'تواصل إنساني واضح',
          body: 'نشرح كل خطوة ببساطة باللغة العربية أو الدارجة أو الفرنسية أو الإنجليزية.',
        },
      ],
      ctaTitle: 'هل تحتاج مساعدة في مشروعك أو ملفك القادم؟',
      ctaBody: 'يسعدنا الإجابة عن استفساراتكم مباشرة عبر واتساب.',
    },
    services: {
      eyebrow: 'دليل الخدمات',
      title: 'خدماتنا المتكاملة في طنجة',
      lead: 'نرافقكم في الطباعة، التصميم الجرافيكي، الخدمات الرقمية والأدوات المدرسية. للاستفسار عن التفاصيل أو طلب عرض مباشر، تواصلوا معنا عبر واتساب.',
      filterAll: 'الكل',
      featuredBadge: 'خدمة مميزة',
      inquireBtn: 'استفسر عبر واتساب',
      requestBtn: 'أرسل طلباً',
      formEyebrow: 'طلب خدمة',
      formTitle: 'أرسل لنا تفاصيل طلبك',
      formLead: 'سنتواصل معك مباشرة عبر واتساب أو الهاتف للرد على استفسارك وتأكيد التفاصيل.',
      noPricesBanner: 'للحفاظ على دقة المعلومات، لا نعرض أسعاراً على الموقع. يرجى التواصل معنا عبر واتساب للحصول على جميع التفاصيل.',
    },
    products: {
      eyebrow: 'المنتجات والفئات',
      title: 'فئات قابلة للتحديث ومستعدة للإضافة',
      lead: 'نعرض حالياً الأقسام الأساسية للكتب والأدوات المدرسية بشكل منظم. لا نضيف منتجات افتراضية — سيتم إدراج الصور والأوصاف الحقيقية تدريجياً من لوحة الإدارة.',
      readyBadge: 'فئة متاحة للاستفسار',
      checkAvailability: 'اسأل عن التوفر عبر واتساب',
      catalogItemsTitle: 'منتجات مضافة حديثاً',
      catalogItemsLead: 'تم توثيق هذه العناصر مباشرة من طرف إدارة المتجر.',
      emptyNoteTitle: 'هل تبحث عن كتاب أو أداة مدرسية محددة؟',
      emptyNoteBody: 'أرسل لنا اسم الكتاب أو لائحة الأدوات عبر واتساب أو نموذج التواصل، وسنؤكد لك التوفر الحالي بكل صدق.',
      askListBtn: 'أرسل لائحتك عبر واتساب',
      goContactBtn: 'افتح نموذج الاستفسار',
    },
    contact: {
      eyebrow: 'نحن في خدمتكم',
      title: 'تواصل مع فاطمة الفهرية ستور',
      lead: 'أسرع طريقة للتواصل معنا هي واتساب. كما يمكنك إرسال استفسارك أو طلب خدمة مباشرة عبر النموذج أسفله.',
      waTitle: 'واتساب والهاتف المباشر',
      waDesc: 'للاستفسارات السريعة، إرسال ملفات الطباعة، أو طلب معلومات حول الخدمات.',
      waBtn: 'فتح واتساب',
      igTitle: 'إنستغرام',
      igDesc: 'تابع جديد الخدمات والأعمال والتحديثات الرسمية للمتجر.',
      igBtn: 'زيارة الحساب',
      locTitle: 'المدينة',
      locDesc: 'طنجة، المغرب',
      formTitle: 'نموذج الاستفسار وطلب الخدمة',
      formLead: 'املأ المعلومات الأساسية وسنعاود التواصل معك بأقرب وقت ممكن.',
    },
    form: {
      typeInquiry: 'استفسار عام',
      typeRequest: 'طلب خدمة',
      fullName: 'الاسم الكامل',
      fullNamePh: 'مثال: أمين العمراني',
      phone: 'رقم الهاتف أو واتساب',
      phonePh: '+212 6...',
      email: 'البريد الإلكتروني (اختياري)',
      emailPh: 'example@email.com',
      category: 'القسم المطلوب',
      chooseCategory: 'اختر قسماً...',
      serviceName: 'اسم الخدمة أو الطلب (اختياري)',
      serviceNamePh: 'مثال: تصميم CV أو طباعة ملف PDF',
      preferredContact: 'طريقة التواصل المفضلة',
      contactWa: 'واتساب',
      contactPhone: 'اتصال هاتفي',
      contactEmail: 'البريد الإلكتروني',
      message: 'تفاصيل الاستفسار أو الطلب',
      messagePh: 'اكتب لنا تفاصيل ما تحتاجه (نوع الخدمة، اللغة، العدد التقريبي أو أي ملاحظة)...',
      submit: 'إرسال الطلب',
      submitting: 'جاري الإرسال...',
      successTitle: 'تم استلام طلبك بنجاح!',
      successRef: 'رقم المرجع:',
      successBody: 'شكراً لتواصلك مع فاطمة الفهرية ستور. يمكنك أيضاً متابعة المحادثة فوراً عبر واتساب.',
      openWaNow: 'مواصلة عبر واتساب',
      sendAnother: 'إرسال طلب جديد',
      errorGeneric: 'تعذر إرسال الطلب. المرجو التحقق من الحقول والمحاولة مجدداً.',
    },
    footer: {
      pagesTitle: 'روابط سريعة',
      servicesTitle: 'أقسام الخدمات',
      contactTitle: 'معلومات التواصل',
      followInstagram: 'تابعنا على إنستغرام',
      rights: 'جميع الحقوق محفوظة.',
      note: 'لا تُعرض الأسعار على الموقع — المرجو التواصل عبر واتساب للاستفسار.',
    },
    common: {
      loading: 'جاري التحميل...',
      loadError: 'تعذر تحميل البيانات حالياً. يرجى تحديث الصفحة.',
      whatsappFloat: 'واتساب',
    },
  },
  fr: {
    brandShort: 'FATIMA AL FIHRIA STORE',
    brandSub: 'Librairie multiservices • Tanger',
    nav: {
      home: 'Accueil',
      about: 'À propos',
      services: 'Nos services',
      products: 'Produits & Catégories',
      contact: 'Contact',
      admin: 'Administration',
      whatsappCta: 'WhatsApp',
    },
    home: {
      categoriesEyebrow: 'Pôles principaux',
      categoriesTitle: 'Quatre pôles essentiels au quotidien',
      categoriesLead: 'De l’impression soignée et la création de CV jusqu’à l’accompagnement numérique et la papeterie scolaire à Tanger.',
      viewCategory: 'Voir les services',
      askCategory: 'Demander sur WhatsApp',
      featuredEyebrow: 'Services phares',
      featuredTitle: 'Les services les plus demandés',
      featuredLead: 'Chaque prestation est réalisée avec soin et échange direct. Aucun tarif n’est affiché en ligne : écrivez-nous sur WhatsApp pour toute information.',
      viewAllServices: 'Voir tous les services',
      introPoints: [
        'Impression et photocopie nettes',
        'CV professionnels & cartes personnalisées',
        'Accompagnement aux plateformes en ligne',
        'Réponse claire et directe sur WhatsApp',
      ],
      ctaTitle: 'Un dossier à imprimer, un CV ou une démarche en ligne ?',
      ctaBody: 'Écrivez-nous directement sur WhatsApp à Tanger ou suivez notre page Instagram pour vos demandes d’information.',
      ctaWhatsapp: 'Discuter sur WhatsApp',
      ctaInstagram: 'Suivre sur Instagram',
      ctaForm: 'Envoyer une demande',
      logoCaption: 'Tanger, Maroc',
    },
    about: {
      eyebrow: 'À propos',
      valuesTitle: 'Nos engagements envers chaque client',
      valuesLead: 'Une approche sérieuse, transparente et respectueuse de la confidentialité de vos documents.',
      values: [
        {
          title: 'Précision & soin',
          body: 'Chaque document et visuel est relu avec attention avant livraison pour une présentation irréprochable.',
        },
        {
          title: 'Confidentialité',
          body: 'Vos fichiers personnels, scolaires et administratifs sont traités avec discrétion et sérieux.',
        },
        {
          title: 'Écoute humaine',
          body: 'Nous vous guidons simplement en arabe, darija, français ou anglais selon votre préférence.',
        },
      ],
      ctaTitle: 'Besoin d’un coup de main pour votre prochain dossier ?',
      ctaBody: 'Contactez-nous directement sur WhatsApp pour en discuter.',
    },
    services: {
      eyebrow: 'Catalogue de services',
      title: 'Nos services à Tanger',
      lead: 'Impression, design graphique, services numériques et fournitures scolaires. Pour obtenir des renseignements ou un devis personnalisé, contactez-nous sur WhatsApp.',
      filterAll: 'Tous',
      featuredBadge: 'Service mis en avant',
      inquireBtn: 'Demander sur WhatsApp',
      requestBtn: 'Faire une demande',
      formEyebrow: 'Demande de service',
      formTitle: 'Précisez votre besoin',
      formLead: 'Nous vous recontactons directement sur WhatsApp ou par téléphone pour confirmer les détails.',
      noPricesBanner: 'Aucun tarif n’est affiché publiquement. Contactez-nous sur WhatsApp pour obtenir toutes les informations adaptées à votre demande.',
    },
    products: {
      eyebrow: 'Produits & Catégories',
      title: 'Des catégories structurées, prêtes à évoluer',
      lead: 'Les catégories de livres et fournitures scolaires sont prêtes pour accueillir vos vrais articles. Aucun produit fictif n’est affiché : les photos réelles et descriptions sont ajoutées depuis l’espace d’administration.',
      readyBadge: 'Catégorie ouverte aux demandes',
      checkAvailability: 'Vérifier la disponibilité',
      catalogItemsTitle: 'Articles ajoutés',
      catalogItemsLead: 'Articles enregistrés directement par la gestion du magasin.',
      emptyNoteTitle: 'Vous recherchez un livre ou une liste scolaire précise ?',
      emptyNoteBody: 'Envoyez-nous le titre ou la liste sur WhatsApp ou via le formulaire, et nous vous confirmerons la disponibilité actuelle.',
      askListBtn: 'Envoyer ma liste sur WhatsApp',
      goContactBtn: 'Ouvrir le formulaire',
    },
    contact: {
      eyebrow: 'Restons en contact',
      title: 'Contacter Fatima Al Fihria Store',
      lead: 'Le moyen le plus rapide pour nous joindre reste WhatsApp. Vous pouvez aussi nous transmettre votre demande via le formulaire ci-dessous.',
      waTitle: 'WhatsApp & Téléphone',
      waDesc: 'Pour vos questions rapides, fichiers à imprimer ou demandes de renseignements.',
      waBtn: 'Ouvrir WhatsApp',
      igTitle: 'Instagram',
      igDesc: 'Retrouvez nos actualités et réalisations officielles.',
      igBtn: 'Voir le compte',
      locTitle: 'Ville',
      locDesc: 'Tanger, Maroc',
      formTitle: 'Formulaire de contact & demande',
      formLead: 'Indiquez vos coordonnées et votre besoin ; nous vous répondrons rapidement.',
    },
    form: {
      typeInquiry: 'Renseignement',
      typeRequest: 'Demande de service',
      fullName: 'Nom complet',
      fullNamePh: 'Ex. : Youssef El Amrani',
      phone: 'Téléphone / WhatsApp',
      phonePh: '+212 6...',
      email: 'E-mail (facultatif)',
      emailPh: 'exemple@email.com',
      category: 'Catégorie concernée',
      chooseCategory: 'Choisir une catégorie...',
      serviceName: 'Service ou article (facultatif)',
      serviceNamePh: 'Ex. : Création CV ou impression PDF',
      preferredContact: 'Canal préféré',
      contactWa: 'WhatsApp',
      contactPhone: 'Téléphone',
      contactEmail: 'E-mail',
      message: 'Détails de votre demande',
      messagePh: 'Décrivez votre besoin (type de service, langue souhaitée, précisions utiles)...',
      submit: 'Envoyer la demande',
      submitting: 'Envoi en cours...',
      successTitle: 'Votre demande a bien été enregistrée !',
      successRef: 'Référence :',
      successBody: 'Merci d’avoir contacté Fatima Al Fihria Store. Vous pouvez également poursuivre la discussion sur WhatsApp.',
      openWaNow: 'Continuer sur WhatsApp',
      sendAnother: 'Nouvelle demande',
      errorGeneric: 'Impossible d’envoyer votre demande. Veuillez vérifier les champs et réessayer.',
    },
    footer: {
      pagesTitle: 'Navigation',
      servicesTitle: 'Nos pôles',
      contactTitle: 'Contact',
      followInstagram: 'Suivre sur Instagram',
      rights: 'Tous droits réservés.',
      note: 'Aucun prix affiché en ligne — contactez-nous sur WhatsApp pour toute demande.',
    },
    common: {
      loading: 'Chargement...',
      loadError: 'Impossible de charger les données. Veuillez actualiser la page.',
      whatsappFloat: 'WhatsApp',
    },
  },
  en: {
    brandShort: 'FATIMA AL FIHRIA STORE',
    brandSub: 'Multi-service library • Tangier',
    nav: {
      home: 'Home',
      about: 'About Us',
      services: 'Our Services',
      products: 'Products & Categories',
      contact: 'Contact Us',
      admin: 'Admin',
      whatsappCta: 'WhatsApp',
    },
    home: {
      categoriesEyebrow: 'Core Services',
      categoriesTitle: 'Four essential service pillars under one roof',
      categoriesLead: 'From crisp document printing and CV design to online administrative support and school supplies in Tangier.',
      viewCategory: 'View services',
      askCategory: 'Ask on WhatsApp',
      featuredEyebrow: 'Featured Services',
      featuredTitle: 'Most requested services',
      featuredLead: 'Every request is handled attentively with direct communication. No public prices are listed — please message us on WhatsApp for details.',
      viewAllServices: 'Explore all services',
      introPoints: [
        'Sharp B&W and color printing',
        'Structured CVs & custom event cards',
        'Guided online registration support',
        'Direct, friendly WhatsApp replies',
      ],
      ctaTitle: 'Have a document to print, a CV, or an online form?',
      ctaBody: 'Reach out directly on WhatsApp in Tangier or follow us on Instagram for updates and inquiries.',
      ctaWhatsapp: 'Chat on WhatsApp',
      ctaInstagram: 'Follow on Instagram',
      ctaForm: 'Send a request online',
      logoCaption: 'Tangier, Morocco',
    },
    about: {
      eyebrow: 'About Us',
      valuesTitle: 'What guides every service we offer',
      valuesLead: 'Thoughtful preparation, transparent communication, and respect for your privacy.',
      values: [
        {
          title: 'Care & accuracy',
          body: 'Every print layout, card, and application is reviewed carefully so the final result is clean and dependable.',
        },
        {
          title: 'Data confidentiality',
          body: 'Your personal, educational, and administrative files are handled discreetly and responsibly.',
        },
        {
          title: 'Clear communication',
          body: 'Friendly, plain-language guidance in Arabic, Darija, French, or English.',
        },
      ],
      ctaTitle: 'Need assistance with your next file or project?',
      ctaBody: 'Message us on WhatsApp directly and we will be happy to assist.',
    },
    services: {
      eyebrow: 'Service Directory',
      title: 'Our services in Tangier',
      lead: 'Printing, graphic design, digital services, and educational supplies. Contact us on WhatsApp to request information or a custom quotation.',
      filterAll: 'All',
      featuredBadge: 'Featured service',
      inquireBtn: 'Ask on WhatsApp',
      requestBtn: 'Request service',
      formEyebrow: 'Service Request',
      formTitle: 'Share your request details',
      formLead: 'We will get back to you directly via WhatsApp or phone to confirm everything.',
      noPricesBanner: 'No prices are displayed publicly on this website. Please contact us on WhatsApp for accurate information tailored to your request.',
    },
    products: {
      eyebrow: 'Products & Categories',
      title: 'Editable categories ready for real catalog items',
      lead: 'Our core book and stationery categories are organized and ready for future additions. No fictional items are shown — real product photos and descriptions can be added anytime in the admin dashboard.',
      readyBadge: 'Open for inquiries',
      checkAvailability: 'Check availability on WhatsApp',
      catalogItemsTitle: 'Catalog items',
      catalogItemsLead: 'Real items added directly by the store administrator.',
      emptyNoteTitle: 'Looking for a specific book or school supply list?',
      emptyNoteBody: 'Send us the title or school list on WhatsApp or via the contact form, and we will confirm current availability.',
      askListBtn: 'Send list on WhatsApp',
      goContactBtn: 'Open inquiry form',
    },
    contact: {
      eyebrow: 'Get in Touch',
      title: 'Contact Fatima Al Fihria Store',
      lead: 'WhatsApp is the fastest way to reach us. You can also send an inquiry or service request using the form below.',
      waTitle: 'WhatsApp & Direct Phone',
      waDesc: 'For quick inquiries, sending print files, or asking about services.',
      waBtn: 'Open WhatsApp',
      igTitle: 'Instagram',
      igDesc: 'Follow our official page for updates and showcases.',
      igBtn: 'Visit profile',
      locTitle: 'City',
      locDesc: 'Tangier, Morocco',
      formTitle: 'Inquiry & Service Request Form',
      formLead: 'Leave your details and request message — we will respond promptly.',
    },
    form: {
      typeInquiry: 'General inquiry',
      typeRequest: 'Service request',
      fullName: 'Full name',
      fullNamePh: 'e.g. Nadia Benali',
      phone: 'Phone / WhatsApp number',
      phonePh: '+212 6...',
      email: 'Email (optional)',
      emailPh: 'example@email.com',
      category: 'Service category',
      chooseCategory: 'Choose a category...',
      serviceName: 'Service or item name (optional)',
      serviceNamePh: 'e.g. CV design or PDF printing',
      preferredContact: 'Preferred contact method',
      contactWa: 'WhatsApp',
      contactPhone: 'Phone call',
      contactEmail: 'Email',
      message: 'Request details',
      messagePh: 'Tell us what you need (service type, preferred language, helpful details)...',
      submit: 'Submit request',
      submitting: 'Sending...',
      successTitle: 'Your request has been received!',
      successRef: 'Reference:',
      successBody: 'Thank you for reaching out to Fatima Al Fihria Store. You may also continue directly on WhatsApp.',
      openWaNow: 'Continue on WhatsApp',
      sendAnother: 'Send another request',
      errorGeneric: 'Unable to submit your request. Please verify your fields and try again.',
    },
    footer: {
      pagesTitle: 'Quick Links',
      servicesTitle: 'Service Categories',
      contactTitle: 'Contact Details',
      followInstagram: 'Follow on Instagram',
      rights: 'All rights reserved.',
      note: 'No prices shown online — please contact us on WhatsApp for details.',
    },
    common: {
      loading: 'Loading...',
      loadError: 'Unable to load store data right now. Please refresh the page.',
      whatsappFloat: 'WhatsApp',
    },
  },
};

const I18nContext = createContext(null);

export function I18nProvider({ children }) {
  const [lang, setLangState] = useState(() => {
    try {
      const saved = window.localStorage.getItem('faf_lang');
      if (saved === 'ar' || saved === 'fr' || saved === 'en') return saved;
    } catch {
      // ignore storage errors
    }
    return 'ar'; // Arabic primary language
  });

  const dir = lang === 'ar' ? 'rtl' : 'ltr';

  useEffect(() => {
    document.documentElement.lang = lang;
    document.documentElement.dir = dir;
    try {
      window.localStorage.setItem('faf_lang', lang);
    } catch {
      // ignore
    }
  }, [lang, dir]);

  const setLang = (next) => {
    if (next === 'ar' || next === 'fr' || next === 'en') {
      setLangState(next);
    }
  };

  return (
    <I18nContext.Provider value={{ lang, dir, setLang, t: UI[lang] }}>
      {children}
    </I18nContext.Provider>
  );
}

export function useI18n() {
  const ctx = useContext(I18nContext);
  if (!ctx) throw new Error('useI18n must be used inside I18nProvider');
  return ctx;
}

export function pickLocalized(item, baseField, lang) {
  if (!item) return '';
  return item[`${baseField}_${lang}`] || item[`${baseField}_ar`] || item[`${baseField}_fr`] || item[`${baseField}_en`] || '';
}

export function pickContent(contentMap, key, lang, fallback = '') {
  const entry = contentMap?.[key];
  if (!entry) return fallback;
  return entry[lang] || entry.ar || entry.fr || entry.en || fallback;
}
