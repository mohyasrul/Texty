# Changelog

All notable changes to Texty will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.0.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [1.0.0] - 2026-05-14

### Changed
- **Breaking**: Version bumped to 1.0.0 for Chrome Web Store submission
- Tightened `host_permissions` to `https://textysnippets.vercel.app/api/license/*` (least privilege)
- Updated privacy policy in `STORE_LISTING.md` with data retention details and deletion mechanism
- Known limitation: `web_accessible_resources` has 2 identical entries (Plasmo auto-generation per content script — harmless, not a CWS rejection reason)

### Fixed
- Consolidated `exclude_matches` across all content scripts for consistency (8 domains)
- Removed stale `texty.app` references from generated manifest

## [0.1.0] - 2026-05-12

### Added
- Initial production-ready release
- Text expansion with customizable prefix (default: `;;`)
- Inline search feature (type `;;` to see snippet list)
- Context menu "Save to Texty" for quick snippet creation
- Undo support (Ctrl+Z within 5 seconds)
- Free tier with 10 snippets limit
- Pro Lifetime and Pro Sync licensing tiers
- License activation and validation system
- Onboarding flow with skip option
- Options/dashboard page for managing snippets
- Privacy Policy and Terms of Service pages
- Health check endpoint for monitoring
- Rate limiting on webhook endpoint (20 req/min per IP)
- Structured logging with "Texty:" prefix
- i18n support (English and Indonesian)
- CI/CD pipeline for automated builds
- Content Security Policy (CSP) configuration
- Minimal permissions (storage, contextMenus, alarms)
- Host permissions limited to texty.app domain

### Security
- Environment-based API configuration (no hardcoded URLs)
- Webhook signature verification
- Rate limiting on sensitive endpoints
- Secure license validation with grace period
- CSP headers for extension pages

### Documentation
- Comprehensive README with setup instructions
- Deployment runbook with step-by-step guide
- Chrome Web Store listing template
- Troubleshooting guide

## [1.2.0] - 2026-05-27

### Fixed
- **Critical:** Expansion now works on Facebook, Messenger, Twitter, and all Draft.js-based editors (posts, comments, chat). Previously blocked because `isSensitiveField` matched entire `facebook.com` domain, not just `/login`.
- **Critical:** ContentEditable text insertion now uses `document.execCommand('insertText')` instead of direct DOM manipulation — compatible with Draft.js, Quill, Slate, and ProseMirror frameworks that manage internal EditorState.
- **ContentEditable cursor:** Expansion/inline-search now handle cursor on `ELEMENT_NODE` (e.g. `<br>`, `<span>`) via `Range.toString()` traversal, not just `TEXT_NODE` — fixes ~80% of Facebook editor scenarios.
- **IME composition:** Expansion skipped during `compositionstart`/`compositionend` to prevent false triggers on incomplete IME text.
- **Iframe editors:** `inline-search` now injects into iframes (`all_frames: true`) — fixes Facebook Messenger chat and embedded editors.
- **Shadow DOM:** Added `window.addEventListener` fallback for editors inside Shadow DOM boundaries.
- **Dynamic editors:** `MutationObserver` detects new `contentEditable`/`role=textbox` elements added after page load (SPA navigation, lazy-loaded comments).
- **Popup persistence:** Inline popup now closes immediately after expansion via `texty:expanded` custom event — no more lingering dropdowns.
- **Domain references:** Replaced all `textysnippets.vercel.app` with canonical `texty.algorhytme.site` across web, scripts, and terms.

### Added
- `editor-utils.ts` — shared utility with `getEditorContext()` (unified text extraction) and `insertIntoContentEditable()` (framework-safe insertion via `execCommand`)
- `editor-observer.ts` — `MutationObserver` manager for dynamic editor detection and Shadow DOM traversal
- Product Hunt badge on landing page (Hero section + Footer)
- Extension name tagline: "Texty: Type Less, Expand Instantly"

### Changed
- `sensitive-field.ts`: Domain check now uses pathname + full URL matching instead of `hostname.includes()` — only blocks `/login`, `/signin`, `/auth`, etc., not entire domains
- Removed clock icons from CTA buttons and pricing cards (extension is now live; Pro Sync remains "Coming Soon")
- `all_frames: true` on all content scripts for iframe support
- `textyJustExpanded` guard now also sets `visible=false` in inline-search

### Tech Debt
- Added new content scripts: `editor-utils.ts`, `editor-observer.ts`

## [1.1.0] - 2026-05-21

### Added
- LemonSqueezy payment integration (Monthly $1.99, Lifetime $24.99)
- HMAC request signing for API authentication (`X-Signature`)
- Multi-entropy device binding (extension ID + UUID + timestamp)
- Key format validation (regex `TXTY-[A-Z2-7]{4}-...`) before hashing
- License lockout after 5 failed validations (15 min cooldown)
- Manage Devices UI — view and remove registered devices from Options
- Auto-cleanup of devices inactive for > 90 days
- Device list in validate API response
- Remote device removal via deactivate endpoint
- `docs/sistem-lisensi.md` — comprehensive license system documentation
- `docs/plan-release.md` — release plan & checklist

### Changed
- **Breaking:** Database tier `sync` renamed to `pro` (migration applied)
- License validation: server rejection → immediate free tier (no grace period)
- Grace period reduced from 30 days to 7 days (network errors only)
- Pricing buttons now link directly to LemonSqueezy checkout
- Success page redesign — no longer shows license key (sent via email only)
- Validate message now shows display tier ("PRO" not "SYNC")
- Export/Import hidden for free tier users

### Security
- Removed plaintext license keys from database (HMAC `key_hash` only)
- All API endpoints require HMAC-signed requests
- Error responses unified to prevent key enumeration
- Timing-safe signature comparison (`crypto.timingSafeEqual`)
- Input validation on key format to prevent resource exhaustion
- Resolved all CRITICAL audit findings (C1, C3)
- Resolved all HIGH audit findings (H1, H2, H3, H4)

### Fixed
- Success page crash due to missing `license.key` column
- Email delivery to wrong address (Resend domain config)
- License tier display mismatch (badge PRO/LIFETIME/FREE)
- Device accumulation from repeated test activations

## [Unreleased]

### Planned
- JWT session tokens (replace plaintext key in client storage)
- Request nonce/timestamp for replay protection
- Cloud sync for Pro tier

---

[1.0.0]: https://github.com/yourusername/texty/releases/tag/v1.0.0
[0.1.0]: https://github.com/yourusername/texty/releases/tag/v0.1.0
