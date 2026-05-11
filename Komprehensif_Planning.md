## Observasi Singkat
Texty adalah Chrome Extension text expander (Plasmo + React + Tailwind) dengan filosofi **"Pragmatic Expander"**: local-first storage (`chrome.storage.local`), prefix custom (default `;;`), trigger pada spasi, fitur "Highlight & Save" via context menu, dan "Inline Search" dropdown. Landing page (`web/`) sudah memakai Next.js 16 + i18n (id/en) dengan section Pricing (Free / Pro Lifetime $29 / Pro Sync $18/yr) — namun semua tombol CTA masih `alert()` placeholder. Belum ada backend, auth, payment, license validation, atau cloud sync. Dokumen `konsepv2.md` secara eksplisit melindungi margin dengan memisahkan local vs cloud.

### 2. Outline Lengkap `ROADMAP.md`

#### Bagian 0 — Executive Summary
- Ringkasan 1 paragraf status proyek saat ini (extension MVP sudah jalan, landing page statis tanpa payment).
- Tabel "Status Saat Ini" vs "Target Setelah Implementasi" dengan kolom: Komponen | Sekarang | Target.
- Komponen yang dipetakan: Extension Core, Cloud Sync, Auth, Pricing Page, Payment (Intl), Payment (ID), License Validation, Analytics.

#### Bagian 1 — Improvement Chrome Extension (`app/`)
Susun sebagai checklist berprioritas (P0/P1/P2):

**1.1 Hardening Core Expander** (P0)
- Referensi file `file:app/src/contents/expander.ts` — catat keterbatasan saat ini: tidak ada undo (Ctrl+Z), tidak handle Shadow DOM (Gmail compose, Notion editor), tidak handle iframe Slate/Lexical/ProseMirror dengan benar.
- Tambah: undo support (simpan original text + cursor position sebelum replace), trigger expansion juga pada `Tab` dan `Enter` (opsional via setting), case-sensitive toggle.
- Tambah whitelist/blacklist domain di settings (`file:app/src/options.tsx`).

**1.2 Variabel & Placeholder Sederhana** (P1)
- Dukung placeholder minimal: `{cursor}`, `{date}`, `{time}`, `{clipboard}`. Hindari scripting kompleks (sesuai janji `konsepv2.md` bagian FAQ q3).
- Update `Snippet` type di `file:app/src/services/storage.ts` tetap kompatibel (tambah `hasVariables: boolean` opsional).

**1.3 Folders / Tags untuk Snippet** (P1)
- Tambah field `folder?: string` atau `tags?: string[]` di `Snippet`.
- Update `file:app/src/options.tsx` Master List jadi tree/grouped view.

**1.4 Onboarding Screen** (P0)
- Tambah file baru `app/src/onboarding.tsx` (tab page) yang dibuka saat `chrome.runtime.onInstalled.addListener` di `file:app/src/background/index.ts` mendeteksi `reason === "install"`.
- Konten: 3 step (set prefix, buat snippet pertama, demo expansion).

**1.5 Free Tier Enforcement (10 snippet limit)** (P0)
- Di `saveSnippet()` dalam `file:app/src/services/storage.ts`: cek `licenseTier` dari storage; jika `free` dan `snippets.length >= 10`, lempar error "Upgrade to Pro Lifetime to create unlimited snippets".
- Tambah modul baru `app/src/services/license.ts` yang ekspor: `getLicense()`, `setLicense(license)`, `isPro()`, `isSyncActive()`.

**1.6 License Activation UI** (P0)
- Tambah section "License" di Settings modal `file:app/src/options.tsx`: input license key + tombol "Activate".
- Activation memanggil endpoint backend (lihat Bagian 6) lalu simpan ke `chrome.storage.local` dengan struktur:
  ```
  { tier: "free|lifetime|sync", licenseKey, email, activatedAt, expiresAt?, lastValidatedAt }
  ```

**1.7 Cloud Sync Engine** (P1 — hanya untuk tier Sync)
- Tambah `app/src/services/sync.ts`: pull/push snippet ke Supabase via REST + Bearer JWT.
- Strategi konflik: last-write-wins berbasis `updatedAt` (tambah field di `Snippet`).
- Trigger: on storage change (debounced 5s) + on extension startup.
- Toggle on/off di Settings; kalau off, fallback murni local.

**1.8 Telemetry Minimalis (Opt-in)** (P2)
- Event: `snippet_created`, `snippet_expanded`, `upgrade_clicked` — tanpa konten snippet, hanya count. Plausible/PostHog self-host atau Supabase table.

**1.9 Permission & Manifest Audit** (P0)
- Update `file:app/package.json` field `manifest` sebelum submit Chrome Web Store: tambah `description`, `version`, justifikasi `host_permissions`, dan icons (16/32/48/128).
- Catat policy compliance Chrome Web Store (single purpose, privacy policy URL).

#### Bagian 2 — Landing Page Improvements (`web/`)
**2.1 Wiring CTA ke Payment** (P0)
- Ganti semua `alert()` di `file:web/src/components/Pricing.tsx` (3 tombol: Free, Pro Lifetime, Pro Sync) dengan handler real:
  - Free → redirect ke Chrome Web Store URL.
  - Pro Lifetime / Pro Sync → buka modal pemilih region (Indonesia → Midtrans, lainnya → LemonSqueezy) atau auto-detect via geo-IP/locale.
- Sama untuk CTA di `file:web/src/components/Hero.tsx` dan tombol di `file:web/src/components/Pricing.tsx` bagian CTA bawah.

**2.2 Halaman Tambahan** (P0)
Buat route baru di bawah `file:web/src/app/[lang]/`:
- `checkout/page.tsx` — pemilihan region & gateway.
- `success/page.tsx` — landing setelah payment sukses, tampilkan license key + tombol "Open Texty Extension".
- `account/page.tsx` — login dengan email magic link (Supabase Auth) untuk lihat license & invoice.
- `legal/privacy/page.tsx`, `legal/terms/page.tsx`, `legal/refund/page.tsx` — wajib untuk Chrome Web Store + payment gateway.
- `docs/page.tsx` (opsional) — quick start guide.

**2.3 Dynamic Pricing per Region** (P1)
- Deteksi locale dari `params.lang` di `file:web/src/app/[lang]/page.tsx`. Jika `id`, tampilkan harga IDR (Pro Lifetime Rp 449.000, Pro Sync Rp 39.000/bln atau Rp 290.000/thn — angka dipertimbangkan ulang di Bagian 3) dan label "Bayar via QRIS/GoPay/OVO/Transfer Bank".
- Tambah key baru di `file:web/src/dictionaries/id.json` & `file:web/src/dictionaries/en.json` untuk harga IDR/USD masing-masing.

**2.4 SEO & Sosial** (P1)
- Lengkapi `file:web/src/app/sitemap.ts`, `file:web/src/app/robots.ts`, `file:web/src/app/opengraph-image.tsx` agar mencakup route baru.
- Tambahkan struktur data JSON-LD `SoftwareApplication` di metadata `file:web/src/app/[lang]/layout.tsx`.

**2.5 Webhook Receiver** (P0)
- Buat API route `web/src/app/api/webhooks/lemonsqueezy/route.ts` dan `web/src/app/api/webhooks/midtrans/route.ts` untuk verifikasi signature & generate license. (Catatan: ikuti `file:web/AGENTS.md` — Next.js 16 punya breaking changes; baca docs di `node_modules/next/dist/docs/` sebelum menulis.)

#### Bagian 3 — Strategi Pricing
Tabel keputusan pricing final:

| Plan | USD (LemonSqueezy) | IDR (Midtrans) | Storage | Target |
|---|---|---|---|---|
| Free | $0 | Rp 0 | Local, max 10 snippet | Trial user |
| Pro Lifetime | $29 sekali | Rp 449.000 sekali | Local, unlimited + Export/Import | Mayoritas pembeli (anchor utama) |
| Pro Sync | $18/thn atau $2/bln | Rp 290.000/thn atau Rp 29.000/bln | Cloud + Local | Power user multi-device |

Pertimbangan tambahan:
- **Early Bird LTD**: $19 untuk 100 user pertama (timer di landing page) → konversi cepat, sesuai strategi `konsepv1.md`.
- **PPP (Purchasing Power Parity)**: opsional, LemonSqueezy support otomatis. Untuk Indonesia, pakai harga IDR via Midtrans saja agar tidak overlap.
- **Bundling**: Lifetime + 1 tahun Sync = $39 (diskon $8) sebagai upsell di success page.
- **Refund policy**: 14 hari money-back guarantee (wajib untuk LemonSqueezy MoR).

#### Bagian 4 — Sistem Subscription (Internasional + Lokal)
**4.1 Pemilihan Gateway per Region**

| Region | Gateway | Alasan |
|---|---|---|
| Global (selain ID) | LemonSqueezy | Merchant of Record, handle VAT/tax, payout USD, support Lifetime + recurring |
| Indonesia | Midtrans | QRIS, GoPay, OVO, DANA, ShopeePay, VA bank, Indomaret/Alfamart, settle IDR |

**4.2 Skema Database (Supabase PostgreSQL)**
Tabel yang perlu dibuat:
- `users` (id, email, created_at)
- `licenses` (id, user_id, key, tier, status, gateway, gateway_customer_id, gateway_subscription_id, expires_at, created_at)
- `payments` (id, license_id, gateway, gateway_payment_id, amount, currency, status, raw_payload, created_at)
- `device_activations` (id, license_id, device_fingerprint, last_seen_at) — untuk batas device (mis. Lifetime: 3 device, Sync: 5 device).
- `snippets` (untuk Sync tier — id, user_id, shortcut, content, folder, updated_at, deleted_at)

**4.3 License Key Format**
- Format: `TXTY-XXXX-XXXX-XXXX-XXXX` (UUIDv4 base32-encoded, 20 char).
- Generate saat webhook payment sukses, kirim via email + tampil di success page.

**4.4 Validation Strategy (Local-First Friendly)**
- Extension validasi license **online sekali saat aktivasi**, lalu cache hasil di `chrome.storage.local`.
- Re-validasi periodik: setiap 7 hari (background alarm). Jika offline > 30 hari, tetap allow (grace period) — sesuai janji "local-first".
- Sync tier: validasi tiap kali pull/push (token-based).

#### Bagian 5 — Flow Pembayaran User

**5.1 Sequence Diagram — Pembelian Internasional (LemonSqueezy)**
```mermaid
sequenceDiagram
    participant U as User
    participant LP as Landing Page (Next.js)
    participant LS as LemonSqueezy Checkout
    participant WH as Webhook Endpoint (/api/webhooks/lemonsqueezy)
    participant DB as Supabase DB
    participant EM as Email (Resend)
    participant EXT as Texty Extension

    U->>LP: Klik "Get Lifetime Deal"
    LP->>LP: Deteksi region (non-ID)
    LP->>LS: Redirect ke checkout URL + custom_data{email}
    LS->>U: Tampilkan form pembayaran (kartu/PayPal)
    U->>LS: Bayar
    LS->>WH: POST order_created (signed)
    WH->>WH: Verifikasi HMAC signature
    WH->>DB: Insert user + license + payment
    WH->>EM: Kirim email berisi license key
    LS-->>U: Redirect ke /success?order_id=...
    LP->>DB: Fetch license by order_id
    LP->>U: Tampilkan license key + tombol "Activate in Extension"
    U->>EXT: Buka Settings → paste key → Activate
    EXT->>WH: POST /api/license/activate {key, deviceId}
    WH->>DB: Validate + register device
    WH-->>EXT: {tier: "lifetime", valid: true}
    EXT->>EXT: Simpan ke chrome.storage.local, unlock unlimited
```

**5.2 Sequence Diagram — Pembelian Indonesia (Midtrans Snap)**
```mermaid
sequenceDiagram
    participant U as User
    participant LP as Landing Page
    participant API as /api/checkout/midtrans
    participant MT as Midtrans Snap
    participant WH as /api/webhooks/midtrans
    participant DB as Supabase
    participant EM as Email

    U->>LP: Klik "Dapatkan Lifetime Deal" (locale=id)
    LP->>API: POST {plan, email}
    API->>MT: Create transaction (server-side, secret key)
    MT-->>API: {snap_token}
    API-->>LP: {snap_token}
    LP->>MT: Buka Snap popup (snap.js)
    U->>MT: Pilih QRIS/GoPay/OVO/VA/Alfamart
    U->>MT: Bayar
    MT->>WH: POST notification (signed dengan SHA512)
    WH->>WH: Verifikasi signature_key
    WH->>DB: Insert license + payment (status: paid)
    WH->>EM: Kirim license key (Bahasa Indonesia)
    MT-->>U: Redirect /success
    U->>EXT: Activate license (sama seperti flow internasional)
```

**5.3 Flow Subscription Renewal (Pro Sync only)**
- LemonSqueezy: webhook `subscription_payment_success` → extend `expires_at` di DB.
- Midtrans: gunakan **Midtrans Subscription API** (recurring) atau opsi manual renewal via email reminder 7 hari sebelum expired. Rekomendasi: **manual renewal email + 1-click pay** untuk tier Sync IDR (lebih sederhana, hindari kompleksitas tokenization kartu).

**5.4 Flow Refund**
- User email support → admin trigger refund di dashboard gateway → webhook `refund` → set `licenses.status = 'refunded'` → extension re-validate dalam 7 hari → revert ke Free tier (snippet > 10 disembunyikan, tidak dihapus).

#### Bagian 6 — Backend & License Server
- **Stack**: Supabase (Postgres + Auth + Edge Functions) — free tier cukup untuk awal.
- **API Routes** (di Next.js `web/src/app/api/`):
  - `POST /api/checkout/midtrans` — buat Snap token.
  - `POST /api/checkout/lemonsqueezy` — opsional (umumnya pakai hosted checkout link).
  - `POST /api/webhooks/lemonsqueezy` — verify HMAC `X-Signature`.
  - `POST /api/webhooks/midtrans` — verify `signature_key = sha512(order_id+status_code+gross_amount+ServerKey)`.
  - `POST /api/license/activate` — extension call, register device.
  - `POST /api/license/validate` — extension periodic check.
  - `POST /api/sync/pull` & `POST /api/sync/push` — hanya tier Sync, pakai JWT Supabase Auth.
- **Env Variables** (dokumentasikan di file): `SUPABASE_URL`, `SUPABASE_SERVICE_ROLE_KEY`, `LEMONSQUEEZY_API_KEY`, `LEMONSQUEEZY_WEBHOOK_SECRET`, `MIDTRANS_SERVER_KEY`, `MIDTRANS_CLIENT_KEY`, `MIDTRANS_IS_PRODUCTION`, `RESEND_API_KEY`.

#### Bagian 7 — Hal Esensial Lainnya
**7.1 Legal & Compliance**
- Privacy Policy (wajib Chrome Web Store) — jelaskan data lokal, opsi cloud sync, no tracking konten snippet.
- Terms of Service.
- Refund Policy (14 hari).
- Subprocessor list (Supabase, LemonSqueezy, Midtrans, Resend, Vercel).

**7.2 Email Transactional**
- Provider: **Resend** (free tier 100/hari) — kirim license key, receipt, renewal reminder, refund confirmation.
- Template per locale (id/en).

**7.3 Customer Support**
- Email-based: `support@texty.app` + Crisp/Intercom widget di landing (opsional).
- Knowledge base di `/[lang]/docs`.

**7.4 Analytics**
- Vercel Analytics (sudah ada di `file:web/src/app/[lang]/layout.tsx`) untuk landing.
- PostHog/Plausible untuk funnel: visit → install → activate → upgrade.

**7.5 Anti-Piracy (Light)**
- Device fingerprint sederhana di extension (tidak invasive — hash dari UA + install time).
- Batas device per license: Lifetime 3, Sync 5.
- Tidak DRM berat — fokus user yang mau bayar.

**7.6 Chrome Web Store Submission**
- Privacy Policy URL.
- Screenshot 1280×800 (5 buah).
- Promo tile.
- Single Purpose statement.
- Justifikasi `host_permissions: ["https://*/*"]` (untuk content script di semua web app).

#### Bagian 8 — Roadmap & Milestone
Gantt-style atau tabel fase:

| Fase | Durasi | Deliverable |
|---|---|---|
| **Fase 0 — Polish MVP Extension** | Minggu 1–2 | Onboarding, free tier limit, undo, license activation UI (stub) |
| **Fase 1 — Backend & Payment Internasional** | Minggu 3–4 | Supabase setup, LemonSqueezy integration, webhook, success page, license API |
| **Fase 2 — Payment Lokal Indonesia** | Minggu 5 | Midtrans Snap, webhook, IDR pricing di landing |
| **Fase 3 — Chrome Web Store Submission** | Minggu 6 | Legal pages, screenshot, submit, privacy policy |
| **Fase 4 — Launch & LTD Campaign** | Minggu 7 | Product Hunt, Reddit, cold DM ke VA/CS (sesuai `konsepv1.md`) |
| **Fase 5 — Cloud Sync (jika MRR cukup)** | Minggu 8+ | Sync engine di extension, snippets table, pull/push API |
| **Fase 6 — Tambahan** | Bulan 3+ | Variabel placeholder, folders, Firefox/Edge port, desktop (Tauri) — sesuai demand |

#### Lampiran A — Diagram Arsitektur Sistem
```mermaid
graph TD
    subgraph Browser
        EXT[Texty Extension<br/>chrome.storage.local]
    end
    subgraph Vercel
        LP[Landing Page<br/>Next.js]
        API[API Routes<br/>Webhooks + License]
    end
    subgraph Supabase
        AUTH[Auth]
        DB[(Postgres)]
    end
    subgraph Gateways
        LS[LemonSqueezy<br/>Internasional]
        MT[Midtrans<br/>Indonesia]
    end
    EM[Resend Email]

    EXT -->|activate/validate| API
    EXT -->|sync pull/push| API
    LP -->|checkout| LS
    LP -->|checkout snap| MT
    LS -->|webhook| API
    MT -->|webhook| API
    API --> DB
    API --> EM
    API --> AUTH
```

#### Lampiran B — Checklist Eksekusi (untuk dipakai sebagai task tracker)
Daftar checkbox `- [ ]` per item dari Bagian 1–7 agar bisa dipakai langsung sebagai project board.

---

### 3. Catatan Penyusunan
- Gunakan emoji ringan di heading (🚀 ⚙️ 💰 🌐) konsisten dengan style `konsepv1.md` & `konsepv2.md` agar terasa satu seri.
- Sertakan referensi balik ke `konsepv1.md` dan `konsepv2.md` di bagian terkait (mis. saat membahas LTD pricing, kutip alasan dari konsepv2 bagian "Menambal Jebakan LTD").
- Hindari menulis kode konkret di dalam `ROADMAP.md` — cukup pseudo-flow, struktur tabel, dan diagram. Implementasi detail nanti di ticket terpisah.
- Total target panjang: ~600–900 baris markdown (komprehensif tapi tetap scannable).