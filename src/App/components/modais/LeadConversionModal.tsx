import React, { useEffect, useMemo, useState } from 'react'
import { Modal, Form, Input, Row, Col, DatePicker, Select, Typography, Button, Space, Steps, Tabs } from 'antd'
import { User, IdentificationCard, Wallet, House } from '@phosphor-icons/react'
import type { Lead, LeadStatus } from '../../../types/lead'
import type { GenerateSaleDTO } from '../../../services/leadService'
import type { Company } from '../../../services/companyService'
import type { Property } from '../../../services/propertyService'
import InputMoney from '../inputs/inputMoney/InputMoney'
import { useThemeMode } from '../../../contexts/ThemeContext'
import FormSectionCard from '../forms/FormSectionCard'
import ToggleFormItem from '../forms/ToggleFormItem'
import FloatingActionButton from '../FloatingActionButton/FloatingActionButton'
import { civilStatusOptions } from './CustomerForm'
import { formatCPF } from '../../../utils/formatters'

const { Text } = Typography
const { TabPane } = Tabs

interface Props {
  open: boolean
  lead: Lead | null
  companies: Company[]
  properties: Property[]
  loadingSaleData?: boolean
  submitting?: boolean
  onCancel: () => void
  onSubmit: (leadId: string, payload: GenerateSaleDTO) => Promise<void>
}

// "Lead Conversion" experience: completes the Customer profile (pre-filled from
// the Lead) side-by-side with the Sale information, in the exact moment the
// broker generates the Sale. Reuses the same form building blocks as
// CustomerForm (FormSectionCard, ToggleFormItem, InputMoney, civilStatusOptions)
// to keep visual/theming consistency across the app.
const LeadConversionModal: React.FC<Props> = ({
  open,
  lead,
  companies,
  properties,
  loadingSaleData,
  submitting,
  onCancel,
  onSubmit,
}) => {
  const { mode } = useThemeMode()
  const isDark = mode === 'dark'
  const [form] = Form.useForm()
  const [selectedCompanyId, setSelectedCompanyId] = useState<string | null>(null)
  const [currentTab, setCurrentTab] = useState(0)

  useEffect(() => {
    if (open) {
      form.resetFields()
      setSelectedCompanyId(null)
      setCurrentTab(0)
      if (lead) {
        form.setFieldsValue({
          name: lead.name,
          email: lead.email,
          phoneNumber: lead.phoneNumber,
        })
      }
    }
  }, [open, lead, form])

  const filteredProperties = useMemo(() => {
    if (!selectedCompanyId) return []
    return properties.filter((p) => String(p.companyId) === String(selectedCompanyId))
  }, [properties, selectedCompanyId])

  const handleCompanyChange = (companyId: string) => {
    setSelectedCompanyId(companyId)
    form.setFieldValue('propertyId', undefined)
  }

  const handleFinish = async (values: any) => {
    if (!lead?.id) return

    const payload: GenerateSaleDTO = {
      saleValue: typeof values.saleValue === 'number' ? values.saleValue : 0,
      propertyId: values.propertyId,
      notes: values.notes,
      name: values.name,
      email: values.email,
      phoneNumber: values.phoneNumber,
      cpf: values.cpf,
      birthDate: values.birthDate ? values.birthDate.toISOString() : undefined,
      civilStatus: values.civilStatus,
      profession: values.profession,
      employer: values.employer,
      monthlyIncome: values.monthlyIncome,
      availableDownPayment: values.availableDownPayment,
      hasDependents: values.hasDependents,
      usesFGTS: values.usesFGTS,
      isFirstProperty: values.isFirstProperty,
    }

    await onSubmit(lead.id, payload)
  }

  const modalTitle = (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
      <span style={{ fontSize: 16, fontWeight: 700 }}>Converter Lead em Cliente</span>
      <Text style={{ fontSize: 12, fontWeight: 400, color: isDark ? '#9da8c8' : '#6b7280' }}>
        Complete o perfil do cliente e finalize a venda em um único passo
      </Text>
    </div>
  )

  const footer = (
    <Space style={{ width: '100%', justifyContent: 'space-between' }}>
      <Space>
        <Button onClick={onCancel} size="large">
          Cancelar
        </Button>
        {currentTab > 0 && (
          <Button onClick={() => setCurrentTab(currentTab - 1)} size="large">
            Anterior
          </Button>
        )}
      </Space>
      {currentTab < 3 ? (
        <Button
          type="primary"
          onClick={() => setCurrentTab(currentTab + 1)}
          size="large"
        >
          Próximo
        </Button>
      ) : (
        <FloatingActionButton
          label="Gerar Venda"
          icon={null}
          alwaysShowLabel
          loading={submitting}
          onClick={() => form.submit()}
          variant="inline"
          style={{ position: 'relative' }}
        />
      )}
    </Space>
  )

  const sectionHeaderStyle: React.CSSProperties = {
    display: 'flex',
    alignItems: 'center',
    gap: 8,
    marginBottom: 12,
  }

  const sectionHeaderTextStyle: React.CSSProperties = {
    fontSize: 12,
    fontWeight: 700,
    letterSpacing: '0.06em',
    textTransform: 'uppercase',
    color: isDark ? '#9da8c8' : '#6b7280',
  }

  return (
    <Modal
      title={modalTitle}
      open={open}
      onCancel={onCancel}
      footer={footer}
      width={800}
      destroyOnClose
      styles={{
        content: {
          background: isDark ? '#0D1126' : '#f9fafc',
          border: isDark ? '1px solid rgba(255,255,255,0.08)' : '1px solid rgba(15,23,42,0.08)',
          boxShadow: isDark ? '0 20px 60px rgba(0,0,0,0.65)' : '0 25px 80px rgba(15,23,42,0.25)',
          borderRadius: 20,
        },
        body: { height: '500px', overflowY: 'auto', paddingRight: 4 },
      }}
    >
      <Form form={form} layout="vertical" onFinish={handleFinish} style={{ marginTop: 12 }}>
        <Steps
          current={currentTab}
          style={{ marginBottom: 32 }}
          items={[
            { title: currentTab === 0 ? 'Imóvel' : '', icon: <House size={18} /> },
            { title: currentTab === 1 ? 'Informações Básicas' : '', icon: <User size={18} /> },
            { title: currentTab === 2 ? 'Perfil Pessoal' : '', icon: <IdentificationCard size={18} /> },
            { title: currentTab === 3 ? 'Perfil Financeiro' : '', icon: <Wallet size={18} /> },
          ]}
        />

        <Tabs
          activeKey={String(currentTab)}
          onChange={(key) => setCurrentTab(Number(key))}
          tabBarStyle={{ display: 'none' }}
        >
          <TabPane key={0}>
            <FormSectionCard
              icon={<House size={18} weight="bold" />}
              title="Dados da Venda"
              color="#1890ff"
            >
              <Form.Item
                label="Valor da Venda"
                name="saleValue"
                rules={[{ required: true, message: 'Valor da venda é obrigatório' }]}
              >
                <InputMoney
                  value={form.getFieldValue('saleValue') || 0}
                  onChange={(val) => form.setFieldValue('saleValue', val)}
                />
              </Form.Item>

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
                  filterOption={(input, option) =>
                    String(option?.children ?? '').toLowerCase().includes(input.toLowerCase())
                  }
                >
                  {companies.map((c) => (
                    <Select.Option key={c.id} value={c.id}>{c.name}</Select.Option>
                  ))}
                </Select>
              </Form.Item>

              <Form.Item
                label="Imóvel"
                name="propertyId"
                rules={[{ required: true, message: 'Selecione o imóvel' }]}
              >
                <Select
                  placeholder="Selecionar imóvel"
                  disabled={!selectedCompanyId}
                  showSearch
                  optionFilterProp="children"
                  filterOption={(input, option) =>
                    String(option?.children ?? '').toLowerCase().includes(input.toLowerCase())
                  }
                >
                  {filteredProperties.map((p) => (
                    <Select.Option key={p.id} value={p.id}>{p.name}</Select.Option>
                  ))}
                </Select>
              </Form.Item>

              <Form.Item label="Observações" name="notes">
                <Input.TextArea
                  rows={4}
                  placeholder="Observações sobre a venda..."
                  style={{ resize: 'vertical' }}
                />
              </Form.Item>
            </FormSectionCard>
          </TabPane>

          <TabPane key={1}>
            <FormSectionCard
              icon={<User size={18} weight="bold" />}
              title="Informações Básicas"
            >
              <Row gutter={16}>
                <Col xs={24}>
                  <Form.Item name="name" label="Nome" rules={[{ required: true, message: 'Informe o nome' }]}>
                    <Input />
                  </Form.Item>
                </Col>
              </Row>
              <Row gutter={16}>
                <Col xs={24} md={12}>
                  <Form.Item name="email" label="E-mail" rules={[{ type: 'email', message: 'E-mail inválido' }]}>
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
          </TabPane>

          <TabPane key={2}>
            <FormSectionCard
              icon={<IdentificationCard size={18} weight="bold" />}
              title="Perfil Pessoal"
            >
              <Row gutter={16}>
                <Col xs={24} md={12}>
                  <Form.Item name="cpf" label="CPF">
                    <Input 
                      placeholder="000.000.000-00" 
                      onChange={(e) => {
                        const formatted = formatCPF(e.target.value)
                        form.setFieldValue('cpf', formatted)
                      }}
                    />
                  </Form.Item>
                </Col>
                <Col xs={24} md={12}>
                  <Form.Item name="birthDate" label="Data de Nascimento">
                    <DatePicker 
                      style={{ width: '100%' }} 
                      format="DD/MM/YYYY"
                    />
                  </Form.Item>
                </Col>
              </Row>
              <Row gutter={16}>
                <Col xs={24} md={12}>
                  <Form.Item name="civilStatus" label="Estado Civil">
                    <Select options={civilStatusOptions} allowClear />
                  </Form.Item>
                </Col>
                <Col xs={24} md={12}>
                  <Form.Item name="profession" label="Profissão">
                    <Input />
                  </Form.Item>
                </Col>
              </Row>
              <Row gutter={16}>
                <Col xs={24} md={12}>
                  <Form.Item name="employer" label="Empresa">
                    <Input />
                  </Form.Item>
                </Col>
              </Row>
            </FormSectionCard>
          </TabPane>

          <TabPane key={3}>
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
          </TabPane>
        </Tabs>
      </Form>
    </Modal>
  )
}

export default LeadConversionModal
