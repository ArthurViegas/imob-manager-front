import { FC, useEffect, useState } from 'react'
import { Form, Input, Button as AntButton, theme, Card, Tabs } from 'antd'
import { Box, Typography, Stack, Container } from '@mui/material'
import { User, Envelope, Phone, IdentificationCard, Lock } from '@phosphor-icons/react'
import { Toaster } from 'react-hot-toast'
import { useUiFeedback } from '../../../hooks/useUiFeedback'
import { useAuth } from '../../../contexts/AuthContext'
import * as userService from '../../../services/userService'

const EditarPerfil: FC = () => {
  const { token } = theme.useToken()
  const [loadingProfile, setLoadingProfile] = useState(false)
  const [loadingPassword, setLoadingPassword] = useState(false)
  const [activeTab, setActiveTab] = useState('dados')
  const ui = useUiFeedback()
  const { user, updateUser } = useAuth()
  const [profileForm] = Form.useForm()
  const [passwordForm] = Form.useForm()

  useEffect(() => {
    if (user) {
      profileForm.setFieldsValue({
        name: user.name,
        email: user.email,
        phoneNumber: user.phoneNumber,
        creci: user.creci,
      })
    }
  }, [user, profileForm])

  const handleProfileFinish = async (values: {
    name: string
    email: string
    phoneNumber?: string
    creci?: string
  }) => {
    setLoadingProfile(true)
    try {
      const updated = await userService.updateProfile({
        name: values.name.trim(),
        email: values.email.trim(),
        phoneNumber: values.phoneNumber?.trim() || undefined,
        creci: values.creci?.trim() || undefined,
      })
      updateUser(updated)
      ui.success('Perfil atualizado com sucesso!')
    } catch (err: any) {
      ui.error(err?.message || 'Erro ao atualizar perfil.')
    } finally {
      setLoadingProfile(false)
    }
  }

  const handlePasswordFinish = async (values: {
    currentPassword: string
    newPassword: string
    confirmPassword: string
  }) => {
    setLoadingPassword(true)
    try {
      await userService.changePassword(
        values.currentPassword,
        values.newPassword,
        values.confirmPassword,
      )
      passwordForm.resetFields()
      ui.success('Senha alterada com sucesso!')
      setActiveTab('dados')
    } catch (err: any) {
      ui.error(err?.message || 'Erro ao alterar senha.')
    } finally {
      setLoadingPassword(false)
    }
  }

  const cardStyle: React.CSSProperties = {
    borderRadius: token.borderRadiusLG,
    border: `1px solid ${token.colorBorderSecondary}`,
    backgroundColor: token.colorBgContainer,
    boxShadow: token.boxShadowSecondary,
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
      <Container maxWidth="md">
        <Box sx={{ py: 3 }}>
          <Typography variant="h4" fontWeight={600} sx={{ color: token.colorText, mb: 1 }}>
            Meu Perfil
          </Typography>
          <Typography variant="body2" sx={{ color: token.colorTextSecondary, mb: 3 }}>
            Atualize seus dados pessoais ou altere sua senha.
          </Typography>

          <Tabs activeKey={activeTab} onChange={setActiveTab}>
            <Tabs.TabPane tab="Dados do Perfil" key="dados">
              <Card style={cardStyle}>
                <Form
                  form={profileForm}
                  name="edit-profile"
                  layout="vertical"
                  requiredMark={false}
                  onFinish={handleProfileFinish}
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

                  <Form.Item label="Telefone" name="phoneNumber">
                    <Input
                      size="large"
                      prefix={<Phone size={18} weight="bold" style={{ color: token.colorTextSecondary }} />}
                      placeholder="(XX) XXXXX-XXXX"
                      autoComplete="tel"
                    />
                  </Form.Item>

                  <Form.Item label="CRECI" name="creci">
                    <Input
                      size="large"
                      prefix={<IdentificationCard size={18} weight="bold" style={{ color: token.colorTextSecondary }} />}
                      placeholder="Seu CRECI"
                      autoComplete="off"
                    />
                  </Form.Item>

                  <Form.Item style={{ marginBottom: 0 }}>
                    <AntButton
                      type="primary"
                      htmlType="submit"
                      loading={loadingProfile}
                      style={{
                        borderRadius: token.borderRadiusLG,
                        fontWeight: 600,
                        height: 44,
                        minWidth: 160,
                      }}
                    >
                      Salvar Dados
                    </AntButton>
                  </Form.Item>
                </Form>
              </Card>
            </Tabs.TabPane>

            <Tabs.TabPane tab="Alterar Senha" key="senha">
              <Card style={cardStyle}>
                <Form
                  form={passwordForm}
                  name="change-password"
                  layout="vertical"
                  requiredMark={false}
                  onFinish={handlePasswordFinish}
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
                      { min: 8, message: 'Senha deve ter no mínimo 8 caracteres!' },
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
                    <AntButton
                      type="primary"
                      htmlType="submit"
                      loading={loadingPassword}
                      style={{
                        borderRadius: token.borderRadiusLG,
                        fontWeight: 600,
                        height: 44,
                        minWidth: 160,
                      }}
                    >
                      Alterar Senha
                    </AntButton>
                  </Form.Item>
                </Form>
              </Card>
            </Tabs.TabPane>
          </Tabs>
        </Box>
      </Container>
    </>
  )
}

export default EditarPerfil
