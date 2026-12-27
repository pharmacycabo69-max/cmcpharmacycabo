@AGENTS.md

# CMC Pharmacy Cabo — rules for agents

This repository is **public**. Never commit team records, license numbers of individuals, internal costs/margins,
patient or insurance data, competitor research or business strategy. Those live outside the repo.

## Business facts (owner-confirmed, Prompt Maestro V3.1, 24 Nov 2026)
- Brand: CMC Pharmacy Cabo is the delivery & concierge service of **RMC Pharmacy** (5 stores, `content/locations.json`).
- **Delivery hours: 8:00 am – 11:30 pm every day** (owner, 2026-12-04; `SITE.deliveryHours`). Stores (owner, 2026-12-07: hours = each Google Business Profile, read 2026-12-07): Plaza Gali 8–20, Plaza Embarcadero 9–18, Mercado Marina 24 hours, Celeste 9–21, Ocean 8–20 (`content/locations.json`).
  Never advertise 24/7, "any hour", overnight or immediate availability.
- **Free delivery on orders of $99+** (owner, 2026-12-07) (`SITE.freeDeliveryFrom`); smaller orders: fee confirmed with the total.
- **IV therapy (USD, taxes included):** at hotel/villa $159, Multivitamin $189, NAD+ $279; in clinic $129 /
  Multivitamin $154 / NAD+ $279; groups of 3+ $139 per person. **Direct pay (owner, 2026-12-07):** the online IV booking charges the full price by card at booking plus an optional tip (0/10/15/20 % or other, 15 % pre-selected); 100% refund if we cannot attend. The team gets the full request by email before payment (`/api/iv-therapy/checkout`); if that email fails nothing is charged. Stripe gets only folio, brand `cmc`, type and amounts. Webhook `/api/stripe-webhook` events: checkout.session.completed, checkout.session.async_payment_succeeded, checkout.session.async_payment_failed, charge.refunded. Env: STRIPE_SECRET_KEY, STRIPE_WEBHOOK_SECRET, RESEND_API_KEY, NOTIFY_EMAIL, NOTIFY_FROM. High-dose vitamin C,
  iron and custom drips are not sold until medically validated (`lib/ivtherapy.ts`).
- Clinic (Cabo Walk-In Clinic): every day 9:00–23:00, as on its Google profile (owner, 2026-12-07). Not an emergency service: always point emergencies to **911**.
- **Main line, calls and WhatsApp: +52 624 318 6477** → `SITE.phone`, `SITE.whatsapp` (owner, 26 Dec 2026). **Emergencies and complaints: +52 624 226 1023** → `SITE.helpPhone`, on every page footer. +52 624 267 3177 is no longer published.
- International insurance (US & Canada) accepted **subject to verification**: use `INSURANCE` in `lib/site.ts` /
  `components/InsuranceNotice.tsx`. Never promise coverage, direct billing or reimbursement; never accept Mexican
  national insurance; never collect policy documents through the website.

## Bookings and payments (published 2026-12-08)
- Catalog of bookable services: `lib/booking.ts` (zones CSL/SJD/Corridor, places, doctor services, `PAYABLE`).
  Prices only from `lib/team.ts` (`MEDICAL_PRICES`) and `lib/ivtherapy.ts` (`ivPrice(drip, "mobile" | "clinic")`).
- **Direct pay (owner, 2026-12-08, same as Cabo Walk-In Clinic):** IV at the client's location (`/api/iv-therapy/checkout`,
  optional tip), doctor at the hotel/villa/home, clinic visit and IV in clinic (`/api/book/request`, no tip) are paid 100 %
  by card when booking → `/book/paid`. Team email first (folio, details), then Stripe Checkout; the Stripe webhook already
  connected to the account records the payment. 100 % refund if we cannot attend. No new env vars: production already has
  `STRIPE_SECRET_KEY` and `STRIPE_WEBHOOK_SECRET`. Preview has no Stripe key: `npm test` simulates booking → Checkout →
  webhook against the real handlers (`tests/direct-pay.test.ts`, mocked Stripe and fetch).
- Video stays a request (`/book/received`, nothing charged). `/staff/pay-link` + `/pay` (env `STAFF_KEY`,
  `PAY_LINK_SECRET`) remain only for lab/imaging quotes and are off until those vars exist. Never call a request
  "attended" because a message was generated.
- **Video consultations cannot be paid online** until Stripe confirms telemedicine is allowed: env `CMC_PAY_VIDEO=1`.
- Idempotency: folio derived from a per-form nonce; Resend `Idempotency-Key` on every team email; Stripe
  `idempotencyKey` per folio; webhook emails once per Checkout Session. One paid booking = one email record.
- Mobile IV: 1–2 people pay online (same drip, list price each, `people` field); 3+ use the owner group rate (`IV_GROUP`) and are
  confirmed on WhatsApp before any payment. Area, place and people chosen on `/iv-therapy` travel in `lib/ivstart.ts`.
- Visit channel (`lib/source.ts`): a label such as `organic/google` goes with the booking to the team email and Stripe
  metadata (`src`). Never search words, referrers or click ids.
- Pharmacy requests (`/request`) accept a typed list; still nothing is charged. RMC store links: `lib/rmc.ts`.
- Stripe metadata: folio, brand `cmc`, generic kind/service id, zone, slot and amounts only. Never names, notes,
  symptoms, drips or medicines.
- Analytics (`lib/track.ts`): begin_booking, booking_request_sent, begin_checkout, medical_payment_confirmed,
  pharmacy_request_sent with allow-listed generic params. Never personal, clinical, product or search data.
- The pharmacy cart (`/request`) registers the request (`/api/pharmacy/request`, email) and opens WhatsApp. It never
  opens a medical checkout; the pharmacist confirms stock, Rx, total and ETA before any charge. Never invent stock.
- Private pages (`/pay`, `/book/*`, `/staff/*`, `/api/*`) are noindex and disallowed in robots.

## SEO rules
- Never remove or rename URLs that get traffic; retire with a 301 to the closest equivalent (`next.config.ts`).
- Redirect patterns: never use `.+` after a hyphen that can match the destination (loops); use `[^-].*`.
- One canonical per page; internal search and filters (`?q=`, `?sort=`) stay noindex/disallowed.
- Area content goes into sections with anchors on the service pages (`#cabo-san-lucas`, `#san-jose-del-cabo`,
  `#tourist-corridor`), not new near-duplicate URLs. No fictitious locations; the doctor and nurses travel.
- Never invent rankings, reviews, partnerships with hotels or availability.

## Do not publish without owner approval
- Any price change, new IV formula or checkout change (`lib/ivtherapy.ts`, Stripe).
- COFEPRIS/LegitScript seals, Google ratings (`SITE.rating` stays `null`), testimonials, delivery times.
- Clinical content without a named reviewing physician.

## Medical team visibility (master data §3.1)
The aesthetic-medicine lead may only be named (name only) inside an aesthetics section on this brand. Never publish
any professional's license number, university, detailed title, photo, biography or sanitary role on this site
(HTML, JSON-LD, metadata, feeds, bot texts) unless the owner's private MEDICAL_TEAM file allows it for this brand.
Team records live outside this public repository; do not copy them here.

## Prescription medicines
`isRx()` / `isControlled()` in `lib/products.ts` gate ordering: Rx products ask for a prescription on WhatsApp and
link to `/doctor-consultation`. Do not add restricted-medicine keywords to ads.

## Workflow
- Work on a branch, push it, let Vercel build the preview; merge to `main` only with the owner's explicit OK.
- The local index cannot hold some WordPress mirror paths with `?` (Windows): commit with plumbing
  (hash-object/mktree/commit-tree) touching only the intended files; never `git add -A`/`commit -a`.
- Imported page copy is rewritten at load time in `lib/content.ts` (`deClaim`) — edit rules there, not the JSON.
