## Comment 1: Handler `input` capture di `expander.ts` dan `inline-search.tsx` mem-parse string penuh setiap keystroke tanpa throttle.

1) Ubah snippet store dari `Snippet[]` menjadi `Map<string, Snippet>` (key = shortcut) untuk lookup O(1); buat di-memory cache di top-level content script. 2) Early-exit di `expander.ts`: cek `value.charCodeAt(selectionStart - 1) === 32` (space) sebelum substring; bila bukan space, return. 3) Throttle `inline-search` rendering dengan `requestAnimationFrame` atau debounce 30ms via `setTimeout`. 4) Cache hasil `getBoundingClientRect` dan invalidasi hanya saat resize/scroll. 5) Tambahkan benchmark sederhana (mis. `console.time('texty:expand')` di dev mode) dan target <2ms per keystroke.

### Relevant Files
- f:\Projek\Texty\app\src\contents\expander.ts
- f:\Projek\Texty\app\src\contents\inline-search.tsx
---