/**
 * Returns a safe internal path for post-login redirects.
 * Rejects empty values, absolute URLs, protocol-relative URLs ("//host"),
 * backslash tricks and embedded schemes, falling back to '/'.
 */
export function getSafeRedirect(raw: string | null | undefined): string {
  if (!raw) return '/'
  const value = raw.trim()
  if (!value.startsWith('/')) return '/'
  if (value.startsWith('//') || value.startsWith('/\\')) return '/'
  if (value.includes('://') || value.includes('\\')) return '/'
  return value
}
