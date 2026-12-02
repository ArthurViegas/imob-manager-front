import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { Button, Card, DatePicker, Input, Select, Spin, Tag, Typography, theme } from 'antd'
import type { ColumnsType } from 'antd/es/table'
import { ReloadOutlined, SearchOutlined } from '@ant-design/icons'
import dayjs, { type Dayjs } from 'dayjs'
import { useAuth } from '../../../contexts/AuthContext'
import { ProfileType, type User } from '../../../types/auth'
import type { LeadPdvItem } from '../../../types/leadPdv'
import type { LeadBusinessStatus } from '../../../types/leadBusinessStatus'
import type { LeadDateFilter } from '../../../types/dateFilter'
import type { Tag as TagModel } from '../../../types/tag'
import { getAnalysisLeads, updateLeadPdv } from '../../../services/leadService'
import { getLeadBusinessStatuses } from '../../../services/leadBusinessStatusService'
import { getBrokers } from '../../../services/userService'
import { getTags } from '../../../services/tagService'
import { useUiFeedback } from '../../../hooks/useUiFeedback'
import { useThemeMode } from '../../../contexts/ThemeContext'
import { useBreakpoint } from '../../../hooks/useBreakpoint'
import { DataTable, EmptyState } from '../../components/management'
import LeadTagsDisplay from '../../components/LeadTags/LeadTagsDisplay'
import { getBusinessStatusTagColor } from '../../../utils/statusTagColors'

const { Text } = Typography

type EditableField = 'tags' | 'status' | 'notes'
type EditableCell = { leadId: string; field: EditableField } | null

type SavePatch = {
  businessStatusId?: string | null
  tagIds?: string[]
  analysisNotes?: string
}

const formatDate = (value?: string) => (value ? dayjs(value).format('DD/MM/YYYY') : '-')

const LeadPdv: React.FC = () => {
  const ui = useUiFeedback()
  const { user } = useAuth()
  const { mode } = useThemeMode()
  const { isMobile } = useBreakpoint()
  const { token } = theme.useToken()
  const canFilterByBroker = user?.profileType === ProfileType.ADMIN
    || user?.profileType === ProfileType.REGIONAL_MASTER

  const [leads, setLeads] = useState<LeadPdvItem[]>([])
  const [businessStatuses, setBusinessStatuses] = useState<LeadBusinessStatus[]>([])
  const [brokers, setBrokers] = useState<User[]>([])
  const [tags, setTags] = useState<TagModel[]>([])
  const [loading, setLoading] = useState(false)
  const [filters, setFilters] = useState({ search: '', brokerId: '', tagIds: [] as string[], businessStatusIds: [] as string[] })
  const [analysisPeriod, setAnalysisPeriod] = useState<LeadDateFilter | undefined>()
  const [editingCell, setEditingCell] = useState<EditableCell>(null)
  const [noteDraft, setNoteDraft] = useState('')
  const [savingKey, setSavingKey] = useState<string | null>(null)
  const [tagDraft, setTagDraft] = useState<string[]>([])
  const [pendingTagIds, setPendingTagIds] = useState<{ leadId: string; tagIds: string[] } | null>(null)
  const tagDraftRef = useRef<string[]>([])
  const [pagination, setPagination] = useState({ current: 1, pageSize: 20 })

  const loadData = useCallback(async (period?: LeadDateFilter) => {
    setLoading(true)
    try {
      const [leadData, brokerData, tagData, businessStatusData] = await Promise.all([
        getAnalysisLeads(undefined, period),
        getBrokers(),
        getTags('Lead'),
        getLeadBusinessStatuses(),
      ])
      setLeads(leadData)
      setBusinessStatuses(businessStatusData)
      setBrokers(brokerData.filter((broker) => broker.profileType === ProfileType.BROKER || (broker.profileType === ProfileType.ADMIN || broker.profileType === ProfileType.REGIONAL_MASTER)))
      setTags(tagData)
    } catch {
      ui.error('Erro ao carregar os leads em análise')
    } finally {
      setLoading(false)
    }
  }, [ui])

  useEffect(() => {
    void loadData()
  }, [loadData])

  const handleAnalysisPeriodChange = (dates: [Dayjs | null, Dayjs | null] | null) => {
    const nextPeriod = dates?.[0] && dates[1]
      ? {
          analysisStartDate: dates[0].startOf('day').toISOString(),
          analysisEndDate: dates[1].endOf('day').toISOString(),
        }
      : undefined

    setAnalysisPeriod(nextPeriod)
    void loadData(nextPeriod)
  }

  const businessStatusOptions = useMemo(() => [...businessStatuses]
    .sort((left, right) => left.order - right.order)
    .map((status) => {
      const text = `${status.order} - ${status.name}`
      return {
        value: status.id,
        label: <Tag color={getBusinessStatusTagColor(status.order)} style={{ margin: 0 }}>{text}</Tag>,
        searchLabel: text,
      }
    }), [businessStatuses])

  const brokerMinWidth = useMemo(() => {
    const longestName = Math.max(
      0,
      ...brokers.map((broker) => broker.name.length),
      ...leads.map((lead) => lead.assignedBrokerName?.length ?? 0),
    )
    return Math.max(96, Math.min(180, longestName * 7 + 24))
  }, [brokers, leads])

  const statusColumnWidth = useMemo(() => {
    const longestLabel = Math.max(6, ...businessStatusOptions.map((status) => status.searchLabel.length))
    return Math.max(128, Math.min(220, longestLabel * 8 + 32))
  }, [businessStatusOptions])

  const filteredLeads = useMemo(() => {
    const search = filters.search.trim().toLowerCase()
    const result = leads.filter((lead) => {
      if (search && !lead.name.toLowerCase().includes(search)) return false
      if (filters.brokerId && lead.assignedBrokerId !== filters.brokerId) return false
      if (filters.tagIds.length && !filters.tagIds.some((tagId) => lead.tags?.some((tag) => tag.id === tagId))) return false
      if (filters.businessStatusIds.length && !filters.businessStatusIds.includes(lead.businessStatus?.id ?? '')) return false
      return true
    })

    return result
  }, [filters, leads])

  const fieldKey = (leadId: string, field: EditableField) => `${leadId}:${field}`

  const saveCell = async (lead: LeadPdvItem, field: EditableField, patch: SavePatch) => {
    const key = fieldKey(lead.id, field)
    if (savingKey === key) return

    const payload = {
      businessStatusId: patch.businessStatusId !== undefined ? patch.businessStatusId : lead.businessStatus?.id ?? null,
      tagIds: patch.tagIds ?? lead.tags?.map((tag) => tag.id) ?? [],
      analysisNotes: patch.analysisNotes !== undefined ? patch.analysisNotes : lead.analysisNotes ?? '',
    }

    const currentValue = field === 'status'
      ? payload.businessStatusId
      : field === 'tags'
        ? payload.tagIds.join(',')
        : payload.analysisNotes
    const previousValue = field === 'status'
      ? lead.businessStatus?.id ?? null
      : field === 'tags'
        ? (lead.tags?.map((tag) => tag.id) ?? []).join(',')
        : lead.analysisNotes ?? ''

    if (currentValue === previousValue) {
      setEditingCell(null)
      return
    }

    if (field === 'tags') {
      setPendingTagIds({ leadId: lead.id, tagIds: payload.tagIds })
    }
    setSavingKey(key)
    setEditingCell(null)
    try {
      const updated = await updateLeadPdv(lead.id, payload)
      setLeads((current) => current.map((item) => item.id === lead.id ? updated : item))
      ui.success('Lead atualizado com sucesso')
    } catch {
      ui.error('Erro ao salvar a alteração do lead')
    } finally {
      setSavingKey(null)
      if (field === 'tags') setPendingTagIds(null)
    }
  }

  const startNoteEditing = (lead: LeadPdvItem) => {
    if (savingKey) return
    setNoteDraft(lead.analysisNotes ?? '')
    setEditingCell({ leadId: lead.id, field: 'notes' })
  }

  const startTagEditing = (lead: LeadPdvItem) => {
    if (savingKey) return
    const selectedTagIds = lead.tags?.map((tag) => tag.id) ?? []
    tagDraftRef.current = selectedTagIds
    setTagDraft(selectedTagIds)
    setEditingCell({ leadId: lead.id, field: 'tags' })
  }

  const renderStatus = (lead: LeadPdvItem) => {
    const isEditing = editingCell?.leadId === lead.id && editingCell.field === 'status'
    const isSaving = savingKey === fieldKey(lead.id, 'status')

    if (isEditing) {
      return (
        <Select
          autoFocus
          open
          value={lead.businessStatus?.id}
          options={businessStatusOptions}
          loading={isSaving}
          disabled={isSaving}
          showSearch
          optionFilterProp="searchLabel"
          popupMatchSelectWidth={false}
          onChange={(value) => void saveCell(lead, 'status', { businessStatusId: value ?? null })}
          onBlur={() => setEditingCell(null)}
          style={{ width: '100%', minWidth: 0 }}
          size="small"
          aria-label={`Status de ${lead.name}`}
        />
      )
    }

    return (
      <Tag
        color={getBusinessStatusTagColor(lead.businessStatus?.order)}
        tabIndex={0}
        onClick={() => setEditingCell({ leadId: lead.id, field: 'status' })}
        onKeyDown={(event) => {
          if (event.key === 'Enter' || event.key === ' ') setEditingCell({ leadId: lead.id, field: 'status' })
        }}
        style={{ maxWidth: '100%', margin: 0, cursor: 'pointer', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}
      >
        {lead.businessStatus ? `${lead.businessStatus.order} - ${lead.businessStatus.name}` : '-'}
      </Tag>
    )
  }

  const renderTags = (lead: LeadPdvItem) => {
    const isEditing = editingCell?.leadId === lead.id && editingCell.field === 'tags'
    const isSaving = savingKey === fieldKey(lead.id, 'tags')

    if (isEditing) {
      return (
        <Select
          autoFocus
          open
          mode="multiple"
          value={tagDraft}
          options={tags.map((tag) => ({
            value: tag.id,
            label: <Tag color={tag.color} style={{ margin: 0 }}>{tag.name}</Tag>,
            searchLabel: tag.name,
          }))}
          loading={isSaving}
          disabled={isSaving}
          showSearch
          optionFilterProp="searchLabel"
          popupMatchSelectWidth={false}
          maxTagCount="responsive"
          tagRender={(props) => {
            const tag = tags.find((item) => item.id === props.value)
            return (
              <Tag
                color={tag?.color}
                closable={props.closable}
                onClose={props.onClose}
                style={{ marginInlineEnd: 4 }}
              >
                {tag?.name ?? props.label}
              </Tag>
            )
          }}
          onChange={(value) => {
            setTagDraft(value)
            tagDraftRef.current = value
          }}
          onOpenChange={(open) => {
            if (!open) void saveCell(lead, 'tags', { tagIds: tagDraftRef.current })
          }}
          style={{ width: '100%', minWidth: 0 }}
          size="small"
          aria-label={`Tags de ${lead.name}`}
        />
      )
    }

    if (isSaving && pendingTagIds?.leadId === lead.id) {
      const pendingTags = tags.filter((tag) => pendingTagIds.tagIds.includes(tag.id))
      return (
        <div style={{ display: 'flex', alignItems: 'center', gap: 8, minWidth: 0 }} aria-label={`Salvando tags de ${lead.name}`}>
          {pendingTags.length ? <LeadTagsDisplay tags={pendingTags} maxVisible={2} showTooltips={false} /> : <Text type="secondary">-</Text>}
          <Spin size="small" />
        </div>
      )
    }

    return (
      <div
        tabIndex={0}
        onClick={() => startTagEditing(lead)}
        onKeyDown={(event) => {
          if (event.key === 'Enter' || event.key === ' ') startTagEditing(lead)
        }}
        style={{ minWidth: 0, cursor: 'pointer' }}
        aria-label={`Editar tags de ${lead.name}`}
      >
        {lead.tags?.length ? <LeadTagsDisplay tags={lead.tags} maxVisible={2} showTooltips={false} /> : <Text type="secondary">-</Text>}
      </div>
    )
  }

  const renderNotes = (lead: LeadPdvItem) => {
    const isEditing = editingCell?.leadId === lead.id && editingCell.field === 'notes'
    const isSaving = savingKey === fieldKey(lead.id, 'notes')

    if (isEditing) {
      return (
        <Input.TextArea
          autoFocus
          value={noteDraft}
          placeholder="Sem observação"
          rows={1}
          autoSize={{ minRows: 1, maxRows: 3 }}
          disabled={isSaving}
          onChange={(event) => setNoteDraft(event.target.value)}
          onBlur={() => void saveCell(lead, 'notes', { analysisNotes: noteDraft })}
          onKeyDown={(event) => {
            if (event.key === 'Enter' && (event.ctrlKey || event.metaKey)) {
              event.preventDefault()
              event.currentTarget.blur()
            }
          }}
          aria-label={`Observação de ${lead.name}`}
        />
      )
    }

    return (
      <Text
        tabIndex={0}
        onClick={() => startNoteEditing(lead)}
        onKeyDown={(event) => {
          if (event.key === 'Enter' || event.key === ' ') startNoteEditing(lead)
        }}
        style={{ display: 'block', cursor: 'pointer', minWidth: 0, minHeight: 22 }}
      >
        {lead.analysisNotes || '-'}
      </Text>
    )
  }

  const columns: ColumnsType<LeadPdvItem> = [
    {
      title: 'Corretor',
      key: 'broker',
      width: '9%',
      minWidth: brokerMinWidth,
      sorter: (left, right) => (left.assignedBrokerName || '').localeCompare(right.assignedBrokerName || '', 'pt-BR', { sensitivity: 'base' }),
      sortDirections: ['ascend', 'descend'],
      showSorterTooltip: false,
      render: (_value, lead) => <Text ellipsis>{lead.assignedBrokerName || '-'}</Text>,
    },
    {
      title: 'Data de envio',
      dataIndex: 'sentToAnalysisAt',
      key: 'sentToAnalysisAt',
      width: '14%',
      minWidth: 112,
      sorter: (left, right) => new Date(left.sentToAnalysisAt ?? 0).getTime() - new Date(right.sentToAnalysisAt ?? 0).getTime(),
      defaultSortOrder: 'descend',
      sortDirections: ['descend', 'ascend'],
      showSorterTooltip: false,
      render: (value: string | undefined) => <Text type="secondary">{formatDate(value)}</Text>,
    },
    {
      title: 'Cliente',
      dataIndex: 'name',
      key: 'name',
      width: '15%',
      minWidth: 150,
      sorter: (left, right) => left.name.localeCompare(right.name, 'pt-BR', { sensitivity: 'base' }),
      render: (value: string) => <Text ellipsis>{value}</Text>,
    },
    {
      title: 'Tag',
      key: 'tags',
      width: '18%',
      render: (_value, lead) => renderTags(lead),
    },
    {
      title: 'Status',
      key: 'businessStatus',
      width: statusColumnWidth,
      minWidth: statusColumnWidth,
      sorter: (left, right) => (left.businessStatus?.order ?? Number.MAX_SAFE_INTEGER) - (right.businessStatus?.order ?? Number.MAX_SAFE_INTEGER),
      render: (_value, lead) => renderStatus(lead),
    },
    {
      title: 'Observação',
      key: 'analysisNotes',
      render: (_value, lead) => renderNotes(lead),
    },
  ]

  const renderMobileCard = (lead: LeadPdvItem) => (
    <Card
      key={lead.id}
      size="small"
      style={{
        background: mode === 'dark' ? 'var(--app-surface)' : token.colorBgContainer,
        borderColor: token.colorBorderSecondary,
      }}
      styles={{ body: { display: 'grid', gap: 12 } }}
    >
      <div>
        <Text type="secondary" style={{ display: 'block', fontSize: 12 }}>Corretor</Text>
        <Text ellipsis>{lead.assignedBrokerName || '-'}</Text>
      </div>
      <div>
        <Text type="secondary" style={{ display: 'block', fontSize: 12 }}>Data de envio</Text>
        <Text>{formatDate(lead.sentToAnalysisAt)}</Text>
      </div>
      <div>
        <Text type="secondary" style={{ display: 'block', fontSize: 12 }}>Cliente</Text>
        <Text ellipsis>{lead.name}</Text>
      </div>
      <div>
        <Text type="secondary" style={{ display: 'block', fontSize: 12 }}>Tag</Text>
        {renderTags(lead)}
      </div>
      <div>
        <Text type="secondary" style={{ display: 'block', fontSize: 12 }}>Status</Text>
        {renderStatus(lead)}
      </div>
      <div>
        <Text type="secondary" style={{ display: 'block', fontSize: 12 }}>Observação</Text>
        {renderNotes(lead)}
      </div>
    </Card>
  )

  return (
    <div
      aria-busy={loading || Boolean(savingKey)}
      style={{
        padding: isMobile ? '16px 12px' : 24,
        cursor: loading || savingKey ? 'wait' : 'default',
      }}
    >
      <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap', marginBottom: 16 }}>
        <Input
          placeholder="Buscar por nome"
          prefix={<SearchOutlined />}
          value={filters.search}
          onChange={(event) => setFilters((current) => ({ ...current, search: event.target.value }))}
          allowClear
          style={{ width: isMobile ? '100%' : 260 }}
        />
        {canFilterByBroker && (
          <Select
            placeholder="Corretor"
            allowClear
            value={filters.brokerId || undefined}
            onChange={(value) => setFilters((current) => ({ ...current, brokerId: value || '' }))}
            options={brokers.map((broker) => ({ value: broker.id, label: broker.name }))}
            showSearch
            optionFilterProp="label"
            popupMatchSelectWidth={false}
            style={{ width: isMobile ? '100%' : 200 }}
          />
        )}
        <Select
          mode="multiple"
          placeholder="Tags"
          allowClear
          value={filters.tagIds}
          onChange={(value) => setFilters((current) => ({ ...current, tagIds: value }))}
          options={tags.map((tag) => ({
            value: tag.id,
            label: <Tag color={tag.color} style={{ margin: 0 }}>{tag.name}</Tag>,
            searchLabel: tag.name,
          }))}
          showSearch
          optionFilterProp="searchLabel"
          popupMatchSelectWidth={false}
          maxTagCount="responsive"
          tagRender={(props) => {
            const tag = tags.find((item) => item.id === props.value)
            return (
              <Tag
                color={tag?.color}
                closable={props.closable}
                onClose={props.onClose}
                style={{ marginInlineEnd: 4 }}
              >
                {tag?.name ?? props.label}
              </Tag>
            )
          }}
          style={{ width: isMobile ? '100%' : 220 }}
        />
        <Select
          mode="multiple"
          placeholder="Status"
          allowClear
          value={filters.businessStatusIds}
          onChange={(value) => setFilters((current) => ({ ...current, businessStatusIds: value }))}
          options={businessStatusOptions}
          showSearch
          optionFilterProp="searchLabel"
          popupMatchSelectWidth={false}
          maxTagCount="responsive"
          tagRender={(props) => {
            const status = businessStatuses.find((item) => item.id === props.value)
            return (
              <Tag
                color={getBusinessStatusTagColor(status?.order)}
                closable={props.closable}
                onClose={props.onClose}
                style={{ marginInlineEnd: 4 }}
              >
                {status ? `${status.order} - ${status.name}` : props.label}
              </Tag>
            )
          }}
          style={{ width: isMobile ? '100%' : 220 }}
        />
        <DatePicker.RangePicker
          value={analysisPeriod ? [dayjs(analysisPeriod.analysisStartDate), dayjs(analysisPeriod.analysisEndDate)] : null}
          onChange={handleAnalysisPeriodChange}
          format="DD/MM/YYYY"
          placeholder={['Análise inicial', 'Análise final']}
          style={{ width: isMobile ? '100%' : 250 }}
        />
        <Button
          aria-label="Atualizar"
          icon={<ReloadOutlined />}
          onClick={() => void loadData(analysisPeriod)}
          loading={loading}
        />
      </div>
      <div style={{ marginBottom: 16, color: token.colorTextSecondary, fontSize: 12 }}>
        {filteredLeads.length} lead(s) em análise
      </div>
      {filteredLeads.length === 0 && !loading ? (
        <EmptyState title="Nenhum lead em análise encontrado" description="Leads aparecem aqui depois que entram em análise." />
      ) : isMobile ? (
        <div style={{ display: 'grid', gap: 12 }}>{filteredLeads.map(renderMobileCard)}</div>
      ) : (
        <DataTable<LeadPdvItem>
          rowKey="id"
          columns={columns}
          dataSource={filteredLeads}
          loading={loading}
          tableLayout="auto"
          pagination={{
            current: pagination.current,
            pageSize: pagination.pageSize,
            showSizeChanger: true,
            pageSizeOptions: ['10', '20', '50', '100'],
            onChange: (current, pageSize) => setPagination({ current, pageSize }),
          }}
        />
      )}
    </div>
  )
}

export default LeadPdv
