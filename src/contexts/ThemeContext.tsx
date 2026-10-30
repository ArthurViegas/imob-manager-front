import { createContext, useContext, useState, useMemo, useEffect, type ReactNode } from 'react'
import { createTheme, ThemeProvider, CssBaseline } from '@mui/material'
import { readStorage, writeStorage } from '../utils/storage'

type ThemeMode = 'dark' | 'light'

interface ThemeModeContextProps {
  mode: ThemeMode
  toggleTheme: () => void
}

const STORAGE_KEY = 'themeMode'

export const ThemeModeContext = createContext<ThemeModeContextProps>({
  mode: 'dark',
  toggleTheme: () => {},
})

export const useThemeMode = () => useContext(ThemeModeContext)

const ORANGE = '#FF7A18'
const DARK_BG = '#080C1A'
const DARK_PAPER = '#0D1126'
const DARK_TEXT = '#E6ECFF'
const LIGHT_BG = '#F7F7F7'
const LIGHT_PAPER = '#FFFFFF'
const LIGHT_TEXT = '#1A1A2E'

function buildTheme(mode: ThemeMode) {
  const isDark = mode === 'dark'
  return createTheme({
    breakpoints: {
      values: { xs: 0, sm: 768, md: 1024, lg: 1280, xl: 1536 },
    },
    palette: {
      mode,
      primary: { main: ORANGE },
      background: {
        default: isDark ? DARK_BG : LIGHT_BG,
        paper: isDark ? DARK_PAPER : LIGHT_PAPER,
      },
      text: {
        primary: isDark ? DARK_TEXT : LIGHT_TEXT,
        secondary: isDark ? '#6B7599' : '#9AA5C0',
      },
    },
    typography: {
      fontFamily: '"Inter", "Roboto", "Helvetica", "Arial", sans-serif',
    },
    components: {
      MuiCssBaseline: {
        styleOverrides: {
          body: {
            backgroundColor: isDark ? DARK_BG : LIGHT_BG,
          },
        },
      },
    },
  })
}

export const ThemeModeProvider = ({ children }: { children: ReactNode }) => {
  const stored = (readStorage(STORAGE_KEY) as ThemeMode) || 'dark'
  const [mode, setMode] = useState<ThemeMode>(stored)

  const toggleTheme = () => {
    setMode(prev => {
      const next: ThemeMode = prev === 'dark' ? 'light' : 'dark'
      writeStorage(STORAGE_KEY, next)
      return next
    })
  }

  const theme = useMemo(() => buildTheme(mode), [mode])

  useEffect(() => {
    const root = document.documentElement
    root.dataset.themeMode = mode
    root.style.setProperty('--app-base-bg', mode === 'dark' ? DARK_BG : LIGHT_BG)
    root.style.setProperty('--app-base-text', mode === 'dark' ? DARK_TEXT : LIGHT_TEXT)
    root.style.setProperty('--app-surface', mode === 'dark' ? DARK_PAPER : LIGHT_PAPER)
  }, [mode])

  return (
    <ThemeModeContext.Provider value={{ mode, toggleTheme }}>
      <ThemeProvider theme={theme}>
        <CssBaseline />
        {children}
      </ThemeProvider>
    </ThemeModeContext.Provider>
  )
}
