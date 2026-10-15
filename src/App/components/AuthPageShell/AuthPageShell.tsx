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
        minHeight: '100dvh',
        width: '100%',
        display: 'flex',
        flexDirection: { xs: 'column', md: 'row' },
        backgroundColor: token.colorBgBase,
      }}
    >
      {!isTabletDown && (
        <Box
          sx={{
            flex: 1,
            position: 'relative',
            minHeight: '100dvh',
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
          minHeight: '100dvh',
          display: 'flex',
          flexDirection: 'column',
          px: { xs: 3, sm: 5, md: 6 },
          py: { xs: 6, sm: 8, md: 6 },
          backgroundColor: token.colorBgContainer,
        }}
      >
        <Box
          sx={{
            flex: 1,
            display: 'flex',
            flexDirection: 'column',
            justifyContent: align,
            pt: align === 'flex-start' ? { xs: '6vh', md: '14vh' } : 0,
            pb: { xs: 6, md: 10 },
            width: '100%',
          }}
        >
          <Stack spacing={5} sx={{ width: '100%', maxWidth, mx: 'auto' }}>
            <Stack spacing={2.5}>
              <Box
                component="img"
                src={mode === 'dark' ? logoWhite : logo}
                alt="Portal do Primeiro Imóvel"
                sx={{
                  width: logoSize,
                  height: logoSize,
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
        <Box sx={{ width: '100%', maxWidth, mx: 'auto', pt: 3 }}>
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
