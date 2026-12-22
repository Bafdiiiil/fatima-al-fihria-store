export const OFFICIAL_WHATSAPP_NUMBER = '212669120680';
export const OFFICIAL_PHONE_DISPLAY = '+212669120680';
export const OFFICIAL_INSTAGRAM_HANDLE = 'fatima_alfihria_store';
export const OFFICIAL_INSTAGRAM_URL = 'https://www.instagram.com/fatima_alfihria_store/';

export function buildWhatsAppUrl(lang = 'ar', subject = '') {
  const cleanSubject = String(subject || '').trim();
  let message = '';

  if (lang === 'fr') {
    message = cleanSubject
      ? `Bonjour Fatima Al Fihria Store, je souhaite obtenir des informations sur : ${cleanSubject}. Merci.`
      : `Bonjour Fatima Al Fihria Store, je souhaite me renseigner sur vos services et obtenir plus d'informations. Merci.`;
  } else if (lang === 'en') {
    message = cleanSubject
      ? `Hello Fatima Al Fihria Store, I would like to request information about: ${cleanSubject}. Thank you.`
      : `Hello Fatima Al Fihria Store, I would like to inquire about your services and request more information. Thank you.`;
  } else {
    message = cleanSubject
      ? `السلام عليكم فاطمة الفهرية ستور، بغيت نستفسر على: ${cleanSubject}. الله يجازيكم بخير.`
      : `السلام عليكم فاطمة الفهرية ستور، بغيت نستفسر على خدماتكم ونطلب معلومات أكثر. شكراً.`;
  }

  return `https://wa.me/${OFFICIAL_WHATSAPP_NUMBER}?text=${encodeURIComponent(message)}`;
}

export function buildCustomerWhatsAppReply(phone, lang, name) {
  const digits = String(phone || '').replace(/\D/g, '');
  if (!digits) return '#';
  const normalized = digits.startsWith('0') ? `212${digits.slice(1)}` : digits;
  const greeting =
    lang === 'fr'
      ? `Bonjour ${name || ''}, merci pour votre demande auprès de Fatima Al Fihria Store.`
      : lang === 'en'
      ? `Hello ${name || ''}, thank you for contacting Fatima Al Fihria Store.`
      : `السلام عليكم ${name || ''}، شكراً لتواصلكم مع فاطمة الفهرية ستور بخصوص طلبكم.`;
  return `https://wa.me/${normalized}?text=${encodeURIComponent(greeting)}`;
}
