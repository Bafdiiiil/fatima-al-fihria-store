import { pickContent, pickLocalized, useI18n } from '../lib/i18n.jsx';
import {
  OFFICIAL_INSTAGRAM_HANDLE,
  OFFICIAL_INSTAGRAM_URL,
  OFFICIAL_PHONE_DISPLAY,
  buildWhatsAppUrl,
} from '../lib/whatsapp.js';
import { IconInstagram, IconMapPin, IconPhone, IconWhatsApp } from './Icons.jsx';

export function Footer({ content, serviceCategories = [], navigate }) {
  const { lang, t } = useI18n();
  const year = new Date().getFullYear();

  const handleLink = (e, path) => {
    e.preventDefault();
    navigate(path);
  };

  return (
    <footer className="site-footer">
      <div className="container">
        <div className="footer-grid">
          <div className="footer-brand">
            <div className="footer-logo-row">
              <div className="footer-logo-tile">
                <img src="/brand/logo-original.png" alt="FATIMA AL FIHRIA STORE" width="48" height="48" />
              </div>
              <div>
                <div className="footer-brand-title">{t.brandShort}</div>
                <div className="footer-brand-city">
                  {pickContent(content, 'business_city', lang, 'Tangier, Morocco')}
                </div>
              </div>
            </div>
            <p className="footer-desc">
              {pickContent(content, 'footer_tagline', lang)}
            </p>
            <p className="footer-desc" style={{ fontSize: '0.83rem', opacity: 0.86 }}>
              {t.footer.note}
            </p>
          </div>

          <div className="footer-col">
            <h3>{t.footer.pagesTitle}</h3>
            <ul className="footer-links">
              <li><a href="/" onClick={(e) => handleLink(e, '/')}>{t.nav.home}</a></li>
              <li><a href="/about" onClick={(e) => handleLink(e, '/about')}>{t.nav.about}</a></li>
              <li><a href="/services" onClick={(e) => handleLink(e, '/services')}>{t.nav.services}</a></li>
              <li><a href="/products" onClick={(e) => handleLink(e, '/products')}>{t.nav.products}</a></li>
              <li><a href="/contact" onClick={(e) => handleLink(e, '/contact')}>{t.nav.contact}</a></li>
            </ul>
          </div>

          <div className="footer-col">
            <h3>{t.footer.servicesTitle}</h3>
            <ul className="footer-links">
              {serviceCategories.map((cat) => (
                <li key={cat.id}>
                  <a
                    href={`/services#${cat.slug}`}
                    onClick={(e) => handleLink(e, `/services#${cat.slug}`)}
                  >
                    {pickLocalized(cat, 'name', lang)}
                  </a>
                </li>
              ))}
            </ul>
          </div>

          <div className="footer-col">
            <h3>{t.footer.contactTitle}</h3>
            <div className="footer-contact-list">
              <div className="footer-contact-item">
                <IconMapPin size={17} />
                <span>{pickContent(content, 'business_city', lang, 'Tangier, Morocco')}</span>
              </div>
              <a
                className="footer-contact-item"
                href={buildWhatsAppUrl(lang)}
                target="_blank"
                rel="noopener noreferrer"
              >
                <IconWhatsApp size={17} />
                <span className="contact-ltr" style={{ color: '#fff6ee' }}>
                  {OFFICIAL_PHONE_DISPLAY}
                </span>
              </a>
              <a className="footer-contact-item" href={`tel:${OFFICIAL_PHONE_DISPLAY}`}>
                <IconPhone size={16} />
                <span className="contact-ltr" style={{ color: '#fff6ee' }}>
                  {OFFICIAL_PHONE_DISPLAY}
                </span>
              </a>
              <a
                className="footer-social-btn"
                href={OFFICIAL_INSTAGRAM_URL}
                target="_blank"
                rel="noopener noreferrer"
              >
                <IconInstagram size={17} />
                <span dir="ltr">@{OFFICIAL_INSTAGRAM_HANDLE}</span>
              </a>
            </div>
          </div>
        </div>

        <div className="footer-bottom">
          <div>
            © {year} FATIMA AL FIHRIA STORE — {t.footer.rights}
          </div>
          <div className="footer-bottom-links">
            <a
              href="/admin"
              className="footer-admin-link"
              id="footer-admin-link"
              onClick={(e) => handleLink(e, '/admin')}
            >
              {t.nav.admin}
            </a>
          </div>
        </div>
      </div>
    </footer>
  );
}
