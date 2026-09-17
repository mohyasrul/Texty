## Comment 1: CSP `extension_pages` tidak membatasi `connect-src`/`style-src`, sementara `style.css` memuat Google Fonts dari halaman ekstensi.

1) Hapus `@import url('https://fonts.googleapis.com/...')` dari `app/src/style.css` dan host font secara lokal: download `.woff2` `Space Grotesk`, `Inter`, `JetBrains Mono` ke `app/assets/fonts/` lalu deklarasikan `@font-face` dengan `src: url('~assets/fonts/...')`. 2) Perketat CSP di `app/package.json` menjadi: `"content_security_policy": { "extension_pages": "default-src 'self'; script-src 'self'; object-src 'none'; style-src 'self' 'unsafe-inline'; font-src 'self' data:; img-src 'self' data: blob:; connect-src 'self' https://texty.app https://*.texty.app" }`. (Tailwind di Plasmo meng-inject inline style, jadi `'unsafe-inline'` di `style-src` masih diperlukan, tapi `script-src` tetap ketat.) 3) Verifikasi popup/options di Chrome DevTools tab Network bahwa tidak ada request keluar selain ke `texty.app`.

### Relevant Files
- f:\Projek\Texty\app\package.json
- f:\Projek\Texty\app\src\style.css
---

---
## Comment 2: Expander aktif pada input `password` dan semua iframe `<all_urls>`, berisiko membocorkan/menulis ke field sensitif.

Di `app/src/contents/expander.ts` dan `app/src/contents/inline-search.tsx`: (a) keluarkan `password` dari regex tipe yang diizinkan menjadi `/^(text|search|url|tel)$/i`, (b) tambahkan guard tambahan untuk `target.autocomplete === 'current-password' || target.autocomplete === 'new-password' || target.dataset?.sensitive`, (c) skip jika elemen berada di dalam form dengan `action` mengandung `login|signin|payment|checkout` (heuristic), (d) ganti `all_frames: true` menjadi `all_frames: false` untuk mulai, dan baru aktifkan per-frame setelah ada whitelist; alternatif: tambahkan `exclude_matches` di `PlasmoCSConfig` untuk `https://accounts.google.com/*`, `https://login.microsoftonline.com/*`, `https://*.stripe.com/*`, `https://chrome.google.com/webstore/*`. Dokumentasikan kebijakan ini di privacy policy.

### Relevant Files
- f:\Projek\Texty\app\src\contents\expander.ts
- f:\Projek\Texty\app\src\contents\inline-search.tsx
---

---
## Comment 3: `getDeviceId` memakai hash 32-bit dari `userAgent + extensionId + installTime`, rapuh dan perlu deklarasi privasi.

Ganti algoritma hash di `app/src/services/license.ts#getDeviceId` ke `crypto.subtle.digest('SHA-256', ...)` dan ambil 16 byte pertama base64url, sehingga ID stabil dan unik. Hilangkan `navigator.userAgent` dari fingerprint (gunakan hanya `chrome.runtime.id` + UUID acak yang persisten di `chrome.storage.local` sebagai `texty_device_uuid`, dibuat sekali dengan `crypto.randomUUID()`). Bila storage kosong, generate UUID baru dan simpan — ini lebih privat (tidak fingerprint) dan stabil. Update privacy policy dan formulir "Data usage" Chrome Web Store: deklarasikan koleksi `license key + opaque device UUID + email` dengan tujuan "License enforcement". Tambahkan endpoint `/api/license/devices` di backend untuk user lihat & cabut device dari dashboard web.

### Relevant Files
- f:\Projek\Texty\app\src\services\license.ts
---

---
## Comment 4: Batas `FREE_SNIPPET_LIMIT = 10` hanya dienforce di klien — mudah di-bypass dengan import JSON.

1) Di `app/src/options.tsx#handleImport`, alihkan jalur import ke `saveSnippet()` per-item agar limit dicek; jika user free dan total > 10, hanya impor sampai limit tercapai dan tampilkan dialog upgrade. 2) Untuk fitur sync (tier `sync`), pindahkan source-of-truth snippet ke server (Supabase) dan validasi limit di endpoint API `/api/snippets`. 3) Untuk tier free yang tetap lokal-only, tambahkan signature ringan: `chrome.storage.local.set({ texty_meta: { sig: HMAC(snippets, deviceUUID) } })` lalu cek saat startup untuk mendeteksi tampering — bukan keamanan absolut tapi menaikkan friction. 4) Pertimbangkan menampilkan banner "trial-style" daripada hard-limit jika UX lebih penting daripada enforcement ketat.

### Relevant Files
- f:\Projek\Texty\app\src\options.tsx
- f:\Projek\Texty\app\src\services\storage.ts
- f:\Projek\Texty\app\src\services\license.ts
---

---
## Comment 5: Batas `FREE_SNIPPET_LIMIT = 10` hanya dienforce di klien — mudah di-bypass dengan import JSON.

1) Di `app/src/options.tsx#handleImport`, alihkan jalur import ke `saveSnippet()` per-item agar limit dicek; jika user free dan total > 10, hanya impor sampai limit tercapai dan tampilkan dialog upgrade. 2) Untuk fitur sync (tier `sync`), pindahkan source-of-truth snippet ke server (Supabase) dan validasi limit di endpoint API `/api/snippets`. 3) Untuk tier free yang tetap lokal-only, tambahkan signature ringan: `chrome.storage.local.set({ texty_meta: { sig: HMAC(snippets, deviceUUID) } })` lalu cek saat startup untuk mendeteksi tampering — bukan keamanan absolut tapi menaikkan friction. 4) Pertimbangkan menampilkan banner "trial-style" daripada hard-limit jika UX lebih penting daripada enforcement ketat.

### Relevant Files
- f:\Projek\Texty\app\src\options.tsx
- f:\Projek\Texty\app\src\services\storage.ts
- f:\Projek\Texty\app\src\services\license.ts
---

---
## Comment 1: `save-modal.tsx` menampilkan `selectionText` dan `popup.tsx` membuat `chrome.tabs.create({ url: ... })` tanpa hardening URL.

Di `app/src/contents/save-modal.tsx`: validasi `selectionText` ≤ 10.000 karakter (tampilkan toast error "Selection too large"). Tambahkan helper `sanitizeSnippetContent(text)` di `app/src/services/storage.ts` yang: (a) trim, (b) strip `\u0000`-`\u001F` kecuali `\n\r\t`, (c) strip Unicode bidi-override (`\u202A-\u202E`, `\u2066-\u2069`), (d) normalize line endings ke `\n`. Panggil di `saveSnippet`. Pindahkan URL `https://texty.app/#harga` ke konstanta `UPGRADE_URL` di `services/license.ts` dan import di `popup.tsx`.

### Relevant Files
- f:\Projek\Texty\app\src\contents\save-modal.tsx
- f:\Projek\Texty\app\src\services\storage.ts
- f:\Projek\Texty\app\src\popup.tsx
---