import React, { useEffect, useMemo, useState } from 'react'
import { Modal, Form, Input, Select, Typography, Button, Space, Row, Col, InputNumber, DatePicker } from 'antd'
import { House, Wallet } from '@phosphor-icons/react'
import type { Lead, LeadStatus } from '../../../types/lead'
import type { GenerateSaleDTO } from '../../../services/leadService'
import type { Company } from '../../../services/companyService'
import type { Property } from '../../../services/propertyService'
import InputMoney from '../inputs/inputMoney/InputMoney'
import { useThemeMode } from '../../../contexts/ThemeContext'
import FormSectionCard from '../forms/FormSectionCard'
import { parseCurrencyToNumber } from '../../common/helpers'
import FloatingActionButton from '../FloatingActionButton/FloatingActionButton'

const { Text } = Typography
const UNDEFINED_COMPANY_ID = '__A_DEFINIR__'
const UNDEFINED_PROPERTY_ID = '__A_DEFINIR__'
const AVULSO_PROPERTY_ID = '__AVULSO__'

interface Props {
  open: boolean
  lead: Lead | null
  companies: Company[]
  properties: Property[]
  loadingSaleData?: boolean
  submitting?: boolean
  stageTransitionPending?: boolean
  onCancel: () => void
  onSubmit: (leadId: string, payload: GenerateSaleDTO) => Promise<void>
}

// Simplified "GERAR VENDA" modal: collects only property and sale-specific data.
// Customer is created automatically using basic lead data (Name, Email, PhoneNumber).
const LeadConversionModal: React.FC<Props> = ({
  open,
  lead,
  companies,
  properties,
  loadingSaleData,
  submitting,
  stageTransitionPending = false,
  onCancel,
  onSubmit,
}) => {
  const { mode } = useThemeMode()
  const isDark = mode === 'dark'
  const [form] = Form.useForm()
  const [selectedCompanyId, setSelectedCompanyId] = useState<string | null>(null)

  useEffect(() => {
    if (open) {
      form.resetFields()
      setSelectedCompanyId(null)
      if (lead) {
        // Pre-fill form with lead data if available
        let matchedCompanyId: string | null = null
        
        if (lead.builderName) {
          // Try to find company by name
          const company = companies.find(c => c.name.toLowerCase() === lead.builderName?.toLowerCase())
          if (company) {
            matchedCompanyId = company.id
            setSelectedCompanyId(company.id)
            form.setFieldValue('companyId', company.id)
          }
        }
        
        if (lead.vgv) {
          // Parse Brazilian number format (e.g., "347.000,00" -> 347000.00)
          form.setFieldValue('saleValue', parseCurrencyToNumber(lead.vgv) || 0)
        }

        // Try to find property by project name if company was matched
        if (matchedCompanyId && lead.projectName) {
          const companyProperties = properties.filter(p => String(p.companyId) === String(matchedCompanyId))
          const property = companyProperties.find(p => p.name.toLowerCase() === lead.projectName?.toLowerCase())
          if (property) {
            form.setFieldValue('propertyId', property.id)
          }
        }
      }
    }
  }, [open, lead, form, companies, properties])

  const filteredProperties = useMemo(() => {
    if (!selectedCompanyId) return []
    return properties.filter((p) => String(p.companyId) === String(selectedCompanyId))
  }, [properties, selectedCompanyId])

  const handleCompanyChange = (companyId: string) => {
    setSelectedCompanyId(companyId)
    form.setFieldValue('propertyId', undefined)
  }

  const handleFinish = async (values: any) => {
    if (!lead?.id || stageTransitionPending) return
    const isCompanyUndefined = values.companyId === UNDEFINED_COMPANY_ID
    const isPropertyUndefined = values.propertyId === UNDEFINED_PROPERTY_ID
    const isAvulso = values.propertyId === AVULSO_PROPERTY_ID
    const hasRealProperty = values.propertyId && !isPropertyUndefined && !isAvulso

    // A sale may start without a defined company/property and be corrected
    // later. A real property, however, must always have its company selected.
    if (hasRealProperty && (!values.companyId || isCompanyUndefined)) {
      form.setFields([
        ...(!values.companyId ? [{ name: 'companyId', errors: ['Selecione a construtora'] }] : []),
        ...(isCompanyUndefined ? [{ name: 'companyId', errors: ['Selecione a construtora ou A definir'] }] : []),
      ])
      return
    }

    const payload: GenerateSaleDTO = {
      saleValue: typeof values.saleValue === 'number' ? values.saleValue : 0,
      propertyId: hasRealProperty ? values.propertyId : undefined,
      notes: values.notes,
      propertyCommissionPercent: values.propertyCommissionPercent,
      brokerCommissionPercent: values.brokerCommissionPercent,
      bonus: values.bonus,
      vgv: values.vgv || undefined,
      saleDate: values.saleDate?.toISOString(),
      commissionDate: values.commissionDate?.toISOString(),
    }

    await onSubmit(lead.id, payload)
  }

  const modalTitle = (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
      <span style={{ fontSize: 16, fontWeight: 700 }}>Gerar Venda</span>
      <Text style={{ fontSize: 12, fontWeight: 400, color: isDark ? '#9da8c8' : '#6b7280' }}>
        {stageTransitionPending ? 'Salvando a etapa do lead; a venda será liberada ao concluir.' : 'Preencha os dados do imóvel e da venda'}
      </Text>
    </div>
  )

  const footer = (
    <Space style={{ width: '100%', justifyContent: 'flex-end' }}>
      <Button onClick={onCancel} size="large">
        Cancelar
      </Button>
      <FloatingActionButton
        label="Gerar Venda"
        icon={null}
        alwaysShowLabel
        loading={submitting}
        disabled={stageTransitionPending}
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
      width={600}
      destroyOnClose
      styles={{
        content: {
          background: isDark ? '#0D1126' : '#f9fafc',
          border: isDark ? '1px solid rgba(255,255,255,0.08)' : '1px solid rgba(15,23,42,0.08)',
          boxShadow: isDark ? '0 20px 60px rgba(0,0,0,0.65)' : '0 25px 80px rgba(15,23,42,0.25)',
          borderRadius: 20,
        },
        body: { height: 'auto', maxHeight: '600px', overflowY: 'auto', paddingRight: 4 },
      }}
    >
      <Form form={form} layout="vertical" onFinish={handleFinish} style={{ marginTop: 12 }}>
        <FormSectionCard
          icon={<House size={18} weight="bold" />}
          title="Dados da Venda"
          color="#1890ff"
        >
          <Row gutter={16}>
            <Col xs={24} md={8}>
              <Form.Item
                label="Construtora"
                name="companyId"
                rules={[{ required: true, message: 'Selecione a construtora' }]}
              >
                <Select
                  placeholder="Selecionar construtora"
                  loading={loadingSaleData}
                  onChange={handleCompanyChange}
                  showSearch
                  optionFilterProp="children"
                  popupMatchSelectWidth={false}
                  filterOption={(input, option) =>
                    String(option?.children ?? '').toLowerCase().includes(input.toLowerCase())
                  }
                >
                  <Select.Option value={UNDEFINED_COMPANY_ID}>A definir</Select.Option>
                  {companies.map((c) => (
                    <Select.Option key={c.id} value={c.id}>{c.name}</Select.Option>
                  ))}
                </Select>
              </Form.Item>
            </Col>
            <Col xs={24} md={8}>
              <Form.Item
                label="Imóvel"
                name="propertyId"
                rules={[{ required: true, message: 'Selecione o imóvel' }]}
              >
                <Select
                  placeholder="Selecionar imóvel"
                  disabled={loadingSaleData}
                  showSearch
                  optionFilterProp="children"
                  popupMatchSelectWidth={false}
                  filterOption={(input, option) =>
                    String(option?.children ?? '').toLowerCase().includes(input.toLowerCase())
                  }
                >
                  <Select.Option value={UNDEFINED_PROPERTY_ID}>A definir</Select.Option>
                  <Select.Option value={AVULSO_PROPERTY_ID}>Avulso</Select.Option>
                  {filteredProperties.map((p) => (
                    <Select.Option key={p.id} value={p.id}>{p.name}</Select.Option>
                  ))}
                </Select>
              </Form.Item>
            </Col>
            <Col xs={24} md={8}>
              <Form.Item
                label="VGV"
                name="saleValue"
                rules={[{ required: true, message: 'VGV é obrigatório' }]}
              >
                <InputMoney
                  value={form.getFieldValue('saleValue') || 0}
                  onChange={(val) => form.setFieldValue('saleValue', val)}
                />
              </Form.Item>
            </Col>
          </Row>

          <Row gutter={16}>
            <Col span={24}>
              <Form.Item label="Observações" name="notes">
                <Input.TextArea
                  rows={2}
                  placeholder="Observações sobre a venda..."
                  style={{ resize: 'vertical' }}
                />
              </Form.Item>
            </Col>
          </Row>
          <Row gutter={16}>
            <Col xs={24} md={12}>
              <Form.Item label="Data da venda" name="saleDate" rules={[{ required: true, message: 'Informe a data da venda' }]}>
                <DatePicker style={{ width: '100%' }} format="DD/MM/YYYY" />
              </Form.Item>
            </Col>
            <Col xs={24} md={12}>
              <Form.Item label="Data da comissão" name="commissionDate" rules={[{ required: true, message: 'Informe a data da comissão' }]}>
                <DatePicker style={{ width: '100%' }} format="DD/MM/YYYY" />
              </Form.Item>
            </Col>
          </Row>
        </FormSectionCard>

        <FormSectionCard
          icon={<Wallet size={18} weight="bold" />}
          title="Comissão"
          color="#FF7A18"
        >
          <Row gutter={16}>
            <Col xs={24} md={12}>
              <Form.Item
                label="% Comissão Imóvel"
                name="propertyCommissionPercent"
                rules={[
                  { required: true, message: 'Informe a porcentagem de comissão do imóvel' },
                  {
                    validator: (_: unknown, value: number) =>
                      value > 0 && value <= 10
                        ? Promise.resolve()
                        : Promise.reject(new Error('A comissão da construtora deve ser maior que 0% e no máximo 10%')),
                  },
                ]}
              >
                <InputNumber
                  min={0}
                  max={10}
                  step={0.1}
                  formatter={(value) => `${value}%`}
                  parser={(value: any) => value?.replace('%', '')}
                  style={{ width: '100%' }}
                />
              </Form.Item>
            </Col>
            <Col xs={24} md={12}>
              <Form.Item
                label="% Comissão Corretor"
                name="brokerCommissionPercent"
                rules={[
                  { required: true, message: 'Informe a porcentagem de comissão do corretor' },
                  {
                    validator: (_: unknown, value: number) =>
                      value >= 30 && value <= 70
                        ? Promise.resolve()
                        : Promise.reject(new Error('A comissão do corretor deve estar entre 30% e 70%')),
                  },
                ]}
              >
                <InputNumber
                  min={30}
                  max={70}
                  step={0.1}
                  formatter={(value) => `${value}%`}
                  parser={(value: any) => value?.replace('%', '')}
                  style={{ width: '100%' }}
                />
              </Form.Item>
            </Col>
          </Row>
          <Row gutter={16}>
            <Col xs={24} md={12}>
              <Form.Item label="Valor de referência (base da comissão)" name="vgv">
                <InputMoney
                  value={form.getFieldValue('vgv') || 0}
                  onChange={(val) => form.setFieldValue('vgv', val)}
                />
              </Form.Item>
            </Col>
            <Col xs={24} md={12}>
              <Form.Item label="Bônus" name="bonus">
                <InputMoney
                  value={form.getFieldValue('bonus') || 0}
                  onChange={(val) => form.setFieldValue('bonus', val)}
                />
              </Form.Item>
            </Col>
          </Row>
        </FormSectionCard>
      </Form>
    </Modal>
  )
}

export default LeadConversionModal
