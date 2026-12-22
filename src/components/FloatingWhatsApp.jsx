import { useI18n } from '../lib/i18n.jsx';
import { buildWhatsAppUrl } from '../lib/whatsapp.js';
import { IconWhatsApp } from './Icons.jsx';

export function FloatingWhatsApp() {
  const { lang, t } = useI18n();
  return (
    <a
      href={buildWhatsAppUrl(lang)}
      target="_blank"
      rel="noopener noreferrer"
      className="floating-wa"
      id="floating-whatsapp-btn"
      aria-label={t.home.ctaWhatsapp}
    >
      <IconWhatsApp size={22} />
      <span>{t.common.whatsappFloat}</span>
    </a>
  );
}
