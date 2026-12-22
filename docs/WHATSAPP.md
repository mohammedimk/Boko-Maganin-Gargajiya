# Changing the WhatsApp number and message

## Number (one place)
Admin → **Settings → Business WhatsApp number**.
* International format, **digits only**: country code + number, no `+`, no spaces, no dashes, no leading 0.
* Format example only (not a real number): `2348012345678`.
* Use the **Test this link in WhatsApp** link on the Settings page, then press Save.

A single product can use a different number: product form → *WhatsApp number override*.

If no valid number is set, WhatsApp buttons are **disabled** (a setup warning shows in development; visitors see "unavailable" in production). A broken link is never generated.

## Message template
Settings → *Message template (English / Hausa)*. Leave empty to use the built-in defaults. Placeholders:
* `{product}` Hausa product name · `{ref}` product reference (slug) · `{url}` product page link (needs `NEXT_PUBLIC_SITE_URL`)

Default (English):
```
Hello, I found {product} on your website. Please confirm its current price, availability, product details and how I can place an order.
Reference: {ref}
{url}
```
Rules: keep it short (max 600 characters), **never ask visitors for health details**, do not add medical claims.

The visitor must review and press **send** in WhatsApp. The site never claims a message was sent, and clicking does not create an order or payment.

Defaults live in `src/lib/whatsapp.ts` (`DEFAULT_TEMPLATES`) if you want to change the wording for everyone in code.
