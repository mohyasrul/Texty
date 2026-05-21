# Texty — The Pragmatic Text Expander

Lightweight Chrome extension that expands short text triggers into full snippets on any website.

## Features

- **Text Expansion** — Type `;;shortcut` followed by space to expand into your saved content
- **Inline Search** — Type `;;` to search and select from your snippets
- **Undo** — Press `Ctrl+Z` / `Cmd+Z` within 5 seconds to undo an expansion
- **Onboarding** — Guided first-run tutorial
- **Free Tier** — Up to 10 snippets free forever
- **Pro Tier** — Lifetime for unlimited snippets

## Tech Stack

- [Plasmo](https://docs.plasmo.com/) — Browser extension framework
- React 18 + TypeScript
- Tailwind CSS
- Supabase (backend, Pro tier)

## Getting Started

### Prerequisites

- Node.js 20.x (LTS)
- npm 10+

### Development

```bash
cd app
npm install
npm run dev
```

Load the `build/chrome-mv3-dev` directory as an unpacked extension in Chrome:
1. Open `chrome://extensions`
2. Enable "Developer mode"
3. Click "Load unpacked" and select the `build/chrome-mv3-dev` folder

### Building for Production

```bash
npm run build
npm run package
```

This produces `build/chrome-mv3-prod.zip` ready for Chrome Web Store submission.

### Scripts

| Script | Description |
|--------|-------------|
| `npm run dev` | Start Plasmo dev server |
| `npm run build` | Production build |
| `npm run package` | Package as .zip |
| `npm run typecheck` | TypeScript type checking |
| `npm run lint` | Run ESLint |
| `npm test` | Run Vitest unit tests |
| `npm run test:watch` | Watch mode tests |

## Project Structure

```
app/
├── src/
│   ├── background/        # Service worker (context menu, license revalidation)
│   ├── contents/          # Content scripts (expander, inline search, save modal)
│   ├── services/          # Business logic (storage, license)
│   ├── tabs/              # Onboarding page
│   ├── popup.tsx          # Extension popup
│   ├── options.tsx        # Dashboard page
│   └── style.css          # Tailwind + font declarations
├── assets/                # Icons and fonts
├── _locales/              # i18n (en, id)
└── store-assets/          # Chrome Web Store listing assets
```

## Chrome Web Store Submission

See `STORE_LISTING.md` for submission checklist and testing instructions.

## License

Proprietary. All rights reserved. See license terms at [textysnippets.vercel.app](https://textysnippets.vercel.app).