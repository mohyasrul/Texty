/**
 * Shared sensitive field detection for content scripts.
 * Used by expander.ts and inline-search.tsx to skip
 * password fields, one-time-code fields, credit-card/payment/autocomplete hints,
 * login/sign-in/checkout/payment forms, and login-only paths on sensitive domains.
 */

import type { PlasmoCSConfig } from "plasmo"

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

export function isSensitiveField(target: HTMLElement): boolean {
  // 1. Password and one-time-code fields
  if (target instanceof HTMLInputElement) {
    const type = (target.type || "").toLowerCase()
    if (type === "password") return true

    // One-time code fields
    const autocomplete = (target.autocomplete || "").toLowerCase()
    if (autocomplete === "one-time-code") return true

    // Credit card, payment, and sensitive autocomplete hints
    const sensitiveHints = [
      "cc-number", "cc-csc", "cc-exp", "cc-exp-month", "cc-exp-year",
      "cc-name", "cc-given-name", "cc-family-name", "cc-type",
      "current-password", "new-password",
      "transaction-currency", "transaction-amount",
    ]
    if (sensitiveHints.includes(autocomplete)) return true

    // Check for sensitive name/id/aria attributes
    const name = (target.name || "").toLowerCase()
    const id = (target.id || "").toLowerCase()
    const ariaLabel = (target.getAttribute("aria-label") || "").toLowerCase()
    const placeholder = (target.placeholder || "").toLowerCase()

    const sensitivePatterns = [
      /passw(or)?d/i, /credit.?card/i, /card.?number/i, /cvc/i, /cvv/i,
      /ssn/i, /social.?security/i, /tax.?id/i, /pin/i, /account.?number/i,
      /routing.?number/i, /bank.?account/i, /swift/i, /iban/i,
      /expir(y|ation)/i, /security.?code/i,
    ]

    const combined = `${name} ${id} ${ariaLabel} ${placeholder}`
    if (sensitivePatterns.some(p => p.test(combined))) return true
  }

  // 2. Check parent form context
  const form = target.closest("form")
  if (form) {
    const action = (form.getAttribute("action") || "").toLowerCase()
    const formId = (form.id || "").toLowerCase()
    const formClass = (form.className || "").toLowerCase()
    const formName = (form.getAttribute("name") || "").toLowerCase()
    const combinedForm = `${action} ${formId} ${formClass} ${formName}`

    const formPatterns = [
      /login/i, /signin/i, /sign.?in/i, /sign.?up/i, /register/i,
      /payment/i, /checkout/i, /billing/i, /subscribe/i,
      /verify/i, /authenticate/i, /2fa/i, /two.?factor/i, /mfa/i,
    ]

    if (formPatterns.some(p => p.test(combinedForm))) return true

    // Check for hidden password fields in the form
    const passwordInputs = form.querySelectorAll('input[type="password"]')
    if (passwordInputs.length > 0) return true
  }

  // 3. Check sensitive URL paths (login/auth pages only — NOT entire domains)
  try {
    const url = window.location.href.toLowerCase()
    const pathname = window.location.pathname.toLowerCase()

    // Block specific login/auth paths on major platforms
    // Uses full URL matching to avoid blocking the entire domain
    const sensitivePaths = [
      "/login",
      "/signin",
      "/signup",
      "/register",
      "/auth",
      "/authenticate",
      "/verify",
      "/2fa",
      "/mfa",
      "/recover",
      "/reset-password",
      "/forgot-password",
      "/sessions",
      "/oauth",
      "/checkout",
      "/payment",
      "/billing",
    ]

    // Check pathname against sensitive paths
    for (const sp of sensitivePaths) {
      if (pathname === sp || pathname.startsWith(sp + "/") || pathname.startsWith(sp + "?")) {
        return true
      }
    }

    // Block specific known login URLs (full URL matching)
    const sensitiveUrls = [
      "accounts.google.com/signin",
      "login.microsoftonline.com",
      "login.live.com",
      "appleid.apple.com",
      "idmsa.apple.com",
      "secure.login.gov",
      "signin.ebay.com",
      "signin.aws.amazon.com",
      "github.com/login",
      "github.com/session",
      "facebook.com/login",
      "facebook.com/recover",
      "twitter.com/i/flow/login",
      "x.com/i/flow/login",
    ]

    for (const su of sensitiveUrls) {
      if (url.includes(su)) return true
    }
  } catch {
    // Cross-origin iframes may not have access to hostname
  }

  return false
}