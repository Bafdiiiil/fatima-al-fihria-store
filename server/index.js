import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import express from 'express';
import helmet from 'helmet';
import multer from 'multer';
import { db, initDatabase } from './db.js';
import {
  clearSessionCookie,
  createSession,
  deleteSession,
  getSessionUser,
  hashPassword,
  requireAuth,
  setSessionCookie,
  verifyPassword,
} from './auth.js';
import {
  bannerSchema,
  changePasswordSchema,
  inquirySchema,
  inquiryUpdateSchema,
  loginSchema,
  mediaAltSchema,
  productCategorySchema,
  productSchema,
  serviceCategorySchema,
  serviceSchema,
  siteContentUpdateSchema,
} from './validation.js';

initDatabase();

// If no admin user exists (no ADMIN_PASSWORD in .env on first boot), generate a one-time bootstrap account locally
function ensureLocalAdminAccount() {
  const count = db.prepare('SELECT COUNT(*) AS count FROM admin_users').get().count;
  if (count === 0) {
    const email = (process.env.ADMIN_EMAIL || 'admin@fatima-alfihria.local').trim().toLowerCase();
    const generated = crypto.randomBytes(12).toString('base64url');
    db.prepare(
      'INSERT INTO admin_users (email, password_hash, display_name) VALUES (?, ?, ?)'
    ).run(email, hashPassword(generated), 'Store Manager');
    console.log('==============================================================');
    console.log('  FIRST-RUN ADMIN ACCOUNT CREATED (save these credentials!)');
    console.log(`  Email:    ${email}`);
    console.log(`  Password: ${generated}`);
    console.log('  Change immediately in Admin Dashboard -> Account Settings');
    console.log('==============================================================');
  }
}
ensureLocalAdminAccount();

const app = express();
// When deployed behind a reverse proxy (Nginx, Caddy, Traefik, Cloud load balancer),
// set TRUST_PROXY=1 (number of proxy hops) so req.ip reflects the real client IP for
// rate limiting. Leave unset when the app is exposed directly to the internet.
if (process.env.TRUST_PROXY && process.env.TRUST_PROXY !== 'false') {
  const raw = process.env.TRUST_PROXY.trim();
  app.set('trust proxy', /^\d+$/.test(raw) ? Number(raw) : raw === 'true' ? 1 : raw);
}
const PORT = Number(process.env.PORT || 3001);
const PUBLIC_SITE_URL = (process.env.PUBLIC_SITE_URL || `http://localhost:${PORT}`).replace(/\/$/, '');

const uploadsDir = process.env.UPLOADS_DIR
  ? path.resolve(process.env.UPLOADS_DIR)
  : path.resolve(process.cwd(), 'uploads');
fs.mkdirSync(uploadsDir, { recursive: true });

app.disable('x-powered-by');
app.use(
  helmet({
    crossOriginResourcePolicy: { policy: 'same-origin' },
    contentSecurityPolicy: {
      directives: {
        defaultSrc: ["'self'"],
        imgSrc: ["'self'", 'data:', 'blob:'],
        styleSrc: ["'self'", "'unsafe-inline'", 'https://fonts.googleapis.com'],
        fontSrc: ["'self'", 'https://fonts.gstatic.com', 'data:'],
        scriptSrc: ["'self'"],
        connectSrc: ["'self'"],
        objectSrc: ["'none'"],
        baseUri: ["'self'"],
        frameAncestors: ["'self'"],
      },
    },
  })
);
app.use(express.json({ limit: '1mb' }));

// Simple per-IP in-memory rate limiter for public write & auth routes
function createRateLimiter({ windowMs, max }) {
  const hits = new Map();
  return (req, res, next) => {
    const key = `${req.ip || 'unknown'}:${req.path}`;
    const now = Date.now();
    const record = hits.get(key);
    if (!record || now > record.resetAt) {
      hits.set(key, { count: 1, resetAt: now + windowMs });
      return next();
    }
    if (record.count >= max) {
      return res.status(429).json({ error: 'Too many requests. Please wait a moment and try again.' });
    }
    record.count += 1;
    next();
  };
}

const loginLimiter = createRateLimiter({ windowMs: 15 * 60 * 1000, max: 15 });
const inquiryLimiter = createRateLimiter({ windowMs: 10 * 60 * 1000, max: 20 });

// Strict file upload config (no SVG to eliminate XSS vectors)
const ALLOWED_MIMES = new Map([
  ['image/png', '.png'],
  ['image/jpeg', '.jpg'],
  ['image/webp', '.webp'],
]);

const upload = multer({
  storage: multer.diskStorage({
    destination: (_req, _file, cb) => cb(null, uploadsDir),
    filename: (_req, file, cb) => {
      const ext = ALLOWED_MIMES.get(file.mimetype) || '.bin';
      cb(null, `${crypto.randomUUID()}${ext}`);
    },
  }),
  limits: { fileSize: 5 * 1024 * 1024 },
  fileFilter: (_req, file, cb) => {
    if (!ALLOWED_MIMES.has(file.mimetype)) {
      return cb(new Error('Only PNG, JPEG, and WebP images are permitted.'));
    }
    cb(null, true);
  },
});

// Helper to parse Zod safely
function parseOr400(schema, body, res) {
  const parsed = schema.safeParse(body);
  if (!parsed.success) {
    res.status(400).json({
      error: 'Validation failed',
      details: parsed.error.issues.map((i) => ({ path: i.path.join('.'), message: i.message })),
    });
    return null;
  }
  return parsed.data;
}

// Serve uploaded real photos safely
app.use(
  '/uploads',
  express.static(uploadsDir, {
    dotfiles: 'deny',
    index: false,
    setHeaders: (res) => {
      res.setHeader('X-Content-Type-Options', 'nosniff');
      res.setHeader('Cache-Control', 'public, max-age=86400');
    },
  })
);

// --- SEO endpoints ---
app.get('/robots.txt', (_req, res) => {
  res.type('text/plain').send(
    `User-agent: *\nAllow: /\nDisallow: /admin\nDisallow: /api/\nSitemap: ${PUBLIC_SITE_URL}/sitemap.xml\n`
  );
});

app.get('/sitemap.xml', (_req, res) => {
  const routes = ['/', '/about', '/services', '/products', '/contact'];
  const today = new Date().toISOString().split('T')[0];
  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${routes
  .map(
    (route) => `  <url>
    <loc>${PUBLIC_SITE_URL}${route}</loc>
    <lastmod>${today}</lastmod>
    <changefreq>${route === '/' ? 'weekly' : 'monthly'}</changefreq>
    <priority>${route === '/' ? '1.0' : '0.8'}</priority>
  </url>`
  )
  .join('\n')}
</urlset>`;
  res.type('application/xml').send(xml);
});

// --- Health check ---
app.get('/api/health', (_req, res) => {
  res.json({ ok: true, service: 'fatima-al-fihria-store' });
});

// --- PUBLIC API (strictly NO private data, NO pricing fields) ---
app.get('/api/public/bootstrap', (_req, res) => {
  const contentRows = db.prepare('SELECT key, ar, fr, en, group_name FROM site_content').all();
  const content = {};
  for (const row of contentRows) {
    content[row.key] = { ar: row.ar, fr: row.fr, en: row.en, group_name: row.group_name };
  }

  const serviceCategories = db
    .prepare(
      `SELECT id, slug, icon, name_ar, name_fr, name_en, summary_ar, summary_fr, summary_en, sort_order
       FROM service_categories WHERE is_active = 1 ORDER BY sort_order ASC, id ASC`
    )
    .all();

  const services = db
    .prepare(
      `SELECT s.id, s.category_id, c.slug AS category_slug,
              s.title_ar, s.title_fr, s.title_en,
              s.desc_ar, s.desc_fr, s.desc_en,
              s.image_url, s.is_featured, s.sort_order
       FROM services s
       JOIN service_categories c ON c.id = s.category_id
       WHERE s.is_active = 1 AND c.is_active = 1
       ORDER BY s.sort_order ASC, s.id ASC`
    )
    .all();

  const productCategories = db
    .prepare(
      `SELECT id, slug, icon, image_url, name_ar, name_fr, name_en, desc_ar, desc_fr, desc_en, sort_order
       FROM product_categories WHERE is_active = 1 ORDER BY sort_order ASC, id ASC`
    )
    .all();

  const products = db
    .prepare(
      `SELECT p.id, p.category_id, pc.slug AS category_slug,
              p.name_ar, p.name_fr, p.name_en,
              p.desc_ar, p.desc_fr, p.desc_en,
              p.image_url,
              p.availability_note_ar, p.availability_note_fr, p.availability_note_en,
              p.sort_order
       FROM products p
       JOIN product_categories pc ON pc.id = p.category_id
       WHERE p.is_active = 1 AND pc.is_active = 1
       ORDER BY p.sort_order ASC, p.id ASC`
    )
    .all();

  const banners = db
    .prepare(
      `SELECT id, style, text_ar, text_fr, text_en, cta_ar, cta_fr, cta_en, cta_url, sort_order
       FROM banners WHERE is_active = 1 ORDER BY sort_order ASC, id ASC`
    )
    .all();

  res.json({
    content,
    serviceCategories,
    services,
    productCategories,
    products,
    banners,
  });
});

app.post('/api/public/inquiries', inquiryLimiter, (req, res) => {
  const data = parseOr400(inquirySchema, req.body, res);
  if (!data) return;

  // Honeypot triggered: act normal without storing spam
  if (data.website && data.website.trim().length > 0) {
    return res.status(201).json({ ok: true, reference: 'FAF-OK' });
  }

  const info = db
    .prepare(
      `INSERT INTO inquiries
        (type, full_name, phone, email, category_slug, service_name, preferred_lang, preferred_contact, message)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`
    )
    .run(
      data.type,
      data.full_name,
      data.phone,
      data.email,
      data.category_slug,
      data.service_name,
      data.preferred_lang,
      data.preferred_contact,
      data.message
    );

  const reference = `FAF-${String(info.lastInsertRowid).padStart(4, '0')}`;
  res.status(201).json({ ok: true, reference });
});

// --- AUTH API ---
app.post('/api/auth/login', loginLimiter, (req, res) => {
  const data = parseOr400(loginSchema, req.body, res);
  if (!data) return;

  const user = db
    .prepare('SELECT id, email, password_hash, display_name FROM admin_users WHERE email = ?')
    .get(data.email.toLowerCase());

  if (!user || !verifyPassword(data.password, user.password_hash)) {
    return res.status(401).json({ error: 'Invalid email or password.' });
  }

  const { rawToken } = createSession(db, user.id);
  setSessionCookie(res, rawToken);
  res.json({
    user: { id: user.id, email: user.email, display_name: user.display_name },
  });
});

app.post('/api/auth/logout', (req, res) => {
  deleteSession(db, req);
  clearSessionCookie(res);
  res.json({ ok: true });
});

app.get('/api/auth/me', (req, res) => {
  const user = getSessionUser(db, req);
  if (!user) return res.status(401).json({ error: 'Not authenticated' });
  res.json({ user: { id: user.id, email: user.email, display_name: user.display_name } });
});

const authGuard = requireAuth(db);

app.post('/api/auth/change-password', authGuard, (req, res) => {
  const data = parseOr400(changePasswordSchema, req.body, res);
  if (!data) return;

  const user = db
    .prepare('SELECT id, password_hash FROM admin_users WHERE id = ?')
    .get(req.adminUser.id);
  if (!user || !verifyPassword(data.current_password, user.password_hash)) {
    return res.status(400).json({ error: 'Current password is incorrect.' });
  }

  db.prepare(
    "UPDATE admin_users SET password_hash = ?, updated_at = datetime('now') WHERE id = ?"
  ).run(hashPassword(data.new_password), user.id);

  // Invalidate all other sessions except current
  db.prepare('DELETE FROM sessions WHERE user_id = ? AND token_hash != ?').run(
    user.id,
    req.adminUser.tokenHash
  );
  res.json({ ok: true });
});

// --- PROTECTED ADMIN CMS API ---
app.get('/api/admin/overview', authGuard, (_req, res) => {
  const countOf = (sql) => db.prepare(sql).get().count;
  res.json({
    serviceCategories: countOf('SELECT COUNT(*) AS count FROM service_categories'),
    services: countOf('SELECT COUNT(*) AS count FROM services'),
    productCategories: countOf('SELECT COUNT(*) AS count FROM product_categories'),
    products: countOf('SELECT COUNT(*) AS count FROM products'),
    inquiriesTotal: countOf('SELECT COUNT(*) AS count FROM inquiries'),
    inquiriesNew: countOf("SELECT COUNT(*) AS count FROM inquiries WHERE status = 'new'"),
    bannersActive: countOf('SELECT COUNT(*) AS count FROM banners WHERE is_active = 1'),
    mediaAssets: countOf('SELECT COUNT(*) AS count FROM media_assets'),
  });
});

// Site content (trilingual)
app.get('/api/admin/content', authGuard, (_req, res) => {
  const rows = db
    .prepare('SELECT key, ar, fr, en, group_name, updated_at FROM site_content ORDER BY group_name ASC, key ASC')
    .all();
  res.json({ items: rows });
});

app.put('/api/admin/content', authGuard, (req, res) => {
  const data = parseOr400(siteContentUpdateSchema, req.body, res);
  if (!data) return;

  const stmt = db.prepare(
    `UPDATE site_content
     SET ar = ?, fr = ?, en = ?, updated_at = datetime('now')
     WHERE key = ?`
  );
  for (const item of data.items) {
    stmt.run(item.ar, item.fr, item.en, item.key);
  }
  res.json({ ok: true });
});

// Service Categories CRUD
app.get('/api/admin/service-categories', authGuard, (_req, res) => {
  res.json({
    items: db.prepare('SELECT * FROM service_categories ORDER BY sort_order ASC, id ASC').all(),
  });
});

app.post('/api/admin/service-categories', authGuard, (req, res) => {
  const data = parseOr400(serviceCategorySchema, req.body, res);
  if (!data) return;
  try {
    const info = db
      .prepare(
        `INSERT INTO service_categories (slug, icon, name_ar, name_fr, name_en, summary_ar, summary_fr, summary_en, sort_order, is_active)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
      )
      .run(
        data.slug,
        data.icon,
        data.name_ar,
        data.name_fr,
        data.name_en,
        data.summary_ar,
        data.summary_fr,
        data.summary_en,
        data.sort_order,
        data.is_active
      );
    const created = db.prepare('SELECT * FROM service_categories WHERE id = ?').get(info.lastInsertRowid);
    res.status(201).json(created);
  } catch (err) {
    if (String(err.message).includes('UNIQUE')) {
      return res.status(409).json({ error: 'A service category with this slug already exists.' });
    }
    throw err;
  }
});

app.put('/api/admin/service-categories/:id', authGuard, (req, res) => {
  const id = Number(req.params.id);
  const data = parseOr400(serviceCategorySchema, req.body, res);
  if (!data) return;
  try {
    const result = db
      .prepare(
        `UPDATE service_categories
         SET slug = ?, icon = ?, name_ar = ?, name_fr = ?, name_en = ?,
             summary_ar = ?, summary_fr = ?, summary_en = ?, sort_order = ?, is_active = ?,
             updated_at = datetime('now')
         WHERE id = ?`
      )
      .run(
        data.slug,
        data.icon,
        data.name_ar,
        data.name_fr,
        data.name_en,
        data.summary_ar,
        data.summary_fr,
        data.summary_en,
        data.sort_order,
        data.is_active,
        id
      );
    if (result.changes === 0) return res.status(404).json({ error: 'Not found' });
    res.json(db.prepare('SELECT * FROM service_categories WHERE id = ?').get(id));
  } catch (err) {
    if (String(err.message).includes('UNIQUE')) {
      return res.status(409).json({ error: 'Slug already in use.' });
    }
    throw err;
  }
});

app.delete('/api/admin/service-categories/:id', authGuard, (req, res) => {
  const result = db.prepare('DELETE FROM service_categories WHERE id = ?').run(Number(req.params.id));
  if (result.changes === 0) return res.status(404).json({ error: 'Not found' });
  res.json({ ok: true });
});

// Services CRUD
app.get('/api/admin/services', authGuard, (_req, res) => {
  const items = db
    .prepare(
      `SELECT s.*, c.slug AS category_slug, c.name_ar AS category_name_ar, c.name_fr AS category_name_fr, c.name_en AS category_name_en
       FROM services s
       JOIN service_categories c ON c.id = s.category_id
       ORDER BY c.sort_order ASC, s.sort_order ASC, s.id ASC`
    )
    .all();
  res.json({ items });
});

app.post('/api/admin/services', authGuard, (req, res) => {
  const data = parseOr400(serviceSchema, req.body, res);
  if (!data) return;
  const info = db
    .prepare(
      `INSERT INTO services
        (category_id, title_ar, title_fr, title_en, desc_ar, desc_fr, desc_en, image_url, is_featured, is_active, sort_order)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
    )
    .run(
      data.category_id,
      data.title_ar,
      data.title_fr,
      data.title_en,
      data.desc_ar,
      data.desc_fr,
      data.desc_en,
      data.image_url || null,
      data.is_featured,
      data.is_active,
      data.sort_order
    );
  res.status(201).json(db.prepare('SELECT * FROM services WHERE id = ?').get(info.lastInsertRowid));
});

app.put('/api/admin/services/:id', authGuard, (req, res) => {
  const id = Number(req.params.id);
  const data = parseOr400(serviceSchema, req.body, res);
  if (!data) return;
  const result = db
    .prepare(
      `UPDATE services
       SET category_id = ?, title_ar = ?, title_fr = ?, title_en = ?,
           desc_ar = ?, desc_fr = ?, desc_en = ?, image_url = ?,
           is_featured = ?, is_active = ?, sort_order = ?, updated_at = datetime('now')
       WHERE id = ?`
    )
    .run(
      data.category_id,
      data.title_ar,
      data.title_fr,
      data.title_en,
      data.desc_ar,
      data.desc_fr,
      data.desc_en,
      data.image_url || null,
      data.is_featured,
      data.is_active,
      data.sort_order,
      id
    );
  if (result.changes === 0) return res.status(404).json({ error: 'Not found' });
  res.json(db.prepare('SELECT * FROM services WHERE id = ?').get(id));
});

app.delete('/api/admin/services/:id', authGuard, (req, res) => {
  const result = db.prepare('DELETE FROM services WHERE id = ?').run(Number(req.params.id));
  if (result.changes === 0) return res.status(404).json({ error: 'Not found' });
  res.json({ ok: true });
});

// Product Categories CRUD
app.get('/api/admin/product-categories', authGuard, (_req, res) => {
  res.json({
    items: db.prepare('SELECT * FROM product_categories ORDER BY sort_order ASC, id ASC').all(),
  });
});

app.post('/api/admin/product-categories', authGuard, (req, res) => {
  const data = parseOr400(productCategorySchema, req.body, res);
  if (!data) return;
  try {
    const info = db
      .prepare(
        `INSERT INTO product_categories (slug, icon, image_url, name_ar, name_fr, name_en, desc_ar, desc_fr, desc_en, sort_order, is_active)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
      )
      .run(
        data.slug,
        data.icon,
        data.image_url || null,
        data.name_ar,
        data.name_fr,
        data.name_en,
        data.desc_ar,
        data.desc_fr,
        data.desc_en,
        data.sort_order,
        data.is_active
      );
    res.status(201).json(db.prepare('SELECT * FROM product_categories WHERE id = ?').get(info.lastInsertRowid));
  } catch (err) {
    if (String(err.message).includes('UNIQUE')) {
      return res.status(409).json({ error: 'Slug already exists.' });
    }
    throw err;
  }
});

app.put('/api/admin/product-categories/:id', authGuard, (req, res) => {
  const id = Number(req.params.id);
  const data = parseOr400(productCategorySchema, req.body, res);
  if (!data) return;
  try {
    const result = db
      .prepare(
        `UPDATE product_categories
         SET slug = ?, icon = ?, image_url = ?, name_ar = ?, name_fr = ?, name_en = ?,
             desc_ar = ?, desc_fr = ?, desc_en = ?, sort_order = ?, is_active = ?,
             updated_at = datetime('now')
         WHERE id = ?`
      )
      .run(
        data.slug,
        data.icon,
        data.image_url || null,
        data.name_ar,
        data.name_fr,
        data.name_en,
        data.desc_ar,
        data.desc_fr,
        data.desc_en,
        data.sort_order,
        data.is_active,
        id
      );
    if (result.changes === 0) return res.status(404).json({ error: 'Not found' });
    res.json(db.prepare('SELECT * FROM product_categories WHERE id = ?').get(id));
  } catch (err) {
    if (String(err.message).includes('UNIQUE')) {
      return res.status(409).json({ error: 'Slug already in use.' });
    }
    throw err;
  }
});

app.delete('/api/admin/product-categories/:id', authGuard, (req, res) => {
  const result = db.prepare('DELETE FROM product_categories WHERE id = ?').run(Number(req.params.id));
  if (result.changes === 0) return res.status(404).json({ error: 'Not found' });
  res.json({ ok: true });
});

// Products CRUD (NO price fields)
app.get('/api/admin/products', authGuard, (_req, res) => {
  const items = db
    .prepare(
      `SELECT p.*, pc.slug AS category_slug, pc.name_ar AS category_name_ar, pc.name_fr AS category_name_fr, pc.name_en AS category_name_en
       FROM products p
       JOIN product_categories pc ON pc.id = p.category_id
       ORDER BY pc.sort_order ASC, p.sort_order ASC, p.id DESC`
    )
    .all();
  res.json({ items });
});

app.post('/api/admin/products', authGuard, (req, res) => {
  const data = parseOr400(productSchema, req.body, res);
  if (!data) return;
  const info = db
    .prepare(
      `INSERT INTO products
        (category_id, name_ar, name_fr, name_en, desc_ar, desc_fr, desc_en, image_url,
         availability_note_ar, availability_note_fr, availability_note_en, is_active, sort_order)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
    )
    .run(
      data.category_id,
      data.name_ar,
      data.name_fr,
      data.name_en,
      data.desc_ar,
      data.desc_fr,
      data.desc_en,
      data.image_url || null,
      data.availability_note_ar,
      data.availability_note_fr,
      data.availability_note_en,
      data.is_active,
      data.sort_order
    );
  res.status(201).json(db.prepare('SELECT * FROM products WHERE id = ?').get(info.lastInsertRowid));
});

app.put('/api/admin/products/:id', authGuard, (req, res) => {
  const id = Number(req.params.id);
  const data = parseOr400(productSchema, req.body, res);
  if (!data) return;
  const result = db
    .prepare(
      `UPDATE products
       SET category_id = ?, name_ar = ?, name_fr = ?, name_en = ?,
           desc_ar = ?, desc_fr = ?, desc_en = ?, image_url = ?,
           availability_note_ar = ?, availability_note_fr = ?, availability_note_en = ?,
           is_active = ?, sort_order = ?, updated_at = datetime('now')
       WHERE id = ?`
    )
    .run(
      data.category_id,
      data.name_ar,
      data.name_fr,
      data.name_en,
      data.desc_ar,
      data.desc_fr,
      data.desc_en,
      data.image_url || null,
      data.availability_note_ar,
      data.availability_note_fr,
      data.availability_note_en,
      data.is_active,
      data.sort_order,
      id
    );
  if (result.changes === 0) return res.status(404).json({ error: 'Not found' });
  res.json(db.prepare('SELECT * FROM products WHERE id = ?').get(id));
});

app.delete('/api/admin/products/:id', authGuard, (req, res) => {
  const result = db.prepare('DELETE FROM products WHERE id = ?').run(Number(req.params.id));
  if (result.changes === 0) return res.status(404).json({ error: 'Not found' });
  res.json({ ok: true });
});

// Banners CRUD
app.get('/api/admin/banners', authGuard, (_req, res) => {
  res.json({
    items: db.prepare('SELECT * FROM banners ORDER BY sort_order ASC, id DESC').all(),
  });
});

app.post('/api/admin/banners', authGuard, (req, res) => {
  const data = parseOr400(bannerSchema, req.body, res);
  if (!data) return;
  const info = db
    .prepare(
      `INSERT INTO banners (style, text_ar, text_fr, text_en, cta_ar, cta_fr, cta_en, cta_url, is_active, sort_order)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
    )
    .run(
      data.style,
      data.text_ar,
      data.text_fr,
      data.text_en,
      data.cta_ar,
      data.cta_fr,
      data.cta_en,
      data.cta_url,
      data.is_active,
      data.sort_order
    );
  res.status(201).json(db.prepare('SELECT * FROM banners WHERE id = ?').get(info.lastInsertRowid));
});

app.put('/api/admin/banners/:id', authGuard, (req, res) => {
  const id = Number(req.params.id);
  const data = parseOr400(bannerSchema, req.body, res);
  if (!data) return;
  const result = db
    .prepare(
      `UPDATE banners
       SET style = ?, text_ar = ?, text_fr = ?, text_en = ?,
           cta_ar = ?, cta_fr = ?, cta_en = ?, cta_url = ?,
           is_active = ?, sort_order = ?, updated_at = datetime('now')
       WHERE id = ?`
    )
    .run(
      data.style,
      data.text_ar,
      data.text_fr,
      data.text_en,
      data.cta_ar,
      data.cta_fr,
      data.cta_en,
      data.cta_url,
      data.is_active,
      data.sort_order,
      id
    );
  if (result.changes === 0) return res.status(404).json({ error: 'Not found' });
  res.json(db.prepare('SELECT * FROM banners WHERE id = ?').get(id));
});

app.delete('/api/admin/banners/:id', authGuard, (req, res) => {
  const result = db.prepare('DELETE FROM banners WHERE id = ?').run(Number(req.params.id));
  if (result.changes === 0) return res.status(404).json({ error: 'Not found' });
  res.json({ ok: true });
});

// Inquiries & Service Requests
app.get('/api/admin/inquiries', authGuard, (req, res) => {
  const status = String(req.query.status || '').trim();
  const type = String(req.query.type || '').trim();
  const clauses = [];
  const params = [];
  if (['new', 'in_progress', 'completed', 'archived'].includes(status)) {
    clauses.push('status = ?');
    params.push(status);
  }
  if (['inquiry', 'service_request'].includes(type)) {
    clauses.push('type = ?');
    params.push(type);
  }
  const where = clauses.length ? `WHERE ${clauses.join(' AND ')}` : '';
  const items = db
    .prepare(`SELECT * FROM inquiries ${where} ORDER BY id DESC LIMIT 500`)
    .all(...params);
  res.json({ items });
});

app.put('/api/admin/inquiries/:id', authGuard, (req, res) => {
  const id = Number(req.params.id);
  const data = parseOr400(inquiryUpdateSchema, req.body, res);
  if (!data) return;
  const result = db
    .prepare(
      "UPDATE inquiries SET status = ?, admin_notes = ?, updated_at = datetime('now') WHERE id = ?"
    )
    .run(data.status, data.admin_notes, id);
  if (result.changes === 0) return res.status(404).json({ error: 'Not found' });
  res.json(db.prepare('SELECT * FROM inquiries WHERE id = ?').get(id));
});

app.delete('/api/admin/inquiries/:id', authGuard, (req, res) => {
  const result = db.prepare('DELETE FROM inquiries WHERE id = ?').run(Number(req.params.id));
  if (result.changes === 0) return res.status(404).json({ error: 'Not found' });
  res.json({ ok: true });
});

// Media Library (real image uploads)
app.get('/api/admin/media', authGuard, (_req, res) => {
  res.json({
    items: db.prepare('SELECT * FROM media_assets ORDER BY id DESC').all(),
  });
});

app.post('/api/admin/media', authGuard, (req, res) => {
  upload.single('file')(req, res, (err) => {
    if (err) {
      return res.status(400).json({ error: err.message || 'Upload failed' });
    }
    if (!req.file) {
      return res.status(400).json({ error: 'Please select an image file to upload.' });
    }
    const url = `/uploads/${req.file.filename}`;
    const safeOriginal = path.basename(req.file.originalname).slice(0, 180);
    const info = db
      .prepare(
        `INSERT INTO media_assets (filename, original_name, mime_type, size_bytes, url, alt_ar, alt_fr, alt_en)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?)`
      )
      .run(
        req.file.filename,
        safeOriginal,
        req.file.mimetype,
        req.file.size,
        url,
        String(req.body.alt_ar || '').trim().slice(0, 240),
        String(req.body.alt_fr || '').trim().slice(0, 240),
        String(req.body.alt_en || '').trim().slice(0, 240)
      );
    res.status(201).json(db.prepare('SELECT * FROM media_assets WHERE id = ?').get(info.lastInsertRowid));
  });
});

app.put('/api/admin/media/:id', authGuard, (req, res) => {
  const id = Number(req.params.id);
  const data = parseOr400(mediaAltSchema, req.body, res);
  if (!data) return;
  const result = db
    .prepare('UPDATE media_assets SET alt_ar = ?, alt_fr = ?, alt_en = ? WHERE id = ?')
    .run(data.alt_ar, data.alt_fr, data.alt_en, id);
  if (result.changes === 0) return res.status(404).json({ error: 'Not found' });
  res.json(db.prepare('SELECT * FROM media_assets WHERE id = ?').get(id));
});

app.delete('/api/admin/media/:id', authGuard, (req, res) => {
  const id = Number(req.params.id);
  const row = db.prepare('SELECT * FROM media_assets WHERE id = ?').get(id);
  if (!row) return res.status(404).json({ error: 'Not found' });
  // Protect the official logo from accidental deletion
  if (row.filename === 'logo-original.png') {
    return res.status(403).json({ error: 'The official brand logo is protected and cannot be deleted.' });
  }
  const diskPath = path.join(uploadsDir, path.basename(row.filename));
  if (fs.existsSync(diskPath)) {
    fs.unlinkSync(diskPath);
  }
  db.prepare('DELETE FROM media_assets WHERE id = ?').run(id);
  res.json({ ok: true });
});

// Unknown API routes return clean JSON 404
app.all('/api/{*splat}', (_req, res) => {
  res.status(404).json({ error: 'API route not found' });
});

// Serve built frontend in production (or whenever dist/ exists)
const distDir = path.resolve(process.cwd(), 'dist');
if (fs.existsSync(distDir)) {
  app.use(express.static(distDir, { index: false }));
  // Missing static assets must return a real 404, not the SPA HTML shell
  app.use(['/uploads', '/assets', '/brand'], (_req, res) => {
    res.status(404).type('text/plain').send('Not found');
  });
  app.get('/{*splat}', (req, res, next) => {
    // Requests that look like static files (e.g. /favicon.ico, /foo.png) should not
    // receive the HTML app shell with HTTP 200.
    if (path.extname(req.path)) {
      return res.status(404).type('text/plain').send('Not found');
    }
    res.sendFile(path.join(distDir, 'index.html'));
  });
}

// Global error handler
app.use((err, _req, res, _next) => {
  console.error('[server error]', err);
  res.status(500).json({ error: 'An unexpected server error occurred.' });
});

app.listen(PORT, '0.0.0.0', () => {
  console.log(`FATIMA AL FIHRIA STORE server running on http://localhost:${PORT}`);
});
