import React, { useEffect, useMemo, useState } from 'react'
import { Button, Col, DatePicker, Input, Row, Select, Space, Tag, Tooltip, Typography, theme } from 'antd'
import type { ColumnsType } from 'antd/es/table'
import { CheckOutlined, CloseOutlined, DownOutlined, EditOutlined, ReloadOutlined, SearchOutlined, UpOutlined } from '@ant-design/icons'
import dayjs, { type Dayjs } from 'dayjs'
import { useAuth } from '../../../contexts/AuthContext'
import { ProfileType, type User } from '../../../types/auth'
import type { Lead } from '../../../types/lead'
import type { LeadBusinessStatus } from '../../../types/leadBusinessStatus'
import type { Tag as TagModel } from '../../../types/tag'
import type { PipelineStage } from '../../../types/pipelineStage'
import { PipelineType } from '../../../types/pipelineType'
import {
  CITY_OPTIONS,
  CCA_OPTIONS,
  EMPLOYMENT_TYPE_OPTIONS,
  GENDER_OPTIONS,
  LEAD_ORIGIN_OPTIONS,
  getLabelFromValue,
} from '../../../constants/leadConstants'
import { getAnalysisLeads, updateLeadPdv, type UpdateLeadPdvPayload } from '../../../services/leadService'
import { getLeadBusinessStatuses } from '../../../services/leadBusinessStatusService'
import { getBrokers } from '../../../services/userService'
import { getCompanies, type Company } from '../../../services/companyService'
import { getProperties, type Property } from '../../../services/propertyService'
import { getTags } from '../../../services/tagService'
import { getPipelineStagesByType } from '../../../services/pipelineStageService'
import { useUiFeedback } from '../../../hooks/useUiFeedback'
import { useThemeMode } from '../../../contexts/ThemeContext'
import { useBreakpoint } from '../../../hooks/useBreakpoint'
import { DataTable, EmptyState } from '../../components/management'
import LeadTagsDisplay from '../../components/LeadTags/LeadTagsDisplay'
import InputMoney from '../../components/inputs/inputMoney/InputMoney'
import { formatBRL, parseCurrencyToNumber } from '../../common/helpers'
import { REQUIRED_STAGE_CODES } from '../../../constants/pipelineConstants'

const { Text } = Typography

const formatDate = (value?: string) => (value ? dayjs(value).format('DD/MM/YYYY HH:mm') : '-')
const formatDateOnly = (value?: string) => (value ? dayjs(value).format('DD/MM/YYYY') : '-')

type LeadPdvDraft = UpdateLeadPdvPayload
type LeadPdvSortOption = 'nameAsc' | 'nameDesc' | 'recent'

const LeadPdv: React.FC = () => {
  const ui = useUiFeedback()
  const { user } = useAuth()
  const { mode } = useThemeMode()
  const { isMobile, isDesktop, isLargeDesktop } = useBreakpoint()
  const { token } = theme.useToken()
  const isAdmin = user?.profileType === ProfileType.ADMIN

  const [leads, setLeads] = useState<Lead[]>([])
  const [businessStatuses, setBusinessStatuses] = useState<LeadBusinessStatus[]>([])
  const [brokers, setBrokers] = useState<User[]>([])
  const [tags, setTags] = useState<TagModel[]>([])
  const [companies, setCompanies] = useState<Company[]>([])
  const [properties, setProperties] = useState<Property[]>([])
  const [stages, setStages] = useState<PipelineStage[]>([])
  const [loading, setLoading] = useState(false)
  const [filters, setFilters] = useState({ search: '', brokerId: '', tagIds: [] as string[], stageId: '', businessStatusIds: [] as string[] })
  const [sortOption, setSortOption] = useState<LeadPdvSortOption>('recent')
  const [editingId, setEditingId] = useState<string | null>(null)
  const [expandedRowKeys, setExpandedRowKeys] = useState<React.Key[]>([])
  const [draft, setDraft] = useState<LeadPdvDraft | null>(null)
  const [savingId, setSavingId] = useState<string | null>(null)
  const [pageSize, setPageSize] = useState(20)

  const loadData = async () => {
    setLoading(true)
    try {
      const [leadData, brokerData, tagData, companyData, propertyData, stageData, businessStatusData] = await Promise.all([
        getAnalysisLeads(),
        getBrokers(),
        getTags(),
        getCompanies(),
        getProperties(),
        getPipelineStagesByType(PipelineType.Lead),
        getLeadBusinessStatuses(),
      ])
      setLeads(leadData)
      setBusinessStatuses(businessStatusData)
      setBrokers(brokerData.filter((broker) => broker.profileType === ProfileType.BROKER || broker.profileType === ProfileType.ADMIN))
      setTags(tagData)
      setCompanies(companyData)
      setProperties(propertyData)
      setStages(stageData.sort((a, b) => a.order - b.order))
    } catch {
      ui.error('Erro ao carregar os leads em análise')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    loadData()
  }, [])

  const filteredLeads = useMemo(() => {
    const search = filters.search.trim().toLowerCase()
    const result = leads.filter((lead) => {
      if (search && !lead.name.toLowerCase().includes(search)) return false
      if (filters.brokerId && lead.assignedBrokerId !== filters.brokerId) return false
      if (filters.tagIds.length && !filters.tagIds.some((tagId) => lead.tags?.some((tag) => tag.id === tagId))) return false
      if (filters.stageId && lead.pipelineStageId !== filters.stageId) return false
      if (filters.businessStatusIds.length && !filters.businessStatusIds.includes(lead.businessStatus?.id ?? '')) return false
      return true
    })

    return [...result].sort((left, right) => {
      if (sortOption === 'nameAsc' || sortOption === 'nameDesc') {
        const comparison = left.name.localeCompare(right.name, 'pt-BR', { sensitivity: 'base' })
        return sortOption === 'nameAsc' ? comparison : -comparison
      }

      return new Date(right.createdAt).getTime() - new Date(left.createdAt).getTime()
    })
  }, [filters, leads, sortOption])

  const updateDraft = <K extends keyof LeadPdvDraft>(key: K, value: LeadPdvDraft[K]) => {
    setDraft((current) => current ? { ...current, [key]: value } : current)
  }

  const startEditing = (lead: Lead) => {
    setEditingId(lead.id)
    setExpandedRowKeys((current) => current.includes(lead.id) ? current : [...current, lead.id])
    setDraft({
      name: lead.name,
      notes: lead.notes,
      assignedBrokerId: lead.assignedBrokerId ?? null,
      businessStatusId: lead.businessStatus?.id ?? null,
      tagIds: lead.tags?.map((tag) => tag.id) ?? [],
      gender: lead.gender,
      birthDate: lead.birthDate,
      city: lead.city,
      monthlyIncome: lead.monthlyIncome,
      employmentType: lead.employmentType,
      leadOrigin: lead.leadOrigin,
      vgv: lead.vgv,
      analysisNotes: lead.analysisNotes,
      analysisReferenceDate: lead.analysisReferenceDate ?? lead.sentToAnalysisAt ?? null,
      builderName: lead.builderName,
      projectName: lead.projectName,
      cca: lead.cca,
      visitScheduled: lead.visitScheduled,
      visitDate: lead.visitDate,
    })
  }

  const cancelEditing = () => {
    if (editingId) {
      setExpandedRowKeys((current) => current.filter((key) => key !== editingId))
    }
    setEditingId(null)
    setDraft(null)
  }

  const toggleExpandedRow = (leadId: string) => {
    if (editingId === leadId) return
    setExpandedRowKeys((current) => current.includes(leadId)
      ? current.filter((key) => key !== leadId)
      : [...current, leadId])
  }

  const saveEditing = async (leadId: string) => {
    if (!draft) return
    setSavingId(leadId)
    try {
      const updated = await updateLeadPdv(leadId, draft)
      setLeads((current) => current.map((lead) => lead.id === leadId ? updated : lead))
      ui.success('Lead atualizado com sucesso')
      cancelEditing()
    } catch {
      ui.error('Erro ao salvar o lead')
    } finally {
      setSavingId(null)
    }
  }

  const renderSelect = (
    value: string | undefined,
    options: Array<{ value: string; label: string; disabled?: boolean }>,
    onChange: (value: string | undefined) => void,
  ) => (
    <Select
      value={value || undefined}
      options={options}
      allowClear
      showSearch
      optionFilterProp="label"
      popupMatchSelectWidth={false}
      onChange={onChange}
      style={{ width: '100%', minWidth: 0 }}
      size="small"
    />
  )

  const renderDatePicker = (value: string | null | undefined, onChange: (value: string | null) => void) => (
    <DatePicker
      value={value ? dayjs(value) : null}
      format="DD/MM/YYYY"
      onChange={(date: Dayjs | null) => onChange(date?.toISOString() ?? null)}
      style={{ width: '100%' }}
      size="small"
    />
  )

  const renderBirthDatePicker = (value: string | null | undefined, onChange: (value: string | null) => void) => (
    <DatePicker
      value={value ? dayjs(value) : null}
      format="DD/MM/YYYY"
      disabledDate={(current) => current.isAfter(dayjs(), 'day')}
      onChange={(date: Dayjs | null) => onChange(date?.toISOString() ?? null)}
      style={{ width: '100%' }}
      size="small"
    />
  )

  const renderTags = (lead: Lead) => {
    if (editingId !== lead.id || !draft) {
      return lead.tags?.length ? <LeadTagsDisplay tags={lead.tags} maxVisible={1} /> : '-'
    }

    return (
      <Select
        mode="multiple"
        value={draft.tagIds}
        options={tags.map((tag) => ({ value: tag.id, label: tag.name }))}
        onChange={(value) => updateDraft('tagIds', value)}
        style={{ width: '100%', minWidth: 0 }}
        size="small"
        maxTagCount="responsive"
        popupMatchSelectWidth={false}
        optionRender={(option) => {
          const tag = tags.find((item) => item.id === option.value)
          return <Tag color={tag?.color}>{option.label}</Tag>
        }}
      />
    )
  }

  const businessStatusOptions = [...businessStatuses].sort((a, b) => a.order - b.order).map((status) => ({
    value: status.id,
    label: `${status.order} - ${status.name}`,
  }))

  const renderBusinessStatus = (lead: Lead) => {
    if (editingId === lead.id && draft) {
      return (
        <Select
          value={draft.businessStatusId ?? undefined}
          options={businessStatusOptions}
          onChange={(value) => updateDraft('businessStatusId', value)}
          style={{ width: '100%', minWidth: 0 }}
          size="small"
          showSearch
          optionFilterProp="label"
          popupMatchSelectWidth={false}
          aria-label={`Status de ${lead.name}`}
        />
      )
    }

    if (!lead.businessStatus) return '-'

    const label = `${lead.businessStatus.order} - ${lead.businessStatus.name}`
    return (
      <Tag color={token.colorPrimary} style={{ display: 'inline-block', maxWidth: '100%', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
        {label}
      </Tag>
    )
  }

  const renderBuilder = () => {
    if (!draft) return null
    const companyOptions = companies.map((company) => ({ value: company.name, label: company.name }))
    return renderSelect(draft.builderName, companyOptions, (value) => {
      updateDraft('builderName', value)
      updateDraft('projectName', undefined)
    })
  }

  const renderProject = () => {
    if (!draft) return null
    const company = companies.find((item) => item.name === draft.builderName)
    const projectOptions = properties
      .filter((property) => !company || String(property.companyId) === String(company.id))
      .map((property) => ({ value: property.name, label: property.name }))
    return renderSelect(draft.projectName, projectOptions, (value) => updateDraft('projectName', value))
  }

  const renderExpandedField = (label: string, value: React.ReactNode, xlSpan = 6) => (
    <Col key={label} xs={24} sm={12} md={8} xl={xlSpan}>
      <div style={{ minWidth: 0 }}>
        <Text type="secondary" style={{ fontSize: 12 }}>{label}</Text>
        <div style={{ marginTop: 4, minWidth: 0 }}>{value ?? '-'}</div>
      </div>
    </Col>
  )

  const renderExpandedRow = (lead: Lead) => {
    const rowDraft = editingId === lead.id ? draft : null

    return (
      <div style={{ padding: '12px 16px' }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 12, flexWrap: 'wrap', marginBottom: 12 }}>
          <Text strong>Dados complementares</Text>
          {rowDraft ? (
            <Space>
              <Button size="small" icon={<CloseOutlined />} onClick={cancelEditing} disabled={savingId === lead.id} aria-label={`Cancelar edição de ${lead.name}`}>
                Cancelar
              </Button>
              <Button size="small" type="primary" icon={<CheckOutlined />} loading={savingId === lead.id} onClick={() => saveEditing(lead.id)} aria-label={`Salvar edição de ${lead.name}`}>
                Salvar
              </Button>
            </Space>
          ) : null}
        </div>
        <Row gutter={[12, 12]}>
          {isMobile && renderExpandedField('Entrada análise', formatDate(lead.sentToAnalysisAt))}
          {isMobile && renderExpandedField('Tags', renderTags(lead), 12)}
          {isMobile && renderExpandedField('Etapa atual', lead.pipelineStage?.name || lead.pipelineStageName || '-')}
          {!isDesktop && renderExpandedField('Corretor', rowDraft && isAdmin ? (
            <Select
              value={rowDraft.assignedBrokerId || undefined}
              options={brokers.map((broker) => ({ value: broker.id, label: broker.name }))}
              allowClear
              showSearch
              optionFilterProp="label"
              popupMatchSelectWidth={false}
              onChange={(value) => updateDraft('assignedBrokerId', value ?? null)}
              style={{ width: '100%' }}
              size="small"
            />
          ) : lead.assignedBrokerName || '-')}
          {!isLargeDesktop && renderExpandedField('Construtora', rowDraft ? renderBuilder() : lead.builderName || '-')}
          {!isLargeDesktop && renderExpandedField('Empreendimento', rowDraft ? renderProject() : lead.projectName || '-')}
          {!isLargeDesktop && renderExpandedField('CCA', rowDraft ? renderSelect(rowDraft.cca, CCA_OPTIONS, (value) => updateDraft('cca', value)) : getLabelFromValue(CCA_OPTIONS, lead.cca))}
          {!isLargeDesktop && renderExpandedField('VGV', rowDraft ? <InputMoney value={parseCurrencyToNumber(rowDraft.vgv)} onChange={(value) => updateDraft('vgv', value ? value.toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 }) : undefined)} /> : lead.vgv || '-')}
          {!isLargeDesktop && renderExpandedField('Origem', rowDraft ? renderSelect(rowDraft.leadOrigin, LEAD_ORIGIN_OPTIONS, (value) => updateDraft('leadOrigin', value)) : getLabelFromValue(LEAD_ORIGIN_OPTIONS, lead.leadOrigin))}
          {renderExpandedField('Data de referência', rowDraft ? renderDatePicker(rowDraft.analysisReferenceDate, (value) => updateDraft('analysisReferenceDate', value)) : formatDateOnly(lead.analysisReferenceDate || lead.sentToAnalysisAt))}
          {renderExpandedField('Data de nascimento', rowDraft ? renderBirthDatePicker(rowDraft.birthDate, (value) => updateDraft('birthDate', value)) : formatDateOnly(lead.birthDate))}
          {renderExpandedField('Gênero', rowDraft ? renderSelect(rowDraft.gender, GENDER_OPTIONS, (value) => updateDraft('gender', value)) : getLabelFromValue(GENDER_OPTIONS, lead.gender))}
          {renderExpandedField('Renda mensal', rowDraft ? <InputMoney value={rowDraft.monthlyIncome ?? 0} onChange={(value) => updateDraft('monthlyIncome', value)} /> : lead.monthlyIncome != null ? formatBRL(lead.monthlyIncome) : '-')}
          {renderExpandedField('Atuação', rowDraft ? renderSelect(rowDraft.employmentType, EMPLOYMENT_TYPE_OPTIONS, (value) => updateDraft('employmentType', value)) : getLabelFromValue(EMPLOYMENT_TYPE_OPTIONS, lead.employmentType))}
          {renderExpandedField('Cidade', rowDraft ? renderSelect(rowDraft.city, CITY_OPTIONS, (value) => updateDraft('city', value)) : getLabelFromValue(CITY_OPTIONS, lead.city))}
          {renderExpandedField('Visita agendada', rowDraft ? <Select size="small" value={rowDraft.visitScheduled ? 'yes' : 'no'} options={[{ value: 'yes', label: 'Sim' }, { value: 'no', label: 'Não' }]} onChange={(value) => updateDraft('visitScheduled', value === 'yes')} style={{ width: '100%' }} /> : lead.visitScheduled ? 'Sim' : 'Não')}
          {renderExpandedField('Data visita', rowDraft ? renderDatePicker(rowDraft.visitDate, (value) => updateDraft('visitDate', value ?? undefined)) : formatDateOnly(lead.visitDate))}
          {renderExpandedField('Análise concluída', formatDate(lead.analysisDoneAt))}
          {renderExpandedField('Observações da análise', rowDraft ? <Input.TextArea value={rowDraft.analysisNotes} rows={2} onChange={(event) => updateDraft('analysisNotes', event.target.value)} /> : <Text ellipsis>{lead.analysisNotes || '-'}</Text>, 12)}
          {renderExpandedField('Notas', rowDraft ? <Input.TextArea value={rowDraft.notes} rows={2} onChange={(event) => updateDraft('notes', event.target.value)} /> : <Text ellipsis>{lead.notes || '-'}</Text>, 12)}
        </Row>
      </div>
    )
  }

  const allColumns: ColumnsType<Lead> = [
    {
      title: 'Corretor',
      key: 'broker',
      width: 80,
      render: (_value, lead) => editingId === lead.id && draft && isAdmin ? (
        <Select
          value={draft.assignedBrokerId || undefined}
          options={brokers.map((broker) => ({ value: broker.id, label: broker.name }))}
          allowClear
          showSearch
          optionFilterProp="label"
          popupMatchSelectWidth={false}
          onChange={(value) => updateDraft('assignedBrokerId', value ?? null)}
          style={{ width: '100%' }}
          size="small"
        />
      ) : (
        <Text ellipsis>{lead.assignedBrokerName || '-'}</Text>
      ),
    },
    {
      title: 'Data de envio para análise',
      dataIndex: 'sentToAnalysisAt',
      key: 'sentToAnalysisAt',
      width: 100,
      render: (value: string) => formatDate(value),
    },
    {
      title: 'Nome do cliente',
      dataIndex: 'name',
      key: 'name',
      width: isMobile ? 90 : 102,
      sorter: (left, right) => left.name.localeCompare(right.name, 'pt-BR', { sensitivity: 'base' }),
      sortDirections: ['ascend', 'descend'],
      showSorterTooltip: false,
      ellipsis: { showTitle: false },
      render: (value: string, lead) => editingId === lead.id && draft ? (
        <Input size="small" value={draft.name} onChange={(event) => updateDraft('name', event.target.value)} />
      ) : (
        <Text tabIndex={0} ellipsis style={{ display: 'block', whiteSpace: 'nowrap' }}>{value}</Text>
      ),
    },
    { title: 'Tags', key: 'tags', width: 120, render: (_value, lead) => renderTags(lead) },
    {
      title: 'Status',
      key: 'businessStatus',
      width: isMobile ? 105 : 130,
      sorter: (left, right) => (left.businessStatus?.order ?? Number.MAX_SAFE_INTEGER) - (right.businessStatus?.order ?? Number.MAX_SAFE_INTEGER),
      sortDirections: ['ascend', 'descend'],
      showSorterTooltip: false,
      render: (_value, lead) => renderBusinessStatus(lead),
    },
    {
      title: 'Observação',
      key: 'analysisNotes',
      width: 160,
      render: (_value, lead) => editingId === lead.id && draft
        ? <Input.TextArea value={draft.analysisNotes} rows={2} onChange={(event) => updateDraft('analysisNotes', event.target.value)} />
        : <Text ellipsis>{lead.analysisNotes || '-'}</Text>,
    },
    {
      title: 'Etapa',
      key: 'stage',
      width: 95,
      render: (_value, lead) => {
        const stageName = lead.pipelineStage?.name || lead.pipelineStageName || '-'
        return (
          <Tag
            color={token.colorPrimary}
            style={{ maxWidth: 88, overflow: 'hidden', textOverflow: 'ellipsis', verticalAlign: 'middle', whiteSpace: 'nowrap' }}
          >
            {stageName}
          </Tag>
        )
      },
    },
    { title: 'CCA', key: 'cca', width: 55, render: (_value, lead) => editingId === lead.id && draft ? renderSelect(draft.cca, CCA_OPTIONS, (value) => updateDraft('cca', value)) : getLabelFromValue(CCA_OPTIONS, lead.cca) },
    { title: 'Construtora', key: 'builderName', width: 100, render: (_value, lead) => editingId === lead.id && draft ? renderBuilder() : <Text ellipsis>{lead.builderName || '-'}</Text> },
    { title: 'Empreendimento', key: 'projectName', width: 105, render: (_value, lead) => editingId === lead.id && draft ? renderProject() : <Text ellipsis>{lead.projectName || '-'}</Text> },
    { title: 'VGV', key: 'vgv', width: 70, render: (_value, lead) => editingId === lead.id && draft ? <InputMoney value={parseCurrencyToNumber(draft.vgv)} onChange={(value) => updateDraft('vgv', value ? value.toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 }) : undefined)} /> : <Text ellipsis>{lead.vgv || '-'}</Text> },
    { title: 'Origem', key: 'leadOrigin', width: 75, render: (_value, lead) => editingId === lead.id && draft ? renderSelect(draft.leadOrigin, LEAD_ORIGIN_OPTIONS, (value) => updateDraft('leadOrigin', value)) : <Text ellipsis>{getLabelFromValue(LEAD_ORIGIN_OPTIONS, lead.leadOrigin)}</Text> },
    {
      title: '',
      key: 'actions',
      width: isMobile ? 90 : 64,
      render: (_value, lead) => {
        const expanded = expandedRowKeys.includes(lead.id)
        const iconSize = isMobile ? 44 : 30
        return (
          <Space size={2}>
            <Tooltip title={expanded ? 'Recolher campos' : 'Expandir campos'}>
              <Button
                type="text"
                size="small"
                icon={expanded ? <UpOutlined /> : <DownOutlined />}
                onClick={() => toggleExpandedRow(lead.id)}
                aria-label={`${expanded ? 'Recolher' : 'Expandir'} campos de ${lead.name}`}
                disabled={editingId === lead.id}
                style={{ width: iconSize, minWidth: iconSize, minHeight: iconSize, padding: 0 }}
              />
            </Tooltip>
            <Tooltip title="Editar linha">
              <Button
                type="text"
                size="small"
                icon={<EditOutlined />}
                onClick={() => startEditing(lead)}
                aria-label={`Editar ${lead.name}`}
                disabled={editingId !== null}
                style={{ width: iconSize, minWidth: iconSize, minHeight: iconSize, padding: 0 }}
              />
            </Tooltip>
          </Space>
        )
      },
    },
  ]

  const columns = allColumns.filter((column) => {
    const key = String(column.key)
    if (isMobile && ['sentToAnalysisAt', 'tags', 'stage'].includes(key)) return false
    if (key === 'broker' && !isDesktop) return false
    if (!isLargeDesktop && ['cca', 'builderName', 'projectName', 'vgv', 'leadOrigin'].includes(key)) return false
    return true
  })

  const rowStyle = (lead: Lead): React.CSSProperties => {
    if (lead.saleId) return { background: mode === 'dark' ? 'rgba(82, 196, 26, 0.12)' : 'rgba(82, 196, 26, 0.08)' }
    if (lead.isLost) return { background: mode === 'dark' ? 'rgba(255, 77, 79, 0.12)' : 'rgba(255, 77, 79, 0.08)' }
    if (lead.analysisDoneAt) return { background: mode === 'dark' ? 'rgba(82, 196, 26, 0.08)' : 'rgba(82, 196, 26, 0.04)' }
    if (lead.pipelineStage?.requiredStageType?.code === REQUIRED_STAGE_CODES.LeadInAnalysis) return { background: mode === 'dark' ? 'rgba(250, 173, 20, 0.12)' : 'rgba(250, 173, 20, 0.08)' }
    return {}
  }

  return (
    <div style={{ padding: isMobile ? '16px 12px' : 24 }}>
      <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap', marginBottom: 16 }}>
        <Input placeholder="Buscar por nome" prefix={<SearchOutlined />} value={filters.search} onChange={(event) => setFilters((current) => ({ ...current, search: event.target.value }))} allowClear style={{ width: 260 }} />
        {isAdmin && <Select placeholder="Corretor" allowClear value={filters.brokerId || undefined} onChange={(value) => setFilters((current) => ({ ...current, brokerId: value || '' }))} options={brokers.map((broker) => ({ value: broker.id, label: broker.name }))} showSearch optionFilterProp="label" popupMatchSelectWidth={false} style={{ width: 200 }} />}
        <Select mode="multiple" placeholder="Tags" allowClear value={filters.tagIds} onChange={(value) => setFilters((current) => ({ ...current, tagIds: value }))} options={tags.map((tag) => ({ value: tag.id, label: tag.name }))} showSearch optionFilterProp="label" popupMatchSelectWidth={false} maxTagCount="responsive" style={{ width: 220 }} />
        <Select mode="multiple" placeholder="Status" allowClear value={filters.businessStatusIds} onChange={(value) => setFilters((current) => ({ ...current, businessStatusIds: value }))} options={businessStatusOptions} showSearch optionFilterProp="label" popupMatchSelectWidth={false} maxTagCount="responsive" style={{ width: 220 }} />
        <Select placeholder="Etapa atual" allowClear value={filters.stageId || undefined} onChange={(value) => setFilters((current) => ({ ...current, stageId: value || '' }))} options={stages.map((stage) => ({ value: stage.id, label: stage.name }))} showSearch optionFilterProp="label" popupMatchSelectWidth={false} style={{ width: 180 }} />
        <Select<LeadPdvSortOption>
          value={sortOption}
          onChange={setSortOption}
          options={[
            { value: 'nameAsc', label: 'Nome (A-Z)' },
            { value: 'nameDesc', label: 'Nome (Z-A)' },
            { value: 'recent', label: 'Mais recentes' },
          ]}
          aria-label="Ordenar leads"
          style={{ width: 160 }}
        />
        <Button icon={<ReloadOutlined />} onClick={loadData} loading={loading}>Atualizar</Button>
      </div>
      <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap', marginBottom: 16, color: token.colorTextSecondary, fontSize: 12 }}>
        <span>{filteredLeads.length} lead(s)</span>
        <span>• Amarelo: em análise</span>
        <span>• Verde: análise concluída</span>
        <span>• Vermelho: perdido</span>
        <span>• Verde forte: venda gerada</span>
      </div>
      {filteredLeads.length === 0 && !loading ? (
        <EmptyState title="Nenhum lead em análise encontrado" description="Leads aparecem aqui depois que entram em análise." />
      ) : (
        <DataTable<Lead>
          rowKey="id"
          columns={columns}
          dataSource={filteredLeads}
          loading={loading}
          tableLayout="fixed"
          expandable={{
            showExpandColumn: false,
            expandedRowKeys,
            expandedRowRender: renderExpandedRow,
            rowExpandable: () => true,
            onExpandedRowsChange: (keys) => {
              const nextKeys = [...keys]
              if (editingId && !nextKeys.includes(editingId)) nextKeys.push(editingId)
              setExpandedRowKeys(nextKeys)
            },
          }}
          pagination={{ pageSize, showSizeChanger: true, pageSizeOptions: ['10', '20', '50', '100'], onShowSizeChange: (_current, size) => setPageSize(size) }}
          onRow={(lead) => ({ style: rowStyle(lead) })}
        />
      )}
    </div>
  )
}

export default LeadPdv
