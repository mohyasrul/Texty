## Comment 1: Manifest stub kekurangan `name`, `description`, `icons`, `action`, `homepage_url`, dan `default_locale` — tidak akan lolos review Chrome Web Store.

Di `app/package.json`, lengkapi blok `manifest` dengan: `"icons": { "16": "assets/icon16.png", "32": "assets/icon32.png", "48": "assets/icon48.png", "128": "assets/icon128.png" }`, `"action": { "default_popup": "popup.html", "default_title": "Texty", "default_icon": { "16": "assets/icon16.png", "32": "assets/icon32.png" } }`, `"homepage_url": "https://texty.app"`, `"minimum_chrome_version": "116"`, dan `"default_locale": "en"`. Perbarui field root `description` menjadi kalimat spesifik (mis. "Lightweight text expander: type short triggers and Texty replaces them with full snippets on any website."). Tambahkan folder `app/_locales/en/messages.json` dan `app/_locales/id/messages.json` lalu ganti `name`/`description` di `package.json` menjadi `__MSG_extName__`/`__MSG_extDescription__` agar i18n aktif. Verifikasi hasilnya dengan `npm run build` dan inspeksi `build/chrome-mv3-prod/manifest.json`.

### Relevant Files
- f:\Projek\Texty\app\package.json
---

---
## Comment 2: File template Plasmo `app/popup.tsx` di root masih ada dan akan menimpa popup asli `src/popup.tsx`.

Hapus file `app/popup.tsx` (file template Plasmo bawaan) sehingga hanya `app/src/popup.tsx` yang tersisa sebagai sumber popup. Setelah dihapus, jalankan `npm run build` dan verifikasi `build/chrome-mv3-prod/popup.html` me-load bundle yang berasal dari `src/popup.tsx` (cek bahwa ikon Texty dan form snippet muncul). Tambahkan check di CI (mis. `test ! -f popup.tsx`) agar regresi serupa tidak terjadi.

### Relevant Files
- f:\Projek\Texty\app\popup.tsx
- f:\Projek\Texty\app\src\popup.tsx
---

## Comment 3: Kode mengimpor `assets/icon32.png` dan `assets/icon48.png` lewat `data-base64:` tetapi folder `app/assets/` tidak ada di repo.

Buat folder `app/assets/` dan tambahkan `icon16.png`, `icon32.png`, `icon48.png`, `icon128.png` dengan logo Texty (latar transparan untuk toolbar, varian solid 128×128 untuk store). Pastikan path persis cocok dengan import (`../assets/icon32.png`, `../assets/icon48.png`). Tambahkan juga `icon128.png` untuk dipakai di `manifest.icons` (lihat komentar `manifest-metadata-incomplete`). Commit asetnya ke repo. Sebagai pengaman, tambahkan langkah CI `ls app/assets/icon128.png` sebelum `npm run build` agar regresi terdeteksi dini.

### Relevant Files
- f:\Projek\Texty\app\src\popup.tsx
- f:\Projek\Texty\app\src\options.tsx
- f:\Projek\Texty\app\package.json
---

## Comment 4: `expander.ts` dan `inline-search.tsx` keduanya memasang listener `input` capture pada dokumen yang sama → risiko ekspansi ganda dan race.

Konsolidasikan logika di satu modul. Pilih salah satu strategi: (1) Pindahkan deteksi pola `;;query` ke satu fungsi `detectTrigger(target)` yang dipanggil sekali per event di file `expander.ts`, dan ekspos store `triggerStore` (mis. via `window.__textyTrigger`) yang dibaca `inline-search.tsx` lewat polling/subscription — hindari listener duplikat. (2) Tandai elemen yang baru saja dimanipulasi dengan `target.dataset.textyJustExpanded = String(Date.now())` lalu skip handler bila timestamp <50ms. (3) Saat `inline-search` terlihat (`visible === true`), nonaktifkan auto-expansion di `expander.ts` dengan flag global `let inlineSearchActive = false` yang diset dari content script lain via `CustomEvent`. Tambahkan unit test yang men-simulasikan mengetik `;;harga ` dan memverifikasi hanya ada satu ekspansi.

### Relevant Files
- f:\Projek\Texty\app\src\contents\expander.ts
- f:\Projek\Texty\app\src\contents\inline-search.tsx
---

---
## Comment 5: `saveSnippet` rentan race condition (read-modify-write) dan handler `SHOW_SAVE_MODAL` tidak memvalidasi pengirim pesan.

1) Tambahkan mutex sederhana di `app/src/services/storage.ts`: gunakan `chrome.storage.local` melalui `await navigator.locks.request('texty-snippets', async () => { ... })` untuk membungkus baca-tulis di `saveSnippet`, `deleteSnippet`, dan import handler. 2) Validasi sender di `app/src/contents/save-modal.tsx`: di awal `handleMessage`, return jika `sender.id !== chrome.runtime.id`. 3) Tolak `selectionText` lebih dari ~10.000 karakter dan tampilkan error ramah. 4) Tambahkan unit test concurrency: jalankan `Promise.all([saveSnippet(...), saveSnippet(...)])` 12× dan assert `getSnippets().length <= FREE_SNIPPET_LIMIT` untuk free-tier.

### Relevant Files
- f:\Projek\Texty\app\src\services\storage.ts
- f:\Projek\Texty\app\src\contents\save-modal.tsx
- f:\Projek\Texty\app\src\background\index.ts
---

---
## Comment 6: Semua call API license (`activate`/`validate`/`deactivate`) tidak memakai timeout/`AbortController` dan menelan semua error yang tidak `data.valid`.

Buat helper `fetchWithTimeout(url, options, ms = 8000)` di `app/src/services/license.ts` yang membungkus `AbortController` + `setTimeout`, dan pakai di `activate`, `validate`, `deactivate`. Cek `if (!response.ok) throw new Error("HTTP_" + response.status)` sebelum `response.json()`. Bungkus parsing JSON dalam try/catch yang melempar `INVALID_RESPONSE`. Untuk `deactivate`, panggil `setLicense(DEFAULT_LICENSE)` SEBELUM `fetch` (optimistic) lalu fire-and-forget request server dengan `keepalive: true`. Untuk background `chrome.alarms`, bungkus `validate()` dengan `Promise.race([validate(), new Promise((_,r)=>setTimeout(()=>r(new Error('TIMEOUT')), 10_000)])`. Tambahkan logging terstruktur (mis. `chrome.storage.local.set({ texty_last_validate: { ts, ok, reason } })`) untuk diagnostik.

### Relevant Files
- f:\Projek\Texty\app\src\services\license.ts
- f:\Projek\Texty\app\src\background\index.ts
---

## Comment 7: CI `submit.yml` memakai Node.js 16 dan `pnpm` padahal repo memakai `package-lock.json` (npm); Node 16 sudah EOL.

Update `app/.github/workflows/submit.yml`: (1) ganti `node-version: 16.x` → `20.x` (LTS), (2) ganti seluruh setup `pnpm` menjadi `npm ci` (atau pindah ke pnpm dan commit `pnpm-lock.yaml`, hapus `package-lock.json` — pilih satu manajer). (3) Tambahkan step `npm run typecheck` (`tsc --noEmit`) dan `npm test` sebelum build. (4) Tambahkan cache `~/.npm` via `actions/setup-node` dengan `cache: 'npm'` dan `cache-dependency-path: app/package-lock.json`. (5) Pastikan `working-directory: app` ditambahkan jika repo memakai monorepo. (6) Tambahkan job terpisah `lint` yang berjalan pada `pull_request` ke `main`, sementara `submit` tetap `workflow_dispatch`. (7) Audit secret `SUBMIT_KEYS` (rotate jika perlu) dan batasi environment dengan `environment: production` agar perlu approval manual.

### Relevant Files
- f:\Projek\Texty\app\.github\workflows\submit.yml
- f:\Projek\Texty\app\package.json
- f:\Projek\Texty\app\package-lock.json
---

---
## Comment 8: Background service worker hanya register listener saat `onInstalled` — alarm tidak dijamin terdaftar setelah update/restart.

Di `app/src/background/index.ts`: (1) Pindahkan `chrome.alarms.create('texty-revalidate', ...)` ke top-level (di luar `onInstalled`) sehingga setiap kali SW bangun alarm dijamin ada (Chrome akan no-op bila alarm dengan nama sama sudah ada). (2) Tambahkan `chrome.runtime.onStartup.addListener(() => validate().catch(...))` agar revalidate jalan tiap browser launch. (3) Tambahkan `chrome.runtime.onMessage` handler `"FORCE_REVALIDATE"` yang dipanggil dari options page tombol manual. (4) Bungkus `validate()` dengan `Promise.race` timeout (lihat `license-fetch-no-timeout-no-abort`).

### Relevant Files
- f:\Projek\Texty\app\src\background\index.ts
---

---
## Comment 9: Onboarding step 2 memanggil `saveSnippet` yang menghitung kuota free-tier, dan tidak ada rollback jika user keluar.

Di `app/src/tabs/onboarding.tsx`: (1) Cek `const exists = (await getSnippets()).some(s => s.shortcut === shortcut)` sebelum `saveSnippet`; jika ada, langsung lanjut ke step 3 tanpa error. (2) Tambahkan tombol "Skip" di step 2 yang langsung ke step 3 tanpa membuat snippet. (3) Tampilkan banner di step 3 "Sample snippet `;;harga` telah dibuat — bisa diedit/hapus di Dashboard" agar user paham. (4) Pastikan `chrome.runtime.onInstalled` hanya membuka onboarding bila `details.reason === 'install'` (sudah benar) dan tidak pada `update`.

### Relevant Files
- f:\Projek\Texty\app\src\tabs\onboarding.tsx
- f:\Projek\Texty\app\src\background\index.ts
---