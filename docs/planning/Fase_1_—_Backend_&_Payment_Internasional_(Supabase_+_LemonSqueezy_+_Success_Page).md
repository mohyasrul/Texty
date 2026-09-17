# Fase 1 — Backend & Payment Internasional (Supabase + LemonSqueezy + Success Page)

## Tujuan

Mengaktifkan jalur pembelian internasional end‑to‑end: user klik CTA di landing → checkout LemonSqueezy → webhook membuat license di Supabase → email + halaman `/success` menampilkan key → user paste di extension → endpoint `/api/license/activate` memvalidasi & extension unlock Pro Lifetime. Indonesia/Midtrans **tidak termasuk** di sini (itu Fase 2).

Referensi: file:docs/planning/Komprehensif_Planning.md Bagian 4, 5.1, dan 6.

## Scope

| Area | File / Modul | Perubahan |
| --- | --- | --- |
| Schema DB | file:web/supabase/migrations/0001_init.sql (baru) | Tabel `users`, `licenses`, `payments`, `device_activations` (sesuai Bagian 4.2) |
| Supabase client | file:web/src/lib/supabase/server.ts (baru) | Service‑role client untuk webhook & API routes |
| License utils | file:web/src/lib/license.ts (baru) | `generateLicenseKey()` format `TXTY-XXXX-XXXX-XXXX-XXXX`, `hashDeviceId()` |
| Webhook LS | file:web/src/app/api/webhooks/lemonsqueezy/route.ts (baru) | Verify HMAC `X-Signature`, handle `order_created` & `subscription_payment_success`, upsert user + license + payment |
| Activate API | file:web/src/app/api/license/activate/route.ts (baru) | Body `{ key, deviceId }` → cek licenses + register di `device_activations` (limit 3 untuk Lifetime) → return `{ tier, valid, email, expiresAt? }` |
| Validate API | file:web/src/app/api/license/validate/route.ts (baru) | Body `{ key, deviceId }` → re‑check status, update `lastValidatedAt`, return tier saat ini (mendukung revocation/refund) |
| Success page | file:web/src/app/`[lang]/success/page.tsx` (baru) | Server component: ambil license by `?order_id=` dari Supabase, tampilkan key + tombol "Open in Extension" + bundle upsell |
| Email license | file:web/src/lib/email/license.ts (baru) | Template Resend (id/en) |
| Pricing CTA | file:web/src/components/Pricing.tsx | Ganti `alert()` Pro Lifetime → redirect ke checkout LS (env `NEXT_PUBLIC_LS_LIFETIME_URL`); Free → redirect Chrome Web Store; Pro Sync masih disabled (Fase 5) |
| Hero CTA | file:web/src/components/Hero.tsx | Tombol install → redirect Chrome Web Store URL (env `NEXT_PUBLIC_CWS_URL`) |
| Extension wiring | file:app/src/services/license.ts | `activate(key)` panggil `${API_BASE}/api/license/activate`; `validate()` panggil endpoint validate; `API_BASE` dari env build (`process.env.PLASMO_PUBLIC_API_BASE`) |
| Periodic re‑validate | file:app/src/background/index.ts | Tambah `chrome.alarms.create("texty-revalidate", { periodInMinutes: 60*24*7 })` + handler; manifest tambah permission `"alarms"` |
| Env documentation | file:web/.env.example (baru) | Daftar semua env (lihat di bawah) |

**Env wajib (didokumentasikan, nilai diisi user):**

```
SUPABASE_URL=
SUPABASE_SERVICE_ROLE_KEY=
LEMONSQUEEZY_WEBHOOK_SECRET=
LEMONSQUEEZY_API_KEY=
NEXT_PUBLIC_LS_LIFETIME_URL=
NEXT_PUBLIC_CWS_URL=
RESEND_API_KEY=
RESEND_FROM_EMAIL=
```

**Out of scope (Fase 1):**

- Midtrans / IDR pricing (Fase 2).
- Cloud sync `pull/push` (Fase 5).
- Halaman `/account`, `/legal/*`, `/checkout` (Fase 2/3 — Phase 1 hanya butuh `/success`).
- Refund flow otomatis (manual via dashboard LS, webhook `subscription_cancelled` ditangani minimal: set `licenses.status = 'refunded'`).

## Aturan Next.js 16

file:web/AGENTS.md mengingatkan Next.js 16 punya breaking changes. Sebelum menulis API route atau layout baru, **wajib** baca dokumen relevan di `node_modules/next/dist/docs/` (terutama tentang Route Handlers, dynamic params async, dan environment variables). Pola di file:web/src/app/`[lang]/layout.tsx` (`params: Promise<{ lang }>`) menunjukkan params sudah async — terapkan konsisten.

## Sequence diagram (Internasional)

```mermaid
sequenceDiagram
    participant U as User
    participant LP as Landing /pricing
    participant LS as LemonSqueezy
    participant WH as /api/webhooks/lemonsqueezy
    participant DB as Supabase
    participant EM as Resend
    participant SP as /success
    participant EXT as Extension
    U->>LP: Klik "Get Lifetime $29"
    LP->>LS: Redirect checkout
    U->>LS: Bayar
    LS->>WH: order_created (signed)
    WH->>WH: verify HMAC
    WH->>DB: insert user+license+payment
    WH->>EM: kirim license key
    LS-->>U: redirect /success?order_id=...
    U->>SP: lihat key + tombol Activate
    U->>EXT: paste key, klik Activate
    EXT->>+WH: POST /api/license/activate {key,deviceId}
    WH->>DB: verify + register device
    WH-->>-EXT: {tier:"lifetime",valid:true}
    EXT->>EXT: simpan License → unlock unlimited
```

## Wireframe — `/success` page

```wireframe

<html>
<head>
<style>
  body{font-family:sans-serif;margin:0;background:#FAF7F2;color:#1C1C1C}
  .wrap{max-width:560px;margin:64px auto;padding:40px;background:#fff;border:1px solid #E8DFD0;border-radius:16px;text-align:center}
  .check{width:56px;height:56px;border-radius:50%;background:#C04A3A;color:#fff;line-height:56px;font-size:28px;margin:0 auto 16px}
  h1{font-size:24px;margin:0 0 8px}
  p{color:#7A7268;font-size:14px;line-height:1.5;margin:0 0 24px}
  .key{font-family:monospace;font-size:18px;padding:14px;background:#FAF7F2;border:1px dashed #C04A3A;border-radius:10px;letter-spacing:.05em;margin-bottom:8px;user-select:all}
  .copy{font-size:12px;color:#7A7268;margin-bottom:24px;cursor:pointer}
  .btn{display:block;width:100%;padding:12px;border-radius:10px;background:#1C1C1C;color:#fff;border:none;font-weight:500;cursor:pointer;margin-bottom:10px;text-decoration:none;box-sizing:border-box}
  .btn.outline{background:#fff;color:#1C1C1C;border:1px solid #E8DFD0}
  .upsell{margin-top:28px;padding:16px;background:#FAF7F2;border-radius:10px;font-size:13px;color:#7A7268}
</style>
</head>
<body>
<div class="wrap">
  <div class="check">✓</div>
  <h1>Payment successful</h1>
  <p>Your Pro Lifetime license is ready. We've also emailed it to you.</p>
  <div class="key" data-element-id="license-key">TXTY-A1B2-C3D4-E5F6-G7H8</div>
  <div class="copy" data-element-id="copy-btn">📋 Copy key</div>
  <a class="btn" data-element-id="open-ext-btn" href="#">Open Texty Extension</a>
  <a class="btn outline" data-element-id="install-ext-btn" href="#">Install from Chrome Web Store</a>
  <div class="upsell">💡 Add 1 year of <b>Pro Sync</b> for just $10 more · <a data-element-id="upsell-btn" href="#">Add now</a></div>
</div>
</body>
</html>
```

## Verifikasi & Commit Gates

Setiap ticket = 1 commit. Sebelum `git commit`:

1. `cd web && npm install && npx tsc --noEmit && npm run lint && npm run build` harus sukses.
2. `cd app && npm run build` harus tetap sukses (untuk ticket yang menyentuh `app/services/license.ts`).
3. Tidak boleh commit secret asli — `.env.local` di `.gitignore`; hanya `.env.example` yang di‑commit.
4. SQL migration disimpan sebagai file (idempotent dengan `create table if not exists`); tidak perlu apply ke instance saat commit.

Format commit message:

- `feat(web): add Supabase schema and license utilities (Phase 1)`
- `feat(web): add LemonSqueezy webhook and license API routes (Phase 1)`
- `feat(web,app): wire success page, CTAs, and extension activation API (Phase 1)`

# Epic: Implementasi Fase 0 & 1 Texty Extension per Komprehensif_Planning.md

---

# P1-T1 · Supabase schema + license utilities + .env.example

Fondasi Fase 1: SQL migration + helper modul + dokumentasi env. Tidak ada perubahan UI di ticket ini.

**Files:**

- Buat file:web/supabase/migrations/0001_init.sql dengan tabel `users`, `licenses`, `payments`, `device_activations` (kolom sesuai spec Fase 1, gunakan `create table if not exists`, FK + index pada `licenses.key` UNIQUE, `licenses.user_id`, `device_activations.license_id`).
- Buat file:web/src/lib/supabase/server.ts — export `getServiceRoleClient()` menggunakan `@supabase/supabase-js` (tambahkan ke `dependencies` di `web/package.json`). Throw jika env tidak ada.
- Buat file:web/src/lib/license.ts:
  - `generateLicenseKey()`: 16 byte random base32 → split jadi 4 grup 4 char → prefix `TXTY-`.
  - `hashDeviceId(raw: string)`: SHA‑256 hex (web crypto).
- Buat file:web/.env.example berisi semua env name (kosong values) sesuai spec Fase 1.
- Pastikan `web/.gitignore` sudah mengabaikan `.env.local` (cek; tambah jika tidak).

**Acceptance Criteria:**

- `cd web && npm install && npx tsc --noEmit && npm run build` sukses.
- File SQL valid (parsable; `create table if not exists` semua).
- `generateLicenseKey()` selalu menghasilkan format `^TXTY(-[A-Z0-9]{4}){4}$`.
- Tidak ada `.env.local` di‑commit.

**Commit:** `feat(web): add Supabase schema and license utilities (Phase 1)`.

# Epic: Implementasi Fase 0 & 1 Texty Extension per Komprehensif_Planning.md

---

# P1-T2 · LemonSqueezy webhook + license activate/validate API routes

Implementasi backend payment & license. **Wajib** baca `node_modules/next/dist/docs/` tentang Route Handlers Next.js 16 sebelum menulis kode (lihat file:web/AGENTS.md).

**Files:**

- Buat file:web/src/app/api/webhooks/lemonsqueezy/route.ts:
  - `POST` handler. Baca raw body (`await req.text()`), verifikasi header `x-signature` dengan HMAC SHA256 menggunakan `LEMONSQUEEZY_WEBHOOK_SECRET` (timing‑safe compare).
  - Switch berdasarkan `meta.event_name`:
    - `order_created`: extract `customer_email`, `order_id`, `total`, `currency`. Upsert `users` (by email). Generate license key. Insert `licenses` (tier `lifetime`, status `active`, gateway `lemonsqueezy`, `gateway_customer_id`). Insert `payments`. Kirim email via Resend (file:web/src/lib/email/license.ts).
    - `subscription_payment_success`: extend `expires_at` license tier `sync`.
    - `subscription_cancelled` / `order_refunded`: set `licenses.status = 'refunded'`.
  - Return `Response.json({ ok: true })` selalu (200) setelah signature verified, agar LS tidak retry; log error internal.
- Buat file:web/src/lib/email/license.ts: helper `sendLicenseEmail({ to, key, lang })` pakai Resend REST. Template id/en sederhana inline.
- Buat file:web/src/app/api/license/activate/route.ts:
  - Body `{ key, deviceId }`. Hash deviceId. Cari license by key.
  - Jika tidak ada / status ≠ `active` → return `{ valid: false, reason }`.
  - Hitung device aktif untuk license tsb. Limit: lifetime 3, sync 5. Jika baru, insert; jika sudah ada, update `last_seen_at`.
  - Update `licenses.last_validated_at`.
  - Return `{ valid: true, tier, email, expiresAt }`.
- Buat file:web/src/app/api/license/validate/route.ts: subset activate — tanpa register device baru jika sudah penuh, hanya update `last_seen_at`.
- Tambah `@supabase/supabase-js` ke `dependencies` di file:web/package.json jika belum ada (dari ticket P1‑T1).

**Acceptance Criteria:**

- `cd web && npx tsc --noEmit && npm run lint && npm run build` sukses.
- Webhook menolak request dengan signature salah (return 401).
- Activate dengan key tidak dikenal → `{ valid: false }`.
- Activate device ke‑4 untuk license lifetime → `{ valid: false, reason: "DEVICE_LIMIT" }`.
- Re‑validate yang sukses memperbarui `last_validated_at` di DB (verifikasi via SELECT manual oleh user, tidak diuji otomatis).

**Commit:** `feat(web): add LemonSqueezy webhook and license API routes (Phase 1)`.

# Epic: Implementasi Fase 0 & 1 Texty Extension per Komprehensif_Planning.md

---

# P1-T3 · Success page + Pricing/Hero CTAs + extension activate() wiring + alarm

Sambungkan ujung‑ke‑ujung: landing page mengarah ke checkout, halaman success menampilkan key, extension menelepon endpoint asli, dan re‑validasi periodik 7 hari aktif.

**Files (web):**

- Buat file:web/src/app/`[lang]/success/page.tsx`:
  - Server component, terima `searchParams` Promise (Next.js 16 async). Ambil `order_id`.
  - Query Supabase: `select * from payments p join licenses l on l.id = p.license_id where p.gateway_payment_id = $1`.
  - Render sesuai wireframe spec (key, copy, buttons, upsell). Jika order_id tidak ditemukan / belum di‑process, tampilkan state polling sederhana ("We're processing your payment, refresh in a few seconds.").
  - Tombol "Open Texty Extension" → link ke Chrome extension page (`chrome://extensions/?id=...` tidak bisa di‑open via web, gunakan instruksi: "Pin extension → Settings → paste key").
- Edit file:web/src/components/Pricing.tsx:
  - Hapus `showToast`. Buat handler:
    - Free → `window.location.href = process.env.NEXT_PUBLIC_CWS_URL || '#'`.
    - Pro Lifetime → `window.location.href = process.env.NEXT_PUBLIC_LS_LIFETIME_URL || '#'`.
    - Pro Sync → tetap disabled dengan tooltip "Coming soon" (Fase 5).
  - CTA bawah (`faqDict.ctaBtn`) → CWS URL.
- Edit file:web/src/components/Hero.tsx: tombol install → CWS URL.

**Files (extension):**

- Edit file:app/src/services/license.ts:
  - Tambah `const API_BASE = process.env.PLASMO_PUBLIC_API_BASE || "https://texty.app"`.
  - Implement `activate(key, deviceId)` real: `fetch(API_BASE + "/api/license/activate", {method:"POST", body: JSON.stringify({key, deviceId})})`. Map response ke `License` dan simpan. Pertahankan `activateStub` sebagai fallback jika `process.env.NODE_ENV !== "production"` dan env API_BASE tidak di‑set (berguna untuk dev).
  - Tambah `validate(): Promise<License>` yang panggil `/api/license/validate` dan update local; jika offline, return cached license (grace period). Jika response `valid: false`, tetap pertahankan tier sampai 30 hari berlalu sejak `lastValidatedAt` (sesuai spec Bagian 4.4).
  - Helper `getDeviceId()`: hash dari `navigator.userAgent + chrome.runtime.id + (storage 'texty_install_time' atau Date.now()).toString()`.
- Edit file:app/src/options.tsx: ganti pemanggilan `activateStub` di handler tombol Activate menjadi `activate(key, await getDeviceId())`.
- Edit file:app/src/background/index.ts:
  - Tambah `chrome.alarms.create("texty-revalidate", { periodInMinutes: 60 * 24 * 7 })` di `onInstalled`.
  - Tambah `chrome.alarms.onAlarm.addListener` yang panggil `validate()` (import dari `../services/license`) jika tier ≠ free.
- Edit file:app/package.json field `manifest.permissions`: tambah `"alarms"`.

**Acceptance Criteria:**

- `cd web && npx tsc --noEmit && npm run lint && npm run build` sukses.
- `cd app && npm run build` sukses; `manifest.json` ter‑emit memuat `"alarms"`.
- Klik "Get Lifetime Deal" di landing → redirect ke nilai `NEXT_PUBLIC_LS_LIFETIME_URL` (atau `#` jika kosong di dev).
- `/success?order_id=xxx` me‑render layout sesuai wireframe (state empty boleh saat data belum ada).
- Activate di Options dengan key valid memanggil endpoint asli (verifikasi via Network tab).

**Commit:** `feat(web,app): wire success page, CTAs, and extension activation (Phase 1)`.
