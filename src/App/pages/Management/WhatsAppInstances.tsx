import React, { useEffect, useRef, useState } from 'react'
import { Button, Tag, Spin, Dropdown } from 'antd'
import type { MenuProps } from 'antd'
import { DeleteOutlined, ReloadOutlined, QrcodeOutlined, MoreOutlined, DisconnectOutlined } from '@ant-design/icons'
import { Plus, WhatsappLogo, CheckCircle } from '@phosphor-icons/react'
import { useAuth } from '../../../contexts/AuthContext'
import whatsappInstanceService from '../../../services/whatsappInstanceService'
import { WhatsAppInstanceDTO, WhatsAppConnectionStatus, getStatusLabel, getStatusColor } from '../../../types/whatsapp'
import { useUiFeedback } from '../../../hooks/useUiFeedback'
import { useThemeMode } from '../../../contexts/ThemeContext'
import WhatsAppInstanceFormModal from '../../components/modais/WhatsAppInstanceFormModal'

const ACCENT = '#FF7A18'
const POLL_INTERVAL_MS = 3000
const NARROW_BREAKPOINT = 700

interface QrState {
  qrCode: string | null
  loading: boolean
}

const getQrCodeSrc = (qrCode: string): string => {
  if (qrCode.startsWith('data:image')) {
    return qrCode
  }
  return `data:image/png;base64,${qrCode}`
}

const formatPhoneNumber = (raw?: string | null): string => {
  if (!raw) return '—'
  const digits = raw.replace(/\D/g, '')

  if (digits.length === 13) {
    return `+${digits.slice(0, 2)} (${digits.slice(2, 4)}) ${digits.slice(4, 9)}-${digits.slice(9, 13)}`
  }
  if (digits.length === 12) {
    return `+${digits.slice(0, 2)} (${digits.slice(2, 4)}) ${digits.slice(4, 8)}-${digits.slice(8, 12)}`
  }
  if (digits.length === 11) {
    return `(${digits.slice(0, 2)}) ${digits.slice(2, 7)}-${digits.slice(7, 11)}`
  }
  if (digits.length === 10) {
    return `(${digits.slice(0, 2)}) ${digits.slice(2, 6)}-${digits.slice(6, 10)}`
  }
  return raw
}

interface DataItemProps {
  label: string
  mutedColor: string
  children: React.ReactNode
}

const DataItem: React.FC<DataItemProps> = ({ label, mutedColor, children }) => (
  <div style={{ width: '100%', textAlign: 'center' }}>
    <div
      style={{
        fontSize: 11,
        fontWeight: 600,
        letterSpacing: '0.06em',
        textTransform: 'uppercase',
        color: mutedColor,
        marginBottom: 4,
      }}
    >
      {label}
    </div>
    <div style={{ fontSize: 15, fontWeight: 700, color: 'var(--app-base-text)' }}>
      {children}
    </div>
  </div>
)

const useIsNarrow = (breakpoint: number) => {
  const [isNarrow, setIsNarrow] = useState(() => window.innerWidth < breakpoint)

  useEffect(() => {
    const handleResize = () => setIsNarrow(window.innerWidth < breakpoint)
    window.addEventListener('resize', handleResize)
    return () => window.removeEventListener('resize', handleResize)
  }, [breakpoint])

  return isNarrow
}

const WhatsAppInstances: React.FC = () => {
  const ui = useUiFeedback()
  const { token } = useAuth()
  const { mode } = useThemeMode()
  const isDark = mode === 'dark'
  const isNarrow = useIsNarrow(NARROW_BREAKPOINT)

  const [instances, setInstances] = useState<WhatsAppInstanceDTO[]>([])
  const [loading, setLoading] = useState(false)
  const [formModalOpen, setFormModalOpen] = useState(false)
  const [refreshingId, setRefreshingId] = useState<string | null>(null)
  const [addHovered, setAddHovered] = useState(false)
  const [qrStateByInstance, setQrStateByInstance] = useState<Record<string, QrState>>({})

  const pollingRefs = useRef<Record<string, ReturnType<typeof setInterval>>>({})

  const stopPolling = (instanceId: string) => {
    const existing = pollingRefs.current[instanceId]
    if (existing) {
      clearInterval(existing)
      delete pollingRefs.current[instanceId]
    }
  }

  useEffect(() => {
    return () => {
      Object.values(pollingRefs.current).forEach(clearInterval)
      pollingRefs.current = {}
    }
  }, [])

  const fetchInstances = async () => {
    setLoading(true)
    try {
      const data = await whatsappInstanceService.getAll()
      setInstances(data)
    } catch (_e) {
      ui.error('Erro ao carregar instâncias')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchInstances()
  }, [token])

  const handleCreateSuccess = () => {
    setFormModalOpen(false)
    fetchInstances()
  }

  const startPolling = (instanceId: string) => {
    stopPolling(instanceId)
    pollingRefs.current[instanceId] = setInterval(async () => {
      try {
        const updated = await whatsappInstanceService.refreshStatus(instanceId)
        setInstances((prev) => prev.map((i) => (i.id === instanceId ? updated : i)))

        if (updated.connectionStatus === WhatsAppConnectionStatus.Connected) {
          stopPolling(instanceId)
          setQrStateByInstance((prev) => ({ ...prev, [instanceId]: { qrCode: null, loading: false } }))
          ui.success('Instância conectada com sucesso!')
        }
      } catch (_e) {
        // silently ignore transient polling errors
      }
    }, POLL_INTERVAL_MS)
  }

  const handleGenerateQrCode = async (instance: WhatsAppInstanceDTO) => {
    setQrStateByInstance((prev) => ({ ...prev, [instance.id]: { qrCode: prev[instance.id]?.qrCode ?? null, loading: true } }))
    try {
      const response = await whatsappInstanceService.connect(instance.id)
      setQrStateByInstance((prev) => ({ ...prev, [instance.id]: { qrCode: response.qrCode || null, loading: false } }))
      setInstances((prev) =>
        prev.map((i) => (i.id === instance.id ? { ...i, connectionStatus: response.status } : i))
      )

      if (response.status === WhatsAppConnectionStatus.Connected) {
        ui.success('Instância conectada com sucesso!')
      } else if (response.status === WhatsAppConnectionStatus.Connecting) {
        startPolling(instance.id)
      }
    } catch (error: any) {
      const message = error?.response?.data?.message || 'Erro ao gerar QR code'
      ui.error(message)
      setQrStateByInstance((prev) => ({ ...prev, [instance.id]: { qrCode: null, loading: false } }))
    }
  }

  const handleRefreshStatus = async (instance: WhatsAppInstanceDTO) => {
    setRefreshingId(instance.id)
    try {
      const updated = await whatsappInstanceService.refreshStatus(instance.id)
      setInstances((prev) => prev.map((i) => (i.id === instance.id ? updated : i)))
      if (updated.connectionStatus === WhatsAppConnectionStatus.Connected) {
        stopPolling(instance.id)
        setQrStateByInstance((prev) => ({ ...prev, [instance.id]: { qrCode: null, loading: false } }))
      }
    } catch (_e) {
      ui.error('Erro ao atualizar status')
    } finally {
      setRefreshingId(null)
    }
  }

  const handleDisconnect = (instance: WhatsAppInstanceDTO) => {
    ui.confirm({
      title: 'Desconectar instância',
      content: `Tem certeza que deseja desconectar "${instance.name}" do WhatsApp?`,
      okText: 'Desconectar',
      okType: 'danger',
      cancelText: 'Cancelar',
      onOk: async () => {
        try {
          stopPolling(instance.id)
          setQrStateByInstance((prev) => ({ ...prev, [instance.id]: { qrCode: null, loading: false } }))
          await whatsappInstanceService.disconnect(instance.id)
          ui.success('Instância desconectada')
          fetchInstances()
        } catch (_e) {
          ui.error('Erro ao desconectar instância')
        }
      },
    })
  }

  const handleDelete = (instance: WhatsAppInstanceDTO) => {
    ui.confirm({
      title: 'Excluir instância',
      content: `Tem certeza que deseja excluir a instância "${instance.name}"? Essa ação não pode ser desfeita.`,
      okText: 'Excluir',
      okType: 'danger',
      cancelText: 'Cancelar',
      onOk: async () => {
        try {
          stopPolling(instance.id)
          await whatsappInstanceService.delete(instance.id)
          ui.success('Instância excluída com sucesso')
          fetchInstances()
        } catch (_e) {
          ui.error('Erro ao excluir instância')
        }
      },
    })
  }

  const borderColor = isDark ? 'rgba(255,255,255,0.08)' : 'rgba(0,0,0,0.08)'
  const cardSurface = isDark ? 'var(--app-surface)' : '#FFFFFF'
  const mutedText = isDark ? 'rgba(230, 236, 255, 0.65)' : 'rgba(26, 26, 46, 0.6)'

  const getMenuItems = (instance: WhatsAppInstanceDTO): MenuProps['items'] => [
    {
      key: 'refresh',
      label: 'Atualizar status',
      icon: <ReloadOutlined />,
      onClick: () => handleRefreshStatus(instance),
    },
    ...(instance.connectionStatus === WhatsAppConnectionStatus.Connected
      ? [{
          key: 'disconnect',
          label: 'Desconectar',
          icon: <DisconnectOutlined />,
          onClick: () => handleDisconnect(instance),
        }]
      : []),
    {
      key: 'delete',
      label: 'Excluir',
      icon: <DeleteOutlined />,
      danger: true,
      onClick: () => handleDelete(instance),
    },
  ]

  return (
    <div style={{ padding: '24px', display: 'flex', flexDirection: 'column', minHeight: 'calc(100vh - 64px)' }}>
      <div
        style={{
          flex: 1,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          padding: '24px 0',
        }}
      >
        {loading ? (
          <Spin size="large" />
        ) : instances.length === 0 ? (
          <button
            type="button"
            onClick={() => setFormModalOpen(true)}
            onMouseEnter={() => setAddHovered(true)}
            onMouseLeave={() => setAddHovered(false)}
            onFocus={() => setAddHovered(true)}
            onBlur={() => setAddHovered(false)}
            aria-label="Adicionar instância de WhatsApp"
            style={{
              width: '100%',
              maxWidth: 420,
              minHeight: 320,
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              justifyContent: 'center',
              gap: 16,
              borderRadius: 20,
              padding: 32,
              border: `2px dashed ${addHovered ? ACCENT : borderColor}`,
              background: addHovered
                ? (isDark ? 'rgba(255,122,24,0.06)' : 'rgba(255,122,24,0.04)')
                : (isDark ? 'rgba(255,255,255,0.02)' : 'rgba(0,0,0,0.015)'),
              cursor: 'pointer',
              transition: 'border-color 0.2s ease, background 0.2s ease',
            }}
          >
            <div
              style={{
                width: 72,
                height: 72,
                borderRadius: '50%',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                background: 'rgba(255,122,24,0.12)',
                color: ACCENT,
              }}
            >
              <Plus size={36} weight="bold" />
            </div>
            <div style={{ textAlign: 'center' }}>
              <div style={{ fontSize: 16, fontWeight: 600, color: 'var(--app-base-text)' }}>
                Adicionar instância do WhatsApp
              </div>
              <div style={{ fontSize: 13, color: mutedText, marginTop: 4 }}>
                Clique para criar e conectar o WhatsApp da sua empresa
              </div>
            </div>
          </button>
        ) : (
          instances.map((instance) => {
            const isConnected = instance.connectionStatus === WhatsAppConnectionStatus.Connected
            const isConnecting = instance.connectionStatus === WhatsAppConnectionStatus.Connecting
            const qrState = qrStateByInstance[instance.id] || { qrCode: null, loading: false }

            return (
              <div
                key={instance.id}
                style={{
                  width: '100%',
                  maxWidth: 560,
                  minHeight: 360,
                  aspectRatio: isNarrow ? undefined : '4 / 3',
                  display: 'flex',
                  flexDirection: isNarrow ? 'column' : 'row',
                  borderRadius: 20,
                  border: `1px solid ${borderColor}`,
                  background: cardSurface,
                  boxShadow: isDark ? '0 12px 32px rgba(0,0,0,0.35)' : '0 12px 32px rgba(0,0,0,0.06)',
                  overflow: 'hidden',
                  position: 'relative',
                }}
              >
                <div style={{ position: 'absolute', top: 12, right: 12, zIndex: 2 }}>
                  <Dropdown menu={{ items: getMenuItems(instance) }} trigger={['click']}>
                    <Button
                      type="text"
                      icon={<MoreOutlined style={{ fontSize: 18 }} />}
                      loading={refreshingId === instance.id}
                      aria-label="Mais ações"
                    />
                  </Dropdown>
                </div>

                {/* Left half: connection data */}
                <div
                  style={{
                    flex: 1,
                    display: 'flex',
                    flexDirection: 'column',
                    alignItems: 'center',
                    justifyContent: 'center',
                    gap: 16,
                    padding: 32,
                    borderRight: isNarrow ? 'none' : `1px solid ${borderColor}`,
                    borderBottom: isNarrow ? `1px solid ${borderColor}` : 'none',
                  }}
                >
                  <div
                    style={{
                      width: 56,
                      height: 56,
                      borderRadius: '50%',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      background: 'rgba(255,122,24,0.12)',
                      color: ACCENT,
                    }}
                  >
                    <WhatsappLogo size={28} weight="fill" />
                  </div>

                  <div
                    style={{
                      width: '100%',
                      maxWidth: 280,
                      display: 'flex',
                      flexDirection: 'column',
                      alignItems: 'center',
                      gap: 20,
                    }}
                  >
                    <DataItem label="Instância" mutedColor={mutedText}>
                      {instance.name}
                    </DataItem>

                    {!isConnected ? (
                      <>
                        <DataItem label="Status" mutedColor={mutedText}>
                          <Tag color={getStatusColor(instance.connectionStatus)}>
                            {getStatusLabel(instance.connectionStatus)}
                          </Tag>
                        </DataItem>
                        <Button
                          type="primary"
                          icon={<QrcodeOutlined />}
                          loading={qrState.loading}
                          onClick={() => handleGenerateQrCode(instance)}
                          style={{ background: ACCENT, borderColor: ACCENT }}
                        >
                          {qrState.qrCode ? 'Gerar novo QR Code' : 'Gerar QR Code'}
                        </Button>
                      </>
                    ) : (
                      <>
                        <DataItem label="Número conectado" mutedColor={mutedText}>
                          {instance.connectedPhoneNumber
                            ? formatPhoneNumber(instance.connectedPhoneNumber)
                            : 'Não disponível'}
                        </DataItem>
                        {instance.profileName && (
                          <DataItem label="Perfil" mutedColor={mutedText}>
                            {instance.profileName}
                          </DataItem>
                        )}
                      </>
                    )}
                  </div>
                </div>

                {/* Right half: QR code / confirmation */}
                <div
                  style={{
                    flex: 1,
                    display: 'flex',
                    flexDirection: 'column',
                    alignItems: 'center',
                    justifyContent: 'center',
                    gap: 12,
                    padding: 32,
                    background: isDark ? 'rgba(255,255,255,0.02)' : 'rgba(0,0,0,0.012)',
                  }}
                >
                  {isConnected ? (
                    <>
                      <div
                        style={{
                          width: 64,
                          height: 64,
                          borderRadius: '50%',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          background: 'rgba(82, 196, 26, 0.12)',
                          color: '#52c41a',
                        }}
                      >
                        <CheckCircle size={36} weight="fill" />
                      </div>
                      <div style={{ fontSize: 15, fontWeight: 600, color: 'var(--app-base-text)' }}>
                        Conectado com sucesso!
                      </div>
                      <div style={{ fontSize: 13, color: mutedText, textAlign: 'center' }}>
                        Você já pode receber notificações de leads pelo WhatsApp.
                      </div>
                    </>
                  ) : qrState.loading ? (
                    <Spin size="large" />
                  ) : qrState.qrCode ? (
                    <>
                      <img
                        src={getQrCodeSrc(qrState.qrCode)}
                        alt="QR Code"
                        style={{
                          width: 200,
                          height: 200,
                          borderRadius: 8,
                          border: `1px solid ${borderColor}`,
                          background: '#fff',
                        }}
                      />
                      <div style={{ fontSize: 12, color: mutedText, textAlign: 'center', maxWidth: 220 }}>
                        Escaneie o QR Code com o WhatsApp do celular
                        {isConnecting && <div style={{ marginTop: 4 }}>Aguardando conexão...</div>}
                      </div>
                    </>
                  ) : (
                    <>
                      <QrcodeOutlined style={{ fontSize: 48, color: mutedText }} />
                      <div style={{ fontSize: 13, color: mutedText, textAlign: 'center', maxWidth: 200 }}>
                        O QR Code aparecerá aqui
                      </div>
                    </>
                  )}
                </div>
              </div>
            )
          })
        )}
      </div>

      <WhatsAppInstanceFormModal
        open={formModalOpen}
        onClose={() => setFormModalOpen(false)}
        onSuccess={handleCreateSuccess}
      />
    </div>
  )
}

export default WhatsAppInstances
