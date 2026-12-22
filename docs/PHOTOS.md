# Product photographs

## Adding a photo
Admin → Products → open (or add) a product → **Product photograph → Upload**. Choose a JPEG, PNG or WebP. The browser shrinks it (max 1200 px, WebP) before upload; the server re-checks the file type by content and rejects files over 3 MB. A preview appears; press **Save** to attach it. **Replace** uploads a new one (the old file is deleted on save). **Remove photograph** clears it.

Photos are stored in Supabase Storage (bucket `product-images`), so they survive Vercel redeployments.

## Good photos
Square or near-square, plain background, good light, the actual product being sold, no text overlays, no health claims in the image. Check your own product, not a stock picture of a different item.

## Permission — before you upload
Only upload photographs that:
1. **you took yourself** of the real product, or
2. a photographer/seller **gave you written permission** (message or email is fine; keep it) to use on this website, or
3. carry a licence that allows commercial use with the attribution you are willing to give.

Do **not** copy images from Google, social media, other shops or WhatsApp statuses without permission. Do not show identifiable people without their consent. Keep a simple record: product, who took the photo, date, permission evidence.

## Replacing the demo placeholder
Demo products use `public/demo/placeholder-product.svg`. When you upload a real photo it replaces the placeholder automatically. Products with no photo show the placeholder with the alt text "Placeholder image…".
