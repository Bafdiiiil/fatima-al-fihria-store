import { useEffect, useState } from 'react';
import { pickLocalized, useI18n } from '../lib/i18n.jsx';
import { buildWhatsAppUrl } from '../lib/whatsapp.js';
import { InquiryForm } from '../components/InquiryForm.jsx';
import { IconInfo, IconWhatsApp, renderCategoryIcon } from '../components/Icons.jsx';

export function ServicesPage({ serviceCategories = [], services = [], hash = '' }) {
  const { lang, t } = useI18n();
  const [selectedSlug, setSelectedSlug] = useState('all');
  const [prefill, setPrefill] = useState({ category: '', service: '' });

  useEffect(() => {
    if (hash) {
      const target = hash.replace('#', '');
      const el = document.getElementById(target);
      if (el) {
        setTimeout(() => el.scrollIntoView({ behavior: 'smooth' }), 60);
      }
    }
  }, [hash]);

  const visibleCategories =
    selectedSlug === 'all'
      ? serviceCategories
      : serviceCategories.filter((c) => c.slug === selectedSlug);

  const handleSelectRequest = (categorySlug, serviceTitle) => {
    setPrefill({ category: categorySlug, service: serviceTitle });
    const formEl = document.getElementById('services-request-section');
    if (formEl) formEl.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <main>
      <section className="page-hero">
        <div className="container page-hero-inner reveal">
          <span className="eyebrow">{t.services.eyebrow}</span>
          <h1>{t.services.title}</h1>
          <p>{t.services.lead}</p>
        </div>
      </section>

      <section className="section">
        <div className="container">
          <div className="alert alert-info" style={{ marginBottom: '2rem' }}>
            <IconInfo size={19} />
            <span>{t.services.noPricesBanner}</span>
          </div>

          <div className="filter-bar" role="tablist" aria-label="Filter services">
            <button
              type="button"
              id="filter-cat-all"
              className={`filter-tab${selectedSlug === 'all' ? ' active' : ''}`}
              onClick={() => setSelectedSlug('all')}
            >
              {t.services.filterAll}
            </button>
            {serviceCategories.map((cat) => (
              <button
                key={cat.id}
                type="button"
                id={`filter-cat-${cat.slug}`}
                className={`filter-tab${selectedSlug === cat.slug ? ' active' : ''}`}
                onClick={() => setSelectedSlug(cat.slug)}
              >
                {pickLocalized(cat, 'name', lang)}
              </button>
            ))}
          </div>

          {visibleCategories.map((cat) => {
            const catName = pickLocalized(cat, 'name', lang);
            const items = services.filter((s) => s.category_id === cat.id);
            return (
              <section key={cat.id} id={cat.slug} className="svc-group">
                <div className="svc-group-head">
                  <div>
                    <div className="svc-group-title-row">
                      <div className="category-icon-wrap" style={{ width: 48, height: 48 }}>
                        {renderCategoryIcon(cat.icon, 24)}
                      </div>
                      <h2>{catName}</h2>
                    </div>
                    <p className="svc-group-desc">{pickLocalized(cat, 'summary', lang)}</p>
                  </div>
                  <a
                    href={buildWhatsAppUrl(lang, catName)}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="btn btn-whatsapp btn-sm"
                  >
                    <IconWhatsApp size={17} />
                    <span>{t.services.inquireBtn}</span>
                  </a>
                </div>

                <div className="services-grid">
                  {items.map((svc) => {
                    const svcTitle = pickLocalized(svc, 'title', lang);
                    return (
                      <article key={svc.id} className="service-card">
                        {svc.image_url && (
                          <div className="service-card-media">
                            <img src={svc.image_url} alt={svcTitle} loading="lazy" />
                          </div>
                        )}
                        {svc.is_featured === 1 && (
                          <div>
                            <span className="tag tag-warm">{t.services.featuredBadge}</span>
                          </div>
                        )}
                        <h3>{svcTitle}</h3>
                        <p>{pickLocalized(svc, 'desc', lang)}</p>
                        <div className="service-card-footer">
                          <a
                            href={buildWhatsAppUrl(lang, svcTitle)}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="btn btn-whatsapp btn-sm"
                          >
                            <IconWhatsApp size={15} />
                            <span>{t.services.inquireBtn}</span>
                          </a>
                          <button
                            type="button"
                            className="btn btn-ghost btn-sm"
                            onClick={() => handleSelectRequest(cat.slug, svcTitle)}
                          >
                            {t.services.requestBtn}
                          </button>
                        </div>
                      </article>
                    );
                  })}
                </div>
              </section>
            );
          })}
        </div>
      </section>

      <section className="section section-paper" id="services-request-section">
        <div className="container" style={{ maxWidth: 780 }}>
          <div className="section-head section-head-center">
            <span className="eyebrow">{t.services.formEyebrow}</span>
            <h2 className="section-title">{t.services.formTitle}</h2>
            <p className="section-lead">{t.services.formLead}</p>
          </div>
          <div className="form-card">
            <InquiryForm
              key={`${prefill.category}-${prefill.service}`}
              serviceCategories={serviceCategories}
              initialType="service_request"
              initialCategory={prefill.category}
              initialService={prefill.service}
              idPrefix="svc-req"
            />
          </div>
        </div>
      </section>
    </main>
  );
}
