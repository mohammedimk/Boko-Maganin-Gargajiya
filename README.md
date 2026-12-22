# Maganin Gargajiya — Hausa/English product catalogue with WhatsApp enquiry

A public catalogue where visitors search traditional products by **Hausa or English names**, open a product and **enquire on WhatsApp**. No visitor accounts, no checkout, no payments. The owner manages everything in a secure **admin dashboard**.

* **Stack:** Next.js 15 (App Router) · TypeScript · Tailwind CSS 3 · Supabase (Postgres, Auth, Storage) · Vercel
* **Brand:** uses the supplied *Boko-Traditional-Medicine* logo (`public/brand/`). The site *name* shown in the header is configurable (Admin → Settings).
* **This site is a catalogue and enquiry channel, not a healthcare provider.** Read `docs/LAUNCH_CHECKLIST.md` before going live.

## What is included

| Area | Details |
|---|---|
| Public pages | Home, Catalogue (live search/filter/sort), Product detail, About, Safety & disclaimer, Contact, Privacy, 404, error + loading states |
| Languages | Hausa / English switch (cookie), default configurable in Settings. Hausa names stay searchable in both. Hooked letters fold (`ƙwaya` = `kwaya`) |
| WhatsApp | `https://wa.me/{number}?text={encoded message}`; per-product override; site-wide button; disabled (never broken) if no number |
| Admin | `/admin/login`, overview + audit log, product table (search/filter/sort/pagination), add/edit form, image upload, publish/unpublish, in/out of stock, delete with confirmation, categories, settings, CSV/JSON export |
| Security | Supabase Auth + `admins` allow-list, server-side checks on every admin page/action/route, Row Level Security on all tables, Storage policies, no service-role key in the app |
| Quality | 59 automated tests, lint, type-check, production build |

## Architecture

```
Browser ──> Next.js on Vercel ──(anon key + user session, RLS enforced)──> Supabase
                                                                         ├─ Postgres: products, categories, settings, admins, audit_log
                                                                         ├─ Auth: admin sign-in only (sign-ups disabled)
                                                                         └─ Storage: public-read bucket "product-images", admin-only writes
```
* Public pages read **published** rows through the anonymous key. Row Level Security makes anything else invisible.
* Admin pages/actions run **as the signed-in user**; the database itself rejects non-admins. The service-role key is **not used by the web app** (only by the optional local `npm run seed` script).
* If Supabase variables are missing, the site runs in **demo mode** from `data/products.sample.json` (yellow banner) so you can preview immediately.

## File tree

```
├── README.md  .env.example  package.json  next.config.mjs  tailwind.config.ts  tsconfig.json  vitest.config.ts
├── data/            products.sample.json (DEMO)  product.template.json (blank record)
├── docs/            DEPLOY_VERCEL.md  PHOTOS.md  WHATSAPP.md  LAUNCH_CHECKLIST.md  ASSUMPTIONS.md  BACKUP.md  ADMIN_USERS.md  ANDROID.md
├── public/          brand/ (logo)  demo/placeholder-product.svg  favicon.ico  icon.png  og-image.jpg
├── android-app/     Capacitor wrapper config for an Android app (see docs/ANDROID.md)
├── scripts/seed.mjs                    import products from JSON (service role, local only)
├── supabase/
│   ├── migrations/  001_schema.sql  002_rls_and_storage.sql  003_seed_reference.sql  004_make_admin_TEMPLATE.sql
│   └── seed.sql                        optional DEMO products (generated from data/products.sample.json)
├── src/
│   ├── config/site.ts                  fallback defaults, upload limits
│   ├── middleware.ts                   gates /admin/*
│   ├── lib/   data.ts search.ts whatsapp.ts links.ts i18n.ts content.ts validation.ts admin.ts mappers.ts text.ts images.ts types.ts supabase/*
│   ├── components/   Header Footer ProductCard CatalogueClient WhatsAppButton Disclaimer … admin/{ProductForm,RowActions,SettingsForm,CategoryManager}
│   └── app/
│       ├── (public)/   page, catalogue, products/[slug], about, safety, contact, privacy, error
│       ├── admin/      login, (panel)/{dashboard,products,categories,settings,export}, export/download, actions.ts
│       └── not-found.tsx  sitemap.ts  robots.ts  layout.tsx  globals.css
└── tests/           search, whatsapp, validation, content (+ fixtures)
```

## 1. Install tools
1. Install **Node.js LTS** (v20 or newer) from nodejs.org and **Git** from git-scm.com.
2. Check: `node -v` and `git --version`.

## 2. Run locally (demo mode, no Supabase needed)
```bash
npm install
npm run dev          # open http://localhost:3000
```
You will see the demo catalogue and a yellow "Demo mode" banner. WhatsApp buttons are disabled until a number is configured (step 3).

## 3. Create the Supabase backend (needed for the admin dashboard and persistence)
Free-tier limits and pricing **change**; check https://supabase.com/pricing before launch. Free projects have limits on database size, storage, bandwidth and may be **paused after a period of inactivity**; heavy use may eventually need a paid plan. Vercel's disk is **not** persistent, which is why data and photos live in Supabase.

1. Create an account and a **New project** at supabase.com. Save the database password.
2. **SQL Editor → New query**: paste and run, in order: `supabase/migrations/001_schema.sql`, `002_rls_and_storage.sql`, `003_seed_reference.sql`.
3. (Optional) run `supabase/seed.sql` to load the 8 DEMO products.
4. **Project Settings → API**: copy the *Project URL* and the *anon public* key.
5. **Authentication → Sign In / Providers**: turn **OFF** "Allow new users to sign up". (Even if left on, nobody is an admin unless listed in `public.admins`.)
6. **Authentication → Users → Add user → Create new user**: owner's email + strong password, tick *Auto Confirm User*.
7. Run `supabase/migrations/004_make_admin_TEMPLATE.sql` with that email filled in. More admins: see `docs/ADMIN_USERS.md`.
8. Copy `.env.example` to `.env.local` and fill in:
```
NEXT_PUBLIC_SUPABASE_URL=https://xxxx.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=...anon public key...
NEXT_PUBLIC_SITE_URL=http://localhost:3000
```
9. Restart `npm run dev`, open **http://localhost:3000/admin/login**, sign in, go to **Settings** and enter the **WhatsApp number** (see below).

`SUPABASE_SERVICE_ROLE_KEY` is only for `npm run seed` on your own computer. **Never** put it in Vercel, in client code or in Git.

## 4. The WhatsApp number — one place
**Admin → Settings → Business WhatsApp number**, international format, digits only, no `+`, spaces or leading 0 (example format only: `2348012345678`). Details and message templates: `docs/WHATSAPP.md`. Nothing is hard-coded; `src/config/site.ts` only holds empty fallbacks.

## 5. Managing content
* **Add a product:** Admin → Products → Add new product → fill Hausa name, optional English name, category, descriptions, price, availability, upload photo → tick **Published** → Create. It appears on the public site immediately — **no code change or redeploy**.
* **Edit / unpublish / out of stock / delete:** Admin → Products (delete asks for confirmation).
* **Replace the demo data:** filter Products by *Demo records* and delete or overwrite them; untick *DEMO* on real products.
* **Bulk import:** copy `data/product.template.json`, fill records, run `npm run seed -- data/my-products.json` (needs the service-role key in `.env.local`).
* **Photos:** `docs/PHOTOS.md`.  **Backup:** `docs/BACKUP.md`.

## 6. Quality checks
```bash
npm run lint        # ESLint
npm run typecheck   # TypeScript
npm test            # Vitest: search, filters, WhatsApp URLs, validation, translations, demo-data safety
npm run build       # production build
```

## 7. Deploy
`docs/DEPLOY_VERCEL.md` (GitHub → Vercel import → env vars → deploy → custom domain).

## 8. Android app
The site is an installable PWA, and `docs/ANDROID.md` explains how to make an `.apk`/`.aab` (PWABuilder or the Capacitor project in `android-app/`).

## Dependencies
`next`, `react`, `react-dom` (framework) · `@supabase/supabase-js`, `@supabase/ssr` (database/auth/storage with cookie sessions) · `zod` (input validation) · `lucide-react` (icons). Dev: `typescript`, `tailwindcss`, `postcss`, `autoprefixer`, `eslint`, `eslint-config-next`, `vitest`. Versions are pinned by range in `package.json` and `package-lock.json`.

## Security notes
* No customer accounts, no sign-up page. Admin = Supabase Auth user **and** a row in `public.admins`.
* Each admin page, server action and route re-checks the admin role server-side; RLS and Storage policies enforce it again in the database. `middleware.ts` adds an early redirect.
* Uploaded images: type allow-list (JPEG/PNG/WebP), magic-byte check, 3 MB cap (also enforced by the bucket), random file names.
* Internal verification notes live in a separate admin-only table, never exposed publicly.
* CSV export neutralises spreadsheet formula injection. Security headers are set in `next.config.mjs`.
* Public bucket note: image URLs of **unpublished** products are unguessable (random names) but not secret.
* Admin login has no extra rate-limiting beyond Supabase Auth's built-in limits; enable CAPTCHA/MFA in Supabase if desired.

## Known limitations
* Hausa text is a careful draft — **have a competent Hausa speaker review it** (UI, disclaimer, category names, message templates) before launch.
* The admin interface is in English.
* The public catalogue loads all published products and filters in the browser — ideal for hundreds, not tens of thousands, of products.
* Orphaned photos can remain if an admin closes the form after uploading without saving (rare; remove in Supabase → Storage).
