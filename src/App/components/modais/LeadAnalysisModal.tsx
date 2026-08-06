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
import { Lead, LeadStatus } from '../../../types/lead'
import {
  GENDER_OPTIONS,
  AGE_RANGE_OPTIONS,
  CITY_OPTIONS,
  INCOME_RANGE_OPTIONS,
  EMPLOYMENT_TYPE_OPTIONS,
  LEAD_ORIGIN_OPTIONS,
  PRIORITY_OPTIONS,
} from '../../../constants/leadConstants'
import { updateLeadAnalysis, UpdateLeadAnalysisDTO } from '../../../services/leadService'
import { getCompanies, type Company } from '../../../services/companyService'
import { getProperties, type Property } from '../../../services/propertyService'
import { useUiFeedback } from '../../../hooks/useUiFeedback'
import { useThemeMode } from '../../../contexts/ThemeContext'
import FormSectionCard from '../forms/FormSectionCard'

const { Text } = Typography

interface Props {
  open: boolean
  onCancel: () => void
  onSaved?: (lead: Lead) => void
  initialValues?: Lead
}

const LeadAnalysisModal: React.FC<Props> = ({ open, onCancel, onSaved, initialValues }) => {
  const ui = useUiFeedback()
  const { mode } = useThemeMode()
  const [form] = Form.useForm()
  const [loading, setLoading] = React.useState(false)
  const [companies, setCompanies] = useState<Company[]>([])
  const [properties, setProperties] = useState<Property[]>([])
  const [selectedCompanyId, setSelectedCompanyId] = useState<string | null>(null)

  const filteredProperties = useMemo(() => {
    if (!selectedCompanyId) return []
    return properties.filter((p) => String(p.companyId) === String(selectedCompanyId))
  }, [properties, selectedCompanyId])

  useEffect(() => {
    if (open && initialValues) {
      form.setFieldsValue({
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
      })
    }
  }, [open, initialValues, form])

  useEffect(() => {
    if (open) {
      loadCompaniesAndProperties()
    }
  }, [open])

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

  const handleCompanyChange = (companyId: string) => {
    setSelectedCompanyId(companyId)
    form.setFieldValue('projectName', undefined)
  }

  const handleSave = async () => {
    try {
      const values = await form.validateFields()
      setLoading(true)

      const payload: UpdateLeadAnalysisDTO = {
        gender: values.gender,
        ageRange: values.ageRange,
        city: values.city,
        incomeRange: values.incomeRange,
        employmentType: values.employmentType,
        leadOrigin: values.leadOrigin,
        priority: values.priority,
        vgv: values.vgv,
        analysisNotes: values.analysisNotes,
        builderName: values.builderName,
        projectName: values.projectName,
        visitScheduled: values.visitScheduled || false,
        visitDate: values.visitDate ? values.visitDate.toISOString() : undefined,
        leadReceivedDate: values.leadReceivedDate ? values.leadReceivedDate.toISOString() : undefined,
      }

      if (!initialValues?.id) {
        throw new Error('Lead ID is required')
      }

      const updatedLead = await updateLeadAnalysis(initialValues.id, payload)
      ui.success('Análise do lead atualizada com sucesso')
      onSaved?.(updatedLead)
      onCancel()
    } catch (error) {
      console.error('Error saving lead analysis:', error)
      ui.error('Erro ao salvar análise do lead')
    } finally {
      setLoading(false)
    }
  }

  return (
    <Modal
      title="Análise do Lead"
      open={open}
      onCancel={onCancel}
      width={800}
      footer={[
        <Button key="cancel" onClick={onCancel}>
          Cancelar
        </Button>,
        <Button key="submit" type="primary" loading={loading} onClick={handleSave}>
          Salvar
        </Button>,
      ]}
      style={{ maxHeight: '90vh' }}
      bodyStyle={{ maxHeight: 'calc(90vh - 120px)', overflowY: 'auto' }}
    >
      <Form form={form} layout="vertical" autoComplete="off">
        <FormSectionCard
          icon={<UserIcon size={16} />}
          title="Informações Pessoais"
          color="#FF7A18"
        >
          <Row gutter={16}>
            <Col xs={24} md={12}>
              <Form.Item name="gender" label="Gênero">
                <Select placeholder="Selecione" allowClear>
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
                <Select placeholder="Selecione" allowClear>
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
                <Select placeholder="Selecione" allowClear>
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

        <FormSectionCard
          icon={<CurrencyDollar size={16} />}
          title="Informações Financeiras"
          color="#52C41A"
        >
          <Row gutter={16}>
            <Col xs={24} md={12}>
              <Form.Item name="incomeRange" label="Renda">
                <Select placeholder="Selecione" allowClear>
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
                <Select placeholder="Selecione" allowClear>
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
              <Form.Item name="vgv" label="VGV">
                <Input placeholder="Digite o VGV" />
              </Form.Item>
            </Col>
          </Row>

          <Row gutter={16}>
            <Col span={24}>
              <Form.Item name="analysisNotes" label="Observações">
                <Input.TextArea rows={3} placeholder="Observações sobre a análise" />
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
                  {filteredProperties.map((property) => (
                    <Select.Option key={property.id} value={property.name}>
                      {property.name}
                    </Select.Option>
                  ))}
                </Select>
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

export default LeadAnalysisModal
