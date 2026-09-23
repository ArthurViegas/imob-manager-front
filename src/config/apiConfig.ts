/**
 * API Configuration
 * Centralized configuration for API base URL and related settings.
 */

export const API_BASE_URL = import.meta.env.VITE_API_URL || 'https://localhost:7121/api'

/**
 * Derives the webhook base URL from the API configuration.
 * Removes the '/api' suffix and appends '/api/integrations/leads'.
 */
export const getWebhookUrl = (): string => {
  // Production environment values may contain surrounding whitespace or a
  // trailing slash. Normalize them before removing the API path segment.
  const normalizedBaseUrl = API_BASE_URL.trim().replace(/\/+$/, '')
  const cleanBase = normalizedBaseUrl.replace(/\/api$/i, '')
  return `${cleanBase}/api/integrations/leads`
}
