import { pickContent, useI18n } from '../lib/i18n.jsx';
import {
  OFFICIAL_INSTAGRAM_HANDLE,
  OFFICIAL_INSTAGRAM_URL,
  OFFICIAL_PHONE_DISPLAY,
  buildWhatsAppUrl,
} from '../lib/whatsapp.js';
import { InquiryForm } from '../components/InquiryForm.jsx';
import { IconInstagram, IconMapPin, IconWhatsApp } from '../components/Icons.jsx';

export function ContactPage({ content, serviceCategories = [] }) {
  const { lang, t } = useI18n();

  return (
    <main>
      <section className="page-hero">
        <div className="container page-hero-inner reveal">
          <span className="eyebrow">{t.contact.eyebrow}</span>
          <h1>{t.contact.title}</h1>
          <p>{t.contact.lead}</p>
        </div>
      </section>

      <section className="section">
        <div className="container contact-grid">
          <div className="contact-cards">
            <div className="contact-info-card">
              <div className="contact-info-icon wa">
                <IconWhatsApp size={22} />
              </div>
              <div style={{ flex: 1 }}>
                <h3>{t.contact.waTitle}</h3>
                <p>{t.contact.waDesc}</p>
                <p style={{ marginTop: '0.45rem' }}>
                  <span className="contact-ltr">{OFFICIAL_PHONE_DISPLAY}</span>
                </p>
                <div style={{ marginTop: '0.8rem' }}>
                  <a
                    href={buildWhatsAppUrl(lang)}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="btn btn-whatsapp btn-sm"
                    id="contact-whatsapp-btn"
                  >
                    <IconWhatsApp size={16} />
                    <span>{t.contact.waBtn}</span>
                  </a>
                </div>
              </div>
            </div>

            <div className="contact-info-card">
              <div className="contact-info-icon">
                <IconInstagram size={22} />
              </div>
              <div style={{ flex: 1 }}>
                <h3>{t.contact.igTitle}</h3>
                <p>{t.contact.igDesc}</p>
                <p style={{ marginTop: '0.45rem' }}>
                  <span className="contact-ltr">@{OFFICIAL_INSTAGRAM_HANDLE}</span>
                </p>
                <div style={{ marginTop: '0.8rem' }}>
                  <a
                    href={OFFICIAL_INSTAGRAM_URL}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="btn btn-secondary btn-sm"
                    id="contact-instagram-btn"
                  >
                    <IconInstagram size={16} />
                    <span>{t.contact.igBtn}</span>
                  </a>
                </div>
              </div>
            </div>

            <div className="contact-info-card">
              <div className="contact-info-icon">
                <IconMapPin size={22} />
              </div>
              <div>
                <h3>{t.contact.locTitle}</h3>
                <p style={{ fontWeight: 700, color: 'var(--ink-primary)' }}>
                  {pickContent(content, 'business_city', lang, t.contact.locDesc)}
                </p>
                <p style={{ marginTop: '0.35rem', fontSize: '0.88rem' }}>
                  {pickContent(content, 'contact_notice', lang)}
                </p>
              </div>
            </div>
          </div>

          <div className="form-card">
            <h2>{t.contact.formTitle}</h2>
            <p className="form-card-lead">{t.contact.formLead}</p>
            <InquiryForm serviceCategories={serviceCategories} idPrefix="contact" />
          </div>
        </div>
      </section>
    </main>
  );
}
