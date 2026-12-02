import React, { useEffect, useState, useMemo, useRef } from 'react'
import {
  Modal,
  Form,
  Input,
  Select,
  Row,
  Col,
  Checkbox,
  DatePicker,
  InputNumber,
  Button,
  Typography,
  Tag,
} from 'antd'
import { User as UserIcon, Briefcase, Building, House } from '@phosphor-icons/react'
import dayjs from 'dayjs'
import InputMoney from '../../components/inputs/inputMoney/InputMoney'
import { Lead } from '../../../types/lead'
import type { LeadBusinessStatus } from '../../../types/leadBusinessStatus'
import {
  GENDER_OPTIONS,
  CITY_OPTIONS,
  EMPLOYMENT_TYPE_OPTIONS,
  LEAD_ORIGIN_OPTIONS,
  CCA_OPTIONS,
} from '../../../constants/leadConstants'
import { updateLeadAnalysis, UpdateLeadAnalysisDTO, updateLead, updateLeadBusinessStatus, assignBroker, createLead, checkLeadDuplicate, discardLead, type LeadDiscardReason } from '../../../services/leadService'
import { getLeadBusinessStatuses } from '../../../services/leadBusinessStatusService'
import { getCompanies, type Company } from '../../../services/companyService'
import { getProperties, type Property } from '../../../services/propertyService'
import { getUsers } from '../../../services/userService'
import { useUiFeedback } from '../../../hooks/useUiFeedback'
import { getBusinessStatusTagColor } from '../../../utils/statusTagColors'
import { useThemeMode } from '../../../contexts/ThemeContext'
import { useAuth } from '../../../contexts/AuthContext'
import type { User } from '../../../types/auth'
import { ProfileType, isAdminEquivalent } from '../../../types/auth'
import type { PipelineStage } from '../../../types/pipelineStage'
import { REQUIRED_STAGE_CODES } from '../../../constants/pipelineConstants'
import FormSectionCard from '../forms/FormSectionCard'
import { parseCurrencyToNumber, toTitleCase } from '../../common/helpers'

interface Props {
  open: boolean
  onCancel: () => void
  onSaved?: (lead: Lead) => void
  onDiscarded?: (lead: Lead) => void
  initialValues?: Lead
  suppressSuccessMessage?: boolean
  availableStages?: PipelineStage[]
  stagesLoading?: boolean
  requireAnalysisEntry?: boolean
}

const LeadFormModal: React.FC<Props> = ({ open, onCancel, onSaved, onDiscarded, initialValues, suppressSuccessMessage = false, availableStages = [], stagesLoading = false, requireAnalysisEntry = false }) => {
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
  const [businessStatuses, setBusinessStatuses] = useState<LeadBusinessStatus[]>([])
  const [businessStatusLoading, setBusinessStatusLoading] = useState(false)
  const [discardReason, setDiscardReason] = useState<LeadDiscardReason | undefined>()
  const [discardNotes, setDiscardNotes] = useState('')
  const [discardSubmitting, setDiscardSubmitting] = useState(false)
  const duplicateDecisionRef = useRef<'same' | 'new' | null>(null)

  const isAdmin = isAdminEquivalent(user?.profileType)
  const isDark = mode === 'dark'
  const isCreate = !initialValues?.id

  useEffect(() => {
    if (open) duplicateDecisionRef.current = null
  }, [open, initialValues?.id])
  const isBrokerOwned = initialValues?.ownershipType === 'Broker' || initialValues?.ownershipType === 2
  const isRegionalMaster = user?.profileType === ProfileType.REGIONAL_MASTER
  const canAssignBroker = isAdmin && (isCreate || !isBrokerOwned || isRegionalMaster)
  const entryStageId = availableStages.find((stage) => stage.requiredStageType?.code === REQUIRED_STAGE_CODES.LeadEntry)?.id
  // Sensitive contact/personal fields are disabled when the API masked them
  // (lead not accepted by the current broker). The API also rejects writes (403).
  const contactRestricted = !isAdmin && initialValues?.contactInfoRestricted === true
  const originAnalysisColumnSpan = isCreate ? 12 : 8
  const currentStageCode = initialValues?.pipelineStage?.requiredStageType?.code
  const selectedStageId = Form.useWatch('pipelineStageId', form)
  const selectedStage = useMemo(
    () => availableStages.find((stage) => stage.id === selectedStageId),
    [availableStages, selectedStageId],
  )
  const selectedStageOrder = selectedStage?.order ?? 0
  const stageOrderFor = (code: string) =>
    availableStages.find((stage) => stage.requiredStageType?.code === code)?.order
  // Qualification is a skippable column: only required when the lead is
  // created directly INTO the qualification stage itself. Creating past it
  // (analysis, closing, signed) does not demand qualification data.
  const requiresQualification = isCreate && selectedStage?.requiredStageType?.code === REQUIRED_STAGE_CODES.Qualification
  // Edit mode always exposes the qualification fields so an existing lead's
  // aptidão can be corrected (e.g. legacy leads that predate the stage gate).
  const showQualificationFields = !isCreate || requiresQualification
  const isCompanySigned = isCreate && selectedStage?.requiredStageType?.code === REQUIRED_STAGE_CODES.CompanySigned
  // Creating straight into the analysis stage (or past it) must demand the
  // same personal data the card-move flow requires via requireAnalysisEntry.
  const requiresAnalysisData = isCreate && selectedStageOrder >= (stageOrderFor(REQUIRED_STAGE_CODES.LeadInAnalysis) ?? Number.MAX_SAFE_INTEGER)
  // Creating at/past the closing stage requires closing data: a scheduled
  // closing (date) or a performed closing. COMPANY_SIGNED requires the
  // performed closing specifically (mirrors the backend stage-entry gate).
  const requiresClosingData = isCreate && selectedStageOrder >= (stageOrderFor(REQUIRED_STAGE_CODES.LeadClosing) ?? Number.MAX_SAFE_INTEGER)
  const closingScheduledChecked = Form.useWatch('closingScheduled', form) === true
  const canDiscardLead =
    !isCreate &&
    !initialValues?.saleId &&
    currentStageCode === REQUIRED_STAGE_CODES.LeadAccepted
  const analysisRequiredRules = (message: string) => (requireAnalysisEntry || requiresAnalysisData ? [{ required: true, message }] : [])

  const formInitialValues = useMemo(() => {
    if (!initialValues) return {}
    return {
      name: initialValues.name,
      email: initialValues.email,
      phoneNumber: initialValues.phoneNumber,
      cpf: initialValues.cpf,
      notes: initialValues.notes,
      gender: initialValues.gender,
      birthDate: initialValues.birthDate ? dayjs(initialValues.birthDate) : undefined,
      city: initialValues.city,
      hasDependents: initialValues.hasDependents,
      monthlyIncome: initialValues.monthlyIncome,
      employmentType: initialValues.employmentType,
      leadOrigin: initialValues.leadOrigin,
      vgv: parseCurrencyToNumber(initialValues.vgv),
      analysisNotes: initialValues.analysisNotes,
      businessStatusId: initialValues.businessStatus?.id,
      builderName: initialValues.builderName,
      projectName: initialValues.projectName,
      visitScheduled: initialValues.visitScheduled || false,
      visitDate: initialValues.visitDate ? dayjs(initialValues.visitDate) : undefined,
      visitDoneAt: initialValues.visitDoneAt ? dayjs(initialValues.visitDoneAt) : undefined,
      closingScheduled: initialValues.closingScheduled || false,
      closingDate: initialValues.closingDate ? dayjs(initialValues.closingDate) : undefined,
      closingDoneAt: initialValues.closingDoneAt ? dayjs(initialValues.closingDoneAt) : undefined,
      isQualified: initialValues.isQualified ?? undefined,
      qualificationReason: initialValues.qualificationReason ?? undefined,
      receivedAt: initialValues.receivedAt ? dayjs(initialValues.receivedAt) : undefined,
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
        cpf: initialValues.cpf,
        notes: initialValues.notes,
        gender: initialValues.gender,
        birthDate: initialValues.birthDate ? dayjs(initialValues.birthDate) : undefined,
        city: initialValues.city,
        hasDependents: initialValues.hasDependents,
        monthlyIncome: initialValues.monthlyIncome,
        employmentType: initialValues.employmentType,
        leadOrigin: initialValues.leadOrigin,
        vgv: parseCurrencyToNumber(initialValues.vgv),
        analysisNotes: initialValues.analysisNotes,
          businessStatusId: initialValues.businessStatus?.id,
        builderName: initialValues.builderName,
        projectName: initialValues.projectName,
        cca: initialValues.cca,
        visitScheduled: initialValues.visitScheduled || false,
        visitDate: initialValues.visitDate ? dayjs(initialValues.visitDate) : undefined,
        visitDoneAt: initialValues.visitDoneAt ? dayjs(initialValues.visitDoneAt) : undefined,
        closingScheduled: initialValues.closingScheduled || false,
        closingDate: initialValues.closingDate ? dayjs(initialValues.closingDate) : undefined,
        closingDoneAt: initialValues.closingDoneAt ? dayjs(initialValues.closingDoneAt) : undefined,
        isQualified: initialValues.isQualified ?? undefined,
        qualificationReason: initialValues.qualificationReason ?? undefined,
        receivedAt: initialValues.receivedAt ? dayjs(initialValues.receivedAt) : undefined,
      })
      setDraftBrokerId(initialValues.assignedBrokerId)
    } else if (open) {
      form.resetFields()
      setDraftBrokerId(undefined)
      setSelectedCompanyId(null)
    }

    setDiscardReason(undefined)
    setDiscardNotes('')
  }, [open, initialValues, form])

  useEffect(() => {
    if (open && isCreate && isAdmin && !draftBrokerId && entryStageId) {
      form.setFieldValue('pipelineStageId', entryStageId)
    }
  }, [open, isCreate, isAdmin, draftBrokerId, entryStageId, form])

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

    if (open && initialValues?.sentToAnalysisAt) {
      setBusinessStatusLoading(true)
      void getLeadBusinessStatuses()
        .then(setBusinessStatuses)
        .catch((error) => console.error('Error loading lead business statuses:', error))
        .finally(() => setBusinessStatusLoading(false))
    } else {
      setBusinessStatuses([])
      setBusinessStatusLoading(false)
    }
  }, [open, isAdmin, initialValues?.id, initialValues?.sentToAnalysisAt])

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
      const brokerUsers = users.filter(u =>
        u.profileType === ProfileType.BROKER ||
        u.profileType === ProfileType.ADMIN ||
        u.profileType === ProfileType.REGIONAL_MASTER)
      setBrokers(brokerUsers)
    } catch (error) {
      console.error('Error loading brokers:', error)
    }
  }

  const renderBrokerSelect = (label: string) => (
    <Form.Item label={label} style={{ marginBottom: 0 }}>
      <Select
        placeholder={draftBrokerId ? undefined : 'Selecione um responsável'}
        onChange={setDraftBrokerId}
        value={draftBrokerId}
        showSearch
        optionLabelProp="label"
        allowClear
        filterOption={(input, option) =>
          String(option?.label ?? '').toLowerCase().includes(input.toLowerCase())
        }
      >
        {brokers
          .filter((broker) => ((broker.profileType === ProfileType.BROKER || (broker.profileType === ProfileType.ADMIN || broker.profileType === ProfileType.REGIONAL_MASTER)) && broker.status) || (!isCreate && broker.id === draftBrokerId))
          .map((broker) => (
            <Select.Option
              key={broker.id}
              value={broker.id}
              label={`${broker.name} · ${(broker.profileType === ProfileType.ADMIN || broker.profileType === ProfileType.REGIONAL_MASTER) ? 'Administrador' : 'Corretor'}`}
            >
              {broker.name} · {(broker.profileType === ProfileType.ADMIN || broker.profileType === ProfileType.REGIONAL_MASTER) ? 'Administrador' : 'Corretor'}
            </Select.Option>
          ))}
      </Select>
    </Form.Item>
  )

  const handleCompanyChange = (companyName: string) => {
    const company = companies.find(c => c.name === companyName)
    setSelectedCompanyId(company?.id || null)
    form.setFieldValue('projectName', undefined)
  }

  const handleDiscard = () => {
    if (!initialValues?.id) return

    if (!discardReason) {
      ui.warning('Selecione um motivo para abandonar o lead.')
      return
    }

    ui.confirm({
      title: 'Confirmar abandono do lead?',
      content: 'O lead ficará indisponível para o atendimento e será enviado para a fila administrativa.',
      okText: 'Abandonar lead',
      okType: 'danger',
      cancelText: 'Cancelar',
      onOk: async () => {
        setDiscardSubmitting(true)
        try {
          const discardedLead = await discardLead(initialValues.id, {
            reason: discardReason,
            notes: discardNotes.trim(),
          })
          ui.success('Lead enviado para a fila administrativa')
          onDiscarded?.(discardedLead)
          onCancel()
        } catch {
          ui.error('Não foi possível abandonar o lead')
        } finally {
          setDiscardSubmitting(false)
        }
      },
    })
  }

  const handleSave = async () => {
    try {
      const values = await form.validateFields()
      if (!initialValues?.id && !duplicateDecisionRef.current) {
        const duplicate = await checkLeadDuplicate({
          phoneNumber: values.phoneNumber,
          email: values.email,
          cpf: values.cpf,
        })
        if (duplicate.hasMatch) {
          ui.confirm({
            title: 'Este contato já possui atendimento',
            content: (
              <div>
                <p>Encontramos um contato existente pelo campo <strong>{duplicate.matchedBy}</strong>.</p>
                <p>Deseja confirmar que é a mesma pessoa e criar um novo atendimento?</p>
                {duplicate.existingCards.slice(0, 3).map((card) => (
                  <div key={card.leadId}>
                    {card.stageName ?? 'Etapa não informada'} · {card.status}
                  </div>
                ))}
              </div>
            ),
            okText: 'Sim, é a mesma pessoa',
            cancelText: 'Não, é outra pessoa',
            onOk: () => {
              duplicateDecisionRef.current = 'same'
              void handleSave()
            },
            onCancel: () => {
              duplicateDecisionRef.current = 'new'
              void handleSave()
            },
          })
          return
        }
      }
      setLoading(true)

      if (!initialValues?.id) {
        const created = await createLead({
          name: values.name,
          phoneNumber: values.phoneNumber,
          cpf: values.cpf,
          forceNewContact: duplicateDecisionRef.current === 'new',
          email: values.email,
          leadOrigin: values.leadOrigin,
          pipelineStageId: values.pipelineStageId,
          notes: values.notes,
          assignedBrokerId: isAdmin ? draftBrokerId : undefined,
          gender: values.gender,
          birthDate: values.birthDate ? values.birthDate.toISOString() : undefined,
          city: values.city,
          hasDependents: values.hasDependents,
          monthlyIncome: values.monthlyIncome,
          employmentType: values.employmentType,
          vgv: values.vgv ? values.vgv.toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 }) : undefined,
          analysisNotes: values.analysisNotes,
          isQualified: values.isQualified,
          qualificationReason: values.qualificationReason,
          builderName: values.builderName,
          projectName: values.projectName,
          cca: values.cca,
          visitScheduled: values.visitScheduled || false,
          visitDate: values.visitDate ? values.visitDate.toISOString() : undefined,
          visitDoneAt: values.visitDoneAt ? values.visitDoneAt.toISOString() : undefined,
          closingScheduled: values.closingScheduled || false,
          closingDate: values.closingDate ? values.closingDate.toISOString() : undefined,
          closingDoneAt: values.closingDoneAt ? values.closingDoneAt.toISOString() : undefined,
          receivedAt: values.receivedAt ? values.receivedAt.toISOString() : undefined,
          ...(isCompanySigned
            ? {
                sale: {
                  saleValue: values.vgv,
                  propertyId: filteredProperties.find((property) => property.name === values.projectName)?.id,
                  notes: values.saleNotes,
                  propertyCommissionPercent: values.propertyCommissionPercent,
                  brokerCommissionPercent: values.brokerCommissionPercent,
                  vgv: values.saleVgv || undefined,
                  saleDate: values.saleDate ? values.saleDate.toISOString() : undefined,
                  commissionDate: values.commissionDate ? values.commissionDate.toISOString() : undefined,
                },
              }
            : {}),
        })

        ui.success('Lead criado com sucesso')
        onSaved?.(created)
        onCancel()
        return
      }

      // Update basic lead fields. The PUT replaces the whole entity server-side,
      // so spread initialValues to avoid wiping fields not present in the payload.
      await updateLead(initialValues.id, {
        ...initialValues,
        name: values.name,
        email: values.email,
          phoneNumber: values.phoneNumber,
          cpf: values.cpf,
        notes: values.notes,
        isQualified: values.isQualified,
        qualificationReason: values.isQualified === false ? values.qualificationReason : undefined,
        receivedAt: values.receivedAt ? values.receivedAt.toISOString() : undefined,
      })

      // Update analysis fields
      const analysisPayload: UpdateLeadAnalysisDTO = {
        gender: values.gender,
        birthDate: values.birthDate ? values.birthDate.toISOString() : undefined,
        city: values.city,
        hasDependents: values.hasDependents,
        monthlyIncome: values.monthlyIncome,
        employmentType: values.employmentType,
        leadOrigin: values.leadOrigin,
        vgv: values.vgv ? values.vgv.toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 }) : undefined,
        analysisNotes: values.analysisNotes,
        builderName: values.builderName,
        projectName: values.projectName,
        cca: values.cca,
        visitScheduled: values.visitScheduled || false,
        visitDate: values.visitDate ? values.visitDate.toISOString() : undefined,
        visitDoneAt: values.visitDoneAt ? values.visitDoneAt.toISOString() : undefined,
        closingScheduled: values.closingScheduled || false,
        closingDate: values.closingDate ? values.closingDate.toISOString() : undefined,
        closingDoneAt: values.closingDoneAt ? values.closingDoneAt.toISOString() : undefined,
      }

      let updatedLead = await updateLeadAnalysis(initialValues.id, analysisPayload)

      // Handle broker assignment for admin
      if (isAdmin && draftBrokerId !== initialValues.assignedBrokerId) {
        if (draftBrokerId) {
          updatedLead = await assignBroker(initialValues.id, draftBrokerId)
        }
      }

      if (values.businessStatusId && values.businessStatusId !== initialValues.businessStatus?.id) {
        try {
          updatedLead = await updateLeadBusinessStatus(initialValues.id, values.businessStatusId)
        } catch {
          ui.error('Lead atualizado, mas não foi possível atualizar o status. Reabra o modal para tentar novamente.')
          onSaved?.(updatedLead)
          onCancel()
          return
        }
      }

      if (!suppressSuccessMessage) {
        ui.success('Lead atualizado com sucesso')
      }
      onSaved?.(updatedLead)
      onCancel()
    } catch (error) {
      if ((error as { errorFields?: unknown[] })?.errorFields) {
        return
      }
      console.error('Error saving lead:', error)
      const backendMessage =
        (error as { response?: { data?: { message?: string } } })?.response?.data?.message
      ui.error(backendMessage || 'Erro ao salvar lead')
    } finally {
      setLoading(false)
    }
  }

  return (
    <Modal
      title={isCreate ? 'Novo Lead' : 'Editar Lead'}
      open={open}
      onCancel={onCancel}
      width={800}
      destroyOnClose
      footer={[
        <Button key="cancel" onClick={onCancel}>
          Cancelar
        </Button>,
        <Button key="submit" type="primary" loading={loading} onClick={handleSave} disabled={contactRestricted} title={contactRestricted ? 'Dados de contato restritos até o aceite do lead' : undefined}>
          {isCreate ? 'Criar' : 'Salvar'}
        </Button>,
      ]}
      style={{ maxHeight: '90vh' }}
      styles={{
        content: {
          background: isDark ? '#0D1126' : '#f9fafc',
          border: isDark ? '1px solid rgba(255,255,255,0.08)' : '1px solid rgba(15,23,42,0.08)',
          boxShadow: isDark ? '0 20px 60px rgba(0,0,0,0.65)' : '0 25px 80px rgba(15,23,42,0.25)',
          borderRadius: 20,
        },
        body: { maxHeight: 'calc(90vh - 120px)', overflowY: 'auto' },
      }}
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
        {isCreate && (
          <FormSectionCard
            icon={<UserIcon size={16} />}
            title="Dados de Entrada"
            color="#FF7A18"
          >
            <Row gutter={16}>
              <Col xs={24} md={6}>
                <Form.Item name="name" label="Nome" rules={[{ required: true, whitespace: true, message: 'Nome é obrigatório' }]}>
                  <Input placeholder="Nome completo" />
                </Form.Item>
              </Col>
              <Col xs={24} md={6}>
                <Form.Item name="phoneNumber" label="Telefone" rules={requiresAnalysisData ? [{ required: true, whitespace: true, message: 'Telefone é obrigatório' }] : []}>
                  <Input placeholder="(00) 00000-0000" />
                </Form.Item>
              </Col>
              <Col xs={24} md={6}>
                <Form.Item name="cpf" label="CPF">
                  <Input placeholder="000.000.000-00" />
                </Form.Item>
              </Col>
              <Col xs={24} md={6}>
                <Form.Item
                  name="receivedAt"
                  label="Data de recebimento do lead"
                  rules={[{ required: true, message: 'Informe a data de recebimento do lead' }]}
                >
                  <DatePicker style={{ width: '100%' }} format="DD/MM/YYYY" />
                </Form.Item>
              </Col>
            </Row>

            <Row gutter={16}>
              {canAssignBroker && (
                <Col xs={24} md={8}>
                  {renderBrokerSelect('Corretor Responsável')}
                </Col>
              )}
              <Col xs={24} md={canAssignBroker ? 8 : 12}>
                <Form.Item name="leadOrigin" label="Origem do Lead" rules={[{ required: true, message: 'Origem do lead é obrigatória' }]}>
                  <Select placeholder="Selecione a origem">
                    {LEAD_ORIGIN_OPTIONS.map((option) => (
                      <Select.Option key={option.value} value={option.value} disabled={option.disabled}>
                        {option.label}
                      </Select.Option>
                    ))}
                  </Select>
                </Form.Item>
              </Col>
              <Col xs={24} md={canAssignBroker ? 8 : 12}>
                <Form.Item
                  name="pipelineStageId"
                  label="Etapa que entra"
                  rules={[{ required: true, message: 'Selecione a etapa inicial' }]}
                  extra={isAdmin && !draftBrokerId ? 'Sem corretor atribuído, o lead inicia em Entrada.' : undefined}
                >
                  <Select
                    placeholder="Selecione a etapa"
                    disabled={isAdmin && !draftBrokerId}
                    loading={stagesLoading}
                    notFoundContent={stagesLoading ? 'Carregando etapas...' : 'Nenhuma etapa disponível'}
                  >
                    {availableStages.map((stage) => (
                      <Select.Option key={stage.id} value={stage.id}>
                        {toTitleCase(stage.name)}
                      </Select.Option>
                    ))}
                  </Select>
                </Form.Item>
              </Col>
            </Row>
            {!isAdmin && (
              <div style={{ marginBottom: 0, padding: '8px 12px', borderRadius: 8, background: 'rgba(24, 144, 255, 0.08)', border: '1px solid rgba(24, 144, 255, 0.25)', fontSize: 13 }}>
                O lead será criado e atribuído a você.
              </div>
            )}
          </FormSectionCard>
        )}

        {!isCreate && (
          <Row gutter={16}>
            <Col xs={24} md={12}>
              <Form.Item
                name="receivedAt"
                label="Data de recebimento do lead"
                rules={[{ required: true, message: 'Informe a data de recebimento do lead' }]}
              >
                <DatePicker style={{ width: '100%' }} format="DD/MM/YYYY" />
              </Form.Item>
            </Col>
          </Row>
        )}

        <FormSectionCard
          icon={<UserIcon size={16} />}
          title="Informações Pessoais"
          color="#FF7A18"
        >
          {!isCreate && (
            <Row gutter={16}>
              <Col xs={24} md={12}>
                <Form.Item name="name" label="Nome" rules={[{ required: true, message: 'Nome é obrigatório' }]}>
                  <Input placeholder="Nome completo" />
                </Form.Item>
              </Col>
              <Col xs={24} md={12}>
                <Form.Item name="phoneNumber" label="Telefone" rules={requireAnalysisEntry || requiresAnalysisData ? [{ required: true, whitespace: true, message: 'Telefone é obrigatório' }] : []}>
                  <Input placeholder="(00) 00000-0000" disabled={contactRestricted} />
                </Form.Item>
              </Col>
              <Col xs={24} md={12}>
                <Form.Item name="cpf" label="CPF">
                  <Input placeholder="000.000.000-00" disabled={contactRestricted} />
                </Form.Item>
              </Col>
            </Row>
          )}

          <Row gutter={16}>
            <Col xs={24} md={12}>
              <Form.Item name="email" label="E-mail" rules={[{ type: 'email', message: 'E-mail inválido' }]}>
                <Input placeholder="email@exemplo.com" disabled={contactRestricted} />
              </Form.Item>
            </Col>
            <Col xs={24} md={12}>
              <Form.Item name="gender" label="Gênero" rules={analysisRequiredRules('Gênero é obrigatório')}>
                <Select placeholder="Selecione" allowClear disabled={contactRestricted}>
                  {GENDER_OPTIONS.map((option) => (
                    <Select.Option key={option.value} value={option.value}>
                      {option.label}
                    </Select.Option>
                  ))}
                </Select>
              </Form.Item>
            </Col>
          </Row>

          <Row gutter={16}>
            <Col xs={24} md={8}>
              <Form.Item name="birthDate" label="Data de nascimento" style={{ marginBottom: 0 }} rules={analysisRequiredRules('Data de nascimento é obrigatória')}>
                <DatePicker
                  format="DD/MM/YYYY"
                  placeholder="Selecione"
                  disabled={contactRestricted}
                  disabledDate={(current) => current.isAfter(dayjs(), 'day')}
                  style={{ width: '100%' }}
                />
              </Form.Item>
            </Col>
            <Col xs={24} md={8}>
              <Form.Item name="city" label="Cidade de interesse" rules={analysisRequiredRules('Cidade de interesse é obrigatória')}>
                <Select placeholder="Selecione" allowClear disabled={contactRestricted}>
                  {CITY_OPTIONS.map((option) => (
                    <Select.Option key={option.value} value={option.value}>
                      {option.label}
                    </Select.Option>
                  ))}
                </Select>
              </Form.Item>
            </Col>
            <Col xs={24} md={8}>
              <Form.Item name="hasDependents" label="Possui dependentes">
                <Select placeholder="Selecione" allowClear disabled={contactRestricted}>
                  <Select.Option value={true}>Sim</Select.Option>
                  <Select.Option value={false}>Não</Select.Option>
                </Select>
              </Form.Item>
            </Col>
          </Row>

          <Row gutter={16}>
            <Col xs={24} md={12}>
              <Form.Item name="monthlyIncome" label="Renda mensal" rules={analysisRequiredRules('Renda mensal é obrigatória')}>
                <InputMoney disabled={contactRestricted} />
              </Form.Item>
            </Col>
            <Col xs={24} md={12}>
              <Form.Item name="employmentType" label="Tipo de Emprego" rules={analysisRequiredRules('Tipo de emprego é obrigatório')}>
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

          <Row gutter={16}>
            <Col span={24}>
              <Form.Item name="notes" label="Observações do Lead" style={{ marginBottom: 0 }}>
                <Input.TextArea rows={2} placeholder="Anotações gerais sobre o lead" disabled={contactRestricted} />
              </Form.Item>
            </Col>
          </Row>
        </FormSectionCard>

        {canAssignBroker && !isCreate && (
          <FormSectionCard
            icon={<UserIcon size={16} />}
            title="Corretor Responsável"
            color="#1890FF"
          >
            <Row gutter={16}>
              <Col xs={24} md={12}>
                {renderBrokerSelect('Corretor')}
              </Col>
            </Row>
          </FormSectionCard>
        )}

        {!isCreate && initialValues?.sentToAnalysisAt && (
          <FormSectionCard
            icon={<House size={16} />}
            title="Informações Adicionais"
            color="#1890FF"
          >
            <Row gutter={16}>
              <Col xs={24} md={8}>
                <Form.Item name="businessStatusId" label="Status" style={{ marginBottom: 0 }}>
                  <Select
                    placeholder="Selecione o status"
                    loading={businessStatusLoading}
                    disabled={contactRestricted || businessStatusLoading || businessStatuses.length === 0}
                    showSearch
                    optionFilterProp="label"
                  >
                    {businessStatuses.map((status) => (
                      <Select.Option key={status.id} value={status.id} label={`${status.order} - ${status.name}`}>
                        <Tag color={getBusinessStatusTagColor(status.order)} style={{ margin: 0 }}>
                          {status.order} - {status.name}
                        </Tag>
                      </Select.Option>
                    ))}
                  </Select>
                </Form.Item>
              </Col>
            </Row>
          </FormSectionCard>
        )}

        <FormSectionCard
          icon={<Briefcase size={16} />}
          title="Origem e Análise"
          color="#722ED1"
          style={{ marginBottom: 0 }}
        >
          <Row gutter={16}>
            {!isCreate && (
              <Col xs={24} md={originAnalysisColumnSpan}>
                <Form.Item name="leadOrigin" label="Origem do Lead" style={{ marginBottom: 0 }} rules={analysisRequiredRules('Origem do lead é obrigatória')}>
                  <Select placeholder="Selecione" allowClear>
                    {LEAD_ORIGIN_OPTIONS.map((option) => (
                      <Select.Option key={option.value} value={option.value} disabled={option.disabled}>
                        {option.label}
                      </Select.Option>
                    ))}
                  </Select>
                </Form.Item>
              </Col>
            )}
            <Col xs={24} md={originAnalysisColumnSpan}>
              <Form.Item name="cca" label="CCA" style={{ marginBottom: 0 }} rules={analysisRequiredRules('CCA é obrigatório')}>
                <Select placeholder="Selecione" allowClear>
                  {CCA_OPTIONS.map((option) => (
                    <Select.Option key={option.value} value={option.value}>
                      {option.label}
                    </Select.Option>
                  ))}
                </Select>
              </Form.Item>
            </Col>
            {showQualificationFields && (
              <Col xs={24} md={originAnalysisColumnSpan}>
                <Form.Item
                  name="isQualified"
                  label="Lead qualificado?"
                  rules={requiresQualification ? [{ required: true, message: 'Informe se o lead foi qualificado' }] : []}
                  style={{ marginBottom: 0 }}
                >
                  <Select placeholder="Selecione" options={[{ value: true, label: 'Sim' }, { value: false, label: 'Não' }]} />
                </Form.Item>
              </Col>
            )}
            {showQualificationFields && (
              <Col xs={24} md={originAnalysisColumnSpan}>
                <Form.Item
                  name="qualificationReason"
                  label="Motivo da qualificação"
                  dependencies={['isQualified']}
                  rules={[({ getFieldValue }) => ({
                    required: getFieldValue('isQualified') === false,
                    message: 'Informe o motivo da qualificação negativa',
                  })]}
                  style={{ marginBottom: 0 }}
                >
                  <Input placeholder="Informe o motivo" />
                </Form.Item>
              </Col>
            )}
            <Col xs={24} md={originAnalysisColumnSpan}>
              <Form.Item name="analysisNotes" label="Observações da análise" style={{ marginBottom: 0 }}>
                <Input.TextArea rows={2} placeholder="Observações sobre a análise" disabled={contactRestricted} />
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
            <Col xs={24} md={8}>
              <Form.Item name="builderName" label="Construtora" style={{ marginBottom: 0 }} rules={analysisRequiredRules('Construtora é obrigatória')}>
                <Select
                  placeholder="Selecione"
                  allowClear
                  showSearch
                  onChange={handleCompanyChange}
                >
                  <Select.Option value="A definir">A definir</Select.Option>
                  {companies.map((company) => (
                    <Select.Option key={company.id} value={company.name}>
                      {company.name}
                    </Select.Option>
                  ))}
                </Select>
              </Form.Item>
            </Col>
            <Col xs={24} md={8}>
              <Form.Item name="projectName" label="Empreendimento" style={{ marginBottom: 0 }} rules={analysisRequiredRules('Empreendimento é obrigatório')}>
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
            <Col xs={24} md={8}>
              <Form.Item name="vgv" label="VGV" style={{ marginBottom: 0 }} rules={analysisRequiredRules('VGV é obrigatório')}>
                <InputMoney />
              </Form.Item>
            </Col>
          </Row>
        </FormSectionCard>

        {isCompanySigned && (
          <FormSectionCard icon={<Briefcase size={16} />} title="Dados da Venda" color="#EB2F96">
            <Row gutter={16}>
              <Col xs={24} md={8}>
                <Form.Item
                  name="propertyCommissionPercent"
                  label="% Comissão Imóvel"
                  rules={[
                    { required: true, message: 'Informe a comissão do imóvel' },
                    {
                      validator: (_: unknown, value: number) =>
                        value > 0 && value <= 10
                          ? Promise.resolve()
                          : Promise.reject(new Error('A comissão da construtora deve ser maior que 0% e no máximo 10%')),
                    },
                  ]}
                >
                  <InputNumber min={0.01} max={10} style={{ width: '100%' }} />
                </Form.Item>
              </Col>
              <Col xs={24} md={8}>
                <Form.Item
                  name="brokerCommissionPercent"
                  label="% Comissão Corretor"
                  rules={[
                    { required: true, message: 'Informe a comissão do corretor' },
                    {
                      validator: (_: unknown, value: number) =>
                        value >= 30 && value <= 70
                          ? Promise.resolve()
                          : Promise.reject(new Error('A comissão do corretor deve estar entre 30% e 70%')),
                    },
                  ]}
                >
                  <InputNumber min={30} max={70} style={{ width: '100%' }} />
                </Form.Item>
              </Col>
            </Row>
            <Row gutter={16}>
              <Col xs={24} md={8}>
                <Form.Item name="saleDate" label="Data da venda" rules={[{ required: true, message: 'Informe a data da venda' }]} style={{ marginBottom: 0 }}>
                  <DatePicker format="DD/MM/YYYY" placeholder="Selecione" style={{ width: '100%' }} />
                </Form.Item>
              </Col>
              <Col xs={24} md={8}>
                <Form.Item name="commissionDate" label="Data da comissão" rules={[{ required: true, message: 'Informe a data da comissão' }]} style={{ marginBottom: 0 }}>
                  <DatePicker format="DD/MM/YYYY" placeholder="Selecione" style={{ width: '100%' }} />
                </Form.Item>
              </Col>
              <Col xs={24} md={8}>
                <Form.Item name="saleVgv" label="Valor de referência (base da comissão)" style={{ marginBottom: 0 }}>
                  <InputMoney />
                </Form.Item>
              </Col>
              <Col xs={24} md={8}>
                <Form.Item name="saleNotes" label="Observações da venda" style={{ marginBottom: 0 }}>
                  <Input.TextArea rows={2} />
                </Form.Item>
              </Col>
            </Row>
          </FormSectionCard>
        )}

        <FormSectionCard
          icon={<House size={16} />}
          title="Visita"
          color="#1890FF"
        >
          <Row gutter={16}>
            <Col xs={24} md={8}>
              <Form.Item name="visitScheduled" valuePropName="checked" label=" " colon={false} style={{ marginBottom: 0 }}>
                <Checkbox>Visita Agendada</Checkbox>
              </Form.Item>
            </Col>
            <Col xs={24} md={8}>
              <Form.Item name="visitDate" label="Visita agendada para" style={{ marginBottom: 0 }}>
                <DatePicker showTime={{ format: 'HH:mm' }} format="DD/MM/YYYY HH:mm" placeholder="Selecione" style={{ width: '100%' }} />
              </Form.Item>
            </Col>
            <Col xs={24} md={8}>
              <Form.Item name="visitDoneAt" label="Visita realizada em" style={{ marginBottom: 0 }}>
                <DatePicker showTime={{ format: 'HH:mm' }} format="DD/MM/YYYY HH:mm" placeholder="Selecione" style={{ width: '100%' }} />
              </Form.Item>
            </Col>
          </Row>
        </FormSectionCard>

        <FormSectionCard
          icon={<House size={16} />}
          title="Fechamento"
          color="#52C41A"
        >
          <Row gutter={16}>
            <Col xs={24} md={8}>
              <Form.Item name="closingScheduled" valuePropName="checked" label=" " colon={false} style={{ marginBottom: 0 }}>
                <Checkbox>Fechamento Agendado</Checkbox>
              </Form.Item>
            </Col>
            <Col xs={24} md={8}>
              <Form.Item
                name="closingDate"
                label="Fechamento agendado para"
                rules={requiresClosingData && closingScheduledChecked ? [{ required: true, message: 'Informe a data do fechamento agendado' }] : []}
                style={{ marginBottom: 0 }}
              >
                <DatePicker showTime={{ format: 'HH:mm' }} format="DD/MM/YYYY HH:mm" placeholder="Selecione" style={{ width: '100%' }} />
              </Form.Item>
            </Col>
            <Col xs={24} md={8}>
              <Form.Item
                name="closingDoneAt"
                label="Fechamento realizado em"
                rules={isCompanySigned || (requiresClosingData && !closingScheduledChecked) ? [{ required: true, message: 'Informe a data do fechamento realizado' }] : []}
                style={{ marginBottom: 0 }}
              >
                <DatePicker showTime={{ format: 'HH:mm' }} format="DD/MM/YYYY HH:mm" placeholder="Selecione" style={{ width: '100%' }} />
              </Form.Item>
            </Col>
          </Row>
        </FormSectionCard>

        {canDiscardLead && (
          <div
            style={{
              marginTop: 8,
              padding: 16,
              borderRadius: 14,
              border: `1px solid ${isDark ? 'rgba(255, 77, 79, 0.55)' : 'rgba(207, 19, 34, 0.35)'}`,
              background: isDark ? 'rgba(255, 77, 79, 0.08)' : 'rgba(255, 241, 240, 0.9)',
            }}
          >
            <Typography.Text strong style={{ display: 'block', color: isDark ? '#ff7875' : '#cf1322', marginBottom: 6 }}>
              Abandonar lead
            </Typography.Text>
            <Typography.Text type="secondary" style={{ display: 'block', marginBottom: 14 }}>
              Use esta ação somente quando o lead não puder continuar no atendimento.
            </Typography.Text>

            <Typography.Text strong style={{ display: 'block', marginBottom: 6 }}>
              Motivo
            </Typography.Text>
            <Select
              value={discardReason}
              onChange={(value) => setDiscardReason(value as LeadDiscardReason)}
              placeholder="Selecione o motivo"
              options={[
                { value: 'WRONG_NUMBER', label: 'Número errado' },
                { value: 'OUT_OF_REGION', label: 'Lead fora da região' },
                { value: 'ALREADY_PURCHASED', label: 'Já comprou' },
                { value: 'BLOCKED_ME', label: 'Me bloqueou' },
              ]}
              style={{ width: '100%' }}
            />

            <Typography.Text strong style={{ display: 'block', marginTop: 14, marginBottom: 6 }}>
              Detalhes do motivo
            </Typography.Text>
            <Input.TextArea
              value={discardNotes}
              onChange={(event) => setDiscardNotes(event.target.value)}
              placeholder="Descreva os detalhes do abandono"
              rows={3}
              maxLength={1000}
              showCount
            />

            <Button
              danger
              type="primary"
              loading={discardSubmitting}
              disabled={!discardReason || loading}
              onClick={handleDiscard}
              style={{ marginTop: 16 }}
            >
              Abandonar lead
            </Button>
          </div>
        )}
      </Form>
    </Modal>
  )
}

export default LeadFormModal
