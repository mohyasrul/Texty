I have the following comments after thorough review of file. Implement the comments by following the instructions verbatim.

---
## Comment 1: Store listing assets referenced in documentation are missing, blocking Web Store submission.

Create `app/store-assets/` and add the referenced listing images: `screenshot-1-popup.png`, `screenshot-2-dashboard.png`, `screenshot-3-save-modal.png`, `screenshot-4-onboarding.png`, and `promo-tile-small.png`. Use 1280×800 PNG/JPEG for screenshots and 440×280 for the small promo tile. Add a CI check in `app/.github/workflows/submit.yml` that verifies these files exist before packaging. Keep `assets/icon128.png` for the extension icon and upload the store assets separately in the Developer Dashboard.

### Relevant Files
- f:\Projek\Texty\app\STORE_LISTING.md
- f:\Projek\Texty\app\.github\workflows\submit.yml
- f:\Projek\Texty\app\assets\icon128.png
---

## Comment 2: Documentation and reviewer instructions contain several behavior mismatches that can fail manual review.

Update `app/STORE_LISTING.md` and `REVIEWER_NOTES.md` after the code changes are finalized. Keep only behaviors that are implemented and tested: add snippet via popup/context menu, expand with prefix plus shortcut plus whitespace, undo within five seconds, import/export JSON, delete snippets, activate/deactivate license, and open dashboard. If edit support is desired, implement editing in `app/src/options.tsx` first; otherwise remove edit references. Add a concise testing account/license note that uses a production-valid reviewer key, not a staging-only key.

### Relevant Files
- f:\Projek\Texty\app\STORE_LISTING.md
- f:\Projek\Texty\REVIEWER_NOTES.md
- f:\Projek\Texty\app\src\options.tsx
- f:\Projek\Texty\app\src\contents\inline-search.tsx
---