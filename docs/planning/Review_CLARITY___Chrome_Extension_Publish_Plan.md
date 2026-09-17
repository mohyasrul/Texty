## Comment 1: Fungsi `activateStub` masih ada di `services/license.ts` dan ditandai DEPRECATED tanpa ada call site.

Hapus fungsi `activateStub` dan komentar TODO terkait dari `app/src/services/license.ts`. Periksa dengan `grep` di seluruh repo (`app/`) untuk memastikan tidak ada import; jalankan `tsc --noEmit` untuk verifikasi.

### Relevant Files
- f:\Projek\Texty\app\src\services\license.ts
---

---
## Comment 2: Options page memakai `confirm()`/`alert()` native — tidak konsisten dengan UI dan berisiko diblokir di konteks tertentu.

Ganti `confirm/alert` di `app/src/options.tsx` dengan komponen modal React yang sudah dipakai di Settings (gaya `bg-white rounded-2xl shadow-2xl`). Buat hook `useConfirm()` reusable yang mengembalikan promise dan render modal di portal. Tambahkan ARIA: `role="dialog"`, `aria-modal="true"`, `aria-labelledby`, focus trap (mis. via `react-focus-lock` atau implementasi manual). Tambahkan E2E test (Playwright) yang memverifikasi flow delete & import menampilkan modal yang benar.

### Relevant Files
- f:\Projek\Texty\app\src\options.tsx
---

---
## Comment 3: Tidak ada script `test`, `lint`, atau `typecheck` di `package.json`; tidak ada testing framework.

1) Tambahkan Vitest: `npm i -D vitest @vitest/ui jsdom @testing-library/react @testing-library/dom` dan script `"test": "vitest run"`, `"test:watch": "vitest"`. Buat `app/src/services/__tests__/storage.test.ts` (cek save/duplicate/limit), `license.test.ts` (mock fetch — cek timeout, grace period, format invalid). 2) Tambahkan E2E Playwright: `npm i -D @playwright/test` dengan `playwright.config.ts` yang memuat ekstensi unpacked dari `build/chrome-mv3-prod` (`launchPersistentContext` + `--load-extension`). Skenario kunci: install → onboarding → buat snippet → ketik di textarea Wikipedia → assert teks ter-expand. 3) Tambahkan ESLint dengan `@typescript-eslint`, `eslint-plugin-react`, dan rule `no-explicit-any: warn`. 4) Tambahkan script `"typecheck": "tsc --noEmit"` dan jadikan ketiganya wajib di CI sebelum step `build`.

### Relevant Files
- f:\Projek\Texty\app\package.json
- f:\Projek\Texty\app\.github\workflows\submit.yml
---

---
## Comment 4: Tidak ada link privacy policy, screenshot, atau dokumen "data usage" yang siap untuk submission Chrome Web Store.

1) Pastikan halaman privacy policy `web/src/app/[lang]/privacy-policy/page.tsx` mencantumkan: data yang dikumpulkan (license key, email, opaque device UUID, domain saat menyimpan snippet hanya jika ada — verifikasi tidak ada), penyimpanan (Supabase region), retention, hak user, kontak DPO. Publikasikan di `https://texty.app/privacy-policy`. 2) Buat folder `app/store-assets/` berisi: 4-5 screenshot 1280×800 PNG (popup, options, save modal in-action, onboarding), promo tile 440×280, dan icon128 final. 3) Tulis `app/STORE_LISTING.md` berisi deskripsi pendek (132 char) dan deskripsi panjang (English + Indonesian), kategori `Productivity`, dan testing instructions untuk reviewer (mis. license key dummy `TXTY-TEST-TEST-TEST-TEST` yang valid di staging). 4) Update `app/README.md` dari boilerplate menjadi dokumentasi produk + setup. 5) Tambahkan `homepage_url` dan link privacy policy di field manifest (`"homepage_url": "https://texty.app"`).

### Relevant Files
- f:\Projek\Texty\app\README.md
- f:\Projek\Texty\app\package.json
---