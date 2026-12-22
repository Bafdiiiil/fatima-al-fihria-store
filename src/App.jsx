import { useCallback, useEffect, useState } from 'react';
import { publicApi } from './lib/api.js';
import { useI18n } from './lib/i18n.jsx';
import { applySeoMeta } from './lib/seo.js';
import { BannerBar } from './components/BannerBar.jsx';
import { Header } from './components/Header.jsx';
import { Footer } from './components/Footer.jsx';
import { FloatingWhatsApp } from './components/FloatingWhatsApp.jsx';
import { HomePage } from './pages/HomePage.jsx';
import { AboutPage } from './pages/AboutPage.jsx';
import { ServicesPage } from './pages/ServicesPage.jsx';
import { ProductsPage } from './pages/ProductsPage.jsx';
import { ContactPage } from './pages/ContactPage.jsx';
import { AdminPage } from './pages/AdminPage.jsx';

function parseLocation() {
  return {
    pathname: window.location.pathname || '/',
    hash: window.location.hash || '',
  };
}

export function App() {
  const { lang, t } = useI18n();
  const [loc, setLoc] = useState(parseLocation);
  const [storeData, setStoreData] = useState(null);
  const [loadError, setLoadError] = useState('');

  const fetchStoreData = useCallback(async () => {
    try {
      const data = await publicApi.getBootstrap();
      setStoreData(data);
      setLoadError('');
    } catch {
      setLoadError(t.common.loadError);
    }
  }, [t.common.loadError]);

  useEffect(() => {
    fetchStoreData();
  }, [fetchStoreData]);

  useEffect(() => {
    const onPopState = () => setLoc(parseLocation());
    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, []);

  useEffect(() => {
    applySeoMeta(loc.pathname, lang);
  }, [loc.pathname, lang]);

  const navigate = useCallback((to) => {
    const [pathPart, hashPart] = to.split('#');
    const nextPath = pathPart || '/';
    const nextHash = hashPart ? `#${hashPart}` : '';
    const targetUrl = `${nextPath}${nextHash}`;
    if (window.location.pathname + window.location.hash !== targetUrl) {
      window.history.pushState({}, '', targetUrl);
    }
    setLoc({ pathname: nextPath, hash: nextHash });
    if (!nextHash) {
      // Instant jump on route change: smooth scrolling here would animate the
      // freshly rendered page from the previous page's scroll offset.
      window.scrollTo({ top: 0, left: 0, behavior: 'instant' });
    }
  }, []);

  if (loc.pathname.startsWith('/admin')) {
    return <AdminPage navigate={navigate} onDataChanged={fetchStoreData} />;
  }

  const content = storeData?.content || {};
  const serviceCategories = storeData?.serviceCategories || [];
  const services = storeData?.services || [];
  const productCategories = storeData?.productCategories || [];
  const products = storeData?.products || [];
  const banners = storeData?.banners || [];

  const renderPage = () => {
    if (!storeData && !loadError) {
      return (
        <div className="loader-wrap">
          <div className="spinner" />
          <span>{t.common.loading}</span>
        </div>
      );
    }
    if (loadError && !storeData) {
      return (
        <div className="container section">
          <div className="alert alert-error">{loadError}</div>
        </div>
      );
    }

    switch (loc.pathname) {
      case '/about':
        return <AboutPage content={content} navigate={navigate} />;
      case '/services':
        return (
          <ServicesPage
            serviceCategories={serviceCategories}
            services={services}
            hash={loc.hash}
          />
        );
      case '/products':
        return (
          <ProductsPage
            productCategories={productCategories}
            products={products}
            navigate={navigate}
          />
        );
      case '/contact':
        return <ContactPage content={content} serviceCategories={serviceCategories} />;
      case '/':
      default:
        return (
          <HomePage
            content={content}
            serviceCategories={serviceCategories}
            services={services}
            navigate={navigate}
          />
        );
    }
  };

  return (
    <div className="app-shell">
      <BannerBar banners={banners} />
      <Header currentPath={loc.pathname} navigate={navigate} />
      {renderPage()}
      <Footer content={content} serviceCategories={serviceCategories} navigate={navigate} />
      <FloatingWhatsApp />
    </div>
  );
}

export default App;
