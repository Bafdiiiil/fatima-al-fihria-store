import { useState } from 'react';
import { publicApi } from '../lib/api.js';
import { pickLocalized, useI18n } from '../lib/i18n.jsx';
import { buildWhatsAppUrl } from '../lib/whatsapp.js';
import { IconCheck, IconWhatsApp } from './Icons.jsx';

export function InquiryForm({
  serviceCategories = [],
  initialType = 'inquiry',
  initialCategory = '',
  initialService = '',
  idPrefix = 'inquiry',
}) {
  const { lang, t } = useI18n();
  const [form, setForm] = useState({
    type: initialType,
    full_name: '',
    phone: '',
    email: '',
    category_slug: initialCategory,
    service_name: initialService,
    preferred_contact: 'whatsapp',
    message: '',
    website: '', // honeypot
  });
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [successRef, setSuccessRef] = useState('');

  const update = (key, value) => setForm((prev) => ({ ...prev, [key]: value }));

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);
    try {
      const res = await publicApi.submitInquiry({
        ...form,
        preferred_lang: lang,
      });
      setSuccessRef(res.reference || 'FAF-OK');
    } catch (err) {
      const detailMsg = err.details?.[0]?.message;
      const isGeneric = !err.message || err.message.startsWith('Request failed (');
      setError(detailMsg || (isGeneric ? t.form.errorGeneric : err.message));
    } finally {
      setSubmitting(false);
    }
  };

  if (successRef) {
    const waSubject = [form.service_name, form.category_slug, `Ref: ${successRef}`]
      .filter(Boolean)
      .join(' — ');
    return (
      <div className="alert alert-success" role="status" id={`${idPrefix}-success`}>
        <IconCheck size={20} />
        <div>
          <strong>{t.form.successTitle}</strong>
          <p style={{ marginTop: '0.35rem' }}>
            {t.form.successRef}{' '}
            <code dir="ltr" style={{ fontWeight: 700 }}>
              {successRef}
            </code>
          </p>
          <p style={{ marginTop: '0.35rem', color: 'var(--ink-secondary)' }}>
            {t.form.successBody}
          </p>
          <div className="form-success-actions">
            <a
              href={buildWhatsAppUrl(lang, waSubject)}
              target="_blank"
              rel="noopener noreferrer"
              className="btn btn-whatsapp btn-sm"
            >
              <IconWhatsApp size={17} />
              <span>{t.form.openWaNow}</span>
            </a>
            <button
              type="button"
              className="btn btn-secondary btn-sm"
              onClick={() => {
                setSuccessRef('');
                setForm({
                  type: initialType,
                  full_name: '',
                  phone: '',
                  email: '',
                  category_slug: '',
                  service_name: '',
                  preferred_contact: 'whatsapp',
                  message: '',
                  website: '',
                });
              }}
            >
              {t.form.sendAnother}
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <form className="inquiry-form" onSubmit={handleSubmit} id={`${idPrefix}-form`} noValidate={false}>
      <div className="type-switch" role="group" aria-label="Request type">
        <button
          type="button"
          id={`${idPrefix}-type-inquiry`}
          className={form.type === 'inquiry' ? 'active' : ''}
          onClick={() => update('type', 'inquiry')}
        >
          {t.form.typeInquiry}
        </button>
        <button
          type="button"
          id={`${idPrefix}-type-request`}
          className={form.type === 'service_request' ? 'active' : ''}
          onClick={() => update('type', 'service_request')}
        >
          {t.form.typeRequest}
        </button>
      </div>

      {/* Anti-spam honeypot field */}
      <div className="hp-field" aria-hidden="true">
        <label htmlFor={`${idPrefix}-website`}>Website</label>
        <input
          id={`${idPrefix}-website`}
          name="website"
          type="text"
          tabIndex={-1}
          autoComplete="off"
          value={form.website}
          onChange={(e) => update('website', e.target.value)}
        />
      </div>

      <div className="form-row">
        <div className="field">
          <label htmlFor={`${idPrefix}-name`}>{t.form.fullName} *</label>
          <input
            id={`${idPrefix}-name`}
            type="text"
            required
            minLength={2}
            maxLength={120}
            placeholder={t.form.fullNamePh}
            value={form.full_name}
            onChange={(e) => update('full_name', e.target.value)}
          />
        </div>
        <div className="field">
          <label htmlFor={`${idPrefix}-phone`}>{t.form.phone} *</label>
          <input
            id={`${idPrefix}-phone`}
            type="tel"
            required
            dir="ltr"
            minLength={6}
            maxLength={30}
            placeholder={t.form.phonePh}
            value={form.phone}
            onChange={(e) => update('phone', e.target.value)}
          />
        </div>
      </div>

      <div className="form-row">
        <div className="field">
          <label htmlFor={`${idPrefix}-email`}>{t.form.email}</label>
          <input
            id={`${idPrefix}-email`}
            type="email"
            dir="ltr"
            placeholder={t.form.emailPh}
            value={form.email}
            onChange={(e) => update('email', e.target.value)}
          />
        </div>
        <div className="field">
          <label htmlFor={`${idPrefix}-preferred`}>{t.form.preferredContact}</label>
          <select
            id={`${idPrefix}-preferred`}
            value={form.preferred_contact}
            onChange={(e) => update('preferred_contact', e.target.value)}
          >
            <option value="whatsapp">{t.form.contactWa}</option>
            <option value="phone">{t.form.contactPhone}</option>
            <option value="email">{t.form.contactEmail}</option>
          </select>
        </div>
      </div>

      <div className="form-row">
        <div className="field">
          <label htmlFor={`${idPrefix}-category`}>{t.form.category}</label>
          <select
            id={`${idPrefix}-category`}
            value={form.category_slug}
            onChange={(e) => update('category_slug', e.target.value)}
          >
            <option value="">{t.form.chooseCategory}</option>
            {serviceCategories.map((cat) => (
              <option key={cat.id} value={cat.slug}>
                {pickLocalized(cat, 'name', lang)}
              </option>
            ))}
          </select>
        </div>
        <div className="field">
          <label htmlFor={`${idPrefix}-service`}>{t.form.serviceName}</label>
          <input
            id={`${idPrefix}-service`}
            type="text"
            maxLength={160}
            placeholder={t.form.serviceNamePh}
            value={form.service_name}
            onChange={(e) => update('service_name', e.target.value)}
          />
        </div>
      </div>

      <div className="field">
        <label htmlFor={`${idPrefix}-message`}>{t.form.message} *</label>
        <textarea
          id={`${idPrefix}-message`}
          required
          minLength={5}
          maxLength={2500}
          placeholder={t.form.messagePh}
          value={form.message}
          onChange={(e) => update('message', e.target.value)}
        />
      </div>

      {error && (
        <div className="alert alert-error" role="alert">
          <span>{error}</span>
        </div>
      )}

      <div>
        <button
          type="submit"
          className="btn btn-primary btn-lg"
          id={`${idPrefix}-submit`}
          disabled={submitting}
          style={{ width: '100%' }}
        >
          {submitting ? t.form.submitting : t.form.submit}
        </button>
      </div>
    </form>
  );
}
