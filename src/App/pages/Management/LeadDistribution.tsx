import React, { useCallback, useEffect, useMemo, useState } from 'react'
import { Card, Typography, Form, InputNumber, Button, Space, Table, Switch, Input, Tag, Avatar, theme, Modal, Spin, Empty, Divider, Tooltip } from 'antd'
import type { ColumnsType } from 'antd/es/table'
import { Users, CheckCircle, XCircle, Clock, Info, Plus, PencilSimple, Trash, Copy } from '@phosphor-icons/react'
import dayjs from 'dayjs'
import { useThemeMode } from '../../../contexts/ThemeContext'
import { useAuth } from '../../../contexts/AuthContext'
import { useUiFeedback } from '../../../hooks/useUiFeedback'
import {
  listLeadRoulettes,
  createLeadRoulette,
  renameLeadRoulette,
  deleteLeadRoulette,
  updateLeadRouletteConfiguration,
  type LeadRouletteConfigurationRequest,
} from '../../../services/leadRouletteService'
import { listLeadRouletteParticipants } from '../../../services/leadDistributionService'
import type { LeadRoulette, LeadRouletteParticipantRow } from '../../../types/leadDistribution'
import { ProfileType } from '../../../types/auth'
import DashboardMetricCard from '../../components/dashboard/DashboardMetricCard'
import DashboardMetricGrid from '../../components/dashboard/DashboardMetricGrid'
import FloatingActionButton from '../../components/FloatingActionButton/FloatingActionButton'

const MIN_TIMEOUT = 1
const MAX_TIMEOUT = 1440

const getProfileLabel = (profileType: number): string => {
  switch (profileType) {
    case ProfileType.ADMIN: return 'Administrador'
    case ProfileType.BROKER: return 'Corretor'
    default: return 'Usuário'
  }
}

const getProfileBadgeColor = (profileType: number): string => {
  switch (profileType) {
    case ProfileType.ADMIN: return 'blue'
    case ProfileType.BROKER: return 'green'
    default: return 'default'
  }
}

const getInitials = (name?: string): string => {
  if (!name) return 'U'
  const parts = name.trim().split(' ')
  if (parts.length === 1) return parts[0][0].toUpperCase()
  return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase()
}

interface LocalRouletteState {
  timeout: number
  requiresAcceptance: boolean
  dispatchWindowEnabled: boolean
  dispatchStartLocalTime: string
  dispatchEndLocalTime: string
  selectedBrokerIds: Set<string>
}

const LeadDistribution: React.FC = () => {
  const { mode } = useThemeMode()
  const { token } = theme.useToken()
  const ui = useUiFeedback()
  const { user } = useAuth()

  // Roulette list state
  const [roulettes, setRoulettes] = useState<LeadRoulette[]>([])
  const [roulettesLoading, setRoulettesLoading] = useState(true)
  const [selectedRouletteId, setSelectedRouletteId] = useState<string | null>(null)

  // Participant state
  const [allParticipants, setAllParticipants] = useState<LeadRouletteParticipantRow[]>([])
  const [participantsLoading, setParticipantsLoading] = useState(false)
  const [searchTerm, setSearchTerm] = useState('')
  const [participantPagination, setParticipantPagination] = useState({
    current: 1,
    pageSize: 10,
  })

  // Local editing state
  const [localState, setLocalState] = useState<LocalRouletteState>({
    timeout: 15,
    requiresAcceptance: true,
    dispatchWindowEnabled: true,
    dispatchStartLocalTime: '07:55',
    dispatchEndLocalTime: '20:45',
    selectedBrokerIds: new Set(),
  })
  const [isDirty, setIsDirty] = useState(false)
  const [isSaving, setIsSaving] = useState(false)

  // Modal states
  const [createModalVisible, setCreateModalVisible] = useState(false)
  const [createForm] = Form.useForm()
  const [renameModalVisible, setRenameModalVisible] = useState(false)
  const [renameForm] = Form.useForm()
  const [deleteConfirmVisible, setDeleteConfirmVisible] = useState(false)
  const [isDeleting, setIsDeleting] = useState(false)

  const isDark = mode === 'dark'
  const surfaceColor = isDark ? 'var(--app-surface, #0D1126)' : '#FFFFFF'
  const borderColor = isDark ? 'rgba(230,236,255,0.08)' : 'rgba(10,15,30,0.08)'
  const metaColor = isDark ? 'rgba(230,236,255,0.65)' : '#6B6F80'
  const hoverColor = isDark ? 'rgba(230,236,255,0.12)' : 'rgba(10,15,30,0.06)'

  const cardStyle: React.CSSProperties = {
    background: surfaceColor,
    border: `1px solid ${borderColor}`,
    borderRadius: 18,
    boxShadow: isDark ? '0 24px 48px rgba(0,0,0,0.55)' : '0 18px 36px rgba(15,23,42,0.16)',
  }

  const selectedRoulette = roulettes.find(r => r.id === selectedRouletteId)
  const canEditConfiguration = user?.profileType === ProfileType.ADMIN ||
    user?.profileType === ProfileType.REGIONAL_MASTER

  // Load roulettes
  const loadRoulettes = useCallback(async () => {
    setRoulettesLoading(true)
    try {
      const data = await listLeadRoulettes()
      setRoulettes(data)
      if (!selectedRouletteId && data.length > 0) {
        setSelectedRouletteId(data[0].id)
      }
    } catch (error) {
      ui.error('Não foi possível carregar as roletas.')
    } finally {
      setRoulettesLoading(false)
    }
  }, [ui])

  // Load participants for selected roulette
  const loadParticipants = useCallback(async (rouletteId: string) => {
    setParticipantsLoading(true)
    try {
      // Load the complete list once; filtering and pagination stay local.
      const data = await listLeadRouletteParticipants(rouletteId)
      setAllParticipants(data)
    } catch (error) {
      ui.error('Não foi possível carregar a lista de corretores.')
    } finally {
      setParticipantsLoading(false)
    }
  }, [ui])

  // Initial load
  useEffect(() => {
    void loadRoulettes()
  }, [loadRoulettes])

  // Load participants when roulette changes
  useEffect(() => {
    if (selectedRouletteId) {
      void loadParticipants(selectedRouletteId)
      setParticipantPagination(prev => ({ ...prev, current: 1 }))
      if (selectedRoulette) {
        setLocalState({
          timeout: selectedRoulette.acceptanceTimeoutMinutes,
          // Keep older API responses compatible while all environments are
          // migrating the roulette columns. The intended default is enabled.
          requiresAcceptance: selectedRoulette.requiresAcceptance ?? true,
          dispatchWindowEnabled: selectedRoulette.dispatchWindowEnabled ?? true,
          dispatchStartLocalTime: selectedRoulette.dispatchStartLocalTime ?? '07:55',
          dispatchEndLocalTime: selectedRoulette.dispatchEndLocalTime ?? '20:45',
          selectedBrokerIds: new Set(),
        })
        setIsDirty(false)
      }
    }
  }, [selectedRouletteId, selectedRoulette, loadParticipants])

  // Sync selected brokers when participants load
  useEffect(() => {
    const activeBrokerIds = new Set(
      allParticipants
        .filter(p => p.isActive)
        .map(p => p.brokerId)
    )
    setLocalState(prev => ({
      ...prev,
      selectedBrokerIds: activeBrokerIds,
    }))
    setIsDirty(false)
  }, [allParticipants])

  // Handle roulette selection with dirty check
  const handleSelectRoulette = (rouletteId: string) => {
    if (isDirty) {
      Modal.confirm({
        title: 'Alterações não salvas',
        content: 'Você tem alterações não salvas. Deseja descartar?',
        okText: 'Descartar',
        cancelText: 'Cancelar',
        onOk: () => {
          setSelectedRouletteId(rouletteId)
        },
      })
    } else {
      setSelectedRouletteId(rouletteId)
    }
  }

  // Handle timeout change
  const handleTimeoutChange = (value: number | null) => {
    if (value !== null) {
      setLocalState(prev => ({ ...prev, timeout: value }))
      setIsDirty(true)
    }
  }

  const handleDispatchTimeChange = (field: 'dispatchStartLocalTime' | 'dispatchEndLocalTime', value: string) => {
    // Let the browser time control finish editing a value (including clearing
    // it temporarily); the API remains the final validation boundary.
    if (value && !/^(?:[01]\d|2[0-3]):[0-5]\d$/.test(value)) return
    setLocalState(prev => ({ ...prev, [field]: value }))
    setIsDirty(true)
  }

  // Handle broker selection
  const handleBrokerToggle = (brokerId: string, checked: boolean) => {
    setLocalState(prev => {
      const newIds = new Set(prev.selectedBrokerIds)
      if (checked) {
        newIds.add(brokerId)
      } else {
        newIds.delete(brokerId)
      }
      return { ...prev, selectedBrokerIds: newIds }
    })
    setIsDirty(true)
  }

  // Save configuration
  const handleSaveConfiguration = async () => {
    if (!selectedRouletteId) return

    setIsSaving(true)
    try {
      const config: LeadRouletteConfigurationRequest = {
        acceptanceTimeoutMinutes: localState.timeout,
        requiresAcceptance: localState.requiresAcceptance,
        participantIds: Array.from(localState.selectedBrokerIds),
        dispatchWindowEnabled: localState.dispatchWindowEnabled,
        dispatchStartLocalTime: localState.dispatchStartLocalTime,
        dispatchEndLocalTime: localState.dispatchEndLocalTime,
        dispatchTimeZoneId: selectedRoulette?.dispatchTimeZoneId ?? 'America/Sao_Paulo',
      }
      const result = await updateLeadRouletteConfiguration(selectedRouletteId, config)
      setAllParticipants(result.participants)
      setRoulettes(prev =>
        prev.map(r => r.id === selectedRouletteId ? result.roulette : r)
      )
      setIsDirty(false)
      ui.success('Configuração salva com sucesso!')
    } catch (error) {
      ui.error('Erro ao salvar a configuração.')
    } finally {
      setIsSaving(false)
    }
  }

  // Copy the normalized identifier used by webhooks to select the roulette
  const handleCopyIdentifier = async (identifier: string) => {
    try {
      await navigator.clipboard.writeText(identifier)
      ui.success('Identificador copiado para a área de transferência.')
    } catch (error) {
      ui.error('Não foi possível copiar o identificador.')
    }
  }

  // Create roulette
  const handleCreateRoulette = async (values: { name: string }) => {
    try {
      const newRoulette = await createLeadRoulette(values.name)
      setRoulettes(prev => [...prev, newRoulette])
      setSelectedRouletteId(newRoulette.id)
      setCreateModalVisible(false)
      createForm.resetFields()
      ui.success('Roleta criada com sucesso!')
    } catch (error) {
      ui.error('Erro ao criar a roleta.')
    }
  }

  // Rename roulette
  const handleRenameRoulette = async (values: { name: string }) => {
    if (!selectedRouletteId) return
    try {
      const updated = await renameLeadRoulette(selectedRouletteId, values.name)
      setRoulettes(prev =>
        prev.map(r => r.id === selectedRouletteId ? updated : r)
      )
      setRenameModalVisible(false)
      renameForm.resetFields()
      ui.success('Roleta renomeada com sucesso!')
    } catch (error) {
      ui.error('Erro ao renomear a roleta.')
    }
  }

  // Delete roulette
  const handleDeleteRoulette = async () => {
    if (!selectedRouletteId) return
    setIsDeleting(true)
    try {
      await deleteLeadRoulette(selectedRouletteId)
      const remaining = roulettes.filter(r => r.id !== selectedRouletteId)
      setRoulettes(remaining)
      setSelectedRouletteId(remaining.length > 0 ? remaining[0].id : null)
      setDeleteConfirmVisible(false)
      ui.success('Roleta deletada com sucesso!')
    } catch (error) {
      ui.error('Erro ao deletar a roleta.')
    } finally {
      setIsDeleting(false)
    }
  }

  // Filtered participants based on search
  const filteredParticipants = useMemo(() => {
    if (!searchTerm) return allParticipants
    const term = searchTerm.toLowerCase()
    return allParticipants.filter(p =>
      p.brokerName.toLowerCase().includes(term) ||
      p.brokerEmail.toLowerCase().includes(term)
    )
  }, [allParticipants, searchTerm])

  // Summary stats
  const summaryStats = useMemo(() => {
    const total = filteredParticipants.length
    const active = filteredParticipants.filter(p => p.isActive).length
    const inactive = total - active
    return { total, active, inactive }
  }, [filteredParticipants])

  // Participant table columns
  const columns: ColumnsType<LeadRouletteParticipantRow> = useMemo(() => [
    {
      title: '',
      key: 'avatar',
      width: 48,
      render: (_: unknown, record: LeadRouletteParticipantRow) => (
        <Avatar
          size={32}
          style={{
            background: localState.selectedBrokerIds.has(record.brokerId) ? '#52c41a' : '#8c8c8c',
            flexShrink: 0,
          }}
        >
          {getInitials(record.brokerName)}
        </Avatar>
      ),
    },
    {
      title: 'Nome',
      dataIndex: 'brokerName',
      key: 'name',
      render: (value: string) => (
        <Typography.Text strong style={{ fontSize: 13 }}>{value}</Typography.Text>
      ),
    },
    {
      title: 'Cargo',
      key: 'role',
      width: 120,
      render: (_: unknown, record: LeadRouletteParticipantRow) => (
        <Tag
          color={getProfileBadgeColor(record.profileType)}
          style={{
            margin: 0,
            fontSize: 11,
            padding: '2px 8px',
            borderRadius: 4,
          }}
        >
          {getProfileLabel(record.profileType)}
        </Tag>
      ),
    },
    {
      title: 'E-mail',
      dataIndex: 'brokerEmail',
      key: 'email',
      render: (value: string) => (
        <Typography.Text style={{ fontSize: 12, color: metaColor }}>{value}</Typography.Text>
      ),
    },
    {
      title: 'Participação',
      key: 'participation',
      width: 80,
      align: 'center',
      render: (_: unknown, record: LeadRouletteParticipantRow) => (
        <Switch
          checked={localState.selectedBrokerIds.has(record.brokerId)}
          onChange={(checked) => handleBrokerToggle(record.brokerId, checked)}
          size="small"
        />
      ),
    },
  ], [localState.selectedBrokerIds, metaColor])

  const handleSearch = (value: string) => {
    setSearchTerm(value)
    setParticipantPagination(prev => ({ ...prev, current: 1 }))
  }

  if (roulettesLoading) {
    return (
      <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: 400 }}>
        <Spin />
      </div>
    )
  }

  if (roulettes.length === 0) {
    return (
      <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
        <Card style={cardStyle} bodyStyle={{ padding: 32 }}>
          <Empty
            description="Nenhuma roleta criada"
            style={{ marginBottom: 24 }}
          />
          <div style={{ textAlign: 'center' }}>
            <Button
              type="primary"
              icon={<Plus size={16} weight="bold" />}
              onClick={() => setCreateModalVisible(true)}
            >
              Criar Primeira Roleta
            </Button>
          </div>
        </Card>

        <Modal
          title="Criar Nova Roleta"
          open={createModalVisible}
          onOk={() => createForm.submit()}
          onCancel={() => {
            setCreateModalVisible(false)
            createForm.resetFields()
          }}
        >
          <Form
            form={createForm}
            layout="vertical"
            onFinish={handleCreateRoulette}
          >
            <Form.Item
              name="name"
              label="Nome da Roleta"
              rules={[
                { required: true, message: 'Informe o nome da roleta.' },
                { min: 3, message: 'O nome deve ter pelo menos 3 caracteres.' },
              ]}
            >
              <Input placeholder="Ex: Roleta Padrão" />
            </Form.Item>
          </Form>
        </Modal>
      </div>
    )
  }

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
      {/* Roulette Selector */}
      <Card style={cardStyle} bodyStyle={{ padding: 16 }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}>
          <Typography.Title level={5} style={{ margin: 0, fontSize: 14, fontWeight: 600 }}>
            Roletas de Distribuição
          </Typography.Title>
          <Button
            type="primary"
            size="small"
            icon={<Plus size={14} weight="bold" />}
            onClick={() => setCreateModalVisible(true)}
          >
            Nova Roleta
          </Button>
        </div>

        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
          {roulettes.map(roulette => (
            <div
              key={roulette.id}
              onClick={() => handleSelectRoulette(roulette.id)}
              style={{
                padding: '12px 16px',
                borderRadius: 8,
                background: selectedRouletteId === roulette.id ? token.colorPrimary : hoverColor,
                border: `1px solid ${selectedRouletteId === roulette.id ? token.colorPrimary : borderColor}`,
                cursor: 'pointer',
                transition: 'all 0.2s',
                flex: '0 1 auto',
                minWidth: 200,
              }}
              onMouseEnter={(e) => {
                if (selectedRouletteId !== roulette.id) {
                  (e.currentTarget as HTMLDivElement).style.background = isDark ? 'rgba(230,236,255,0.16)' : 'rgba(10,15,30,0.1)'
                }
              }}
              onMouseLeave={(e) => {
                if (selectedRouletteId !== roulette.id) {
                  (e.currentTarget as HTMLDivElement).style.background = hoverColor
                }
              }}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 8 }}>
                <div style={{ flex: 1, minWidth: 0 }}>
                  <Typography.Text
                    strong
                    style={{
                      fontSize: 13,
                      color: selectedRouletteId === roulette.id ? '#FFFFFF' : 'inherit',
                      display: 'block',
                      marginBottom: 4,
                    }}
                  >
                    {roulette.name}
                    {roulette.isDefault && (
                      <Tag
                        color="blue"
                        style={{ marginLeft: 8, fontSize: 10 }}
                      >
                        Padrão
                      </Tag>
                    )}
                  </Typography.Text>
                  <Typography.Text
                    style={{
                      fontSize: 11,
                      color: selectedRouletteId === roulette.id ? 'rgba(255,255,255,0.65)' : metaColor,
                      display: 'block',
                    }}
                  >
                    {roulette.activeParticipantCount} ativo{roulette.activeParticipantCount !== 1 ? 's' : ''} • {roulette.requiresAcceptance === false ? 'Sem aceite' : `${roulette.acceptanceTimeoutMinutes}min`}
                  </Typography.Text>
                  <Typography.Text
                    code
                    style={{
                      fontSize: 10,
                      color: selectedRouletteId === roulette.id ? 'rgba(255,255,255,0.75)' : metaColor,
                      display: 'block',
                      marginTop: 2,
                    }}
                  >
                    {roulette.identifier}
                  </Typography.Text>
                </div>
                {selectedRouletteId === roulette.id && (
                  <div style={{ display: 'flex', gap: 4 }}>
                    <Tooltip
                      title="Identificador usado no payload do webhook para direcionar leads a esta roleta. Se não for encontrado, o lead entra na roleta padrão."
                      placement="left"
                    >
                      <Button
                        type="text"
                        size="small"
                        icon={<Info size={14} weight="bold" />}
                        aria-label="Sobre o identificador da roleta"
                        onClick={(e) => e.stopPropagation()}
                      />
                    </Tooltip>
                    <Tooltip title="Copiar identificador">
                      <Button
                        type="text"
                        size="small"
                        icon={<Copy size={14} weight="bold" />}
                        aria-label="Copiar identificador"
                        onClick={(e) => {
                          e.stopPropagation()
                          void handleCopyIdentifier(roulette.identifier)
                        }}
                      />
                    </Tooltip>
                    <Button
                      type="text"
                      size="small"
                      icon={<PencilSimple size={14} weight="bold" />}
                      onClick={(e) => {
                        e.stopPropagation()
                        renameForm.setFieldsValue({ name: roulette.name })
                        setRenameModalVisible(true)
                      }}
                    />
                    {!roulette.isDefault && (
                      <Button
                        type="text"
                        size="small"
                        danger
                        icon={<Trash size={14} weight="bold" />}
                        onClick={(e) => {
                          e.stopPropagation()
                          setDeleteConfirmVisible(true)
                        }}
                      />
                    )}
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>
      </Card>

      {selectedRoulette && (
        <>
          {/* Configuration Card */}
          <Card style={cardStyle} bodyStyle={{ padding: 16 }}>
            <div style={{ display: 'flex', gap: 24, alignItems: 'flex-start' }}>
              <div style={{ flex: 1, minWidth: 0 }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 16 }}>
                  <Clock size={20} weight="regular" style={{ color: token.colorPrimary }} />
                  <Typography.Title level={5} style={{ margin: 0, fontSize: 14, fontWeight: 600 }}>
                    Configuração de {selectedRoulette.name}
                  </Typography.Title>
                  <Tooltip
                    title={
                      <div>
                        <div>Cada corretor terá esse tempo para aceitar um Lead antes da redistribuição automática.</div>
                        <div style={{ marginTop: 4 }}>Fora da janela de disparo, o contador de aceite fica pausado. Horários iguais representam operação 24 horas.</div>
                      </div>
                    }
                  >
                    <Info
                      size={16}
                      weight="regular"
                      style={{ color: metaColor, cursor: 'help' }}
                      aria-label="Sobre a configuração da roleta"
                    />
                  </Tooltip>
                </div>

                  <Form layout="inline" requiredMark={false} disabled={!canEditConfiguration}>
                  <Form.Item
                    label="Exige aceite do corretor"
                    style={{ marginBottom: 0 }}
                  >
                    <Switch
                      checked={localState.requiresAcceptance}
                      onChange={(checked) => {
                        setLocalState(prev => ({ ...prev, requiresAcceptance: checked }))
                        setIsDirty(true)
                      }}
                    />
                  </Form.Item>
                  <Form.Item
                    label="Tempo de Aceite"
                    style={{ marginBottom: 0 }}
                  >
                    <InputNumber
                      min={MIN_TIMEOUT}
                      max={MAX_TIMEOUT}
                      value={localState.timeout}
                      onChange={handleTimeoutChange}
                      addonAfter="min"
                      style={{ width: 120 }}
                      size="small"
                      disabled={!localState.requiresAcceptance}
                    />
                  </Form.Item>
                  </Form>
                  {!localState.requiresAcceptance && (
                    <Typography.Text type="secondary" style={{ display: 'block', marginTop: 8, fontSize: 11 }}>
                      Leads distribuídos por esta roleta entram direto como aceitos para o corretor — sem timer e sem etapa de aceite. Ideal para roletas com um único corretor dedicado.
                    </Typography.Text>
                  )}
                  <div style={{ marginTop: 16, display: 'flex', flexWrap: 'wrap', gap: 16, alignItems: 'flex-end' }}>
                    <Form.Item label="Janela de disparo ativa" style={{ marginBottom: 0 }}>
                      <Switch
                        checked={localState.dispatchWindowEnabled}
                        onChange={(checked) => {
                          setLocalState(prev => ({ ...prev, dispatchWindowEnabled: checked }))
                          setIsDirty(true)
                        }}
                        disabled={!canEditConfiguration}
                      />
                    </Form.Item>
                    <Form.Item label="Início dos disparos" style={{ marginBottom: 0 }}>
                      <Input
                        type="time"
                        value={localState.dispatchStartLocalTime}
                        onChange={(event) => handleDispatchTimeChange('dispatchStartLocalTime', event.target.value)}
                        placeholder="07:55"
                        maxLength={5}
                        disabled={!canEditConfiguration || !localState.dispatchWindowEnabled}
                        style={{ width: 90 }}
                      />
                    </Form.Item>
                    <Form.Item label="Fim dos disparos" style={{ marginBottom: 0 }}>
                      <Input
                        type="time"
                        value={localState.dispatchEndLocalTime}
                        onChange={(event) => handleDispatchTimeChange('dispatchEndLocalTime', event.target.value)}
                        placeholder="20:45"
                        maxLength={5}
                        disabled={!canEditConfiguration || !localState.dispatchWindowEnabled}
                        style={{ width: 90 }}
                      />
                    </Form.Item>
                  </div>
                  <Typography.Text type="secondary" style={{ display: 'block', marginTop: 8, fontSize: 11 }}>
                    Horário local · America/Sao_Paulo
                  </Typography.Text>
              </div>

              <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-end', gap: 8, minWidth: 180 }}>
                {isDirty && (
                  <Typography.Text style={{ fontSize: 11, color: token.colorWarning }}>
                    ⚠️ Alterações não salvas
                  </Typography.Text>
                )}
              </div>
            </div>
          </Card>

          {/* Management Summary */}
          <DashboardMetricGrid minColumnWidth={180}>
            <DashboardMetricCard
              title="Corretores"
              value={summaryStats.total}
              icon={<Users size={20} weight="regular" />}
              color={token.colorPrimary}
            />
            <DashboardMetricCard
              title="Participando"
              value={summaryStats.active}
              icon={<CheckCircle size={20} weight="regular" />}
              color={token.colorSuccess}
            />
            <DashboardMetricCard
              title="Fora da Roleta"
              value={summaryStats.inactive}
              icon={<XCircle size={20} weight="regular" />}
              color={token.colorError}
            />
            <DashboardMetricCard
              title="Timeout"
              value={localState.requiresAcceptance ? `${localState.timeout} min` : 'Sem aceite'}
              icon={<Clock size={20} weight="regular" />}
              color={token.colorWarning}
            />
          </DashboardMetricGrid>

          {/* Participants Table */}
          <Card style={cardStyle} bodyStyle={{ padding: 16 }}>
            <div style={{ marginBottom: 16 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}>
                <div>
                  <Typography.Title level={5} style={{ margin: 0, fontSize: 14, fontWeight: 600 }}>
                    Participantes
                  </Typography.Title>
                  <Typography.Text style={{ fontSize: 12, color: metaColor }}>
                    Mostrando {filteredParticipants.length} de {allParticipants.length} corretores
                  </Typography.Text>
                </div>
              </div>
              <Input
                allowClear
                placeholder="Buscar por nome ou e-mail..."
                prefix={<Users size={16} weight="regular" style={{ color: metaColor }} />}
                value={searchTerm}
                onChange={(e) => handleSearch(e.target.value)}
                style={{ maxWidth: 320, marginBottom: 8 }}
                size="small"
                disabled={participantsLoading}
              />
            </div>

            {participantsLoading ? (
              <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: 300 }}>
                <Spin />
              </div>
            ) : (
              <Table<LeadRouletteParticipantRow>
                rowKey={(record) => record.brokerId}
                columns={columns}
                dataSource={filteredParticipants}
                pagination={{
                  current: participantPagination.current,
                  pageSize: participantPagination.pageSize,
                  showSizeChanger: true,
                  pageSizeOptions: ['10', '20', '50'],
                  onChange: (current, pageSize) => {
                    setParticipantPagination({ current, pageSize })
                  },
                }}
                size="small"
                locale={{
                  emptyText: 'Nenhum corretor encontrado para os filtros aplicados.',
                }}
              />
            )}

          </Card>

          {/* Information Panel */}
          <Card
            style={{
              ...cardStyle,
              background: isDark ? 'rgba(255, 122, 24, 0.08)' : 'rgba(255, 122, 24, 0.04)',
              borderColor: isDark ? 'rgba(255, 122, 24, 0.2)' : 'rgba(255, 122, 24, 0.15)',
            }}
            bodyStyle={{ padding: 12 }}
          >
            <div style={{ display: 'flex', gap: 12, alignItems: 'flex-start' }}>
              <Info size={20} weight="regular" style={{ color: token.colorPrimary, flexShrink: 0, marginTop: 2 }} />
              <div>
                <Typography.Text strong style={{ fontSize: 13, display: 'block', marginBottom: 4 }}>
                  Como funciona
                </Typography.Text>
                <Typography.Text style={{ fontSize: 12, color: metaColor, display: 'block' }}>
                  Quando um Lead entra no sistema, ele é enviado ao próximo corretor ativo desta roleta.
                  Caso não seja aceito dentro do tempo configurado, ele será redistribuído automaticamente.
                </Typography.Text>
              </div>
            </div>
          </Card>
        </>
      )}

      {selectedRoulette && (
        <FloatingActionButton
          label="Salvar Alterações"
          icon={<CheckCircle size={20} weight="bold" />}
          onClick={handleSaveConfiguration}
          loading={isSaving}
          disabled={!isDirty || !canEditConfiguration}
          position="fixed"
          bottom="calc(32px + env(safe-area-inset-bottom, 0px))"
          right={32}
        />
      )}

      {/* Modals */}
      <Modal
        title="Criar Nova Roleta"
        open={createModalVisible}
        onOk={() => createForm.submit()}
        onCancel={() => {
          setCreateModalVisible(false)
          createForm.resetFields()
        }}
      >
        <Form
          form={createForm}
          layout="vertical"
          onFinish={handleCreateRoulette}
        >
          <Form.Item
            name="name"
            label="Nome da Roleta"
            rules={[
              { required: true, message: 'Informe o nome da roleta.' },
              { min: 3, message: 'O nome deve ter pelo menos 3 caracteres.' },
            ]}
          >
            <Input placeholder="Ex: Roleta Padrão" autoFocus />
          </Form.Item>
        </Form>
      </Modal>

      <Modal
        title={`Renomear "${selectedRoulette?.name}"`}
        open={renameModalVisible}
        onOk={() => renameForm.submit()}
        onCancel={() => {
          setRenameModalVisible(false)
          renameForm.resetFields()
        }}
      >
        <Form
          form={renameForm}
          layout="vertical"
          onFinish={handleRenameRoulette}
        >
          <Form.Item
            name="name"
            label="Novo Nome"
            rules={[
              { required: true, message: 'Informe o novo nome.' },
              { min: 3, message: 'O nome deve ter pelo menos 3 caracteres.' },
            ]}
          >
            <Input placeholder="Ex: Roleta Comercial" autoFocus />
          </Form.Item>
        </Form>
      </Modal>

      <Modal
        title="Confirmar Exclusão"
        open={deleteConfirmVisible}
        onOk={handleDeleteRoulette}
        onCancel={() => setDeleteConfirmVisible(false)}
        okText="Deletar"
        okButtonProps={{ danger: true, loading: isDeleting }}
        cancelText="Cancelar"
      >
        <Typography.Text>
          Tem certeza que deseja deletar a roleta "{selectedRoulette?.name}"?
          Esta ação não pode ser desfeita.
        </Typography.Text>
      </Modal>
    </div>
  )
}

export default LeadDistribution
