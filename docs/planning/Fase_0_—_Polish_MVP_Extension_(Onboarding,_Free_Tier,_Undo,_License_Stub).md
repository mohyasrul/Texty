# Fase 0 — Polish MVP Extension (Onboarding, Free Tier, Undo, License Stub)

## Tujuan

Menyiapkan extension file:app/ agar layak rilis MVP berbayar: pengguna baru paham cara pakai (onboarding), Free tier dibatasi 10 snippet, expansion bisa di‑undo (Ctrl+Z), dan UI aktivasi license sudah ada walau backend belum dipanggil (stub lokal). Ini adalah **prasyarat keras** untuk Fase 1 — backend Fase 1 akan memanggil `activate()` yang sudah didefinisikan di sini.

Referensi: file:docs/planning/Komprehensif_Planning.md Bagian 1.1, 1.4, 1.5, 1.6, dan tabel Fase 0 di Bagian 8.

## Scope

| Area | File terdampak | Perubahan |
| --- | --- | --- |
| Domain license | file:app/src/services/license.ts (baru) | API `getLicense / setLicense / isPro / isSyncActive`, tipe `License`, konstanta `FREE_SNIPPET_LIMIT = 10` |
| Domain snippet | file:app/src/services/storage.ts | Tambah `updatedAt: number` di `Snippet`, enforce limit di `saveSnippet`, helper `getSnippetCount` |
| Background | file:app/src/background/index.ts | Listener `onInstalled` dengan `reason === "install"` → buka tab `onboarding.html` |
| Onboarding tab | file:app/src/onboarding.tsx (baru) | 3 langkah: set prefix → buat snippet pertama → demo expansion |
| Popup | file:app/src/popup.tsx | Tampilkan banner "X / 10" untuk Free; surface error limit dari `saveSnippet` |
| Options | file:app/src/options.tsx | Tambah section "License" di Settings modal: input key + tombol Activate (stub), badge tier, link upgrade |
| Expander undo | file:app/src/contents/expander.ts | Simpan snapshot (originalText + selectionStart) sebelum replace; pada Ctrl/Cmd+Z dalam jendela 5 detik → revert |
| Manifest | file:app/package.json field `manifest` | Daftarkan `onboarding` page (Plasmo otomatis dari `onboarding.tsx`); belum tambah permission baru di fase ini |

**Out of scope (Fase 0):**

- Tidak ada call HTTP ke backend (license activation = stub lokal yang menerima format `TXTY-XXXX-XXXX-XXXX-XXXX` lalu set tier `lifetime` tanpa validasi).
- Tidak ada `alarms` / re-validasi periodik (ditambahkan di Fase 1).
- Tidak ada cloud sync, variabel placeholder, folder/tag — semua itu fase berikutnya.

## Kontrak data License (final, akan dipakai Fase 1)

```ts
type LicenseTier = "free" | "lifetime" | "sync"
type License = {
  tier: LicenseTier
  licenseKey?: string
  email?: string
  activatedAt?: number
  expiresAt?: number      // hanya tier "sync"
  lastValidatedAt?: number
}
```

Storage key: `texty_license`. Default jika kosong: `{ tier: "free" }`.

## Free tier enforcement

`saveSnippet(shortcut, content)` di file:app/src/services/storage.ts:

1. Cek shortcut duplikat (sudah ada).
2. Ambil license; jika `tier === "free"` dan `snippets.length >= 10` → `throw new Error("FREE_LIMIT_REACHED")`.
3. Simpan dengan `createdAt = updatedAt = Date.now()`.

UI menerjemahkan code `FREE_LIMIT_REACHED` jadi pesan ramah + CTA "Upgrade to Pro Lifetime".

## Undo expansion (Ctrl/Cmd+Z)

- Saat expansion sukses, push entri ke buffer in‑memory per‑target: `{ target, originalValue, originalSelectionStart, expandedAt }`.
- Pasang one‑shot listener `keydown` (capture) pada `document`: jika `Ctrl/Meta+Z` dan ada entri < 5 detik → `preventDefault`, restore `target.value` + caret, hapus entri.
- Untuk `contentEditable`: simpan `Range` snapshot via `cloneRange()` dan restore via `selection.removeAllRanges() + addRange(savedRange)` lalu `node.textContent = original`.
- Pastikan tidak mengganggu undo native saat tidak ada entri aktif.

## Onboarding flow

```mermaid
sequenceDiagram
    participant Chrome
    participant BG as background/index.ts
    participant Tab as onboarding.html
    participant User
    Chrome->>BG: onInstalled(reason="install")
    BG->>Chrome: chrome.tabs.create({url: onboarding.html})
    Chrome->>Tab: render Onboarding component
    User->>Tab: Step 1 — confirm prefix (default ;;)
    Tab->>Tab: setPrefix()
    User->>Tab: Step 2 — create first snippet (shortcut + content)
    Tab->>Tab: saveSnippet()
    User->>Tab: Step 3 — try expansion in textarea demo
    Tab-->>User: ✅ Done, link ke Options
```

## Wireframes

### Onboarding page (3 steps)

```wireframe

<html>
<head>
<style>
  body{font-family:sans-serif;margin:0;background:#FAF7F2;color:#1C1C1C}
  .wrap{max-width:560px;margin:48px auto;padding:32px;background:#fff;border:1px solid #E8DFD0;border-radius:16px}
  h1{font-size:22px;margin:0 0 4px}
  .sub{color:#7A7268;font-size:13px;margin-bottom:24px}
  .steps{display:flex;gap:8px;margin-bottom:24px}
  .dot{flex:1;height:4px;border-radius:2px;background:#E8DFD0}
  .dot.on{background:#C04A3A}
  label{font-size:12px;color:#7A7268;display:block;margin-bottom:6px}
  input,textarea{width:100%;padding:10px;border:1px solid #E8DFD0;border-radius:10px;font-family:monospace;box-sizing:border-box}
  textarea{height:80px;resize:none}
  .row{display:flex;gap:12px;margin-top:24px;justify-content:space-between}
  button{padding:10px 20px;border-radius:10px;border:1px solid #E8DFD0;background:#fff;cursor:pointer;font-weight:500}
  .primary{background:#1C1C1C;color:#fff;border-color:#1C1C1C}
  .demo-hint{font-size:12px;color:#7A7268;margin-top:8px}
</style>
</head>
<body>
<div class="wrap">
  <div class="steps"><div class="dot on"></div><div class="dot on"></div><div class="dot"></div></div>
  <h1>Welcome to Texty 🚀</h1>
  <div class="sub">Step 2 of 3 — Create your first snippet</div>
  <label>Shortcut</label>
  <input data-element-id="ob-shortcut" value="harga" />
  <label style="margin-top:14px">Content</label>
  <textarea data-element-id="ob-content">Berikut daftar harga paket kami...</textarea>
  <div class="row">
    <button data-element-id="ob-back">Back</button>
    <button class="primary" data-element-id="ob-next">Save & Continue →</button>
  </div>
</div>
</body>
</html>
```

### License section di Options Settings modal

```wireframe

<html>
<head>
<style>
  body{font-family:sans-serif;margin:0;background:#FAF7F2;padding:32px}
  .modal{max-width:420px;margin:0 auto;background:#fff;border:1px solid #E8DFD0;border-radius:16px;padding:24px}
  h3{font-size:12px;text-transform:uppercase;letter-spacing:.08em;color:#1C1C1C;margin:0 0 12px}
  .badge{display:inline-block;padding:2px 8px;border-radius:6px;background:#FAF7F2;border:1px solid #E8DFD0;font-size:11px;font-family:monospace;color:#7A7268}
  .badge.pro{background:#1C1C1C;color:#fff;border-color:#1C1C1C}
  input{width:100%;padding:10px;border:1px solid #E8DFD0;border-radius:10px;font-family:monospace;box-sizing:border-box;margin-top:6px}
  button{margin-top:10px;width:100%;padding:10px;border-radius:10px;background:#C04A3A;color:#fff;border:none;cursor:pointer;font-weight:500}
  .meta{font-size:11px;color:#7A7268;margin-top:8px}
</style>
</head>
<body>
<div class="modal">
  <h3>License</h3>
  <div>Current tier: <span class="badge" data-element-id="tier-badge">FREE</span></div>
  <input data-element-id="license-key-input" placeholder="TXTY-XXXX-XXXX-XXXX-XXXX" />
  <button data-element-id="activate-btn">Activate License</button>
  <div class="meta">Don't have a key? <a data-element-id="upgrade-link" href="#">Upgrade →</a></div>
</div>
</body>
</html>
```

## Verifikasi & Commit Gates

Setiap ticket = 1 commit. Sebelum `git commit`:

1. `cd app && npm install && npm run build` harus sukses (Plasmo build).
2. TypeScript tidak boleh error baru (`tsc --noEmit` opsional — Plasmo build sudah memvalidasi).
3. Manual sanity check dijelaskan di tiap ticket.

Format commit message (Conventional Commits):

- `feat(extension): add license service and free tier limit (Phase 0)`
- `feat(extension): add onboarding tab on first install (Phase 0)`
- `feat(extension): add Ctrl+Z undo for expansions (Phase 0)`
- `feat(extension): add license activation UI stub (Phase 0)`

Hanya commit file di bawah `app/`. Jangan sentuh `web/` di Fase 0.

# Epic: Implementasi Fase 0 & 1 Texty Extension per Komprehensif_Planning.md

---

# P0-T1 · License service + Free tier limit + Snippet.updatedAt

Implementasi bagian fondasi Fase 0. Lihat spec:c2620161-9c76-4606-b6bf-8dfa64e06393/`<phase0-spec>`.

**Files:**

- Buat file:app/src/services/license.ts dengan API & tipe sesuai spec (storage key `texty_license`, default `{ tier: "free" }`, helper `getLicense / setLicense / isPro / isSyncActive`, konstanta `FREE_SNIPPET_LIMIT = 10`).
- Edit file:app/src/services/storage.ts:
  - Tambah `updatedAt: number` di tipe `Snippet`.
  - Tulis `getSnippetCount()`.
  - `saveSnippet`: setelah cek duplikat, panggil `getLicense()` — jika `tier === "free"` dan `count >= FREE_SNIPPET_LIMIT`, `throw new Error("FREE_LIMIT_REACHED")`. Set `createdAt = updatedAt = Date.now()`.
- Edit file:app/src/popup.tsx: tampilkan label "X / 10 snippets" untuk Free; jika error.message === `"FREE_LIMIT_REACHED"`, render pesan "You've reached the Free limit. Upgrade to Pro Lifetime for unlimited snippets." dengan link `chrome.tabs.create({url: "https://texty.app/#harga"})`.

**Acceptance Criteria:**

- `npm run build` di `app/` sukses.
- Membuat snippet ke‑11 saat tier free menampilkan pesan limit, bukan error generik.
- Menambah snippet baru menyetel `updatedAt`; snippet lama tanpa `updatedAt` tetap kompatibel (tidak di‑rewrite paksa).
- `getLicense()` mengembalikan `{tier:"free"}` saat storage kosong.

**Commit:** `feat(extension): add license service and free tier limit (Phase 0)` — hanya file di bawah `app/`.

# Epic: Implementasi Fase 0 & 1 Texty Extension per Komprehensif_Planning.md

---

# P0-T2 · Onboarding tab on first install

Buat halaman onboarding 3‑langkah yang otomatis terbuka pada install pertama.

**Files:**

- Buat file:app/src/onboarding.tsx — komponen React dengan 3 step (sesuai wireframe di spec): set prefix, buat snippet pertama (pakai `saveSnippet`), demo expansion (textarea hidup yang menerapkan logic expander sederhana sebagai preview). Selesai → tombol "Open Dashboard" memanggil `chrome.runtime.openOptionsPage()`.
- Edit file:app/src/background/index.ts: tambahkan logika di `onInstalled` listener — jika `details.reason === "install"`, `chrome.tabs.create({ url: chrome.runtime.getURL("onboarding.html") })`. Tetap pertahankan pembuatan context menu (jangan duplikasi listener — gabungkan dalam satu).
- Pastikan Plasmo meng‑emit `onboarding.html` (Plasmo auto‑generates dari file `onboarding.tsx` di `src/`).

**Acceptance Criteria:**

- `npm run build` sukses dan `build/chrome-mv3-prod/onboarding.html` ada.
- Saat extension di‑load fresh, tab onboarding terbuka otomatis.
- Reload extension yang sudah ter‑install **tidak** membuka tab onboarding (cek `reason !== "install"`).
- Snippet pertama tersimpan dan terbaca di Options.

**Commit:** `feat(extension): add onboarding tab on first install (Phase 0)`.

# Epic: Implementasi Fase 0 & 1 Texty Extension per Komprehensif_Planning.md

---

# P0-T3 · Ctrl/Cmd+Z undo for expansions

Tambah kemampuan undo expansion di file:app/src/contents/expander.ts sesuai bagian "Undo expansion" di spec Fase 0.

**Files:**

- Edit file:app/src/contents/expander.ts:
  - Tambah modul‑level `Map<EventTarget, UndoEntry>` dengan TTL 5 detik (jangan pakai timer — cek `Date.now() - expandedAt < 5000` saat keydown).
  - Sebelum mengganti text di cabang `<input>/<textarea>`, snapshot `{ originalValue, originalSelectionStart }`. Setelah replace sukses, simpan ke map.
  - Untuk `contentEditable`: snapshot `node.textContent` + `offset` + reference ke `target`. Restore via set ulang `textContent` dan recreate range pada offset asli.
  - Pasang sekali: `document.addEventListener('keydown', handleUndoKey, true)` di top‑level. Handler: jika `(e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'z' && !e.shiftKey`, dan ada entri valid untuk `e.target`, lakukan revert + `e.preventDefault()` + `e.stopPropagation()` + dispatch `input` event + hapus entri.
  - Jika tidak ada entri, biarkan undo native jalan.

**Acceptance Criteria:**

- `npm run build` sukses.
- Manual: di textarea apa pun, ketik `;;harga ` → expansion muncul → Ctrl+Z → kembali ke `;;harga `.
- Lewat 5 detik, Ctrl+Z menjalankan undo native (tidak revert expansion).
- Pengetikan biasa tidak melempar `console.debug` baru terkait undo.

**Commit:** `feat(extension): add Ctrl+Z undo for expansions (Phase 0)`.

# Epic: Implementasi Fase 0 & 1 Texty Extension per Komprehensif_Planning.md

---

# P0-T4 · License activation UI (stub) in Options Settings

Tambah section License di Settings modal file:app/src/options.tsx. Ini adalah **stub lokal** — Fase 1 akan mengganti `activateStub` dengan call ke `/api/license/activate`.

**Files:**

- Edit file:app/src/services/license.ts: tambah `activateStub(key: string): Promise<License>` yang memvalidasi format regex `^TXTY(-[A-Z0-9]{4}){4}$`. Jika valid → set & kembalikan `{ tier: "lifetime", licenseKey: key, activatedAt: Date.now() }`. Jika tidak valid → `throw new Error("INVALID_KEY_FORMAT")`. Tambah TODO comment: "Replace with real /api/license/activate call in Phase 1".
- Edit file:app/src/options.tsx:
  - Pakai `useStorage<License>` untuk key `texty_license` dengan default `{tier:"free"}`.
  - Render section "License" di atas section "Data Management" sesuai wireframe spec.
  - Badge tier (FREE / LIFETIME / SYNC).
  - Jika tier free: input key + tombol Activate (panggil `activateStub`); link "Don't have a key? Upgrade →" → `https://texty.app/#harga`.
  - Jika tier ≠ free: tampilkan email/key (masked: 4 char awal + akhir) + tombol "Deactivate" yang reset ke `{tier:"free"}`.

**Acceptance Criteria:**

- `npm run build` sukses.
- Memasukkan `TXTY-AAAA-BBBB-CCCC-DDDD` → badge berubah jadi LIFETIME, enforcement 10 snippet hilang (verifikasi: bisa buat snippet ke‑11+).
- Format invalid → pesan error muncul, tier tidak berubah.
- Deactivate mengembalikan tier ke FREE; jika sudah > 10 snippet, snippet tetap ada di storage tapi `saveSnippet` baru terblokir lagi.

**Commit:** `feat(extension): add license activation UI stub (Phase 0)`.
