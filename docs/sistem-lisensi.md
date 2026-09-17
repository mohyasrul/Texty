# Sistem Lisensi Texty — Analisis & Rekomendasi

**Tanggal:** 21 Mei 2026  
**Versi Kode:** v1.1.0 (HEAD)  
**Tujuan:** Dokumentasi lengkap mekanisme license key, device binding, limit, dan rekomendasi

---

## 1. Ringkasan Arsitektur

```
┌─────────────────────────┐     ┌──────────────────────────┐
│   CHROME EXTENSION       │     │   SERVER (Next.js API)    │
│                          │     │                          │
│  license.ts              │     │  /api/license/activate   │
│  ├─ activate(key, devID) │────▶│  /api/license/validate   │
│  ├─ validate()           │────▶│  /api/license/deactivate │
│  ├─ getDeviceId()        │     │                          │
│  └─ isPro()              │     │  /api/webhooks/          │
│                          │     │    lemonsqueezy          │
│  background/index.ts     │     │                          │
│  └─ chrome.alarms (7d)   │     │                          │
└──────────┬───────────────┘     └───────────┬──────────────┘
           │                                 │
           │  HMAC-SHA256 signed             │
           │  (X-Signature header)           │
           │                                 │
┌──────────▼─────────────────────────────────▼──────────────┐
│                     SUPABASE DATABASE                      │
│                                                           │
│  licenses: key_hash (HMAC), key_prefix (TXTY), tier,      │
│            status, expires_at, device limit                │
│  device_activations: license_id, device_fingerprint (SHA256)│
│  payments: gateway_payment_id, amount, status             │
│  users: email                                             │
└──────────────────────────────────────────────────────────┘
```

**Prinsip utama:** License key TIDAK PERNAH disimpan di database (`key` column removed). Hanya HMAC-SHA256 hash (`key_hash`) dan 4 karakter pertama (`key_prefix`) yang disimpan. Lookup selalu via `key_hash`.

---

## 2. Tabel Tier Lisensi

### 2.1 Mapping Tier: Database ↔ Website ↔ Extension

| Rencana Harga | DB `tier` | Website Badge | Extension `LicenseTier` | Extension Badge |
|---------------|-----------|---------------|------------------------|-----------------|
| **Free** | — | FREE | `free` | FREE |
| **Monthly** ($1.99/bln) | `sync` | MONTHLY | `sync` | PRO |
| **Lifetime** ($24.99) | `lifetime` | PRO LIFETIME | `lifetime` | LIFETIME |

### 2.2 Kenapa "sync" bukan "pro"?

Nama `sync` di database adalah artifact historis — awalnya direncanakan ada tier "Pro Sync" dengan cloud sync. Karena fitur cloud sync belum diimplementasikan, tier `sync` sekarang hanya berarti **subscription** (berbayar bulanan/tahunan). Display di extension sudah diperbaiki: badge menampilkan `PRO` bukan `SYNC`.

**Rekomendasi:** Rename DB enum `sync` → `pro` untuk konsistensi. Lihat §6.

### 2.3 Device Limit per Tier

| Tier | Max Device | Alasan |
|------|-----------|--------|
| **Free** | — | Tidak ada license key |
| **Pro** (sync) | 5 | Subscription — wajar untuk 1 user dengan multiple device (laptop + PC + browser profile) |
| **Lifetime** | 3 | One-time payment — batasi sharing abuse |

---

## 3. Mekanisme Device Binding

### 3.1 Cara Kerja `getDeviceId()`

```
Device ID = SHA-256(chrome.runtime.id : randomUUID : installTimestamp)
            ↓ ambil 16 byte pertama → encode base64url
```

**Tiga entropy source disimpan di `chrome.storage.local`:**

| Storage Key | Nilai | Sifat |
|-------------|-------|-------|
| `texty_device_uuid` | `crypto.randomUUID()` | Random, dibuat sekali saat instalasi |
| `texty_device_install_ts` | `Date.now()` | Timestamp instalasi |
| (implisit) `chrome.runtime.id` | ID unik extension per profil | Dari Chrome API |

**Server-side:** Device ID di-hash lagi dengan SHA-256 → disimpan sebagai `device_fingerprint` di tabel `device_activations`.

### 3.2 Multi-Profile di Satu Browser

| Skenario | Device ID | Hitungan |
|----------|-----------|----------|
| Profil Chrome A | `hash(extId_A : uuid_A : ts_A)` | 1 device |
| Profil Chrome B (beda profil) | `hash(extId_B : uuid_B : ts_B)` | **1 device terpisah** |
| Uninstall → install ulang (profil sama) | UUID dan TS baru → device ID baru | **1 device BARU** |
| Hapus `texty_device_uuid` manual | UUID baru → device ID baru | **1 device BARU** |

**Kesimpulan:** Setiap profil Chrome dihitung sebagai 1 device terpisah karena `chrome.runtime.id` berbeda per profil.

### 3.3 Limit & Enforcemen

Saat aktivasi, server menghitung jumlah `device_activations` untuk license tersebut. Jika ≥ limit tier → `DEVICE_LIMIT_REACHED`. User harus deactivate di device lain dulu.

**Kelemahan:** User bisa bypass limit dengan uninstall → install ulang (mendapat device ID baru). Mitigasi:
- Multi-entropy mengurangi kemungkinan reset sengaja (harus hapus 2 storage keys)
- `onInstalled` handler menghapus seluruh storage pada install baru → device registrasi lama hilang di client, tapi tetap ada di server → user tetap tidak bisa aktivasi lagi karena server masih menghitung device lama

---

## 4. Siklus Validasi License

### 4.1 Trigger Validasi

| Trigger | Frekuensi | Timeout |
|---------|-----------|---------|
| `chrome.alarms` (texty-revalidate) | Setiap 7 hari | 10 detik |
| `chrome.runtime.onStartup` | Setiap browser start | — |
| Tombol "Validate" di Options | Manual | 10 detik |
| Setelah `activate()` | Sekali setelah aktivasi | — |

### 4.2 Yang Terjadi Saat Validasi

```
1. Client mengirim { key, deviceId } → signed HMAC
2. Server verifikasi X-Signature header
3. Server lookup license via key_hash
4. Server cek: status=active, tier expiry, device registered
5. Server update last_validated_at + last_seen_at
6. Response: { valid: true, tier: "sync"|"lifetime", email, expiresAt }
```

### 4.3 Yang Terjadi Jika Validasi Gagal

| Penyebab | Client Response |
|----------|----------------|
| Server reject (`valid: false`) | **Langsung free tier** — tidak ada grace period |
| Network error (offline) | Cache license hingga 7 hari. Setelah 7 hari → free tier |
| `DEVICE_NOT_REGISTERED` | Free tier |
| `INVALID_KEY` | Free tier |

---

## 5. Alur Lengkap Transaksi

### 5.1 Pembelian → Aktivasi

```
1. User klik "Buy Now" / "Subscribe" di website
2. Diarahkan ke checkout LemonSqueezy
3. Bayar → LemonSqueezy trigger webhook order_created
4. Server:
   a. Verifikasi HMAC signature webhook
   b. Upsert user (email)
   c. Generate license key: TXTY-XXXX-XXXX-XXXX-XXXX (16B random, base32)
   d. Hash key → key_hash (HMAC-SHA256, server secret)
   e. Insert ke licenses: key_hash + key_prefix + tier + status=active
   f. Insert ke payments
   g. Kirim email via Resend (berisi license key plaintext)
5. User terima email → copy license key
6. Buka extension Options → paste key → Activate
7. Extension:
   a. Generate deviceId
   b. POST /api/license/activate { key, deviceId } + HMAC signature
   c. Server verify, register device, return { tier, email }
   d. Extension simpan license di chrome.storage.local
   e. UI update: badge PRO/LIFETIME, unlock limit 10 snippet
```

### 5.2 Renewal Subscription (Monthly)

```
1. LemonSqueezy auto-charge setiap bulan
2. Trigger webhook subscription_payment_success
3. Server perpanjang expires_at + update status=active
4. Validasi berikutnya (7 hari / manual) → tetap PRO
```

### 5.3 Cancel / Expired

```
1. subscription_cancelled / subscription_expired webhook
2. Server set status=expired
3. Validasi klien → server return valid:false → langsung free tier
```

### 5.4 Refund

```
1. order_refunded webhook
2. Server set payment.status=refunded, license.status=refunded
3. Validasi klien → server return valid:false → langsung free tier
```

---

## 6. Analisis & Rekomendasi

### 6.1 ✅ Yang Sudah Baik

| Aspek | Status | Keterangan |
|-------|--------|------------|
| No plaintext key in DB | ✅ | Hanya `key_hash` (HMAC) + `key_prefix` |
| HMAC request signing | ✅ | Client-server auth via `X-Signature` |
| Rate limiting | ✅ | IP + key, Upstash Redis fallback |
| Device binding | ✅ | Multi-entropy: ext ID + UUID + timestamp |
| Lockout protection | ✅ | 5 failed → 15 menit cooldown |
| Grace period berbeda | ✅ | Server reject = immediate; network = 7 hari |
| Key format validation | ✅ | Regex `TXTY-[A-Z2-7]{4}-...` |
| Audit log | ✅ | `license_events` untuk deactivation |

### 6.2 ⚠️ Perlu Diperbaiki

#### R1: Rename DB enum `sync` → `pro`

Database menyimpan tier `sync` untuk subscription, tapi display di extension sudah `PRO`. Ini membingungkan.

```sql
-- Tidak bisa langsung rename enum di PostgreSQL
-- Harus buat enum baru, migrate data, hapus enum lama

-- Step 1: Tambah nilai baru ke constraint CHECK
ALTER TABLE licenses DROP CONSTRAINT IF EXISTS licenses_tier_check;
ALTER TABLE licenses ADD CONSTRAINT licenses_tier_check 
  CHECK (tier IN ('free', 'lifetime', 'sync', 'pro'));

-- Step 2: Update data
UPDATE licenses SET tier = 'pro' WHERE tier = 'sync';

-- Step 3: Update kode server
-- webhook: tier: 'pro' instead of 'sync'
-- activate/validate: check tier === 'pro'

-- Step 4: Hapus nilai lama (setelah semua data termigrasi)
-- Tidak bisa remove nilai dari CHECK tanpa recreate
```

**Estimasi:** 30 menit. **Risiko:** Low — data perlu dimigrasi dengan hati-hati.

#### R2: Device Limit Enforcemen yang Lebih Ketat

Saat ini user bisa bypass device limit dengan uninstall → install ulang. Device lama tetap ada di server tapi tidak bisa di-deactivate karena user tidak tahu device fingerprint-nya.

**Rekomendasi:** Tambahkan "Manage Devices" di Options page — tampilkan daftar device yang terdaftar, user bisa remove device dari jarak jauh.

**Alternatif minimal:** Tambahkan timestamp `last_seen_at` check. Auto-cleanup device yang tidak aktif > 90 hari.

#### R3: Bedakan Display Tier di Website vs Extension

| Saat Ini | Seharusnya |
|----------|------------|
| DB: `sync` | DB: `pro` |
| Website: MONTHLY | Website: MONTHLY |
| Extension badge: PRO | Extension badge: PRO |
| Validate message: SYNC | Validate message: PRO ✅ (sudah fixed) |

### 6.3 📋 Pertanyaan & Jawaban

#### Q: Apakah license key bisa dipakai di beberapa profil Chrome dalam 1 browser?

**Ya.** Setiap profil Chrome memiliki ID extension berbeda → device ID berbeda → dihitung sebagai 1 device terpisah.

- **Pro (5 device):** Cukup untuk 1 orang dengan 2 profil Chrome + 3 perangkat fisik
- **Lifetime (3 device):** 1 laptop + 1 PC + 1 profil Chrome cadangan

#### Q: Apakah bisa dipakai di laptop dan PC sekaligus?

**Ya.** Selama total device ≤ limit tier. Setiap installasi di perangkat/profil berbeda dihitung 1 device.

#### Q: Apa yang terjadi jika limit terlampaui?

Aktivasi gagal dengan error `DEVICE_LIMIT_REACHED`. User harus deactivate di salah satu device yang sudah terdaftar dulu.

#### Q: Apakah uninstall extension menghapus device registration?

**Tidak.** Device tetap terdaftar di server. Tapi karena client tidak bisa menghapus registrasi lama (karena tidak tahu device fingerprint-nya), device lama akan "menggantung" di server.

**Solusi:** Saat ini user harus deactivate SEBELUM uninstall. Lihat R2 untuk perbaikan jangka panjang.

#### Q: Seberapa aman dari sharing abuse?

**Cukup aman untuk produk B2C.** HMAC request signing mencegah pemanggilan API langsung tanpa extension. Device binding mencegah sharing massal. Tapi tidak bisa 100% mencegah sharing (user bisa kasih license key + install di device teman).

---

## 7. Rekomendasi Final

### Prioritas Tinggi (Sebelum Rilis)

1. ✅ **Fix badge di extension** — `free`="FREE", `sync`="PRO", `lifetime`="LIFETIME"
2. ✅ **Fix validate message** — tampil `PRO` bukan `SYNC`
3. ✅ **Hide Export/Import untuk free tier** — fitur backup hanya untuk PRO/LIFETIME
4. ⬜ **Rename DB tier `sync` → `pro`** — untuk konsistensi penamaan (opsional, bisa post-launch)

### Prioritas Sedang (Post-Launch)

5. **"Manage Devices" di Options** — user bisa lihat dan remove device registrasi
6. **Auto-cleanup device > 90 hari tidak aktif** — cegah device "menggantung"
7. **Warning saat uninstall tanpa deactivate** — notifikasi ke user

### Prioritas Rendah

8. **JWT session token** — ganti license key plaintext di client storage dengan session token (rekomendasi audit R2)
9. **Nonce/timestamp di request body** — cegah replay attack (rekomendasi audit R9, sebagian sudah di-address oleh HMAC body signing)

---

**Dokumen ini adalah referensi utama untuk sistem lisensi Texty.**  
Setiap perubahan tier, limit, atau mekanisme validasi harus diperbarui di sini.