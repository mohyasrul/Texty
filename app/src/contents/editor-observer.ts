/**
 * MutationObserver-based dynamic editor detection.
 *
 * Monitors the DOM for newly inserted contentEditable / [role="textbox"]
 * elements and element shadow roots. Used by expander.ts to detect editors
 * that appear after page load (SPA navigation, dynamically loaded comments,
 * chat windows opened on demand).
 *
 * This observer does NOT re-attach event listeners — the expander already
 * uses document-level capture. It exists to:
 *   1. Attach listeners inside newly created Shadow DOM roots
 *   2. Signal when a new editor appears so the expander can refresh state
 */
import type { PlasmoCSConfig } from "plasmo"
import { findAllEditors } from "./editor-utils"

export const config: any = {
  matches: ["<all_urls>"],
  all_frames: true,
  match_about_blank: true,
  exclude_matches: [
    "https://accounts.google.com/*",
    "https://login.microsoftonline.com/*",
    "https://login.live.com/*",
    "https://*.stripe.com/*",
    "https://chrome.google.com/webstore/*",
    "https://chromewebstore.google.com/*",
    "https://addons.mozilla.org/*",
    "https://microsoftedge.microsoft.com/addons/*"
  ]
}

export type EditorObserverCallback = (editor: HTMLElement) => void

/**
 * Start observing DOM mutations for new editors and shadow roots.
 *
 * @param onNewEditor — callback invoked whenever a NEW editor appears (debounced per editor)
 * @returns cleanup function to disconnect the observer
 */
export function observeEditors(onNewEditor: EditorObserverCallback): () => void {
  // Track known editors to avoid duplicate callbacks
  const knownEditors = new WeakSet<HTMLElement>()

  // Register all currently existing editors
  const seed = findAllEditors()
  for (const el of seed) {
    knownEditors.add(el)
  }

  const observer = new MutationObserver((mutations) => {
    for (const mutation of mutations) {
      // Scan added nodes only
      for (const node of mutation.addedNodes) {
        if (!(node instanceof HTMLElement)) continue

        // Check if the added element itself is an editor
        if (isEditorElement(node) && !knownEditors.has(node)) {
          knownEditors.add(node)
          onNewEditor(node)
          attachToShadow(node, onNewEditor, knownEditors)
        }

        // Also scan descendants of the added subtree
        const descendants = findAllEditors(node)
        for (const editor of descendants) {
          if (!knownEditors.has(editor)) {
            knownEditors.add(editor)
            onNewEditor(editor)
            attachToShadow(editor, onNewEditor, knownEditors)
          }
        }
      }
    }
  })

  // Observe characterData changes (text mutations) on editors to
  // provide fallback when 'input' event is not fired (Draft.js, Quill, etc.)
  observer.observe(document.body || document.documentElement, {
    childList: true,
    subtree: true,
    characterData: true
  })

  return () => observer.disconnect()
}

/**
 * Check if an element is an editable text field.
 */
function isEditorElement(el: HTMLElement): boolean {
  if (el.isContentEditable) return true
  if (el.matches ? el.matches('[role="textbox"]') : el.getAttribute("role") === "textbox") return true
  if (el instanceof HTMLInputElement && /^(text|search|url|email)$/i.test(el.type)) return true
  if (el instanceof HTMLTextAreaElement) return true
  return false
}

/**
 * Recursively traverse and attach listeners to shadow roots.
 */
function attachToShadow(
  el: HTMLElement,
  onNewEditor: EditorObserverCallback,
  knownEditors: WeakSet<HTMLElement>
): void {
  try {
    const shadow = el.shadowRoot
    if (shadow) {
      // Find editors inside this shadow root
      const shadowEditors = findAllEditors(shadow)
      for (const editor of shadowEditors) {
        if (!knownEditors.has(editor)) {
          knownEditors.add(editor)
          onNewEditor(editor)
        }
      }

      // Also observe mutations inside the shadow root
      new MutationObserver((mutations) => {
        for (const mutation of mutations) {
          for (const node of mutation.addedNodes) {
            if (!(node instanceof HTMLElement)) continue
            const descendants = findAllEditors(node)
            for (const editor of descendants) {
              if (!knownEditors.has(editor)) {
                knownEditors.add(editor)
                onNewEditor(editor)
              }
            }
          }
        }
      }).observe(shadow, { childList: true, subtree: true })
    }
  } catch {
    // Cross-origin or restricted shadow root — silently ignore
  }
}