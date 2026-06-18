import React, { useCallback, useEffect, useMemo, useState } from 'react'
import { Card, Typography, Form, InputNumber, Button, Space, Table, Switch, Input, Tag } from 'antd'
import type { ColumnsType } from 'antd/es/table'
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

const MIN_TIMEOUT = 1
const MAX_TIMEOUT = 1440

const LeadDistribution: React.FC = () => {
  const { mode } = useThemeMode()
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

  const columns: ColumnsType<LeadRouletteParticipantRow> = useMemo(() => [
    {
      title: 'Nome',
      dataIndex: 'brokerName',
      key: 'name',
      render: (value: string) => (
        <Space direction="vertical" size={2}>
          <Typography.Text strong>{value}</Typography.Text>
        </Space>
      ),
    },
    {
      title: 'E-mail',
      dataIndex: 'brokerEmail',
      key: 'email',
      render: (value: string) => (
        <Typography.Text style={{ color: metaColor }}>{value}</Typography.Text>
      ),
    },
    {
      title: 'Participa da Roleta',
      key: 'participation',
      align: 'center',
      render: (_: unknown, record: LeadRouletteParticipantRow) => (
        <Space direction="vertical" size={4} style={{ alignItems: 'center' }}>
          <Switch
            checked={record.isActive}
            checkedChildren="Sim"
            unCheckedChildren="Não"
            onChange={(checked) => handleToggleParticipant(record, checked)}
            loading={rowUpdating === record.brokerId}
          />
          <Tag color={record.isActive ? 'success' : 'default'}>{record.isActive ? 'Ativo' : 'Inativo'}</Tag>
        </Space>
      ),
    },
  ], [handleToggleParticipant, metaColor, rowUpdating])

  const handleSearch = async (value: string) => {
    setSearchTerm(value)
    await loadParticipants(value.trim() || undefined)
  }

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 24 }}>
      <Card style={cardStyle} bodyStyle={{ padding: 24 }} loading={settingsLoading}>
        <Space direction="vertical" size={12} style={{ width: '100%' }}>
          <div>
            <Typography.Title level={4} style={{ margin: 0 }}>Tempo para Aceite</Typography.Title>
            <Typography.Text style={{ color: metaColor }}>
              Defina quantos minutos cada corretor tem para aceitar um lead antes de liberar para o próximo participante.
            </Typography.Text>
          </div>

          <Form
            form={form}
            layout="vertical"
            requiredMark={false}
            onFinish={handleSaveSettings}
            initialValues={{ acceptTimeoutMinutes: settings?.acceptTimeoutMinutes ?? 15 }}
          >
            <Form.Item
              label="Tempo para Aceite"
              name="acceptTimeoutMinutes"
              rules={[
                { required: true, message: 'Informe o tempo máximo para aceite.' },
                { type: 'number', min: MIN_TIMEOUT, max: MAX_TIMEOUT, message: `Informe um valor entre ${MIN_TIMEOUT} e ${MAX_TIMEOUT} minutos.` },
              ]}
              extra={`Mínimo ${MIN_TIMEOUT} min • Máximo ${MAX_TIMEOUT} min`}
            >
              <InputNumber
                min={MIN_TIMEOUT}
                max={MAX_TIMEOUT}
                addonAfter="Minutos"
                style={{ width: '100%' }}
              />
            </Form.Item>

            <Space style={{ justifyContent: 'flex-end', width: '100%' }}>
              {lastUpdatedLabel && (
                <Typography.Text style={{ color: metaColor }}>
                  Última atualização: {lastUpdatedLabel}
                </Typography.Text>
              )}
              <Button type="primary" htmlType="submit" loading={savingSettings}>
                Salvar alterações
              </Button>
            </Space>
          </Form>
        </Space>
      </Card>

      <Card style={cardStyle} bodyStyle={{ padding: 24 }}>
        <Space direction="vertical" size={16} style={{ width: '100%' }}>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 12, justifyContent: 'space-between', alignItems: 'center' }}>
            <div>
              <Typography.Title level={4} style={{ margin: 0 }}>Corretores participantes</Typography.Title>
              <Typography.Text style={{ color: metaColor }}>
                Ative ou desative a participação de cada corretor na roleta de distribuição.
              </Typography.Text>
            </div>
            <Input.Search
              allowClear
              placeholder="Buscar por nome ou e-mail"
              value={searchTerm}
              onChange={(event) => {
                const value = event.target.value
                setSearchTerm(value)
                if (!value) {
                  void loadParticipants()
                }
              }}
              onSearch={(value) => {
                void handleSearch(value)
              }}
              style={{ maxWidth: 320 }}
            />
          </div>

          <Table<LeadRouletteParticipantRow>
            rowKey={(record) => record.brokerId}
            columns={columns}
            dataSource={participants}
            loading={participantsLoading}
            pagination={false}
            locale={{
              emptyText: 'Nenhum corretor encontrado para os filtros aplicados.',
            }}
          />
        </Space>
      </Card>
    </div>
  )
}

export default LeadDistribution
