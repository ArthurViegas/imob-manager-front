import React, { useEffect, useState, useMemo } from 'react'
import { DndContext, DragEndEvent, DragOverlay, DragStartEvent, closestCorners, PointerSensor, useSensor, useSensors } from '@dnd-kit/core'
import { arrayMove } from '@dnd-kit/sortable'
import { Input, Select, Button, Modal, Descriptions, Tag, Empty, Spin, Form, message } from 'antd'
import { MagnifyingGlass, Funnel, Plus, ArrowRight } from '@phosphor-icons/react'
import { useNavigate } from 'react-router-dom'
import { Lead, LeadStatus, LeadSource, LEAD_STATUS_LABELS, LEAD_SOURCE_LABELS } from '../../../types/lead'
import { getLeads, updateLeadStatus, convertLeadToCustomer, generateSaleFromLead, updateLead, acceptLead, rejectLead, type GenerateSaleDTO } from '../../../services/leadService'
import { getUsers } from '../../../services/userService'
import { getCompanies, Company } from '../../../services/companyService'
import { getProperties, Property } from '../../../services/propertyService'
import InputMoney from '../../components/inputs/inputMoney/InputMoney'
import { ProfileType, type User } from '../../../types/auth'
import KanbanColumn from '../../components/KanbanColumn/KanbanColumn'
import LeadCard from '../../components/LeadCard/LeadCard'
import LeadFormModal from '../../components/modais/LeadFormModal'
import { useUiFeedback } from '../../../hooks/useUiFeedback'
import { useAuth } from '../../../contexts/AuthContext'
import dayjs from 'dayjs'
import 'dayjs/locale/pt-br'

dayjs.locale('pt-br')

const STATUS_ORDER: LeadStatus[] = [
  LeadStatus.New,
  LeadStatus.AwaitingAcceptance,
  LeadStatus.Accepted,
  LeadStatus.Contacted,
  LeadStatus.VisitScheduled,
  LeadStatus.ProposalSent,
  LeadStatus.UnderAnalysis,
  LeadStatus.FinancingApproved,
  LeadStatus.InSalesProcess,
  LeadStatus.Lost,
  LeadStatus.AwaitingManagerReview,
]

const LeadsKanban: React.FC = () => {
  const ui = useUiFeedback()
  const { user } = useAuth()
  const navigate = useNavigate()
  const [leads, setLeads] = useState<Lead[]>([])
  const [loading, setLoading] = useState(false)
  const [searchTerm, setSearchTerm] = useState('')
  const [sourceFilter, setSourceFilter] = useState<LeadSource | null>(null)
  const [statusFilter, setStatusFilter] = useState<LeadStatus | null>(null)
  const [brokerFilter, setBrokerFilter] = useState<string | null>(null)
  const [brokers, setBrokers] = useState<User[]>([])
  const [activeId, setActiveId] = useState<string | null>(null)
  const [detailsModalOpen, setDetailsModalOpen] = useState(false)
  const [selectedLead, setSelectedLead] = useState<Lead | null>(null)
  const [editModalOpen, setEditModalOpen] = useState(false)
  const [isEditing, setIsEditing] = useState(false)
  const [saving, setSaving] = useState(false)
  const [editDraft, setEditDraft] = useState<Lead | null>(null)
  const [convertingLeadId, setConvertingLeadId] = useState<string | null>(null)
  const [generateSaleModalOpen, setGenerateSaleModalOpen] = useState(false)
  const [generatingSale, setGeneratingSale] = useState(false)
  const [acceptingLeadId, setAcceptingLeadId] = useState<string | null>(null)
  const [rejectingLeadId, setRejectingLeadId] = useState<string | null>(null)
  const [generatingSaleCardId, setGeneratingSaleCardId] = useState<string | null>(null)
  const [companies, setCompanies] = useState<Company[]>([])
  const [properties, setProperties] = useState<Property[]>([])
  const [selectedCompanyId, setSelectedCompanyId] = useState<string | null>(null)
  const [loadingSaleData, setLoadingSaleData] = useState(false)
  const [generateSaleForm] = Form.useForm<{ saleValue: number; propertyId: string; notes?: string }>()

  // Configure sensors to prevent micro-drags from clicks
  const sensors = useSensors(
    useSensor(PointerSensor, {
      activationConstraint: {
        distance: 8, // Require 8px movement before drag starts
      },
    })
  )

  const filteredLeads = useMemo(() => {
    return leads.filter((lead) => {
      if (!lead.active) return false

      if (searchTerm) {
        const term = searchTerm.toLowerCase()
        const matchesSearch =
          lead.name.toLowerCase().includes(term) ||
          lead.email?.toLowerCase().includes(term) ||
          lead.phoneNumber?.includes(term)
        if (!matchesSearch) return false
      }

      if (sourceFilter !== null && lead.source !== sourceFilter) return false

      if (statusFilter !== null && lead.status !== statusFilter) return false

      if (brokerFilter !== null && lead.assignedBrokerId !== brokerFilter) return false

      return true
    })
  }, [leads, searchTerm, sourceFilter, statusFilter, brokerFilter])

  const handleAcceptLead = (lead: Lead) => {
    ui.confirm({
      title: 'Confirmar aceite deste lead?',
      content: (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', paddingTop: '8px' }}>
          <p style={{ margin: 0 }}>Após aceitar, você se tornará responsável pelo atendimento deste cliente.</p>
          <p style={{ margin: 0, color: 'rgba(255, 255, 255, 0.7)' }}>Certifique-se de que está pronto para iniciar o contato imediatamente.</p>
        </div>
      ),
      okText: 'Aceitar Lead',
      cancelText: 'Cancelar',
      okButtonProps: {
        style: {
          background: 'linear-gradient(120deg, #1f8f52, #52c41a)',
          border: 'none',
        },
      },
      cancelButtonProps: {
        style: {
          borderRadius: '999px',
        },
      },
      onOk: async () => {
        setAcceptingLeadId(lead.id)
        try {
          await acceptLead(lead.id)
          ui.success('Lead aceito com sucesso.')
          await loadLeads()
        } catch (error) {
          ui.error('Você não pode aceitar este lead.')
        } finally {
          setAcceptingLeadId(null)
        }
      },
    })
  }

  const handleRejectLead = (lead: Lead) => {
    ui.confirm({
      title: 'Tem certeza que deseja recusar este lead?',
      content: (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', paddingTop: '8px' }}>
          <p style={{ margin: 0 }}>Ele será encaminhado automaticamente para outro corretor.</p>
        </div>
      ),
      okText: 'Recusar Lead',
      cancelText: 'Cancelar',
      okButtonProps: {
        style: {
          background: 'linear-gradient(120deg, #dc2626, #ef4444)',
          border: 'none',
        },
      },
      cancelButtonProps: {
        style: {
          borderRadius: '999px',
        },
      },
      onOk: async () => {
        setRejectingLeadId(lead.id)
        try {
          await rejectLead(lead.id)
          ui.success('Lead recusado e encaminhado para outro corretor.')
          await loadLeads()
        } catch (error) {
          ui.error('Você não pode recusar este lead.')
        } finally {
          setRejectingLeadId(null)
        }
      },
    })
  }

  const leadsByStatus = useMemo(() => {
    const grouped: Record<LeadStatus, Lead[]> = {
      [LeadStatus.New]: [],
      [LeadStatus.AwaitingAcceptance]: [],
      [LeadStatus.Accepted]: [],
      [LeadStatus.Contacted]: [],
      [LeadStatus.VisitScheduled]: [],
      [LeadStatus.ProposalSent]: [],
      [LeadStatus.UnderAnalysis]: [],
      [LeadStatus.FinancingApproved]: [],
      [LeadStatus.InSalesProcess]: [],
      [LeadStatus.Lost]: [],
      [LeadStatus.AwaitingManagerReview]: [],
      [LeadStatus.Converted]: [],
    }

    filteredLeads.forEach((lead) => {
      if (grouped[lead.status]) {
        grouped[lead.status].push(lead)
      }
    })

    // Apply broker prioritization for AwaitingAcceptance column
    if (user?.profileType === ProfileType.BROKER) {
      const awaitingLeads = grouped[LeadStatus.AwaitingAcceptance]
      const ownLeads = awaitingLeads.filter(lead => lead.assignedBrokerId === user.id)
      const otherLeads = awaitingLeads.filter(lead => lead.assignedBrokerId !== user.id)

      // Sort each group by createdAt DESC
      ownLeads.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
      otherLeads.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())

      // Combine: own leads first, then others
      grouped[LeadStatus.AwaitingAcceptance] = [...ownLeads, ...otherLeads]
    }

    return grouped
  }, [filteredLeads, user])

  const loadLeads = async () => {
    setLoading(true)
    try {
      const data = await getLeads()
      setLeads(data)
    } catch (error) {
      ui.error('Erro ao carregar leads')
    } finally {
      setLoading(false)
    }
  }

  const loadBrokers = async () => {
    try {
      const users = await getUsers()
      users.sort((a, b) => a.name.localeCompare(b.name))
      setBrokers(users)
    } catch (error) {
      console.error('Error loading brokers:', error)
    }
  }

  const loadSaleData = async () => {
    setLoadingSaleData(true)
    try {
      const [comps, props] = await Promise.all([
        getCompanies(),
        getProperties()
      ])
      setCompanies(comps)
      setProperties(props)
    } catch (error) {
      console.error('Error loading sale data:', error)
    } finally {
      setLoadingSaleData(false)
    }
  }

  const loadPropertiesForCompany = async (companyId?: string) => {
    if (!companyId) {
      setProperties([])
      return
    }
    try {
      const allProperties = await getProperties()
      setProperties(allProperties.filter(p => String(p.companyId) === String(companyId)))
    } catch (error) {
      console.error('Error loading properties for company:', error)
    }
  }

  const handleCompanyChange = async (companyId: string) => {
    setSelectedCompanyId(companyId)
    await loadPropertiesForCompany(companyId)
    generateSaleForm.setFieldsValue({ propertyId: undefined })
  }

  useEffect(() => {
    loadLeads()
    loadBrokers()
    loadSaleData()
  }, [])

  const handleDragStart = (event: DragStartEvent) => {
    setActiveId(event.active.id as string)
  }

  const handleDragEnd = async (event: DragEndEvent) => {
    const { active, over } = event
    setActiveId(null)

    if (!over) return

    const activeId = active.id as string
    const overId = over.id as string

    if (activeId === overId) return

    const activeLead = leads.find((l) => l.id === activeId)
    if (!activeLead) return

    // Prevent dragging leads that already have a sale generated
    if (activeLead.saleId != null) {
      return
    }

    const overLead = leads.find((l) => l.id === overId)

    const targetStatus = overLead
      ? overLead.status
      : (Number(overId) as LeadStatus)

    if (activeLead.status === LeadStatus.New && targetStatus === LeadStatus.Accepted) {
      ui.warning('Não é possível aceitar um lead sem corretor. Atribua um corretor primeiro.')
      return
    }

    if (activeLead.status === LeadStatus.AwaitingAcceptance && targetStatus === LeadStatus.Accepted) {
      ui.warning('Use o botão "Aceitar Lead" para confirmar o recebimento deste lead.')
      return
    }

    // Intercept FinancingApproved → InSalesProcess: open the Gerar Venda modal instead
    if (activeLead.status === LeadStatus.FinancingApproved && targetStatus === LeadStatus.InSalesProcess) {
      handleGenerateSale(activeLead)
      return
    }

    if (Number.isNaN(targetStatus)) return

    const activeIndex = leads.findIndex((l) => l.id === activeId)
    const overIndex = leads.findIndex((l) => l.id === overId)

    const isSameColumnMove = activeLead.status === targetStatus

    if (isSameColumnMove) {
      if (overIndex === -1 || activeIndex === -1 || activeIndex === overIndex) return
      setLeads((prev) => arrayMove(prev, activeIndex, overIndex))
      return
    }

    const newStatus = targetStatus

    const previousLeads = [...leads]

    setLeads((prev) =>
      prev.map((lead) =>
        lead.id === activeId ? { ...lead, status: newStatus } : lead
      )
    )

    try {
      await updateLeadStatus(activeId, newStatus)
      ui.success('Status atualizado com sucesso')
    } catch (error) {
      setLeads(previousLeads)
      ui.error('Erro ao atualizar status')
    }
  }

  const handleConvert = async (lead: Lead) => {
    setConvertingLeadId(lead.id)
    try {
      await convertLeadToCustomer(lead.id)
      ui.success('Lead convertido para cliente com sucesso!')
      await loadLeads()
    } catch (error) {
      ui.error('Erro ao converter lead')
    } finally {
      setConvertingLeadId(null)
    }
  }

  const handleGenerateSale = (lead: Lead) => {
    setSelectedLead(lead)
    setGenerateSaleModalOpen(true)
  }

  const handleGenerateSaleSubmit = async (values: any) => {
    if (!selectedLead?.id) return

    setGeneratingSale(true)
    setGeneratingSaleCardId(selectedLead.id)
    try {
      const saleValue = typeof values.saleValue === 'number' ? values.saleValue : 0
      await generateSaleFromLead(selectedLead.id, {
        saleValue,
        propertyId: values.propertyId,
        notes: values.notes
      })
      ui.success('Venda gerada com sucesso!')
      setGenerateSaleModalOpen(false)
      generateSaleForm.resetFields()
      setSelectedCompanyId(null)
      setProperties([])
      await loadLeads()
    } catch (error) {
      ui.error('Erro ao gerar venda')
    } finally {
      setGeneratingSale(false)
      setGeneratingSaleCardId(null)
    }
  }

  const handleViewDetails = (lead: Lead) => {
    setSelectedLead(lead)
    setEditDraft(null)
    setDetailsModalOpen(true)
  }

  const handleEdit = (lead: Lead) => {
    setSelectedLead(lead)
    setEditModalOpen(true)
  }

  const handleSaveDetails = async () => {
    if (!selectedLead || !editDraft) return
    setSaving(true)
    try {
      await updateLead(selectedLead.id, editDraft)
      message.success('Lead atualizado com sucesso!')
      setIsEditing(false)
      setEditDraft(null)
      await loadLeads()
    } catch (error) {
      message.error('Erro ao atualizar lead')
    } finally {
      setSaving(false)
    }
  }

  const canConvert = (lead: Lead) => {
    return !lead.customerId && lead.status !== LeadStatus.InSalesProcess
  }

  const resolveBrokerName = (lead: Lead | undefined): string | undefined => {
    if (!lead?.assignedBrokerId) return undefined
    if (lead.assignedBrokerName) return lead.assignedBrokerName
    const broker = brokers.find(b => b.id === lead.assignedBrokerId)
    return broker?.name
  }

  const activeLead = leads.find((l) => l.id === activeId)

  const containerStyle: React.CSSProperties = {
    height: '100vh',
    display: 'flex',
    flexDirection: 'column',
    background: 'var(--app-base-bg)',
    padding: '24px',
    overflow: 'hidden',
  }

  const headerStyle: React.CSSProperties = {
    marginBottom: '24px',
    paddingBottom: '16px',
    borderBottom: '1px solid rgba(255, 255, 255, 0.06)',
  }

  const titleStyle: React.CSSProperties = {
    margin: '0 0 16px 0',
    fontSize: '24px',
    fontWeight: 700,
    color: 'var(--app-base-text)',
    letterSpacing: '-0.01em',
  }

  const filtersStyle: React.CSSProperties = {
    display: 'flex',
    gap: '12px',
    flexWrap: 'wrap',
  }

  const inputStyle: React.CSSProperties = {
    width: '300px',
    background: 'var(--app-surface)',
    border: '1px solid rgba(255, 255, 255, 0.08)',
  }

  const selectStyle: React.CSSProperties = {
    width: '180px',
    background: 'var(--app-surface)',
  }

  const buttonStyle: React.CSSProperties = {
    borderColor: 'rgba(255, 255, 255, 0.08)',
    color: 'rgba(255, 255, 255, 0.7)',
  }

  const boardStyle: React.CSSProperties = {
    flex: 1,
    overflowX: 'auto',
    overflowY: 'hidden',
    display: 'flex',
    gap: '16px',
    paddingBottom: '16px',
  }

  const modalContentStyle: React.CSSProperties = {
    padding: '24px',
    color: 'var(--app-base-text)',
  }

  if (loading) {
    return (
      <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '100vh', background: 'var(--app-base-bg)' }}>
        <Spin size="large" />
      </div>
    )
  }

  return (
    <div style={containerStyle}>
      <div style={headerStyle}>
        <div style={filtersStyle}>
          <Input
            placeholder="Buscar por nome, e-mail ou telefone..."
            prefix={<MagnifyingGlass size={18} weight="regular" />}
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            style={inputStyle}
          />

          <Select
            placeholder="Filtrar por origem"
            value={sourceFilter}
            onChange={(value) => setSourceFilter(value as LeadSource | null)}
            allowClear
            style={selectStyle}
          >
            {Object.entries(LEAD_SOURCE_LABELS).map(([value, label]) => (
              <Select.Option key={value} value={parseInt(value)}>
                {label}
              </Select.Option>
            ))}
          </Select>

          <Select
            placeholder="Filtrar por status"
            value={statusFilter}
            onChange={(value) => setStatusFilter(value as LeadStatus | null)}
            allowClear
            style={selectStyle}
          >
            {Object.entries(LEAD_STATUS_LABELS).map(([value, label]) => (
              <Select.Option key={value} value={parseInt(value)}>
                {label}
              </Select.Option>
            ))}
          </Select>

          <Select
            placeholder="Filtrar por Corretor"
            value={brokerFilter}
            onChange={(value) => setBrokerFilter(value as string | null)}
            allowClear
            style={selectStyle}
          >
            {brokers.map((broker) => (
              <Select.Option key={broker.id} value={broker.id}>
                {broker.name}
              </Select.Option>
            ))}
          </Select>

          <Button
            icon={<Funnel size={18} weight="regular" />}
            onClick={() => {
              setSearchTerm('')
              setSourceFilter(null)
              setStatusFilter(null)
              setBrokerFilter(null)
            }}
            style={buttonStyle}
          >
            Limpar Filtros
          </Button>
        </div>
      </div>

      <div style={boardStyle}>
        <DndContext
          sensors={sensors}
          collisionDetection={closestCorners}
          onDragStart={handleDragStart}
          onDragEnd={handleDragEnd}
        >
          {STATUS_ORDER.map((status) => (
            <KanbanColumn
              key={status}
              status={status}
              leads={leadsByStatus[status]}
              onEdit={handleEdit}
              onConvert={handleConvert}
              onViewDetails={handleViewDetails}
              canConvert={canConvert}
              onClick={handleViewDetails}
              onGenerateSale={handleGenerateSale}
              generatingSaleId={generatingSaleCardId}
              resolveBrokerName={resolveBrokerName}
              onAcceptLead={handleAcceptLead}
              currentUserId={user?.id}
              acceptingLeadId={acceptingLeadId}
              onRejectLead={handleRejectLead}
              rejectingLeadId={rejectingLeadId}
            />
          ))}

          <DragOverlay>
            {activeId && activeLead ? (
              <LeadCard
                lead={activeLead}
                onEdit={handleEdit}
                onConvert={handleConvert}
                onViewDetails={handleViewDetails}
                canConvert={canConvert(activeLead)}
                onGenerateSale={handleGenerateSale}
                generatingSaleId={generatingSaleCardId}
              />
            ) : null}
          </DragOverlay>
        </DndContext>
      </div>

      <Modal
        open={detailsModalOpen}
        onCancel={() => {
          setDetailsModalOpen(false)
          setIsEditing(false)
          setEditDraft(null)
        }}
        footer={
          isEditing ? (
            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '8px' }}>
              <Button onClick={() => { setIsEditing(false); setEditDraft(null) }}>Cancelar</Button>
              <Button type="primary" onClick={handleSaveDetails} loading={saving}>
                Salvar
              </Button>
            </div>
          ) : (
            <Button type="primary" onClick={() => { setEditDraft(selectedLead ? { ...selectedLead } : null); setIsEditing(true) }}>Editar</Button>
          )
        }
        width={600}
        title="Detalhes do Lead"
      >
        {selectedLead && (
          <>
            <Descriptions column={1} bordered>
              <Descriptions.Item label="Nome">
                {isEditing && editDraft ? (
                  <Input 
                    value={editDraft.name} 
                    onChange={(e) => setEditDraft({ ...editDraft, name: e.target.value })}
                  />
                ) : (
                  selectedLead.name
                )}
              </Descriptions.Item>
              <Descriptions.Item label="Telefone">
                {isEditing && editDraft ? (
                  <Input 
                    value={editDraft.phoneNumber || ''}
                    onChange={(e) => setEditDraft({ ...editDraft, phoneNumber: e.target.value })}
                  />
                ) : (
                  selectedLead.phoneNumber || '-'
                )}
              </Descriptions.Item>
              <Descriptions.Item label="E-mail">
                {isEditing && editDraft ? (
                  <Input 
                    value={editDraft.email || ''}
                    onChange={(e) => setEditDraft({ ...editDraft, email: e.target.value })}
                  />
                ) : (
                  selectedLead.email || '-'
                )}
              </Descriptions.Item>
              <Descriptions.Item label="Origem">
                {isEditing && editDraft ? (
                  <Select 
                    value={editDraft.source}
                    style={{ width: '100%' }}
                    onChange={(value) => setEditDraft({ ...editDraft, source: value })}
                  >
                    {Object.entries(LEAD_SOURCE_LABELS).map(([value, label]) => (
                      <Select.Option key={value} value={parseInt(value)}>
                        {label}
                      </Select.Option>
                    ))}
                  </Select>
                ) : (
                  <Tag color="orange">{LEAD_SOURCE_LABELS[selectedLead.source]}</Tag>
                )}
              </Descriptions.Item>
              <Descriptions.Item label="Status">
                {isEditing && editDraft ? (
                  <Select 
                    value={editDraft.status}
                    style={{ width: '100%' }}
                    onChange={(value) => setEditDraft({ ...editDraft, status: value })}
                  >
                    {Object.entries(LEAD_STATUS_LABELS).map(([value, label]) => (
                      <Select.Option key={value} value={parseInt(value)}>
                        {label}
                      </Select.Option>
                    ))}
                  </Select>
                ) : (
                  <Tag color="blue">{LEAD_STATUS_LABELS[selectedLead.status]}</Tag>
                )}
              </Descriptions.Item>
              <Descriptions.Item label="Corretor Responsável">
                {isEditing && editDraft ? (
                  <Select 
                    value={editDraft.assignedBrokerId ?? null}
                    allowClear
                    showSearch
                    optionLabelProp="label"
                    style={{ width: '100%' }}
                    placeholder="Selecione um corretor"
                    onChange={(value) => setEditDraft({ ...editDraft, assignedBrokerId: value ?? undefined })}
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
                ) : (
                  selectedLead.assignedBrokerId ? (
                    <Tag color="blue">{resolveBrokerName(selectedLead ?? undefined) ?? 'Corretor atribuído'}</Tag>
                  ) : (
                    <Tag color="default">Sem corretor atribuído</Tag>
                  )
                )}
              </Descriptions.Item>
              <Descriptions.Item label="Notas">
                {isEditing && editDraft ? (
                  <Input.TextArea 
                    value={editDraft.notes || ''}
                    rows={3}
                    onChange={(e) => setEditDraft({ ...editDraft, notes: e.target.value })}
                  />
                ) : (
                  selectedLead.notes || '-'
                )}
              </Descriptions.Item>
              <Descriptions.Item label="Cliente">
                {selectedLead.customerId ? (
                  <Tag color="green">{selectedLead.customerName || 'Cliente'}</Tag>
                ) : (
                  <Tag color="default">Não</Tag>
                )}
              </Descriptions.Item>
              <Descriptions.Item label="Venda Gerada">
                {selectedLead.saleId ? (
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                      <Tag color="green" icon={<span>🏠</span>}>
                        Venda Criada
                      </Tag>
                      <span style={{ fontSize: '12px', color: 'rgba(255, 255, 255, 0.7)' }}>
                        #{selectedLead.saleId.slice(0, 8)}
                      </span>
                    </div>
                    <Button
                      type="link"
                      size="small"
                      icon={<ArrowRight size={14} />}
                      onClick={() => navigate('/vendas/kanban')}
                      style={{ padding: 0, height: 'auto', color: '#52c41a' }}
                    >
                      Abrir no Pipeline de Vendas
                    </Button>
                  </div>
                ) : (
                  <Tag color="default">Não</Tag>
                )}
              </Descriptions.Item>
              <Descriptions.Item label="Criado em">
                {dayjs(selectedLead.createdAt).format('DD/MM/YYYY HH:mm')}
              </Descriptions.Item>
              <Descriptions.Item label="Atualizado em">
                {selectedLead.updatedAt ? dayjs(selectedLead.updatedAt).format('DD/MM/YYYY HH:mm') : '-'}
              </Descriptions.Item>
            </Descriptions>
            
            {selectedLead.status === LeadStatus.FinancingApproved && !selectedLead.saleId && !isEditing && (
              <div style={{ marginTop: '24px', textAlign: 'right' }}>
                <Button
                  type="primary"
                  onClick={() => {
                    setDetailsModalOpen(false)
                    handleGenerateSale(selectedLead)
                  }}
                >
                  Gerar Venda
                </Button>
              </div>
            )}
          </>
        )}
      </Modal>

      <LeadFormModal
        open={editModalOpen}
        onCancel={() => setEditModalOpen(false)}
        onSaved={async (updatedLead) => {
          await loadLeads()
          setSelectedLead(updatedLead)
        }}
        initialValues={selectedLead || undefined}
      />

      <Modal
        open={generateSaleModalOpen}
        onCancel={() => {
          setGenerateSaleModalOpen(false)
          generateSaleForm.resetFields()
          setSelectedCompanyId(null)
          setProperties([])
        }}
        onOk={() => generateSaleForm.submit()}
        confirmLoading={generatingSale}
        okText="Gerar Venda"
        cancelText="Cancelar"
        width={500}
        title="Gerar Venda"
      >
        <div style={modalContentStyle}>
          <Form
            form={generateSaleForm}
            layout="vertical"
            onFinish={handleGenerateSaleSubmit}
            autoComplete="off"
          >
            <Form.Item
              label="Valor da Venda"
              name="saleValue"
              rules={[{ required: true, message: 'Valor da venda é obrigatório' }]}
            >
              <InputMoney
                value={generateSaleForm.getFieldValue('saleValue') || 0}
                onChange={val => generateSaleForm.setFieldValue('saleValue', val)}
              />
            </Form.Item>

            <Form.Item
              label="Construtora"
              name="companyId"
              rules={[{ required: true, message: 'Selecione a construtora' }]}
            >
              <Select
                placeholder="Selecionar construtora"
                loading={loadingSaleData}
                onChange={handleCompanyChange}
                value={selectedCompanyId}
                showSearch
                optionFilterProp="children"
                filterOption={(input, option) =>
                  String(option?.children ?? '').toLowerCase().includes(input.toLowerCase())
                }
              >
                {companies.map(c => (
                  <Select.Option key={c.id} value={c.id}>{c.name}</Select.Option>
                ))}
              </Select>
            </Form.Item>

            <Form.Item
              label="Imóvel"
              name="propertyId"
              rules={[{ required: true, message: 'Selecione o imóvel' }]}
            >
              <Select
                placeholder="Selecionar imóvel"
                disabled={!selectedCompanyId}
                showSearch
                optionFilterProp="children"
                filterOption={(input, option) =>
                  String(option?.children ?? '').toLowerCase().includes(input.toLowerCase())
                }
              >
                {properties.map(p => (
                  <Select.Option key={p.id} value={p.id}>{p.name}</Select.Option>
                ))}
              </Select>
            </Form.Item>

            <Form.Item
              label="Observações"
              name="notes"
            >
              <Input.TextArea
                rows={3}
                placeholder="Observações sobre a venda..."
              />
            </Form.Item>
          </Form>
        </div>
      </Modal>
    </div>
  )
}

export default LeadsKanban
