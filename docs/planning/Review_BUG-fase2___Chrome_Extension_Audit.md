## Comment 1: Manifest dan klien menargetkan texty.app, tetapi web/landing produksi sebenarnya berjalan di textysnippets.vercel.app — semua aktivasi/validasi lisensi akan gagal.

Pilih satu domain kanonik untuk produksi, lalu lakukan penyelarasan menyeluruh.

1. Jika domain produksi adalah `textysnippets.vercel.app`: ubah `host_permissions`, `homepage_url`, dan `content_security_policy.extension_pages.connect-src` di `app/package.json` agar mengarah ke `https://textysnippets.vercel.app/*`. Ubah default `API_BASE` dan `UPGRADE_URL` pada `app/src/services/license.ts`. Setel `PLASMO_PUBLIC_API_BASE` di environment build extension. Update `web/src/app/[lang]/success/page.tsx` (`cwsUrl` dan referensi domain), `REVIEWER_NOTES.md`, `STORE_LISTING.md`, dan `README.md`.
2. Jika domain final adalah `texty.app`: konfigurasikan custom domain `texty.app` di Vercel, perbarui OpenGraph `url` di `web/src/app/[lang]/layout.tsx`, perbarui semua referensi `textysnippets.vercel.app` di halaman `privacy-policy` dan `terms` menjadi `texty.app`.
3. Tambahkan satu konstanta `WEB_BASE_URL` (atau env var) yang dipakai bersama oleh ekstensi dan web agar referensi domain hanya tersimpan di satu tempat.
4. Verifikasi di build hasil: cek `app/build/chrome-mv3-prod/manifest.json` setelah `npm run build` agar `host_permissions` dan `connect-src` sesuai, dan lakukan smoke test aktivasi end-to-end ke domain produksi sebelum submit.

### Relevant Files
- f:\Projek\Texty\app\package.json
- f:\Projek\Texty\app\src\services\license.ts
- f:\Projek\Texty\web\src\app\[lang]\layout.tsx
- f:\Projek\Texty\web\src\app\[lang]\privacy-policy\page.tsx
- f:\Projek\Texty\web\src\app\[lang]\terms\page.tsx
- f:\Projek\Texty\REVIEWER_NOTES.md
- f:\Projek\Texty\app\STORE_LISTING.md
- f:\Projek\Texty\README.md
---

---
## Comment 2: Handler order_created di webhook LemonSqueezy selalu membuat lisensi tier 'lifetime' apa pun produk yang dibeli, sehingga pelanggan Monthly/Sync mendapat Lifetime key.

Perbaiki mapping produk → tier dan tangani event subscription.

1. Tambahkan environment variable `LEMONSQUEEZY_VARIANT_ID_LIFETIME`, `LEMONSQUEEZY_VARIANT_ID_MONTHLY`, `LEMONSQUEEZY_VARIANT_ID_SYNC`. Pada handler `order_created`, baca `payload.data.attributes.first_order_item.variant_id` (atau field yang sesuai berdasar payload aktual) dan tentukan `tier`/`status`/`expires_at` sesuai produk yang dibeli (Monthly → tier `sync` atau tier baru `monthly`, Lifetime → `lifetime`, Sync → `sync` dengan `expires_at` +1 tahun).
2. Tambahkan `case 'subscription_created'` untuk membuat row license tier `sync` dengan `gateway_subscription_id` yang benar, lalu di `subscription_payment_success` perpanjang `expires_at` berdasar `billing_anchor`/`renews_at` dari payload (bukan asumsi +365 hari).
3. Konversi `total` LemonSqueezy dari cents ke unit mata uang sebelum disimpan ke `payments.amount` (`total / 100`) atau ubah skema kolom menjadi integer cents agar konsisten.
4. Simpan `gateway_subscription_id` di `licenses` saat order subscription dibuat agar handler perpanjangan dapat menemukan baris yang tepat.
5. Tambahkan tes unit pada `scripts/test-webhook.js` untuk masing-masing skenario (Monthly purchase, Lifetime purchase, Sync subscription, subscription renewal, refund) sebelum merilis pembayaran ke publik.

### Relevant Files
- f:\Projek\Texty\web\src\app\api\webhooks\lemonsqueezy\route.ts
- f:\Projek\Texty\web\supabase\migrations\0001_init.sql
- f:\Projek\Texty\web\scripts\test-webhook.js
---


## Comment 3: Handler order_refunded memakai supabase.rpc(...) sebagai nilai .eq('id', ...) yang mengirim QueryBuilder, bukan ID — query gagal/tak deterministik.

Bersihkan handler refund/cancel.

1. Hapus seluruh blok `licenses.update(...).eq('id', supabase.rpc(...))` — hanya pertahankan jalur SELECT `payments` → UPDATE `licenses` by `license_id`.
2. Pisahkan `case 'order_refunded'` dan `case 'subscription_cancelled'`. Untuk subscription cancel, cari lisensi dengan `gateway_subscription_id` dan set status `expired` (atau `active` dengan `expires_at` di masa lalu sesuai logic billing) — bukan `refunded`.
3. Bila tidak ditemukan baris payment yang cocok, log peringatan dengan detail order id, jangan diam-diam mengembalikan 200; lebih baik kembalikan 200 tetapi tambahkan metric/Sentry event agar bisa diinvestigasi.
4. Pertimbangkan menambahkan kolom `gateway_subscription_id` ke tabel `licenses` di migrasi (sudah ada) dan pastikan handler mengisinya pada subscription_created.

### Relevant Files
- f:\Projek\Texty\web\src\app\api\webhooks\lemonsqueezy\route.ts
- f:\Projek\Texty\web\supabase\migrations\0001_init.sql
---


## Comment 4: Halaman /success adalah Server Component tetapi memakai onClick/window/navigator — akan crash saat render di Next.js 16.

Pisahkan I/O server (query Supabase) dari interaktivitas klien.

1. Pertahankan `page.tsx` sebagai Server Component yang melakukan fetch payment+license; teruskan `licenseKey` dan `cwsUrl` sebagai props ke komponen klien terpisah `SuccessClient.tsx` yang dideklarasikan dengan `'use client'`.
2. Pindahkan tombol Copy, tombol Refresh, dan logika clipboard ke `SuccessClient.tsx`. Gunakan `useState` untuk feedback "Copied!" alih-alih `document.getElementById`.
3. Bila `order_id` tidak ditemukan, lakukan polling otomatis (mis. SWR atau setInterval di komponen klien) selama beberapa detik sebelum menampilkan pesan error, karena webhook bisa tertunda beberapa detik setelah redirect dari LemonSqueezy.
4. Sesuaikan teks/tombol: tombol "Open Extension" harus mengarah ke `chrome-extension://...` setelah ekstensi terpasang, sedangkan "Install from Chrome Web Store" mengarah ke `cwsUrl`.
5. Tambahkan e2e test sederhana (misal `playwright`) yang melatih flow ini menggunakan order id mock.

### Relevant Files
- f:\Projek\Texty\web\src\app\[lang]\success\page.tsx
---

## Comment 5: Di Footer.tsx, <Link href='terms'> dirender sebagai sibling langsung di dalam <ul> tanpa <li>, menyebabkan HTML invalid dan kemungkinan layout broken.

Bungkus Link Terms dalam `<li>` agar konsisten dengan item lain di list.

1. Di `web/src/components/Footer.tsx`, ubah baris yang merender `Link` untuk `terms` menjadi `<li><Link href={`${basePath}/terms`} className="text-sm text-muted hover:text-accent transition-colors">{dict.terms}</Link></li>`.
2. Lakukan smoke check HTML structure footer di `/en` dan `/id` — pastikan spacing dan hover state seragam.
3. Tambahkan rule lint `jsx-a11y/no-redundant-roles` atau aktifkan `@next/eslint-plugin-next` rule yang relevan agar regresi HTML invalid terdeteksi.

### Relevant Files
- f:\Projek\Texty\web\src\components\Footer.tsx
---

## Comment 6: Tombol 'Install — Free' di Navbar memanggil alert() dengan teks 'Extension sedang dalam review' alih-alih membuka Chrome Web Store.

Hubungkan tombol Install di Navbar ke URL Chrome Web Store yang sama dengan komponen lain.

1. Di `web/src/components/Navbar.tsx`, hapus `showToast(...)` untuk tombol Install. Ganti dengan handler yang menavigasi ke `process.env.NEXT_PUBLIC_CWS_URL || '#'` atau `<a target="_blank" rel="noopener noreferrer">` agar tidak memerlukan handler JS.
2. Bila pre-launch, sediakan halaman waitlist dengan form email (misal halaman `/[lang]/waitlist`) sebagai fallback ketika `NEXT_PUBLIC_CWS_URL` belum tersedia, alih-alih `alert()`.
3. Pastikan teks tombol di mobile dan desktop konsisten dan diambil dari dictionary `dict.install`.
4. Hapus fungsi `showToast` placeholder karena tidak dipakai lagi.

### Relevant Files
- f:\Projek\Texty\web\src\components\Navbar.tsx
---

## Comment 7: Di popup.tsx, pengecekan error.includes('FREE_LIMIT_REACHED') tidak akan pernah cocok karena pesan sudah ditulis ulang ke teks human-readable.

Pisahkan kondisi error dari teks UI.

1. Tambahkan state terpisah `const [errorCode, setErrorCode] = useState<string | null>(null)` di `app/src/popup.tsx`. Pada catch block, set `errorCode` ke `err.message` (kode mesin) dan `setError` ke teks human-readable.
2. Render tombol Upgrade berdasarkan `errorCode === 'FREE_LIMIT_REACHED'`, bukan substring match pada teks UI.
3. Lakukan refactor serupa di tempat lain yang membandingkan teks UI dengan kode error (cek `app/src/options.tsx` `handleActivateLicense` yang juga membandingkan `err.message` dengan kode — itu sebenarnya sudah benar karena membandingkan langsung ke `err.message`).
4. Tambahkan unit test di `app/src/services/__tests__/` untuk simulasi save snippet ke-11 dengan free tier dan verifikasi error code yang tepat dipropagasi.

### Relevant Files
- f:\Projek\Texty\app\src\popup.tsx
---

## Comment 8: Folder _locales sudah disiapkan untuk i18n manifest tetapi manifest tidak mendeklarasikan default_locale dan tidak memakai __MSG_extName__/__MSG_extDescription__.

Selaraskan i18n manifest dengan folder _locales.

1. Tambahkan `"default_locale": "en"` di blok `manifest` pada `app/package.json`.
2. Ganti `name`/`description` di blok manifest menjadi `"__MSG_extName__"` dan `"__MSG_extDescription__"`.
3. Tentukan satu lokasi `_locales` yang sesuai dengan konvensi Plasmo (umumnya `assets/_locales/` atau `_locales/` root proyek extension) — hapus duplikat di `public/_locales` agar tidak ada dua sumber kebenaran. Verifikasi hasil build di `app/build/chrome-mv3-prod/_locales/` muncul.
4. Tambahkan key locale tambahan jika dipakai di UI extension (misal nama menu konteks `Save to Texty` agar bisa dilokalisasi).
5. Uji manual: ubah locale Chrome ke `id`, reload extension, verifikasi nama "Texty" dan deskripsi tampil dari file `_locales/id/messages.json`.

### Relevant Files
- f:\Projek\Texty\app\package.json
- f:\Projek\Texty\app\_locales\en\messages.json
- f:\Projek\Texty\app\_locales\id\messages.json
- f:\Projek\Texty\app\public\_locales\en\messages.json
- f:\Projek\Texty\app\public\_locales\id\messages.json
---

## Comment 9: Onboarding step 1 memvalidasi prefix.trim() tetapi tidak menyimpannya kembali — leading/trailing whitespace tetap tersimpan dan akan merusak deteksi trigger.

Lakukan normalisasi dan validasi prefix.

1. Pada `app/src/tabs/onboarding.tsx` step 1, ganti `if (!prefix || prefix.trim() === "")` menjadi: `const trimmed = (prefix || '').trim(); if (!trimmed) { setError(...); return; } setPrefix(trimmed); setStep(2);`.
2. Tambahkan validasi karakter: minimal 1 karakter, maksimal 5, hanya simbol/punctuation (regex misal `/^[^a-zA-Z0-9\s]{1,5}$/` atau yang membolehkan kombinasi simbol + huruf tetapi mensyaratkan setidaknya satu simbol). Tampilkan pesan error spesifik bila tidak lolos.
3. Lakukan normalisasi yang sama di `options.tsx` ketika user mengubah prefix, dan di tempat manapun prefix dapat diubah.
4. Tambahkan unit test untuk `detectTrigger` dengan prefix berisi whitespace untuk menjamin behavior yang diharapkan (misal otomatis trim atau menolak).

### Relevant Files
- f:\Projek\Texty\app\src\tabs\onboarding.tsx
- f:\Projek\Texty\app\src\options.tsx
- f:\Projek\Texty\app\src\contents\expander.ts
---


## Comment 10: deactivate() di license.ts memakai bare fetch (tanpa timeout); jika server hang, request menggantung di SW dan user tidak mendapat feedback negatif.

Selaraskan deactivate dengan pola fetchWithTimeout.

1. Pada `app/src/services/license.ts#deactivate`, ganti `fetch(...)` dengan `fetchWithTimeout(...)` dengan timeout 5 detik karena ini bersifat best-effort. Jangan `await` dengan harapan response — gunakan `.catch(...)` untuk benar-benar fire-and-forget.
2. Karena local state sudah dibersihkan secara optimistic, return resolve ke caller segera setelah local clear, lalu jalankan request server di background tanpa `await`.
3. Pertimbangkan tambahkan retry server-side yang dipicu pada validate berikutnya: bila local state `texty_license.tier === 'free'` tetapi server masih mengasosiasikan device dengan license lama, validate berikutnya akan membersihkannya.
4. Catat state deaktivasi ke `texty_last_validate` (atau key serupa) seperti yang sudah dilakukan untuk validate.

### Relevant Files
- f:\Projek\Texty\app\src\services\license.ts
---