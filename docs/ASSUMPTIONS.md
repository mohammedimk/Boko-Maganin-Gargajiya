# Assumptions and what the owner must supply

## Assumptions
* Working name "Maganin Gargajiya"; the supplied logo reads "Boko-Traditional-Medicine". Rename the site in Admin → Settings if you prefer the logo's name.
* Hausa is the default language (change in Settings). Hausa text, including the safety disclaimer, category names and message template, is a draft needing review by a competent Hausa speaker.
* Prices are in Nigerian naira, entered by the owner, shown as "seller-listed", and always subject to confirmation.
* One shared business WhatsApp number, with optional per-product override.
* Admin interface is English; one or a few trusted admins; Supabase free tier is assumed to start with (limits can change).
* Product `id` is a database UUID; the stable public reference is the `slug`.
* Demo data is invented placeholder content with neutral names ("Samfurin Gwaji" = "Sample product"); no plant is identified, no benefit/ingredient/dosage is stated.
* The Hausa/English list of "other names" per product is for search only.
* Fonts are system fonts (supports Hausa hooked letters ɓ ɗ ƙ ƴ on modern Android/iOS/Windows).

## You must supply before launch
1. Supabase project, environment variables on Vercel, first admin account.
2. Real business WhatsApp number (Settings) and contact details you want public.
3. Real products: Hausa names, verified English names (only if verified), prices, availability, descriptions you can support, photographs you have permission to use.
4. Verified regulatory information only where you checked the exact product (e.g. NAFDAC register). Otherwise leave blank.
5. Hausa review of all Hausa text.
6. Legal review of the Privacy notice and disclaimer for your business and for Nigerian law (data protection, product/advertising rules).
7. Decision on which categories/products are lawful to list. Delete DEMO records.
8. A custom domain (optional) and logo usage rights confirmation.
