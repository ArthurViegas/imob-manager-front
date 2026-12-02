import React, { useEffect, useState, useImperativeHandle, forwardRef } from 'react'
import { Modal, Form, Input, Select, Row, Col, Button, Descriptions, DatePicker } from 'antd'
import dayjs from 'dayjs'
import type { Commission } from '../../../services/commissionService'
import { createCommission, updateCommission, generateCommissionFromSale } from '../../../services/commissionService'
import { getProperties, Property } from '../../../services/propertyService'
import { getCustomers, Customer } from '../../../services/customerService'
import { getUsers } from '../../../services/userService'
import { getCompanies, Company } from '../../../services/companyService'
import { User, ProfileType } from '../../../types/auth'
import InputMoney from '../inputs/inputMoney/InputMoney'
import PersonAddIcon from '@mui/icons-material/PersonAdd'
import { useUiFeedback } from '../../../hooks/useUiFeedback'
import { formatBRL, formatPersonName } from '../../common/helpers'

export interface SaleContext {
  saleId: string
  customerId: string
  propertyId?: string
  brokerId?: string
  saleValue: number
  customerName?: string
  propertyName?: string
  brokerName?: string
  companyName?: string
  propertyCommissionPercent?: number
  brokerCommissionPercent?: number
  bonus?: number
}

interface Props {
  open: boolean
  onCancel: () => void
  onSaved?: (commission: Commission) => void
  initialValues?: Commission | null
  currentUser: User | null
  onOpenCustomerModal: () => void
  onCustomerAdded?: (customer: Customer) => void
  saleContext?: SaleContext
}

export interface CommissionFormRef {
  handleNewCustomerAdded: (customer: Customer) => void
}

const parsePercentInput = (value: unknown): number => {
  if (typeof value === 'number') return value
  if (typeof value !== 'string') return NaN
  const cleaned = value.replace(/[^\d,.]/g, '')
  return parseFloat(cleaned.replace(',', '.'))
}

const propertyCommissionValidator = (_: unknown, value: unknown) => {
  const parsed = parsePercentInput(value)
  return Number.isNaN(parsed) || parsed <= 0 || parsed > 10
    ? Promise.reject(new Error('A comissão da construtora deve ser maior que 0% e no máximo 10%'))
    : Promise.resolve()
}

const brokerCommissionValidator = (_: unknown, value: unknown) => {
  const parsed = parsePercentInput(value)
  return Number.isNaN(parsed) || parsed < 30 || parsed > 70
    ? Promise.reject(new Error('A comissão do corretor deve estar entre 30% e 70%'))
    : Promise.resolve()
}

const CommissionForm = forwardRef<CommissionFormRef, Props>(function CommissionForm({
  open,
  onCancel,
  onSaved,
  initialValues,
  currentUser,
  onOpenCustomerModal,
  onCustomerAdded,
  saleContext
}, ref) {
  const ui = useUiFeedback()
  const [form] = Form.useForm()
  const [loading, setLoading] = useState(false)
  const [properties, setProperties] = useState<Property[]>([])
  const [customers, setCustomers] = useState<Customer[]>([])
  const [users, setUsers] = useState<User[]>([])
  const [companies, setCompanies] = useState<Company[]>([])
  const [selectedCompanyId, setSelectedCompanyId] = useState<string | null>(null)

  const isAdmin = currentUser?.profileType === ProfileType.ADMIN || currentUser?.profileType === ProfileType.REGIONAL_MASTER
  const isBroker = currentUser?.profileType === ProfileType.BROKER

  const handleNewCustomerAdded = (newCustomer: Customer) => {
    console.log('Novo cliente adicionado no CommissionForm:', newCustomer)
    // Atualiza lista local de clientes
    setCustomers(prev => [newCustomer, ...prev])
    // Auto-seleciona o novo cliente
    form.setFieldsValue({ customerId: newCustomer.id })
    // Propaga para o componente pai se necessário
    if (onCustomerAdded) {
      onCustomerAdded(newCustomer)
    }
  }

  useImperativeHandle(ref, () => ({
    handleNewCustomerAdded
  }))

  useEffect(() => {
    if (open) {
      if (saleContext) {
        // When generating from sale, commission data comes from Sale entity
        // No need to pre-populate form fields
      } else {
        fetchSelectData()
        if (initialValues) {
          form.setFieldsValue({
            userId: isBroker ? currentUser?.id : initialValues.userId,
            propertyId: initialValues.propertyId,
            customerId: initialValues.customerId,
            vgv: initialValues.vgv ?? 0,
            brokerCommissionPercent: initialValues.brokerCommissionPercent?.toString().replace('.', ',') || '',
            propertyCommissionPercent: initialValues.propertyCommissionPercent?.toString().replace('.', ',') || '',
            bonus: initialValues.bonus != null ? initialValues.bonus.toString().replace('.', ',') : '0',
            status: initialValues.status,
            commissionDate: initialValues.commissionDate ? dayjs(initialValues.commissionDate) : undefined,
          })
        } else {
          form.setFieldsValue({
            status: true,
            userId: isBroker ? currentUser?.id : undefined
          })
          setSelectedCompanyId(null)
        }
      }
    }
  }, [open, initialValues, currentUser, isBroker, saleContext])

  const fetchSelectData = async () => {
    setLoading(true)
    try {
      // Each list is fetched independently so that one failing/unauthorized
      // request (e.g. the admin-only user list for brokers) doesn't prevent
      // the others from loading.
      const [compsResult, custsResult, usersResult, propertiesResult] = await Promise.allSettled([
        getCompanies(),
        getCustomers(),
        isAdmin ? getUsers() : Promise.resolve([] as User[]),
        getProperties(),
      ])

      const comps = compsResult.status === 'fulfilled' ? compsResult.value : []
      const custs = custsResult.status === 'fulfilled' ? custsResult.value : []
      const usersData = usersResult.status === 'fulfilled' ? usersResult.value : []
      const propertiesData = propertiesResult.status === 'fulfilled' ? propertiesResult.value : []

      if (compsResult.status === 'rejected') console.error(compsResult.reason)
      if (custsResult.status === 'rejected') console.error(custsResult.reason)
      if (usersResult.status === 'rejected') console.error(usersResult.reason)
      if (propertiesResult.status === 'rejected') console.error(propertiesResult.reason)

      setCompanies(comps)
      setCustomers(custs)
      setUsers(usersData)
      setProperties(propertiesData)

      if (initialValues) {
        const selectedProperty = propertiesData.find(property => property.id === initialValues.propertyId)
        const companyId = initialValues.companyId ?? selectedProperty?.companyId ?? initialValues.property?.companyId
        setSelectedCompanyId(companyId?.toString() || null)
        form.setFieldsValue({ companyId })
      }
    } finally {
      setLoading(false)
    }
  }

  const loadPropertiesForCompany = async (companyId?: string) => {
    if (!companyId) return
    setLoading(true)
    try {
      const props = await getProperties()
      setProperties(props.filter(p => String(p.companyId) === String(companyId)))
    } finally {
      setLoading(false)
    }
  }

  const handleCompanyChange = async (companyId: string) => {
    setSelectedCompanyId(companyId)
    await loadPropertiesForCompany(companyId)
    form.setFieldsValue({ propertyId: undefined })
  }

  const handleFinish = async (values: any) => {
    setLoading(true)
    try {
      const parseBrazilianNumber = (value: string | number): number => {
        if (typeof value === 'number') return value
        if (!value) return 0
        const cleaned = value.toString().replace(/[^\d,.]/g, '')
        return parseFloat(cleaned.replace(',', '.'))
      }

      if (saleContext) {
        const payload = {
          userId: saleContext.brokerId,
          commissionDate: values.commissionDate?.toISOString(),
        }
        const created = await generateCommissionFromSale(saleContext.saleId, payload)
        ui.success('Comissão gerada com sucesso!')
        onSaved && onSaved(created)
        onCancel()
        form.resetFields()
        return
      }

      const brokerCommissionPercent = parseBrazilianNumber(values.brokerCommissionPercent)
      const propertyCommissionPercent = parseBrazilianNumber(values.propertyCommissionPercent)
      const vgv = typeof values.vgv === 'string' ? parseBrazilianNumber(values.vgv) : values.vgv
      const bonus = values.bonus != null && values.bonus !== '' ? parseBrazilianNumber(values.bonus) : 0

      const formattedValues = {
        ...values,
        ...(initialValues?.id ? { id: initialValues.id } : {}),
        userId: isBroker ? currentUser?.id : values.userId,
        brokerCommissionPercent,
        propertyCommissionPercent,
        vgv,
        bonus,
        commissionDate: values.commissionDate?.toISOString(),
        status: initialValues?.status ?? true,
      }

      if (initialValues) {
        const updated = await updateCommission(formattedValues)
        ui.success('Comissão atualizada com sucesso!')
        onSaved && onSaved(updated as Commission)
      } else {
        const created = await createCommission({ ...formattedValues, status: true })
        if (created?.id) {
          ui.success('Comissão cadastrada com sucesso!')
          onSaved && onSaved(created)
        } else {
          ui.error('Erro ao cadastrar comissão')
          return
        }
      }
      onCancel()
      form.resetFields()
    } catch (e) {
      console.error('Erro ao salvar comissão:', e)
      ui.error('Erro ao salvar comissão')
    } finally {
      setLoading(false)
    }
  }

  const modalTitle = saleContext
    ? 'Gerar Comissão'
    : initialValues
      ? 'Editar Comissão'
      : 'Cadastrar Comissão'

  const okText = saleContext ? 'Gerar' : initialValues ? 'Salvar' : 'Cadastrar'

  return (
    <Modal
      title={modalTitle}
      open={open}
      onCancel={() => {
        onCancel()
        form.resetFields()
      }}
      footer={null}
      destroyOnHidden
    >
      <Form form={form} layout="vertical" onFinish={handleFinish}>
        {saleContext ? (
          <>
            <Descriptions
              column={1}
              size="small"
              bordered
              style={{ marginBottom: 16 }}
            >
              {saleContext.companyName && (
                <Descriptions.Item label="Construtora">{saleContext.companyName}</Descriptions.Item>
              )}
              <Descriptions.Item label="Empreendimento">{saleContext.propertyName ?? 'Avulso'}</Descriptions.Item>
              <Descriptions.Item label="Corretor">{saleContext.brokerName ?? '-'}</Descriptions.Item>
              <Descriptions.Item label="Cliente">{formatPersonName(saleContext.customerName)}</Descriptions.Item>
              <Descriptions.Item label="VGV">{formatBRL(saleContext.saleValue)}</Descriptions.Item>
              {saleContext.propertyCommissionPercent && (
                <Descriptions.Item label="% Comissão Imóvel">{saleContext.propertyCommissionPercent}%</Descriptions.Item>
              )}
              {saleContext.brokerCommissionPercent && (
                <Descriptions.Item label="% Comissão Corretor">{saleContext.brokerCommissionPercent}%</Descriptions.Item>
              )}
              {saleContext.bonus && (
                <Descriptions.Item label="Bônus">{formatBRL(saleContext.bonus)}</Descriptions.Item>
              )}
            </Descriptions>
            <Form.Item name="commissionDate" label="Data da comissão" rules={[{ required: true, message: 'Informe a data da comissão' }]}>
              <DatePicker style={{ width: '100%' }} format="DD/MM/YYYY" />
            </Form.Item>
          </>
        ) : (
          <>
            {isAdmin && (
              <Form.Item name="userId" label="Corretor" rules={[{ required: true, message: 'Selecione o corretor' }]}>
                <Select placeholder="Selecione">
                  {users.map(u => (
                    <Select.Option key={u.id} value={u.id}>{u.name}</Select.Option>
                  ))}
                </Select>
              </Form.Item>
            )}
            {isBroker && (
              <Form.Item label="Corretor">
                <Input value={currentUser?.name} disabled />
              </Form.Item>
            )}
            <Form.Item name="companyId" label="Construtora" rules={[{ required: true, message: 'Selecione a construtora' }]}>
              <Select placeholder="Selecione" onChange={handleCompanyChange} value={selectedCompanyId}>
                {companies.map(c => (
                  <Select.Option key={c.id} value={c.id}>{c.name}</Select.Option>
                ))}
                {initialValues?.companyName &&
                  selectedCompanyId &&
                  !companies.some(company => company.id === selectedCompanyId) && (
                    <Select.Option value={selectedCompanyId}>{initialValues.companyName}</Select.Option>
                  )}
              </Select>
            </Form.Item>
            <Form.Item name="propertyId" label="Empreendimento" rules={[{ required: true, message: 'Selecione o empreendimento' }]}>
              <Select placeholder="Selecione">
                {properties.map(p => (
                  <Select.Option key={p.id} value={p.id}>{p.name}</Select.Option>
                ))}
                {initialValues?.propertyName &&
                  initialValues?.propertyId &&
                  !properties.some(property => property.id === initialValues.propertyId) && (
                    <Select.Option value={initialValues.propertyId}>{initialValues.propertyName}</Select.Option>
                  )}
              </Select>
            </Form.Item>
            <Form.Item name="customerId" label="Cliente" rules={[{ required: true, message: 'Selecione o cliente' }]}>
              <Row gutter={8}>
                <Col flex="auto">
                  <Select
                    placeholder="Selecione"
                    value={form.getFieldValue('customerId')}
                    onChange={(value) => form.setFieldValue('customerId', value)}
                  >
                    {customers.map(c => (
                      <Select.Option key={c.id} value={c.id}>{c.name}</Select.Option>
                    ))}
                    {initialValues?.customerName &&
                      !customers.some(customer => customer.id === initialValues.customerId) && (
                        <Select.Option value={initialValues.customerId}>{initialValues.customerName}</Select.Option>
                      )}
                  </Select>
                </Col>
                {!initialValues && (
                  <Col>
                    <Button
                      type="link"
                      icon={<PersonAddIcon />}
                      onClick={onOpenCustomerModal}
                    />
                  </Col>
                )}
              </Row>
            </Form.Item>
            <Form.Item name="vgv" label="VGV" rules={[{ required: true, message: 'Informe o VGV' }]}>
              <InputMoney
                value={form.getFieldValue('vgv') || 0}
                onChange={val => form.setFieldValue('vgv', val)}
              />
            </Form.Item>
          </>
        )}

        {!saleContext && (
          <>
            <Row gutter={16}>
              <Col span={12}>
                <Form.Item
                  name="propertyCommissionPercent"
                  label="% Comissão Imóvel"
                  rules={[
                    { required: true, message: 'Informe a comissão' },
                    {
                      pattern: /^\d{1,3}([.,]\d{1,2})?$/,
                      message: 'Valor deve ser entre 0 e 100, com até 2 casas decimais'
                    },
                    { validator: propertyCommissionValidator }
                  ]}
                >
                  <Input
                    placeholder="Ex: 5,00 ou 5.5"
                    onChange={(e) => form.setFieldValue('propertyCommissionPercent', e.target.value)}
                  />
                </Form.Item>
              </Col>
              <Col span={12}>
                <Form.Item
                  name="brokerCommissionPercent"
                  label="% Comissão Corretor"
                  rules={[
                    { required: true, message: 'Informe a comissão' },
                    {
                      pattern: /^\d{1,3}([.,]\d{1,2})?$/,
                      message: 'Valor deve ser entre 0 e 100, com até 2 casas decimais'
                    },
                    { validator: brokerCommissionValidator }
                  ]}
                >
                  <Input
                    placeholder="Ex: 50,00 ou 50.5"
                    onChange={(e) => form.setFieldValue('brokerCommissionPercent', e.target.value)}
                  />
                </Form.Item>
              </Col>
            </Row>

            <Form.Item name="bonus" label="Bônus (opcional)">
              <InputMoney
                value={form.getFieldValue('bonus') ?? 0}
                onChange={val => form.setFieldValue('bonus', val)}
              />
            </Form.Item>
            <Form.Item name="commissionDate" label="Data da comissão" rules={[{ required: true, message: 'Informe a data da comissão' }]}>
              <DatePicker style={{ width: '100%' }} format="DD/MM/YYYY" />
            </Form.Item>
          </>
        )}

        <Form.Item style={{ marginBottom: 0, textAlign: 'right' }}>
          <Button onClick={onCancel} style={{ marginRight: 8 }}>
            Cancelar
          </Button>
          <Button type="primary" htmlType="submit" loading={loading}>
            {okText}
          </Button>
        </Form.Item>
      </Form>
    </Modal>
  )
})

CommissionForm.displayName = 'CommissionForm'

export default CommissionForm