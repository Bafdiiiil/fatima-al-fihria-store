import { z } from 'zod';

const safeText = (max = 2000) => z.string().trim().max(max);
const safeUrl = z
  .string()
  .trim()
  .max(500)
  .refine(
    (val) =>
      val === '' ||
      val.startsWith('/') ||
      val.startsWith('https://') ||
      val.startsWith('http://'),
    'URL must be relative or use http(s)'
  );

export const inquirySchema = z.object({
  type: z.enum(['inquiry', 'service_request']).default('inquiry'),
  full_name: z.string().trim().min(2, 'Please provide your name').max(120),
  phone: z
    .string()
    .trim()
    .min(6, 'Please provide a valid phone or WhatsApp number')
    .max(30)
    .regex(/^[+\d\s()-]{6,30}$/, 'Invalid phone format'),
  email: z.string().trim().email('Invalid email').or(z.literal('')).default(''),
  category_slug: safeText(60).default(''),
  service_name: safeText(160).default(''),
  preferred_lang: z.enum(['ar', 'fr', 'en']).default('ar'),
  preferred_contact: z.enum(['whatsapp', 'phone', 'email']).default('whatsapp'),
  message: z.string().trim().min(5, 'Please describe your request').max(2500),
  // Honeypot anti-spam field — must stay empty
  website: z.string().max(200).optional(),
});

export const loginSchema = z.object({
  email: z.string().trim().email().max(180),
  password: z.string().min(1).max(200),
});

export const changePasswordSchema = z.object({
  current_password: z.string().min(1).max(200),
  new_password: z.string().min(8, 'Password must be at least 8 characters').max(200),
});

export const serviceCategorySchema = z.object({
  slug: z.string().trim().min(2).max(60).regex(/^[a-z0-9-]+$/),
  icon: z.enum(['printer', 'palette', 'laptop', 'books', 'book', 'notebook', 'pen', 'layers', 'sparkles']).default('printer'),
  name_ar: z.string().trim().min(1).max(120),
  name_fr: z.string().trim().min(1).max(120),
  name_en: z.string().trim().min(1).max(120),
  summary_ar: safeText(600).default(''),
  summary_fr: safeText(600).default(''),
  summary_en: safeText(600).default(''),
  sort_order: z.coerce.number().int().min(0).max(999).default(0),
  is_active: z.coerce.number().int().min(0).max(1).default(1),
});

export const serviceSchema = z.object({
  category_id: z.coerce.number().int().positive(),
  title_ar: z.string().trim().min(1).max(160),
  title_fr: z.string().trim().min(1).max(160),
  title_en: z.string().trim().min(1).max(160),
  desc_ar: safeText(1200).default(''),
  desc_fr: safeText(1200).default(''),
  desc_en: safeText(1200).default(''),
  image_url: safeUrl.optional().nullable(),
  is_featured: z.coerce.number().int().min(0).max(1).default(0),
  is_active: z.coerce.number().int().min(0).max(1).default(1),
  sort_order: z.coerce.number().int().min(0).max(999).default(0),
});

export const productCategorySchema = z.object({
  slug: z.string().trim().min(2).max(60).regex(/^[a-z0-9-]+$/),
  icon: z.enum(['book', 'notebook', 'pen', 'layers', 'books', 'printer', 'palette', 'laptop']).default('book'),
  image_url: safeUrl.optional().nullable(),
  name_ar: z.string().trim().min(1).max(120),
  name_fr: z.string().trim().min(1).max(120),
  name_en: z.string().trim().min(1).max(120),
  desc_ar: safeText(800).default(''),
  desc_fr: safeText(800).default(''),
  desc_en: safeText(800).default(''),
  sort_order: z.coerce.number().int().min(0).max(999).default(0),
  is_active: z.coerce.number().int().min(0).max(1).default(1),
});

// Intentionally NO price field!
export const productSchema = z.object({
  category_id: z.coerce.number().int().positive(),
  name_ar: z.string().trim().min(1).max(160),
  name_fr: z.string().trim().min(1).max(160),
  name_en: z.string().trim().min(1).max(160),
  desc_ar: safeText(1200).default(''),
  desc_fr: safeText(1200).default(''),
  desc_en: safeText(1200).default(''),
  image_url: safeUrl.optional().nullable(),
  availability_note_ar: safeText(200).default(''),
  availability_note_fr: safeText(200).default(''),
  availability_note_en: safeText(200).default(''),
  is_active: z.coerce.number().int().min(0).max(1).default(1),
  sort_order: z.coerce.number().int().min(0).max(999).default(0),
});

export const siteContentUpdateSchema = z.object({
  items: z
    .array(
      z.object({
        key: z.string().trim().min(1).max(80).regex(/^[a-z0-9_]+$/),
        ar: safeText(2000),
        fr: safeText(2000),
        en: safeText(2000),
      })
    )
    .min(1)
    .max(100),
});

export const bannerSchema = z.object({
  style: z.enum(['warm', 'espresso', 'soft']).default('warm'),
  text_ar: z.string().trim().min(1).max(300),
  text_fr: z.string().trim().min(1).max(300),
  text_en: z.string().trim().min(1).max(300),
  cta_ar: safeText(60).default(''),
  cta_fr: safeText(60).default(''),
  cta_en: safeText(60).default(''),
  cta_url: safeUrl.default(''),
  is_active: z.coerce.number().int().min(0).max(1).default(1),
  sort_order: z.coerce.number().int().min(0).max(999).default(0),
});

export const inquiryUpdateSchema = z.object({
  status: z.enum(['new', 'in_progress', 'completed', 'archived']),
  admin_notes: safeText(2000).default(''),
});

export const mediaAltSchema = z.object({
  alt_ar: safeText(240).default(''),
  alt_fr: safeText(240).default(''),
  alt_en: safeText(240).default(''),
});
