/**
 * Shared URL configuration.
 * All domain references should use these values.
 * Set WEB_BASE_URL env var for the canonical domain.
 */
export const WEB_BASE_URL = process.env.WEB_BASE_URL || 'https://textysnippets.vercel.app'

export const getApiUrl = (path: string) => `${WEB_BASE_URL}${path}`
export const getPageUrl = (path: string) => `${WEB_BASE_URL}${path}`