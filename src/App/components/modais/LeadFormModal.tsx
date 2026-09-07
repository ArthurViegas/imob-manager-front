import React, { useEffect, useState, useMemo } from 'react'
import {
  Modal,
  Form,
  Input,
  Select,
  Row,
  Col,
  Typography,
  Checkbox,
  DatePicker,
  Button,
} from 'antd'
import { User as UserIcon, Briefcase, CurrencyDollar, Building, House } from '@phosphor-icons/react'
import dayjs from 'dayjs'
import InputMoney from '../../components/inputs/inputMoney/InputMoney'
import { Lead, LeadStatus } from '../../../types/lead'
import {
  GENDER_OPTIONS,
  AGE_RANGE_OPTIONS,
  CITY_OPTIONS,
  INCOME_RANGE_OPTIONS,
  EMPLOYMENT_TYPE_OPTIONS,
  LEAD_ORIGIN_OPTIONS,
  PRIORITY_OPTIONS,
  CCA_OPTIONS,
} from '../../../constants/leadConstants'
import { updateLeadAnalysis, UpdateLeadAnalysisDTO, updateLead, assignBroker } from '../../../services/leadService'
import { getCompanies, type Company } from '../../../services/companyService'
import { getProperties, type Property } from '../../../services/propertyService'
import { getUsers } from '../../../services/userService'
import { useUiFeedback } from '../../../hooks/useUiFeedback'
import { useThemeMode } from '../../../contexts/ThemeContext'
import { useAuth } from '../../../contexts/AuthContext'
import type { User } from '../../../types/auth'
import { ProfileType } from '../../../types/auth'
import FormSectionCard from '../forms/FormSectionCard'

const { Text } = Typography

interface Props {
  open: boolean
  onCancel: () => void
  onSaved?: (lead: Lead) => void
  initialValues?: Lead
}

const LeadFormModal: React.FC<Props> = ({ open, onCancel, onSaved, initialValues }) => {
  const ui = useUiFeedback()
  const { mode } = useThemeMode()
  const { user } = useAuth()
  const [form] = Form.useForm()
  const [loading, setLoading] = React.useState(false)
  const [companies, setCompanies] = useState<Company[]>([])
  const [properties, setProperties] = useState<Property[]>([])
  const [selectedCompanyId, setSelectedCompanyId] = useState<string | null>(null)
  const [brokers, setBrokers] = useState<User[]>([])
  const [draftBrokerId, setDraftBrokerId] = useState<string | undefined>()

  const isAdmin = user?.profileType === ProfileType.ADMIN
  // Sensitive contact/personal fields are disabled when the API masked them
  // (lead not accepted by the current broker). The API also rejects writes (403).
  const contactRestricted = !isAdmin && initialValues?.contactInfoRestricted === true

  const formInitialValues = useMemo(() => {
    if (!initialValues) return {}
    return {
      name: initialValues.name,
      email: initialValues.email,
      phoneNumber: initialValues.phoneNumber,
      gender: initialValues.gender,
      ageRange: initialValues.ageRange,
      city: initialValues.city,
      incomeRange: initialValues.incomeRange,
      employmentType: initialValues.employmentType,
      leadOrigin: initialValues.leadOrigin,
      priority: initialValues.priority,
      vgv: initialValues.vgv,
      analysisNotes: initialValues.analysisNotes,
      builderName: initialValues.builderName,
      projectName: initialValues.projectName,
      visitScheduled: initialValues.visitScheduled || false,
      visitDate: initialValues.visitDate ? dayjs(initialValues.visitDate) : undefined,
      leadReceivedDate: initialValues.leadReceivedDate ? dayjs(initialValues.leadReceivedDate) : undefined,
    }
  }, [initialValues])

  const filteredProperties = useMemo(() => {
    if (!selectedCompanyId) return []
    return properties.filter((p) => String(p.companyId) === String(selectedCompanyId))
  }, [properties, selectedCompanyId])

  useEffect(() => {
    if (open && initialValues) {
      form.resetFields()
      form.setFieldsValue({
        name: initialValues.name,
        email: initialValues.email,
        phoneNumber: initialValues.phoneNumber,
        gender: initialValues.gender,
        ageRange: initialValues.ageRange,
        city: initialValues.city,
        incomeRange: initialValues.incomeRange,
        employmentType: initialValues.employmentType,
        leadOrigin: initialValues.leadOrigin,
        priority: initialValues.priority,
        vgv: initialValues.vgv,
        analysisNotes: initialValues.analysisNotes,
        builderName: initialValues.builderName,
        projectName: initialValues.projectName,
        cca: initialValues.cca,
        visitScheduled: initialValues.visitScheduled || false,
        visitDate: initialValues.visitDate ? dayjs(initialValues.visitDate) : undefined,
        leadReceivedDate: initialValues.leadReceivedDate ? dayjs(initialValues.leadReceivedDate) : undefined,
      })
      setDraftBrokerId(initialValues.assignedBrokerId)
    }
  }, [open, initialValues, form])

  // Pre-select company when companies are loaded
  useEffect(() => {
    if (open && initialValues && companies.length > 0 && initialValues.builderName) {
      const company = companies.find(c => c.name === initialValues.builderName)
      if (company) {
        setSelectedCompanyId(company.id)
      }
    }
  }, [open, initialValues, companies])

  useEffect(() => {
    if (open) {
      loadCompaniesAndProperties()
      if (isAdmin) {
        loadBrokers()
      }
    }
  }, [open, isAdmin])

  const loadCompaniesAndProperties = async () => {
    try {
      const [companiesData, propertiesData] = await Promise.all([
        getCompanies(),
        getProperties(),
      ])
      setCompanies(companiesData)
      setProperties(propertiesData)
    } catch (error) {
      console.error('Error loading companies and properties:', error)
    }
  }

  const loadBrokers = async () => {
    try {
      const users = await getUsers()
      const brokerUsers = users.filter(u => u.profileType === ProfileType.BROKER || u.profileType === ProfileType.ADMIN)
      setBrokers(brokerUsers)
    } catch (error) {
      console.error('Error loading brokers:', error)
    }
  }

  const handleCompanyChange = (companyName: string) => {
    const company = companies.find(c => c.name === companyName)
    setSelectedCompanyId(company?.id || null)
    form.setFieldValue('projectName', undefined)
  }

  const handleSave = async () => {
    try {
      const values = await form.validateFields()
      setLoading(true)

      if (!initialValues?.id) {
        throw new Error('Lead ID is required')
      }

      // Update basic lead fields
      await updateLead(initialValues.id, {
        name: values.name,
        email: values.email,
        phoneNumber: values.phoneNumber,
        active: initialValues.active,
        assignedBrokerId: initialValues.assignedBrokerId,
        customerId: initialValues.customerId,
        saleId: initialValues.saleId,
        organizationId: initialValues.organizationId,
        source: initialValues.source,
        status: initialValues.status,
        visitScheduled: initialValues.visitScheduled,
        pipelineStageId: initialValues.pipelineStageId,
        isLost: initialValues.isLost,
        lostAt: initialValues.lostAt,
      })

      // Update analysis fields
      const analysisPayload: UpdateLeadAnalysisDTO = {
        gender: values.gender,
        ageRange: values.ageRange,
        city: values.city,
        incomeRange: values.incomeRange,
        employmentType: values.employmentType,
        leadOrigin: values.leadOrigin,
        priority: values.priority,
        vgv: values.vgv ? values.vgv.toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 }) : undefined,
        analysisNotes: values.analysisNotes,
        builderName: values.builderName,
        projectName: values.projectName,
        cca: values.cca,
        visitScheduled: values.visitScheduled || false,
        visitDate: values.visitDate ? values.visitDate.toISOString() : undefined,
        leadReceivedDate: values.leadReceivedDate ? values.leadReceivedDate.toISOString() : undefined,
      }

      const updatedLead = await updateLeadAnalysis(initialValues.id, analysisPayload)

      // Handle broker assignment for admin
      if (isAdmin && draftBrokerId !== initialValues.assignedBrokerId) {
        if (draftBrokerId) {
          await assignBroker(initialValues.id, draftBrokerId)
        }
      }

      ui.success('Lead atualizado com sucesso')
      onSaved?.(updatedLead)
      onCancel()
    } catch (error) {
      console.error('Error saving lead:', error)
      ui.error('Erro ao salvar lead')
    } finally {
      setLoading(false)
    }
  }

  return (
    <Modal
      title="Editar Lead"
      open={open}
      onCancel={onCancel}
      width={800}
      destroyOnClose
      footer={[
        <Button key="cancel" onClick={onCancel}>
          Cancelar
        </Button>,
        <Button key="submit" type="primary" loading={loading} onClick={handleSave} disabled={contactRestricted} title={contactRestricted ? 'Dados de contato restritos até o aceite do lead' : undefined}>
          Salvar
        </Button>,
      ]}
      style={{ maxHeight: '90vh' }}
      styles={{ body: { maxHeight: 'calc(90vh - 120px)', overflowY: 'auto' } }}
    >
      {contactRestricted && (
        <div style={{ marginBottom: 16, padding: '8px 12px', borderRadius: 8, background: 'rgba(250, 173, 20, 0.12)', border: '1px solid rgba(250, 173, 20, 0.35)', fontSize: 13 }}>
          Dados de contato restritos até o aceite do lead.
        </div>
      )}
      <Form
        key={initialValues?.id}
        form={form}
        layout="vertical"
        autoComplete="off"
        initialValues={formInitialValues}
      >
        <FormSectionCard
          icon={<UserIcon size={16} />}
          title="Informações Pessoais"
          color="#FF7A18"
        >
          <Row gutter={16}>
            <Col span={24}>
              <Form.Item name="name" label="Nome" rules={[{ required: true, message: 'Nome é obrigatório' }]}>
                <Input placeholder="Nome completo" />
              </Form.Item>
            </Col>
          </Row>

          <Row gutter={16}>
            <Col xs={24} md={12}>
              <Form.Item name="phoneNumber" label="Telefone">
                <Input placeholder="(00) 00000-0000" disabled={contactRestricted} />
              </Form.Item>
            </Col>
            <Col xs={24} md={12}>
              <Form.Item name="email" label="E-mail" rules={[{ type: 'email', message: 'E-mail inválido' }]}>
                <Input placeholder="email@exemplo.com" disabled={contactRestricted} />
              </Form.Item>
            </Col>
          </Row>

          <Row gutter={16}>
            <Col xs={24} md={12}>
              <Form.Item name="gender" label="Gênero">
                <Select placeholder="Selecione" allowClear disabled={contactRestricted}>
                  {GENDER_OPTIONS.map((option) => (
                    <Select.Option key={option.value} value={option.value}>
                      {option.label}
                    </Select.Option>
                  ))}
                </Select>
              </Form.Item>
            </Col>
            <Col xs={24} md={12}>
              <Form.Item name="ageRange" label="Faixa Etária">
                <Select placeholder="Selecione" allowClear disabled={contactRestricted}>
                  {AGE_RANGE_OPTIONS.map((option) => (
                    <Select.Option key={option.value} value={option.value}>
                      {option.label}
                    </Select.Option>
                  ))}
                </Select>
              </Form.Item>
            </Col>
          </Row>

          <Row gutter={16}>
            <Col xs={24} md={12}>
              <Form.Item name="city" label="Cidade">
                <Select placeholder="Selecione" allowClear disabled={contactRestricted}>
                  {CITY_OPTIONS.map((option) => (
                    <Select.Option key={option.value} value={option.value}>
                      {option.label}
                    </Select.Option>
                  ))}
                </Select>
              </Form.Item>
            </Col>
          </Row>
        </FormSectionCard>

        {isAdmin && (
          <FormSectionCard
            icon={<UserIcon size={16} />}
            title="Corretor Responsável"
            color="#1890FF"
          >
            <Row gutter={16}>
              <Col xs={24} md={12}>
                <Form.Item label="Corretor">
                  <Select
                    placeholder={draftBrokerId ? undefined : 'Selecione um corretor'}
                    onChange={setDraftBrokerId}
                    value={draftBrokerId}
                    showSearch
                    optionLabelProp="label"
                    allowClear
                    filterOption={(input, option) =>
                      String(option?.label ?? '').toLowerCase().includes(input.toLowerCase())
                    }
                  >
                    {brokers.map((broker) => (
                      <Select.Option key={broker.id} value={broker.id} label={broker.name}>
                        {broker.name}
                      </Select.Option>
                    ))}
                  </Select>
                </Form.Item>
              </Col>
            </Row>
          </FormSectionCard>
        )}

        <FormSectionCard
          icon={<CurrencyDollar size={16} />}
          title="Informações Financeiras"
          color="#52C41A"
        >
          <Row gutter={16}>
            <Col xs={24} md={12}>
              <Form.Item name="incomeRange" label="Renda">
                <Select placeholder="Selecione" allowClear disabled={contactRestricted}>
                  {INCOME_RANGE_OPTIONS.map((option) => (
                    <Select.Option key={option.value} value={option.value}>
                      {option.label}
                    </Select.Option>
                  ))}
                </Select>
              </Form.Item>
            </Col>
            <Col xs={24} md={12}>
              <Form.Item name="employmentType" label="Tipo de Emprego">
                <Select placeholder="Selecione" allowClear disabled={contactRestricted}>
                  {EMPLOYMENT_TYPE_OPTIONS.map((option) => (
                    <Select.Option key={option.value} value={option.value}>
                      {option.label}
                    </Select.Option>
                  ))}
                </Select>
              </Form.Item>
            </Col>
          </Row>
        </FormSectionCard>

        <FormSectionCard
          icon={<Briefcase size={16} />}
          title="Origem e Análise"
          color="#722ED1"
        >
          <Row gutter={16}>
            <Col xs={24} md={12}>
              <Form.Item name="leadOrigin" label="Origem do Lead">
                <Select placeholder="Selecione" allowClear>
                  {LEAD_ORIGIN_OPTIONS.map((option) => (
                    <Select.Option key={option.value} value={option.value}>
                      {option.label}
                    </Select.Option>
                  ))}
                </Select>
              </Form.Item>
            </Col>
            <Col xs={24} md={12}>
              <Form.Item name="priority" label="Prioridade">
                <Select placeholder="Selecione" allowClear>
                  {PRIORITY_OPTIONS.map((option) => (
                    <Select.Option key={option.value} value={option.value}>
                      {option.label}
                    </Select.Option>
                  ))}
                </Select>
              </Form.Item>
            </Col>
          </Row>

          <Row gutter={16}>
            <Col xs={24} md={12}>
              <Form.Item name="cca" label="CCA">
                <Select placeholder="Selecione" allowClear>
                  {CCA_OPTIONS.map((option) => (
                    <Select.Option key={option.value} value={option.value}>
                      {option.label}
                    </Select.Option>
                  ))}
                </Select>
              </Form.Item>
            </Col>
          </Row>

          <Row gutter={16}>
            <Col span={24}>
              <Form.Item name="analysisNotes" label="Observações">
                <Input.TextArea rows={3} placeholder="Observações sobre a análise" disabled={contactRestricted} />
              </Form.Item>
            </Col>
          </Row>
        </FormSectionCard>

        <FormSectionCard
          icon={<Building size={16} />}
          title="Informações do Empreendimento"
          color="#FA8C16"
        >
          <Row gutter={16}>
            <Col xs={24} md={12}>
              <Form.Item name="builderName" label="Construtora">
                <Select
                  placeholder="Selecione"
                  allowClear
                  showSearch
                  onChange={handleCompanyChange}
                >
                  {companies.map((company) => (
                    <Select.Option key={company.id} value={company.name}>
                      {company.name}
                    </Select.Option>
                  ))}
                </Select>
              </Form.Item>
            </Col>
            <Col xs={24} md={12}>
              <Form.Item name="projectName" label="Empreendimento">
                <Select placeholder="Selecione" allowClear showSearch>
                  <Select.Option value="A definir">A definir</Select.Option>
                  {filteredProperties.map((property) => (
                    <Select.Option key={property.id} value={property.name}>
                      {property.name}
                    </Select.Option>
                  ))}
                </Select>
              </Form.Item>
            </Col>
          </Row>

          <Row gutter={16}>
            <Col xs={24} md={12}>
              <Form.Item name="vgv" label="VGV">
                <InputMoney />
              </Form.Item>
            </Col>
          </Row>
        </FormSectionCard>

        <FormSectionCard
          icon={<House size={16} />}
          title="Visita"
          color="#1890FF"
        >
          <Row gutter={16}>
            <Col xs={24} md={12}>
              <Form.Item name="visitScheduled" valuePropName="checked">
                <Checkbox>Visita Agendada</Checkbox>
              </Form.Item>
            </Col>
          </Row>

          <Row gutter={16}>
            <Col xs={24} md={12}>
              <Form.Item name="visitDate" label="Data da Visita">
                <DatePicker format="DD/MM/YYYY" placeholder="Selecione" style={{ width: '100%' }} />
              </Form.Item>
            </Col>
            <Col xs={24} md={12}>
              <Form.Item name="leadReceivedDate" label="Data que Recebeu o Lead">
                <DatePicker format="DD/MM/YYYY" placeholder="Selecione" style={{ width: '100%' }} />
              </Form.Item>
            </Col>
          </Row>
        </FormSectionCard>
      </Form>
    </Modal>
  )
}

export default LeadFormModal
