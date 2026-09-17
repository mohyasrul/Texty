# Chrome Web Store Reviewer Notes

## Extension Overview

**Name**: Texty  
**Category**: Productivity  
**Purpose**: Text expansion tool for solo workers to save and expand frequently-used text snippets

## How It Works

1. **Save Snippets**: Users save text snippets with shortcuts (e.g., "harga" → "Berikut daftar harga paket kami...")
2. **Expand Text**: Type `;;harga` followed by space in any text field, and it expands to the full text
3. **Inline Search**: Type `;;` to see a dropdown list of all saved snippets (type `;;t` to filter)
4. **Context Menu**: Highlight text on any page → Right click → "Save to Texty"

## Permissions Justification

### `storage`
**Why needed**: Store user's text snippets locally in the browser. All snippet data is stored client-side for privacy and speed.

### `contextMenus`
**Why needed**: Provide "Save to Texty" option in right-click context menu when text is selected, allowing quick snippet creation.

### `alarms`
**Why needed**: Schedule periodic license revalidation (every 7 days) for Pro users to ensure license validity without requiring constant network calls.

### `host_permissions: ["https://textysnippets.vercel.app/*"]`
**Why needed**: Communicate with our license validation API for Pro users. Only used for:
- License activation
- License validation (every 7 days)
- No user data or snippets are sent to server

## Data Collection & Privacy

### What We Collect
- **Email address**: Only when user purchases Pro license (via LemonSqueezy payment processor)
- **License key & activation status**: Stored on our server for validation

### What We DON'T Collect
- ❌ Snippet content (stored locally only)
- ❌ Typing data or keystrokes
- ❌ Browsing history
- ❌ Personal information beyond email for license

### Privacy Policy
Available at: https://textysnippets.vercel.app/privacy-policy

## Testing Instructions

### Test Account
Not required - extension works fully in Free tier without account.

### Test Flow

1. **Install Extension**
   - Complete onboarding (or skip)
   - Default prefix is `;;`

2. **Create a Snippet**
   - Click extension icon
   - Enter shortcut: `test`
   - Enter content: `This is a test snippet for Chrome Web Store review`
   - Click "Add Snippet"

3. **Test Expansion**
   - Go to any website with a text field (e.g., gmail.com, docs.google.com)
   - Type `;;test ` (with space at the end)
   - Text should expand to: "This is a test snippet for Chrome Web Store review"

4. **Test Inline Search**
   - In any text field, type `;;t` or just `;;`
   - A dropdown should appear showing matching snippets
   - Use arrow keys to navigate, Enter to select

5. **Test Context Menu**
   - Highlight any text on a webpage
   - Right click → "Save to Texty"
   - Modal appears with the selected text
   - Enter a shortcut name and save

6. **Test Undo**
   - After an expansion, immediately press Ctrl+Z (or Cmd+Z on Mac)
   - The expanded text should revert to the original shortcut

7. **Test Options Page**
   - Right-click extension icon → "Options"
   - View all saved snippets
   - Delete snippets
   - Change prefix (e.g., from `;;` to `..`)
   - Import/Export backup JSON

### Expected Behavior
- ✅ Works on all websites (Gmail, Zendesk, WhatsApp Web, etc.)
- ✅ No page reload required
- ✅ Instant expansion (local-first, no network delay)
- ✅ Free tier limited to 10 snippets
- ✅ Pro tier requires license activation

## Content Scripts

### Files Injected
1. `expander.ts` - Handles text expansion logic
2. `inline-search.tsx` - Shows snippet dropdown when typing `;;`
3. `save-modal.tsx` - Modal for saving highlighted text

### Why `<all_urls>`
Content scripts need to work on all websites where users type (Gmail, Zendesk, Slack, etc.). The extension is a productivity tool that must function universally. Sensitive fields (passwords, payment forms, login pages) are excluded at runtime.

### Security Measures
- No `eval()` or inline scripts
- Content Security Policy enforced
- No remote code execution
- All code bundled in extension package
- Sensitive field detection guards all text processing

## Remote Code

**Does this extension use remote code?** NO

All code is bundled in the extension package. The only network requests are:
- License validation API calls (to https://textysnippets.vercel.app)
- No external scripts loaded
- No CDN dependencies

## Monetization

### Free Tier
- 10 snippets limit
- All core features included
- No ads, no tracking

### Pro Tier
- **Pro Lifetime**: $24.99 one-time payment for unlimited snippets
- Payment processed via LemonSqueezy (third-party)
- License activation required

### No In-Extension Payments
All purchases happen on our website (textysnippets.vercel.app), not within the extension.

## Support & Contact

- **Website**: https://textysnippets.vercel.app
- **Privacy Policy**: https://textysnippets.vercel.app/privacy-policy
- **Terms**: https://textysnippets.vercel.app/terms
- **Support Email**: support@algorhytme.site

## Additional Notes

- Extension is Manifest V3 compliant
- No background page (uses service worker)
- Minimal permissions requested
- Local-first architecture for privacy and speed
- Open source dependencies audited for security

---

**Thank you for reviewing Texty!** If you have any questions or need clarification, please don't hesitate to reach out at support@algorhytme.site.