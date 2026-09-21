import React, { useEffect, useMemo, useState } from 'react'
import { Button, DatePicker, Input, Select, Space, Tag, Tooltip, Typography, theme } from 'antd'
import type { ColumnsType } from 'antd/es/table'
import { CheckOutlined, CloseOutlined, EditOutlined, ReloadOutlined, SearchOutlined } from '@ant-design/icons'
import dayjs, { type Dayjs } from 'dayjs'
import { useAuth } from '../../../contexts/AuthContext'
import { ProfileType, type User } from '../../../types/auth'
import type { Lead } from '../../../types/lead'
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
import { getBrokers } from '../../../services/userService'
import { getCompanies, type Company } from '../../../services/companyService'
import { getProperties, type Property } from '../../../services/propertyService'
import { getTags } from '../../../services/tagService'
import { getPipelineStagesByType } from '../../../services/pipelineStageService'
import { useUiFeedback } from '../../../hooks/useUiFeedback'
import { useThemeMode } from '../../../contexts/ThemeContext'
import { DataTable, EmptyState } from '../../components/management'
import LeadTagsDisplay from '../../components/LeadTags/LeadTagsDisplay'
import InputMoney from '../../components/inputs/inputMoney/InputMoney'
import { formatBRL, parseCurrencyToNumber } from '../../common/helpers'
import { REQUIRED_STAGE_CODES } from '../../../constants/pipelineConstants'

const { Text } = Typography

const formatDate = (value?: string) => (value ? dayjs(value).format('DD/MM/YYYY HH:mm') : '-')
const formatDateOnly = (value?: string) => (value ? dayjs(value).format('DD/MM/YYYY') : '-')

interface LeadPdvDraft extends UpdateLeadPdvPayload {}

const LeadPdv: React.FC = () => {
  const ui = useUiFeedback()
  const { user } = useAuth()
  const { mode } = useThemeMode()
  const { token } = theme.useToken()
  const isAdmin = user?.profileType === ProfileType.ADMIN

  const [leads, setLeads] = useState<Lead[]>([])
  const [brokers, setBrokers] = useState<User[]>([])
  const [tags, setTags] = useState<TagModel[]>([])
  const [companies, setCompanies] = useState<Company[]>([])
  const [properties, setProperties] = useState<Property[]>([])
  const [stages, setStages] = useState<PipelineStage[]>([])
  const [loading, setLoading] = useState(false)
  const [filters, setFilters] = useState({ search: '', brokerId: '', tagId: '', stageId: '' })
  const [editingId, setEditingId] = useState<string | null>(null)
  const [draft, setDraft] = useState<LeadPdvDraft | null>(null)
  const [savingId, setSavingId] = useState<string | null>(null)
  const [pageSize, setPageSize] = useState(20)

  const loadData = async () => {
    setLoading(true)
    try {
      const [leadData, brokerData, tagData, companyData, propertyData, stageData] = await Promise.all([
        getAnalysisLeads(),
        getBrokers(),
        getTags(),
        getCompanies(),
        getProperties(),
        getPipelineStagesByType(PipelineType.Lead),
      ])
      setLeads(leadData)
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
    return leads.filter((lead) => {
      if (search && !lead.name.toLowerCase().includes(search)) return false
      if (filters.brokerId && lead.assignedBrokerId !== filters.brokerId) return false
      if (filters.tagId && !lead.tags?.some((tag) => tag.id === filters.tagId)) return false
      if (filters.stageId && lead.pipelineStageId !== filters.stageId) return false
      return true
    })
  }, [filters, leads])

  const updateDraft = <K extends keyof LeadPdvDraft>(key: K, value: LeadPdvDraft[K]) => {
    setDraft((current) => current ? { ...current, [key]: value } : current)
  }

  const startEditing = (lead: Lead) => {
    setEditingId(lead.id)
    setDraft({
      name: lead.name,
      notes: lead.notes,
      assignedBrokerId: lead.assignedBrokerId ?? null,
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
    setEditingId(null)
    setDraft(null)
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
    options: Array<{ value: string; label: string }>,
    onChange: (value: string | undefined) => void,
  ) => (
    <Select
      value={value || undefined}
      options={options}
      allowClear
      showSearch
      optionFilterProp="label"
      onChange={onChange}
      style={{ width: '100%', minWidth: 130 }}
      size="small"
    />
  )

  const renderDatePicker = (value: string | null | undefined, onChange: (value: string | null) => void) => (
    <DatePicker
      value={value ? dayjs(value) : null}
      format="DD/MM/YYYY"
      onChange={(date: Dayjs | null) => onChange(date?.toISOString() ?? null)}
      style={{ width: 140 }}
      size="small"
    />
  )

  const renderBirthDatePicker = (value: string | null | undefined, onChange: (value: string | null) => void) => (
    <DatePicker
      value={value ? dayjs(value) : null}
      format="DD/MM/YYYY"
      disabledDate={(current) => current.isAfter(dayjs(), 'day')}
      onChange={(date: Dayjs | null) => onChange(date?.toISOString() ?? null)}
      style={{ width: 140 }}
      size="small"
    />
  )

  const renderTags = (lead: Lead) => {
    if (editingId !== lead.id || !draft) {
      return lead.tags?.length ? <LeadTagsDisplay tags={lead.tags} maxVisible={4} /> : '-'
    }

    return (
      <Select
        mode="multiple"
        value={draft.tagIds}
        options={tags.map((tag) => ({ value: tag.id, label: tag.name }))}
        onChange={(value) => updateDraft('tagIds', value)}
        style={{ width: 220 }}
        size="small"
        maxTagCount="responsive"
        optionRender={(option) => {
          const tag = tags.find((item) => item.id === option.value)
          return <Tag color={tag?.color}>{option.label}</Tag>
        }}
      />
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

  const columns: ColumnsType<Lead> = [
    {
      title: 'Ações',
      key: 'actions',
      fixed: 'left',
      width: 100,
      render: (_value, lead) => editingId === lead.id ? (
        <Space size={4}>
          <Tooltip title="Salvar">
            <Button type="text" size="small" icon={<CheckOutlined />} loading={savingId === lead.id} onClick={() => saveEditing(lead.id)} aria-label="Salvar edição" />
          </Tooltip>
          <Tooltip title="Cancelar">
            <Button type="text" size="small" icon={<CloseOutlined />} onClick={cancelEditing} disabled={savingId === lead.id} aria-label="Cancelar edição" />
          </Tooltip>
        </Space>
      ) : (
        <Tooltip title="Editar linha">
          <Button type="text" size="small" icon={<EditOutlined />} onClick={() => startEditing(lead)} aria-label={`Editar ${lead.name}`} disabled={editingId !== null} />
        </Tooltip>
      ),
    },
    {
      title: 'Nome',
      dataIndex: 'name',
      key: 'name',
      fixed: 'left',
      width: 220,
      render: (value: string, lead) => editingId === lead.id && draft ? <Input size="small" value={draft.name} onChange={(event) => updateDraft('name', event.target.value)} /> : value,
    },
    { title: 'Entrada análise', dataIndex: 'sentToAnalysisAt', key: 'sentToAnalysisAt', width: 145, render: (value: string) => formatDate(value) },
    {
      title: 'Data referência',
      dataIndex: 'analysisReferenceDate',
      key: 'analysisReferenceDate',
      width: 150,
      render: (value: string | undefined, lead) => editingId === lead.id && draft ? renderDatePicker(draft.analysisReferenceDate, (next) => updateDraft('analysisReferenceDate', next)) : formatDateOnly(value || lead.sentToAnalysisAt),
    },
    { title: 'Tags', key: 'tags', width: 240, render: (_value, lead) => renderTags(lead) },
    {
      title: 'Etapa atual',
      key: 'stage',
      width: 170,
      ellipsis: { showTitle: false },
      render: (_value, lead) => {
        const stageName = lead.pipelineStage?.name || lead.pipelineStageName || '-'
        return (
          <Tooltip title={stageName}>
            <Tag
              color={token.colorPrimary}
              style={{
                display: 'inline-block',
                maxWidth: 140,
                overflow: 'hidden',
                textOverflow: 'ellipsis',
                verticalAlign: 'middle',
                whiteSpace: 'nowrap',
              }}
            >
              {stageName}
            </Tag>
          </Tooltip>
        )
      },
    },
    {
      title: 'Corretor',
      key: 'broker',
      width: 180,
      render: (_value, lead) => editingId === lead.id && draft && isAdmin ? (
        <Select
          value={draft.assignedBrokerId || undefined}
          options={brokers.map((broker) => ({ value: broker.id, label: broker.name }))}
          allowClear
          showSearch
          optionFilterProp="label"
          onChange={(value) => updateDraft('assignedBrokerId', value ?? null)}
          style={{ width: 170 }}
          size="small"
        />
      ) : lead.assignedBrokerName || '-',
    },
    { title: 'CCA', key: 'cca', width: 130, render: (_value, lead) => editingId === lead.id && draft ? renderSelect(draft.cca, CCA_OPTIONS, (value) => updateDraft('cca', value)) : getLabelFromValue(CCA_OPTIONS, lead.cca) },
    { title: 'Construtora', key: 'builderName', width: 160, render: (_value, lead) => editingId === lead.id && draft ? renderBuilder() : lead.builderName || '-' },
    { title: 'Empreendimento', key: 'projectName', width: 190, render: (_value, lead) => editingId === lead.id && draft ? renderProject() : lead.projectName || '-' },
    {
      title: 'Observações',
      key: 'analysisNotes',
      width: 250,
      render: (_value, lead) => editingId === lead.id && draft ? <Input.TextArea value={draft.analysisNotes} rows={2} onChange={(event) => updateDraft('analysisNotes', event.target.value)} /> : <Text ellipsis={{ tooltip: lead.analysisNotes }}>{lead.analysisNotes || '-'}</Text>,
    },
    {
      title: 'VGV',
      key: 'vgv',
      width: 150,
      render: (_value, lead) => editingId === lead.id && draft ? <InputMoney value={parseCurrencyToNumber(draft.vgv)} onChange={(value) => updateDraft('vgv', value ? value.toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 }) : undefined)} /> : lead.vgv || '-',
    },
    { title: 'Origem', key: 'leadOrigin', width: 160, render: (_value, lead) => editingId === lead.id && draft ? renderSelect(draft.leadOrigin, LEAD_ORIGIN_OPTIONS, (value) => updateDraft('leadOrigin', value)) : getLabelFromValue(LEAD_ORIGIN_OPTIONS, lead.leadOrigin) },
    { title: 'Data de nascimento', key: 'birthDate', width: 150, render: (_value, lead) => editingId === lead.id && draft ? renderBirthDatePicker(draft.birthDate, (value) => updateDraft('birthDate', value)) : formatDateOnly(lead.birthDate) },
    { title: 'Gênero', key: 'gender', width: 130, render: (_value, lead) => editingId === lead.id && draft ? renderSelect(draft.gender, GENDER_OPTIONS, (value) => updateDraft('gender', value)) : getLabelFromValue(GENDER_OPTIONS, lead.gender) },
    { title: 'Renda mensal', key: 'monthlyIncome', width: 160, render: (_value, lead) => editingId === lead.id && draft ? <InputMoney value={draft.monthlyIncome ?? 0} onChange={(value) => updateDraft('monthlyIncome', value)} /> : lead.monthlyIncome != null ? formatBRL(lead.monthlyIncome) : '-' },
    { title: 'Atuação', key: 'employmentType', width: 160, render: (_value, lead) => editingId === lead.id && draft ? renderSelect(draft.employmentType, EMPLOYMENT_TYPE_OPTIONS, (value) => updateDraft('employmentType', value)) : getLabelFromValue(EMPLOYMENT_TYPE_OPTIONS, lead.employmentType) },
    { title: 'Cidade', key: 'city', width: 150, render: (_value, lead) => editingId === lead.id && draft ? renderSelect(draft.city, CITY_OPTIONS, (value) => updateDraft('city', value)) : getLabelFromValue(CITY_OPTIONS, lead.city) },
    {
      title: 'Visita agendada',
      key: 'visitScheduled',
      width: 130,
      render: (_value, lead) => editingId === lead.id && draft ? <Select size="small" value={draft.visitScheduled ? 'yes' : 'no'} options={[{ value: 'yes', label: 'Sim' }, { value: 'no', label: 'Não' }]} onChange={(value) => updateDraft('visitScheduled', value === 'yes')} style={{ width: 100 }} /> : lead.visitScheduled ? 'Sim' : 'Não',
    },
    {
      title: 'Data visita',
      key: 'visitDate',
      width: 145,
      render: (_value, lead) => editingId === lead.id && draft ? renderDatePicker(draft.visitDate, (value) => updateDraft('visitDate', value ?? undefined)) : formatDateOnly(lead.visitDate),
    },
    { title: 'Análise concluída', key: 'analysisDoneAt', width: 150, render: (_value, lead) => formatDate(lead.analysisDoneAt) },
  ]

  const rowStyle = (lead: Lead): React.CSSProperties => {
    if (lead.saleId) return { background: mode === 'dark' ? 'rgba(82, 196, 26, 0.12)' : 'rgba(82, 196, 26, 0.08)' }
    if (lead.isLost) return { background: mode === 'dark' ? 'rgba(255, 77, 79, 0.12)' : 'rgba(255, 77, 79, 0.08)' }
    if (lead.analysisDoneAt) return { background: mode === 'dark' ? 'rgba(82, 196, 26, 0.08)' : 'rgba(82, 196, 26, 0.04)' }
    if (lead.pipelineStage?.requiredStageType?.code === REQUIRED_STAGE_CODES.LeadInAnalysis) return { background: mode === 'dark' ? 'rgba(250, 173, 20, 0.12)' : 'rgba(250, 173, 20, 0.08)' }
    return {}
  }

  return (
    <div style={{ padding: 24 }}>
      <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap', marginBottom: 16 }}>
        <Input placeholder="Buscar por nome" prefix={<SearchOutlined />} value={filters.search} onChange={(event) => setFilters((current) => ({ ...current, search: event.target.value }))} allowClear style={{ width: 260 }} />
        {isAdmin && <Select placeholder="Corretor" allowClear value={filters.brokerId || undefined} onChange={(value) => setFilters((current) => ({ ...current, brokerId: value || '' }))} options={brokers.map((broker) => ({ value: broker.id, label: broker.name }))} showSearch optionFilterProp="label" style={{ width: 200 }} />}
        <Select placeholder="Tags" allowClear value={filters.tagId || undefined} onChange={(value) => setFilters((current) => ({ ...current, tagId: value || '' }))} options={tags.map((tag) => ({ value: tag.id, label: tag.name }))} showSearch optionFilterProp="label" style={{ width: 180 }} />
        <Select placeholder="Etapa atual" allowClear value={filters.stageId || undefined} onChange={(value) => setFilters((current) => ({ ...current, stageId: value || '' }))} options={stages.map((stage) => ({ value: stage.id, label: stage.name }))} style={{ width: 180 }} />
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
          scroll={{ x: 3000 }}
          pagination={{ pageSize, showSizeChanger: true, pageSizeOptions: ['10', '20', '50', '100'], onShowSizeChange: (_current, size) => setPageSize(size) }}
          onRow={(lead) => ({ style: rowStyle(lead) })}
        />
      )}
    </div>
  )
}

export default LeadPdv
