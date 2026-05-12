const LOOPBACK_HOSTS = ['localhost', '127.0.0.1']

export const getTenantSlugFromHostname = (hostname?: string): string | null => {
  if (!hostname) return null
  const normalized = hostname.toLowerCase().trim()
  if (!normalized) return null

  const segments = normalized.split('.').filter(Boolean)
  if (segments.length < 2) {
    return null
  }

  let slugCandidate = segments[0]

  if (slugCandidate === 'www' && segments.length > 2) {
    slugCandidate = segments[1]
  }

  if (!slugCandidate || LOOPBACK_HOSTS.includes(slugCandidate)) {
    return null
  }

  return slugCandidate
}
