import React, { useEffect } from 'react'
import {
  Modal,
  Form,
  Input,
  Select,
  Row,
  Col,
  Divider,
  Typography,
  Checkbox,
  DatePicker,
  Button,
  Space,
} from 'antd'
import dayjs from 'dayjs'
import { Lead } from '../../../types/lead'
import {
  GENDER_OPTIONS,
  AGE_RANGE_OPTIONS,
  CITY_OPTIONS,
  INCOME_RANGE_OPTIONS,
  EMPLOYMENT_TYPE_OPTIONS,
  LEAD_ORIGIN_OPTIONS,
  PRIORITY_OPTIONS,
  ANALYSIS_STATUS_OPTIONS,
  BUILDER_NAME_OPTIONS,
} from '../../../constants/leadConstants'
import { updateLeadAnalysis, UpdateLeadAnalysisDTO } from '../../../services/leadService'
import { useUiFeedback } from '../../../hooks/useUiFeedback'
import { useThemeMode } from '../../../contexts/ThemeContext'

const { Text } = Typography

interface Props {
  open: boolean
  onCancel: () => void
  onSaved?: (lead: Lead) => void
  initialValues?: Lead
}

const renderSectionLabel = (label: React.ReactNode, color: string) => (
  <Text
    style={{
      fontSize: 11,
      fontWeight: 700,
      letterSpacing: '0.08em',
      textTransform: 'uppercase',
      color,
    }}
  >
    {label}
  </Text>
)

const LeadAnalysisModal: React.FC<Props> = ({ open, onCancel, onSaved, initialValues }) => {
  const ui = useUiFeedback()
  const { mode } = useThemeMode()
  const isDark = mode === 'dark'
  const sectionColor = isDark ? '#6B7599' : '#8693b1'
  const [form] = Form.useForm()
  const [loading, setLoading] = React.useState(false)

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
        analysisStatus: initialValues.analysisStatus,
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
        analysisStatus: values.analysisStatus,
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
      width={900}
      footer={[
        <Button key="cancel" onClick={onCancel}>
          Cancelar
        </Button>,
        <Button key="submit" type="primary" loading={loading} onClick={handleSave}>
          Salvar
        </Button>,
      ]}
    >
      <Form form={form} layout="vertical" autoComplete="off">
        {/* Personal Information Section */}
        <Divider orientation="left" style={{ marginTop: 0 }}>
          {renderSectionLabel('Informações Pessoais', sectionColor)}
        </Divider>

        <Row gutter={16}>
          <Col xs={24} sm={12}>
            <Form.Item name="gender" label="Gênero">
              <Select placeholder="Selecione o gênero" allowClear>
                {GENDER_OPTIONS.map((option) => (
                  <Select.Option key={option.value} value={option.value}>
                    {option.label}
                  </Select.Option>
                ))}
              </Select>
            </Form.Item>
          </Col>
          <Col xs={24} sm={12}>
            <Form.Item name="ageRange" label="Faixa Etária">
              <Select placeholder="Selecione a faixa etária" allowClear>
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
          <Col xs={24} sm={12}>
            <Form.Item name="city" label="Cidade">
              <Select placeholder="Selecione a cidade" allowClear>
                {CITY_OPTIONS.map((option) => (
                  <Select.Option key={option.value} value={option.value}>
                    {option.label}
                  </Select.Option>
                ))}
              </Select>
            </Form.Item>
          </Col>
        </Row>

        {/* Financial Information Section */}
        <Divider orientation="left">
          {renderSectionLabel('Informações Financeiras', sectionColor)}
        </Divider>

        <Row gutter={16}>
          <Col xs={24} sm={12}>
            <Form.Item name="incomeRange" label="Faixa de Renda">
              <Select placeholder="Selecione a faixa de renda" allowClear>
                {INCOME_RANGE_OPTIONS.map((option) => (
                  <Select.Option key={option.value} value={option.value}>
                    {option.label}
                  </Select.Option>
                ))}
              </Select>
            </Form.Item>
          </Col>
          <Col xs={24} sm={12}>
            <Form.Item name="employmentType" label="Tipo de Atuação">
              <Select placeholder="Selecione o tipo de atuação" allowClear>
                {EMPLOYMENT_TYPE_OPTIONS.map((option) => (
                  <Select.Option key={option.value} value={option.value}>
                    {option.label}
                  </Select.Option>
                ))}
              </Select>
            </Form.Item>
          </Col>
        </Row>

        {/* Origin and Analysis Section */}
        <Divider orientation="left">
          {renderSectionLabel('Origem e Análise', sectionColor)}
        </Divider>

        <Row gutter={16}>
          <Col xs={24} sm={12}>
            <Form.Item name="leadOrigin" label="Origem do Lead">
              <Select placeholder="Selecione a origem" allowClear>
                {LEAD_ORIGIN_OPTIONS.map((option) => (
                  <Select.Option key={option.value} value={option.value}>
                    {option.label}
                  </Select.Option>
                ))}
              </Select>
            </Form.Item>
          </Col>
          <Col xs={24} sm={12}>
            <Form.Item name="priority" label="Prioridade">
              <Select placeholder="Selecione a prioridade" allowClear>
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
          <Col xs={24} sm={12}>
            <Form.Item name="analysisStatus" label="Status da Análise">
              <Select placeholder="Selecione o status" allowClear>
                {ANALYSIS_STATUS_OPTIONS.map((option) => (
                  <Select.Option key={option.value} value={option.value}>
                    {option.label}
                  </Select.Option>
                ))}
              </Select>
            </Form.Item>
          </Col>
          <Col xs={24} sm={12}>
            <Form.Item name="vgv" label="VGV">
              <Input placeholder="Digite o VGV" />
            </Form.Item>
          </Col>
        </Row>

        <Row gutter={16}>
          <Col xs={24}>
            <Form.Item name="analysisNotes" label="Observações da Análise">
              <Input.TextArea rows={3} placeholder="Digite as observações" />
            </Form.Item>
          </Col>
        </Row>

        {/* Property Information Section */}
        <Divider orientation="left">
          {renderSectionLabel('Informações do Imóvel', sectionColor)}
        </Divider>

        <Row gutter={16}>
          <Col xs={24} sm={12}>
            <Form.Item name="builderName" label="Construtora">
              <Select placeholder="Selecione a construtora" allowClear>
                {BUILDER_NAME_OPTIONS.map((option) => (
                  <Select.Option key={option.value} value={option.value}>
                    {option.label}
                  </Select.Option>
                ))}
              </Select>
            </Form.Item>
          </Col>
          <Col xs={24} sm={12}>
            <Form.Item name="projectName" label="Nome do Empreendimento">
              <Input placeholder="Digite o nome do empreendimento" />
            </Form.Item>
          </Col>
        </Row>

        {/* Visit Information Section */}
        <Divider orientation="left">
          {renderSectionLabel('Informações de Visita', sectionColor)}
        </Divider>

        <Row gutter={16}>
          <Col xs={24} sm={12}>
            <Form.Item name="visitScheduled" valuePropName="checked">
              <Checkbox>Visita Agendada</Checkbox>
            </Form.Item>
          </Col>
        </Row>

        <Row gutter={16}>
          <Col xs={24} sm={12}>
            <Form.Item name="visitDate" label="Data da Visita">
              <DatePicker format="DD/MM/YYYY" placeholder="Selecione a data" />
            </Form.Item>
          </Col>
          <Col xs={24} sm={12}>
            <Form.Item name="leadReceivedDate" label="Data que Recebeu o Lead">
              <DatePicker format="DD/MM/YYYY" placeholder="Selecione a data" />
            </Form.Item>
          </Col>
        </Row>
      </Form>
    </Modal>
  )
}

export default LeadAnalysisModal
