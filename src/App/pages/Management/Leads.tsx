import React, { useEffect, useState } from 'react'
import { Button, Modal, Form, Input, Tooltip, Space, Typography, Select, theme, Row, Col, Tag, Descriptions, Divider } from 'antd'
import type { ColumnsType } from 'antd/es/table'
import { EditOutlined, ReloadOutlined, SearchOutlined, EyeOutlined } from '@ant-design/icons'
import { MagnifyingGlass, Target } from '@phosphor-icons/react'
import { getLeads, updateLead } from '../../../services/leadService'
import {
  Lead,
  LeadStatus,
  LEAD_STATUS_LABELS,
  LEAD_STATUS_COLORS,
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
  const [modalOpen, setModalOpen] = useState(false)
  const [form] = Form.useForm()
  const [editingLead, setEditingLead] = useState<Lead | null>(null)
  const [selectedLead, setSelectedLead] = useState<Lead | null>(null)
  const [detailsModalOpen, setDetailsModalOpen] = useState(false)
  const [searchValue, setSearchValue] = useState('')
  const [statusFilter, setStatusFilter] = useState<string>('')
  const [sortValue, setSortValue] = useState<string>('')

  useEffect(() => {
    const fetchLeads = async () => {
      setLoading(true)
      try {
        const data = await getLeads()
        setLeads(data)
      } catch (_e) {
        ui.error('Erro ao carregar leads')
      } finally {
        setLoading(false)
      }
    }
    fetchLeads()
  }, [])

  const handleSave = async (values: any) => {
    try {
      const payload = {
        ...values,
        acceptedAt: values.acceptedAt ? values.acceptedAt.toISOString() : undefined,
      }

      if (editingLead) {
        await updateLead(editingLead.id, payload)
        ui.success('Lead atualizado com sucesso!')
        setModalOpen(false)
        setEditingLead(null)
        form.resetFields()
        const data = await getLeads()
        setLeads(data)
      }
    } catch (_e) {
      ui.error('Erro ao salvar lead')
    }
  }

  const handleViewDetails = (lead: Lead) => {
    setSelectedLead(lead)
    setDetailsModalOpen(true)
  }

  const handleEdit = (lead: Lead) => {
    setEditingLead(lead)
    setModalOpen(true)
    form.setFieldsValue({
      name: lead.name,
      email: lead.email,
      phoneNumber: lead.phoneNumber,
      notes: lead.notes,
      active: lead.active,
    })
  }

  const handleOpenModal = () => {
    setEditingLead(null)
    setModalOpen(true)
    form.resetFields()
    form.setFieldsValue({ active: true })
  }

  const handleRefresh = async () => {
    setLoading(true)
    try {
      const data = await getLeads()
      setLeads(data)
    } catch (_e) {
      ui.error('Erro ao atualizar leads')
    } finally {
      setLoading(false)
    }
  }

  const handleClearFilters = () => {
    setSearchValue('')
    setStatusFilter('')
    setSortValue('')
  }

  const getFilteredLeads = () => {
    let filtered = [...leads]

    if (searchValue) {
      const searchLower = searchValue.toLowerCase()
      filtered = filtered.filter(
        (l) =>
          (l.name && l.name.toLowerCase().includes(searchLower)) ||
          (l.email && l.email.toLowerCase().includes(searchLower)) ||
          (l.phoneNumber && l.phoneNumber.includes(searchLower))
      )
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
        <Space size="middle" align="center">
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
      render: (email: string) => (
        <Text type="secondary" style={{ fontSize: 13 }}>
          {email || '-'}
        </Text>
      ),
    },
    {
      title: 'Telefone',
      dataIndex: 'phoneNumber',
      key: 'phoneNumber',
      render: (phone: string) => (
        <Text type="secondary" style={{ fontSize: 13 }}>
          {phone || '-'}
        </Text>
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
                onClick={() => handleEdit(record)}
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
          placeholder="Buscar por nome, e-mail, telefone..."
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
          onActionClick={handleOpenModal}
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
          <>
            <Descriptions title="Informações Básicas" bordered column={2} size="small">
              <Descriptions.Item label="Nome">{selectedLead.name}</Descriptions.Item>
              <Descriptions.Item label="E-mail">{selectedLead.email || '-'}</Descriptions.Item>
              <Descriptions.Item label="Telefone">{selectedLead.phoneNumber || '-'}</Descriptions.Item>
              <Descriptions.Item label="Status">
                <Tag color={LEAD_STATUS_COLORS[selectedLead.status]}>
                  {LEAD_STATUS_LABELS[selectedLead.status]}
                </Tag>
              </Descriptions.Item>
              <Descriptions.Item label="Corretor">{selectedLead.assignedBrokerName || '-'}</Descriptions.Item>
              <Descriptions.Item label="Cliente">
                {selectedLead.customerName ? (
                  <Tag color="green">{selectedLead.customerName}</Tag>
                ) : (
                  <Tag>Não</Tag>
                )}
              </Descriptions.Item>
            </Descriptions>

            <Divider>Informações Pessoais</Divider>
            <Descriptions bordered column={2} size="small">
              <Descriptions.Item label="Gênero">
                {getLabelFromValue(GENDER_OPTIONS, selectedLead.gender)}
              </Descriptions.Item>
              <Descriptions.Item label="Faixa Etária">
                {getLabelFromValue(AGE_RANGE_OPTIONS, selectedLead.ageRange)}
              </Descriptions.Item>
              <Descriptions.Item label="Cidade">
                {getLabelFromValue(CITY_OPTIONS, selectedLead.city)}
              </Descriptions.Item>
            </Descriptions>

            <Divider>Informações Financeiras</Divider>
            <Descriptions bordered column={2} size="small">
              <Descriptions.Item label="Faixa de Renda">
                {getLabelFromValue(INCOME_RANGE_OPTIONS, selectedLead.incomeRange)}
              </Descriptions.Item>
              <Descriptions.Item label="Tipo de Atuação">
                {getLabelFromValue(EMPLOYMENT_TYPE_OPTIONS, selectedLead.employmentType)}
              </Descriptions.Item>
            </Descriptions>

            <Divider>Origem e Análise</Divider>
            <Descriptions bordered column={2} size="small">
              <Descriptions.Item label="Origem do Lead">
                {getLabelFromValue(LEAD_ORIGIN_OPTIONS, selectedLead.leadOrigin)}
              </Descriptions.Item>
              <Descriptions.Item label="Prioridade">
                {selectedLead.priority !== undefined ? (
                  <Tag color={PRIORITY_COLORS[selectedLead.priority] || 'default'}>
                    {getLabelFromValue(PRIORITY_OPTIONS, selectedLead.priority)}
                  </Tag>
                ) : (
                  '-'
                )}
              </Descriptions.Item>
              <Descriptions.Item label="Status da Análise">
                {getLabelFromValue(ANALYSIS_STATUS_OPTIONS, selectedLead.analysisStatus)}
              </Descriptions.Item>
              <Descriptions.Item label="VGV">{selectedLead.vgv || '-'}</Descriptions.Item>
              <Descriptions.Item label="Observações da Análise" span={2}>
                {selectedLead.analysisNotes || '-'}
              </Descriptions.Item>
            </Descriptions>

            <Divider>Informações do Imóvel</Divider>
            <Descriptions bordered column={2} size="small">
              <Descriptions.Item label="Construtora">
                {getLabelFromValue(BUILDER_NAME_OPTIONS, selectedLead.builderName)}
              </Descriptions.Item>
              <Descriptions.Item label="Empreendimento">{selectedLead.projectName || '-'}</Descriptions.Item>
              <Descriptions.Item label="Corretor do Imóvel">{selectedLead.brokerName || '-'}</Descriptions.Item>
            </Descriptions>

            <Divider>Informações de Visita</Divider>
            <Descriptions bordered column={2} size="small">
              <Descriptions.Item label="Visita Agendada">
                {selectedLead.visitScheduled ? 'Sim' : 'Não'}
              </Descriptions.Item>
              <Descriptions.Item label="Data da Visita">
                {selectedLead.visitDate ? dayjs(selectedLead.visitDate).format('DD/MM/YYYY HH:mm') : '-'}
              </Descriptions.Item>
              <Descriptions.Item label="Data que Recebeu o Lead">
                {selectedLead.leadReceivedDate ? dayjs(selectedLead.leadReceivedDate).format('DD/MM/YYYY HH:mm') : '-'}
              </Descriptions.Item>
              <Descriptions.Item label="Análise Concluída em">
                {selectedLead.analysisCompletedAt ? dayjs(selectedLead.analysisCompletedAt).format('DD/MM/YYYY HH:mm') : '-'}
              </Descriptions.Item>
            </Descriptions>

            <Divider>Outras Informações</Divider>
            <Descriptions bordered column={2} size="small">
              <Descriptions.Item label="Notas">{selectedLead.notes || '-'}</Descriptions.Item>
              <Descriptions.Item label="Criado em">
                {dayjs(selectedLead.createdAt).format('DD/MM/YYYY HH:mm')}
              </Descriptions.Item>
              <Descriptions.Item label="Atualizado em">
                {selectedLead.updatedAt ? dayjs(selectedLead.updatedAt).format('DD/MM/YYYY HH:mm') : '-'}
              </Descriptions.Item>
            </Descriptions>
          </>
        )}
      </Modal>

      <Modal
        title={
          <div style={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
            <span style={{ fontSize: 16, fontWeight: 700 }}>
              {editingLead ? 'Editar Lead' : 'Cadastrar Lead'}
            </span>
            <Text style={{ fontSize: 12, fontWeight: 400, color: isDark ? '#9da8c8' : '#6b7280' }}>
              {editingLead ? 'Atualize as informações do lead' : 'Complete as informações do novo lead'}
            </Text>
          </div>
        }
        open={modalOpen}
        onCancel={() => {
          setModalOpen(false)
          setEditingLead(null)
        }}
        footer={
          <Space style={{ width: '100%', justifyContent: 'space-between' }}>
            <Button
              onClick={() => {
                setModalOpen(false)
                setEditingLead(null)
              }}
              size="large"
            >
              Cancelar
            </Button>
            <FloatingActionButton
              label={editingLead ? 'Salvar' : 'Salvar Lead'}
              icon={null}
              alwaysShowLabel
              onClick={() => form.submit()}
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
        <Form form={form} layout="vertical" onFinish={handleSave} style={{ marginTop: 12 }}>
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

      {isAdmin && (
        <FloatingActionButton
          label="Cadastrar Lead"
          onClick={handleOpenModal}
          position="absolute"
          bottom={24}
          right={24}
        />
      )}
    </>
  )
}

export default LeadsManagement
