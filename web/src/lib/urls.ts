/**
 * Shared URL configuration.
 * All domain references should use these values.
 * Set WEB_BASE_URL env var for the canonical domain.
 */
export const WEB_BASE_URL = process.env.WEB_BASE_URL || 'https://texty.algorhytme.site'

export const CHROME_STORE_URL =
  process.env.NEXT_PUBLIC_CWS_URL ||
  'https://chromewebstore.google.com/detail/texty/linmccoaknalimjbkabijlnhiahhgejp?utm_source=item-share-cb'

export const getApiUrl = (path: string) => `${WEB_BASE_URL}${path}`
export const getPageUrl = (path: string) => `${WEB_BASE_URL}${path}`