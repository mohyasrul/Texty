# Texty — Chrome Web Store Listing

## Short Description (132 chars max)

Type short triggers like ;;sig and Texty expands them into full text. Lightweight, fast, and works on every website.

## Long Description (English)

Texty is a lightweight text expander that saves you time typing repetitive content. Set up short triggers (like `;;sig` for your email signature, or `;;addr` for your address) and Texty automatically expands them whenever you type them on any website — Gmail, WhatsApp Web, Notion, anywhere.

### Features

- **Instant Expansion** — Type `;;` + shortcut + space, and your text appears instantly
- **Inline Search** — Just type `;;` to browse and select from all your snippets
- **Undo Support** — Ctrl+Z / Cmd+Z within 5 seconds to undo any expansion
- **Works Everywhere** — Text inputs, textareas, and content-editable fields across all websites
- **Context Menu** — Highlight text on any page, right-click, and "Save to Texty"
- **Dashboard** — Manage, search, import/export your snippets
- **Free & Pro** — 10 snippets free forever. Upgrade to Pro for unlimited snippets

### Privacy

Texty processes typed text locally on your device only to detect configured triggers and does not transmit it. Your snippets are stored locally. No data is sent to our servers on the Free tier. On Pro tier, your license key and an opaque device ID (SHA-256 hash of extension ID + random UUID) are used solely for license validation. Texty NEVER reads your browsing history, passwords, or payment forms.

**Data Retention**: License activation records (license key hash, device ID hash, activation timestamp) are retained on our servers for the duration of the license validity plus 30 days for grace period enforcement. Transaction records are retained for 7 years as required by tax regulations. No user-generated content (snippets, typing data, browsing data) is ever transmitted to or stored on our servers.

**Data Deletion**: Users may request deletion of their license data by emailing ysldigitalproduction@gmail.com with their license key. Upon verification, all associated data will be permanently deleted within 14 business days. Since snippets are stored entirely on-device, uninstalling the extension immediately removes all local data.

[Full Privacy Policy](https://textysnippets.vercel.app/privacy-policy)

## Long Description (Indonesian)

Texty adalah text expander ringan yang menghemat waktu Anda mengetik konten berulang. Atur pemicu singkat (seperti `;;ttd` untuk tanda tangan email, atau `;;alamat` untuk alamat Anda) dan Texty otomatis mengembangkannya saat Anda mengetik di situs mana pun — Gmail, WhatsApp Web, Notion, di mana saja.

### Fitur

- **Ekspansi Instan** — Ketik `;;` + shortcut + spasi, dan teks Anda langsung muncul
- **Pencarian Inline** — Cukup ketik `;;` untuk menelusuri dan memilih dari semua snippet Anda
- **Dukungan Undo** — Ctrl+Z / Cmd+Z dalam 5 detik untuk membatalkan ekspansi
- **Bekerja di Mana Saja** — Input teks, textarea, dan field content-editable di semua situs web
- **Menu Konteks** — Sorot teks di halaman mana pun, klik kanan, dan "Save to Texty"
- **Dashboard** — Kelola, cari, impor/ekspor snippet Anda
- **Gratis & Pro** — 10 snippet gratis selamanya. Upgrade ke Pro untuk snippet tak terbatas

### Privasi

Texty memproses teks yang diketik secara lokal di perangkat Anda hanya untuk mendeteksi pemicu yang dikonfigurasi dan tidak mengirimkannya. Snippet Anda disimpan secara lokal. Tidak ada data yang dikirim ke server kami di tier Gratis. Di tier Pro, kunci lisensi dan ID perangkat opaque (hash SHA-256 dari ID ekstensi + UUID acak) hanya digunakan untuk validasi lisensi. Texty TIDAK PERNAH membaca riwayat penjelajahan, kata sandi, atau formulir pembayaran Anda.

**Retensi Data**: Catatan aktivasi lisensi (hash kunci lisensi, hash ID perangkat, timestamp aktivasi) disimpan di server kami selama masa berlaku lisensi ditambah 30 hari untuk penegakan masa tenggang (grace period). Catatan transaksi disimpan selama 7 tahun sesuai dengan peraturan perpajakan. Tidak ada konten buatan pengguna (snippet, data pengetikan, data penjelajahan) yang pernah dikirim atau disimpan di server kami.

**Penghapusan Data**: Pengguna dapat meminta penghapusan data lisensi mereka dengan mengirim email ke ysldigitalproduction@gmail.com beserta kunci lisensi. Setelah verifikasi, semua data terkait akan dihapus secara permanen dalam waktu 14 hari kerja. Karena snippet disimpan sepenuhnya di perangkat, menghapus instalasi ekstensi akan langsung menghapus semua data lokal.

[Kebijakan Privasi Lengkap](https://textysnippets.vercel.app/privacy-policy)

## Category

Productivity

## Languages

- English (en)
- Indonesian (id)

## Store Assets

| Asset | Dimensions | File |
|-------|-----------|------|
| Icon | 128×128 | `assets/icon128.png` |
| Screenshot 1 | 1280×800 | `store-assets/screenshot-1-popup.png` |
| Screenshot 2 | 1280×800 | `store-assets/screenshot-2-dashboard.png` |
| Screenshot 3 | 1280×800 | `store-assets/screenshot-3-save-modal.png` |
| Screenshot 4 | 1280×800 | `store-assets/screenshot-4-onboarding.png` |
| Promo Tile (Small) | 440×280 | `store-assets/promo-tile-small.png` |

## Testing Instructions for Chrome Web Store Reviewers

### Test License Key
Use the following reviewer license key for testing Pro features (valid on production):
```
TXTY-TEST-TEST-TEST-TEST
```

### Testing Steps
1. Install the extension
2. Complete the 3-step onboarding tutorial
3. Open the popup and create a snippet (e.g., shortcut: `test`, content: `Hello, this is a test snippet!`)
4. Navigate to any text input on a website (e.g., type in Google Docs or a textarea)
5. Type `;;test ` (with trailing space) — the text should expand
6. Press Ctrl+Z / Cmd+Z to undo
7. Right-click on selected text on any page → "Save to Texty"
8. Open the Dashboard (right-click extension icon → Options) to manage snippets
9. Test import/export functionality