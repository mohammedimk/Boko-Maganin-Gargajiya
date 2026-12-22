# Android app

The website is server-rendered and talks to Supabase, so it cannot be copied into an app as static files. Every Android option below therefore **loads your live website** (deploy to Vercel first). Products, prices, photos and settings you change in the admin appear in the app immediately; you never need to rebuild the app for content changes.

Deploy the site first (docs/DEPLOY_VERCEL.md) and note its https address.

## Option 1 — Install as an app (PWA): no build, works today
The site now ships a web-app manifest, icons and a small service worker.
1. On an Android phone open your live site in **Chrome**.
2. Menu (⋮) → **Install app** (or **Add to Home screen**).
3. It gets a home-screen icon and opens full-screen without the browser bar. If there is no internet it shows a friendly offline page.

## Option 2 — A real .apk / .aab without coding: PWABuilder
1. Go to **pwabuilder.com**, enter your live site address, press **Start**.
2. Choose **Package for stores → Android**, fill in the package ID (e.g. `ng.yourname.maganingargajiya`) and your details, then **Generate**.
3. Download the zip. It contains a signed `.apk` for testing, an `.aab` for Google Play and your signing key. **Keep the signing key safe and private** — you need it for every future update.
4. Copy the SHA-256 fingerprint PWABuilder shows into a file `public/.well-known/assetlinks.json` (it gives you the exact content), push to GitHub so Vercel redeploys. This removes the browser address bar inside the app (Trusted Web Activity).

## Option 3 — Capacitor project (Android Studio) in `android-app/`
Use this if you want a native project you can customise.
1. Install **Node.js LTS**, **Android Studio** (includes the Android SDK and Java) from developer.android.com/studio.
2. Edit `android-app/capacitor.config.json`:
   * `appId` → a unique id you own, e.g. `ng.yourname.maganingargajiya` (cannot change after publishing)
   * `server.url` and `allowNavigation[0]` → your live https address (no trailing slash)
3. In PowerShell:
   ```powershell
   cd android-app
   npm install
   npx cap add android
   npm run assets      # creates launcher icons and splash from android-app/assets
   npx cap sync android
   npx cap open android
   ```
4. In Android Studio wait for Gradle to finish, plug in a phone with USB debugging (or start an emulator) and press **Run ▶**.
5. **Release build:** Build → *Generate Signed Bundle / APK* → *Android App Bundle* → create a keystore (back it up; losing it means you cannot update the app) → build `release`.

### WhatsApp inside the app
WhatsApp buttons open `https://wa.me/...` in a new tab, which Android hands to the WhatsApp app. Test this on a real phone.

## Publishing on Google Play
* A Google Play developer account (one-time registration fee — check current price).
* Store listing: app name, descriptions (Hausa + English), screenshots, icon 512×512, privacy-policy URL (use `/privacy` on your site), content rating, and the "Data safety" form (the app collects no accounts or personal data; hosting logs may exist — answer honestly).
* **Health-related policy:** Google Play restricts misleading health claims and unapproved health products. Keep the app listing free of any cure/treatment claims, keep the disclaimer visible, and make sure every product you list is lawful. A catalogue that just loads a website may also be rejected as a "minimum functionality" app; Option 2 (Trusted Web Activity) is usually better accepted than a bare web view.
* Updates: content changes need no update. Only changing the app id, icon or native settings needs a new build.

## Limits
* The app needs internet (only an offline notice is cached).
* iOS is not covered here (needs a Mac and an Apple developer account).
* I could not build or run an Android package in my environment (no Android SDK), so Options 2 and 3 are untested — follow the steps and tell me the exact error if one appears.
