# Launch checklist

## A. Content review (every product)
- [ ] Product is lawful to sell and list in Nigeria; no prohibited, endangered-species or controlled items.
- [ ] No claim that it treats, cures, prevents or relieves any disease or condition (diabetes, hypertension, fertility, cancer, HIV, etc.). No "guaranteed", "no side effects", "100% safe", "miracle".
- [ ] No dosage, preparation, route-of-administration or safety instructions that the owner cannot support.
- [ ] No tell-visitors-to-stop-medicine wording anywhere.
- [ ] English name filled only if verified; ingredients only if supplied and verified; "Not provided" is shown otherwise.
- [ ] Regulatory/NAFDAC text only after checking the exact product and number against the official register; evidence recorded in the private note.
- [ ] Price, availability and seller details confirmed with the seller; price is clearly "seller-listed".
- [ ] Photo is the real product and you have permission (docs/PHOTOS.md). No identifiable person without consent.
- [ ] Alternate names/keywords contain names and spellings only, not claims.
- [ ] DEMO records deleted or replaced; "DEMO" untick on real products.

## B. Safety & legal
- [ ] Disclaimer visible on product pages, footer and /safety, in Hausa and English.
- [ ] Hausa text reviewed by a competent Hausa speaker.
- [ ] Privacy notice checked against your real practices and applicable law.
- [ ] You have a process to handle reports (contact page / product "Report this listing") and remove listings quickly.

## C. Technical
- [ ] `npm run lint`, `npm run typecheck`, `npm test`, `npm run build` pass.
- [ ] Supabase: migrations 001–003 run, sign-ups **off**, only intended users in `public.admins`.
- [ ] RLS check: in a private browser window, `/admin/dashboard` redirects to login; `/admin/export/download` returns 401.
- [ ] Vercel env vars set; **no** service-role key on Vercel; `.env.local` not in Git.
- [ ] `NEXT_PUBLIC_SITE_URL` = live address; Supabase *Site URL* updated.
- [ ] Upload a photo, publish, edit, unpublish, mark out of stock, delete — all work; data still present after a redeploy.
- [ ] Backup exported once (docs/BACKUP.md).

## D. WhatsApp testing
- [ ] Number saved in Settings in international digits-only format.
- [ ] On an Android phone and a desktop: tap "Book/Enquire on WhatsApp" — correct chat opens with the Hausa message (Hausa mode) and English message (English mode); product name, reference and link are right; special characters (ɗ ƙ ɓ) display correctly.
- [ ] You must press send yourself; no text asks for health details.
- [ ] Product with a different override number opens that number.
- [ ] Site-wide floating WhatsApp button and Contact page buttons work.

## E. Mobile and accessibility
- [ ] Test at 360×640, 390×844 and a 768 px tablet and desktop; no sideways scrolling.
- [ ] Keyboard only: skip link, menu, search, filters, language switch, delete dialog all usable; focus ring visible.
- [ ] Availability and warnings readable without colour (icons + words).
- [ ] Screen reader: images have alt text; form fields have labels.
- [ ] Page speed acceptable on mobile data; photos compressed.

## F. After launch
- [ ] Review the audit log weekly; export backups; re-check regulatory statements periodically; review Supabase quota/pricing.
