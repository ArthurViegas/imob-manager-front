import { FC, useEffect, useState } from 'react'
import { Form, Input, Button as AntButton, theme, Card, Tabs } from 'antd'
import { Box, Typography, Container } from '@mui/material'
import { User, Envelope, Phone, IdentificationCard, Lock } from '@phosphor-icons/react'
import { Toaster } from 'react-hot-toast'
import { useUiFeedback } from '../../../hooks/useUiFeedback'
import { useAuth } from '../../../contexts/AuthContext'
import * as userService from '../../../services/userService'
import UserPhotoUpload from '../../components/UserPhotoUpload/UserPhotoUpload'

const EditarPerfil: FC = () => {
  const { token } = theme.useToken()
  const [loadingProfile, setLoadingProfile] = useState(false)
  const [loadingPassword, setLoadingPassword] = useState(false)
  const [loadingPhoto, setLoadingPhoto] = useState(false)
  const [photo, setPhoto] = useState<File | null>(null)
  const [profileDirty, setProfileDirty] = useState(false)
  const [editingProfile, setEditingProfile] = useState(false)
  const [photoResetSignal, setPhotoResetSignal] = useState(0)
  const [activeTab, setActiveTab] = useState('dados')
  const ui = useUiFeedback()
  const { user, updateUser } = useAuth()
  const [profileForm] = Form.useForm()
  const [passwordForm] = Form.useForm()

  const normalizeProfileValue = (value?: string | null) => value?.trim() ?? ''
  const hasProfileFieldChanges = (values: {
    name?: string
    email?: string
    phoneNumber?: string
    creci?: string
  }) => {
    if (!user) return false
    return normalizeProfileValue(values.name) !== normalizeProfileValue(user.name)
      || normalizeProfileValue(values.email) !== normalizeProfileValue(user.email)
      || normalizeProfileValue(values.phoneNumber) !== normalizeProfileValue(user.phoneNumber)
      || normalizeProfileValue(values.creci) !== normalizeProfileValue(user.creci)
  }

  useEffect(() => {
    if (user) {
      profileForm.setFieldsValue({
        name: user.name,
        email: user.email,
        phoneNumber: user.phoneNumber,
        creci: user.creci,
      })
      setProfileDirty(false)
    }
  }, [user, profileForm])

  const handleCancelProfileEditing = () => {
    if (user) {
      profileForm.setFieldsValue({
        name: user.name,
        email: user.email,
        phoneNumber: user.phoneNumber,
        creci: user.creci,
      })
    }
    setPhoto(null)
    setProfileDirty(false)
    setPhotoResetSignal((current) => current + 1)
    setEditingProfile(false)
  }

  const handleRemovePhoto = async () => {
    setLoadingPhoto(true)
    try {
      await userService.removeProfilePhoto()
      if (user) updateUser({ ...user, photoUrl: null })
      setPhoto(null)
      setProfileDirty(hasProfileFieldChanges(profileForm.getFieldsValue()))
      ui.success('Foto removida com sucesso!')
    } catch (err: unknown) {
      ui.error(err instanceof Error ? err.message : 'Erro ao remover a foto.')
      throw err
    } finally {
      setLoadingPhoto(false)
    }
  }

  const handleProfileFinish = async (values: {
    name: string
    email: string
    phoneNumber?: string
    creci?: string
  }) => {
    setLoadingProfile(true)
    try {
      let updated = await userService.updateProfile({
        name: values.name.trim(),
        email: values.email.trim(),
        phoneNumber: values.phoneNumber?.trim() || undefined,
        creci: values.creci?.trim() || undefined,
      })

      if (photo) {
        setLoadingPhoto(true)
        updated = await userService.uploadProfilePhoto(photo)
        setPhoto(null)
      }

      updateUser(updated)
      setProfileDirty(false)
      setEditingProfile(false)
      setPhotoResetSignal((current) => current + 1)
      ui.success('Perfil atualizado com sucesso!')
    } catch (err: unknown) {
      ui.error(err instanceof Error ? err.message : 'Erro ao atualizar perfil.')
    } finally {
      setLoadingPhoto(false)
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
    } catch (err: unknown) {
      ui.error(err instanceof Error ? err.message : 'Erro ao alterar senha.')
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
      <Container maxWidth="sm">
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
                <Typography variant="subtitle1" fontWeight={700} sx={{ color: token.colorText, mb: 2 }}>
                  Dados pessoais
                </Typography>
                <UserPhotoUpload
                  value={user?.photoUrl}
                  resetSignal={photoResetSignal}
                  onChange={(file) => {
                    setPhoto(file)
                    setProfileDirty(Boolean(file) || hasProfileFieldChanges(profileForm.getFieldsValue()))
                  }}
                  onRemovePersisted={handleRemovePhoto}
                  disabled={loadingProfile || loadingPhoto}
                  loading={loadingPhoto}
                />
                <Form
                  form={profileForm}
                  name="edit-profile"
                  layout="vertical"
                  requiredMark
                  disabled={!editingProfile}
                  onValuesChange={(_, allValues) => {
                    setProfileDirty(hasProfileFieldChanges(allValues) || Boolean(photo))
                  }}
                  onFinish={handleProfileFinish}
                >
                  <Form.Item
                    label="Nome"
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
                    label="E-mail"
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

                </Form>
                <Box sx={{ display: 'flex', justifyContent: 'flex-end', alignItems: 'center', gap: 1, mt: 2 }}>
                  {!editingProfile ? (
                    <AntButton type="primary" onClick={() => setEditingProfile(true)}>
                      Editar
                    </AntButton>
                  ) : (
                    <>
                      <AntButton onClick={handleCancelProfileEditing} disabled={loadingProfile || loadingPhoto}>
                        Cancelar
                      </AntButton>
                      {profileDirty && (
                        <AntButton
                          type="primary"
                          onClick={() => profileForm.submit()}
                          loading={loadingProfile}
                          disabled={loadingPhoto}
                        >
                          Salvar
                        </AntButton>
                      )}
                    </>
                  )}
                </Box>
              </Card>
            </Tabs.TabPane>

            <Tabs.TabPane tab="Alterar Senha" key="senha">
              <Card style={cardStyle}>
                <Form
                  form={passwordForm}
                  name="change-password"
                  layout="vertical"
                  requiredMark
                  onFinish={handlePasswordFinish}
                >
                  <Form.Item
                    label="Senha atual"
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
                    label="Nova senha"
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
                    label="Confirmar nova senha"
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
