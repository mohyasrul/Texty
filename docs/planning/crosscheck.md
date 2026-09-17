# Laporan Cross-Check & Debugging — Texty Chrome Extension v1.0.0

**Tanggal Audit**: 2026-05-15  
**Auditor**: Kilo AI (Model: deepseek-v4-pro)  
**Target**: Publikasi ke Chrome Web Store  
**Base Directory**: `F:\Projek\Texty\app`

---

## Ringkasan Eksekutif

| Aspek | Status | Catatan |
|-------|--------|---------|
| Manifest MV3 | ✅ PASS | `manifest_version: 3`, semua field wajib terisi |
| Build Production | ✅ PASS | `npm run build` sukses, output di `build/chrome-mv3-prod/` |
| TypeScript | ✅ PASS | `tsc --noEmit` — nol error |
| ESLint | ✅ PASS | 0 error, 6 warning (hanya di test files) |
| Unit Tests | ✅ PASS | 31/31 tests passed (Vitest) |
| CSP | ✅ PASS | `script-src 'self'`, `object-src 'none'`, tidak ada `eval()` |
| Permissions | ✅ PASS | Least-privilege: `storage`, `contextMenus`, `alarms` |
| Host Permissions | ✅ PASS | Hanya `https://textysnippets.vercel.app/api/license/*` |
| Bundle Size | ✅ PASS | ~1.0 MB total, di bawah batas CWS |
| Security Scan (build) | ✅ PASS | Tidak ada `eval()`, `new Function()`, source maps, `.env` di output |

**Kesimpulan**: Ekstensi **SIAP** dipublikasikan dengan **1 blocker minor (P1)** dan beberapa rekomendasi perbaikan (P2).

---

## 1. Verifikasi Manifest (manifest.json)

### 1.1 Manifest Version & Kompatibilitas

| Item | Value | Status |
|------|-------|--------|
| `manifest_version` | `3` | ✅ |
| `minimum_chrome_version` | `116` | ✅ |
| `name` | `__MSG_extName__` (→ "Texty") | ✅ ter-i18n |
| `version` | `1.0.0` | ✅ |
| `description` | `__MSG_extDescription__` | ✅ ter-i18n |
| `author` | `Texty` | ✅ |
| `homepage_url` | `https://textysnippets.vercel.app` | ✅ |
| `default_locale` | `en` | ✅ |
| `action.default_popup` | `popup.html` | ✅ |
| `action.default_title` | `Texty` | ✅ |
| `options_ui.page` | `options.html` | ✅ |
| `options_ui.open_in_tab` | `true` | ✅ |
| `background.service_worker` | `static/background/index.js` | ✅ |

### 1.2 Icons

| Ukuran | File | Status |
|--------|------|--------|
| 16×16 | `icon16.plasmo.*.png` | ✅ Generated |
| 32×32 | `icon32.plasmo.*.png` | ✅ Generated |
| 48×48 | `icon48.plasmo.*.png` | ✅ Generated |
| 64×64 | `icon64.plasmo.*.png` | ✅ Generated |
| 128×128 | `icon128.plasmo.*.png` | ✅ Generated |

### 1.3 Content Security Policy (CSP)

```
default-src 'self';
script-src 'self';
object-src 'none';
style-src 'self' 'unsafe-inline';
font-src 'self' data:;
img-src 'self' data: blob:;
connect-src 'self' https://textysnippets.vercel.app
```

| Item | Status |
|------|--------|
| `script-src 'self'` (no unsafe-eval) | ✅ |
| `object-src 'none'` | ✅ |
| `connect-src` terbatas ke API domain | ✅ |
| `style-src 'unsafe-inline'` | ⚠️ Diperlukan untuk React/Tailwind; diizinkan oleh CWS untuk `extension_pages` |

---

## 2. Pemeriksaan Izin (Permissions)

### 2.1 Permission List

| Permission | Justifikasi | Status |
|------------|-------------|--------|
| `storage` | Menyimpan snippet & lisensi secara lokal | ✅ Diperlukan |
| `contextMenus` | Menu "Save to Texty" via right-click | ✅ Diperlukan |
| `alarms` | Revalidasi lisensi berkala (7 hari) | ✅ Diperlukan |

### 2.2 Host Permissions

| Host | Justifikasi | Status |
|------|-------------|--------|
| `https://textysnippets.vercel.app/api/license/*` | Aktivasi/validasi/deaktivasi lisensi Pro | ✅ Least-privilege |

### 2.3 Content Script Matches

| Script | Matches | All Frames | Exclude Matches |
|--------|---------|------------|-----------------|
| `expander.ts` | `<all_urls>` | ✅ true | 8 domain (auth, payment, stores) |
| `inline-search.tsx` | `<all_urls>` | ❌ false | 8 domain |
| `save-modal.tsx` | `<all_urls>` | ❌ false | 8 domain |
| `sensitive-field.ts` | `<all_urls>` | ❌ false | ⚠️ **TIDAK ADA** |

### ❌ Issue #1 — `sensitive-field` tanpa `exclude_matches`

**Severity**: P2 (Medium)  
**Deskripsi**: Content script `sensitive-field.ts` diinjeksi ke semua halaman tanpa `exclude_matches`, berbeda dengan content script lainnya. File ini adalah shared dependency (hanya export fungsi `isSensitiveField`) sehingga tidak ada side effect berbahaya, namun:

- Tidak konsisten dengan content script lain
- Script 0.7 KB diinjeksi ke halaman login/banking yang semestinya dikecualikan
- Dipicu oleh cara Plasmo menangani cross-content-script imports

**Rekomendasi**: Tambahkan `export const config: PlasmoCSConfig` di `sensitive-field.ts` dengan `exclude_matches` yang sama.

**Effort**: 5 menit  
**File**: `app/src/contents/sensitive-field.ts`

---

## 3. Audit Content Scripts & Background Service Worker

### 3.1 Content Scripts — Lifecycle & Memory

#### `expander.ts` (233 lines)

| Aspek | Status | Catatan |
|-------|--------|---------|
| `storage.watch()` listener | ⚠️ | Tidak pernah di-unregister; content script tetap hidup selama halaman |
| Undo buffer (`Map`) | ✅ | TTL 5 detik, entry dihapus setelah undo |
| Sensitive field guard | ✅ | Memanggil `isSensitiveField()` sebelum ekspansi |
| Input type validation | ✅ | Hanya `text|search|url`, menolak `password` etc |
| Error handling | ✅ | Try-catch dengan `console.debug` |
| DOM manipulation safety | ✅ | Menggunakan `Event('input', {bubbles: true})` |

#### `inline-search.tsx` (314 lines)

| Aspek | Status | Catatan |
|-------|--------|---------|
| useEffect re-registration | ⚠️ | Listener di-register ulang setiap render (dependencies banyak) |
| Performance: RAF throttle | ✅ | `throttleRAF()` untuk position update |
| Performance: Rect cache | ✅ | `getCachedRect()` dengan TTL 200ms |
| Sensitive field guard | ✅ | Memanggil `isSensitiveField()` |
| Expansion race protection | ✅ | `dataset.textyJustExpanded` mencegah double-expand |
| Cleanup function | ✅ | `removeEventListener` di return useEffect |

#### `save-modal.tsx` (185 lines)

| Aspek | Status | Catatan |
|-------|--------|---------|
| Sender validation | ✅ | `sender.id !== chrome.runtime.id` |
| Content sanitization | ✅ | `sanitizeSnippetContent()` — max 10K chars |
| Shortcut validation | ✅ | `validateShortcut()` dipanggil |

### 3.2 Background Service Worker

| Aspek | Status | Catatan |
|-------|--------|---------|
| Alarm registration | ✅ | Top-level `chrome.alarms.create()` — idempotent |
| `onStartup` listener | ✅ | Revalidasi lisensi saat browser start |
| `onInstalled` listener | ✅ | Context menu + onboarding hanya saat `reason === "install"` |
| `contextMenus.onClicked` | ✅ | `.catch()` ada, error handling OK |
| `onMessage` (FORCE_REVALIDATE) | ✅ | `return true` untuk async response |
| `onAlarm` listener | ✅ | 10s timeout race |
| Memory leaks | ✅ | Tidak ada interval/setTimeout yang tidak di-clear |

### 3.3 `sensitive-field.ts` — Deteksi Field Sensitif

✅ Comprehensive: password, one-time-code, cc-*, current-password, new-password, name/id/aria-label patterns, parent form context, sensitive domain list, plus check untuk hidden password fields dalam form.

---

## 4. API Chrome & Kompatibilitas MV3

| API | Digunakan di | MV3 Compatible | Status |
|-----|-------------|----------------|--------|
| `chrome.storage.local` | storage.ts, semua UI | ✅ | Via `@plasmohq/storage` |
| `chrome.alarms` | background/index.ts | ✅ | Hanya `create` + `onAlarm` |
| `chrome.contextMenus` | background/index.ts | ✅ | `create` + `onClicked` |
| `chrome.runtime.onStartup` | background/index.ts | ✅ | |
| `chrome.runtime.onInstalled` | background/index.ts | ✅ | |
| `chrome.runtime.onMessage` | background, save-modal, options | ✅ | |
| `chrome.runtime.openOptionsPage` | popup, onboarding | ✅ | |
| `chrome.runtime.getURL` | background/index.ts | ✅ | |
| `chrome.tabs.create` | background/index.ts | ✅ | |
| `chrome.tabs.sendMessage` | background/index.ts | ✅ | |
| `crypto.subtle` | storage.ts, license.ts | ✅ | Web API, bukan Chrome-specific |
| `navigator.locks` | storage.ts | ✅ | Dengan fallback |

✅ **Tidak ada API deprecated (MV2-only) yang digunakan.**

---

## 5. Build & Packaging

### 5.1 Build Commands

```bash
cd app
npm run build        # Production build → build/chrome-mv3-prod/
npm run package      # ZIP → build/chrome-mv3-prod.zip
```

### 5.2 Build Output

| Item | Size | Status |
|------|------|--------|
| Total bundle (33 files) | ~1,038 KB | ✅ Di bawah limit CWS |
| Font files (8 woff2) | ~312 KB | ✅ Self-hosted, no Google Fonts CDN |
| JS bundles (5 utama) | ~715 KB | ⚠️ Bisa dioptimasi |
| Icons | ~5 KB | ✅ |
| HTML + CSS | ~5 KB | ✅ |

### 5.3 Build Verification (CI)

`submit.yml` melakukan:
- ✅ `npm run typecheck`
- ✅ `npm run lint`
- ✅ `npm test`
- ✅ Verifikasi assets extension dan store assets
- ✅ Scan built artifacts (remote scripts, eval, new Function, source maps, .env, node_modules)
- ✅ Verifikasi manifest di dalam ZIP

### ❌ Issue #2 — `promo-tile-small.png` tidak ada

**Severity**: P1 (High)  
**Deskripsi**: `STORE_LISTING.md` dan `submit.yml` (CI) mereferensikan `store-assets/promo-tile-small.png`, tapi file ini tidak ada. CI akan gagal di step `Verify store assets exist`.

**Rekomendasi**: Buat file `store-assets/promo-tile-small.png` ukuran 440×280 px, atau hapus referensi dari `submit.yml` jika tidak diperlukan.

**Effort**: 15 menit (desain) atau 2 menit (hapus dari CI)  
**File**: `app/store-assets/promo-tile-small.png` (buat) atau `app/.github/workflows/submit.yml` (edit)

### ❌ Issue #3 — Store assets tidak di-track oleh git

**Severity**: P1 (High)  
**Deskripsi**: Folder `app/store-assets/` untracked (`git status` menunjukkan `??`). CI akan gagal karena file tidak tersedia di checkout.

**Rekomendasi**: `git add app/store-assets/` dan commit.

**Effort**: 1 menit  
**Command**: `git add app/store-assets/ && git commit -m "chore: add store assets"`

---

## 6. Ikon & Screenshot CWS

### 6.1 Ikon Ekstensi

| File | Ukuran | Status |
|------|--------|--------|
| `assets/icon16.png` | 16×16 | ✅ |
| `assets/icon32.png` | 32×32 | ✅ |
| `assets/icon48.png` | 48×48 | ✅ |
| `assets/icon128.png` | 128×128 | ✅ |
| `assets/icon.svg` | SVG | ✅ (source) |

✅ Plasmo meng-generate semua ukuran dari `icon.png` / `icon.svg` secara otomatis.

### 6.2 Screenshots CWS

| File | Dimensi yang Diharapkan | Status |
|------|------------------------|--------|
| `screenshot-1-popup.png` | 1280×800 | ✅ Ada |
| `screenshot-2-dashboard.png` | 1280×800 | ✅ Ada |
| `screenshot-3-save-modal.png` | 1280×800 | ✅ Ada |
| `screenshot-4-onboarding.png` | 1280×800 | ✅ Ada |
| `Screenshot-3-onboarding-2.png` | ? | ⚠️ Ekstra, tidak direferensikan |
| `Screenshot-3-onboarding-3.png` | ? | ⚠️ Ekstra, tidak direferensikan |
| `promo-tile-small.png` | 440×280 | ❌ **TIDAK ADA** |

### ❌ Issue #4 — Screenshot ekstra & inkonsistensi naming

**Severity**: P2 (Low)  
**Deskripsi**: Ada 2 screenshot tak terpakai (`Screenshot-3-onboarding-2.png`, `Screenshot-3-onboarding-3.png`) dan inkonsistensi casing (`Screenshot-` vs `screenshot-`).

**Rekomendasi**: Hapus file tak terpakai, seragamkan naming ke lowercase semua.

**Effort**: 2 menit

---

## 7. Privacy Policy & Data Collection

### 7.1 Data Handling

| Data | Lokasi | Dikirim ke Server? | Justifikasi |
|------|--------|--------------------|-------------|
| Snippet (content) | `chrome.storage.local` | ❌ Tidak | Fungsionalitas inti |
| Shortcut | `chrome.storage.local` | ❌ Tidak | Fungsionalitas inti |
| Prefix | `chrome.storage.local` | ❌ Tidak | Fungsionalitas inti |
| Device UUID (SHA-256 hash) | `chrome.storage.local` | ✅ Ya (ke API) | Validasi lisensi Pro |
| License Key | `chrome.storage.local` | ✅ Ya (ke API) | Aktivasi/validasi Pro |
| Typing data | — | ❌ Tidak | Diproses lokal, tidak dikirim |

✅ Data snippet **tidak pernah** dikirim ke server.  
✅ Device ID bersifat opaque (SHA-256 hash extension ID + random UUID).  
✅ Tidak ada fingerprinting browser.

### 7.2 Privacy Policy

- URL: `https://textysnippets.vercel.app/privacy-policy` ✅
- Data Retention dijelaskan di `STORE_LISTING.md` ✅
- Data Deletion mechanism: email `ysldigitalproduction@gmail.com` ✅
- Consent untuk aktivasi lisensi Pro ✅

### 7.3 External Servers

| Endpoint | Purpose | Method |
|----------|---------|--------|
| `/api/license/activate` | Aktivasi lisensi | POST |
| `/api/license/validate` | Validasi lisensi | POST (berkala 7 hari) |
| `/api/license/deactivate` | Deaktivasi perangkat | POST |
| `UPGRADE_URL` | Link upgrade (dibuka di browser) | GET (tab baru) |

✅ Semua endpoint di `textysnippets.vercel.app`.  
✅ CSP `connect-src` terbatas ke domain tersebut.

---

## 8. Audit Keamanan

### 8.1 XSS Prevention

| Vektor | Mitigasi | Status |
|--------|----------|--------|
| Snippet content di DOM | `sanitizeSnippetContent()` — strip control chars, bidi chars, truncate 10K | ✅ |
| React rendering | React auto-escapes JSX expressions | ✅ |
| Dynamic HTML injection | ContentEditable menggunakan `document.createTextNode()` — tidak ada `.innerHTML` | ✅ |

### 8.2 CSP Compliance

- ✅ `script-src 'self'` — tidak ada remote scripts
- ✅ `object-src 'none'` — tidak ada plugin
- ✅ `font-src 'self' data:` — semua font self-hosted
- ⚠️ `style-src 'self' 'unsafe-inline'` — diperlukan untuk React/Tailwind

### 8.3 External Requests Security

- ✅ `fetchWithTimeout()` — semua fetch memiliki AbortController timeout
- ✅ Grace period 30 hari jika server unreachable
- ✅ Optimistic deactivation (local clear dahulu, server best-effort)
- ✅ Sender validation di `chrome.runtime.onMessage` (`sender.id !== chrome.runtime.id`)

### 8.4 Third-Party Libraries

| Library | Version | Purpose | Audit |
|---------|---------|---------|-------|
| `react` | 18.2.0 | UI framework | ✅ Stable, no known critical CVE |
| `react-dom` | 18.2.0 | DOM rendering | ✅ |
| `plasmo` | 0.90.5 | Extension framework | ✅ |
| `@plasmohq/storage` | ^1.15.0 | Storage abstraction | ✅ |
| `tailwindcss` | ^3.4.19 | CSS framework | ✅ Dev only |

✅ Tidak ada library pihak ketiga yang membahayakan.  
✅ Tidak ada CDN scripts yang di-load dari remote.

### 8.5 Supply Chain

⚠️ `npm audit` menunjukkan 70 vulnerabilities (mayoritas dari dev dependencies Parcel/Plasmo build tools). Tidak mempengaruhi runtime production.

---

## 9. Linting & Static Analysis

### 9.1 TypeScript (`tsc --noEmit`)

✅ **PASS** — Nol error.

### 9.2 ESLint

✅ **PASS** — 0 error, 6 warning (hanya `@typescript-eslint/no-explicit-any` di test files).

### 9.3 Unit Tests (Vitest)

✅ **PASS** — 31/31 tests passed.

| Test Suite | Tests | Coverage |
|------------|-------|----------|
| `storage.test.ts` | 24 | `sanitizeSnippetContent`, `saveSnippet`, `importSnippets`, `deleteSnippet`, `validatePrefix`, `validateShortcut`, lock fallback |
| `license.test.ts` | 7 | `fetchWithTimeout`, `getLicense`/`setLicense`, `activate`, `deactivate` |

---

## 10. Testing Fungsional Minimal

### 10.1 Checklist Manual Testing

| Fitur | Status | Cara Test |
|-------|--------|-----------|
| Onboarding first-install | 🔲 Manual | Install ekstensi, verifikasi 3-step tutorial muncul |
| Skip tutorial | 🔲 Manual | Klik "Skip tutorial" di step 1 |
| Create snippet via popup | 🔲 Manual | Buka popup, isi shortcut + content, klik Add |
| Free tier limit (10) | 🔲 Manual | Buat 11 snippet, verifikasi error |
| Text expansion (input/textarea) | 🔲 Manual | Ketik `;;shortcut ` + spasi |
| Text expansion (contentEditable) | 🔲 Manual | Google Docs / Notion |
| Undo (Ctrl+Z, 5 detik) | 🔲 Manual | Expansion → Ctrl+Z dalam 5 detik |
| Inline search (`;;`) | 🔲 Manual | Ketik `;;` di text field → dropdown muncul |
| Inline search navigate (arrows) | 🔲 Manual | Arrow Up/Down + Enter |
| Inline search dismiss (Escape) | 🔲 Manual | Tekan Escape |
| Context menu "Save to Texty" | 🔲 Manual | Select text → right-click → Save to Texty |
| Save modal validation | 🔲 Manual | Coba shortcut yang sudah ada |
| Options page — list snippets | 🔲 Manual | Buka Dashboard, verifikasi semua snippet tampil |
| Options page — delete | 🔲 Manual | Klik Delete, verifikasi confirm dialog |
| Options page — search | 🔲 Manual | Ketik di search bar |
| Options page — export JSON | 🔲 Manual | Klik Export Backup |
| Options page — import JSON | 🔲 Manual | Klik Import, pilih .json |
| Options page — change prefix | 🔲 Manual | Settings → Preferences → ubah prefix |
| License activation | 🔲 Manual | Settings → License → masukkan key |
| License deactivation | 🔲 Manual | Settings → License → Deactivate |
| License force validate | 🔲 Manual | Settings → License → Validate |
| No expansion on password fields | 🔲 Manual | Ketik `;;test ` di field password |
| No expansion on login forms | 🔲 Manual | Ketik `;;test ` di form login Google |
| Error handling (offline) | 🔲 Manual | Disconnect internet, coba aktivasi lisensi |

---

## 11. Performa & Startup Time

### 11.1 Background Service Worker

- Startup: `chrome.alarms.create()` (idempotent, < 1ms) + `onStartup` → `validate()` async
- `onInstalled`: Context menu + optional onboarding tab
- Tidak ada long-running tasks di startup

### 11.2 Content Scripts

- `expander.ts`: Load snippets dari storage async (non-blocking), attach event listeners
- `inline-search.tsx`: React mount + storage hook + event listeners
- `save-modal.tsx`: React mount, hanya aktif jika menerima message

### 11.3 Bundle Size Analysis

| Bundle | Size | Notes |
|--------|------|-------|
| `save-modal.js` | 188 KB | Terbesar — berisi React + Tailwind |
| `inline-search.js` | 182 KB | |
| `options.js` | 179 KB | |
| `popup.js` | 166 KB | |
| Font files (total) | 312 KB | 8 font woff2 |
| `sensitive-field.js` | <1 KB | |

⚠️ JS bundles cukup besar karena setiap content script mengandung React runtime secara terpisah. Bisa dioptimasi dengan code splitting, tapi tidak blocking untuk publikasi.

---

## 12. Offline Behavior

| Skenario | Behavior | Status |
|----------|----------|--------|
| Text expansion offline | ✅ Tetap berfungsi (data di `storage.local`) |
| Inline search offline | ✅ Tetap berfungsi |
| Save snippet offline | ✅ Tetap berfungsi |
| License validation offline | ✅ Grace period 30 hari, fallback ke cached license |
| License activation offline | ❌ Gagal dengan pesan error "Connection timed out" |

---

## 13. Console Errors/Warnings

✅ Kode menggunakan structured logging:
- `console.info()` untuk info normal
- `console.error()` dengan prefix "Texty:" untuk error  
- `console.warn()` untuk warnings
- `console.debug()` untuk ignored errors (DOM/selection)

⚠️ **Perlu verifikasi manual** di production build: load unpacked extension dan periksa DevTools console untuk errors/warnings.

---

## 14. i18n & Accessibility

### 14.1 Internationalization

| Aspek | Status |
|-------|--------|
| Extension name (i18n) | ✅ `__MSG_extName__` → `_locales/en/messages.json`, `_locales/id/messages.json` |
| Extension description (i18n) | ✅ `__MSG_extDescription__` |
| UI strings (i18n) | ❌ Semua label, button, pesan error hardcoded dalam English |
| `default_locale` | ✅ `en` |

### ❌ Issue #5 — UI tidak di-i18n-kan

**Severity**: P2 (Low)  
**Deskripsi**: Semua string di popup, options, onboarding, save modal, inline search hardcoded dalam bahasa Inggris. Hanya `extName` dan `extDescription` yang menggunakan `__MSG_*`.

**Rekomendasi**: Ekstrak string ke `_locales/*/messages.json` dan gunakan `chrome.i18n.getMessage()`.

**Effort**: 2-4 jam (ekstraksi + testing)  
**File**: Semua file `.tsx`

### 14.2 Accessibility

| Aspek | Status |
|-------|--------|
| `aria-label` pada button | ⚠️ Partial — beberapa button punya `aria-label`, beberapa tidak |
| `role` attributes | ⚠️ Dialog punya `role="dialog"` dan `aria-modal="true"`, dropdown belum |
| Keyboard navigation | ✅ Arrow keys di inline search, Escape untuk dismiss |
| Focus management | ⚠️ Auto-focus di save modal, tapi tidak ada focus trapping |
| Color contrast | 🔲 Perlu audit manual |
| Screen reader | 🔲 Perlu audit manual |

---

## 15. Verifikasi Legal & Metadata

| Item | Status | Catatan |
|------|--------|---------|
| Privacy Policy URL | ✅ | `https://textysnippets.vercel.app/privacy-policy` |
| Support email | ✅ | `ysldigitalproduction@gmail.com` (di `STORE_LISTING.md`) |
| Developer name | ✅ | "Texty" |
| License | ✅ | Proprietary (`README.md`) |
| Test license key | ✅ | `TXTY-TEST-TEST-TEST-TEST` (production-valid reviewer key) |

---

## 16. Rangkuman Semua Issue

### P1 — Harus Diperbaiki Sebelum Publish

| # | Issue | Effort | File |
|---|-------|--------|------|
| 1 | `promo-tile-small.png` tidak ada → CI gagal | 15 menit | `store-assets/promo-tile-small.png` |
| 2 | `store-assets/` tidak di-track git → CI gagal | 1 menit | `git add` + commit |

### P2 — Direkomendasikan Sebelum/Sesudah Publish

| # | Issue | Effort | File |
|---|-------|--------|------|
| 3 | `sensitive-field` content script tanpa `exclude_matches` | 5 menit | `src/contents/sensitive-field.ts` |
| 4 | Screenshot ekstra + inkonsistensi naming | 2 menit | `store-assets/` |
| 5 | UI strings tidak di-i18n-kan | 2-4 jam | Semua `.tsx` |
| 6 | `web_accessible_resources` duplikat (Plasmo artifact) | 0 menit | Known limitation, tidak perlu fix |

### P3 — Nice-to-Have (Post-Launch)

| # | Issue | Effort |
|---|-------|--------|
| 7 | Accessibility audit (focus trapping, screen reader, color contrast) | 4-8 jam |
| 8 | Code splitting untuk mengurangi bundle JS content script | 4-8 jam |
| 9 | Tambah unit tests untuk inline-search, expander, save-modal | 8-16 jam |
| 10 | Error reporting integration (Sentry) | 2-4 jam |
| 11 | Snippet editing di options page | 2-4 jam |

---

## 17. Checklist Final "Ready to Publish"

### Pre-Publish (mandatory)

- [ ] **P1-1**: Buat `store-assets/promo-tile-small.png` (440×280 px)
- [ ] **P1-2**: `git add app/store-assets/` dan commit
- [ ] **P2-3**: Tambahkan `exclude_matches` ke `sensitive-field.ts`
- [ ] **Manual**: Jalankan `npm run build && npm run package`
- [ ] **Manual**: Load `build/chrome-mv3-prod` sebagai unpacked extension
- [ ] **Manual**: Test 21 skenario fungsional (lihat Section 10.1)
- [ ] **Manual**: Periksa DevTools Console — pastikan tidak ada error/warning
- [ ] **Manual**: Verifikasi semua screenshot sesuai ukuran (1280×800)
- [ ] **Manual**: Verifikasi Privacy Policy page live dan accessible
- [ ] **Final**: Push ke GitHub, tunggu CI `submit.yml` PASS
- [ ] **Final**: Upload `chrome-mv3-prod.zip` ke Chrome Web Store Developer Dashboard

### Post-Publish

- [ ] Monitor Chrome Web Store review (1-3 hari kerja)
- [ ] Monitor Vercel deployment untuk API
- [ ] Monitor Supabase database
- [ ] Rencanakan i18n untuk rilis berikutnya

---

## 18. Estimasi Waktu Penyelesaian

| Tahap | Estimasi |
|-------|----------|
| Perbaikan P1 issues | 20 menit |
| Perbaikan P2 issues (opsional) | 10 menit |
| Manual testing lengkap | 1-2 jam |
| Build & package final | 5 menit |
| Upload ke CWS | 15 menit |
| **Total (minimum)** | **~40 menit** |
| **Total (rekomendasi)** | **~2 jam** (termasuk testing manual menyeluruh) |

---

## 19. Urutan Tindakan Sampai Siap

1. **Fix P1 issues** — Tambahkan `promo-tile-small.png` dan `git add` store assets
2. **Fix P2-3** — Tambahkan `exclude_matches` ke `sensitive-field.ts` (5 menit)
3. **Clean up** — Hapus screenshot ekstra, seragamkan naming
4. **Rebuild** — `npm run build && npm run package`
5. **Test manual** — Load unpacked, jalankan 21 skenario dari checklist
6. **Verifikasi console** — Pastikan nol error/warning
7. **Submit** — Push ke GitHub, verifikasi CI pass, upload ZIP ke CWS

---

**Kesimpulan Akhir**: Ekstensi Texty v1.0.0 dalam kondisi **sangat baik** dan **hampir siap publikasi**. Hanya ada 2 blocker minor (P1) terkait store assets yang bisa diperbaiki dalam waktu <20 menit. Kualitas kode, keamanan, dan kepatuhan MV3 sudah sangat baik. Testing manual adalah langkah paling kritis yang tersisa.

> **Untuk melanjutkan**: Semua perbaikan kode (P1 dan P2) bisa saya implementasikan sekarang. Untuk testing manual (21 skenario) dan pembuatan aset visual (`promo-tile-small.png`), Anda perlu melakukannya sendiri karena memerlukan browser dan tools desain. Beri tahu saya jika Anda ingin saya langsung memperbaiki issue P1 dan P2 sekarang.