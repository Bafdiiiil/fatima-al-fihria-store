# FATIMA AL FIHRIA STORE — Project Rules for AI Assistants

This file records the store owner's approved rules. Follow them in every future change. If a request conflicts with these rules, flag the conflict instead of silently breaking them.

## Brand identity (official, do not alter)
- Official logo file: `brand-assets/logo-original.png` (identical copies in `public/brand/logo-original.png` and `public/favicon.png`). Never regenerate, redraw, recolor, or stretch it.
- Official color palette: `#F96938` `#B04803` `#6E2C00` `#76401A` `#EEA36A` `#FCCF8D` `#FAE5D3`.

## Hard rules
1. **No prices anywhere.** No price fields in the admin panel, no amounts on pages, no tariffs. Prices are discussed only privately (e.g. WhatsApp).
2. **No invented information.** Never add fictional store photos, products, addresses, opening hours, reviews/testimonials, or ratings. The catalog stays empty until the owner adds real products with real photos via the admin panel.
3. **Real contact channels only:** WhatsApp `+212 669-120680` and the contact/inquiry forms. No invented email addresses or map locations.
4. **Trilingual site:** Arabic (default, RTL), French, English (LTR). Every user-facing string must exist in all three languages; never mix languages within a page.
5. **Scheduling/hours:** do not claim opening hours until the owner confirms them.

## Technical notes
- Stack: React + Vite frontend in `src/`, Express + built-in `node:sqlite` in `server/`. Node >= 22.5 required.
- Build: `npm run build`; syntax check: `npm run check`. Never deploy or publish without the owner's explicit approval.
- Secrets live only in `.env` (never commit it). Behind a reverse proxy set `TRUST_PROXY=1` so rate limiting uses the real visitor IP.
- Media: admin-uploaded images go to `uploads/`; the official logo under `/brand/` is protected from deletion in the admin UI. Eight service photos were taken from the store's official Instagram profile with the owner's permission (2026-12-22) and stored in `uploads/` (`svc-*.jpg`); only ever add photos that really belong to the store.

## Open items awaiting owner confirmation
- Instagram handle confirmed from the live profile: `@fatima_alfihria_store` (already used everywhere on the site; the flyer variant `fatima_al_fihriya_store` was a typo).
- Real store address/hours (none displayed until confirmed).
- Production domain and deployment hosting (none connected yet).
