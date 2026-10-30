import React, { useState } from 'react'
import { Form, Input, Button as AntButton, Modal, theme } from 'antd'
import { Box, Typography } from '@mui/material'
import { EnvelopeSimple, Lock } from '@phosphor-icons/react'
import { useAuth } from '../../../contexts/AuthContext'
import { useNavigate, useSearchParams } from 'react-router-dom'
import { getSafeRedirect } from '../../../utils/redirect'
import { Toaster, toast } from 'react-hot-toast'
import * as authService from '../../../services/authService'
import AuthPageShell from '../../components/AuthPageShell/AuthPageShell'
import { writeStorage } from '../../../utils/storage'

const Login: React.FC = () => {
  const { token } = theme.useToken()
  const { login, loading } = useAuth()
  const [modalOpen, setModalOpen] = useState(false)
  const [recoverLoading, setRecoverLoading] = useState(false)
  const [recoverStep, setRecoverStep] = useState<'email' | 'reset'>('email')
  const [recoverEmail, setRecoverEmail] = useState('')
  const navigate = useNavigate()
  const [searchParams] = useSearchParams()

  const handleFinish = async (values: { email: string; password: string }) => {
    try {
      await login(values.email, values.password)
      toast.success('Login realizado com sucesso! Bem-vindo ao Portal do Primeiro Imóvel.', {
        duration: 2600,
      })

      navigate(getSafeRedirect(searchParams.get('redirect')), { replace: true })
    } catch (err: unknown) {
      toast.error(err instanceof Error ? err.message : 'Erro ao realizar login. Verifique suas credenciais.', {
        duration: 2600,
      })
    }
  }

  const handleForgot = () => {
    setModalOpen(true)
    setRecoverStep('email')
    setRecoverEmail('')
  }

  const handleRequestReset = async (values: { email: string }) => {
    setRecoverLoading(true)
    try {
      await authService.requestPasswordReset({
        email: values.email,
      })
      setRecoverEmail(values.email)
      setRecoverStep('reset')
      toast.success('Código de redefinição enviado para seu e-mail!', {
        duration: 2600,
      })
    } catch (err: unknown) {
      toast.error(err instanceof Error ? err.message : 'Erro ao solicitar redefinição de senha.', {
        duration: 2600,
      })
    } finally {
      setRecoverLoading(false)
    }
  }

  const handleResetPassword = async (values: { code: string; newPassword: string; confirmPassword: string }) => {
    setRecoverLoading(true)
    try {
      const response = await authService.resetPassword({
        email: recoverEmail,
        code: values.code,
        newPassword: values.newPassword,
        confirmPassword: values.confirmPassword,
      })

      // Apply auth response
      writeStorage('user', JSON.stringify(response.user))
      writeStorage('token', response.token)
      writeStorage('tenant', JSON.stringify(response.tenant))

      setModalOpen(false)
      toast.success('Senha redefinida com sucesso! Você será redirecionado.', {
        duration: 2600,
      })

      setTimeout(() => {
        window.location.href = '/'
      }, 1000)
    } catch (err: unknown) {
      toast.error(err instanceof Error ? err.message : 'Erro ao redefinir senha.', {
        duration: 2600,
      })
    } finally {
      setRecoverLoading(false)
    }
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
      <AuthPageShell heading="Bem-vindo de volta" description="Faça login para acessar sua conta." align="flex-start">
        <Form
          name="login"
          layout="vertical"
          style={{ width: '100%' }}
          requiredMark
          onFinish={handleFinish}
        >
          <Form.Item
            label="E-mail"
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
              style={{ minHeight: 48 }}
            />
          </Form.Item>

          <Form.Item
            label="Senha"
            name="password"
            rules={[{ required: true, message: 'Digite sua senha!' }]}
          >
            <Input.Password
              size="large"
              prefix={<Lock size={18} weight="bold" style={{ color: token.colorTextSecondary }} />}
              placeholder="Sua senha"
              autoComplete="current-password"
              style={{ minHeight: 48 }}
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
      </AuthPageShell>
      <Modal
        open={modalOpen}
        title={recoverStep === 'email' ? 'Recuperar senha' : 'Redefinir senha'}
        onCancel={() => setModalOpen(false)}
        footer={null}
        centered
        destroyOnClose
      >
        {recoverStep === 'email' ? (
          <Form layout="vertical" onFinish={handleRequestReset}>
            <Form.Item
              label="E-mail"
              name="email"
              rules={[
                { required: true, message: 'Digite seu e-mail!' },
                { type: 'email', message: 'Digite um e-mail válido!' },
              ]}
            >
              <Input placeholder="E-mail cadastrado" />
            </Form.Item>
            <Form.Item style={{ marginBottom: 0 }}>
              <AntButton
                type="primary"
                htmlType="submit"
                loading={recoverLoading}
                block
                style={{
                  borderRadius: token.borderRadiusLG,
                  fontWeight: 600,
                  height: 44,
                }}
              >
                Enviar código
              </AntButton>
            </Form.Item>
          </Form>
        ) : (
          <Form layout="vertical" onFinish={handleResetPassword}>
            <Form.Item
              label="Código de redefinição"
              name="code"
              rules={[
                { required: true, message: 'Digite o código!' },
                { pattern: /^\d{6}$/, message: 'Código deve ter 6 dígitos!' },
              ]}
            >
              <Input placeholder="000000" maxLength={6} />
            </Form.Item>
            <Form.Item
              label="Nova senha"
              name="newPassword"
              rules={[
                { required: true, message: 'Digite a nova senha!' },
                { min: 8, message: 'Senha deve ter no mínimo 8 caracteres!' },
              ]}
            >
              <Input.Password placeholder="Nova senha" />
            </Form.Item>
            <Form.Item
              label="Confirmar senha"
              name="confirmPassword"
              rules={[
                { required: true, message: 'Confirme a senha!' },
                ({ getFieldValue }) => ({
                  validator(_, value) {
                    if (!value || getFieldValue('newPassword') === value) {
                      return Promise.resolve()
                    }
                    return Promise.reject(new Error('As senhas não correspondem!'))
                  },
                }),
              ]}
            >
              <Input.Password placeholder="Confirmar senha" />
            </Form.Item>
            <Form.Item style={{ marginBottom: 0 }}>
              <AntButton
                type="primary"
                htmlType="submit"
                loading={recoverLoading}
                block
                style={{
                  borderRadius: token.borderRadiusLG,
                  fontWeight: 600,
                  height: 44,
                }}
              >
                Redefinir senha
              </AntButton>
            </Form.Item>
          </Form>
        )}
      </Modal>
    </>
  )
}

export default Login
