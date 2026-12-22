import { useState } from 'react';
import { LANGUAGES, useI18n } from '../lib/i18n.jsx';
import { buildWhatsAppUrl } from '../lib/whatsapp.js';
import { IconClose, IconMenu, IconWhatsApp } from './Icons.jsx';

const NAV_ITEMS = [
  { path: '/', key: 'home' },
  { path: '/about', key: 'about' },
  { path: '/services', key: 'services' },
  { path: '/products', key: 'products' },
  { path: '/contact', key: 'contact' },
];

export function Header({ currentPath, navigate }) {
  const { lang, setLang, t } = useI18n();
  const [menuOpen, setMenuOpen] = useState(false);

  const handleNav = (e, path) => {
    e.preventDefault();
    setMenuOpen(false);
    navigate(path);
  };

  return (
    <header className="site-header">
      <div className="container header-inner">
        <a href="/" className="brand-link" onClick={(e) => handleNav(e, '/')} id="header-brand-link">
          <div className="brand-logo-box">
            <img
              src="/brand/logo-original.png"
              alt="FATIMA AL FIHRIA STORE"
              width="42"
              height="42"
            />
          </div>
          <div className="brand-wordmark">
            <span className="brand-name">{t.brandShort}</span>
            <span className="brand-sub">{t.brandSub}</span>
          </div>
        </a>

        <nav className="desktop-nav" aria-label="Main navigation">
          {NAV_ITEMS.map((item) => {
            const isActive = currentPath === item.path;
            return (
              <a
                key={item.path}
                href={item.path}
                id={`nav-${item.key}`}
                className={`nav-link${isActive ? ' active' : ''}`}
                aria-current={isActive ? 'page' : undefined}
                onClick={(e) => handleNav(e, item.path)}
              >
                {t.nav[item.key]}
              </a>
            );
          })}
        </nav>

        <div className="header-actions">
          <div className="lang-switcher" role="group" aria-label="Language switcher">
            {LANGUAGES.map((opt) => (
              <button
                key={opt.code}
                type="button"
                id={`lang-btn-${opt.code}`}
                className={`lang-btn${lang === opt.code ? ' active' : ''}`}
                onClick={() => setLang(opt.code)}
                aria-pressed={lang === opt.code}
                title={opt.label}
              >
                {opt.short}
              </button>
            ))}
          </div>

          <a
            href={buildWhatsAppUrl(lang)}
            target="_blank"
            rel="noopener noreferrer"
            className="btn btn-whatsapp btn-sm header-wa-btn"
            id="header-whatsapp-cta"
          >
            <IconWhatsApp size={17} />
            <span>{t.nav.whatsappCta}</span>
          </a>

          <button
            type="button"
            className="mobile-menu-toggle"
            id="mobile-menu-toggle"
            aria-expanded={menuOpen}
            aria-label="Toggle navigation menu"
            onClick={() => setMenuOpen((prev) => !prev)}
          >
            {menuOpen ? <IconClose size={22} /> : <IconMenu size={22} />}
          </button>
        </div>
      </div>

      <div className={`mobile-drawer${menuOpen ? ' open' : ''}`} id="mobile-drawer">
        <div className="container">
          <nav className="mobile-nav-list" aria-label="Mobile navigation">
            {NAV_ITEMS.map((item) => {
              const isActive = currentPath === item.path;
              return (
                <a
                  key={item.path}
                  href={item.path}
                  className={`nav-link${isActive ? ' active' : ''}`}
                  onClick={(e) => handleNav(e, item.path)}
                >
                  {t.nav[item.key]}
                </a>
              );
            })}
          </nav>
          <div className="mobile-drawer-footer">
            <a
              href={buildWhatsAppUrl(lang)}
              target="_blank"
              rel="noopener noreferrer"
              className="btn btn-whatsapp"
            >
              <IconWhatsApp size={18} />
              <span>{t.home.ctaWhatsapp}</span>
            </a>
          </div>
        </div>
      </div>
    </header>
  );
}
