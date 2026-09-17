# Rencana Rilis — Texty v1.1.0

**Dokumen:** `docs/plan-release.md`  
**Versi Rencana:** 1.0  
**Tanggal:** 21 Mei 2026  
**Target Rilis:** Chrome Web Store Publish + LemonSqueezy Payment Integration  
**Status Saat Ini:** Kode production-ready — semua temuan audit keamanan sudah diimplementasikan

---

## Daftar Isi

1. [Ringkasan Kondisi Saat Ini](#1-ringkasan-kondisi-saat-ini)
2. [Kriteria "Siap untuk Rilis"](#2-kriteria-siap-untuk-rilis)
3. [Daftar Pra-Rilis](#3-daftar-pra-rilis)
4. [Integrasi Payment/Subscription via LemonSqueezy](#4-integrasi-paymentsubscription-via-lemonsqueezy)
5. [Strategi Pengujian](#5-strategi-pengujian)
6. [Rencana Release Step-by-Step — Chrome Web Store](#6-rencana-release-step-by-step--chrome-web-store)
7. [Rencana Rollback & Mitigasi Risiko](#7-rencana-rollback--mitigasi-risiko)
8. [Tugas, Kepemilikan, & Estimasi Waktu](#8-tugas-kepemilikan--estimasi-waktu)
9. [Checklist Pasca-Rilis](#9-checklist-pasca-rilis)
10. [Dokumentasi & Komunikasi](#10-dokumentasi--komunikasi)

---

## 1. Ringkasan Kondisi Saat Ini

### 1.1 Status Kode

| Komponen | Status | Versi | Detail |
|----------|--------|-------|--------|
| **Chrome Extension** (`app/`) | ✅ Production-ready | 1.0.0 | Plasmo 0.90.5, React 18, Manifest V3 |
| **Web App** (`web/`) | ✅ Production-ready | 0.1.0 | Next.js 16.2.6, React 19, App Router |
| **Database** (Supabase) | ✅ Sesuai kode | — | Kolom `key_hash`, `key_prefix`, `failed_validation_count`, `last_failed_validation_at` ada |
| **Domain** | ✅ Live | — | `texty.algorhytme.site` (Vercel deployment) |

> **Catatan:** File migration `web/supabase/migrations/0001_init.sql` masih merefleksikan schema lama (dengan kolom `key`). Schema aktual di Supabase sudah menggunakan `key_hash`. File migration ini perlu di-sync (kosmetik, tidak mempengaruhi runtime).

### 1.2 Fitur Utama (Semua ✅)

| Fitur | Status |
|-------|--------|
| Text expansion (`;;` prefix) | ✅ |
| Inline search (`;;` dropdown + keyboard nav) | ✅ |
| Context menu "Save to Texty" | ✅ |
| Undo (Ctrl+Z, 5 detik) | ✅ |
| Free tier (10 snippets) | ✅ |
| Onboarding flow (3 steps + skip) | ✅ |
| Options/Dashboard page (CRUD snippet + ganti prefix) | ✅ |
| i18n EN/ID | ✅ |
| Privacy Policy & Terms of Service | ✅ |
| Health check endpoint (`/api/health`) | ✅ |
| CI/CD pipeline (GitHub Actions) | ✅ |

### 1.3 Lisensi & Payment (Semua ✅)

| Komponen | Status | Detail |
|----------|--------|--------|
| License key generation | ✅ | HMAC-SHA256 hashing, format `TXTY-XXXX-XXXX-XXXX-XXXX` |
| License activation API | ✅ | `key_hash` lookup + HMAC auth + rate limit + device binding |
| License validation API | ✅ | `key_hash` lookup + HMAC auth + lockout (5 failures → 15 min) |
| License deactivation API | ✅ | `key_hash` lookup + HMAC auth + device removal + audit log |
| LemonSqueezy webhook handler | ✅ | 6 events: order_created, subscription_created, subscription_payment_success, subscription_cancelled, subscription_expired, order_refunded |
| Resend email | ✅ | License key dikirim via email setelah webhook |
| Rate limiting | ✅ | Upstash Redis + in-memory fallback |
| Device binding | ✅ | Multi-entropy: chrome.runtime.id + UUID + install timestamp |
| HMAC request signing | ✅ | Client ↔ Server via `X-Signature` header (`LICENSE_API_SECRET`) |
| Plaintext key di database | ✅ | **Tidak ada** — hanya `key_hash` + `key_prefix` |
| Grace period | ✅ | Server reject → langsung free; network error → 7 hari |
| Key format validation | ✅ | Regex `TXTY-[A-Z2-7]{4}-...` sebelum hashing |

### 1.4 Audit Keamanan — Semua Temuan Diimplementasikan

Berdasarkan `docs/audit-keamanan-lisensi.md`:

| ID | Temuan | Status Implementasi |
|----|--------|-------------------|
| **C1** | Plaintext key di database | ✅ `key` column removed; hanya `key_hash` + `key_prefix` |
| **C2** | Plaintext key di chrome.storage.local | ⚠️ Accepted risk — inherent untuk Chrome Extension |
| **C3** | Secret di .env.example | ✅ Template kosong; secret hanya di .env.local / Vercel |
| **C4** | Kredensial di .env.local | ✅ Di-gitignore; production pakai Vercel env vars |
| **H1** | Tidak ada API authentication | ✅ HMAC signing via `X-Signature` + `authenticateRequestBody()` |
| **H2** | Deactivate hanya lookup plaintext | ✅ Sekarang pakai `key_hash` lookup (line 87-92 deactivate/route.ts) |
| **H3** | Device ID mudah diregenerasi | ✅ Multi-entropy: 3 storage keys + SHA-256 hash |
| **H4** | Grace period 30 hari | ✅ Server reject → langsung free; network error → 7 hari |
| **H5** | API URL hardcoded | ⚠️ Accepted — build-time via `PLASMO_PUBLIC_API_BASE` |
| **H6** | CSP longgar | ✅ `unsafe-inline` hanya untuk style (Tailwind requirement) |
| **H7** | Reverse engineering | ⚠️ Accepted — inherent untuk Chrome Extension |
| **R9** | Replay attack (nonce) | ✅ HMAC body signing mencakup seluruh request body |
| **R12** | Key format validation | ✅ `isValidKeyFormat()` di semua endpoint sebelum hashing |

### 1.5 Akun LemonSqueezy

| Item | Status |
|------|--------|
| Akun aktif | ✅ |
| Webhook signing secret | ✅ Terkonfigurasi di Vercel |
| Produk (Lifetime, Monthly, Yearly) | ❌ **Perlu dibuat** di dashboard |
| Checkout URLs | ❌ **Perlu di-generate** setelah produk dibuat |
| Variant IDs | ❌ **Perlu dicatat** setelah produk dibuat |

### 1.6 Status Chrome Web Store

| Item | Status |
|------|--------|
| Developer account | ✅ Terdaftar, sudah bisa klik Publish |
| One-time fee $5 | ✅ Dibayar |
| Draft listing | ⚠️ Perlu diverifikasi/diisi |
| ZIP package | ⚠️ Perlu build ulang final |
| Screenshots & aset | ❌ **Belum dibuat** |

---

## 2. Kriteria "Siap untuk Rilis"

### Gate 1: Keamanan ✅ (Sudah Terpenuhi)

- [x] Tidak ada plaintext license key di database
- [x] `.env.example` tidak mengandung secret (sudah template kosong)
- [x] Semua secret production dari Vercel Environment Variables
- [x] HMAC signing di semua endpoint (`authenticateRequestBody`)
- [x] Rate limiting berfungsi (Upstash Redis + in-memory fallback)
- [x] Key format validation (`isValidKeyFormat`) sebelum hashing
- [x] Multi-entropy device binding
- [x] Grace period differentiated: server reject = immediate, network error = 7 days

### Gate 2: Payment Integration (Perlu Dikerjakan)

- [ ] Produk LemonSqueezy dibuat: Lifetime, Monthly, Yearly
- [ ] Checkout URLs berfungsi dan redirect ke success page
- [ ] Webhook mengirim email license key (test via `scripts/test-webhook.js`)
- [ ] License key bisa diaktivasi di extension
- [ ] Subscription renewal/batal berfungsi end-to-end
- [ ] Refund otomatis menonaktifkan license

### Gate 3: Build & Package (Perlu Dikerjakan)

- [ ] `npm run typecheck` — 0 errors
- [ ] `npm run lint` — 0 errors (warning acceptable)
- [ ] `npm run test` — all tests pass (2 test suites)
- [ ] `npm run build` — extension build sukses
- [ ] `npm run package` — ZIP file terbentuk
- [ ] Manifest review: permissions, CSP, version 1.1.0
- [ ] Production API URL: `texty.algorhytme.site`

### Gate 4: QA Manual (Perlu Dikerjakan)

- [ ] Checklist pengujian manual lolos (8 kategori — lihat §5)
- [ ] Diuji di Chrome stable (latest)
- [ ] Diuji di Chrome 116 (minimum version)
- [ ] Diuji dengan license key production

### Gate 5: Aset & Listing (Perlu Dikerjakan)

- [ ] Icon 128×128 PNG
- [ ] Screenshots: popup, inline search, options page, text expansion, context menu (3–5 screenshot, 1280×800)
- [ ] Deskripsi listing EN + ID
- [ ] Privacy policy URL accessible: `https://texty.algorhytme.site/privacy-policy`
- [ ] Support email valid

---

## 3. Daftar Pra-Rilis

### 3.1 Build & Lint

```bash
# ===== app/ (Extension) =====
cd app
npm run typecheck      # TypeScript — harus 0 errors
npm run lint           # ESLint — harus 0 errors
npm run test           # Vitest — 2 test suites, semua passing
npx plasmo clean
npm run build          # Build production → build/chrome-mv3-prod/
npm run package        # ZIP → build/chrome-mv3-prod.zip

# ===== web/ (Website) =====
cd ../web
npx tsc --noEmit       # TypeScript — harus 0 errors
npm run lint           # ESLint — harus 0 errors
npm run build          # Next.js build — harus sukses
```

### 3.2 Dependency Audit

```bash
cd app  && npm audit --production   # 0 critical/high di production deps
cd ../web && npm audit --production  # 0 critical/high di production deps
```

### 3.3 Security Checks

| # | Check | Metode | Target |
|---|-------|--------|--------|
| 1 | `.env.example` bersih | `grep -i "secret\|key\|token" web/.env.example app/.env.example` | Semua field kosong |
| 2 | `.env.local` tidak tercommit | `git ls-files --error-unmatch web/.env.local` | Harus error (tidak di-track) |
| 3 | `api-secret.ts` auto-generated | Cek komentar `AUTO-GENERATED` di file | Ada |
| 4 | Production URL benar | `grep "API_BASE" app/.env` | `texty.algorhytme.site` |
| 5 | CSP tidak unsafe-eval | `app/package.json` → `content_security_policy` | Tidak ada |
| 6 | Manifest V3, no persistent bg | `app/package.json` → `manifest` | Tidak ada |

### 3.4 Manifest Review

| Item | Requirement | Status |
|------|-------------|--------|
| `manifest_version` | 3 | ✅ |
| `name` | `__MSG_extName__` (i18n) | ✅ |
| `version` | 1.1.0 (naik dari 1.0.0) | ⚠️ Perlu bump |
| `permissions` | storage, contextMenus, alarms | ✅ Minimal |
| `host_permissions` | `https://texty.algorhytme.site/api/license/*` | ✅ Scoped |
| `content_security_policy` | Tidak `unsafe-eval` | ✅ |
| `content_scripts.exclude_matches` | 8 domain sensitif excluded | ✅ |
| `minimum_chrome_version` | 116 | ✅ |
| `homepage_url` | `https://texty.algorhytme.site` | ✅ |

### 3.5 Database — Sync Migration File

File `web/supabase/migrations/0001_init.sql` masih menggunakan schema lama dengan kolom `key`. Schema aktual di Supabase sudah benar (menggunakan `key_hash`). Yang perlu dilakukan:

```sql
-- Verifikasi schema aktual di Supabase:
SELECT column_name, data_type FROM information_schema.columns 
WHERE table_name = 'licenses' 
ORDER BY ordinal_position;

-- Pastikan kolom-kolom ini ada:
-- ✅ key_hash       (text, unique)
-- ✅ key_prefix     (text)
-- ✅ failed_validation_count (integer, default 0)
-- ✅ last_failed_validation_at (timestamptz)
-- ❌ key            (seharusnya SUDAH TIDAK ADA)
```

Jika schema di Supabase sudah benar, update file migration `0001_init.sql` agar mencerminkan schema aktual (atau buat `0002` migration sebagai dokumentasi perubahan). Ini bersifat **kosmetik** — tidak mempengaruhi runtime.

---

## 4. Integrasi Payment/Subscription via LemonSqueezy

### 4.1 Produk yang Harus Dibuat

| # | Nama Produk | Tier | Harga (USD) | Tipe | Expiry |
|---|-------------|------|------------|------|--------|
| 1 | **Texty Pro — Lifetime** | `lifetime` | $24.99 | One-time payment | Never |
| 2 | **Texty Pro — Monthly** | `sync` | $4.99/bulan | Subscription | +30 hari |

> **Status:** Kedua produk sudah dibuat di LemonSqueezy (21 Mei 2026). Store slug: `algorhytme`.

### 4.2 Langkah Setup — Sangat Detail (Eksak per Form Field)

Login ke [LemonSqueezy Dashboard](https://app.lemonsqueezy.com).

---

#### Bagian A: Setup Store (Jika Belum Ada)

1. Sidebar kiri → **Settings** (ikon gear) → **Stores** → **"+ New Store"**

| Field | Isi |
|-------|-----|
| Store name | `Algorhytme` |
| Store slug | `algorhytme` |

2. Klik **Create Store**
3. Tab **Domains** → Connect domain `texty.algorhytme.site` (opsional; checkout hosted tetap jalan tanpa ini)

---

#### Bagian B: Produk 1 — Texty Pro Lifetime (One-Time, $24.99)

Klik **Products** di sidebar → **"+ New Product"**. Akan muncul form **"Add Product"** dengan section-section berikut:

##### Section: General

| Field | Isi |
|-------|-----|
| **Name** | `Texty Pro — Lifetime` |
| **Description** | `Unlimited snippets with one-time payment. No recurring fees. Forever access.` |

##### Section: Pricing

| Field | Isi | Keterangan |
|-------|-----|------------|
| **Pricing model** | `Standard pricing` | One-time, bukan subscription |
| **Price per unit** | `24.99` | USD |
| **Repeat payment every** | _Kosongkan_ | Hanya untuk subscription |
| **Usage is metered?** | ❌ Off | Bukan usage-based |
| **Subscription includes a setup fee?** | _Tidak muncul untuk Standard_ | — |
| **Subscription has free trial?** | _Tidak muncul untuk Standard_ | — |
| **Tax category** | `SaaS` | Software as a Service — extension berlisensi dengan server-side validation |

##### Section: Media

| Field | Isi |
|-------|-----|
| **Files** | Upload icon Texty PNG (256×256, opsional) |

##### Section: Links

| Field | Isi |
|-------|-----|
| **Variants** | Biarkan default — 1 variant akan otomatis dibuat. Klik **Add variant** hanya jika ingin multiple tiers dalam 1 produk (tidak diperlukan). |

##### Section: Settings

| Field | Isi | Keterangan |
|-------|-----|------------|
| **Generate license keys** | ❌ Off | Kita generate sendiri via webhook |
| **Display product on storefront?** | ❌ Off | Kita pakai checkout hosted URL langsung |

##### Section: Confirmation Modal (After Purchase)

| Field | Isi |
|-------|-----|
| **Title** | `Thank You! Your Texty Pro License is on the Way` |
| **Message** | `Check your email for the license key. You'll receive it within 1-2 minutes.` |
| **Button Text** | `Go to Texty` |
| **Button Link** | `https://texty.algorhytme.site/en/success` |

##### Section: Email Receipt

| Field | Isi | Keterangan |
|-------|-----|------------|
| **Thank you note** | `Your Texty Pro Lifetime license key has been sent to your email. Check your inbox!` | Pesan tambahan di email receipt LS |
| **Button text** | `Install Extension` | Akan tampil setelah CWS publish |
| **Button link** | `https://texty.algorhytme.site` | Sementara ke website; ganti ke CWS URL nanti |

3. Klik **Create** (atau **Save**)

4. **Checkout URL & Variant ID (sudah dibuat 21 Mei 2026):**

| Item | Value |
|------|-------|
| Checkout URL | `https://algorhytme.lemonsqueezy.com/checkout/buy/580467e8-0e67-4c38-ae0f-28f990bce10d` |
| Variant ID | `1682787` |

> Untuk referensi cara membuat checkout link: Sidebar → **Checkouts** → **"+ New Checkout"** → pilih produk → isi **Thank you page URL** `https://texty.algorhytme.site/en/success?order_id={identifier}`, **Button text** `Buy Now — $24.99`, **Button color** `#faff69`.

---

#### Bagian C: Produk 2 — Texty Pro Monthly (Subscription, $4.99/bln)

Klik **Products** → **"+ New Product"**.

##### Section: General

| Field | Isi |
|-------|-----|
| **Name** | `Texty Pro — Monthly` |
| **Description** | `Full snippet library with monthly subscription. Unlimited snippets, cancel anytime.` |

##### Section: Pricing

| Field | Isi | Keterangan |
|-------|-----|------------|
| **Pricing model** | `Standard pricing` | Tetap Standard |
| **Price per unit** | `4.99` | USD |
| **Repeat payment every** | `1` → `Month(s)` | **Ini yang membuatnya jadi subscription** |
| **Usage is metered?** | ❌ Off | — |
| **Subscription includes a setup fee?** | ❌ Off (kosongkan) | Tidak ada biaya setup |
| **Subscription has free trial?** | ❌ Off (kosongkan) | Tidak ada free trial |
| **Tax category** | `SaaS` | — |

##### Section: Settings

| Field | Isi |
|-------|-----|
| **Generate license keys** | ❌ Off |
| **Display product on storefront?** | ❌ Off |

##### Section: Confirmation Modal

| Field | Isi |
|-------|-----|
| **Title** | `Subscribed! Your Texty Pro License is on the Way` |
| **Message** | `Check your email for the license key. You'll receive it within 1-2 minutes.` |
| **Button Text** | `Go to Texty` |
| **Button Link** | `https://texty.algorhytme.site/en/success` |

##### Section: Email Receipt

| Field | Isi |
|-------|-----|
| **Thank you note** | `Your Texty Pro Monthly license key has been sent to your email.` |
| **Button text** | `Install Extension` |
| **Button link** | `https://texty.algorhytme.site` |

3. Klik **Create**
4. **Checkout URL & Variant ID (sudah dibuat 21 Mei 2026):**

| Item | Value |
|------|-------|
| Checkout URL | `https://algorhytme.lemonsqueezy.com/checkout/buy/ce08d922-56c7-4ca6-adad-700ce9c3561d` |
| Variant ID | `1682639` |

> Untuk referensi cara membuat checkout link: **Checkouts** → **"+ New Checkout"** → pilih produk → isi **Thank you page URL** `https://texty.algorhytme.site/en/success?order_id={identifier}`, **Button text** `Subscribe — $4.99/month`, **Button color** `#faff69`.

---

#### Bagian D: Setup Webhook

1. Klik **Settings** (ikon gear) → **Webhooks**
2. Klik **"+ Add webhook"**

| Field | Isi | Keterangan |
|-------|-----|------------|
| **URL** | `https://texty.algorhytme.site/api/webhooks/lemonsqueezy` | Endpoint Next.js |
| **Secret** | (LemonSqueezy akan generate otomatis) | Copy ini! Akan digunakan sebagai `LEMONSQUEEZY_WEBHOOK_SECRET` |
| **Events** | Centang semua ini: | |
| | ☑ `order_created` | Saat pembayaran sukses (one-time & subscription pertama) |
| | ☑ `subscription_created` | Saat subscription baru dibuat |
| | ☑ `subscription_payment_success` | Saat renewal berhasil (bulanan/tahunan) |
| | ☑ `subscription_cancelled` | Saat customer cancel subscription |
| | ☑ `subscription_expired` | Saat subscription habis masa berlaku |
| | ☑ `order_refunded` | Saat refund diproses |

3. Klik **Create webhook**
4. **Copy signing secret** yang muncul — ini adalah `LEMONSQUEEZY_WEBHOOK_SECRET`

> ⚠️ **Penting:** Jika ini mengubah webhook secret dari yang sudah ada di Vercel, update env var `LEMONSQUEEZY_WEBHOOK_SECRET` di Vercel dengan nilai baru.

---

#### Bagian E: Rekapitulasi — Semua Value yang Harus Dicatat

Setelah semua produk dibuat, catat value berikut:

| Variable | Produk | Value |
|----------|--------|-------|
| Checkout URL Lifetime | Texty Pro — Lifetime | `https://algorhytme.lemonsqueezy.com/checkout/buy/580467e8-0e67-4c38-ae0f-28f990bce10d` |
| Checkout URL Monthly | Texty Pro — Monthly | `https://algorhytme.lemonsqueezy.com/checkout/buy/ce08d922-56c7-4ca6-adad-700ce9c3561d` |
| Variant ID Lifetime | Texty Pro — Lifetime | `1682787` |
| Variant ID Monthly | Texty Pro — Monthly | `1682639` |
| Webhook Signing Secret | Webhook Settings | (copy dari dashboard LS) |

---

#### Bagian F: Tax & Compliance Settings (Opsional — Rekomendasi)

1. **Settings → Tax**: Jika kamu TIDAK terdaftar untuk memungut pajak, set ke **"I'm not registered to collect tax"**. LemonSqueezy akan menangani pajak secara otomatis (US sales tax, EU VAT, dll) sebagai Merchant of Record.
2. **Settings → Checkout → Custom fields**: Tidak perlu tambahan — kita hanya butuh email.
3. **Settings → Compliance**: Upload Privacy Policy URL (`https://texty.algorhytme.site/privacy-policy`) dan Terms of Service URL (`https://texty.algorhytme.site/terms`).

---

### 4.3 Environment Variables — Update di Vercel

Setelah semua produk LemonSqueezy dibuat dan value dicatat, buka [Vercel Dashboard](https://vercel.com) → Project `texty` → Settings → Environment Variables.

| Variable | Value | Status |
|----------|-------|--------|
| `NEXT_PUBLIC_LS_LIFETIME_URL` | `https://algorhytme.lemonsqueezy.com/checkout/buy/580467e8-0e67-4c38-ae0f-28f990bce10d` | ✅ Sudah diisi |
| `NEXT_PUBLIC_LS_MONTHLY_URL` | `https://algorhytme.lemonsqueezy.com/checkout/buy/ce08d922-56c7-4ca6-adad-700ce9c3561d` | ✅ Sudah diisi |
| `LEMONSQUEEZY_VARIANT_ID_LIFETIME` | `1682787` | ✅ Sudah diisi |
| `LEMONSQUEEZY_VARIANT_ID_MONTHLY` | `1682639` | ✅ Sudah diisi |
| `LEMONSQUEEZY_VARIANT_ID_SYNC` | (kosong — tidak ada produk Yearly) | ✅ Tidak diperlukan |
| `LEMONSQUEEZY_WEBHOOK_SECRET` | (verifikasi — mungkin sama dengan yang lama) | ⚠️ Verifikasi |
| `LICENSE_HASH_SECRET` | — | ✅ Sudah ada |
| `LICENSE_API_SECRET` | — | ✅ Sudah ada |
| `SUPABASE_URL` | — | ✅ Sudah ada |
| `SUPABASE_SERVICE_ROLE_KEY` | — | ✅ Sudah ada |
| `RESEND_API_KEY` | — | ✅ Sudah ada |
| `RESEND_FROM_EMAIL` | — | ⚠️ Verifikasi domain di Resend |
| `NEXT_PUBLIC_CWS_URL` | — | Isi setelah extension publish |
| `UPSTASH_REDIS_*` | — | ✅ Opsional, sudah ada |

Setelah semua variable diisi, klik **Redeploy** di tab Deployments untuk apply env vars baru.

> ⚠️ **RESEND_FROM_EMAIL:** Saat ini di-set ke `noreply@texty.app`. Jika domain `texty.app` tidak terverifikasi di Resend, email akan gagal terkirim. Solusi: ganti ke `noreply@algorhytme.site` (atau domain lain yang terverifikasi) dan pastikan domain tersebut sudah diverifikasi di [Resend Domains](https://resend.com/domains).

### 4.4 Verifikasi Payment Flow (End-to-End)

```bash
# 1. Pastikan web app ter-deploy ulang dengan env vars baru

# 2. Test webhook — tanpa harus beli beneran:
cd web
node scripts/test-webhook.js

# Expected output:
# ✅ Webhook berhasil! License key baru sudah dibuat.
# Cek email: test@example.com

# 3. Verifikasi di Supabase SQL Editor:
# SELECT key_hash, key_prefix, tier, status, email FROM licenses ORDER BY created_at DESC LIMIT 1;
# Pastikan: key_hash terisi (64-char hex), tidak ada kolom plaintext key

# 4. Verifikasi di Supabase:
# SELECT * FROM payments ORDER BY created_at DESC LIMIT 1;

# 5. Cek Resend dashboard — email terkirim ke test@example.com

# 6. Test aktivasi dari extension:
# Load extension (npm run dev di app/) → Options page → masukkan license key dari email
# → harus sukses: tier berubah ke "lifetime"

# 7. Test live (opsional, setelah publish):
# - Buka checkout URL di browser
# - Lakukan test purchase dengan kartu uji LemonSqueezy:
#   Nomor: 4242 4242 4242 4242
#   Exp: 12/30, CVC: 123
# - Setelah sukses, refund dari LemonSqueezy dashboard
# - Verifikasi license menjadi 'refunded' di Supabase
```

---

## 5. Strategi Pengujian

### 5.1 Unit Tests

**Run:** `cd app && npm run test`

Dua test suite (12+ test cases):

| Suite | Cakupan |
|-------|---------|
| `license.test.ts` | fetchWithTimeout, getLicense/setLicense, activate error handling, deactivate |
| `storage.test.ts` | sanitizeSnippetContent (5 cases), saveSnippet (3 cases), importSnippets, deleteSnippet, validatePrefix (5 cases), validateShortcut (5 cases), locks fallback |

### 5.2 Manual QA Checklist — Extension

#### A. Onboarding
- [ ] Tab onboarding muncul saat first install
- [ ] "Skip tutorial" → langsung ke dashboard
- [ ] Complete 3 steps → redirect ke options page
- [ ] `texty_onboarding_complete` tersimpan di storage

#### B. Snippet Management
- [ ] Buat snippet baru dari popup
- [ ] Snippet muncul di options page
- [ ] Edit & delete snippet
- [ ] Import/Export JSON backup
- [ ] Free tier: snippet ke-11 ditolak ("Free limit reached")
- [ ] Pro tier: bisa > 10 snippet

#### C. Text Expansion
- [ ] `;;test ` → expand di `<input>`, `<textarea>`, `contenteditable`
- [ ] Expansion TIDAK bekerja di field password
- [ ] Expansion TIDAK bekerja di login pages, Stripe, payment forms

#### D. Inline Search
- [ ] `;;` → dropdown muncul
- [ ] `;;te` → filter snippet yang mengandung "te"
- [ ] Arrow Up/Down, Enter, Escape, klik luar

#### E. Context Menu
- [ ] Highlight → klik kanan → "Save to Texty"
- [ ] Modal muncul, isi shortcut, save, konfirmasi

#### F. Undo
- [ ] Ctrl+Z dalam 5 detik → revert expansion
- [ ] Tidak berfungsi setelah 5 detik atau setelah mengetik karakter lain

#### G. Options Page
- [ ] Semua snippet terdaftar
- [ ] Ganti prefix (`;;` → `..`) → expansion pakai prefix baru
- [ ] Free tier: banner "Upgrade ke Pro"
- [ ] Pro tier: badge "Pro Lifetime", tidak ada banner
- [ ] License deactivate → kembali ke free tier

#### H. Popup
- [ ] Klik icon → popup muncul
- [ ] Form tambah snippet ada
- [ ] Link ke options page berfungsi

### 5.3 Cross-Version Chrome Test

| Chrome Version | Platform | Status |
|---------------|----------|--------|
| Chrome latest stable | Windows | ⬜ |
| Chrome latest stable | macOS | ⬜ |
| Chrome 116 (minimum) | Windows | ⬜ |
| Edge (Chromium) | Windows | ⬜ |

---

## 6. Rencana Release Step-by-Step — Chrome Web Store

### Timeline

| Step | Waktu | Target |
|------|-------|--------|
| Setup Webhook LemonSqueezy | 10 mnt | Hari-H |
| Update Vercel env vars + redeploy | 15 mnt | Hari-H |
| Verifikasi payment flow (webhook test + Supabase + Resend) | 20 mnt | Hari-H |
| Build, lint, test | 15 mnt | Hari-H |
| Version bump + changelog | 10 mnt | Hari-H |
| QA Manual lengkap | 2 jam | Hari-H |
| Aset screenshots | 30 mnt | Hari-H |
| Build final + package | 15 mnt | Hari-H |
| Upload ke CWS + submit | 15 mnt | Hari-H |
| **Total aktif** | **~4 jam** | **1 hari** |
| CWS review process | 1–3 hari | H+1 s.d H+3 |

### Step Detail

#### Step 1: Setup Webhook LemonSqueezy + Vercel Env Vars (~15 mnt)

1. **Webhook** — Settings → Webhooks → Add webhook:
   - URL: `https://texty.algorhytme.site/api/webhooks/lemonsqueezy`
   - Events: `order_created`, `subscription_created`, `subscription_payment_success`, `subscription_cancelled`, `subscription_expired`, `order_refunded`
   - Copy signing secret → update `LEMONSQUEEZY_WEBHOOK_SECRET` di Vercel

2. **Vercel env vars** — `web/.env.local` sudah di-update dengan value sebenarnya. Update juga di [Vercel Dashboard](https://vercel.com) → Project `texty` → Settings → Environment Variables:

| Variable | Value |
|----------|-------|
| `NEXT_PUBLIC_LS_LIFETIME_URL` | `https://algorhytme.lemonsqueezy.com/checkout/buy/580467e8-...` |
| `NEXT_PUBLIC_LS_MONTHLY_URL` | `https://algorhytme.lemonsqueezy.com/checkout/buy/ce08d922-...` |
| `LEMONSQUEEZY_VARIANT_ID_LIFETIME` | `1682787` |
| `LEMONSQUEEZY_VARIANT_ID_MONTHLY` | `1682639` |

3. Redeploy web app dari Vercel dashboard.

#### Step 2: Verifikasi Payment Flow (~20 mnt)
Lihat **§4.4** — test webhook, verifikasi Supabase, test aktivasi extension.

#### Step 4: Build, Lint, Test (~15 mnt)
```bash
cd app
npm run typecheck && npm run lint && npm run test
cd ../web
npx tsc --noEmit && npm run lint && npm run build
```

#### Step 5: Version Bump & Changelog (~10 mnt)
- `app/package.json`: version `1.0.0` → `1.1.0`
- Update `CHANGELOG.md`:

```markdown
## [1.1.0] - 2026-05-21

### Added
- LemonSqueezy payment integration (Lifetime, Monthly, Yearly)
- HMAC request signing untuk API authentication
- Multi-entropy device binding (extension ID + UUID + install timestamp)
- Key format validation (regex) sebelum hashing
- License lockout setelah 5 failed validations (15 menit cooldown)
- Audit log untuk deactivation events

### Changed
- License validation: server reject → langsung free tier (tanpa grace period)
- Grace period: 7 hari, hanya untuk network errors
- Database: plaintext key column dihapus, gunakan HMAC key_hash eksklusif

### Security
- Semua CRITICAL audit findings resolved (C1, C3)
- Semua HIGH audit findings resolved (H1, H2, H3, H4)
- API endpoints sekarang memerlukan HMAC-signed requests
- Error responses seragam untuk mencegah key enumeration
- Timing-safe signature comparison
```

#### Step 6: QA Manual (~2 jam)
Jalankan checklist lengkap dari §5.2.

#### Step 7: Screenshots (~30 mnt)
5 screenshot 1280×800 PNG: popup, inline search, options page, text expansion, context menu.

#### Step 8: Build Final & Package (~15 mnt)
```bash
cd app
npx plasmo clean
npm run build       # pastikan PLASMO_PUBLIC_API_BASE benar
npm run package     # output: build/chrome-mv3-prod.zip
```
Verifikasi `manifest.json` di output build: version 1.1.0, permissions minimal, CSP valid.

#### Step 9: Upload ke CWS (~15 mnt)
1. Buka [Chrome Web Store Developer Dashboard](https://chrome.google.com/webstore/devconsole)
2. Upload `build/chrome-mv3-prod.zip`
3. Isi listing EN + ID (deskripsi dari `REVIEWER_NOTES.md`)
4. Upload icon 128×128 + 3–5 screenshots
5. Privacy: single purpose (text expansion), data collection: email only, NOT sold/abused
6. Privacy policy URL: `https://texty.algorhytme.site/privacy-policy`
7. Distribution: Free + Paid (purchase via website, NOT in Chrome)
8. **Submit for review**

#### Step 10: Tunggu Review (1–3 hari)
Monitor email. Common rejection reasons:
- "Permissions not justified" → perbaiki deskripsi
- "Host permissions too broad" → scoped hanya `texty.algorhytme.site`
- "CSP violation" → tidak ada `unsafe-eval`

---

## 7. Rencana Rollback & Mitigasi Risiko

### 7.1 Risiko & Mitigasi

| Risiko | Prob. | Impact | Mitigasi |
|--------|-------|--------|----------|
| CWS reject — permissions | Medium | High | Justifikasi detail di listing |
| CWS reject — `<all_urls>` | Medium | Medium | Argumen: productivity tool universal; exclude login/payment sites |
| CWS reject — CSP | Low | High | CSP compliant — no `unsafe-eval` |
| Webhook gagal | Low | High | Handler selalu return 200; monitoring di LS dashboard |
| Email tidak terkirim | Low | Medium | Monitoring Resend; fallback: query Supabase manual |
| Bug pasca-publish | Medium | Medium | QA manual menyeluruh; siapkan patch v1.1.1 |
| Resend domain `texty.app` | Medium | Low | Verifikasi domain di Resend; fallback ke `algorhytme.site` |

### 7.2 Rollback Prosedur

**Website (Vercel):** Dashboard → Deployments → "Promote to Production" deployment sebelumnya, atau `vercel rollback`.

**Database (Supabase):** Backup via Dashboard → Database → Backups. Restore jika diperlukan.

**Chrome Extension:** Upload versi baru (bump version → build → upload). Untuk emergency: unpublish item di CWS dashboard.

### 7.3 Emergency Contacts

| Layanan | Kontak |
|---------|--------|
| CWS Developer Support | [support.google.com/chrome_webstore](https://support.google.com/chrome_webstore/contact/developer) |
| Vercel | `support@vercel.com` |
| Supabase | `support@supabase.com` |
| LemonSqueezy | `support@lemonsqueezy.com` |
| Resend | `support@resend.com` |

---

## 8. Tugas, Kepemilikan, & Estimasi Waktu

Semua tugas dikerjakan oleh **1 Developer (solo)**. Estimasi total: **~4 jam** aktif + 1–3 hari tunggu review CWS.

| # | Tugas | Estimasi | Prioritas | Dependency |
|---|-------|----------|-----------|------------|
| T1 | Setup webhook LemonSqueezy + verifikasi secret | 10 mnt | P0 | — |
| T2 | Update Vercel env vars + redeploy | 15 mnt | P0 | T1 |
| T3 | Test webhook end-to-end + verifikasi Supabase/Resend | 20 mnt | P0 | T2 |
| T4 | Run typecheck + lint + test (app & web) | 15 mnt | P0 | — |
| T5 | Version bump (1.0.0 → 1.1.0) + changelog | 10 mnt | P0 | — |
| T6 | Build + package final | 15 mnt | P0 | T4, T5 |
| T7 | Manifest verification | 5 mnt | P0 | T6 |
| T8 | Security checks (env.example, gitignore, CSP) | 10 mnt | P1 | — |
| T9 | Screenshots 1280×800 (5 screenshots) | 30 mnt | P0 | — |
| T10 | CWS listing text (EN + ID) | 15 mnt | P0 | — |
| T11 | Manual QA — Extension (8 kategori) | 2 jam | P0 | T6 |
| T12 | Cross-version test (Chrome 116) | 30 mnt | P1 | T6 |
| T13 | Upload ke CWS + submit | 15 mnt | P0 | T6, T7, T9, T10, T11 |

**Urutan pengerjaan optimal:**
```
T1 → T2 → T3 → T4
T5, T9 (parallel)
T6
T7 → T8
T10, T11, T12, T13 (parallel setelah T7)
T14 (setelah semua di atas)
```

---

## 9. Checklist Pasca-Rilis

### Hari ke-0 (Setelah CWS Approve)

- [ ] Cek CWS dashboard — status "Published"
- [ ] Install dari Chrome Web Store (bukan unpacked), test semua fitur
- [ ] Cek Vercel logs — "Texty:" errors
- [ ] Cek Supabase — license activations
- [ ] Cek Resend — email delivery rate
- [ ] Cek LemonSqueezy — webhook delivery success rate
- [ ] Lakukan test purchase → refund (verifikasi full cycle)

### Hari ke-1 sampai ke-7

- [ ] Monitor CWS reviews & ratings
- [ ] Monitor error rates di Vercel + Supabase
- [ ] Monitor LemonSqueezy conversion rate
- [ ] Triage bug reports → rencanakan patch v1.1.1

### Minggu ke-2 sampai ke-4

- [ ] Analisis user behavior (snippet count, tier distribution)
- [ ] Rencanakan fitur v1.2.0 berdasarkan feedback
- [ ] Setup Sentry/error tracking (opsional)
- [ ] Setup analytics (opsional, privacy-focused)

---

## 10. Dokumentasi & Komunikasi

### 10.1 Dokumen yang Perlu Diupdate

| Dokumen | Update |
|---------|--------|
| `CHANGELOG.md` | Entry 1.1.0 |
| `REVIEWER_NOTES.md` | Update URL, pricing, HMAC auth note |
| `README.md` | Link CWS setelah publish; env vars section |
| `DEPLOYMENT.md` | LemonSqueezy setup steps |
| `docs/plan-release.md` | Checklist progress (dokumen ini) |

### 10.2 Release Notes

**EN (CWS "What's new"):**
```
Texty 1.1.0 — Payment integration & security hardening

- Pro subscriptions now available via LemonSqueezy (Lifetime, Monthly, Yearly)
- HMAC-authenticated API — all license endpoints now require signed requests
- Stronger device binding with multi-entropy device fingerprinting
- Server-rejected licenses immediately revert to free tier (no grace period)
- Network error grace period: 7 days for offline tolerance
- License key is never stored in plaintext on our servers
```

**ID (website/blog):**
```
Texty 1.1.0 — Integrasi pembayaran & peningkatan keamanan

- Langganan Pro kini tersedia via LemonSqueezy (Lifetime, Bulanan, Tahunan)
- API terautentikasi HMAC — semua endpoint lisensi memerlukan request bertanda tangan
- Device binding lebih kuat dengan multi-entropy fingerprinting
- Lisensi yang ditolak server langsung kembali ke free tier
- Toleransi offline: grace period 7 hari untuk masalah jaringan
- License key tidak pernah disimpan dalam plaintext di server
```

---

## Lampiran: Checklist Pra-Rilis Ringkas

```
☐ T1: Webhook LemonSqueezy setup + secret dicatat
☐ T2: Vercel env vars di-update + redeploy
☐ T3: Webhook test end-to-end berhasil
☐ T4: typecheck + lint + test — all passing
☐ T5: Version 1.1.0 + CHANGELOG.md updated
☐ T6: Build + package → ZIP file sukses
☐ T7: manifest.json verified
☐ T8: Security checks — env.example bersih, CSP valid
☐ T9: 5 screenshots 1280×800
☐ T10: CWS listing text EN + ID siap
☐ T11: Manual QA — 8 kategori lolos
☐ T12: Chrome 116 minimum version test
☐ T13: Upload ke CWS + submit for review
```

---

**Next Action:** T1 — Setup webhook LemonSqueezy (Settings → Webhooks → Add webhook), lalu T2 — update Vercel env vars.