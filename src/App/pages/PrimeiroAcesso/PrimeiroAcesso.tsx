import React, { useState, useEffect } from 'react'
import { Form, Input, Button as AntButton, Spin } from 'antd'
import { EnvelopeSimple, Lock } from '@phosphor-icons/react'
import { useNavigate, useSearchParams } from 'react-router-dom'
import { Toaster, toast } from 'react-hot-toast'
import * as authService from '../../../services/authService'
import UserPhotoUpload from '../../components/UserPhotoUpload/UserPhotoUpload'
import AuthPageShell from '../../components/AuthPageShell/AuthPageShell'
import { writeStorage } from '../../../utils/storage'

const PrimeiroAcesso: React.FC = () => {
  const [searchParams] = useSearchParams()
  const [loading, setLoading] = useState(false)
  const [photo, setPhoto] = useState<File | null>(null)
  const [inviteToken, setInviteToken] = useState('')
  const navigate = useNavigate()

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
        photo,
      })

      // Apply auth response
      writeStorage('user', JSON.stringify(response.user))
      writeStorage('token', response.token)
      writeStorage('tenant', JSON.stringify(response.tenant))

      toast.success('Conta ativada com sucesso! Você será redirecionado.', {
        duration: 2600,
      })

      setTimeout(() => {
        window.location.href = '/'
      }, 1000)
    } catch (err: unknown) {
      toast.error(err instanceof Error ? err.message : 'Erro ao ativar conta.', {
        duration: 2600,
      })
    } finally {
      setLoading(false)
    }
  }

  if (!inviteToken) {
    return (
      <AuthPageShell
        heading="Bem-vindo!"
        description="Validando seu convite..."
      >
        <div style={{ display: 'flex', justifyContent: 'center' }}><Spin /></div>
      </AuthPageShell>
    )
  }

  return (
    <>
      <Toaster
        position="bottom-right"
        toastOptions={{
          duration: 2600,
        }}
      />
      <AuthPageShell
        heading="Bem-vindo!"
        description="Complete seu cadastro e ative sua conta."
      >
        <Form
          name="accept-invite"
          layout="vertical"
          style={{ width: '100%' }}
          requiredMark
          onFinish={handleFinish}
        >
          <Form.Item style={{ marginBottom: 16 }}>
            <UserPhotoUpload value={null} onChange={setPhoto} disabled={loading} />
          </Form.Item>
          <Form.Item
            name="email"
            rules={[{ required: true, message: 'Digite seu e-mail!' }, { type: 'email', message: 'Digite um e-mail válido!' }]}
          >
            <Input size="large" type="email" allowClear prefix={<EnvelopeSimple size={18} />} placeholder="E-mail" autoComplete="email" />
          </Form.Item>
          <Form.Item
            name="password"
            rules={[{ required: true, message: 'Digite uma senha!' }, { min: 8, message: 'Senha deve ter no mínimo 8 caracteres!' }]}
          >
            <Input.Password size="large" prefix={<Lock size={18} />} placeholder="Senha" autoComplete="new-password" />
          </Form.Item>
          <Form.Item
            name="confirmPassword"
            dependencies={['password']}
            rules={[{ required: true, message: 'Confirme a senha!' }, ({ getFieldValue }) => ({ validator(_, value) { return !value || getFieldValue('password') === value ? Promise.resolve() : Promise.reject(new Error('As senhas não correspondem!')) } })]}
          >
            <Input.Password size="large" prefix={<Lock size={18} />} placeholder="Confirmar senha" autoComplete="new-password" />
          </Form.Item>
          <AntButton
            type="primary"
            htmlType="submit"
            block
            size="large"
            loading={loading}
            style={{ marginTop: 8 }}
          >
            Ativar conta
          </AntButton>
        </Form>
      </AuthPageShell>
    </>
  )
}

export default PrimeiroAcesso
