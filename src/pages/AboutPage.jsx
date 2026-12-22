import { pickContent, useI18n } from '../lib/i18n.jsx';
import { OFFICIAL_INSTAGRAM_URL, buildWhatsAppUrl } from '../lib/whatsapp.js';
import { DeskCompositionIllustration } from '../components/BrandIllustrations.jsx';
import { IconHeart, IconInstagram, IconShield, IconSpark, IconWhatsApp } from '../components/Icons.jsx';

const VALUE_ICONS = [<IconSpark key="s" size={22} />, <IconShield key="sh" size={22} />, <IconHeart key="h" size={22} />];

export function AboutPage({ content, navigate }) {
  const { lang, t } = useI18n();

  return (
    <main>
      <section className="page-hero">
        <div className="container page-hero-inner reveal">
          <span className="eyebrow">{t.about.eyebrow}</span>
          <h1>{pickContent(content, 'about_title', lang)}</h1>
          <p>{pickContent(content, 'about_lead', lang)}</p>
        </div>
      </section>

      <section className="section">
        <div className="container intro-grid">
          <div className="intro-illustration-card">
            <div style={{ display: 'flex', justifyContent: 'center', marginBottom: '1rem' }}>
              <img
                src="/brand/logo-original.png"
                alt="FATIMA AL FIHRIA STORE"
                style={{ width: 170, height: 170, objectFit: 'contain' }}
              />
            </div>
            <DeskCompositionIllustration />
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '1.75rem' }}>
            <div>
              <h2 className="section-title">{pickContent(content, 'about_story_title', lang)}</h2>
              <p className="section-lead">{pickContent(content, 'about_story_body', lang)}</p>
            </div>
            <div>
              <h2 className="section-title" style={{ fontSize: 'clamp(1.4rem, 2.4vw, 1.9rem)' }}>
                {pickContent(content, 'about_mission_title', lang)}
              </h2>
              <p className="section-lead">{pickContent(content, 'about_mission_body', lang)}</p>
            </div>
            <div className="alert alert-info">
              <span>{pickContent(content, 'contact_notice', lang)}</span>
            </div>
          </div>
        </div>
      </section>

      <section className="section section-paper">
        <div className="container">
          <div className="section-head section-head-center">
            <h2 className="section-title">{t.about.valuesTitle}</h2>
            <p className="section-lead">{t.about.valuesLead}</p>
          </div>
          <div className="values-grid">
            {t.about.values.map((val, idx) => (
              <article key={idx} className="value-card">
                <div className="value-icon">{VALUE_ICONS[idx]}</div>
                <h3>{val.title}</h3>
                <p>{val.body}</p>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className="section">
        <div className="container">
          <div className="cta-band">
            <div>
              <h2>{t.about.ctaTitle}</h2>
              <p>{t.about.ctaBody}</p>
            </div>
            <div className="cta-band-actions">
              <a
                href={buildWhatsAppUrl(lang)}
                target="_blank"
                rel="noopener noreferrer"
                className="btn btn-whatsapp btn-lg"
              >
                <IconWhatsApp size={20} />
                <span>{t.home.ctaWhatsapp}</span>
              </a>
              <a
                href={OFFICIAL_INSTAGRAM_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="btn btn-secondary cta-band-btn-secondary"
              >
                <IconInstagram size={18} />
                <span>{t.home.ctaInstagram}</span>
              </a>
              <a
                href="/contact"
                className="btn btn-ghost"
                style={{ color: 'var(--brand-peach)' }}
                onClick={(e) => {
                  e.preventDefault();
                  navigate('/contact');
                }}
              >
                {t.home.ctaForm}
              </a>
            </div>
          </div>
        </div>
      </section>
    </main>
  );
}
