import type { ReactNode } from 'react'
import { theme } from 'antd'
import { Box, Stack, Typography } from '@mui/material'
import logo from '../../../assets/logo.png'
import logoWhite from '../../../assets/logo-white.png'
import loginCover from '../../../assets/login-cover.png'
import { useBreakpoint } from '../../../hooks/useBreakpoint'
import { useThemeMode } from '../../../contexts/ThemeContext'

interface AuthPageShellProps {
  children: ReactNode
  heading: string
  description: string
  maxWidth?: number
  footer?: ReactNode
  align?: 'center' | 'flex-start'
}

const AuthPageShell = ({
  children,
  heading,
  description,
  maxWidth = 480,
  footer,
  align = 'center',
}: AuthPageShellProps) => {
  const { token } = theme.useToken()
  const { mode } = useThemeMode()
  const { isMobile, isTablet } = useBreakpoint()
  const isTabletDown = isMobile || isTablet
  const logoSize = 108

  return (
    <Box
      sx={{
        // Keep a fallback for Safari versions that do not support dynamic viewport units.
        minHeight: '100vh',
        height: '100vh',
        '@supports (height: 100dvh)': {
          height: '100dvh',
          minHeight: '100dvh',
        },
        width: '100%',
        display: 'flex',
        flexDirection: { xs: 'column', md: 'row' },
        backgroundColor: token.colorBgBase,
        overflow: 'hidden',
      }}
    >
      {!isTabletDown && (
        <Box
          sx={{
            flex: 1,
            position: 'relative',
            minHeight: 0,
            height: '100vh',
            backgroundImage: `url(${loginCover})`,
            backgroundSize: 'contain',
            backgroundPosition: 'center',
            backgroundRepeat: 'no-repeat',
            backgroundColor: '#ffffff',
          }}
        />
      )}
      <Box
        sx={{
          flex: { xs: 1, md: '0 0 33.3333%' },
          minHeight: 0,
          height: { xs: '100vh', md: '100%' },
          overflowY: 'auto',
          overflowX: 'hidden',
          display: 'flex',
          flexDirection: 'column',
          px: { xs: 2.5, sm: 5, md: 5 },
          py: { xs: 3, sm: 5, md: 3 },
          backgroundColor: token.colorBgContainer,
        }}
      >
        <Box
          sx={{
            flex: 1,
            minHeight: 0,
            display: 'flex',
            flexDirection: 'column',
            justifyContent: { xs: align === 'flex-start' ? 'center' : align, md: align },
            pt: align === 'flex-start' ? { xs: 0, md: 'clamp(24px, 8vh, 72px)' } : 0,
            pb: { xs: 3, md: 3 },
            width: '100%',
          }}
        >
          <Stack spacing={{ xs: 3, md: 4 }} sx={{ width: '100%', maxWidth, mx: 'auto' }}>
            <Stack spacing={{ xs: 1.5, md: 2 }}>
              <Box
                component="img"
                src={mode === 'dark' ? logoWhite : logo}
                alt="Portal do Primeiro Imóvel"
                sx={{
                  width: { xs: 88, md: logoSize },
                  height: { xs: 88, md: logoSize },
                  objectFit: 'contain',
                  alignSelf: 'center',
                }}
              />
              <Stack spacing={0.75}>
                <Typography variant="h5" fontWeight={600} sx={{ color: token.colorText }}>
                  {heading}
                </Typography>
                <Typography variant="body2" sx={{ color: token.colorTextSecondary }}>
                  {description}
                </Typography>
              </Stack>
            </Stack>
            {children}
          </Stack>
        </Box>
        <Box sx={{ width: '100%', maxWidth, mx: 'auto', pt: 1 }}>
          {footer ?? (
            <Typography variant="caption" align="center" display="block" sx={{ color: token.colorTextTertiary }}>
              © {new Date().getFullYear()} Portal do Primeiro Imóvel. Todos os direitos reservados.
            </Typography>
          )}
        </Box>
      </Box>
    </Box>
  )
}

export default AuthPageShell
