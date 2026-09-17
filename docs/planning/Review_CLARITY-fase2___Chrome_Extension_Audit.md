I have the following comments after thorough review of file. Implement the comments by following the instructions verbatim.

---
## Comment 1: FileReader pada handleImport di options.tsx tidak menangani onerror; file korup atau tidak terbaca akan diam-diam gagal tanpa feedback.

Tambahkan error handling dan UX progress untuk import.

1. Tambahkan `reader.onerror = () => { setAlertMessage('Failed to read file. Please try again.'); fileInputRef.current.value = '' }` di `app/src/options.tsx#handleImport`.
2. Validasi tipe MIME / ekstensi file sebelum baca: tolak file selain `.json` (sudah ada `accept=".json"` tapi user bisa rename).
3. Tampilkan loading state (`isImporting`) selama `importSnippets` berjalan dan disable tombol Import.
4. Hapus `await storage.get<Snippet[]>("texty_snippets")` manual — biarkan `useStorage` watcher melakukan pekerjaannya, sehingga kode lebih sederhana dan menghindari race.
5. Tampilkan ringkasan diff yang lebih informatif (mis. "Imported 7, skipped 3 duplicates: shortcuts a, b, c").

### Relevant Files
- f:\Projek\Texty\app\src\options.tsx
- f:\Projek\Texty\app\src\services\storage.ts
---

## Comment 2: Test coverage minim: hanya 2 test file (license, storage) dengan ~10 test cases; tidak ada test untuk content scripts (expander/inline-search/save-modal), background SW, atau backend API routes.

Bangun test suite minimal yang harus lulus sebelum publish.

1. Tambahkan test untuk `expander.ts`: simulasi pengetikan `;;harga ` di `<input>` dan `<textarea>`, verifikasi expansion dan undo (Ctrl+Z) bekerja; test bahwa password input dan form login tidak diperluas; test bahwa `textyJustExpanded` mencegah double-expansion.
2. Tambahkan test untuk `background/index.ts`: mock `chrome.alarms`/`chrome.runtime` dan verifikasi alarm `texty-revalidate` selalu ter-create, message `FORCE_REVALIDATE` mengirim respons, dan timeout 10 detik berfungsi.
3. Tambahkan integration test untuk endpoint license di `web/`: gunakan Vitest + Supabase test schema atau mock client, jalankan skenario activate → validate → deactivate → re-activate.
4. Tambahkan test untuk webhook handler dengan payload sintetis untuk setiap event (`order_created`, `subscription_created`, `subscription_payment_success`, `subscription_cancelled`, `order_refunded`) — menggunakan `web/scripts/test-webhook.js` sebagai dasar tetapi diubah jadi suite Vitest.
5. Tambahkan smoke e2e test dengan Playwright: load build extension dari `app/build/chrome-mv3-prod`, buka demo page, ketik trigger, verifikasi DOM hasil. CI harus menjalankan ini sebelum merge ke main.
6. Definisikan test case minimum (di README atau CONTRIBUTING) yang **wajib** lulus sebelum bump version: install fresh, onboarding skip, save snippet, expansion di Gmail/textarea/contentEditable, undo, inline-search, context-menu save, free limit, activate license, deactivate, refund webhook → license refunded.

### Relevant Files
- f:\Projek\Texty\app\src\services\__tests__\license.test.ts
- f:\Projek\Texty\app\src\services\__tests__\storage.test.ts
- f:\Projek\Texty\app\src\contents\expander.ts
- f:\Projek\Texty\app\src\contents\inline-search.tsx
- f:\Projek\Texty\app\src\background\index.ts
- f:\Projek\Texty\web\src\app\api\license\activate\route.ts
- f:\Projek\Texty\web\src\app\api\license\validate\route.ts
- f:\Projek\Texty\web\src\app\api\license\deactivate\route.ts
- f:\Projek\Texty\web\src\app\api\webhooks\lemonsqueezy\route.ts
- f:\Projek\Texty\web\scripts\test-webhook.js
---

## Comment 3: Harga di STORE_LISTING.md ($29 lifetime, $18 sync) tidak konsisten dengan landing page ($24.99/$17.99/$1.99) dan REVIEWER_NOTES.md.

Tetapkan satu sumber kebenaran untuk pricing.

1. Putuskan harga final untuk setiap tier (Free, Monthly, Lifetime, Sync) bersama tim bisnis.
2. Update `app/STORE_LISTING.md` dan `REVIEWER_NOTES.md` agar selaras dengan dictionary `web/src/dictionaries/en.json` & `id.json`.
3. Pertimbangkan memindahkan harga ke env var atau file `web/src/lib/pricing.ts` lalu generate dictionary entry dari sana, agar perubahan harga hanya satu tempat.
4. Pastikan link checkout `NEXT_PUBLIC_LS_LIFETIME_URL` dan `NEXT_PUBLIC_LS_MONTHLY_URL` mengarah ke produk LemonSqueezy dengan harga yang sesuai.
5. Tambahkan smoke test sederhana yang membandingkan harga di dictionary dengan harga di STORE_LISTING.md (mis. snapshot test).

### Relevant Files
- f:\Projek\Texty\app\STORE_LISTING.md
- f:\Projek\Texty\REVIEWER_NOTES.md
- f:\Projek\Texty\web\src\dictionaries\en.json
- f:\Projek\Texty\web\src\dictionaries\id.json
- f:\Projek\Texty\web\src\components\Pricing.tsx
---

## Comment 4: File debug test-activate.js di root web/ tidak seharusnya di-commit; berisi hardcoded localhost endpoint dan test key.

Hapus atau pindahkan file debug ini.

1. Hapus `web/test-activate.js` dari repo, atau pindahkan ke `web/scripts/test-activate.js` agar konsisten dengan `test-webhook.js`. Tambahkan komentar header yang menjelaskan tujuan dan cara pakai.
2. Tambahkan `WEBHOOK_ENDPOINT` / `ACTIVATE_ENDPOINT` env var sehingga skrip dapat menargetkan staging/prod tanpa edit kode.
3. Bila skrip ini sebenarnya pengganti integration test, formalkan menjadi test Vitest di bawah `web/__tests__/` (lihat temuan test coverage).
4. Tinjau `.gitignore` untuk memastikan file ad-hoc serupa di masa depan tidak ter-commit.

### Relevant Files
- f:\Projek\Texty\web\test-activate.js
- f:\Projek\Texty\web\scripts\test-webhook.js
- f:\Projek\Texty\web\.gitignore
---

## Comment 5: Popup memanggil chrome.tabs.create({ url: ... }) di handleUpgrade dan options page, tetapi manifest tidak mendeklarasikan permission 'tabs'.

Pilih salah satu pendekatan dan dokumentasikan.

1. **Pendekatan disukai**: ganti `chrome.tabs.create({ url: UPGRADE_URL })` di `popup.tsx#handleUpgrade` dan `options.tsx` (jika ada) dengan `<a href={UPGRADE_URL} target="_blank" rel="noopener noreferrer">` agar tidak butuh `chrome.tabs` API sama sekali. Untuk button-style, render `<a>` dengan className button.
2. Bila tetap memakai API, dokumentasikan di `REVIEWER_NOTES.md` bahwa `chrome.tabs.create({url})` dipakai tanpa `tabs` permission (Chrome mengizinkan ini sejak MV2).
3. Untuk konsistensi, terapkan pola yang sama untuk `chrome.runtime.openOptionsPage()` (sudah benar — tidak butuh permission tambahan).

### Relevant Files
- f:\Projek\Texty\app\src\popup.tsx
- f:\Projek\Texty\app\src\options.tsx
- f:\Projek\Texty\app\package.json
---

## Comment 6: Ringkasan kesiapan publikasi: BELUM siap publish — wajib selesaikan blocker domain, deactivate auth, webhook tier mapping, success page, dan footer sebelum submit.

Gunakan ringkasan prioritas di explanation sebagai roadmap perbaikan. Mulai dari BLOCKER (#1–6), kerjakan paralel item LOW yang trivial, lalu jalankan smoke test manual lengkap (sesuai REVIEWER_NOTES.md "Test Flow") sebelum submit ke Chrome Web Store. Setelah submit, prioritas HIGH (#7–9) harus selesai sebelum mengaktifkan tombol pembayaran ke publik agar tidak menimbulkan kerentanan keamanan & kerugian pendapatan.

### Relevant Files
- f:\Projek\Texty\REVIEWER_NOTES.md
- f:\Projek\Texty\IMPLEMENTATION_REPORT.md
- f:\Projek\Texty\app\package.json
- f:\Projek\Texty\web\src\app\api\webhooks\lemonsqueezy\route.ts
- f:\Projek\Texty\web\src\app\[lang]\success\page.tsx
- f:\Projek\Texty\web\src\components\Footer.tsx
- f:\Projek\Texty\web\src\components\Navbar.tsx
---