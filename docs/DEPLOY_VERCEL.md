# Deploy to Vercel (beginner guide)

The core site needs **no paid Vercel feature** (Hobby plan is for non-commercial use; check Vercel's terms and pricing — a business may need Pro, which is optional/paid and separate from the code).

1. **Install** Node.js LTS and Git.
2. **Run locally:** `npm install` then `npm run dev` (http://localhost:3000).
3. **Check:** `npm run lint`, `npm test`, `npm run build` — all must pass.
4. **GitHub:** create an empty repository at github.com (private is fine), then:
   ```bash
   git init
   git add .
   git commit -m "Initial commit"
   git branch -M main
   git remote add origin https://github.com/YOUR-NAME/maganin-gargajiya.git
   git push -u origin main
   ```
   `.env.local` is git-ignored — confirm it is **not** in the repository.
5. **Import:** vercel.com → *Add New… → Project* → choose the repository. Framework preset: **Next.js** (auto-detected). Leave build settings default.
6. **Environment variables** (Project → Settings → Environment Variables, for Production *and* Preview):
   | Name | Value |
   |---|---|
   | `NEXT_PUBLIC_SUPABASE_URL` | your Supabase Project URL |
   | `NEXT_PUBLIC_SUPABASE_ANON_KEY` | your Supabase anon public key |
   | `NEXT_PUBLIC_SITE_URL` | your live address, e.g. `https://your-project.vercel.app` (no trailing slash) |

   Do **not** add `SUPABASE_SERVICE_ROLE_KEY` — the website does not need it.
7. **Deploy.** Then open the live address and test: home, search (Hausa and English), language switch, a product page, the WhatsApp button (it must open the right chat with your text), `/admin/login`, add a product with a photo, publish it, and confirm it appears on the public catalogue.
8. **Supabase redirect/URL settings:** Authentication → URL Configuration → set *Site URL* to your live address.
9. **Redeploy:** product, photo and settings changes made in the admin need **no redeploy** — they live in Supabase. Redeploy only when code changes: `git push` and Vercel deploys automatically. If you change environment variables, redeploy from the Vercel dashboard (Deployments → ⋯ → Redeploy).
10. **Custom domain:** Vercel → Project → Settings → Domains → Add. Follow the DNS records Vercel shows at your domain registrar (usually an A record for the root and a CNAME for `www`). Update `NEXT_PUBLIC_SITE_URL` to the new domain and redeploy. Domain registration is a separate, paid service.

### Optional paid items (not required)
Custom domain registration · Vercel Pro · Supabase paid plan if you exceed free limits · a professional Hausa reviewer/translator.
