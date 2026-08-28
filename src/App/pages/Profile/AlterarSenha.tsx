import React, { useState } from 'react'
import { Form, Input, Button as AntButton, theme, Card } from 'antd'
import { Box, Typography, Stack, Container, useMediaQuery, useTheme } from '@mui/material'
import { Lock } from '@phosphor-icons/react'
import { useNavigate } from 'react-router-dom'
import { Toaster, toast } from 'react-hot-toast'
import { useThemeMode } from '../../../contexts/ThemeContext'
import { useUiFeedback } from '../../../hooks/useUiFeedback'
import * as userService from '../../../services/userService'

const AlterarSenha: React.FC = () => {
  const { token } = theme.useToken()
  const muiTheme = useTheme()
  const isTabletDown = useMediaQuery(muiTheme.breakpoints.down('md'))
  const [loading, setLoading] = useState(false)
  const { mode } = useThemeMode()
  const navigate = useNavigate()
  const ui = useUiFeedback()
  const [form] = Form.useForm()

  const handleFinish = async (values: { currentPassword: string; newPassword: string; confirmPassword: string }) => {
    setLoading(true)
    try {
      await userService.changePassword(values.currentPassword, values.newPassword, values.confirmPassword)
      ui.success('Senha alterada com sucesso!')
      form.resetFields()
      setTimeout(() => {
        navigate('/')
      }, 1500)
    } catch (err: any) {
      ui.error(err?.message || 'Erro ao alterar senha.')
    } finally {
      setLoading(false)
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
      <Container maxWidth="sm">
        <Box
          sx={{
            py: { xs: 4, sm: 6, md: 8 },
            display: 'flex',
            flexDirection: 'column',
            gap: 3,
          }}
        >
          <Stack spacing={1}>
            <Typography variant="h4" fontWeight={600} sx={{ color: token.colorText }}>
              Alterar Senha
            </Typography>
            <Typography variant="body2" sx={{ color: token.colorTextSecondary }}>
              Atualize sua senha para manter sua conta segura.
            </Typography>
          </Stack>

          <Card
            style={{
              borderRadius: token.borderRadiusLG,
              border: `1px solid ${token.colorBorderSecondary}`,
              backgroundColor: token.colorBgContainer,
              boxShadow: token.boxShadowSecondary,
            }}
          >
            <Form
              form={form}
              name="change-password"
              layout="vertical"
              requiredMark={false}
              onFinish={handleFinish}
            >
              <Form.Item
                label="Senha atual *"
                name="currentPassword"
                rules={[{ required: true, message: 'Digite sua senha atual!' }]}
              >
                <Input.Password
                  size="large"
                  prefix={<Lock size={18} weight="bold" style={{ color: token.colorTextSecondary }} />}
                  placeholder="Sua senha atual"
                  autoComplete="current-password"
                />
              </Form.Item>

              <Form.Item
                label="Nova senha *"
                name="newPassword"
                rules={[
                  { required: true, message: 'Digite a nova senha!' },
                  { min: 6, message: 'Senha deve ter no mínimo 6 caracteres!' },
                ]}
              >
                <Input.Password
                  size="large"
                  prefix={<Lock size={18} weight="bold" style={{ color: token.colorTextSecondary }} />}
                  placeholder="Nova senha"
                  autoComplete="new-password"
                />
              </Form.Item>

              <Form.Item
                label="Confirmar nova senha *"
                name="confirmPassword"
                rules={[
                  { required: true, message: 'Confirme a nova senha!' },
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
                <Input.Password
                  size="large"
                  prefix={<Lock size={18} weight="bold" style={{ color: token.colorTextSecondary }} />}
                  placeholder="Confirmar nova senha"
                  autoComplete="new-password"
                />
              </Form.Item>

              <Form.Item style={{ marginBottom: 0 }}>
                <Stack direction="row" spacing={2}>
                  <AntButton
                    type="primary"
                    htmlType="submit"
                    loading={loading}
                    style={{
                      borderRadius: token.borderRadiusLG,
                      fontWeight: 600,
                      height: 44,
                      flex: 1,
                    }}
                  >
                    Alterar Senha
                  </AntButton>
                  <AntButton
                    onClick={() => navigate('/')}
                    style={{
                      borderRadius: token.borderRadiusLG,
                      fontWeight: 600,
                      height: 44,
                      flex: 1,
                    }}
                  >
                    Cancelar
                  </AntButton>
                </Stack>
              </Form.Item>
            </Form>
          </Card>
        </Box>
      </Container>
    </>
  )
}

export default AlterarSenha
