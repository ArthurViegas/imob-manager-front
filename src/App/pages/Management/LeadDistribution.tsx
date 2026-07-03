import React, { useCallback, useEffect, useMemo, useState } from 'react'
import { Card, Typography, Form, InputNumber, Button, Space, Table, Switch, Input, Tag, Avatar, theme } from 'antd'
import type { ColumnsType } from 'antd/es/table'
import { Users, CheckCircle, XCircle, Clock, Info } from '@phosphor-icons/react'
import dayjs from 'dayjs'
import { useThemeMode } from '../../../contexts/ThemeContext'
import { useUiFeedback } from '../../../hooks/useUiFeedback'
import {
  getLeadDistributionSettings,
  updateLeadDistributionSettings,
  listLeadRouletteParticipants,
  addLeadRouletteParticipant,
  updateLeadRouletteParticipant,
} from '../../../services/leadDistributionService'
import type { LeadDistributionSettings, LeadRouletteParticipantRow } from '../../../types/leadDistribution'
import { ProfileType } from '../../../types/auth'
import DashboardMetricCard from '../../components/dashboard/DashboardMetricCard'
import DashboardMetricGrid from '../../components/dashboard/DashboardMetricGrid'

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

const LeadDistribution: React.FC = () => {
  const { mode } = useThemeMode()
  const { token } = theme.useToken()
  const ui = useUiFeedback()
  const [form] = Form.useForm()

  const [settings, setSettings] = useState<LeadDistributionSettings | null>(null)
  const [settingsLoading, setSettingsLoading] = useState(true)
  const [savingSettings, setSavingSettings] = useState(false)

  const [participants, setParticipants] = useState<LeadRouletteParticipantRow[]>([])
  const [participantsLoading, setParticipantsLoading] = useState(true)
  const [searchTerm, setSearchTerm] = useState('')
  const [rowUpdating, setRowUpdating] = useState<string | null>(null)

  const isDark = mode === 'dark'
  const surfaceColor = isDark ? 'var(--app-surface, #0D1126)' : '#FFFFFF'
  const borderColor = isDark ? 'rgba(230,236,255,0.08)' : 'rgba(10,15,30,0.08)'
  const metaColor = isDark ? 'rgba(230,236,255,0.65)' : '#6B6F80'

  const cardStyle: React.CSSProperties = {
    background: surfaceColor,
    border: `1px solid ${borderColor}`,
    borderRadius: 18,
    boxShadow: isDark ? '0 24px 48px rgba(0,0,0,0.55)' : '0 18px 36px rgba(15,23,42,0.16)',
  }

  const loadSettings = useCallback(async () => {
    setSettingsLoading(true)
    try {
      const data = await getLeadDistributionSettings()
      setSettings(data)
      form.setFieldsValue({ acceptTimeoutMinutes: data.acceptTimeoutMinutes })
    } catch (error) {
      ui.error('Não foi possível carregar as configurações de distribuição.')
    } finally {
      setSettingsLoading(false)
    }
  }, [form, ui])

  const loadParticipants = useCallback(async (term?: string) => {
    setParticipantsLoading(true)
    try {
      const data = await listLeadRouletteParticipants(term)
      setParticipants(data)
    } catch (error) {
      ui.error('Não foi possível carregar a lista de corretores.')
    } finally {
      setParticipantsLoading(false)
    }
  }, [ui])

  useEffect(() => {
    void loadSettings()
    void loadParticipants()
  }, [loadParticipants, loadSettings])

  const handleSaveSettings = async (values: { acceptTimeoutMinutes: number }) => {
    setSavingSettings(true)
    try {
      const updated = await updateLeadDistributionSettings({ acceptTimeoutMinutes: values.acceptTimeoutMinutes })
      setSettings(updated)
      ui.success('Tempo de aceite atualizado com sucesso!')
    } catch (error) {
      ui.error('Erro ao salvar o tempo de aceite.')
    } finally {
      setSavingSettings(false)
    }
  }

  const handleToggleParticipant = useCallback(async (record: LeadRouletteParticipantRow, isActive: boolean) => {
    setRowUpdating(record.brokerId)
    try {
      if (isActive) {
        if (record.participantId) {
          await updateLeadRouletteParticipant(record.participantId, true)
        } else {
          await addLeadRouletteParticipant(record.brokerId)
        }
        ui.success(`Corretor ${record.brokerName} agora participa da roleta.`)
      } else {
        if (record.participantId) {
          await updateLeadRouletteParticipant(record.participantId, false)
        }
        ui.info(`Corretor ${record.brokerName} foi removido da roleta.`)
      }
      await loadParticipants(searchTerm ? searchTerm.trim() : undefined)
    } catch (error) {
      ui.error('Não foi possível atualizar a participação do corretor.')
    } finally {
      setRowUpdating(null)
    }
  }, [loadParticipants, searchTerm, ui])

  const lastUpdatedLabel = useMemo(() => {
    if (!settings) return null
    const reference = settings.updatedAt ?? settings.createdAt
    return dayjs(reference).format('DD/MM/YYYY HH:mm')
  }, [settings])

  const summaryStats = useMemo(() => {
    const total = participants.length
    const active = participants.filter(p => p.isActive).length
    const inactive = total - active
    return { total, active, inactive }
  }, [participants])

  const columns: ColumnsType<LeadRouletteParticipantRow> = useMemo(() => [
    {
      title: '',
      key: 'avatar',
      width: 48,
      render: (_: unknown, record: LeadRouletteParticipantRow) => (
        <Avatar
          size={32}
          style={{
            background: record.isActive ? '#52c41a' : '#8c8c8c',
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
      title: 'Status',
      key: 'status',
      width: 140,
      render: (_: unknown, record: LeadRouletteParticipantRow) => (
        <Tag
          color={record.isActive ? 'success' : 'default'}
          style={{
            margin: 0,
            fontSize: 11,
            padding: '2px 8px',
            borderRadius: 4,
          }}
        >
          {record.isActive ? '🟢 Participando' : '⚫ Fora da Roleta'}
        </Tag>
      ),
    },
    {
      title: 'Participação',
      key: 'participation',
      width: 80,
      align: 'center',
      render: (_: unknown, record: LeadRouletteParticipantRow) => (
        <Switch
          checked={record.isActive}
          onChange={(checked) => handleToggleParticipant(record, checked)}
          loading={rowUpdating === record.brokerId}
          size="small"
        />
      ),
    },
  ], [handleToggleParticipant, metaColor, rowUpdating])

  const handleSearch = async (value: string) => {
    setSearchTerm(value)
    await loadParticipants(value.trim() || undefined)
  }

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
      {/* Configuration Card */}
      <Card style={cardStyle} bodyStyle={{ padding: 16 }} loading={settingsLoading}>
        <div style={{ display: 'flex', gap: 24, alignItems: 'flex-start' }}>
          <div style={{ flex: 1, minWidth: 0 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 12 }}>
              <Clock size={20} weight="regular" style={{ color: token.colorPrimary }} />
              <Typography.Title level={5} style={{ margin: 0, fontSize: 14, fontWeight: 600 }}>
                Configuração da Distribuição
              </Typography.Title>
            </div>
            <Typography.Text style={{ fontSize: 12, color: metaColor, display: 'block', marginBottom: 16 }}>
              Cada corretor terá esse tempo para aceitar um Lead antes da redistribuição automática.
            </Typography.Text>

            <Form
              form={form}
              layout="inline"
              requiredMark={false}
              onFinish={handleSaveSettings}
              initialValues={{ acceptTimeoutMinutes: settings?.acceptTimeoutMinutes ?? 15 }}
            >
              <Form.Item
                name="acceptTimeoutMinutes"
                rules={[
                  { required: true, message: 'Informe o tempo máximo para aceite.' },
                  { type: 'number', min: MIN_TIMEOUT, max: MAX_TIMEOUT, message: `Informe um valor entre ${MIN_TIMEOUT} e ${MAX_TIMEOUT} minutos.` },
                ]}
                style={{ marginBottom: 0 }}
              >
                <InputNumber
                  min={MIN_TIMEOUT}
                  max={MAX_TIMEOUT}
                  addonAfter="min"
                  style={{ width: 120 }}
                  size="small"
                />
              </Form.Item>
            </Form>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-end', gap: 8, minWidth: 180 }}>
            {lastUpdatedLabel && (
              <Typography.Text style={{ fontSize: 11, color: metaColor }}>
                Última atualização: {lastUpdatedLabel}
              </Typography.Text>
            )}
            <Button
              type="primary"
              onClick={() => form.submit()}
              loading={savingSettings}
              size="small"
              style={{ minWidth: 120 }}
            >
              Salvar Alterações
            </Button>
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
          value={`${settings?.acceptTimeoutMinutes ?? 15} min`}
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
                Participantes da Roleta
              </Typography.Title>
              <Typography.Text style={{ fontSize: 12, color: metaColor }}>
                Mostrando {participants.length} participantes
              </Typography.Text>
            </div>
          </div>
          <Input
            allowClear
            placeholder="Buscar por nome ou e-mail..."
            prefix={<Users size={16} weight="regular" style={{ color: metaColor }} />}
            value={searchTerm}
            onChange={(event) => {
              const value = event.target.value
              setSearchTerm(value)
              if (!value) {
                void loadParticipants()
              }
            }}
            onPressEnter={(e) => {
              void handleSearch((e.target as HTMLInputElement).value)
            }}
            style={{ maxWidth: 320, marginBottom: 8 }}
            size="small"
          />
        </div>

        <Table<LeadRouletteParticipantRow>
          rowKey={(record) => record.brokerId}
          columns={columns}
          dataSource={participants}
          loading={participantsLoading}
          pagination={false}
          size="small"
          locale={{
            emptyText: 'Nenhum corretor encontrado para os filtros aplicados.',
          }}
        />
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
              Quando um Lead entra no sistema, ele é enviado ao próximo corretor ativo.
              Caso não seja aceito dentro do tempo configurado, ele será redistribuído automaticamente.
            </Typography.Text>
          </div>
        </div>
      </Card>
    </div>
  )
}

export default LeadDistribution
