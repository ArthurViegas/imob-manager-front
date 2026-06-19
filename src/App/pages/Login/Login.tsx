import React, { useEffect, useState } from 'react'
import { Form, Input, Button as AntButton, Modal } from 'antd'
import { Box, Paper, Typography, Stack } from '@mui/material'
import logo from '../../../assets/logo.jpg'
import { useAuth } from '../../../contexts/AuthContext'
import { useNavigate } from 'react-router-dom'
import { Toaster, toast } from 'react-hot-toast'

const images = [
  'https://images.unsplash.com/photo-1506744038136-46273834b3fb?auto=format&fit=crop&w=1200&q=80',
  'https://images.unsplash.com/photo-1464983953574-0892a716854b?auto=format&fit=crop&w=1200&q=80',
  'https://images.unsplash.com/photo-1512918728675-ed5a9ecdebfd?auto=format&fit=crop&w=1200&q=80',
  'https://images.unsplash.com/photo-1465101046530-73398c7f28ca?auto=format&fit=crop&w=1200&q=80',
]

const Login: React.FC = () => {
  const [bgIndex, setBgIndex] = useState(0)
  const { login, loading, detectedTenantSlug } = useAuth()
  const [modalOpen, setModalOpen] = useState(false)
  const [recoverLoading, setRecoverLoading] = useState(false)
  const navigate = useNavigate()

  useEffect(() => {
    const interval = setInterval(() => {
      setBgIndex((prev) => (prev + 1) % images.length)
    }, 6000)
    return () => clearInterval(interval)
  }, [])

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
            borderRadius: 14,
            padding: '16px 20px',
            fontFamily: 'Inter, Roboto, Segoe UI, sans-serif',
            boxShadow: '0 15px 45px rgba(0,0,0,0.25)',
            backdropFilter: 'blur(12px)',
            transition: 'transform 0.25s ease, opacity 0.25s ease'
          },
        }}
      />
      <Box sx={{ minHeight: '100vh', width: '100vw', bgcolor: '#18191a', position: 'relative', fontFamily: 'Roboto, Inter, Arial, sans-serif', display: 'flex' }}>
      {/* Background com transição de imagens */}
      <Box
        sx={{
          flex: 1,
          position: 'relative',
          overflow: 'hidden',
          minHeight: '100vh',
        }}
      >
        {images.map((img, idx) => (
          <Box
            key={img}
            sx={{
              backgroundImage: `url(${img})`,
              backgroundSize: 'cover',
              backgroundPosition: 'center',
              position: 'absolute',
              inset: 0,
              opacity: idx === bgIndex ? 1 : 0,
              transition: 'opacity 1.5s ease',
              zIndex: 0,
              filter: 'grayscale(0.5) brightness(0.5) blur(2px)',
            }}
          />
        ))}
        <Box
          sx={{
            position: 'absolute',
            inset: 0,
            bgcolor: 'rgba(24,25,26,0.65)',
            zIndex: 1,
          }}
        />
      </Box>
      {/* Menu lateral direita */}
      <Box
        sx={{
          width: 400,
          maxWidth: '90vw',
          minHeight: '100vh',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          position: 'relative',
          zIndex: 2,
          bgcolor: '#fff',
          boxShadow: '-4px 0 32px 0 rgba(0,0,0,0.18)',
        }}
      >
        <Paper
          elevation={0}
          sx={{
            width: '100%',
            borderRadius: 3,
            p: 4,
            bgcolor: 'transparent',
            boxShadow: 'none',
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
          }}
        >
          <Stack spacing={2} alignItems="center" width="100%">
            <Box
              component="img"
              src={logo}
              alt="Logo"
              sx={{ width: 80, height: 80, mb: 1 }}
            />
            <Typography variant="h6" fontWeight={500} color="#222" mb={1} fontFamily="inherit">
              Portal do Primeiro Imóvel Login
            </Typography>
            <Form
              name="login"
              layout="vertical"
              style={{ width: '100%' }}
              requiredMark={false}
              onFinish={handleFinish}
              initialValues={{ tenantSlug: detectedTenantSlug ?? 'portal' }}
            >
              <Form.Item
                label={<span style={{ color: '#444', fontWeight: 500 }}>Tenant (temporário)</span>}
                name="tenantSlug"
                tooltip="Informe manualmente apenas se precisar substituir o tenant detectado"
              >
                <Input
                  autoComplete="off"
                  style={{
                    background: '#fafafa',
                    color: '#222',
                    borderColor: '#e0e0e0',
                    borderRadius: 6,
                    height: 44,
                  }}
                  placeholder="Slug do tenant"
                  allowClear
                />
              </Form.Item>
              <Form.Item
                label={<span style={{ color: '#444', fontWeight: 500 }}>E-mail *</span>}
                name="email"
                rules={[{ required: true, message: 'Digite seu e-mail!' }]}
              >
                <Input
                  type="email"
                  style={{
                    background: '#fafafa',
                    color: '#222',
                    borderColor: '#e0e0e0',
                    borderRadius: 6,
                    height: 44,
                  }}
                  placeholder="E-mail"
                />
              </Form.Item>
              <Form.Item
                label={<span style={{ color: '#444', fontWeight: 500 }}>Senha *</span>}
                name="password"
                rules={[{ required: true, message: 'Digite sua senha!' }]}
              >
                <Input.Password
                  style={{
                    background: '#fafafa',
                    color: '#222',
                    borderColor: '#e0e0e0',
                    borderRadius: 6,
                    height: 44,
                  }}
                  placeholder="Senha"
                />
              </Form.Item>
              <Form.Item>
                <AntButton
                  type="primary"
                  htmlType="submit"
                  block
                  loading={loading}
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
                  ENTRAR
                </AntButton>
              </Form.Item>
            </Form>
            <Typography
              variant="body2"
              color="#1976d2"
              sx={{
                width: '100%',
                textAlign: 'center',
                cursor: 'pointer',
                mt: -1,
                fontWeight: 500,
                transition: 'color 0.2s',
                '&:hover': { color: '#0d47a1', textDecoration: 'underline' },
              }}
              onClick={handleForgot}
            >
              Esqueceu sua senha?
            </Typography>
            <Box sx={{ mt: 3, width: '100%', textAlign: 'center' }}>
              <Typography variant="caption" color="#888">
                © 2025 Portal do Primeiro Imóvel. Todos os direitos reservados. <a href="#" style={{ color: '#1976d2', textDecoration: 'none' }}>Portal do Primeiro Imóvel</a>.<br />
                Desenvolvido por: <a href="https://github.com/arthurviegas" style={{ color: '#1976d2', textDecoration: 'underline' }}>Arthur Viegas</a>
              </Typography>
            </Box>
          </Stack>
        </Paper>
      </Box>
      {/* Modal de recuperação de senha */}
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
      </Box>
    </>
  )
}

export default Login