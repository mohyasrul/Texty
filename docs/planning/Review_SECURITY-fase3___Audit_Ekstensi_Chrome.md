I have the following comments after thorough review of file. Implement the comments by following the instructions verbatim.

---
## Comment 1: Text expansion lacks sensitive form guards and can operate on login or payment-like fields.

Create a shared `isSensitiveField()` helper used by both `app/src/contents/expander.ts` and `app/src/contents/inline-search.tsx`. In `expander.ts`, call it before reading input or content-editable text. Extend the helper to skip password fields, one-time-code fields, credit-card/payment/autocomplete hints, login/sign-in/checkout/payment forms, and common sensitive domains. Consider removing `tel` from expandable input types unless the user explicitly enables it. Add `https://chromewebstore.google.com/*` and other non-supported store/browser pages to `exclude_matches`. Then update the privacy wording to say Texty processes typed text locally only to detect configured triggers and does not transmit it.

### Relevant Files
- f:\Projek\Texty\app\src\contents\expander.ts
- f:\Projek\Texty\app\src\contents\inline-search.tsx
- f:\Projek\Texty\web\src\app\[lang]\privacy-policy\page.tsx
- f:\Projek\Texty\app\STORE_LISTING.md
---

## Comment 2: Privacy policy, homepage, API base, support contact, and host permissions use inconsistent domains.

Choose one canonical production domain, preferably `https://texty.app`. In `app/package.json`, `app/src/services/license.ts`, `app/.env`, `app/STORE_LISTING.md`, `REVIEWER_NOTES.md`, `DEPLOYMENT.md`, and `web/src/lib/urls.ts`, replace mixed Vercel/Texty URLs with the canonical domain. Update `web/src/app/[lang]/privacy-policy/page.tsx` so the displayed website name and privacy contact match the Developer Dashboard contact. Keep a Vercel URL only as an internal deployment target, not as public listing metadata. Rebuild after changing `PLASMO_PUBLIC_API_BASE`.

### Relevant Files
- f:\Projek\Texty\app\package.json
- f:\Projek\Texty\app\.env
- f:\Projek\Texty\app\src\services\license.ts
- f:\Projek\Texty\app\STORE_LISTING.md
- f:\Projek\Texty\REVIEWER_NOTES.md
- f:\Projek\Texty\DEPLOYMENT.md
- f:\Projek\Texty\web\src\lib\urls.ts
- f:\Projek\Texty\web\src\app\[lang]\privacy-policy\page.tsx
---

## Comment 3: Manifest host permissions are broader than the implemented license API requires.

In `app/package.json`, keep only the production API origin actually used by `API_BASE`. Remove the alternate Vercel or Texty host after choosing the canonical domain. Remove wildcard entries such as `https://*.texty.app/*` unless an implemented endpoint genuinely runs on subdomains. Mirror the same reduction in `content_security_policy.extension_pages` under `connect-src`. Update `REVIEWER_NOTES.md` permission justification to exactly match the final hosts. Rebuild and inspect generated `build/chrome-mv3-prod/manifest.json` before upload.

### Relevant Files
- f:\Projek\Texty\app\package.json
- f:\Projek\Texty\app\src\services\license.ts
- f:\Projek\Texty\REVIEWER_NOTES.md
---

## Comment 4: Remote code posture is mostly good, but packaged build still needs a compiled artifact scan.

Before submission, run `npm ci`, `npm run typecheck`, `npm run lint`, `npm test`, `npm run build`, and `npm run package` from `app`. Inspect `build/chrome-mv3-prod/manifest.json` for `manifest_version: 3`, final permissions, `content_scripts`, CSP, icons, default locale, and connect-src. Search the built directory and ZIP contents for remote script URLs, `eval`, `new Function`, source maps, `.env`, `node_modules`, and unexpected source files. Add these checks to `app/.github/workflows/submit.yml` so the package fails before upload if forbidden artifacts appear.

### Relevant Files
- f:\Projek\Texty\app\package.json
- f:\Projek\Texty\app\.github\workflows\submit.yml
- f:\Projek\Texty\app\src\style.css
---