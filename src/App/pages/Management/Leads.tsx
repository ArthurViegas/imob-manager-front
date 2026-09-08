import React, { useEffect, useState } from 'react'
import { Button, Modal, Form, Input, Tooltip, Space, Typography, Select, theme, Row, Col, Tag } from 'antd'
import type { ColumnsType } from 'antd/es/table'
import { EditOutlined, ReloadOutlined, SearchOutlined, EyeOutlined } from '@ant-design/icons'
import { MagnifyingGlass, Target } from '@phosphor-icons/react'
import { getLeads, createLead, setLeadTags } from '../../../services/leadService'
import { getTags } from '../../../services/tagService'
import type { Tag as TagModel } from '../../../types/tag'
import { getBrokers } from '../../../services/userService'
import type { User } from '../../../types/auth'
import {
  Lead,
  LeadSource,
  LeadStatus,
  LEAD_STATUS_LABELS,
  LEAD_STATUS_COLORS,
  canViewLeadContact,
} from '../../../types/lead'
import {
  GENDER_OPTIONS,
  AGE_RANGE_OPTIONS,
  CITY_OPTIONS,
  INCOME_RANGE_OPTIONS,
  EMPLOYMENT_TYPE_OPTIONS,
  LEAD_ORIGIN_OPTIONS,
  PRIORITY_OPTIONS,
  PRIORITY_COLORS,
  ANALYSIS_STATUS_OPTIONS,
  BUILDER_NAME_OPTIONS,
  getLabelFromValue,
} from '../../../constants/leadConstants'
import { useAuth } from '../../../contexts/AuthContext'
import { ProfileType } from '../../../types/auth'
import FloatingActionButton from '../../components/FloatingActionButton/FloatingActionButton'
import { useUiFeedback } from '../../../hooks/useUiFeedback'
import { PageHeader, DataTable, Avatar, EmptyState } from '../../components/management'
import { useThemeMode } from '../../../contexts/ThemeContext'
import FormSectionCard from '../../components/forms/FormSectionCard'
import ToggleFormItem from '../../components/forms/ToggleFormItem'
import { LeadDetailsGrid } from '../../components/LeadDetailsGrid'
import LeadFormModal from '../../components/modais/LeadFormModal'
import LeadTagsDisplay, { LeadTagsEmptyState } from '../../components/LeadTags/LeadTagsDisplay'
import LeadTagsModal from '../../components/modais/LeadTagsModal'
import dayjs from 'dayjs'

const { Text } = Typography
const { Option } = Select

const LeadsManagement: React.FC = () => {
  const ui = useUiFeedback()
  const { user } = useAuth()
  const { mode } = useThemeMode()
  const { token } = theme.useToken()
  const isDark = mode === 'dark'
  const isAdmin = user?.profileType === ProfileType.ADMIN
  const [leads, setLeads] = useState<Lead[]>([])
  const [loading, setLoading] = useState(false)
  const [createModalOpen, setCreateModalOpen] = useState(false)
  const [createForm] = Form.useForm()
  const [editingLead, setEditingLead] = useState<Lead | null>(null)
  const [editModalOpen, setEditModalOpen] = useState(false)
  const [selectedLead, setSelectedLead] = useState<Lead | null>(null)
  const [detailsModalOpen, setDetailsModalOpen] = useState(false)
  const [searchValue, setSearchValue] = useState('')
  const [statusFilter, setStatusFilter] = useState<string>('')
  const [sortValue, setSortValue] = useState<string>('')
  const [tagFilter, setTagFilter] = useState<string[]>([])
  const [allTags, setAllTags] = useState<TagModel[]>([])
  const [tagsModalOpen, setTagsModalOpen] = useState(false)
  const [leadForTags, setLeadForTags] = useState<Lead | null>(null)
  const [savingLeadTags, setSavingLeadTags] = useState(false)
  const [brokerFilter, setBrokerFilter] = useState<string[]>([])
  const [brokers, setBrokers] = useState<User[]>([])

  useEffect(() => {
    const fetchLeads = async () => {
      setLoading(true)
      try {
        const data = await getLeads()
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
        const data = await getTags()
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
  }, [])

  const handleCreateSave = async (values: { name: string; email?: string; phoneNumber?: string; notes?: string; active?: boolean }) => {
    try {
      const payload = {
        ...values,
        source: LeadSource.Other,
        status: LeadStatus.New,
        pipelineStageId: '',
        visitScheduled: false,
        isLost: false,
        active: values.active ?? true,
        organizationId: user?.organizationId,
      }

      await createLead(payload)
      ui.success('Lead criado com sucesso!')
      setCreateModalOpen(false)
      createForm.resetFields()
      const data = await getLeads()
      setLeads(data)
    } catch {
      ui.error('Erro ao criar lead')
    }
  }

  const handleViewDetails = (lead: Lead) => {
    setSelectedLead(lead)
    setDetailsModalOpen(true)
  }

  const handleEdit = (lead: Lead) => {
    if (!canViewLeadContact(lead, user)) {
      ui.warning('Dados de contato restritos até o aceite do lead.')
      return
    }
    setEditingLead(lead)
    setEditModalOpen(true)
  }

  const handleLeadSaved = async () => {
    setEditModalOpen(false)
    setEditingLead(null)
    const data = await getLeads()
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
      const data = await getLeads()
      setLeads(data)
    } catch {
      ui.error('Erro ao atualizar as tags do lead')
    } finally {
      setSavingLeadTags(false)
    }
  }

  const handleOpenCreateModal = () => {
    setCreateModalOpen(true)
    createForm.resetFields()
    createForm.setFieldsValue({ active: true })
  }

  const handleRefresh = async () => {
    setLoading(true)
    try {
      const data = await getLeads()
      setLeads(data)
    } catch {
      ui.error('Erro ao atualizar leads')
    } finally {
      setLoading(false)
    }
  }

  const handleClearFilters = () => {
    setSearchValue('')
    setStatusFilter('')
    setSortValue('')
    setTagFilter([])
    setBrokerFilter([])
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

    if (tagFilter.length > 0) {
      filtered = filtered.filter((l) => l.tags && l.tags.some((t) => tagFilter.includes(t.id)))
    }

    if (brokerFilter.length > 0) {
      filtered = filtered.filter((l) => l.assignedBrokerId && brokerFilter.includes(l.assignedBrokerId))
    }

    if (statusFilter) {
      const statusNum = parseInt(statusFilter)
      if (!isNaN(statusNum)) {
        filtered = filtered.filter((l) => l.status === statusNum)
      }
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
      title: 'E-mail',
      dataIndex: 'email',
      key: 'email',
      render: (email: string, record: Lead) => (
        <Text type="secondary" style={{ fontSize: 13 }}>
          {record.contactInfoRestricted ? '🔒 Restrito' : email || '-'}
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
      title: 'Status',
      dataIndex: 'status',
      key: 'status',
      render: (status: LeadStatus) => (
        <Tag color={LEAD_STATUS_COLORS[status]}>
          {LEAD_STATUS_LABELS[status]}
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
        </Space>
      ),
    },
  ]

  return (
    <>
      <PageHeader />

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
          {allTags.map((tag) => (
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
          {brokers.map((broker) => (
            <Option key={broker.id} value={broker.id}>
              {broker.name}
            </Option>
          ))}
        </Select>
        )}

        <Select
          placeholder="Status"
          value={statusFilter || undefined}
          onChange={setStatusFilter}
          allowClear
          style={{
            width: 200,
            background: token.colorBgContainer,
          }}
        >
          {Object.entries(LEAD_STATUS_LABELS).map(([key, label]) => (
            <Option key={key} value={key}>
              {label}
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

        <Button
          icon={<ReloadOutlined />}
          onClick={handleRefresh}
          style={{
            borderColor: token.colorBorderSecondary,
            color: token.colorTextSecondary,
          }}
        >
          Atualizar
        </Button>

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
          description="Comece importando ou criando seus primeiros leads."
          actionLabel="+ Novo Lead"
          onActionClick={handleOpenCreateModal}
        />
      ) : (
        <DataTable<Lead>
          rowKey="id"
          columns={columns}
          dataSource={filteredLeads}
          loading={loading}
          pagination={{
            pageSize: 10,
            showSizeChanger: true,
            pageSizeOptions: ['10', '20', '50'],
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

      {/* Modal de Detalhes */}
      <Modal
        title="Detalhes do Lead"
        open={detailsModalOpen}
        onCancel={() => {
          setDetailsModalOpen(false)
          setSelectedLead(null)
        }}
        footer={[
          <Button key="close" onClick={() => {
            setDetailsModalOpen(false)
            setSelectedLead(null)
          }}>
            Fechar
          </Button>,
          <Button key="tags" onClick={() => handleEditTags(selectedLead!)}>
            Editar Tags
          </Button>,
          ...(selectedLead && canViewLeadContact(selectedLead, user)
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
          <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
            {selectedLead.contactInfoRestricted && (
              <div style={{ padding: '10px 14px', borderRadius: 10, background: 'rgba(250, 173, 20, 0.12)', border: '1px solid rgba(250, 173, 20, 0.35)', fontSize: 13 }}>
                Dados de contato e informações pessoais ficam visíveis após o aceite do lead.
              </div>
            )}
            <LeadDetailsGrid
              title="Informações Básicas"
              fields={[
                { label: 'Nome', value: selectedLead.name },
                { label: 'E-mail', value: selectedLead.email || '-' },
                { label: 'Telefone', value: selectedLead.phoneNumber || '-' },
                {
                  label: 'Status',
                  value: (
                    <Tag color={LEAD_STATUS_COLORS[selectedLead.status]}>
                      {LEAD_STATUS_LABELS[selectedLead.status]}
                    </Tag>
                  ),
                },
                { label: 'Corretor', value: selectedLead.assignedBrokerName || '-' },
                {
                  label: 'Cliente',
                  value: selectedLead.customerName ? (
                    <Tag color="green">{selectedLead.customerName}</Tag>
                  ) : (
                    <Tag>Não</Tag>
                  ),
                },
              ]}
            />

            <LeadDetailsGrid
              title="Informações Pessoais"
              fields={[
                { label: 'Gênero', value: getLabelFromValue(GENDER_OPTIONS, selectedLead.gender) },
                { label: 'Faixa Etária', value: getLabelFromValue(AGE_RANGE_OPTIONS, selectedLead.ageRange) },
                { label: 'Cidade', value: getLabelFromValue(CITY_OPTIONS, selectedLead.city) },
              ]}
            />

            <LeadDetailsGrid
              title="Informações Financeiras"
              fields={[
                { label: 'Faixa de Renda', value: getLabelFromValue(INCOME_RANGE_OPTIONS, selectedLead.incomeRange) },
                { label: 'Tipo de Atuação', value: getLabelFromValue(EMPLOYMENT_TYPE_OPTIONS, selectedLead.employmentType) },
              ]}
            />

            <LeadDetailsGrid
              title="Origem e Análise"
              fields={[
                { label: 'Origem do Lead', value: getLabelFromValue(LEAD_ORIGIN_OPTIONS, selectedLead.leadOrigin) },
                {
                  label: 'Prioridade',
                  value:
                    selectedLead.priority !== undefined ? (
                      <Tag color={PRIORITY_COLORS[selectedLead.priority] || 'default'}>
                        {getLabelFromValue(PRIORITY_OPTIONS, selectedLead.priority)}
                      </Tag>
                    ) : (
                      '-'
                    ),
                },
                { label: 'Status da Análise', value: getLabelFromValue(ANALYSIS_STATUS_OPTIONS, selectedLead.analysisStatus) },
                { label: 'VGV', value: selectedLead.vgv || '-' },
                {
                  label: 'Observações da Análise',
                  value: selectedLead.analysisNotes || '-',
                  span: 2,
                },
              ]}
            />

            <LeadDetailsGrid
              title="Informações do Imóvel"
              fields={[
                { label: 'Construtora', value: getLabelFromValue(BUILDER_NAME_OPTIONS, selectedLead.builderName) },
                { label: 'Empreendimento', value: selectedLead.projectName || '-' },
                { label: 'Corretor do Imóvel', value: selectedLead.brokerName || '-' },
              ]}
            />

            <LeadDetailsGrid
              title="Informações de Visita"
              fields={[
                { label: 'Visita Agendada', value: selectedLead.visitScheduled ? 'Sim' : 'Não' },
                {
                  label: 'Data da Visita',
                  value: selectedLead.visitDate ? dayjs(selectedLead.visitDate).format('DD/MM/YYYY HH:mm') : '-',
                },
                {
                  label: 'Data que Recebeu o Lead',
                  value: selectedLead.leadReceivedDate ? dayjs(selectedLead.leadReceivedDate).format('DD/MM/YYYY HH:mm') : '-',
                },
                {
                  label: 'Análise Concluída em',
                  value: selectedLead.analysisCompletedAt ? dayjs(selectedLead.analysisCompletedAt).format('DD/MM/YYYY HH:mm') : '-',
                },
              ]}
            />

            <LeadDetailsGrid
              title="Outras Informações"
              fields={[
                { label: 'Notas', value: selectedLead.notes || '-', span: 2 },
                { label: 'Criado em', value: dayjs(selectedLead.createdAt).format('DD/MM/YYYY HH:mm') },
                {
                  label: 'Atualizado em',
                  value: selectedLead.updatedAt ? dayjs(selectedLead.updatedAt).format('DD/MM/YYYY HH:mm') : '-',
                },
              ]}
            />
          </div>
        )}
      </Modal>

      <Modal
        title={
          <div style={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
            <span style={{ fontSize: 16, fontWeight: 700 }}>Cadastrar Lead</span>
            <Text style={{ fontSize: 12, fontWeight: 400, color: isDark ? '#9da8c8' : '#6b7280' }}>
              Complete as informações do novo lead
            </Text>
          </div>
        }
        open={createModalOpen}
        onCancel={() => {
          setCreateModalOpen(false)
          createForm.resetFields()
        }}
        footer={
          <Space style={{ width: '100%', justifyContent: 'space-between' }}>
            <Button
              onClick={() => {
                setCreateModalOpen(false)
                createForm.resetFields()
              }}
              size="large"
            >
              Cancelar
            </Button>
            <FloatingActionButton
              label="Salvar Lead"
              icon={null}
              alwaysShowLabel
              onClick={() => createForm.submit()}
              variant="inline"
              style={{ position: 'relative' }}
            />
          </Space>
        }
        width={720}
        destroyOnClose
        styles={{
          content: {
            background: isDark ? '#0D1126' : '#f9fafc',
            border: isDark ? '1px solid rgba(255,255,255,0.08)' : '1px solid rgba(15,23,42,0.08)',
            boxShadow: isDark ? '0 20px 60px rgba(0,0,0,0.65)' : '0 25px 80px rgba(15,23,42,0.25)',
            borderRadius: 20,
          },
          body: { maxHeight: '68vh', overflowY: 'auto', paddingRight: 4 },
        }}
      >
        <Form form={createForm} layout="vertical" onFinish={handleCreateSave} style={{ marginTop: 12 }}>
          <FormSectionCard icon={<MagnifyingGlass size={18} weight="bold" />} title="Informações Básicas">
            <Row gutter={16}>
              <Col xs={24} md={12}>
                <Form.Item name="name" label="Nome" rules={[{ required: true, message: 'Informe o nome' }]}>
                  <Input />
                </Form.Item>
              </Col>
              <Col xs={24} md={12}>
                <Form.Item name="email" label="E-mail">
                  <Input type="email" />
                </Form.Item>
              </Col>
            </Row>
            <Row gutter={16}>
              <Col xs={24} md={12}>
                <Form.Item name="phoneNumber" label="Telefone">
                  <Input />
                </Form.Item>
              </Col>
            </Row>
          </FormSectionCard>

          <FormSectionCard icon={<Target size={18} weight="bold" />} title="Notas e Status">
            <Row gutter={16}>
              <Col xs={24}>
                <Form.Item name="notes" label="Notas">
                  <Input.TextArea rows={3} placeholder="Adicione observações sobre o lead" />
                </Form.Item>
              </Col>
            </Row>
            <ToggleFormItem name="active" label="Ativo" />
          </FormSectionCard>
        </Form>
      </Modal>

      <LeadFormModal
        open={editModalOpen}
        onCancel={() => {
          setEditModalOpen(false)
          setEditingLead(null)
        }}
        onSaved={handleLeadSaved}
        initialValues={editingLead || undefined}
      />

      {isAdmin && (
        <FloatingActionButton
          label="Cadastrar Lead"
          onClick={handleOpenCreateModal}
          position="absolute"
          bottom={24}
          right={24}
        />
      )}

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
