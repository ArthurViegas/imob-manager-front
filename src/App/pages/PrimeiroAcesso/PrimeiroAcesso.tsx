import React, { useState, useEffect } from 'react'
import { Form, Input, Button as AntButton, theme, Spin } from 'antd'
import { Box, Paper, Typography, Stack, useTheme } from '@mui/material'
import { EnvelopeSimple, Lock } from '@phosphor-icons/react'
import logo from '../../../assets/logo.jpg'
import { useNavigate, useSearchParams } from 'react-router-dom'
import { Toaster, toast } from 'react-hot-toast'
import { useThemeMode } from '../../../contexts/ThemeContext'
import { useBreakpoint } from '../../../hooks/useBreakpoint'
import * as authService from '../../../services/authService'

const backgroundImage = 'https://images.unsplash.com/photo-1506744038136-46273834b3fb?auto=format&fit=crop&w=1600&q=80'

const PrimeiroAcesso: React.FC = () => {
  const { token } = theme.useToken()
  const muiTheme = useTheme()
  const { isMobile, isTablet } = useBreakpoint()
  const isTabletDown = isMobile || isTablet
  const [searchParams] = useSearchParams()
  const [loading, setLoading] = useState(false)
  const [inviteToken, setInviteToken] = useState('')
  const { mode } = useThemeMode()
  const navigate = useNavigate()
  const cardRadius = muiTheme.spacing(muiTheme.shape.borderRadius as number * 3)
  const logoSize = muiTheme.spacing(9)
  const panelPadding = { xs: muiTheme.spacing(4), sm: muiTheme.spacing(5) }
  const overlayGradient = mode === 'dark'
    ? 'linear-gradient(135deg, rgba(8,12,26,0.82) 0%, rgba(8,12,26,0.6) 65%)'
    : 'linear-gradient(135deg, rgba(12,18,38,0.55) 0%, rgba(12,18,38,0.38) 65%)'

  useEffect(() => {
    const token = searchParams.get('token')
    if (!token) {
      toast.error('Link de convite inválido ou expirado.')
      setTimeout(() => navigate('/login'), 2000)
    } else {
      setInviteToken(token)
    }
  }, [searchParams, navigate])

  const handleFinish = async (values: { email: string; password: string; confirmPassword: string }) => {
    setLoading(true)
    try {
      const response = await authService.acceptInvite({
        token: inviteToken,
        email: values.email,
        password: values.password,
        confirmPassword: values.confirmPassword,
      })

      // Apply auth response
      localStorage.setItem('user', JSON.stringify(response.user))
      localStorage.setItem('token', response.token)
      localStorage.setItem('tenant', JSON.stringify(response.tenant))

      toast.success('Conta ativada com sucesso! Você será redirecionado.', {
        duration: 2600,
      })

      setTimeout(() => {
        window.location.href = '/'
      }, 1000)
    } catch (err: any) {
      toast.error(err?.message || 'Erro ao ativar conta.', {
        duration: 2600,
      })
    } finally {
      setLoading(false)
    }
  }

  if (!inviteToken) {
    return (
      <Box
        sx={{
          minHeight: '100vh',
          width: '100%',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          backgroundColor: token.colorBgBase,
        }}
      >
        <Spin size="large" />
      </Box>
    )
  }

  return (
    <>
      <Toaster
        position="bottom-right"
        toastOptions={{
          style: {
            borderRadius: token.borderRadiusLG,
            padding: '16px 20px',
            fontFamily: 'Inter, Roboto, Segoe UI, sans-serif',
            background: token.colorBgElevated ?? token.colorBgContainer,
            color: token.colorText,
            boxShadow: token.boxShadowSecondary,
            border: `1px solid ${token.colorBorderSecondary}`,
            transition: 'transform 0.25s ease, opacity 0.25s ease',
          },
        }}
      />
      <Box
        sx={{
          minHeight: '100vh',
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
              minHeight: '100vh',
              backgroundImage: `url(${backgroundImage})`,
              backgroundSize: 'cover',
              backgroundPosition: 'center',
            }}
          >
            <Box
              sx={{
                position: 'absolute',
                inset: 0,
                background: overlayGradient,
              }}
            />
          </Box>
        )}
        <Box
          sx={{
            flex: { xs: 1, md: '0 0 440px' },
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            py: { xs: 8, sm: 10, md: 0 },
            px: { xs: 3, sm: 4, md: 6 },
            backgroundColor: token.colorBgBase,
          }}
        >
          <Paper
            elevation={0}
            sx={{
              width: '100%',
              maxWidth: 420,
              borderRadius: cardRadius,
              p: panelPadding,
              backgroundColor: token.colorBgContainer,
              border: `1px solid ${token.colorBorderSecondary}`,
              boxShadow: token.boxShadowSecondary,
            }}
          >
            <Stack spacing={4}>
              <Stack spacing={2}>
                <Box
                  component="img"
                  src={logo}
                  alt="Portal do Primeiro Imóvel"
                  sx={{
                    width: logoSize,
                    height: logoSize,
                    borderRadius: muiTheme.spacing(2),
                    boxShadow: token.boxShadowTertiary,
                  }}
                />
                <Stack spacing={0.75}>
                  <Typography variant="h5" fontWeight={600} sx={{ color: token.colorText }}>
                    Bem-vindo!
                  </Typography>
                  <Typography variant="body2" sx={{ color: token.colorTextSecondary }}>
                    Complete seu cadastro e ative sua conta.
                  </Typography>
                </Stack>
              </Stack>

              <Form
                name="accept-invite"
                layout="vertical"
                style={{ width: '100%' }}
                requiredMark={false}
                onFinish={handleFinish}
              >
                <Form.Item
                  label="E-mail *"
                  name="email"
                  rules={[
                    { required: true, message: 'Digite seu e-mail!' },
                    { type: 'email', message: 'Digite um e-mail válido!' },
                  ]}
                >
                  <Input
                    size="large"
                    type="email"
                    allowClear
                    prefix={<EnvelopeSimple size={18} weight="bold" style={{ color: token.colorTextSecondary }} />}
                    placeholder="Seu e-mail"
                    autoComplete="email"
                  />
                </Form.Item>

                <Form.Item
                  label="Senha *"
                  name="password"
                  rules={[
                    { required: true, message: 'Digite uma senha!' },
                    { min: 8, message: 'Senha deve ter no mínimo 8 caracteres!' },
                  ]}
                >
                  <Input.Password
                    size="large"
                    prefix={<Lock size={18} weight="bold" style={{ color: token.colorTextSecondary }} />}
                    placeholder="Sua senha"
                    autoComplete="new-password"
                  />
                </Form.Item>

                <Form.Item
                  label="Confirmar senha *"
                  name="confirmPassword"
                  rules={[
                    { required: true, message: 'Confirme a senha!' },
                    ({ getFieldValue }) => ({
                      validator(_, value) {
                        if (!value || getFieldValue('password') === value) {
                          return Promise.resolve()
                        }
                        return Promise.reject(new Error('As senhas não correspondem!'))
                      },
                    }),
                  ]}
                >
                  <Input.Password
                    size="large"
                    prefix={<Lock size={18} weight="bold" style={{ color: token.colorTextSecondary }} />}
                    placeholder="Confirmar senha"
                    autoComplete="new-password"
                  />
                </Form.Item>

                <Form.Item style={{ marginBottom: 0 }}>
                  <AntButton
                    type="primary"
                    htmlType="submit"
                    block
                    size="large"
                    loading={loading}
                    style={{
                      borderRadius: token.borderRadiusLG,
                      fontWeight: 600,
                      height: 48,
                      transition: 'transform 0.18s ease',
                    }}
                  >
                    Ativar conta
                  </AntButton>
                </Form.Item>
              </Form>

              <Typography variant="caption" align="center" sx={{ color: token.colorTextTertiary }}>
                © {new Date().getFullYear()} Portal do Primeiro Imóvel. Todos os direitos reservados.
              </Typography>
            </Stack>
          </Paper>
        </Box>
      </Box>
    </>
  )
}

export default PrimeiroAcesso
