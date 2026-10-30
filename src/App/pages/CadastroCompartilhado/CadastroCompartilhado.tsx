import { useEffect, useState } from 'react'
import { Alert, Form, Input, Button as AntButton, Spin } from 'antd'
import { EnvelopeSimple, IdentificationCard, Lock, Phone, User } from '@phosphor-icons/react'
import { useNavigate, useSearchParams } from 'react-router-dom'
import * as authService from '../../../services/authService'
import type { AuthResponse } from '../../../types/auth'
import UserPhotoUpload from '../../components/UserPhotoUpload/UserPhotoUpload'
import AuthPageShell from '../../components/AuthPageShell/AuthPageShell'
import { writeStorage } from '../../../utils/storage'

interface RegistrationValues {
  name: string
  email: string
  phoneNumber: string
  creci?: string
  password: string
  confirmPassword: string
}

const CadastroCompartilhado = () => {
  const navigate = useNavigate()
  const [searchParams] = useSearchParams()
  const [linkToken, setLinkToken] = useState('')
  const [organizationName, setOrganizationName] = useState('')
  const [loadingValidation, setLoadingValidation] = useState(true)
  const [loadingRegistration, setLoadingRegistration] = useState(false)
  const [photo, setPhoto] = useState<File | null>(null)
  const [validationError, setValidationError] = useState('')

  useEffect(() => {
    const tokenParam = searchParams.get('token')?.trim() ?? ''
    if (!tokenParam) {
      setValidationError('Link de cadastro inválido ou expirado.')
      setLoadingValidation(false)
      return
    }

    setLinkToken(tokenParam)
    void authService.validateOrganizationRegistrationLink(tokenParam)
      .then((preview) => {
        if (!preview.valid || !preview.organizationName) {
          setValidationError('Link de cadastro inválido ou expirado.')
          return
        }
        setOrganizationName(preview.organizationName)
      })
      .catch(() => setValidationError('Link de cadastro inválido ou expirado.'))
      .finally(() => setLoadingValidation(false))
  }, [searchParams])

  const handleFinish = async (values: RegistrationValues) => {
    setLoadingRegistration(true)
    try {
      const response: AuthResponse = await authService.registerWithOrganizationLink({
        token: linkToken,
        ...values,
        photo,
      })
      writeStorage('user', JSON.stringify(response.user))
      writeStorage('token', response.token)
      writeStorage('tenant', JSON.stringify(response.tenant))
      window.location.href = '/'
    } catch (error) {
      setValidationError(error instanceof Error ? error.message : 'Não foi possível concluir o cadastro.')
    } finally {
      setLoadingRegistration(false)
    }
  }

  if (loadingValidation) {
    return (
      <AuthPageShell
        heading="Criar acesso"
        description="Validando seu convite..."
      >
        <div style={{ display: 'flex', justifyContent: 'center' }}><Spin /></div>
      </AuthPageShell>
    )
  }

  return (
    <AuthPageShell
      heading="Criar acesso"
      description={organizationName ? `Cadastre-se na imobiliária ${organizationName}.` : 'Não foi possível validar este link.'}
      maxWidth={480}
    >
      {validationError ? (
        <Alert
          type="error"
          showIcon
          message={validationError}
          action={<AntButton type="link" onClick={() => navigate('/login')}>Ir para login</AntButton>}
        />
      ) : (
        <Form
          layout="vertical"
          requiredMark
          onFinish={handleFinish}
          style={{ width: '100%' }}
        >
          <Form.Item style={{ marginBottom: 16 }}>
            <UserPhotoUpload value={null} onChange={setPhoto} disabled={loadingRegistration} />
          </Form.Item>
          <Form.Item name="name" rules={[{ required: true, message: 'Digite seu nome.' }]}>
            <Input size="large" prefix={<User size={18} />} placeholder="Nome completo" autoComplete="name" />
          </Form.Item>
          <Form.Item name="email" rules={[{ required: true, message: 'Digite seu e-mail.' }, { type: 'email', message: 'Digite um e-mail válido.' }]}>
            <Input size="large" prefix={<EnvelopeSimple size={18} />} placeholder="E-mail" autoComplete="email" />
          </Form.Item>
          <Form.Item name="phoneNumber" rules={[{ required: true, message: 'Digite seu telefone.' }]}>
            <Input size="large" prefix={<Phone size={18} />} placeholder="Telefone" autoComplete="tel" />
          </Form.Item>
          <Form.Item name="creci">
            <Input size="large" prefix={<IdentificationCard size={18} />} placeholder="CRECI (opcional)" />
          </Form.Item>
          <Form.Item name="password" rules={[{ required: true, message: 'Digite uma senha.' }, { min: 8, message: 'A senha deve ter no mínimo 8 caracteres.' }]}>
            <Input.Password size="large" prefix={<Lock size={18} />} placeholder="Senha" autoComplete="new-password" />
          </Form.Item>
          <Form.Item name="confirmPassword" dependencies={['password']} rules={[{ required: true, message: 'Confirme sua senha.' }, ({ getFieldValue }) => ({ validator(_, value) { return !value || getFieldValue('password') === value ? Promise.resolve() : Promise.reject(new Error('As senhas não correspondem.')) } })]}>
            <Input.Password size="large" prefix={<Lock size={18} />} placeholder="Confirmar senha" autoComplete="new-password" />
          </Form.Item>
          <AntButton
            type="primary"
            htmlType="submit"
            block
            size="large"
            loading={loadingRegistration}
            style={{ marginTop: 8 }}
          >
            Criar acesso
          </AntButton>
        </Form>
      )}
    </AuthPageShell>
  )
}

export default CadastroCompartilhado
