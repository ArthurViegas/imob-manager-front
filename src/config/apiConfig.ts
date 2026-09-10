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
  const baseUrl = API_BASE_URL
  // Remove trailing '/api' if present
  const cleanBase = baseUrl.endsWith('/api') ? baseUrl.slice(0, -4) : baseUrl
  return `${cleanBase}/api/integrations/leads`
}
