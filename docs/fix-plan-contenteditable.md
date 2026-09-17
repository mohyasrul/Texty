# Fix Plan — Ekspansi Tidak Berfungsi di Facebook & Situs Modern Lainnya

**Tanggal:** 26 Mei 2026
**Target:** App `v1.2.0`
**Prioritas:** P1 (Critical)

---

## 1. Executive Summary

Ekstensi **Texty** tidak berfungsi pada text box di:
- Facebook (post baru, komentar, chat/Messenger)
- Berpotensi: Slack, Discord, Notion, Google Docs, dan situs lain dengan rich text editor

Setelah audit menyeluruh terhadap `app/src/contents/expander.ts`, `app/src/contents/inline-search.tsx`, dan `app/src/contents/sensitive-field.ts`, ditemukan **8 akar masalah** yang menyebabkan kegagalan deteksi text box pada situs modern.

---

## 2. Root Cause Analysis

### Root Cause #1 (CRITICAL): contentEditable cursor pada Element Node — tidak diproses

**File:** `app/src/contents/expander.ts` — baris 179
**File:** `app/src/contents/inline-search.tsx` — baris 155

```typescript
// expander.ts:174-179
} else if (target.isContentEditable) {
  const selection = window.getSelection()
  if (!selection || !selection.focusNode) return
  
  const node = selection.focusNode
  if (node.nodeType === Node.TEXT_NODE) {  // ❌ HANYA memproses TEXT_NODE
```

**Penjelasan:** Facebook menggunakan Draft.js-style editor (`<div contenteditable="true">`). Di dalam editor ini, kursor (caret) dapat berada pada:

| Posisi Kursor | `focusNode.nodeType` | Diproses? |
|---|---|---|
| Di atas `<br>` (di awal baris baru) | `Node.ELEMENT_NODE` | ❌ Tidak |
| Di atas `<span data-text="true">` (inline style) | `Node.ELEMENT_NODE` | ❌ Tidak |
| Di atas `<div>` root block | `Node.ELEMENT_NODE` | ❌ Tidak |
| Di dalam text node biasa | `Node.TEXT_NODE` | ✅ Ya |

**Dampak:** ~80% kasus — kursor di Facebook editor berada pada ELEMENT_NODE, sehingga ekspansi tidak pernah terjadi.

**Solusi:** Implementasikan **text extraction yang traversal DOM** dari posisi kursor, bukan hanya membaca `focusNode.textContent`.

---

### Root Cause #2 (HIGH): `all_frames: false` pada inline-search

**File:** `app/src/contents/inline-search.tsx` — baris 11

```typescript
export const config: PlasmoCSConfig = {
  matches: ["<all_urls>"],
  all_frames: false,  // ❌ Tidak masuk ke iframe
```

**Penjelasan:** `expander.ts` sudah memiliki `all_frames: true` (baris 8), tetapi `inline-search.tsx` **tidak**. Facebook Messenger chat di `facebook.com` sering dimuat dalam iframe (`https://www.facebook.com/plugins/...`). Jika `inline-search` tidak ada di dalam iframe, fitur dropdown inlay tidak akan muncul.

**Dampak:** Fitur inline search (`;;query`) tidak muncul di chat Facebook dan editor yang berada dalam iframe.

**Solusi:** Set `all_frames: true` di `inline-search.tsx`.

---

### Root Cause #3 (MEDIUM): Event `input` tidak selalu ter-fire di rich text editor

**File:** `app/src/contents/expander.ts` — baris 257

```typescript
document.addEventListener('input', handleInput, true)
```

**Penjelasan:** Beberapa rich text editor modern (Draft.js, ProseMirror, Quill, Slate.js):
- Menggunakan **programmatic DOM manipulation** yang tidak men-trigger event `input`
- Men-fire `input` pada hidden `<textarea>` bukan pada contentEditable root
- Menggunakan synthetic events (React) yang tidak selalu bubble ke document

Facebook menggunakan kombinasi `input` + `compositionupdate` + programmatic updates. Jika event `input` tidak ter-fire pada contentEditable element yang tepat, ekspansi gagal.

**Dampak:** Pada beberapa situasi (misalnya paste, auto-correct, atau input IME), ekspansi tidak terpicu.

**Solusi:** Tambahkan **MutationObserver** sebagai fallback untuk mendeteksi perubahan teks pada contentEditable element, dan **event listener tambahan** pada `compositionend` untuk menangani IME input.

---

### Root Cause #4 (MEDIUM): `target.isContentEditable` tidak melakukan ancestor lookup

**File:** `app/src/contents/expander.ts` — baris 119, 174

```typescript
const target = e.target as HTMLElement
if (target instanceof HTMLInputElement || target instanceof HTMLTextAreaElement) {
  // ...
} else if (target.isContentEditable) {  // ❌ Hanya cek target langsung
```

**Penjelasan:** Event `input` bisa bubble dari child element ke contentEditable parent. Misalnya:

```html
<div contenteditable="true">         <!-- target.isContentEditable = true ✅ -->
  <span data-text="true">hello</span>  <!-- e.target = <span>; span.isContentEditable = false ❌ -->
</div>
```

Ketika user mengetik di dalam `<span>`, event `input` target-nya adalah `<span>` — bukan `<div contenteditable>`. `span.isContentEditable` bernilai `false`.

**Dampak:** Untuk kasus di mana event target adalah child dari contentEditable, handler tidak memproses ekspansi.

**Solusi:** Walk up DOM tree dengan `target.closest('[contenteditable="true"]')` sebagai fallback.

---

### Root Cause #5 (MEDIUM): Tidak ada penanganan `compositionstart` / `compositionend` (IME)

**File:** `app/src/contents/expander.ts`

**Penjelasan:** Saat user mengetik menggunakan IME (Input Method Editor — misalnya untuk bahasa Asia), browser mengirim event:
1. `compositionstart` — IME aktif
2. `compositionupdate` — teks sementara berubah
3. `compositionend` — teks final dipilih

Selama composition, event `input` juga ter-fire, tapi dengan nilai teks yang belum final. Jika ekspansi di-trigger selama composition, hasilnya salah. Ini terutama masalah di Facebook karena banyak user Indonesia menggunakan IME (Google Input Tools, dll).

**Dampak:** Ekspansi bisa terpicu dengan teks yang salah (belum final), atau tidak terpicu sama sekali setelah composition selesai.

**Solusi:** Skip ekspansi saat `isComposing === true`. Trigger ulang pengecekan saat `compositionend`.

---

### Root Cause #6 (LOW-MEDIUM): Shadow DOM boundaries

**File:** `app/src/contents/expander.ts` — baris 111, 257

```typescript
document.addEventListener('keydown', handleUndoKey, true)
document.addEventListener('input', handleInput, true)
```

**Penjelasan:** Facebook semakin banyak menggunakan **Web Components dengan Shadow DOM**. Event listener yang di-attach ke `document` **tidak bisa menangkap event** dari dalam shadow root (event di-retarget ke shadow host). Jika editor Facebook berada dalam shadow DOM, listener tidak akan menerima event.

**Dampak:** Pada komponen Facebook yang menggunakan Shadow DOM, event tidak terdeteksi.

**Solusi:** Attach listener juga ke `window` sebagai fallback, dan jika memungkinkan, injeksi ke shadow roots via `element.shadowRoot.addEventListener(...)`.

---

### Root Cause #7 (LOW): Tidak ada deteksi editor baru yang muncul dinamis (SPA)

**File:** `app/src/contents/expander.ts`

**Penjelasan:** Facebook adalah Single Page Application (SPA) yang memuat konten secara dinamis. Ketika user:
- Membuka komentar baru
- Memulai chat baru
- Navigasi ke halaman post tanpa reload

Editor baru muncul di DOM **setelah content script di-load**. Event listener sudah terpasang, tapi `MutationObserver` tidak digunakan untuk mendeteksi editor baru yang mungkin memerlukan setup khusus.

**Dampak:** Pada skenario tertentu, editor yang muncul setelah page load tidak mendapat listener.

**Solusi:** Tambahkan `MutationObserver` untuk mendeteksi elemen `[contenteditable="true"]` dan `[role="textbox"]` baru yang muncul di DOM.

---

### Root Cause #8 (LOW): `selection.focusNode` bisa null atau detached

**File:** `app/src/contents/expander.ts` — baris 175-179

```typescript
const selection = window.getSelection()
if (!selection || !selection.focusNode) return

const node = selection.focusNode
if (node.nodeType === Node.TEXT_NODE) {
  const text = node.textContent || ""  // ❌ Bisa null jika node detached
```

**Penjelasan:** Pada kasus langka, `selection.focusNode` bisa mengarah ke node yang sudah di-remove dari DOM (detached). `node.textContent` pada node detached bisa null atau string kosong. Juga, jika `focusNode.parentNode` adalah null, traversal DOM akan gagal.

**Dampak:** Ekspansi gagal dalam edge case tertentu (race condition setelah DOM update).

**Solusi:** Tambahkan guard `node.isConnected` dan `node.parentNode !== null`.

---

## 3. Area Kode yang Terdampak

| File | Root Cause | Perubahan |
|------|------------|-----------|
| `app/src/contents/expander.ts` | #1, #3, #4, #5, #6, #7, #8 | Refactor handler contentEditable, tambah MutationObserver, tambah composition guard, shadow DOM support |
| `app/src/contents/inline-search.tsx` | #1, #2, #4, #5 | `all_frames: true`, traversing DOM untuk contentEditable, composition guard |
| `app/src/contents/sensitive-field.ts` | — | Pastikan tidak memblokir Facebook/Messenger editor (non-login pages) |

---

## 4. Rencana Implementasi

### Fase 1: Fix ContentEditable Detection (RC #1, #4)

**Tujuan:** Memastikan ekspansi bekerja di Facebook post/comment/chat editor.

**Pendekatan:** Buat shared utility `getEditorContext()` yang mengembalikan:
```typescript
type EditorContext = {
  element: HTMLElement            // contentEditable atau input/textarea
  textBeforeCursor: string        // teks dari awal editor hingga kursor
  cursorPosition: number          // posisi kursor absolut dalam teks
  mode: 'input' | 'textarea' | 'contentEditable'
} | null
```

Utility ini harus:
1. Walk up DOM tree mencari contentEditable ancestor (via `closest('[contenteditable="true"]')`)
2. Untuk contentEditable: lakukan DFS traversal seluruh text node sebelum `focusNode`, akumulasi teks hingga posisi kursor
3. Handle kasus `focusNode` adalah ELEMENT_NODE (cari text node terdekat)
4. Handle kasus `isConnected === false`
5. Return `null` jika tidak ada editor yang valid

**Implementasi:**
- File baru: `app/src/contents/editor-utils.ts`
- Refactor `expander.ts` handler untuk menggunakan `getEditorContext()`
- Refactor `inline-search.tsx` handler untuk menggunakan `getEditorContext()`

### Fase 2: IME Composition Guard (RC #5)

**Tujuan:** Mencegah ekspansi selama IME composition.

**Pendekatan:** 
- State global `isComposing` yang di-toggle oleh `compositionstart` / `compositionend`
- Di `handleInput`: jika `isComposing === true`, skip
- Setelah `compositionend`: trigger ulang pengecekan dengan teks final

### Fase 3: Dynamic Editor Detection (RC #7)

**Tujuan:** Mendeteksi editor yang muncul setelah page load.

**Pendekatan:**
- `MutationObserver` memonitor seluruh document untuk node baru
- Filter: cari `[contenteditable="true"]`, `[role="textbox"]`, `input[type="text"]`, `textarea`
- Ketika editor baru ditemukan, tidak perlu menambah listener baru (listener sudah terpasang di `document`), tapi bisa attach shadow root listener jika diperlukan

### Fase 4: Shadow DOM Support (RC #6)

**Tujuan:** Menangkap event dari editor dalam shadow DOM.

**Pendekatan:**
- Tambah `window.addEventListener('input', handleInput, true)` sebagai fallback
- Ketika MutationObserver mendeteksi elemen dengan `.shadowRoot`, attach listener ke shadow root
- Exploit: event composition dari shadow DOM akan bubble ke shadow host, lalu ke document. Jika tidak, gunakan `window` listener.

### Fase 5: Fix inline-search all_frames (RC #2)

**Tujuan:** Inline search muncul di dalam iframe (Facebook chat).

**Pendekatan:**
- Set `all_frames: true` di `inline-search.tsx`
- Pastikan styling tidak rusak di dalam iframe (CSS injection)
- Tambah guard untuk tidak render duplicate search UI

### Fase 6: MutationObserver Fallback (RC #3)

**Tujuan:** Deteksi perubahan teks meskipun event `input` tidak ter-fire.

**Pendekatan:**
- `MutationObserver` pada seluruh contentEditable element yang diketahui
- Observe `characterData: true, childList: true, subtree: true`
- Debounce observer callback (200ms) untuk menghindari false trigger
- Hanya trigger jika teks berubah dan kursor berada di dalam editor tersebut

---

## 5. File Baru yang Dibutuhkan

| File | Purpose |
|------|---------|
| `app/src/contents/editor-utils.ts` | Shared utility: `getEditorContext()`, `findContentEditableAncestor()`, `getAbsoluteCursorPosition()` |
| `app/src/contents/editor-observer.ts` | MutationObserver manager untuk dynamic editor detection |

---

## 6. Estimasi Waktu

| Fase | Kompleksitas | Estimasi |
|------|-------------|----------|
| Fase 1: Fix ContentEditable Detection | Tinggi | 3-5 jam |
| Fase 2: IME Composition Guard | Rendah | 1 jam |
| Fase 3: Dynamic Editor Detection | Sedang | 2 jam |
| Fase 4: Shadow DOM Support | Sedang | 2-3 jam |
| Fase 5: Fix inline-search all_frames | Rendah | 30 menit |
| Fase 6: MutationObserver Fallback | Sedang | 2 jam |
| **Testing (Facebook, Messenger, Twitter, Notion, Slack)** | — | 3-5 jam |
| **Total** | | **14-19 jam** |

---

## 7. Testing Plan

### Situs yang Harus Di-test:

| Situs | Komponen | Fitur yang Di-test |
|-------|----------|-------------------|
| Facebook | Post/status composer | Ekspansi + inline search |
| Facebook | Comment box | Ekspansi + inline search |
| Facebook Messenger | Chat input | Ekspansi + inline search |
| Twitter/X | Tweet composer | Ekspansi + inline search |
| Notion | Page editor | Ekspansi + inline search |
| Slack | Message input | Ekspansi + inline search |
| Discord | Chat input | Ekspansi + inline search |
| Gmail | Compose email | Ekspansi + inline search |
| WhatsApp Web | Chat input | Ekspansi |
| Google Docs | Document editor | Ekspansi (bonus) |

### Skenario Test:

1. **Basic expansion:** Ketik `;;shortcut` + `<Space>` → teks mengembang
2. **Inline search:** Ketik `;;` → dropdown muncul, navigasi dengan arrow, Enter untuk pilih, Escape untuk close
3. **Undo:** Ekspansi → `Ctrl+Z` dalam 5 detik → teks kembali
4. **IME composition:** Ketik dengan IME → ekspansi tidak terpicu saat composing, terpicu setelah commit
5. **Dynamic editor:** Buka komentar baru tanpa reload → ekspansi tetap berfungsi
6. **Iframe editor:** Chat Messenger di iframe → inline search muncul
7. **No false positive:** Password field, login form → ekspansi TIDAK muncul
8. **Editor navigation:** Pindah antar editor → state bersih, tidak ada memory leak

---

## 8. Risiko & Mitigasi

| Risiko | Probability | Mitigasi |
|--------|------------|----------|
| Facebook mengubah struktur DOM (Draft.js → Lexical) | Medium | Desain utility general-purpose, tidak hardcode class Facebook |
| Performa: MutationObserver di banyak editor | Low | Debounce 200ms + throttle. Observe hanya contentEditable elements. |
| Shadow DOM listener tidak bisa attach (cross-origin iframe) | Low | Fallback ke `window.addEventListener` |
| False positive ekspansi di editor non-target | Low | `isSensitiveField()` guard tetap aktif. Tambah whitelist/blacklist editor type. |
| `all_frames: true` menyebabkan duplicate UI di page dengan banyak iframe | Medium | Guard dengan `window === window.top` untuk UI, hanya proses expansion di semua frame. |

---

## 9. Kode Pseudo: `getEditorContext()` (Core Fix)

```typescript
// app/src/contents/editor-utils.ts

type EditorContext = {
  element: HTMLElement
  textBeforeCursor: string
  mode: 'input' | 'textarea' | 'contentEditable'
} | null

export function getEditorContext(target: HTMLElement): EditorContext {
  // 1. Input / Textarea — path existing
  if (target instanceof HTMLInputElement || target instanceof HTMLTextAreaElement) {
    if (target instanceof HTMLInputElement && !/^(text|search|url|email)$/i.test(target.type)) return null
    const ss = target.selectionStart
    if (ss === null) return null
    return {
      element: target,
      textBeforeCursor: target.value.substring(0, ss),
      mode: 'input'
    }
  }
  
  // 2. ContentEditable — improved path
  // 2a. Find the contentEditable ancestor (walk up DOM)
  const editable = target.closest('[contenteditable="true"]') as HTMLElement | null
  
  // 2b. Also check if target itself is contentEditable
  const root = editable || ((target as HTMLElement).isContentEditable ? target : null)
  if (!root) return null
  
  // 3. Get selection
  const sel = window.getSelection()
  if (!sel || sel.rangeCount === 0) return null
  
  const range = sel.getRangeAt(0)
  const focusNode = range.startContainer
  const focusOffset = range.startOffset
  
  // 4. Walk ALL text nodes before cursor to get absolute text
  const text = getTextBeforeCursor(root, focusNode, focusOffset)
  
  return {
    element: root,
    textBeforeCursor: text,
    mode: 'contentEditable'
  }
}

function getTextBeforeCursor(
  root: Node,
  focusNode: Node,
  focusOffset: number
): string {
  const treeWalker = document.createTreeWalker(
    root,
    NodeFilter.SHOW_TEXT,
    null
  )
  
  let result = ''
  let found = false
  
  // Walk through all text nodes in order
  while (treeWalker.nextNode()) {
    const node = treeWalker.currentNode
    
    if (node === focusNode) {
      // We are at the cursor node; only take text before cursor
      result += (node.textContent || '').substring(0, focusOffset)
      found = true
      break
    }
    
    result += node.textContent || ''
  }
  
  // Fallback: if focusNode is an ELEMENT_NODE (e.g., <br>, <span>), 
  // we need to find the text node just before it
  if (!found) {
    // Find the text node to the left of the focusNode
    const preceding = findPrecedingTextNode(focusNode)
    if (preceding) {
      result += preceding.textContent || ''
    } else {
      // Re-walk up to focusNode's position
      return getTextUpToNode(root, focusNode, focusOffset)
    }
  }
  
  return result
}
```

---

## 10. Acceptance Criteria

- [ ] Ekspansi teks (`;;shortcut` + `<Space>`) berfungsi di Facebook post composer
- [ ] Ekspansi teks berfungsi di Facebook comment box
- [ ] Ekspansi teks berfungsi di Facebook Messenger chat
- [ ] Inline search (`;;`) muncul di ketiga lokasi Facebook di atas
- [ ] Undo (Ctrl+Z) berfungsi di contentEditable Facebook
- [ ] Tidak ada regresi: ekspansi tetap berfungsi di input/textarea standar
- [ ] Tidak ada false positive di password field / login form
- [ ] Pass TypeScript typecheck (`npm run typecheck`)
- [ ] Pass ESLint (`npm run lint`)
- [ ] Pass unit test yang sudah ada (31 tests)
- [ ] Tidak ada console error di production build

---

**Dokumen ini adalah panduan implementasi definitif.** Setiap developer yang mengerjakan fix ini harus membaca dan memahami semua root cause sebelum memulai coding.