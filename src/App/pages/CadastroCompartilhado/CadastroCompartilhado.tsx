import { useEffect, useState } from 'react'
import { Alert, Form, Input, Button as AntButton, Spin, theme } from 'antd'
import { Box, Paper, Stack, Typography } from '@mui/material'
import { EnvelopeSimple, IdentificationCard, Lock, Phone, User } from '@phosphor-icons/react'
import { useNavigate, useSearchParams } from 'react-router-dom'
import * as authService from '../../../services/authService'
import type { AuthResponse } from '../../../types/auth'
import logo from '../../../assets/logo.jpg'

interface RegistrationValues {
  name: string
  email: string
  phoneNumber: string
  creci: string
  password: string
  confirmPassword: string
}

const CadastroCompartilhado = () => {
  const { token } = theme.useToken()
  const navigate = useNavigate()
  const [searchParams] = useSearchParams()
  const [linkToken, setLinkToken] = useState('')
  const [organizationName, setOrganizationName] = useState('')
  const [loadingValidation, setLoadingValidation] = useState(true)
  const [loadingRegistration, setLoadingRegistration] = useState(false)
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
      })
      localStorage.setItem('user', JSON.stringify(response.user))
      localStorage.setItem('token', response.token)
      localStorage.setItem('tenant', JSON.stringify(response.tenant))
      window.location.href = '/'
    } catch (error) {
      setValidationError(error instanceof Error ? error.message : 'Não foi possível concluir o cadastro.')
    } finally {
      setLoadingRegistration(false)
    }
  }

  if (loadingValidation) {
    return <Box sx={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', backgroundColor: token.colorBgBase }}><Spin size="large" /></Box>
  }

  return (
    <Box sx={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', backgroundColor: token.colorBgBase, px: 2, py: 4 }}>
      <Paper elevation={0} sx={{ width: '100%', maxWidth: 520, p: { xs: 3, sm: 5 }, borderRadius: 3, backgroundColor: token.colorBgContainer, border: `1px solid ${token.colorBorderSecondary}`, boxShadow: token.boxShadowSecondary }}>
        <Stack spacing={3}>
          <Box component="img" src={logo} alt="Portal do Primeiro Imóvel" sx={{ width: 72, height: 72, borderRadius: 2 }} />
          <Stack spacing={0.75}>
            <Typography variant="h5" fontWeight={600} sx={{ color: token.colorText }}>Criar acesso</Typography>
            <Typography variant="body2" sx={{ color: token.colorTextSecondary }}>
              {organizationName ? `Cadastre-se na imobiliária ${organizationName}.` : 'Não foi possível validar este link.'}
            </Typography>
          </Stack>
          {validationError ? <Alert type="error" showIcon message={validationError} action={<AntButton type="link" onClick={() => navigate('/login')}>Ir para login</AntButton>} /> : (
            <Form layout="vertical" requiredMark={false} onFinish={handleFinish}>
              <Form.Item label="Nome completo *" name="name" rules={[{ required: true, message: 'Digite seu nome.' }]}><Input size="large" prefix={<User size={18} />} autoComplete="name" /></Form.Item>
              <Form.Item label="E-mail *" name="email" rules={[{ required: true, message: 'Digite seu e-mail.' }, { type: 'email', message: 'Digite um e-mail válido.' }]}><Input size="large" prefix={<EnvelopeSimple size={18} />} autoComplete="email" /></Form.Item>
              <Form.Item label="Telefone *" name="phoneNumber" rules={[{ required: true, message: 'Digite seu telefone.' }]}><Input size="large" prefix={<Phone size={18} />} autoComplete="tel" /></Form.Item>
              <Form.Item label="CRECI *" name="creci" rules={[{ required: true, message: 'Digite seu CRECI.' }]}><Input size="large" prefix={<IdentificationCard size={18} />} /></Form.Item>
              <Form.Item label="Senha *" name="password" rules={[{ required: true, message: 'Digite uma senha.' }, { min: 8, message: 'A senha deve ter no mínimo 8 caracteres.' }]}><Input.Password size="large" prefix={<Lock size={18} />} autoComplete="new-password" /></Form.Item>
              <Form.Item label="Confirmar senha *" name="confirmPassword" dependencies={['password']} rules={[{ required: true, message: 'Confirme sua senha.' }, ({ getFieldValue }) => ({ validator(_, value) { return !value || getFieldValue('password') === value ? Promise.resolve() : Promise.reject(new Error('As senhas não correspondem.')) } })]}><Input.Password size="large" prefix={<Lock size={18} />} autoComplete="new-password" /></Form.Item>
              <AntButton type="primary" htmlType="submit" block size="large" loading={loadingRegistration}>Criar acesso</AntButton>
            </Form>
          )}
        </Stack>
      </Paper>
    </Box>
  )
}

export default CadastroCompartilhado
