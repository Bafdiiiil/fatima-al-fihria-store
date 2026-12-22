import { pickLocalized, useI18n } from '../lib/i18n.jsx';
import { buildWhatsAppUrl } from '../lib/whatsapp.js';
import { CategoryIllustration } from '../components/BrandIllustrations.jsx';
import { IconArrowRight, IconWhatsApp } from '../components/Icons.jsx';

export function ProductsPage({ productCategories = [], products = [], navigate }) {
  const { lang, t } = useI18n();

  return (
    <main>
      <section className="page-hero">
        <div className="container page-hero-inner reveal">
          <span className="eyebrow">{t.products.eyebrow}</span>
          <h1>{t.products.title}</h1>
          <p>{t.products.lead}</p>
        </div>
      </section>

      <section className="section">
        <div className="container">
          <div className="product-cats-grid">
            {productCategories.map((cat) => {
              const catName = pickLocalized(cat, 'name', lang);
              return (
                <article key={cat.id} className="product-cat-card">
                  <div className="product-cat-visual">
                    {cat.image_url ? (
                      <img src={cat.image_url} alt={catName} loading="lazy" />
                    ) : (
                      <CategoryIllustration slug={cat.slug} />
                    )}
                  </div>
                  <div className="product-cat-body">
                    <div>
                      <span className="tag tag-neutral">{t.products.readyBadge}</span>
                    </div>
                    <h3>{catName}</h3>
                    <p>{pickLocalized(cat, 'desc', lang)}</p>
                    <div className="product-cat-foot">
                      <a
                        href={buildWhatsAppUrl(lang, catName)}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="btn btn-whatsapp btn-sm"
                      >
                        <IconWhatsApp size={16} />
                        <span>{t.products.checkAvailability}</span>
                      </a>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>

          {/* Only shown when real products have been added by the administrator */}
          {products.length > 0 && (
            <div style={{ marginTop: '3.5rem' }}>
              <div className="section-head">
                <h2 className="section-title">{t.products.catalogItemsTitle}</h2>
                <p className="section-lead">{t.products.catalogItemsLead}</p>
              </div>
              <div className="products-grid">
                {products.map((item) => {
                  const name = pickLocalized(item, 'name', lang);
                  const note = pickLocalized(item, 'availability_note', lang);
                  const cat = productCategories.find((c) => c.id === item.category_id);
                  return (
                    <article key={item.id} className="service-card">
                      {item.image_url && (
                        <div className="service-card-media">
                          <img src={item.image_url} alt={name} loading="lazy" />
                        </div>
                      )}
                      <div>
                        <span className="tag tag-warm">
                          {cat ? pickLocalized(cat, 'name', lang) : ''}
                        </span>
                      </div>
                      <h3>{name}</h3>
                      <p>{pickLocalized(item, 'desc', lang)}</p>
                      {note && (
                        <p style={{ fontSize: '0.84rem', color: 'var(--brand-sienna)', fontWeight: 600 }}>
                          {note}
                        </p>
                      )}
                      <div className="service-card-footer">
                        <a
                          href={buildWhatsAppUrl(lang, name)}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="btn btn-whatsapp btn-sm"
                        >
                          <IconWhatsApp size={15} />
                          <span>{t.products.checkAvailability}</span>
                        </a>
                      </div>
                    </article>
                  );
                })}
              </div>
            </div>
          )}

          <div className="catalog-note-box">
            <div>
              <h3>{t.products.emptyNoteTitle}</h3>
              <p>{t.products.emptyNoteBody}</p>
            </div>
            <div style={{ display: 'flex', gap: '0.75rem', flexWrap: 'wrap' }}>
              <a
                href={buildWhatsAppUrl(lang, t.products.eyebrow)}
                target="_blank"
                rel="noopener noreferrer"
                className="btn btn-whatsapp"
              >
                <IconWhatsApp size={18} />
                <span>{t.products.askListBtn}</span>
              </a>
              <a
                href="/contact"
                className="btn btn-secondary"
                onClick={(e) => {
                  e.preventDefault();
                  navigate('/contact');
                }}
              >
                <span>{t.products.goContactBtn}</span>
                <IconArrowRight size={16} className="flip-rtl" />
              </a>
            </div>
          </div>
        </div>
      </section>
    </main>
  );
}
