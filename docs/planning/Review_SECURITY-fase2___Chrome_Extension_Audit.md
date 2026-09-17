## Comment 1: Endpoint /api/license/deactivate dapat dipanggil siapa saja yang tahu license key + device id hash, tanpa autentikasi atau rate-limit.

Perketat kontrol akses pada endpoint deaktivasi.

1. Pada `web/src/app/api/license/deactivate/route.ts`, tambahkan minimal: (a) cek `device_activations` bahwa `device_fingerprint` yang diminta untuk dideaktivasi memang sudah pernah teregistrasi; (b) terapkan `checkRateLimit` per `key` dan per IP (misal 10 deaktivasi/jam) dengan respons 429 yang konsisten dengan webhook.
2. Idealnya, tambahkan mekanisme bukti kepemilikan: minta klien mengirim signed payload memakai HMAC dengan device-secret yang dihasilkan saat aktivasi (disimpan di `chrome.storage.local`), atau gunakan short-lived token yang dikeluarkan saat aktivasi terakhir berhasil dan disimpan di kolom baru `device_activations.session_token`.
3. Catat audit log (misal tabel `license_events`) untuk setiap deaktivasi termasuk IP dan user-agent agar dapat dilacak saat investigasi.
4. Terapkan pola yang sama untuk `activate` dan `validate` (lihat temnan rate-limit terpisah).

### Relevant Files
- f:\Projek\Texty\web\src\app\api\license\deactivate\route.ts
- f:\Projek\Texty\web\src\app\api\license\activate\route.ts
- f:\Projek\Texty\web\src\app\api\license\validate\route.ts
- f:\Projek\Texty\web\src\lib\rate-limit.ts
---

## Comment 2: Endpoint /api/license/activate dan /api/license/validate tidak memiliki rate-limit dan keys disimpan plaintext sehingga rentan brute force / enumerasi.

Tambahkan rate-limit dan tingkatkan privasi penyimpanan key.

1. Bungkus `activate`, `validate`, dan `deactivate` dengan `checkRateLimit` per IP (mis. 30 req/menit) dan per key (mis. 10/menit) — kembalikan 429 dengan header rate-limit standar.
2. Migrasi skema: tambahkan kolom `key_hash text unique not null` (HMAC-SHA256 dengan secret server) dan `key_prefix text not null` (4 karakter awal untuk identifikasi); tulis migrasi data untuk mengisi `key_hash` dari `key` lama lalu drop atau enkripsi kolom `key` untuk row legacy. Update `activate`/`validate` agar query by `key_hash`.
3. Samakan response message untuk "key not found" dan "format salah" agar tidak membocorkan keberadaan key (misal seragam `INVALID_KEY` dengan delay konstan).
4. Ganti loop XOR di `verifySignature` dengan `crypto.timingSafeEqual(Buffer.from(signature, 'hex'), Buffer.from(digest, 'hex'))` setelah validasi panjang.
5. Tambahkan kolom `last_failed_validation_at` dan counter, lalu kunci sementara license key bila kegagalan validasi melonjak (deteksi brute force).

### Relevant Files
- f:\Projek\Texty\web\src\app\api\license\activate\route.ts
- f:\Projek\Texty\web\src\app\api\license\validate\route.ts
- f:\Projek\Texty\web\src\app\api\license\deactivate\route.ts
- f:\Projek\Texty\web\src\app\api\webhooks\lemonsqueezy\route.ts
- f:\Projek\Texty\web\src\lib\license.ts
- f:\Projek\Texty\web\src\lib\rate-limit.ts
- f:\Projek\Texty\web\supabase\migrations\0001_init.sql
---

## Comment 3: Rate limiter berbasis in-memory Map + setInterval di module top-level tidak efektif di lingkungan serverless (Vercel) — setiap lambda memiliki state terpisah.

Pindahkan rate-limit ke storage yang dibagi antar instance.

1. Gunakan **Vercel KV** (Redis) atau **Upstash Redis** sebagai backend rate-limit. Library yang sudah teruji: `@upstash/ratelimit` dengan sliding window — beberapa baris kode dan kompatibel dengan Edge runtime.
2. Refaktor `web/src/lib/rate-limit.ts` menjadi async function `await checkRateLimit(...)` agar bisa memakai I/O Redis. Update pemanggilnya (`webhook` dan endpoint license) menjadi `await`.
3. Hapus `setInterval(...)` di top-level modul; biarkan TTL key di Redis menangani cleanup.
4. Bila ingin tetap ada fallback in-memory untuk dev/test, gabungkan dengan environment guard: in-memory hanya saat `process.env.NODE_ENV !== 'production'`.
5. Dokumentasikan ulang di `IMPLEMENTATION_REPORT.md` bahwa rate-limit baru benar-benar berlaku setelah Redis terkonfigurasi.

### Relevant Files
- f:\Projek\Texty\web\src\lib\rate-limit.ts
- f:\Projek\Texty\web\src\app\api\webhooks\lemonsqueezy\route.ts
- f:\Projek\Texty\IMPLEMENTATION_REPORT.md
---

## Comment 4: Pricing.tsx merender feature strings dictionary via dangerouslySetInnerHTML — saat ini aman, tetapi pola berbahaya dan menjadi liability bila i18n di-crowdsource.

Hilangkan dangerouslySetInnerHTML dengan komponen React.

1. Refaktor struktur `features` di `Pricing.tsx` agar menjadi array of objects, misal `{ label: dict.featuresSnippet, prefix: dict.featuresUnlimited, emphasized: true }`.
2. Render menjadi `<li><Check className="w-4 h-4" />{f.emphasized && <strong className={card.highlight ? 'text-cream' : 'text-ink'}>{f.prefix} </strong>}{f.label}</li>`.
3. Hapus seluruh penggunaan `dangerouslySetInnerHTML` di komponen ini.
4. Tambahkan ESLint rule `react/no-danger: 'error'` ke konfigurasi web agar regresi terdeteksi.
5. Pertimbangkan pola yang sama bila ada komponen lain yang merender HTML mentah dari dictionary (mis. `Features.tsx` dengan `dict.title` berisi `<br/>`).

### Relevant Files
- f:\Projek\Texty\web\src\components\Pricing.tsx
---