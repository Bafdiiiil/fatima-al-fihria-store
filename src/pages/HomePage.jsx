import { pickContent, pickLocalized, useI18n } from '../lib/i18n.jsx';
import {
  OFFICIAL_INSTAGRAM_HANDLE,
  OFFICIAL_INSTAGRAM_URL,
  OFFICIAL_PHONE_DISPLAY,
  buildWhatsAppUrl,
} from '../lib/whatsapp.js';
import { DeskCompositionIllustration } from '../components/BrandIllustrations.jsx';
import {
  IconArrowRight,
  IconCheck,
  IconInstagram,
  IconMapPin,
  IconWhatsApp,
  renderCategoryIcon,
} from '../components/Icons.jsx';

export function HomePage({ content, serviceCategories = [], services = [], navigate }) {
  const { lang, t } = useI18n();
  const featuredServices = services.filter((s) => s.is_featured === 1).slice(0, 6);

  const handleNav = (e, path) => {
    e.preventDefault();
    navigate(path);
  };

  return (
    <main>
      {/* HERO */}
      <section className="hero">
        <div className="container hero-grid">
          <div className="hero-content reveal">
            <span className="eyebrow">
              {pickContent(content, 'hero_eyebrow', lang)}
            </span>
            <h1 className="hero-title">
              {pickContent(content, 'hero_title', lang)}
            </h1>
            <p className="hero-subtitle">
              {pickContent(content, 'hero_subtitle', lang)}
            </p>
            <div className="hero-actions">
              <a
                href={buildWhatsAppUrl(lang)}
                target="_blank"
                rel="noopener noreferrer"
                className="btn btn-whatsapp btn-lg"
                id="hero-whatsapp-cta"
              >
                <IconWhatsApp size={20} />
                <span>{pickContent(content, 'hero_cta_primary', lang, t.home.ctaWhatsapp)}</span>
              </a>
              <a
                href="/services"
                className="btn btn-secondary btn-lg"
                id="hero-services-cta"
                onClick={(e) => handleNav(e, '/services')}
              >
                <span>{pickContent(content, 'hero_cta_secondary', lang, t.home.viewAllServices)}</span>
                <IconArrowRight size={18} className="flip-rtl" />
              </a>
            </div>
            <div className="hero-meta-row">
              <span className="hero-meta-item">
                <IconMapPin size={17} />
                <span>{pickContent(content, 'business_city', lang, 'Tangier, Morocco')}</span>
              </span>
              <a
                href={OFFICIAL_INSTAGRAM_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="hero-meta-item"
              >
                <IconInstagram size={17} />
                <span dir="ltr">@{OFFICIAL_INSTAGRAM_HANDLE}</span>
              </a>
            </div>
          </div>

          <div className="hero-visual reveal reveal-delay-1">
            <div className="logo-showcase">
              <div className="logo-showcase-frame">
                <img
                  src="/brand/logo-original.png"
                  alt="FATIMA AL FIHRIA STORE — Official Logo"
                  width="320"
                  height="320"
                />
              </div>
              <div className="logo-showcase-caption">
                <span>{t.home.logoCaption}</span>
                <span className="logo-showcase-phone">{OFFICIAL_PHONE_DISPLAY}</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* BUSINESS INTRO */}
      <section className="section">
        <div className="container intro-grid">
          <div className="intro-illustration-card reveal">
            <DeskCompositionIllustration />
          </div>
          <div className="reveal reveal-delay-1">
            <span className="eyebrow">{t.about.eyebrow}</span>
            <h2 className="section-title">{pickContent(content, 'intro_title', lang)}</h2>
            <p className="section-lead">{pickContent(content, 'intro_body', lang)}</p>
            <ul className="intro-points">
              {t.home.introPoints.map((point, idx) => (
                <li key={idx} className="intro-point">
                  <span className="intro-point-icon">
                    <IconCheck size={14} />
                  </span>
                  <span>{point}</span>
                </li>
              ))}
            </ul>
            <p style={{ marginTop: '1.35rem', fontSize: '0.92rem', color: 'var(--brand-sienna)', fontWeight: 600 }}>
              {pickContent(content, 'quote_note', lang)}
            </p>
          </div>
        </div>
      </section>

      {/* FOUR MAIN SERVICE CATEGORIES */}
      <section className="section section-paper">
        <div className="container">
          <div className="section-head section-head-center">
            <span className="eyebrow">{t.home.categoriesEyebrow}</span>
            <h2 className="section-title">{t.home.categoriesTitle}</h2>
            <p className="section-lead">{t.home.categoriesLead}</p>
          </div>

          <div className="categories-grid">
            {serviceCategories.map((cat) => {
              const catName = pickLocalized(cat, 'name', lang);
              const catServices = services.filter((s) => s.category_id === cat.id).slice(0, 4);
              return (
                <article key={cat.id} className="category-card">
                  <div className="category-card-top">
                    <div className="category-icon-wrap">
                      {renderCategoryIcon(cat.icon, 28)}
                    </div>
                    <span className="tag tag-neutral">
                      {catServices.length > 0 ? `${services.filter((s) => s.category_id === cat.id).length}` : '—'}
                    </span>
                  </div>
                  <h3>{catName}</h3>
                  <p>{pickLocalized(cat, 'summary', lang)}</p>
                  {catServices.length > 0 && (
                    <ul className="category-highlights">
                      {catServices.map((svc) => (
                        <li key={svc.id}>{pickLocalized(svc, 'title', lang)}</li>
                      ))}
                    </ul>
                  )}
                  <div className="category-card-actions">
                    <a
                      href={`/services#${cat.slug}`}
                      className="btn btn-ghost btn-sm"
                      onClick={(e) => handleNav(e, `/services#${cat.slug}`)}
                    >
                      <span>{t.home.viewCategory}</span>
                      <IconArrowRight size={15} className="flip-rtl" />
                    </a>
                    <a
                      href={buildWhatsAppUrl(lang, catName)}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="btn btn-whatsapp btn-sm"
                    >
                      <IconWhatsApp size={16} />
                      <span>{t.home.askCategory}</span>
                    </a>
                  </div>
                </article>
              );
            })}
          </div>
        </div>
      </section>

      {/* FEATURED SERVICES */}
      {featuredServices.length > 0 && (
        <section className="section">
          <div className="container">
            <div className="section-head" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', maxWidth: 'none', flexWrap: 'wrap', gap: '1.25rem' }}>
              <div style={{ maxWidth: 660 }}>
                <span className="eyebrow">{t.home.featuredEyebrow}</span>
                <h2 className="section-title">{t.home.featuredTitle}</h2>
                <p className="section-lead">{t.home.featuredLead}</p>
              </div>
              <a
                href="/services"
                className="btn btn-secondary"
                onClick={(e) => handleNav(e, '/services')}
              >
                <span>{t.home.viewAllServices}</span>
                <IconArrowRight size={16} className="flip-rtl" />
              </a>
            </div>

            <div className="services-grid">
              {featuredServices.map((svc) => {
                const cat = serviceCategories.find((c) => c.id === svc.category_id);
                const svcTitle = pickLocalized(svc, 'title', lang);
                return (
                  <article key={svc.id} className="service-card">
                    {svc.image_url && (
                      <div className="service-card-media">
                        <img src={svc.image_url} alt={svcTitle} loading="lazy" />
                      </div>
                    )}
                    <div>
                      <span className="tag tag-warm">
                        {cat ? pickLocalized(cat, 'name', lang) : ''}
                      </span>
                    </div>
                    <h3>{svcTitle}</h3>
                    <p>{pickLocalized(svc, 'desc', lang)}</p>
                    <div className="service-card-footer">
                      <a
                        href={buildWhatsAppUrl(lang, svcTitle)}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="btn btn-ghost btn-sm"
                      >
                        <IconWhatsApp size={16} />
                        <span>{t.services.inquireBtn}</span>
                      </a>
                    </div>
                  </article>
                );
              })}
            </div>
          </div>
        </section>
      )}

      {/* CTA BAND */}
      <section className="section section-cream">
        <div className="container">
          <div className="cta-band">
            <div>
              <h2>{t.home.ctaTitle}</h2>
              <p>{t.home.ctaBody}</p>
            </div>
            <div className="cta-band-actions">
              <a
                href={buildWhatsAppUrl(lang)}
                target="_blank"
                rel="noopener noreferrer"
                className="btn btn-whatsapp btn-lg"
                id="home-cta-whatsapp"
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
                onClick={(e) => handleNav(e, '/contact')}
              >
                <span>{t.home.ctaForm}</span>
                <IconArrowRight size={16} className="flip-rtl" />
              </a>
            </div>
          </div>
        </div>
      </section>
    </main>
  );
}
