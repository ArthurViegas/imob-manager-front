import React, { useEffect, useState, useMemo } from 'react'
import { DndContext, DragEndEvent, DragOverlay, DragStartEvent, closestCorners, PointerSensor, useSensor, useSensors } from '@dnd-kit/core'
import { arrayMove } from '@dnd-kit/sortable'
import { Input, Select, Button, Modal, Descriptions, Tag, Empty, Spin } from 'antd'
import { MagnifyingGlass, Funnel, Plus } from '@phosphor-icons/react'
import { Lead, LeadStatus, LeadSource, LEAD_STATUS_LABELS, LEAD_SOURCE_LABELS } from '../../../types/lead'
import { getLeads, updateLeadStatus, convertLeadToCustomer } from '../../../services/leadService'
import KanbanColumn from '../../components/KanbanColumn/KanbanColumn'
import LeadCard from '../../components/LeadCard/LeadCard'
import { useUiFeedback } from '../../../hooks/useUiFeedback'
import dayjs from 'dayjs'
import 'dayjs/locale/pt-br'

dayjs.locale('pt-br')

const STATUS_ORDER: LeadStatus[] = [
  LeadStatus.New,
  LeadStatus.Contacted,
  LeadStatus.VisitScheduled,
  LeadStatus.ProposalSent,
  LeadStatus.DocumentsRequested,
  LeadStatus.Converted,
  LeadStatus.Lost,
]

const LeadsKanban: React.FC = () => {
  const ui = useUiFeedback()
  const [leads, setLeads] = useState<Lead[]>([])
  const [loading, setLoading] = useState(false)
  const [searchTerm, setSearchTerm] = useState('')
  const [sourceFilter, setSourceFilter] = useState<LeadSource | null>(null)
  const [statusFilter, setStatusFilter] = useState<LeadStatus | null>(null)
  const [activeId, setActiveId] = useState<string | null>(null)
  const [detailsModalOpen, setDetailsModalOpen] = useState(false)
  const [selectedLead, setSelectedLead] = useState<Lead | null>(null)
  const [editModalOpen, setEditModalOpen] = useState(false)
  const [convertingLeadId, setConvertingLeadId] = useState<string | null>(null)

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

      return true
    })
  }, [leads, searchTerm, sourceFilter, statusFilter])

  const leadsByStatus = useMemo(() => {
    const grouped: Record<LeadStatus, Lead[]> = {
      [LeadStatus.New]: [],
      [LeadStatus.Contacted]: [],
      [LeadStatus.VisitScheduled]: [],
      [LeadStatus.ProposalSent]: [],
      [LeadStatus.DocumentsRequested]: [],
      [LeadStatus.Converted]: [],
      [LeadStatus.Lost]: [],
    }

    filteredLeads.forEach((lead) => {
      if (grouped[lead.status]) {
        grouped[lead.status].push(lead)
      }
    })

    return grouped
  }, [filteredLeads])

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

  useEffect(() => {
    loadLeads()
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

    const overLead = leads.find((l) => l.id === overId)

    const targetStatus = overLead
      ? overLead.status
      : (Number(overId) as LeadStatus)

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

  const handleViewDetails = (lead: Lead) => {
    setSelectedLead(lead)
    setDetailsModalOpen(true)
  }

  const handleEdit = (lead: Lead) => {
    setSelectedLead(lead)
    setEditModalOpen(true)
  }

  const canConvert = (lead: Lead) => {
    return !lead.convertedCustomerId && lead.status !== LeadStatus.Converted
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

          <Button
            icon={<Funnel size={18} weight="regular" />}
            onClick={() => {
              setSearchTerm('')
              setSourceFilter(null)
              setStatusFilter(null)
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
              />
            ) : null}
          </DragOverlay>
        </DndContext>
      </div>

      <Modal
        open={detailsModalOpen}
        onCancel={() => setDetailsModalOpen(false)}
        footer={null}
        width={600}
        title="Detalhes do Lead"
      >
        {selectedLead && (
          <Descriptions column={1} bordered>
            <Descriptions.Item label="Nome">{selectedLead.name}</Descriptions.Item>
            <Descriptions.Item label="Telefone">{selectedLead.phoneNumber || '-'}</Descriptions.Item>
            <Descriptions.Item label="E-mail">{selectedLead.email || '-'}</Descriptions.Item>
            <Descriptions.Item label="Origem">
              <Tag color="orange">{LEAD_SOURCE_LABELS[selectedLead.source]}</Tag>
            </Descriptions.Item>
            <Descriptions.Item label="Status">
              <Tag color="blue">{LEAD_STATUS_LABELS[selectedLead.status]}</Tag>
            </Descriptions.Item>
            <Descriptions.Item label="Corretor ID">{selectedLead.assignedBrokerId || '-'}</Descriptions.Item>
            <Descriptions.Item label="Notas">{selectedLead.notes || '-'}</Descriptions.Item>
            <Descriptions.Item label="Cliente Convertido">
              {selectedLead.convertedCustomerId ? (
                <Tag color="green">Sim (ID: {selectedLead.convertedCustomerId})</Tag>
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
        )}
      </Modal>

      <Modal
        open={editModalOpen}
        onCancel={() => setEditModalOpen(false)}
        footer={null}
        width={600}
        title="Editar Lead"
      >
        <div style={modalContentStyle}>
          <p>Funcionalidade de edição será implementada em breve.</p>
        </div>
      </Modal>
    </div>
  )
}

export default LeadsKanban
