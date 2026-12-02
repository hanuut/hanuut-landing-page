# Reversible Hiding and Restoration Guide

## Scope and decisions

This PR implements reversible scope hiding under DEC-025 and DEC-026 R111. It does not delete legacy modules or routes. It also follows KI-SEC-02: no secrets or API/admin tokens are added by this change.

The current Abrid-only scope is:

- `ENABLE_LEGACY_ECOSYSTEM = false`
- `ENABLE_CAREERS = false`
- `ENABLE_BOT_PROXY = false`
- `ENABLE_LEGACY_ECOSYSTEM_META = false`
- `ENABLE_CAREERS_META = false`
- `ENABLE_HANUUT_302_REDIRECT` remains disabled unless Netlify is explicitly configured with the exact string `true`.

## Disabled routes

The following legacy routes redirect to `/` while legacy ecosystem scope is disabled:

- `/esuuq`
- `/explore/*`
- `/payment/*`
- `/partners*`
- `/myHanuut`
- `/my-hanuut-guide`
- `/links`
- `/restaurant`
- `/epicerie`
- `/boutique`
- `/blog*`
- `/product/*`
- `/shop/*`
- `/track*`
- `/:username*` shop/username fallback
- `/aurasLab*`
- `/@aurasLab*`

The following careers routes redirect to `/` while careers are disabled:

- `/careers`
- `/careers/:slug`

The kept routes are `/`, `/abridh`, `/abrid`, `/abridh/drive`, `/abrid/drive`, `/@abridh/drive`, `/privacy`, `/terms_and_conditions`, `/delete_account`, `/support`, and `/deeplink/*`. The `/deeplink/ad/:adId` route uses the generic deep-link fallback, not the legacy marketplace API page, while legacy ecosystem scope is disabled.

## Hidden UI sections

- The Hanuut/eSUUQ customer column is hidden.
- The My Hanuut partners column is hidden.
- The SEO directory/explore links are hidden.
- The careers link is hidden.
- The navbar uses the Abridh/Abrid logo and no longer shows eSUUQ, partners, or tracking drawer entries.
- The footer uses `src/assets/abridh_logo.webp`, Abridh mobility links, legal/support links, contact information, and Android/iOS links.
- The legacy ecosystem drawer and navbar entries remain in JSX behind feature flags.

## Disabled edge functions

- `bot-proxy` is disabled by `ENABLE_BOT_PROXY = false`.
- Its Netlify bindings for `@*`, `/shop/*`, `/blog/*`, `/deeplink/*`, `/aurasLab/*`, and `/aurasLab` are commented out.
- Legacy Auras Lab and ad meta/API branches are disabled by `ENABLE_LEGACY_ECOSYSTEM_META = false`.
- Careers meta/API branches are disabled by `ENABLE_CAREERS_META = false`.
- Active default metadata is Abrid-focused with `Abrid | Mobilité Quotidienne en Toute Sérénité`.

## Host redirect exemptions

The Netlify host redirect is active only for the exact hostnames `hanuut.com` and `www.hanuut.com` when `ENABLE_HANUUT_302_REDIRECT` is the exact string `true`.

These paths pass through without redirect:

- `/.well-known` and `/.well-known/*`
- `/privacy`, `/privacy/`, and `/privacy/*`
- `/terms_and_conditions` and `/terms_and_conditions/`
- `/delete_account` and `/delete_account/`
- `/deeplink` and `/deeplink/*`
- `/applink`, `/applink/*`, and `/applink.html`
- `/assetlinks.json`
- `/static/*`, `/assets/*`, `/locales/*`
- `/favicon.ico`, `/logoPic.png`, `/manifest.json`, `/asset-manifest.json`, `/robots.txt`
- Static asset extensions for JS, CSS, map, image, font, and JSON files

All other paths on `hanuut.com` or `www.hanuut.com` redirect with HTTP 302 to `https://abridh.hanuut.com` plus the original pathname and query string.

## Restoration steps

### Restore the legacy ecosystem

Set `src/config/siteScope.js` `ENABLE_LEGACY_ECOSYSTEM` to `true`, then enable the legacy UI routes and sections under the existing guarded JSX.

Also uncomment only the required legacy `bot-proxy` blocks in `netlify.toml`, set `ENABLE_BOT_PROXY = true` in `bot-proxy.js`, and set `ENABLE_LEGACY_ECOSYSTEM_META = true` in `handle-meta-tags.js`.

### Restore Careers

Set `ENABLE_CAREERS = true` in `src/config/siteScope.js`. Set `ENABLE_CAREERS_META = true` in `handle-meta-tags.js`. The careers routes and navbar/footer entries are preserved behind those flags.

### Restore eSUUQ

Set `ENABLE_LEGACY_ECOSYSTEM = true`, restore the customer footer/navbar entries, and uncomment the required `/shop/*`, `/@*`, and `/blog/*` edge bindings as applicable. Restore only the needed bot routes rather than all legacy routes at once.

### Restore My Hanuut

Set `ENABLE_LEGACY_ECOSYSTEM = true`, then verify `/partners*` routes and the partner navbar/footer columns are enabled. No partner modules were deleted.

### Restore Auras Lab

Set `ENABLE_LEGACY_ECOSYSTEM = true` and `ENABLE_LEGACY_ECOSYSTEM_META = true`. Uncomment `/aurasLab/*` and `/aurasLab` edge bindings in `netlify.toml`. Restore route and metadata branches already preserved in the source.

### Restore Blog

Set `ENABLE_LEGACY_ECOSYSTEM = true` and uncomment the `/blog/*` edge binding if bot metadata is required. The Blog routes and components remain unchanged.

### Roll back the hanuut.com redirect

Set `ENABLE_HANUUT_302_REDIRECT` to `false` or unset it in Netlify Environment Variables, then redeploy. The edge function immediately passes every host through via `context.next()` unless the exact value is `true`.

For a source-level rollback, remove or leave the host redirect binding in `netlify.toml`:

1. Set the Netlify environment variable to `false` or unset it.
2. Redeploy.
3. Verify `curl -I https://hanuut.com/` does not return an enforced Abridh 302.

## Pre-cutover Netlify checklist

1. Confirm `abridh.hanuut.com` exists as a domain alias and has an active HTTPS certificate.
2. Confirm `abrid.hanuut.com` exists as a domain alias and has an active HTTPS certificate.
3. Verify a Deploy Preview on `*.netlify.app` renders normally and does not redirect.
4. Verify `/privacy`, `/terms_and_conditions`, `/delete_account`, `/deeplink/*`, `/.well-known/*`, `/applink/*`, and static assets pass through.
5. Set `ENABLE_HANUUT_302_REDIRECT=true` exactly in Netlify Environment Variables.
6. Redeploy and verify:
   - `curl -I https://hanuut.com/`
   - `curl -I https://www.hanuut.com/esuuq`
   - `curl -I https://hanuut.com/abridh?lang=fr`
   - `curl -I https://hanuut.com/privacy`
   - `curl -I https://hanuut.com/.well-known/apple-app-site-association`
