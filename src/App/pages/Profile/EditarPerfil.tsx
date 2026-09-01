import { FC, useEffect, useState } from 'react'
import { Form, Input, Button as AntButton, theme, Card } from 'antd'
import { Box, Typography, Stack, Container } from '@mui/material'
import { User, Envelope, Phone, IdentificationCard } from '@phosphor-icons/react'
import { useNavigate } from 'react-router-dom'
import { Toaster } from 'react-hot-toast'
import { useUiFeedback } from '../../../hooks/useUiFeedback'
import { useAuth } from '../../../contexts/AuthContext'
import * as userService from '../../../services/userService'

const EditarPerfil: FC = () => {
  const { token } = theme.useToken()
  const [loading, setLoading] = useState(false)
  const navigate = useNavigate()
  const ui = useUiFeedback()
  const { user, updateUser } = useAuth()
  const [form] = Form.useForm()

  useEffect(() => {
    if (user) {
      form.setFieldsValue({
        name: user.name,
        email: user.email,
        phoneNumber: user.phoneNumber,
        crm: user.crm,
      })
    }
  }, [user, form])

  const handleFinish = async (values: {
    name: string
    email: string
    phoneNumber?: string
    crm?: string
  }) => {
    setLoading(true)
    try {
      const updated = await userService.updateProfile({
        name: values.name.trim(),
        email: values.email.trim(),
        phoneNumber: values.phoneNumber?.trim() || undefined,
        crm: values.crm?.trim() || undefined,
      })
      updateUser(updated)
      ui.success('Perfil atualizado com sucesso!')
      setTimeout(() => {
        navigate('/')
      }, 1500)
    } catch (err: any) {
      ui.error(err?.message || 'Erro ao atualizar perfil.')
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
              Editar Perfil
            </Typography>
            <Typography variant="body2" sx={{ color: token.colorTextSecondary }}>
              Atualize seus dados pessoais de contato.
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
              name="edit-profile"
              layout="vertical"
              requiredMark={false}
              onFinish={handleFinish}
            >
              <Form.Item
                label="Nome *"
                name="name"
                rules={[{ required: true, message: 'Digite seu nome!' }]}
              >
                <Input
                  size="large"
                  prefix={<User size={18} weight="bold" style={{ color: token.colorTextSecondary }} />}
                  placeholder="Seu nome"
                  autoComplete="name"
                />
              </Form.Item>

              <Form.Item
                label="E-mail *"
                name="email"
                rules={[
                  { required: true, message: 'Digite seu e-mail!' },
                  { type: 'email', message: 'E-mail inválido!' },
                ]}
              >
                <Input
                  size="large"
                  prefix={<Envelope size={18} weight="bold" style={{ color: token.colorTextSecondary }} />}
                  placeholder="seu@email.com"
                  autoComplete="email"
                />
              </Form.Item>

              <Form.Item
                label="Telefone"
                name="phoneNumber"
              >
                <Input
                  size="large"
                  prefix={<Phone size={18} weight="bold" style={{ color: token.colorTextSecondary }} />}
                  placeholder="(XX) XXXXX-XXXX"
                  autoComplete="tel"
                />
              </Form.Item>

              <Form.Item
                label="CRM"
                name="crm"
              >
                <Input
                  size="large"
                  prefix={<IdentificationCard size={18} weight="bold" style={{ color: token.colorTextSecondary }} />}
                  placeholder="Seu CRM"
                  autoComplete="off"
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
                    Salvar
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

export default EditarPerfil
