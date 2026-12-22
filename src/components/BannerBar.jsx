import { pickLocalized, useI18n } from '../lib/i18n.jsx';
import { buildWhatsAppUrl } from '../lib/whatsapp.js';

export function BannerBar({ banners = [] }) {
  const { lang } = useI18n();
  if (!banners || banners.length === 0) return null;
  const active = banners[0];
  const text = pickLocalized(active, 'text', lang);
  const cta = pickLocalized(active, 'cta', lang);
  if (!text) return null;

  const isWhatsApp = !active.cta_url || active.cta_url.includes('wa.me');
  const href = isWhatsApp ? buildWhatsAppUrl(lang) : active.cta_url;
  const isExternal = href.startsWith('http');

  return (
    <div className={`promo-bar ${active.style || 'warm'}`} role="region" aria-label="Announcement">
      <div className="container promo-bar-inner">
        <span>{text}</span>
        {cta && (
          <a
            className="promo-bar-cta"
            href={href}
            {...(isExternal ? { target: '_blank', rel: 'noopener noreferrer' } : {})}
          >
            {cta}
          </a>
        )}
      </div>
    </div>
  );
}
