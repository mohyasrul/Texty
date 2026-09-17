I have the following comments after thorough review of file. Implement the comments by following the instructions verbatim.

---
## Comment 1: Klaim cloud sync/Pro Sync belum diimplementasikan dan dapat dianggap menyesatkan saat review.

In `app/README.md`, `app/STORE_LISTING.md`, `REVIEWER_NOTES.md`, and `DEPLOYMENT.md`, remove every public-facing claim about cloud sync and Pro Sync unless snippet synchronization is actually implemented. If sync is planned for later, mark it as roadmap outside the Web Store listing, not as a current feature. In `app/src/services/license.ts` and `app/src/options.tsx`, hide or remove `sync` tier UI/copy until a real sync flow exists, or implement a complete sync service with backend endpoints, user consent, conflict handling, privacy disclosure, and tests before submission.

### Relevant Files
- f:\Projek\Texty\app\README.md
- f:\Projek\Texty\app\STORE_LISTING.md
- f:\Projek\Texty\REVIEWER_NOTES.md
- f:\Projek\Texty\DEPLOYMENT.md
- f:\Projek\Texty\app\src\services\license.ts
- f:\Projek\Texty\app\src\options.tsx
---

## Comment 2: Inline search listing says typing only the prefix opens search, but code requires extra query characters.

In `app/src/contents/inline-search.tsx`, change the trigger condition in `handleInput` so typing exactly the configured prefix opens the dropdown with the first snippets. Keep the query empty when the last word equals `prefix`, and filter all snippets for the empty query. Update the keyboard behavior so Enter is safe only when at least one result exists. Add a unit or manual test case for typing `;;` with saved snippets. If you prefer the current `;;query` behavior, update `app/STORE_LISTING.md` and `REVIEWER_NOTES.md` to say reviewers must type `;;t` or another query.

### Relevant Files
- f:\Projek\Texty\app\src\contents\inline-search.tsx
- f:\Projek\Texty\app\STORE_LISTING.md
- f:\Projek\Texty\REVIEWER_NOTES.md
---

## Comment 3: Import and settings flows accept unchecked shortcut/prefix values that can break expansion or crash UI.

Move shortcut and prefix validation into shared service functions in `app/src/services/storage.ts`. Validate every save and import path, not only UI `onChange` handlers. Require shortcut to be a non-empty string with the same allowed pattern used by the popup. Require prefix to be 1–5 characters, contain at least one symbol, and contain no whitespace. In `app/src/options.tsx`, call the same validator before saving prefix or importing snippets, reject invalid rows with a clear count, and add tests in `app/src/services/__tests__/storage.test.ts`.

### Relevant Files
- f:\Projek\Texty\app\src\services\storage.ts
- f:\Projek\Texty\app\src\options.tsx
- f:\Projek\Texty\app\src\popup.tsx
- f:\Projek\Texty\app\src\tabs\onboarding.tsx
- f:\Projek\Texty\app\src\contents\save-modal.tsx
- f:\Projek\Texty\app\src\services\__tests__\storage.test.ts
---

## Comment 4: Snippet delete path bypasses service integrity update and leaves integrity metadata stale.

In `app/src/options.tsx`, replace direct `setSnippets(snippets.filter(...))` deletion with the exported `deleteSnippet()` service from `app/src/services/storage.ts`. After deletion, rely on the storage hook to refresh UI or explicitly refresh snippets from `getSnippets()`. Add a regression test or manual verification that deleting a snippet updates `texty_meta` consistently. Avoid direct writes to `texty_snippets` outside `storage.ts` for create, delete, and import paths.

### Relevant Files
- f:\Projek\Texty\app\src\options.tsx
- f:\Projek\Texty\app\src\services\storage.ts
---

## Comment 5: Web Locks usage has no fallback and can fail in unsupported or insecure content contexts.

In `app/src/services/storage.ts`, wrap lock acquisition in a helper that uses `navigator.locks.request()` when available and falls back to directly executing the critical section when it is not. Apply the helper to `saveSnippet()`, `deleteSnippet()`, and `importSnippets()`. Surface a user-friendly error in `app/src/contents/save-modal.tsx` if saving still fails. Add a test that stubs `navigator.locks` as unavailable and confirms saving still works.

### Relevant Files
- f:\Projek\Texty\app\src\services\storage.ts
- f:\Projek\Texty\app\src\contents\save-modal.tsx
- f:\Projek\Texty\app\src\services\__tests__\storage.test.ts
---

## Comment 6: Committed `.env` is UTF-16-like and can prevent production API overrides from being parsed reliably.

Rewrite `app/.env` as plain UTF-8 without NUL characters. If the value is not secret, keep only the canonical public API URL. If environment differs per deployment, commit `app/.env.example` and ignore real `.env` files by adding `.env` and `.env.*` patterns to `app/.gitignore`, except `.env.example`. During CI, set `PLASMO_PUBLIC_API_BASE` explicitly from workflow environment or secrets, then verify the built bundle and manifest use the intended domain.

### Relevant Files
- f:\Projek\Texty\app\.env
- f:\Projek\Texty\app\.gitignore
- f:\Projek\Texty\app\src\services\license.ts
- f:\Projek\Texty\app\.github\workflows\submit.yml
---