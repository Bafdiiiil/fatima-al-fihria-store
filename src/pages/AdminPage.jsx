import { useCallback, useEffect, useState } from 'react';
import { adminApi, authApi } from '../lib/api.js';
import { useI18n } from '../lib/i18n.jsx';
import { buildCustomerWhatsAppReply } from '../lib/whatsapp.js';
import { IconWhatsApp } from '../components/Icons.jsx';

const TABS = [
  { id: 'overview', ar: 'نظرة عامة', fr: 'Vue d’ensemble', en: 'Overview' },
  { id: 'inquiries', ar: 'الطلبات والاستفسارات', fr: 'Demandes clients', en: 'Inquiries & Requests' },
  { id: 'services', ar: 'الخدمات والأقسام', fr: 'Services & pôles', en: 'Services & Categories' },
  { id: 'products', ar: 'المنتجات والفئات', fr: 'Produits & catégories', en: 'Products & Categories' },
  { id: 'content', ar: 'محتوى الموقع (AR/FR/EN)', fr: 'Contenu du site', en: 'Site Content' },
  { id: 'banners', ar: 'الأشرطة الترويجية', fr: 'Bannières', en: 'Banners' },
  { id: 'media', ar: 'الصور والوسائط', fr: 'Médiathèque', en: 'Media Library' },
  { id: 'security', ar: 'الأمان وكلمة المرور', fr: 'Sécurité', en: 'Security' },
];

const EMPTY_SVC_CAT = {
  slug: '', icon: 'printer',
  name_ar: '', name_fr: '', name_en: '',
  summary_ar: '', summary_fr: '', summary_en: '',
  sort_order: 0, is_active: 1,
};

const EMPTY_SVC = {
  category_id: '', title_ar: '', title_fr: '', title_en: '',
  desc_ar: '', desc_fr: '', desc_en: '',
  image_url: '', is_featured: 0, is_active: 1, sort_order: 0,
};

const EMPTY_PROD_CAT = {
  slug: '', icon: 'book', image_url: '',
  name_ar: '', name_fr: '', name_en: '',
  desc_ar: '', desc_fr: '', desc_en: '',
  sort_order: 0, is_active: 1,
};

const EMPTY_PRODUCT = {
  category_id: '', name_ar: '', name_fr: '', name_en: '',
  desc_ar: '', desc_fr: '', desc_en: '',
  image_url: '',
  availability_note_ar: '', availability_note_fr: '', availability_note_en: '',
  is_active: 1, sort_order: 0,
};

const EMPTY_BANNER = {
  style: 'warm',
  text_ar: '', text_fr: '', text_en: '',
  cta_ar: '', cta_fr: '', cta_en: '',
  cta_url: 'https://wa.me/212669120680',
  is_active: 1, sort_order: 0,
};

export function AdminPage({ navigate, onDataChanged }) {
  const { lang } = useI18n();
  const label = (ar, fr, en) => (lang === 'ar' ? ar : lang === 'fr' ? fr : en);

  const [checking, setChecking] = useState(true);
  const [user, setUser] = useState(null);
  const [loginEmail, setLoginEmail] = useState('');
  const [loginPassword, setLoginPassword] = useState('');
  const [loginErr, setLoginErr] = useState('');
  const [loginBusy, setLoginBusy] = useState(false);

  const [activeTab, setActiveTab] = useState('overview');
  const [toast, setToast] = useState(null);

  // CMS data
  const [overview, setOverview] = useState(null);
  const [inquiries, setInquiries] = useState([]);
  const [inqFilter, setInqFilter] = useState('');
  const [svcCats, setSvcCats] = useState([]);
  const [services, setServices] = useState([]);
  const [prodCats, setProdCats] = useState([]);
  const [products, setProducts] = useState([]);
  const [contentItems, setContentItems] = useState([]);
  const [banners, setBanners] = useState([]);
  const [media, setMedia] = useState([]);

  // Edit states
  const [svcCatForm, setSvcCatForm] = useState(EMPTY_SVC_CAT);
  const [editingSvcCatId, setEditingSvcCatId] = useState(null);

  const [svcForm, setSvcForm] = useState(EMPTY_SVC);
  const [editingSvcId, setEditingSvcId] = useState(null);

  const [prodCatForm, setProdCatForm] = useState(EMPTY_PROD_CAT);
  const [editingProdCatId, setEditingProdCatId] = useState(null);

  const [prodForm, setProdForm] = useState(EMPTY_PRODUCT);
  const [editingProdId, setEditingProdId] = useState(null);

  const [bannerForm, setBannerForm] = useState(EMPTY_BANNER);
  const [editingBannerId, setEditingBannerId] = useState(null);

  const [uploadFile, setUploadFile] = useState(null);
  const [uploadAlts, setUploadAlts] = useState({ alt_ar: '', alt_fr: '', alt_en: '' });

  const [pwForm, setPwForm] = useState({ current_password: '', new_password: '' });

  const notify = (type, message) => {
    setToast({ type, message });
    setTimeout(() => setToast(null), 4500);
  };

  const loadAll = useCallback(async () => {
    const [ov, inq, sc, sv, pc, pr, ct, bn, md] = await Promise.all([
      adminApi.overview(),
      adminApi.listInquiries(inqFilter ? { status: inqFilter } : {}),
      adminApi.listServiceCategories(),
      adminApi.listServices(),
      adminApi.listProductCategories(),
      adminApi.listProducts(),
      adminApi.getContent(),
      adminApi.listBanners(),
      adminApi.listMedia(),
    ]);
    setOverview(ov);
    setInquiries(inq.items);
    setSvcCats(sc.items);
    setServices(sv.items);
    setProdCats(pc.items);
    setProducts(pr.items);
    setContentItems(ct.items);
    setBanners(bn.items);
    setMedia(md.items);
    setSvcForm((prev) => ({ ...prev, category_id: prev.category_id || sc.items[0]?.id || '' }));
    setProdForm((prev) => ({ ...prev, category_id: prev.category_id || pc.items[0]?.id || '' }));
  }, [inqFilter]);

  useEffect(() => {
    let active = true;
    authApi
      .me()
      .then((res) => {
        if (!active) return;
        setUser(res.user);
      })
      .catch(() => {
        if (!active) return;
        setUser(null);
      })
      .finally(() => {
        if (active) setChecking(false);
      });
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    if (user) {
      loadAll().catch((err) => notify('error', err.message));
    }
  }, [user, loadAll]);

  const handleLogin = async (e) => {
    e.preventDefault();
    setLoginErr('');
    setLoginBusy(true);
    try {
      const res = await authApi.login(loginEmail, loginPassword);
      setUser(res.user);
      setLoginPassword('');
    } catch (err) {
      setLoginErr(err.message || label('فشل تسجيل الدخول', 'Connexion échouée', 'Sign-in failed'));
    } finally {
      setLoginBusy(false);
    }
  };

  const handleLogout = async () => {
    await authApi.logout();
    setUser(null);
    setOverview(null);
  };

  const refreshPublic = () => {
    if (onDataChanged) onDataChanged();
  };

  // --- CRUD Handlers ---
  const saveSvcCat = async (e) => {
    e.preventDefault();
    try {
      if (editingSvcCatId) {
        await adminApi.updateServiceCategory(editingSvcCatId, svcCatForm);
      } else {
        await adminApi.createServiceCategory(svcCatForm);
      }
      setSvcCatForm(EMPTY_SVC_CAT);
      setEditingSvcCatId(null);
      await loadAll();
      refreshPublic();
      notify('success', label('تم حفظ قسم الخدمة.', 'Catégorie enregistrée.', 'Service category saved.'));
    } catch (err) {
      notify('error', err.message);
    }
  };

  const saveService = async (e) => {
    e.preventDefault();
    try {
      const payload = { ...svcForm, category_id: Number(svcForm.category_id) };
      if (editingSvcId) {
        await adminApi.updateService(editingSvcId, payload);
      } else {
        await adminApi.createService(payload);
      }
      setSvcForm({ ...EMPTY_SVC, category_id: svcCats[0]?.id || '' });
      setEditingSvcId(null);
      await loadAll();
      refreshPublic();
      notify('success', label('تم حفظ الخدمة بنجاح.', 'Service enregistré.', 'Service saved.'));
    } catch (err) {
      notify('error', err.message);
    }
  };

  const saveProdCat = async (e) => {
    e.preventDefault();
    try {
      if (editingProdCatId) {
        await adminApi.updateProductCategory(editingProdCatId, prodCatForm);
      } else {
        await adminApi.createProductCategory(prodCatForm);
      }
      setProdCatForm(EMPTY_PROD_CAT);
      setEditingProdCatId(null);
      await loadAll();
      refreshPublic();
      notify('success', label('تم حفظ فئة المنتجات.', 'Catégorie produit enregistrée.', 'Product category saved.'));
    } catch (err) {
      notify('error', err.message);
    }
  };

  const saveProduct = async (e) => {
    e.preventDefault();
    try {
      const payload = { ...prodForm, category_id: Number(prodForm.category_id) };
      if (editingProdId) {
        await adminApi.updateProduct(editingProdId, payload);
      } else {
        await adminApi.createProduct(payload);
      }
      setProdForm({ ...EMPTY_PRODUCT, category_id: prodCats[0]?.id || '' });
      setEditingProdId(null);
      await loadAll();
      refreshPublic();
      notify('success', label('تم حفظ المنتج بنجاح (بدون سعر عام).', 'Produit enregistré (sans prix public).', 'Product saved (no public price).'));
    } catch (err) {
      notify('error', err.message);
    }
  };

  const saveContent = async (e) => {
    e.preventDefault();
    try {
      await adminApi.saveContent(
        contentItems.map(({ key, ar, fr, en }) => ({ key, ar, fr, en }))
      );
      await loadAll();
      refreshPublic();
      notify('success', label('تم تحديث نصوص الموقع باللغات الثلاث.', 'Contenu multilingue mis à jour.', 'Trilingual site content updated.'));
    } catch (err) {
      notify('error', err.message);
    }
  };

  const saveBanner = async (e) => {
    e.preventDefault();
    try {
      if (editingBannerId) {
        await adminApi.updateBanner(editingBannerId, bannerForm);
      } else {
        await adminApi.createBanner(bannerForm);
      }
      setBannerForm(EMPTY_BANNER);
      setEditingBannerId(null);
      await loadAll();
      refreshPublic();
      notify('success', label('تم حفظ الشريط الترويجي.', 'Bannière enregistrée.', 'Banner saved.'));
    } catch (err) {
      notify('error', err.message);
    }
  };

  const handleUpload = async (e) => {
    e.preventDefault();
    if (!uploadFile) return;
    try {
      const fd = new FormData();
      fd.append('file', uploadFile);
      fd.append('alt_ar', uploadAlts.alt_ar);
      fd.append('alt_fr', uploadAlts.alt_fr);
      fd.append('alt_en', uploadAlts.alt_en);
      await adminApi.uploadMedia(fd);
      setUploadFile(null);
      setUploadAlts({ alt_ar: '', alt_fr: '', alt_en: '' });
      e.target.reset();
      await loadAll();
      notify('success', label('تم رفع الصورة بنجاح.', 'Image téléversée avec succès.', 'Image uploaded successfully.'));
    } catch (err) {
      notify('error', err.message);
    }
  };

  const handlePasswordChange = async (e) => {
    e.preventDefault();
    try {
      await authApi.changePassword(pwForm.current_password, pwForm.new_password);
      setPwForm({ current_password: '', new_password: '' });
      notify('success', label('تم تغيير كلمة المرور بنجاح.', 'Mot de passe mis à jour.', 'Password changed successfully.'));
    } catch (err) {
      notify('error', err.message);
    }
  };

  const updateInquiryStatus = async (item, status, admin_notes) => {
    try {
      await adminApi.updateInquiry(item.id, { status, admin_notes });
      await loadAll();
      notify('success', label('تم تحديث حالة الطلب.', 'Statut mis à jour.', 'Inquiry updated.'));
    } catch (err) {
      notify('error', err.message);
    }
  };

  if (checking) {
    return (
      <div className="loader-wrap">
        <div className="spinner" />
        <span>{label('جاري التحقق من الجلسة...', 'Vérification de session...', 'Checking session...')}</span>
      </div>
    );
  }

  if (!user) {
    return (
      <div className="admin-login-shell">
        <div className="admin-login-card">
          <div className="admin-login-head">
            <div className="admin-login-logo">
              <img src="/brand/logo-original.png" alt="FATIMA AL FIHRIA STORE" />
            </div>
            <h1 style={{ fontSize: '1.5rem' }}>
              {label('لوحة إدارة المتجر', 'Espace Administration', 'Admin Dashboard')}
            </h1>
            <p style={{ fontSize: '0.9rem', color: 'var(--ink-secondary)' }}>
              {label(
                'سجل الدخول لإدارة الخدمات، الفئات، المنتجات، المحتوى وطلبات الزبائن.',
                'Connectez-vous pour gérer les services, catégories, produits, contenus et demandes.',
                'Sign in to manage services, categories, products, site content, and customer inquiries.'
              )}
            </p>
          </div>
          <form onSubmit={handleLogin} className="inquiry-form" id="admin-login-form">
            <div className="field">
              <label htmlFor="admin-email">{label('البريد الإلكتروني', 'E-mail', 'Email')}</label>
              <input
                id="admin-email"
                type="email"
                dir="ltr"
                required
                autoComplete="username"
                value={loginEmail}
                onChange={(e) => setLoginEmail(e.target.value)}
              />
            </div>
            <div className="field">
              <label htmlFor="admin-password">{label('كلمة المرور', 'Mot de passe', 'Password')}</label>
              <input
                id="admin-password"
                type="password"
                dir="ltr"
                required
                autoComplete="current-password"
                value={loginPassword}
                onChange={(e) => setLoginPassword(e.target.value)}
              />
            </div>
            {loginErr && (
              <div className="alert alert-error" role="alert">
                <span>{loginErr}</span>
              </div>
            )}
            <button type="submit" className="btn btn-primary btn-lg" id="admin-login-submit" disabled={loginBusy}>
              {loginBusy
                ? label('جاري الدخول...', 'Connexion...', 'Signing in...')
                : label('تسجيل الدخول', 'Se connecter', 'Sign in')}
            </button>
            <button
              type="button"
              className="btn btn-ghost btn-sm"
              onClick={() => navigate('/')}
            >
              {label('العودة للموقع العام', 'Retour au site public', 'Back to public website')}
            </button>
          </form>
        </div>
      </div>
    );
  }

  return (
    <div className="admin-shell">
      <aside className="admin-sidebar">
        <div className="admin-sidebar-brand">
          <div className="admin-sidebar-logo">
            <img src="/brand/logo-original.png" alt="Logo" />
          </div>
          <div>
            <div className="admin-sidebar-title">FATIMA AL FIHRIA</div>
            <div className="admin-sidebar-sub">{label('لوحة الإدارة', 'CMS Admin', 'CMS Admin')}</div>
          </div>
        </div>

        <nav className="admin-nav" aria-label="Admin sections">
          {TABS.map((tab) => (
            <button
              key={tab.id}
              type="button"
              id={`admin-tab-${tab.id}`}
              className={`admin-nav-btn${activeTab === tab.id ? ' active' : ''}`}
              onClick={() => setActiveTab(tab.id)}
            >
              <span className="admin-nav-btn-left">{label(tab.ar, tab.fr, tab.en)}</span>
              {tab.id === 'inquiries' && overview?.inquiriesNew > 0 && (
                <span className="admin-nav-badge">{overview.inquiriesNew}</span>
              )}
            </button>
          ))}
        </nav>

        <div className="admin-sidebar-footer">
          <button
            type="button"
            className="admin-nav-btn"
            onClick={() => navigate('/')}
          >
            {label('معاينة الموقع العام', 'Voir le site', 'View live site')}
          </button>
          <button
            type="button"
            id="admin-logout-btn"
            className="admin-nav-btn"
            onClick={handleLogout}
          >
            {label('تسجيل الخروج', 'Déconnexion', 'Sign out')}
          </button>
        </div>
      </aside>

      <main className="admin-main">
        <div className="admin-topbar">
          <div>
            <h1>
              {(() => {
                const cur = TABS.find((t) => t.id === activeTab);
                return cur ? label(cur.ar, cur.fr, cur.en) : '';
              })()}
            </h1>
            <span style={{ fontSize: '0.86rem', color: 'var(--ink-muted)' }}>{user.email}</span>
          </div>
          <span className="tag tag-warm">
            {label('سياسة عدم عرض الأسعار مفعّلة', 'Politique sans prix public active', 'No-public-price policy active')}
          </span>
        </div>

        {toast && (
          <div className={`alert alert-${toast.type === 'error' ? 'error' : 'success'} admin-toast`} role="status">
            <span>{toast.message}</span>
          </div>
        )}

        {/* OVERVIEW */}
        {activeTab === 'overview' && overview && (
          <>
            <div className="admin-stats-grid">
              <div className="admin-stat-card">
                <div className="admin-stat-label">{label('طلبات جديدة', 'Nouvelles demandes', 'New inquiries')}</div>
                <div className="admin-stat-value">{overview.inquiriesNew}</div>
              </div>
              <div className="admin-stat-card">
                <div className="admin-stat-label">{label('الخدمات النشطة', 'Services', 'Services')}</div>
                <div className="admin-stat-value">{overview.services}</div>
              </div>
              <div className="admin-stat-card">
                <div className="admin-stat-label">{label('فئات المنتجات', 'Catégories produits', 'Product categories')}</div>
                <div className="admin-stat-value">{overview.productCategories}</div>
              </div>
              <div className="admin-stat-card">
                <div className="admin-stat-label">{label('منتجات حقيقية مضافة', 'Produits ajoutés', 'Real products')}</div>
                <div className="admin-stat-value">{overview.products}</div>
              </div>
            </div>

            <div className="admin-panel">
              <div className="admin-panel-head">
                <h2>{label('إرشادات سريعة للإدارة', 'Guide rapide', 'Quick management guide')}</h2>
              </div>
              <ul style={{ paddingInlineStart: '1.25rem', color: 'var(--ink-secondary)', display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                <li>{label('يمكنك تعديل كل الخدمات والفئات والنصوص بالعربية والفرنسية والإنجليزية مباشرة بدون تعديل الكود.', 'Modifiez tous les services, catégories et textes en AR, FR et EN sans toucher au code.', 'Edit all services, categories, and trilingual copy without changing source code.')}</li>
                <li>{label('لإضافة صور حقيقية للمنتجات: ارفع الصورة من تبويب «الصور والوسائط»، انسخ الرابط، والصقه في استمارة المنتج أو الفئة.', 'Pour ajouter des photos réelles : téléversez-les dans Médiathèque, copiez l’URL puis collez-la dans un produit ou une catégorie.', 'To add real product photos: upload in Media Library, copy the URL, and paste it into a product or category.')}</li>
                <li>{label('تم تعطيل حقول الأسعار العامة التزاماً بسياسة المتجر.', 'Les champs de prix public sont volontairement absents.', 'Public price fields are intentionally disabled per store policy.')}</li>
              </ul>
            </div>
          </>
        )}

        {/* INQUIRIES */}
        {activeTab === 'inquiries' && (
          <div className="admin-panel">
            <div className="admin-panel-head">
              <h2>{label('صندوق الطلبات والاستفسارات', 'Boîte de réception', 'Customer inbox')}</h2>
              <select
                value={inqFilter}
                onChange={(e) => setInqFilter(e.target.value)}
                style={{ padding: '0.45rem 0.75rem', borderRadius: 8, border: '1px solid var(--line-medium)' }}
              >
                <option value="">{label('كل الحالات', 'Tous les statuts', 'All statuses')}</option>
                <option value="new">{label('جديد', 'Nouveau', 'New')}</option>
                <option value="in_progress">{label('قيد المعالجة', 'En cours', 'In progress')}</option>
                <option value="completed">{label('مكتمل', 'Terminé', 'Completed')}</option>
                <option value="archived">{label('مؤرشف', 'Archivé', 'Archived')}</option>
              </select>
            </div>
            {inquiries.length === 0 ? (
              <p style={{ color: 'var(--ink-muted)' }}>{label('لا توجد طلبات حالياً.', 'Aucune demande pour le moment.', 'No inquiries found.')}</p>
            ) : (
              <div className="admin-table-wrap">
                <table className="admin-table">
                  <thead>
                    <tr>
                      <th>#</th>
                      <th>{label('الزبون', 'Client', 'Customer')}</th>
                      <th>{label('النوع / الخدمة', 'Type / Service', 'Type / Service')}</th>
                      <th>{label('الرسالة', 'Message', 'Message')}</th>
                      <th>{label('الحالة', 'Statut', 'Status')}</th>
                      <th>{label('إجراءات', 'Actions', 'Actions')}</th>
                    </tr>
                  </thead>
                  <tbody>
                    {inquiries.map((inq) => (
                      <tr key={inq.id}>
                        <td dir="ltr">FAF-{String(inq.id).padStart(4, '0')}</td>
                        <td>
                          <strong>{inq.full_name}</strong>
                          <div dir="ltr" style={{ fontSize: '0.82rem', color: 'var(--ink-secondary)' }}>{inq.phone}</div>
                          {inq.email && <div dir="ltr" style={{ fontSize: '0.8rem', color: 'var(--ink-muted)' }}>{inq.email}</div>}
                        </td>
                        <td>
                          <span className="tag tag-neutral">{inq.type === 'service_request' ? label('طلب خدمة', 'Demande', 'Request') : label('استفسار', 'Info', 'Inquiry')}</span>
                          {inq.service_name && <div style={{ marginTop: 4, fontSize: '0.84rem' }}>{inq.service_name}</div>}
                        </td>
                        <td style={{ maxWidth: 280, whiteSpace: 'pre-wrap' }}>{inq.message}</td>
                        <td>
                          <span className={`status-pill status-${inq.status}`}>{inq.status}</span>
                        </td>
                        <td>
                          <div className="admin-actions-cell">
                            <a
                              href={buildCustomerWhatsAppReply(inq.phone, inq.preferred_lang, inq.full_name)}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="btn btn-whatsapp btn-sm"
                              title="Reply on WhatsApp"
                            >
                              <IconWhatsApp size={14} />
                            </a>
                            <select
                              value={inq.status}
                              onChange={(e) => updateInquiryStatus(inq, e.target.value, inq.admin_notes)}
                              style={{ padding: '0.35rem 0.5rem', borderRadius: 6, border: '1px solid var(--line-medium)', fontSize: '0.8rem' }}
                            >
                              <option value="new">new</option>
                              <option value="in_progress">in_progress</option>
                              <option value="completed">completed</option>
                              <option value="archived">archived</option>
                            </select>
                            <button
                              type="button"
                              className="btn btn-secondary btn-sm"
                              onClick={async () => {
                                await adminApi.deleteInquiry(inq.id);
                                await loadAll();
                              }}
                            >
                              {label('حذف', 'Suppr.', 'Delete')}
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        )}

        {/* SERVICES & CATEGORIES */}
        {activeTab === 'services' && (
          <>
            <div className="admin-panel">
              <div className="admin-panel-head">
                <h2>{editingSvcCatId ? label('تعديل قسم خدمة', 'Modifier catégorie', 'Edit service category') : label('إضافة قسم خدمة', 'Ajouter une catégorie', 'Add service category')}</h2>
                {editingSvcCatId && <button type="button" className="btn btn-ghost btn-sm" onClick={() => { setEditingSvcCatId(null); setSvcCatForm(EMPTY_SVC_CAT); }}>{label('إلغاء', 'Annuler', 'Cancel')}</button>}
              </div>
              <form onSubmit={saveSvcCat} className="inquiry-form">
                <div className="admin-form-grid">
                  <div className="field"><label>Slug</label><input dir="ltr" required value={svcCatForm.slug} onChange={(e) => setSvcCatForm({ ...svcCatForm, slug: e.target.value })} placeholder="printing" /></div>
                  <div className="field">
                    <label>Icon</label>
                    <select value={svcCatForm.icon} onChange={(e) => setSvcCatForm({ ...svcCatForm, icon: e.target.value })}>
                      <option value="printer">printer</option>
                      <option value="palette">palette</option>
                      <option value="laptop">laptop</option>
                      <option value="books">books</option>
                    </select>
                  </div>
                  <div className="field"><label>{label('الترتيب', 'Ordre', 'Order')}</label><input type="number" value={svcCatForm.sort_order} onChange={(e) => setSvcCatForm({ ...svcCatForm, sort_order: Number(e.target.value) })} /></div>
                </div>
                <div className="admin-form-grid">
                  <div className="field"><label>Name (AR)</label><input required value={svcCatForm.name_ar} onChange={(e) => setSvcCatForm({ ...svcCatForm, name_ar: e.target.value })} /></div>
                  <div className="field"><label>Name (FR)</label><input dir="ltr" required value={svcCatForm.name_fr} onChange={(e) => setSvcCatForm({ ...svcCatForm, name_fr: e.target.value })} /></div>
                  <div className="field"><label>Name (EN)</label><input dir="ltr" required value={svcCatForm.name_en} onChange={(e) => setSvcCatForm({ ...svcCatForm, name_en: e.target.value })} /></div>
                </div>
                <div className="admin-form-grid">
                  <div className="field"><label>Summary (AR)</label><textarea rows={2} value={svcCatForm.summary_ar} onChange={(e) => setSvcCatForm({ ...svcCatForm, summary_ar: e.target.value })} /></div>
                  <div className="field"><label>Summary (FR)</label><textarea dir="ltr" rows={2} value={svcCatForm.summary_fr} onChange={(e) => setSvcCatForm({ ...svcCatForm, summary_fr: e.target.value })} /></div>
                  <div className="field"><label>Summary (EN)</label><textarea dir="ltr" rows={2} value={svcCatForm.summary_en} onChange={(e) => setSvcCatForm({ ...svcCatForm, summary_en: e.target.value })} /></div>
                </div>
                <div><button type="submit" className="btn btn-primary btn-sm">{editingSvcCatId ? label('تحديث القسم', 'Mettre à jour', 'Update category') : label('إضافة القسم', 'Ajouter', 'Add category')}</button></div>
              </form>
              <div className="admin-table-wrap" style={{ marginTop: '1.25rem' }}>
                <table className="admin-table">
                  <thead><tr><th>Slug</th><th>AR</th><th>FR</th><th>EN</th><th>{label('إجراءات', 'Actions', 'Actions')}</th></tr></thead>
                  <tbody>
                    {svcCats.map((c) => (
                      <tr key={c.id}>
                        <td dir="ltr">{c.slug}</td><td>{c.name_ar}</td><td dir="ltr">{c.name_fr}</td><td dir="ltr">{c.name_en}</td>
                        <td className="admin-actions-cell">
                          <button type="button" className="btn btn-secondary btn-sm" onClick={() => { setEditingSvcCatId(c.id); setSvcCatForm(c); }}>{label('تعديل', 'Modifier', 'Edit')}</button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

            <div className="admin-panel">
              <div className="admin-panel-head">
                <h2>{editingSvcId ? label('تعديل خدمة', 'Modifier un service', 'Edit service') : label('إضافة خدمة جديدة', 'Ajouter un service', 'Add service')}</h2>
                {editingSvcId && <button type="button" className="btn btn-ghost btn-sm" onClick={() => { setEditingSvcId(null); setSvcForm({ ...EMPTY_SVC, category_id: svcCats[0]?.id || '' }); }}>{label('إلغاء', 'Annuler', 'Cancel')}</button>}
              </div>
              <form onSubmit={saveService} className="inquiry-form">
                <div className="admin-form-grid">
                  <div className="field">
                    <label>{label('القسم', 'Catégorie', 'Category')}</label>
                    <select required value={svcForm.category_id} onChange={(e) => setSvcForm({ ...svcForm, category_id: e.target.value })}>
                      {svcCats.map((c) => <option key={c.id} value={c.id}>{label(c.name_ar, c.name_fr, c.name_en)}</option>)}
                    </select>
                  </div>
                  <div className="field"><label>{label('رابط صورة (اختياري)', 'URL image (optionnel)', 'Image URL (optional)')}</label><input dir="ltr" value={svcForm.image_url || ''} onChange={(e) => setSvcForm({ ...svcForm, image_url: e.target.value })} placeholder="/uploads/..." /></div>
                  <div className="field"><label>{label('الترتيب', 'Ordre', 'Order')}</label><input type="number" value={svcForm.sort_order} onChange={(e) => setSvcForm({ ...svcForm, sort_order: Number(e.target.value) })} /></div>
                </div>
                <div className="admin-form-grid">
                  <div className="field"><label>Title (AR)</label><input required value={svcForm.title_ar} onChange={(e) => setSvcForm({ ...svcForm, title_ar: e.target.value })} /></div>
                  <div className="field"><label>Title (FR)</label><input dir="ltr" required value={svcForm.title_fr} onChange={(e) => setSvcForm({ ...svcForm, title_fr: e.target.value })} /></div>
                  <div className="field"><label>Title (EN)</label><input dir="ltr" required value={svcForm.title_en} onChange={(e) => setSvcForm({ ...svcForm, title_en: e.target.value })} /></div>
                </div>
                <div className="admin-form-grid">
                  <div className="field"><label>Description (AR)</label><textarea rows={2} value={svcForm.desc_ar} onChange={(e) => setSvcForm({ ...svcForm, desc_ar: e.target.value })} /></div>
                  <div className="field"><label>Description (FR)</label><textarea dir="ltr" rows={2} value={svcForm.desc_fr} onChange={(e) => setSvcForm({ ...svcForm, desc_fr: e.target.value })} /></div>
                  <div className="field"><label>Description (EN)</label><textarea dir="ltr" rows={2} value={svcForm.desc_en} onChange={(e) => setSvcForm({ ...svcForm, desc_en: e.target.value })} /></div>
                </div>
                <div style={{ display: 'flex', gap: '1.5rem', flexWrap: 'wrap' }}>
                  <label className="checkbox-row"><input type="checkbox" checked={svcForm.is_featured === 1} onChange={(e) => setSvcForm({ ...svcForm, is_featured: e.target.checked ? 1 : 0 })} />{label('مميزة في الرئيسية', 'Mise en avant', 'Featured on Home')}</label>
                  <label className="checkbox-row"><input type="checkbox" checked={svcForm.is_active === 1} onChange={(e) => setSvcForm({ ...svcForm, is_active: e.target.checked ? 1 : 0 })} />{label('مفعّلة', 'Active', 'Active')}</label>
                </div>
                <div><button type="submit" className="btn btn-primary btn-sm">{editingSvcId ? label('تحديث الخدمة', 'Mettre à jour', 'Update service') : label('إضافة الخدمة', 'Ajouter le service', 'Add service')}</button></div>
              </form>

              <div className="admin-table-wrap" style={{ marginTop: '1.25rem' }}>
                <table className="admin-table">
                  <thead><tr><th>{label('القسم', 'Catégorie', 'Category')}</th><th>AR</th><th>FR</th><th>{label('الحالة', 'Statut', 'Status')}</th><th>{label('إجراءات', 'Actions', 'Actions')}</th></tr></thead>
                  <tbody>
                    {services.map((s) => (
                      <tr key={s.id}>
                        <td>{label(s.category_name_ar, s.category_name_fr, s.category_name_en)}</td>
                        <td>{s.title_ar}</td>
                        <td dir="ltr">{s.title_fr}</td>
                        <td>{s.is_featured === 1 && <span className="tag tag-warm">★</span>} {s.is_active === 1 ? 'ON' : 'OFF'}</td>
                        <td className="admin-actions-cell">
                          <button type="button" className="btn btn-secondary btn-sm" onClick={() => { setEditingSvcId(s.id); setSvcForm({ ...s, image_url: s.image_url || '' }); }}>{label('تعديل', 'Modifier', 'Edit')}</button>
                          <button type="button" className="btn btn-ghost btn-sm" onClick={async () => { await adminApi.deleteService(s.id); await loadAll(); refreshPublic(); }}>{label('حذف', 'Suppr.', 'Delete')}</button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </>
        )}

        {/* PRODUCTS & CATEGORIES (NO PUBLIC PRICE FIELDS) */}
        {activeTab === 'products' && (
          <>
            <div className="admin-panel">
              <div className="admin-panel-head">
                <h2>{editingProdCatId ? label('تعديل فئة منتجات', 'Modifier catégorie', 'Edit product category') : label('إدارة فئات المنتجات', 'Catégories de produits', 'Product categories')}</h2>
                {editingProdCatId && <button type="button" className="btn btn-ghost btn-sm" onClick={() => { setEditingProdCatId(null); setProdCatForm(EMPTY_PROD_CAT); }}>{label('إلغاء', 'Annuler', 'Cancel')}</button>}
              </div>
              <form onSubmit={saveProdCat} className="inquiry-form">
                <div className="admin-form-grid">
                  <div className="field"><label>Slug</label><input dir="ltr" required value={prodCatForm.slug} onChange={(e) => setProdCatForm({ ...prodCatForm, slug: e.target.value })} placeholder="books" /></div>
                  <div className="field"><label>{label('رابط صورة (اختياري)', 'URL image (optionnel)', 'Image URL (optional)')}</label><input dir="ltr" value={prodCatForm.image_url || ''} onChange={(e) => setProdCatForm({ ...prodCatForm, image_url: e.target.value })} placeholder="/uploads/..." /></div>
                  <div className="field"><label>{label('الترتيب', 'Ordre', 'Order')}</label><input type="number" value={prodCatForm.sort_order} onChange={(e) => setProdCatForm({ ...prodCatForm, sort_order: Number(e.target.value) })} /></div>
                </div>
                <div className="admin-form-grid">
                  <div className="field"><label>Name (AR)</label><input required value={prodCatForm.name_ar} onChange={(e) => setProdCatForm({ ...prodCatForm, name_ar: e.target.value })} /></div>
                  <div className="field"><label>Name (FR)</label><input dir="ltr" required value={prodCatForm.name_fr} onChange={(e) => setProdCatForm({ ...prodCatForm, name_fr: e.target.value })} /></div>
                  <div className="field"><label>Name (EN)</label><input dir="ltr" required value={prodCatForm.name_en} onChange={(e) => setProdCatForm({ ...prodCatForm, name_en: e.target.value })} /></div>
                </div>
                <div className="admin-form-grid">
                  <div className="field"><label>Description (AR)</label><textarea rows={2} value={prodCatForm.desc_ar} onChange={(e) => setProdCatForm({ ...prodCatForm, desc_ar: e.target.value })} /></div>
                  <div className="field"><label>Description (FR)</label><textarea dir="ltr" rows={2} value={prodCatForm.desc_fr} onChange={(e) => setProdCatForm({ ...prodCatForm, desc_fr: e.target.value })} /></div>
                  <div className="field"><label>Description (EN)</label><textarea dir="ltr" rows={2} value={prodCatForm.desc_en} onChange={(e) => setProdCatForm({ ...prodCatForm, desc_en: e.target.value })} /></div>
                </div>
                <div><button type="submit" className="btn btn-primary btn-sm">{editingProdCatId ? label('تحديث الفئة', 'Mettre à jour', 'Update category') : label('إضافة الفئة', 'Ajouter', 'Add category')}</button></div>
              </form>
              <div className="admin-table-wrap" style={{ marginTop: '1.25rem' }}>
                <table className="admin-table">
                  <thead><tr><th>Slug</th><th>AR</th><th>FR</th><th>{label('إجراءات', 'Actions', 'Actions')}</th></tr></thead>
                  <tbody>
                    {prodCats.map((pc) => (
                      <tr key={pc.id}>
                        <td dir="ltr">{pc.slug}</td><td>{pc.name_ar}</td><td dir="ltr">{pc.name_fr}</td>
                        <td className="admin-actions-cell">
                          <button type="button" className="btn btn-secondary btn-sm" onClick={() => { setEditingProdCatId(pc.id); setProdCatForm({ ...pc, image_url: pc.image_url || '' }); }}>{label('تعديل', 'Modifier', 'Edit')}</button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

            <div className="admin-panel">
              <div className="admin-panel-head">
                <h2>{editingProdId ? label('تعديل منتج', 'Modifier un produit', 'Edit product') : label('إضافة منتج حقيقي (بدون سعر عام)', 'Ajouter un produit réel (sans prix public)', 'Add real product (no public price)')}</h2>
                {editingProdId && <button type="button" className="btn btn-ghost btn-sm" onClick={() => { setEditingProdId(null); setProdForm({ ...EMPTY_PRODUCT, category_id: prodCats[0]?.id || '' }); }}>{label('إلغاء', 'Annuler', 'Cancel')}</button>}
              </div>
              <form onSubmit={saveProduct} className="inquiry-form">
                <div className="admin-form-grid">
                  <div className="field">
                    <label>{label('الفئة', 'Catégorie', 'Category')}</label>
                    <select required value={prodForm.category_id} onChange={(e) => setProdForm({ ...prodForm, category_id: e.target.value })}>
                      {prodCats.map((c) => <option key={c.id} value={c.id}>{label(c.name_ar, c.name_fr, c.name_en)}</option>)}
                    </select>
                  </div>
                  <div className="field"><label>{label('رابط صورة حقيقية', 'URL photo réelle', 'Real photo URL')}</label><input dir="ltr" value={prodForm.image_url || ''} onChange={(e) => setProdForm({ ...prodForm, image_url: e.target.value })} placeholder="/uploads/..." /></div>
                  <div className="field"><label>{label('الترتيب', 'Ordre', 'Order')}</label><input type="number" value={prodForm.sort_order} onChange={(e) => setProdForm({ ...prodForm, sort_order: Number(e.target.value) })} /></div>
                </div>
                <div className="admin-form-grid">
                  <div className="field"><label>Name (AR)</label><input required value={prodForm.name_ar} onChange={(e) => setProdForm({ ...prodForm, name_ar: e.target.value })} /></div>
                  <div className="field"><label>Name (FR)</label><input dir="ltr" required value={prodForm.name_fr} onChange={(e) => setProdForm({ ...prodForm, name_fr: e.target.value })} /></div>
                  <div className="field"><label>Name (EN)</label><input dir="ltr" required value={prodForm.name_en} onChange={(e) => setProdForm({ ...prodForm, name_en: e.target.value })} /></div>
                </div>
                <div className="admin-form-grid">
                  <div className="field"><label>Description (AR)</label><textarea rows={2} value={prodForm.desc_ar} onChange={(e) => setProdForm({ ...prodForm, desc_ar: e.target.value })} /></div>
                  <div className="field"><label>Description (FR)</label><textarea dir="ltr" rows={2} value={prodForm.desc_fr} onChange={(e) => setProdForm({ ...prodForm, desc_fr: e.target.value })} /></div>
                  <div className="field"><label>Description (EN)</label><textarea dir="ltr" rows={2} value={prodForm.desc_en} onChange={(e) => setProdForm({ ...prodForm, desc_en: e.target.value })} /></div>
                </div>
                <div><button type="submit" className="btn btn-primary btn-sm">{editingProdId ? label('تحديث المنتج', 'Mettre à jour', 'Update product') : label('إضافة المنتج', 'Ajouter', 'Add product')}</button></div>
              </form>

              <div className="admin-table-wrap" style={{ marginTop: '1.25rem' }}>
                {products.length === 0 ? (
                  <p style={{ color: 'var(--ink-muted)' }}>{label('لم تتم إضافة منتجات حقيقية بعد — الموقع يعرض الفئات فقط حالياً.', 'Aucun produit réel ajouté pour l’instant — seules les catégories sont affichées.', 'No real products added yet — only editable categories are currently shown publicly.')}</p>
                ) : (
                  <table className="admin-table">
                    <thead><tr><th>{label('الفئة', 'Catégorie', 'Category')}</th><th>AR</th><th>FR</th><th>{label('إجراءات', 'Actions', 'Actions')}</th></tr></thead>
                    <tbody>
                      {products.map((p) => (
                        <tr key={p.id}>
                          <td>{label(p.category_name_ar, p.category_name_fr, p.category_name_en)}</td>
                          <td>{p.name_ar}</td>
                          <td dir="ltr">{p.name_fr}</td>
                          <td className="admin-actions-cell">
                            <button type="button" className="btn btn-secondary btn-sm" onClick={() => { setEditingProdId(p.id); setProdForm({ ...p, image_url: p.image_url || '' }); }}>{label('تعديل', 'Modifier', 'Edit')}</button>
                            <button type="button" className="btn btn-ghost btn-sm" onClick={async () => { await adminApi.deleteProduct(p.id); await loadAll(); refreshPublic(); }}>{label('حذف', 'Suppr.', 'Delete')}</button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                )}
              </div>
            </div>
          </>
        )}

        {/* MULTILINGUAL SITE CONTENT */}
        {activeTab === 'content' && (
          <form onSubmit={saveContent} className="admin-panel">
            <div className="admin-panel-head">
              <h2>{label('تعديل نصوص الموقع باللغات الثلاث', 'Textes du site (AR / FR / EN)', 'Editable trilingual site copy')}</h2>
              <button type="submit" className="btn btn-primary btn-sm">{label('حفظ كل التغييرات', 'Enregistrer tout', 'Save all changes')}</button>
            </div>
            {contentItems.map((item, idx) => (
              <div key={item.key} className="content-editor-row">
                <span className="content-key-label">{item.key}</span>
                <div className="admin-form-grid">
                  <div className="field">
                    <label>AR</label>
                    <textarea
                      rows={2}
                      value={item.ar}
                      onChange={(e) => {
                        const copy = [...contentItems];
                        copy[idx] = { ...item, ar: e.target.value };
                        setContentItems(copy);
                      }}
                    />
                  </div>
                  <div className="field">
                    <label>FR</label>
                    <textarea
                      dir="ltr"
                      rows={2}
                      value={item.fr}
                      onChange={(e) => {
                        const copy = [...contentItems];
                        copy[idx] = { ...item, fr: e.target.value };
                        setContentItems(copy);
                      }}
                    />
                  </div>
                  <div className="field">
                    <label>EN</label>
                    <textarea
                      dir="ltr"
                      rows={2}
                      value={item.en}
                      onChange={(e) => {
                        const copy = [...contentItems];
                        copy[idx] = { ...item, en: e.target.value };
                        setContentItems(copy);
                      }}
                    />
                  </div>
                </div>
              </div>
            ))}
            <div style={{ marginTop: '1rem' }}>
              <button type="submit" className="btn btn-primary">{label('حفظ كل التغييرات', 'Enregistrer tout', 'Save all changes')}</button>
            </div>
          </form>
        )}

        {/* BANNERS */}
        {activeTab === 'banners' && (
          <div className="admin-panel">
            <div className="admin-panel-head">
              <h2>{editingBannerId ? label('تعديل شريط ترويجي', 'Modifier bannière', 'Edit banner') : label('إضافة شريط ترويجي', 'Ajouter une bannière', 'Add banner')}</h2>
            </div>
            <form onSubmit={saveBanner} className="inquiry-form">
              <div className="admin-form-grid">
                <div className="field">
                  <label>{label('التصميم', 'Style', 'Style')}</label>
                  <select value={bannerForm.style} onChange={(e) => setBannerForm({ ...bannerForm, style: e.target.value })}>
                    <option value="warm">Warm Sienna</option>
                    <option value="espresso">Deep Espresso</option>
                    <option value="soft">Soft Cream</option>
                  </select>
                </div>
                <div className="field"><label>CTA URL</label><input dir="ltr" value={bannerForm.cta_url} onChange={(e) => setBannerForm({ ...bannerForm, cta_url: e.target.value })} /></div>
                <label className="checkbox-row" style={{ alignSelf: 'end', paddingBottom: 10 }}>
                  <input type="checkbox" checked={bannerForm.is_active === 1} onChange={(e) => setBannerForm({ ...bannerForm, is_active: e.target.checked ? 1 : 0 })} />
                  {label('مفعّل', 'Active', 'Active')}
                </label>
              </div>
              <div className="admin-form-grid">
                <div className="field"><label>Text (AR)</label><input required value={bannerForm.text_ar} onChange={(e) => setBannerForm({ ...bannerForm, text_ar: e.target.value })} /></div>
                <div className="field"><label>Text (FR)</label><input dir="ltr" required value={bannerForm.text_fr} onChange={(e) => setBannerForm({ ...bannerForm, text_fr: e.target.value })} /></div>
                <div className="field"><label>Text (EN)</label><input dir="ltr" required value={bannerForm.text_en} onChange={(e) => setBannerForm({ ...bannerForm, text_en: e.target.value })} /></div>
              </div>
              <div className="admin-form-grid">
                <div className="field"><label>Button (AR)</label><input value={bannerForm.cta_ar} onChange={(e) => setBannerForm({ ...bannerForm, cta_ar: e.target.value })} /></div>
                <div className="field"><label>Button (FR)</label><input dir="ltr" value={bannerForm.cta_fr} onChange={(e) => setBannerForm({ ...bannerForm, cta_fr: e.target.value })} /></div>
                <div className="field"><label>Button (EN)</label><input dir="ltr" value={bannerForm.cta_en} onChange={(e) => setBannerForm({ ...bannerForm, cta_en: e.target.value })} /></div>
              </div>
              <div><button type="submit" className="btn btn-primary btn-sm">{editingBannerId ? label('تحديث الشريط', 'Mettre à jour', 'Update banner') : label('إضافة الشريط', 'Ajouter', 'Add banner')}</button></div>
            </form>
            <div className="admin-table-wrap" style={{ marginTop: '1.25rem' }}>
              <table className="admin-table">
                <thead><tr><th>Style</th><th>AR</th><th>{label('الحالة', 'Statut', 'Status')}</th><th>{label('إجراءات', 'Actions', 'Actions')}</th></tr></thead>
                <tbody>
                  {banners.map((b) => (
                    <tr key={b.id}>
                      <td>{b.style}</td><td>{b.text_ar}</td><td>{b.is_active === 1 ? 'ON' : 'OFF'}</td>
                      <td className="admin-actions-cell">
                        <button type="button" className="btn btn-secondary btn-sm" onClick={() => { setEditingBannerId(b.id); setBannerForm(b); }}>{label('تعديل', 'Modifier', 'Edit')}</button>
                        <button type="button" className="btn btn-ghost btn-sm" onClick={async () => { await adminApi.deleteBanner(b.id); await loadAll(); refreshPublic(); }}>{label('حذف', 'Suppr.', 'Delete')}</button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* MEDIA LIBRARY */}
        {activeTab === 'media' && (
          <div className="admin-panel">
            <div className="admin-panel-head">
              <h2>{label('رفع وإدارة الصور الحقيقية', 'Médiathèque', 'Images & Media Library')}</h2>
            </div>
            <form onSubmit={handleUpload} className="inquiry-form" style={{ marginBottom: '1.75rem' }}>
              <div className="field">
                <label htmlFor="media-file-input">{label('اختر صورة (PNG / JPEG / WebP — حتى 5MB)', 'Choisir une image (PNG / JPEG / WebP — max 5 Mo)', 'Choose image (PNG / JPEG / WebP — max 5MB)')}</label>
                <input
                  id="media-file-input"
                  type="file"
                  accept="image/png,image/jpeg,image/webp"
                  required
                  onChange={(e) => setUploadFile(e.target.files?.[0] || null)}
                />
              </div>
              <div className="admin-form-grid">
                <div className="field"><label>Alt (AR)</label><input value={uploadAlts.alt_ar} onChange={(e) => setUploadAlts({ ...uploadAlts, alt_ar: e.target.value })} /></div>
                <div className="field"><label>Alt (FR)</label><input dir="ltr" value={uploadAlts.alt_fr} onChange={(e) => setUploadAlts({ ...uploadAlts, alt_fr: e.target.value })} /></div>
                <div className="field"><label>Alt (EN)</label><input dir="ltr" value={uploadAlts.alt_en} onChange={(e) => setUploadAlts({ ...uploadAlts, alt_en: e.target.value })} /></div>
              </div>
              <div><button type="submit" className="btn btn-primary btn-sm">{label('رفع الصورة', 'Téléverser', 'Upload image')}</button></div>
            </form>

            <div className="media-grid">
              {media.map((m) => (
                <div key={m.id} className="media-card">
                  <div className="media-thumb">
                    <img src={m.url} alt={m.alt_en || m.original_name} />
                  </div>
                  <div className="media-meta">
                    <div className="media-filename" title={m.original_name}>{m.original_name}</div>
                    <code dir="ltr" style={{ fontSize: '0.72rem', wordBreak: 'break-all', color: 'var(--brand-sienna)' }}>{m.url}</code>
                    <div className="admin-actions-cell" style={{ marginTop: 4 }}>
                      <button
                        type="button"
                        className="btn btn-secondary btn-sm"
                        onClick={async () => {
                          try {
                            await navigator.clipboard.writeText(m.url);
                            notify('success', label('تم نسخ رابط الصورة.', 'URL copiée.', 'Image URL copied.'));
                          } catch {
                            notify('error', label('تعذّر نسخ الرابط تلقائياً. انسخه يدوياً.', 'Copie automatique impossible. Copiez l’URL manuellement.', 'Could not copy automatically. Please copy the URL manually.'));
                          }
                        }}
                      >
                        {label('نسخ الرابط', 'Copier URL', 'Copy URL')}
                      </button>
                      {m.filename !== 'logo-original.png' && (
                        <button
                          type="button"
                          className="btn btn-ghost btn-sm"
                          onClick={async () => {
                            await adminApi.deleteMedia(m.id);
                            await loadAll();
                          }}
                        >
                          {label('حذف', 'Suppr.', 'Delete')}
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* ACCOUNT SECURITY */}
        {activeTab === 'security' && (
          <div className="admin-panel" style={{ maxWidth: 520 }}>
            <div className="admin-panel-head">
              <h2>{label('تغيير كلمة المرور', 'Changer le mot de passe', 'Change Password')}</h2>
            </div>
            <form onSubmit={handlePasswordChange} className="inquiry-form">
              <div className="field">
                <label htmlFor="admin-current-password">{label('كلمة المرور الحالية', 'Mot de passe actuel', 'Current password')}</label>
                <input
                  id="admin-current-password"
                  type="password"
                  dir="ltr"
                  required
                  autoComplete="current-password"
                  value={pwForm.current_password}
                  onChange={(e) => setPwForm({ ...pwForm, current_password: e.target.value })}
                />
              </div>
              <div className="field">
                <label htmlFor="admin-new-password">{label('كلمة المرور الجديدة (8 أحرف على الأقل)', 'Nouveau mot de passe (8 caractères min.)', 'New password (min 8 chars)')}</label>
                <input
                  id="admin-new-password"
                  type="password"
                  dir="ltr"
                  required
                  minLength={8}
                  autoComplete="new-password"
                  value={pwForm.new_password}
                  onChange={(e) => setPwForm({ ...pwForm, new_password: e.target.value })}
                />
              </div>
              <div>
                <button type="submit" className="btn btn-primary">
                  {label('تحديث كلمة المرور', 'Mettre à jour', 'Update password')}
                </button>
              </div>
            </form>
          </div>
        )}
      </main>
    </div>
  );
}
