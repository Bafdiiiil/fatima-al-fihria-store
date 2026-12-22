import { DatabaseSync } from 'node:sqlite';
import fs from 'node:fs';
import path from 'node:path';
import {
  INITIAL_SITE_CONTENT,
  INITIAL_SERVICE_CATEGORIES,
  INITIAL_SERVICES,
  INITIAL_PRODUCT_CATEGORIES,
  INITIAL_BANNERS,
} from './seed-data.js';
import { hashPassword } from './auth.js';

const dbPath = process.env.DATABASE_PATH
  ? path.resolve(process.env.DATABASE_PATH)
  : path.resolve(process.cwd(), 'data', 'store.sqlite');

fs.mkdirSync(path.dirname(dbPath), { recursive: true });

export const db = new DatabaseSync(dbPath);

// Pragmas for durability, foreign keys, and concurrency
db.exec('PRAGMA journal_mode = WAL;');
db.exec('PRAGMA foreign_keys = ON;');

export function initDatabase() {
  db.exec(`
    CREATE TABLE IF NOT EXISTS admin_users (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      email TEXT NOT NULL UNIQUE,
      password_hash TEXT NOT NULL,
      display_name TEXT NOT NULL DEFAULT 'Store Administrator',
      created_at TEXT NOT NULL DEFAULT (datetime('now')),
      updated_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS sessions (
      token_hash TEXT PRIMARY KEY,
      user_id INTEGER NOT NULL,
      expires_at TEXT NOT NULL,
      created_at TEXT NOT NULL DEFAULT (datetime('now')),
      FOREIGN KEY (user_id) REFERENCES admin_users(id) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS site_content (
      key TEXT PRIMARY KEY,
      ar TEXT NOT NULL DEFAULT '',
      fr TEXT NOT NULL DEFAULT '',
      en TEXT NOT NULL DEFAULT '',
      group_name TEXT NOT NULL DEFAULT 'general',
      updated_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS service_categories (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      slug TEXT NOT NULL UNIQUE,
      icon TEXT NOT NULL DEFAULT 'printer',
      name_ar TEXT NOT NULL,
      name_fr TEXT NOT NULL,
      name_en TEXT NOT NULL,
      summary_ar TEXT NOT NULL DEFAULT '',
      summary_fr TEXT NOT NULL DEFAULT '',
      summary_en TEXT NOT NULL DEFAULT '',
      sort_order INTEGER NOT NULL DEFAULT 0,
      is_active INTEGER NOT NULL DEFAULT 1,
      updated_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS services (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      category_id INTEGER NOT NULL,
      title_ar TEXT NOT NULL,
      title_fr TEXT NOT NULL,
      title_en TEXT NOT NULL,
      desc_ar TEXT NOT NULL DEFAULT '',
      desc_fr TEXT NOT NULL DEFAULT '',
      desc_en TEXT NOT NULL DEFAULT '',
      image_url TEXT,
      is_featured INTEGER NOT NULL DEFAULT 0,
      is_active INTEGER NOT NULL DEFAULT 1,
      sort_order INTEGER NOT NULL DEFAULT 0,
      updated_at TEXT NOT NULL DEFAULT (datetime('now')),
      FOREIGN KEY (category_id) REFERENCES service_categories(id) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS product_categories (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      slug TEXT NOT NULL UNIQUE,
      icon TEXT NOT NULL DEFAULT 'book',
      image_url TEXT,
      name_ar TEXT NOT NULL,
      name_fr TEXT NOT NULL,
      name_en TEXT NOT NULL,
      desc_ar TEXT NOT NULL DEFAULT '',
      desc_fr TEXT NOT NULL DEFAULT '',
      desc_en TEXT NOT NULL DEFAULT '',
      sort_order INTEGER NOT NULL DEFAULT 0,
      is_active INTEGER NOT NULL DEFAULT 1,
      updated_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    -- Note: Intentionally NO public price column per strict pricing policy.
    CREATE TABLE IF NOT EXISTS products (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      category_id INTEGER NOT NULL,
      name_ar TEXT NOT NULL,
      name_fr TEXT NOT NULL,
      name_en TEXT NOT NULL,
      desc_ar TEXT NOT NULL DEFAULT '',
      desc_fr TEXT NOT NULL DEFAULT '',
      desc_en TEXT NOT NULL DEFAULT '',
      image_url TEXT,
      availability_note_ar TEXT NOT NULL DEFAULT '',
      availability_note_fr TEXT NOT NULL DEFAULT '',
      availability_note_en TEXT NOT NULL DEFAULT '',
      is_active INTEGER NOT NULL DEFAULT 1,
      sort_order INTEGER NOT NULL DEFAULT 0,
      created_at TEXT NOT NULL DEFAULT (datetime('now')),
      updated_at TEXT NOT NULL DEFAULT (datetime('now')),
      FOREIGN KEY (category_id) REFERENCES product_categories(id) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS banners (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      style TEXT NOT NULL DEFAULT 'warm',
      text_ar TEXT NOT NULL,
      text_fr TEXT NOT NULL,
      text_en TEXT NOT NULL,
      cta_ar TEXT NOT NULL DEFAULT '',
      cta_fr TEXT NOT NULL DEFAULT '',
      cta_en TEXT NOT NULL DEFAULT '',
      cta_url TEXT NOT NULL DEFAULT '',
      is_active INTEGER NOT NULL DEFAULT 1,
      sort_order INTEGER NOT NULL DEFAULT 0,
      updated_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS media_assets (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      filename TEXT NOT NULL UNIQUE,
      original_name TEXT NOT NULL,
      mime_type TEXT NOT NULL,
      size_bytes INTEGER NOT NULL,
      url TEXT NOT NULL,
      alt_ar TEXT NOT NULL DEFAULT '',
      alt_fr TEXT NOT NULL DEFAULT '',
      alt_en TEXT NOT NULL DEFAULT '',
      created_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS inquiries (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      type TEXT NOT NULL DEFAULT 'inquiry', -- 'inquiry' | 'service_request'
      full_name TEXT NOT NULL,
      phone TEXT NOT NULL,
      email TEXT NOT NULL DEFAULT '',
      category_slug TEXT NOT NULL DEFAULT '',
      service_name TEXT NOT NULL DEFAULT '',
      preferred_lang TEXT NOT NULL DEFAULT 'ar',
      preferred_contact TEXT NOT NULL DEFAULT 'whatsapp',
      message TEXT NOT NULL,
      status TEXT NOT NULL DEFAULT 'new', -- 'new' | 'in_progress' | 'completed' | 'archived'
      admin_notes TEXT NOT NULL DEFAULT '',
      created_at TEXT NOT NULL DEFAULT (datetime('now')),
      updated_at TEXT NOT NULL DEFAULT (datetime('now'))
    );
  `);

  // Seed admin user if none exist
  const userCount = db.prepare('SELECT COUNT(*) AS count FROM admin_users').get().count;
  if (userCount === 0) {
    const email = (process.env.ADMIN_EMAIL || 'admin@fatima-alfihria.local').trim().toLowerCase();
    const initialPassword = process.env.ADMIN_PASSWORD || '';
    if (initialPassword) {
      db.prepare(
        'INSERT INTO admin_users (email, password_hash, display_name) VALUES (?, ?, ?)'
      ).run(email, hashPassword(initialPassword), 'Store Manager');
    } else {
      // Safe fallback notice handled by server startup (generates random password written once to stdout)
      console.warn('[auth] ADMIN_PASSWORD not set in environment; please configure .env before deploying.');
    }
  }

  // Seed site content
  const insertContent = db.prepare(`
    INSERT OR IGNORE INTO site_content (key, ar, fr, en, group_name)
    VALUES (?, ?, ?, ?, ?)
  `);
  for (const item of INITIAL_SITE_CONTENT) {
    insertContent.run(item.key, item.ar, item.fr, item.en, item.group_name);
  }

  // Seed service categories
  const catCount = db.prepare('SELECT COUNT(*) AS count FROM service_categories').get().count;
  if (catCount === 0) {
    const insertCat = db.prepare(`
      INSERT INTO service_categories (slug, icon, name_ar, name_fr, name_en, summary_ar, summary_fr, summary_en, sort_order)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
    `);
    for (const c of INITIAL_SERVICE_CATEGORIES) {
      insertCat.run(c.slug, c.icon, c.name_ar, c.name_fr, c.name_en, c.summary_ar, c.summary_fr, c.summary_en, c.sort_order);
    }
  }

  // Seed services
  const svcCount = db.prepare('SELECT COUNT(*) AS count FROM services').get().count;
  if (svcCount === 0) {
    const getCatId = db.prepare('SELECT id FROM service_categories WHERE slug = ?');
    const insertSvc = db.prepare(`
      INSERT INTO services (category_id, title_ar, title_fr, title_en, desc_ar, desc_fr, desc_en, image_url, is_featured, sort_order)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `);
    for (const s of INITIAL_SERVICES) {
      const cat = getCatId.get(s.category_slug);
      if (cat) {
        insertSvc.run(cat.id, s.title_ar, s.title_fr, s.title_en, s.desc_ar, s.desc_fr, s.desc_en, s.image_url || null, s.is_featured, s.sort_order);
      }
    }
  }

  // Seed product categories (with ZERO fake products!)
  const pCatCount = db.prepare('SELECT COUNT(*) AS count FROM product_categories').get().count;
  if (pCatCount === 0) {
    const insertPCat = db.prepare(`
      INSERT INTO product_categories (slug, icon, name_ar, name_fr, name_en, desc_ar, desc_fr, desc_en, sort_order)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
    `);
    for (const pc of INITIAL_PRODUCT_CATEGORIES) {
      insertPCat.run(pc.slug, pc.icon, pc.name_ar, pc.name_fr, pc.name_en, pc.desc_ar, pc.desc_fr, pc.desc_en, pc.sort_order);
    }
  }

  // Seed banner
  const bannerCount = db.prepare('SELECT COUNT(*) AS count FROM banners').get().count;
  if (bannerCount === 0) {
    const insertBanner = db.prepare(`
      INSERT INTO banners (style, text_ar, text_fr, text_en, cta_ar, cta_fr, cta_en, cta_url, is_active, sort_order)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `);
    for (const b of INITIAL_BANNERS) {
      insertBanner.run(b.style, b.text_ar, b.text_fr, b.text_en, b.cta_ar, b.cta_fr, b.cta_en, b.cta_url, b.is_active, b.sort_order);
    }
  }

  // Ensure the official original logo is registered as a read-only reference in media_assets if absent
  const hasLogo = db.prepare('SELECT id FROM media_assets WHERE filename = ?').get('logo-original.png');
  if (!hasLogo) {
    const logoPath = path.resolve(process.cwd(), 'public', 'brand', 'logo-original.png');
    if (fs.existsSync(logoPath)) {
      const stats = fs.statSync(logoPath);
      db.prepare(`
        INSERT INTO media_assets (filename, original_name, mime_type, size_bytes, url, alt_ar, alt_fr, alt_en)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?)
      `).run(
        'logo-original.png',
        'logo-original.png',
        'image/png',
        stats.size,
        '/brand/logo-original.png',
        'الشعار الرسمي لفاطمة الفهرية ستور',
        'Logo officiel de Fatima Al Fihria Store',
        'Official FATIMA AL FIHRIA STORE logo'
      );
    }
  }
}
