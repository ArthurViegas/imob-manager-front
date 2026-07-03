import React, { useState } from 'react'
import { Form, Input, Button as AntButton, Modal, Collapse, Space, theme } from 'antd'
import { Box, Paper, Typography, Stack, useMediaQuery, useTheme } from '@mui/material'
import { CaretDown, CaretUp, EnvelopeSimple, GlobeHemisphereWest, Lock, SlidersHorizontal } from '@phosphor-icons/react'
import logo from '../../../assets/logo.jpg'
import { useAuth } from '../../../contexts/AuthContext'
import { useNavigate } from 'react-router-dom'
import { Toaster, toast } from 'react-hot-toast'
import { useThemeMode } from '../../../contexts/ThemeContext'

const backgroundImage = 'https://images.unsplash.com/photo-1506744038136-46273834b3fb?auto=format&fit=crop&w=1600&q=80'
const ADVANCED_KEY = 'advanced'

const Login: React.FC = () => {
  const { token } = theme.useToken()
  const muiTheme = useTheme()
  const isTabletDown = useMediaQuery(muiTheme.breakpoints.down('md'))
  const { login, loading, detectedTenantSlug } = useAuth()
  const [modalOpen, setModalOpen] = useState(false)
  const [recoverLoading, setRecoverLoading] = useState(false)
  const [advancedOpen, setAdvancedOpen] = useState<string[]>(() => (detectedTenantSlug ? [] : [ADVANCED_KEY]))
  const { mode } = useThemeMode()
  const navigate = useNavigate()
  const cardRadius = muiTheme.spacing(muiTheme.shape.borderRadius as number * 3)
  const sectionSpacing = muiTheme.spacing(3)
  const logoSize = muiTheme.spacing(9)
  const panelPadding = { xs: muiTheme.spacing(4), sm: muiTheme.spacing(5) }
  const overlayGradient = mode === 'dark'
    ? 'linear-gradient(135deg, rgba(8,12,26,0.82) 0%, rgba(8,12,26,0.6) 65%)'
    : 'linear-gradient(135deg, rgba(12,18,38,0.55) 0%, rgba(12,18,38,0.38) 65%)'

  const handleFinish = async (values: { email: string; password: string; tenantSlug?: string }) => {
    try {
      await login(values.email, values.password, values.tenantSlug?.trim() || undefined)
      toast.success('Login realizado com sucesso! Bem-vindo ao Portal do Primeiro Imóvel.', {
        duration: 2600,
      })

      navigate('/')
    } catch (err: any) {
      toast.error(err?.message || 'Erro ao realizar login. Verifique suas credenciais.', {
        duration: 2600,
      })
    }
  }

  const handleForgot = () => setModalOpen(true)

  const handleRecover = async (values: { email: string }) => {
    setRecoverLoading(true)
    // Simule chamada de API
    setTimeout(() => {
      setRecoverLoading(false)
      setModalOpen(false)
      toast('Se o e-mail existir, você receberá instruções para recuperar sua senha.', {
        duration: 2600,
        icon: '✉️',
      })
    }, 1500)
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
                    Bem-vindo de volta
                  </Typography>
                  <Typography variant="body2" sx={{ color: token.colorTextSecondary }}>
                    Faça login para acessar sua conta.
                  </Typography>
                </Stack>
              </Stack>

              <Form
                name="login"
                layout="vertical"
                style={{ width: '100%' }}
                requiredMark={false}
                onFinish={handleFinish}
                initialValues={{ tenantSlug: detectedTenantSlug ?? 'portal' }}
              >
                <Collapse
                  ghost
                  bordered={false}
                  activeKey={advancedOpen}
                  onChange={(keys) => {
                    if (Array.isArray(keys)) {
                      setAdvancedOpen(keys)
                    } else {
                      setAdvancedOpen(keys ? [keys] : [])
                    }
                  }}
                  items={[{
                    key: ADVANCED_KEY,
                    label: (
                      <Space size={6} align="center" style={{ fontWeight: 600, color: token.colorTextSecondary }}>
                        <SlidersHorizontal size={16} weight="bold" />
                        <span>Configurações avançadas</span>
                      </Space>
                    ),
                    children: (
                      <Form.Item
                        label="Tenant (temporário)"
                        name="tenantSlug"
                        tooltip="Informe manualmente apenas se precisar substituir o tenant detectado"
                        style={{ marginBottom: parseInt(sectionSpacing, 10) }}
                      >
                        <Input
                          size="large"
                          autoComplete="off"
                          allowClear
                          prefix={<GlobeHemisphereWest size={18} weight="bold" style={{ color: token.colorTextSecondary }} />}
                          placeholder="Slug do tenant"
                        />
                      </Form.Item>
                    ),
                  }]}
                  expandIcon={({ isActive }) => (
                    <Box component="span" sx={{ color: token.colorTextSecondary, display: 'inline-flex', alignItems: 'center' }}>
                      {isActive ? <CaretUp size={16} weight="bold" /> : <CaretDown size={16} weight="bold" />}
                    </Box>
                  )}
                  style={{ marginBottom: sectionSpacing }}
                />

                <Form.Item
                  label="E-mail *"
                  name="email"
                  rules={[{ required: true, message: 'Digite seu e-mail!' }]}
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
                  rules={[{ required: true, message: 'Digite sua senha!' }]}
                >
                  <Input.Password
                    size="large"
                    prefix={<Lock size={18} weight="bold" style={{ color: token.colorTextSecondary }} />}
                    placeholder="Sua senha"
                    autoComplete="current-password"
                  />
                </Form.Item>

                <Box sx={{ display: 'flex', justifyContent: 'flex-end', mb: 3 }}>
                  <Typography
                    variant="body2"
                    sx={{
                      color: token.colorPrimary,
                      cursor: 'pointer',
                      fontWeight: 600,
                      transition: 'color 0.2s ease',
                      '&:hover': { color: token.colorPrimaryHover },
                    }}
                    onClick={handleForgot}
                  >
                    Esqueceu sua senha?
                  </Typography>
                </Box>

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
                    Entrar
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
      <Modal
        open={modalOpen}
        title="Recuperar senha"
        onCancel={() => setModalOpen(false)}
        footer={null}
        centered
        destroyOnClose
      >
        <Form layout="vertical" onFinish={handleRecover}>
          <Form.Item
            label="Informe seu e-mail"
            name="email"
            rules={[
              { required: true, message: 'Digite seu e-mail!' },
              { type: 'email', message: 'Digite um e-mail válido!' },
            ]}
          >
            <Input placeholder="E-mail cadastrado" />
          </Form.Item>
          <Form.Item>
            <AntButton
              type="primary"
              htmlType="submit"
              loading={recoverLoading}
              block
              style={{
                background: '#18191a',
                border: 'none',
                color: '#fff',
                fontWeight: 600,
                letterSpacing: 1,
                borderRadius: 6,
                height: 44,
              }}
            >
              Enviar instruções
            </AntButton>
          </Form.Item>
        </Form>
      </Modal>
    </>
  )
}

export default Login