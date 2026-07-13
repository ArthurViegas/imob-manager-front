import React, { useEffect } from 'react'
import { Modal, Form, Input, Row, Col, DatePicker, Select, Typography, Button, Space } from 'antd'
import { User, IdentificationCard, Wallet } from '@phosphor-icons/react'
import type { Customer } from '../../../services/customerService'
import { createCustomer, updateCustomer } from '../../../services/customerService'
import { useUiFeedback } from '../../../hooks/useUiFeedback'
import InputMoney from '../inputs/inputMoney/InputMoney'
import { useThemeMode } from '../../../contexts/ThemeContext'
import FormSectionCard from '../forms/FormSectionCard'
import ToggleFormItem from '../forms/ToggleFormItem'
import FloatingActionButton from '../FloatingActionButton/FloatingActionButton'
import dayjs from 'dayjs'

const { Text } = Typography

export const civilStatusOptions = [
  { label: 'Solteiro', value: 1 },
  { label: 'Casado', value: 2 },
  { label: 'União Estável', value: 3 },
  { label: 'Divorciado', value: 4 },
  { label: 'Viúvo', value: 5 },
  { label: 'Outro', value: 6 },
]

interface Props {
  open: boolean
  onCancel: () => void
  onSaved?: (customer: Customer) => void
  initialValues?: Partial<Customer>
}

const CustomerModal: React.FC<Props> = ({ open, onCancel, onSaved, initialValues }) => {
  const ui = useUiFeedback()
  const { mode } = useThemeMode()
  const isDark = mode === 'dark'
  const [form] = Form.useForm()
  const isEditing = Boolean(initialValues?.id)

  useEffect(() => {
    if (open) {
      form.resetFields()
      if (initialValues) {
        const formattedValues = {
          ...initialValues,
          birthDate: initialValues.birthDate ? dayjs(initialValues.birthDate) : undefined,
        }
        form.setFieldsValue(formattedValues)
      } else {
        form.setFieldsValue({ status: true })
      }
    }
  }, [open, initialValues, form])

  const handleFinish = async (values: any) => {
    try {
      const payload = {
        ...values,
        birthDate: values.birthDate ? values.birthDate.toISOString() : undefined,
      }

      if (initialValues?.id) {
        const updated = await updateCustomer(initialValues.id, { ...payload, status: values.status ?? true })
        ui.success('Cliente atualizado com sucesso!')
        onSaved && updated && onSaved(updated)
        onCancel()
      } else {
        const created = await createCustomer({ ...payload, status: true })
        if (created?.id) {
          ui.success('Cliente cadastrado com sucesso!')
          onSaved && onSaved(created)
          onCancel()
        } else {
          ui.error('Erro ao cadastrar cliente')
        }
      }
    } catch (e) {
      console.error(e)
      ui.error('Erro ao salvar cliente')
    }
  }

  const modalTitle = (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
      <span style={{ fontSize: 16, fontWeight: 700 }}>
        {isEditing ? 'Editar Cliente' : 'Cadastrar Cliente'}
      </span>
      <Text style={{ fontSize: 12, fontWeight: 400, color: isDark ? '#9da8c8' : '#6b7280' }}>
        {isEditing ? 'Atualize as informações do cliente' : 'Complete as informações do novo cliente'}
      </Text>
    </div>
  )

  const footer = (
    <Space style={{ width: '100%', justifyContent: 'space-between' }}>
      <Button onClick={onCancel} size="large">
        Cancelar
      </Button>
      <FloatingActionButton
        label={isEditing ? 'Salvar' : 'Salvar Cliente'}
        icon={null}
        alwaysShowLabel
        onClick={() => form.submit()}
        variant="inline"
        style={{ position: 'relative' }}
      />
    </Space>
  )

  return (
    <Modal
      title={modalTitle}
      open={open}
      onCancel={onCancel}
      footer={footer}
      width={720}
      destroyOnClose
      styles={{
        content: {
          background: isDark ? '#0D1126' : '#f9fafc',
          border: isDark ? '1px solid rgba(255,255,255,0.08)' : '1px solid rgba(15,23,42,0.08)',
          boxShadow: isDark ? '0 20px 60px rgba(0,0,0,0.65)' : '0 25px 80px rgba(15,23,42,0.25)',
          borderRadius: 20,
        },
        body: { maxHeight: '68vh', overflowY: 'auto', paddingRight: 4 },
      }}
    >
      <Form form={form} layout="vertical" onFinish={handleFinish} style={{ marginTop: 12 }}>
        <FormSectionCard
          icon={<User size={18} weight="bold" />}
          title="Informações Básicas"
        >
          <Row gutter={16}>
            <Col xs={24} md={12}>
              <Form.Item name="name" label="Nome" rules={[{ required: true, message: 'Informe o nome' }]}>
                <Input />
              </Form.Item>
            </Col>
            <Col xs={24} md={12}>
              <Form.Item name="cpf" label="CPF" rules={[{ required: true, message: 'Informe o CPF' }]}>
                <Input />
              </Form.Item>
            </Col>
          </Row>
          <Row gutter={16}>
            <Col xs={24} md={12}>
              <Form.Item name="email" label="E-mail">
                <Input type="email" />
              </Form.Item>
            </Col>
            <Col xs={24} md={12}>
              <Form.Item name="phoneNumber" label="Telefone" rules={[{ required: true, message: 'Informe o telefone' }]}>
                <Input />
              </Form.Item>
            </Col>
          </Row>
        </FormSectionCard>

        <FormSectionCard
          icon={<IdentificationCard size={18} weight="bold" />}
          title="Perfil Pessoal"
        >
          <Row gutter={16}>
            <Col xs={24} md={12}>
              <Form.Item name="birthDate" label="Data de Nascimento">
                <DatePicker style={{ width: '100%' }} format="DD/MM/YYYY" />
              </Form.Item>
            </Col>
            <Col xs={24} md={12}>
              <Form.Item name="civilStatus" label="Estado Civil">
                <Select options={civilStatusOptions} allowClear />
              </Form.Item>
            </Col>
          </Row>
          <Row gutter={16}>
            <Col xs={24} md={12}>
              <Form.Item name="profession" label="Profissão">
                <Input />
              </Form.Item>
            </Col>
            <Col xs={24} md={12}>
              <Form.Item name="employer" label="Empresa">
                <Input />
              </Form.Item>
            </Col>
          </Row>
        </FormSectionCard>

        <FormSectionCard
          icon={<Wallet size={18} weight="bold" />}
          title="Perfil Financeiro"
          color="#FF7A18"
        >
          <Row gutter={16}>
            <Col xs={24} md={12}>
              <Form.Item name="monthlyIncome" label="Renda Mensal">
                <InputMoney onChange={(value) => form.setFieldValue('monthlyIncome', value)} />
              </Form.Item>
            </Col>
            <Col xs={24} md={12}>
              <Form.Item name="availableDownPayment" label="Entrada Disponível">
                <InputMoney onChange={(value) => form.setFieldValue('availableDownPayment', value)} />
              </Form.Item>
            </Col>
          </Row>

          <div style={{ marginTop: 4 }}>
            <ToggleFormItem name="usesFGTS" label="Usa FGTS" />
            <ToggleFormItem name="isFirstProperty" label="Primeiro Imóvel" />
            <ToggleFormItem name="hasDependents" label="Possui Dependentes" />
          </div>
        </FormSectionCard>
      </Form>
    </Modal>
  )
}

export default CustomerModal