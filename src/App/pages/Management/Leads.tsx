import React, { useEffect, useState } from 'react'
import { Button, Modal, Input, Tooltip, Space, Typography, Select, DatePicker, theme, Tag, Tabs } from 'antd'
import type { ColumnsType } from 'antd/es/table'
import { DeleteOutlined, EditOutlined, ReloadOutlined, SearchOutlined, EyeOutlined, UndoOutlined } from '@ant-design/icons'
import { Plus } from '@phosphor-icons/react'
import { getLeads, permanentlyDeleteLead, setLeadTags, getPendingDiscardedLeads, reactivateDiscardedLead, inactivateDiscardedLead, updateLeadResponseStatus } from '../../../services/leadService'
import { getTags } from '../../../services/tagService'
import type { Tag as TagModel } from '../../../types/tag'
import { getBrokers } from '../../../services/userService'
import type { User } from '../../../types/auth'
import { getPipelineStagesByType } from '../../../services/pipelineStageService'
import type { PipelineStage } from '../../../types/pipelineStage'
import { PipelineType } from '../../../types/pipelineType'
import {
  Lead,
  LEAD_STATUS_COLORS,
  canViewLeadContact,
} from '../../../types/lead'
import { LEAD_ORIGIN_OPTIONS } from '../../../constants/leadConstants'
import { useAuth } from '../../../contexts/AuthContext'
import { ProfileType } from '../../../types/auth'
import { useUiFeedback } from '../../../hooks/useUiFeedback'
import { DataTable, Avatar, EmptyState } from '../../components/management'
import { useThemeMode } from '../../../contexts/ThemeContext'
import LeadDetailsTabs from '../../components/LeadDetailsTabs/LeadDetailsTabs'
import LeadFormModal from '../../components/modais/LeadFormModal'
import LeadTagsDisplay, { LeadTagsEmptyState } from '../../components/LeadTags/LeadTagsDisplay'
import LeadTagsModal from '../../components/modais/LeadTagsModal'
import LeadDiscardedTreatmentModal, { type DiscardedTreatmentAction } from '../../components/modais/LeadDiscardedTreatmentModal'
import dayjs, { type Dayjs } from 'dayjs'
import { toTitleCase } from '../../common/helpers'
import type { LeadDateFilter } from '../../../types/dateFilter'
import ReportExportActions from '../../components/ReportExportActions/ReportExportActions'
import { downloadLeadsReport } from '../../../services/reportExportService'

const { Text } = Typography
const { Option } = Select

const LeadsManagement: React.FC = () => {
  const ui = useUiFeedback()
  const { user } = useAuth()
  const { mode } = useThemeMode()
  const { token } = theme.useToken()
  const isDark = mode === 'dark'
  const isAdmin = user?.profileType === ProfileType.ADMIN || user?.profileType === ProfileType.REGIONAL_MASTER
  const [leads, setLeads] = useState<Lead[]>([])
  const [loading, setLoading] = useState(false)
  const [editingLead, setEditingLead] = useState<Lead | null>(null)
  const [editModalOpen, setEditModalOpen] = useState(false)
  const [createModalOpen, setCreateModalOpen] = useState(false)
  const [selectedLead, setSelectedLead] = useState<Lead | null>(null)
  const [detailsModalOpen, setDetailsModalOpen] = useState(false)
  const [detailsActiveTab, setDetailsActiveTab] = useState('details')
  const [searchValue, setSearchValue] = useState('')
  const [originFilter, setOriginFilter] = useState<string | null>(null)
  const [statusFilter, setStatusFilter] = useState<string>('')
  const [sortValue, setSortValue] = useState<string>('')
  const [tagFilter, setTagFilter] = useState<string[]>([])
  const [allTags, setAllTags] = useState<TagModel[]>([])
  const [tagsModalOpen, setTagsModalOpen] = useState(false)
  const [leadForTags, setLeadForTags] = useState<Lead | null>(null)
  const [savingLeadTags, setSavingLeadTags] = useState(false)
  const [brokerFilter, setBrokerFilter] = useState<string[]>([])
  const [entryPeriod, setEntryPeriod] = useState<LeadDateFilter | undefined>()
  const [pagination, setPagination] = useState({ current: 1, pageSize: 10 })
  const [discardedPagination, setDiscardedPagination] = useState({ current: 1, pageSize: 10 })
  const [brokers, setBrokers] = useState<User[]>([])
  const [stages, setStages] = useState<PipelineStage[]>([])
  const [stagesLoading, setStagesLoading] = useState(false)
  const [activeView, setActiveView] = useState<'all' | 'discarded'>('all')
  const [discardedLeads, setDiscardedLeads] = useState<Lead[]>([])
  const [discardedLoading, setDiscardedLoading] = useState(false)
  const [discardedTreatmentLead, setDiscardedTreatmentLead] = useState<Lead | null>(null)
  const [discardedTreatmentSubmitting, setDiscardedTreatmentSubmitting] = useState(false)
  const dateFilters: LeadDateFilter = {
    ...entryPeriod,
  }

  useEffect(() => {
    const fetchLeads = async () => {
      setLoading(true)
      try {
        const data = await getLeads(dateFilters)
        setLeads(data)
      } catch {
        ui.error('Erro ao carregar leads')
      } finally {
        setLoading(false)
      }
    }
    fetchLeads()

    const fetchTags = async () => {
      try {
        const data = await getTags('Lead')
        setAllTags(data)
      } catch {
        // silently ignore, tag filter is not critical
      }
    }
    fetchTags()

    const fetchBrokers = async () => {
      try {
        const data = await getBrokers()
        setBrokers(data)
      } catch {
        // silently ignore, broker filter is not critical
      }
    }
    fetchBrokers()

    const fetchStages = async () => {
      setStagesLoading(true)
      try {
        const data = await getPipelineStagesByType(PipelineType.Lead)
        setStages([...data].sort((a, b) => a.order - b.order))
      } catch {
        // silently ignore, stage filter is not critical
      } finally {
        setStagesLoading(false)
      }
    }
    fetchStages()

  }, [])

  const handleViewDetails = (lead: Lead) => {
    setSelectedLead(lead)
    setDetailsModalOpen(true)
  }

  const handleReactivateResponse = (lead: Lead) => {
    ui.confirm({
      title: 'Reativar este lead?',
      content: 'O lead permanecerá na etapa atual e apenas o marcador de resposta será removido.',
      okText: 'Reativar',
      cancelText: 'Cancelar',
      onOk: async () => {
        try {
          const updatedLead = await updateLeadResponseStatus(lead.id, { status: 'NONE' })
          setLeads((current) => current.map((item) => item.id === updatedLead.id ? updatedLead : item))
          ui.success('Lead reativado com sucesso')
        } catch {
          ui.error('Não foi possível reativar o lead')
        }
      },
    })
  }

  const handleEdit = (lead: Lead) => {
    if (!canViewLeadContact(lead, user)) {
      ui.warning('Dados de contato restritos até o aceite do lead.')
      return
    }
    setEditingLead(lead)
    setEditModalOpen(true)
  }

  const canDeleteLead = (lead: Lead) =>
    (isAdmin || lead.ownerBrokerId === user?.id) && !lead.saleId

  const handlePermanentDelete = (lead: Lead) => {
    if (!canDeleteLead(lead)) return

    ui.confirm({
      title: 'Excluir lead definitivamente?',
      content: 'Esta ação remove o lead e seu histórico de atribuições. Leads vinculados a vendas não podem ser excluídos.',
      okText: 'Excluir definitivamente',
      okType: 'danger',
      cancelText: 'Cancelar',
      onOk: async () => {
        try {
          await permanentlyDeleteLead(lead.id)
          setLeads((current) => current.filter((item) => item.id !== lead.id))
          setDiscardedLeads((current) => current.filter((item) => item.id !== lead.id))
          setSelectedLead((current) => current?.id === lead.id ? null : current)
          setDetailsModalOpen((open) => open && selectedLead?.id !== lead.id)
          ui.success('Lead excluído definitivamente')
        } catch {
          ui.error('Não foi possível excluir o lead. Verifique se ele possui uma venda vinculada.')
        }
      },
    })
  }

  const handleLeadSaved = async () => {
    setEditModalOpen(false)
    setEditingLead(null)
    const data = await getLeads(dateFilters)
    setLeads(data)
  }

  const handleEditTags = (lead: Lead) => {
    setLeadForTags(lead)
    setTagsModalOpen(true)
  }

  const handleSubmitLeadTags = async (tagIds: string[]) => {
    if (!leadForTags) return
    setSavingLeadTags(true)
    try {
      await setLeadTags(leadForTags.id, tagIds)
      ui.success('Tags atualizadas com sucesso')
      setTagsModalOpen(false)
      setLeadForTags(null)
      const data = await getLeads(dateFilters)
      setLeads(data)
    } catch {
      ui.error('Erro ao atualizar as tags do lead')
    } finally {
      setSavingLeadTags(false)
    }
  }

  const handleQuickTagsChange = async (lead: Lead, tagIds: string[]) => {
    const previousTags = lead.tags
    const nextTags = tagIds
      .map((tagId) => allTags.find((tag) => tag.id === tagId))
      .filter((tag): tag is TagModel => Boolean(tag))

    setLeads((previousLeads) => previousLeads.map((item) => (
      item.id === lead.id ? { ...item, tags: nextTags } : item
    )))
    setSelectedLead((previous) => (
      previous?.id === lead.id ? { ...previous, tags: nextTags } : previous
    ))

    try {
      const updatedLead = await setLeadTags(lead.id, tagIds)
      setLeads((previousLeads) => previousLeads.map((item) => (
        item.id === updatedLead.id ? updatedLead : item
      )))
      setSelectedLead((previous) => (
        previous?.id === updatedLead.id ? updatedLead : previous
      ))
    } catch {
      setLeads((previousLeads) => previousLeads.map((item) => (
        item.id === lead.id ? { ...item, tags: previousTags } : item
      )))
      setSelectedLead((previous) => (
        previous?.id === lead.id ? { ...previous, tags: previousTags } : previous
      ))
      ui.error('Erro ao atualizar as tags do lead')
    }
  }

  const handleRefresh = async (period: LeadDateFilter = dateFilters) => {
    setLoading(true)
    try {
      const data = await getLeads(period)
      setLeads(data)
    } catch {
      ui.error('Erro ao atualizar leads')
    } finally {
      setLoading(false)
    }
  }

  const handleExport = async (format: 'xlsx' | 'pdf') => {
    await downloadLeadsReport(format, {
      ...dateFilters,
      search: searchValue,
      origin: originFilter,
      assignedBrokerIds: brokerFilter,
      pipelineStageId: statusFilter || undefined,
      tagIds: tagFilter,
    })
  }

  const handleClearFilters = () => {
    setSearchValue('')
    setOriginFilter(null)
    setStatusFilter('')
    setSortValue('')
    setTagFilter([])
    setBrokerFilter([])
    setEntryPeriod(undefined)
    void handleRefresh({})
  }

  const handleEntryPeriodChange = (dates: [Dayjs | null, Dayjs | null] | null) => {
    const nextEntryPeriod = dates?.[0] && dates[1]
      ? {
          startDate: dates[0].startOf('day').toISOString(),
          endDate: dates[1].endOf('day').toISOString(),
        }
      : undefined

    setEntryPeriod(nextEntryPeriod)
    void handleRefresh(nextEntryPeriod)
  }

  const loadDiscardedLeads = async () => {
    setDiscardedLoading(true)
    try {
      setDiscardedLeads(await getPendingDiscardedLeads())
    } catch {
      ui.error('Erro ao carregar leads descartados')
    } finally {
      setDiscardedLoading(false)
    }
  }

  const handleDiscardedTreatment = async (action: DiscardedTreatmentAction) => {
    if (!discardedTreatmentLead) return

    if (action.type === 'inactivate') {
      ui.confirm({
        title: 'Inativar lead definitivamente?',
        content: 'O lead será removido da fila e permanecerá apenas no histórico e nas métricas.',
        okText: 'Inativar lead',
        okType: 'danger',
        cancelText: 'Cancelar',
        onOk: async () => {
          setDiscardedTreatmentSubmitting(true)
          try {
            await inactivateDiscardedLead(discardedTreatmentLead.id, action.notes)
            ui.success('Lead inativado com sucesso')
            setDiscardedTreatmentLead(null)
            await loadDiscardedLeads()
          } catch {
            ui.error('Não foi possível inativar o lead')
          } finally {
            setDiscardedTreatmentSubmitting(false)
          }
        },
      })
      return
    }

    setDiscardedTreatmentSubmitting(true)
    try {
      await reactivateDiscardedLead(discardedTreatmentLead.id, {
        pipelineStageId: action.pipelineStageId,
        assignedBrokerId: action.assignedBrokerId,
      })
      ui.success('Lead reativado e redistribuído com sucesso')
      setDiscardedTreatmentLead(null)
      await loadDiscardedLeads()
    } catch {
      ui.error('Não foi possível reativar o lead')
    } finally {
      setDiscardedTreatmentSubmitting(false)
    }
  }

  const getFilteredLeads = () => {
    let filtered = [...leads]

    if (searchValue) {
      const searchLower = searchValue.toLowerCase()
      filtered = filtered.filter(
        (l) =>
          (l.name && l.name.toLowerCase().includes(searchLower)) ||
          (l.email && l.email.toLowerCase().includes(searchLower))
      )
    }

    if (originFilter !== null) {
      filtered = filtered.filter((l) => (l.leadOrigin ?? null) === originFilter)
    }

    if (tagFilter.length > 0) {
      filtered = filtered.filter((l) => l.tags && l.tags.some((t) => tagFilter.includes(t.id)))
    }

    if (brokerFilter.length > 0) {
      filtered = filtered.filter((l) => l.assignedBrokerId && brokerFilter.includes(l.assignedBrokerId))
    }

    if (statusFilter) {
      filtered = filtered.filter((l) => l.pipelineStageId === statusFilter)
    }

    if (sortValue) {
      if (sortValue === 'name-asc') {
        filtered.sort((a, b) => a.name.localeCompare(b.name))
      } else if (sortValue === 'name-desc') {
        filtered.sort((a, b) => b.name.localeCompare(a.name))
      } else if (sortValue === 'date-desc') {
        filtered.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
      }
    }

    return filtered
  }

  const filteredLeads = getFilteredLeads()

  const discardedColumns: ColumnsType<Lead> = [
    {
      title: 'Nome',
      dataIndex: 'name',
      key: 'name',
      render: (name: string) => (
        <Space size="middle" align="center" style={{ cursor: 'pointer' }}>
          <Avatar name={name} size={36} />
          <div>
            <div style={{ fontWeight: 500, fontSize: 14 }}>{name}</div>
          </div>
        </Space>
      ),
    },
    {
      title: 'Motivo',
      dataIndex: 'discardReason',
      key: 'discardReason',
      render: (reason: string | null | undefined) => (
        <Tag color={
          reason === 'WRONG_NUMBER' || reason === 'BLOCKED_ME'
            ? 'red'
            : reason === 'ALREADY_PURCHASED'
              ? 'green'
              : 'orange'
        }>
          {reason === 'WRONG_NUMBER'
            ? 'Número errado'
            : reason === 'OUT_OF_REGION'
              ? 'Fora da região'
              : reason === 'ALREADY_PURCHASED'
                ? 'Já comprou'
                : reason === 'BLOCKED_ME'
                  ? 'Me bloqueou'
                  : reason || 'Não informado'}
        </Tag>
      ),
    },
    {
      title: 'Observação',
      dataIndex: 'discardNotes',
      key: 'discardNotes',
      render: (notes: string | null | undefined) => <Text ellipsis={{ tooltip: notes }}>{notes || '-'}</Text>,
    },
    {
      title: 'Corretor original',
      dataIndex: 'assignedBrokerName',
      key: 'assignedBrokerName',
      render: (name: string | undefined) => <Text type="secondary">{name || '-'}</Text>,
    },
    {
      title: 'Ações',
      key: 'actions',
      width: 120,
      render: (_value: unknown, record: Lead) => (
        <Space>
          <Tooltip title="Tratar lead">
            <Button type="text" icon={<EditOutlined />} onClick={() => setDiscardedTreatmentLead(record)} />
          </Tooltip>
          <Tooltip title="Visualizar detalhes">
            <Button type="text" icon={<EyeOutlined />} onClick={() => handleViewDetails(record)} />
          </Tooltip>
          {isAdmin && (
            <Tooltip title="Excluir definitivamente">
              <Button
                type="text"
                danger
                icon={<DeleteOutlined />}
                onClick={() => handlePermanentDelete(record)}
                aria-label="Excluir definitivamente"
              />
            </Tooltip>
          )}
        </Space>
      ),
    },
  ]

  const baseColumns: ColumnsType<Lead> = [
    {
      title: 'Nome',
      dataIndex: 'name',
      key: 'name',
      render: (name: string) => (
        <Space size="middle" align="center" style={{ cursor: 'pointer' }}>
          <Avatar name={name} size={36} />
          <div>
            <div style={{ fontWeight: 500, fontSize: 14 }}>{name}</div>
          </div>
        </Space>
      ),
    },
    {
      title: 'Observação',
      dataIndex: 'notes',
      key: 'notes',
      width: 240,
      render: (notes: string | undefined) => (
        <Text
          type="secondary"
          ellipsis={{ tooltip: notes ? <span style={{ whiteSpace: 'pre-line' }}>{notes}</span> : false }}
          style={{ maxWidth: 220, display: 'block', fontSize: 13, whiteSpace: 'pre-line' }}
        >
          {notes || '-'}
        </Text>
      ),
    },
    {
      title: 'Enviado para análise em',
      dataIndex: 'sentToAnalysisAt',
      key: 'sentToAnalysisAt',
      width: 180,
      render: (date: string | undefined) => (
        <Text type="secondary" style={{ fontSize: 13 }}>
          {date ? dayjs(date).format('DD/MM/YYYY HH:mm') : '-'}
        </Text>
      ),
    },
    {
      title: 'Tags',
      dataIndex: 'tags',
      key: 'tags',
      render: (tags: Lead['tags'], record: Lead) => (
        <div
          onClick={(e) => {
            e.stopPropagation()
            handleEditTags(record)
          }}
          style={{ cursor: 'pointer' }}
        >
          {tags && tags.length > 0 ? <LeadTagsDisplay tags={tags} /> : <LeadTagsEmptyState />}
        </div>
      ),
    },
    {
      title: 'Etapa',
      dataIndex: 'pipelineStageName',
      key: 'pipelineStageName',
      render: (stageName: string | undefined, record: Lead) => (
        <Tag color={LEAD_STATUS_COLORS[record.status]}>
          {toTitleCase(stageName)}
        </Tag>
      ),
    },
    {
      title: 'Corretor',
      dataIndex: 'assignedBrokerName',
      key: 'assignedBrokerName',
      render: (brokerName: string | undefined) => (
        <Text type="secondary" style={{ fontSize: 13 }}>
          {brokerName || '-'}
        </Text>
      ),
    },
    {
      title: 'Cliente',
      dataIndex: 'customerName',
      key: 'customerName',
      render: (customerName: string | undefined) => (
        <Text type="secondary" style={{ fontSize: 13 }}>
          {customerName ? <Tag color="green">{customerName}</Tag> : <Tag>Não</Tag>}
        </Text>
      ),
    },
    {
      title: 'Criado em',
      dataIndex: 'createdAt',
      key: 'createdAt',
      render: (date: string) => (
        <Text type="secondary" style={{ fontSize: 13 }}>
          {dayjs(date).format('DD/MM/YYYY HH:mm')}
        </Text>
      ),
    },
  ]

  const columns: ColumnsType<Lead> = [
    ...baseColumns,
    {
      title: 'Ações',
      key: 'actions',
      width: 120,
      render: (_: unknown, record: Lead) => (
        <Space size="small">
          <Tooltip title="Visualizar Detalhes">
            <Button
              type="text"
              icon={<EyeOutlined />}
              onClick={() => handleViewDetails(record)}
              style={{ color: isDark ? 'var(--app-base-text)' : undefined }}
            />
          </Tooltip>
          {isAdmin && (
            <Tooltip title="Editar">
              <Button
                type="text"
                icon={<EditOutlined />}
                onClick={(e) => {
                  e.stopPropagation()
                  handleEdit(record)
                }}
                style={{ color: isDark ? 'var(--app-base-text)' : undefined }}
              />
            </Tooltip>
          )}
          {(record.responseStatus === 'STOPPED_RESPONDING' || record.responseStatus === 'NO_RESPONSE') && (
            <Tooltip title="Reativar lead">
              <Button
                type="text"
                icon={<UndoOutlined />}
                onClick={(e) => {
                  e.stopPropagation()
                  handleReactivateResponse(record)
                }}
                style={{ color: isDark ? 'var(--app-base-text)' : undefined }}
              />
            </Tooltip>
          )}
          {canDeleteLead(record) && (
            <Tooltip title="Excluir definitivamente">
              <Button
                type="text"
                danger
                icon={<DeleteOutlined />}
                onClick={(e) => {
                  e.stopPropagation()
                  handlePermanentDelete(record)
                }}
                aria-label="Excluir definitivamente"
                style={{ color: isDark ? 'var(--app-danger)' : undefined }}
              />
            </Tooltip>
          )}
        </Space>
      ),
    },
  ]

  return (
    <>
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: 16,
          marginBottom: 16,
          flexWrap: 'wrap',
        }}
      >
        {isAdmin ? (
          <Tabs
            activeKey={activeView}
            onChange={(key) => {
              const nextView = key as typeof activeView
              setActiveView(nextView)
              if (nextView === 'discarded') void loadDiscardedLeads()
            }}
            items={[
              { key: 'all', label: 'Todos os leads' },
              { key: 'discarded', label: 'Leads descartados' },
            ]}
            style={{ marginBottom: 0 }}
          />
        ) : <div />}
        <Tooltip title="Novo Lead">
          <Button
            type="primary"
            icon={<Plus size={16} weight="bold" />}
            aria-label="Novo Lead"
            onClick={() => setCreateModalOpen(true)}
          />
        </Tooltip>
      </div>

      {activeView === 'all' || !isAdmin ? (
        <>
          <div style={{ display: 'flex', gap: '12px', flexWrap: 'wrap', marginBottom: '24px' }}>
        <Input
          placeholder="Buscar por nome, e-mail..."
          prefix={<SearchOutlined />}
          value={searchValue}
          onChange={(e) => setSearchValue(e.target.value)}
          allowClear
          style={{
            width: 300,
            background: 'var(--app-surface)',
            border: `1px solid ${token.colorBorderSecondary}`,
          }}
        />

        <DatePicker.RangePicker
          value={entryPeriod ? [dayjs(entryPeriod.startDate), dayjs(entryPeriod.endDate)] : null}
          onChange={handleEntryPeriodChange}
          format="DD/MM/YYYY"
          placeholder={['Criação inicial', 'Criação final']}
          style={{ width: 250 }}
        />

        <Select
          placeholder="Origem"
          value={originFilter ?? undefined}
          onChange={(value) => setOriginFilter((value as string) ?? null)}
          allowClear
          style={{ width: 160 }}
        >
          {[...LEAD_ORIGIN_OPTIONS]
            .sort((a, b) => a.label.localeCompare(b.label, 'pt-BR', { sensitivity: 'base' }))
            .map(({ value, label, disabled }) => (
              <Option key={value} value={value} disabled={disabled}>
                {label}
              </Option>
            ))}
        </Select>

        <Select
          mode="multiple"
          placeholder="Tags"
          value={tagFilter}
          onChange={setTagFilter}
          allowClear
          maxTagCount="responsive"
          style={{
            minWidth: 200,
            background: token.colorBgContainer,
          }}
        >
          {[...allTags]
            .sort((a, b) => a.name.localeCompare(b.name, 'pt-BR', { sensitivity: 'base' }))
            .map((tag) => (
              <Option key={tag.id} value={tag.id}>
                <Tag color={tag.color} style={{ marginRight: 0 }}>
                  {tag.name}
                </Tag>
              </Option>
            ))}
        </Select>

        {isAdmin && (
        <Select
          mode="multiple"
          placeholder="Corretores"
          value={brokerFilter}
          onChange={setBrokerFilter}
          allowClear
          maxTagCount="responsive"
          style={{
            minWidth: 200,
            background: token.colorBgContainer,
          }}
        >
          {[...brokers]
            .sort((a, b) => a.name.localeCompare(b.name, 'pt-BR', { sensitivity: 'base' }))
            .map((broker) => (
              <Option key={broker.id} value={broker.id}>
                {broker.name}
              </Option>
            ))}
        </Select>
        )}

        <Select
          placeholder="Etapa"
          value={statusFilter || undefined}
          onChange={setStatusFilter}
          allowClear
          style={{
            width: 220,
            background: token.colorBgContainer,
          }}
        >
          {[...stages]
            .sort((a, b) => a.name.localeCompare(b.name, 'pt-BR', { sensitivity: 'base' }))
            .map((stage) => (
              <Option key={stage.id} value={stage.id}>
                {toTitleCase(stage.name)}
              </Option>
            ))}
        </Select>

        <Select
          placeholder="Ordenar"
          value={sortValue || undefined}
          onChange={setSortValue}
          allowClear
          style={{
            width: 140,
            background: token.colorBgContainer,
          }}
        >
          <Option value="name-asc">Nome (A-Z)</Option>
          <Option value="name-desc">Nome (Z-A)</Option>
          <Option value="date-desc">Mais Recentes</Option>
        </Select>

        <ReportExportActions onExport={handleExport} />

        <Button
          icon={<ReloadOutlined />}
          onClick={() => void handleRefresh()}
          aria-label="Atualizar"
          style={{
            borderColor: token.colorBorderSecondary,
            color: token.colorTextSecondary,
          }}
        />

        <Button
          onClick={handleClearFilters}
          style={{
            borderColor: token.colorBorderSecondary,
            color: token.colorTextSecondary,
          }}
        >
          Limpar Filtros
        </Button>
      </div>

      {filteredLeads.length === 0 && !loading ? (
        <EmptyState
          title="Nenhum lead encontrado"
          description="Comece criando seu primeiro lead."
          actionLabel="Novo Lead"
          onActionClick={() => setCreateModalOpen(true)}
        />
      ) : (
        <DataTable<Lead>
          rowKey="id"
          columns={columns}
          dataSource={filteredLeads}
          loading={loading}
          pagination={{
            current: pagination.current,
            pageSize: pagination.pageSize,
            showSizeChanger: true,
            pageSizeOptions: ['10', '20', '50'],
            onChange: (current, size) => {
              setPagination({ current, pageSize: size })
            },
          }}
          onRow={(record: Lead) => {
            console.log('onRow chamado para lead:', record.id)
            return {
              onClick: () => {
                console.log('onClick disparado para lead:', record.id)
                handleViewDetails(record)
              },
              style: { cursor: 'pointer' },
            }
          }}
        />
      )}
        </>
      ) : (
        <DataTable<Lead>
          rowKey="id"
          columns={discardedColumns}
          dataSource={discardedLeads}
          loading={discardedLoading}
          locale={{ emptyText: 'Nenhum lead descartado pendente' }}
          pagination={{
            current: discardedPagination.current,
            pageSize: discardedPagination.pageSize,
            showSizeChanger: true,
            pageSizeOptions: ['10', '20', '50'],
            onChange: (current, pageSize) => setDiscardedPagination({ current, pageSize }),
          }}
        />
      )}

      {/* Modal de Detalhes */}
      <Modal
        title="Detalhes do Lead"
        open={detailsModalOpen}
        onCancel={() => {
          setDetailsModalOpen(false)
          setSelectedLead(null)
        }}
        footer={[
          ...(detailsActiveTab === 'details' && selectedLead && canViewLeadContact(selectedLead, user)
            ? [
                <Button key="edit" type="primary" onClick={() => {
                  setDetailsModalOpen(false)
                  handleEdit(selectedLead!)
                }}>
                  Editar
                </Button>,
              ]
            : []),
        ]}
        width={900}
        destroyOnClose
        styles={{
          content: {
            background: isDark ? '#0D1126' : '#f9fafc',
            border: isDark ? '1px solid rgba(255,255,255,0.08)' : '1px solid rgba(15,23,42,0.08)',
            boxShadow: isDark ? '0 20px 60px rgba(0,0,0,0.65)' : '0 25px 80px rgba(15,23,42,0.25)',
            borderRadius: 20,
          },
          body: { maxHeight: '80vh', overflowY: 'auto', paddingRight: 4 },
        }}
      >
        {selectedLead && (
          <LeadDetailsTabs
            lead={selectedLead}
            availableTags={allTags}
            onTagsChange={handleQuickTagsChange}
            onActiveTabChange={setDetailsActiveTab}
          />
        )}
      </Modal>

      <LeadFormModal
        open={editModalOpen}
        onCancel={() => {
          setEditModalOpen(false)
          setEditingLead(null)
        }}
        onSaved={handleLeadSaved}
        onDiscarded={async () => {
          setEditModalOpen(false)
          setEditingLead(null)
          await handleRefresh()
          if (activeView === 'discarded') await loadDiscardedLeads()
        }}
        initialValues={editingLead || undefined}
      />

      <LeadFormModal
        open={createModalOpen}
        availableStages={stages}
        stagesLoading={stagesLoading}
        onCancel={() => setCreateModalOpen(false)}
        onSaved={async () => {
          setCreateModalOpen(false)
          const data = await getLeads(dateFilters)
          setLeads(data)
        }}
      />

      <LeadDiscardedTreatmentModal
        open={discardedTreatmentLead !== null}
        lead={discardedTreatmentLead}
        stages={stages}
        brokers={brokers}
        submitting={discardedTreatmentSubmitting}
        onCancel={() => setDiscardedTreatmentLead(null)}
        onSubmit={handleDiscardedTreatment}
      />

      <LeadTagsModal
        open={tagsModalOpen}
        lead={leadForTags}
        tags={allTags}
        submitting={savingLeadTags}
        onCancel={() => {
          setTagsModalOpen(false)
          setLeadForTags(null)
        }}
        onSubmit={handleSubmitLeadTags}
      />
    </>
  )
}

export default LeadsManagement
