const memoryStorage = new Map<string, string>()

const getStorage = (): Storage | null => {
  try {
    return window.localStorage
  } catch {
    // Safari private browsing and restricted contexts can deny localStorage.
    return null
  }
}

export const readStorage = (key: string): string | null => {
  const storage = getStorage()
  if (storage) {
    try {
      return storage.getItem(key)
    } catch {
      // Fall back to the in-memory store for the current page session.
    }
  }

  return memoryStorage.get(key) ?? null
}

export const writeStorage = (key: string, value: string): void => {
  const storage = getStorage()
  if (storage) {
    try {
      storage.setItem(key, value)
      return
    } catch {
      // Fall back to the in-memory store for the current page session.
    }
  }

  memoryStorage.set(key, value)
}

export const removeStorage = (key: string): void => {
  const storage = getStorage()
  if (storage) {
    try {
      storage.removeItem(key)
    } catch {
      // Continue by clearing the in-memory fallback as well.
    }
  }

  memoryStorage.delete(key)
}
