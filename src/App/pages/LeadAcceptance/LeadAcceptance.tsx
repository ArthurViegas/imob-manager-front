import React, { useCallback, useEffect, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { Button, Spin, Tag, theme, Tooltip } from 'antd'
import {
  CheckCircle,
  Copy,
  Lock,
  Phone,
  Envelope,
  WhatsappLogo,
  Kanban,
  XCircle,
  Megaphone,
  WarningCircle,
  User as UserIcon,
} from '@phosphor-icons/react'
import { getLeadById, acceptLead, rejectLead } from '../../../services/leadService'
import { getLeadSourceLabel, LeadStatus, type Lead } from '../../../types/lead'
import { digitsOnly, formatPhoneNumber } from '../../common/helpers'
import { useUiFeedback } from '../../../hooks/useUiFeedback'
import LeadAcceptanceCountdown from '../../components/LeadCountdown/LeadAcceptanceCountdown'
import logo from '../../../assets/logo.png'
import axios from 'axios'

type ScreenState =
  | 'loading'
  | 'notFound'
  | 'forbidden'
  | 'error'
  | 'awaiting'
  | 'expired'
  | 'accepted'
  | 'unavailable'

const GUID_REGEX = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i

const LeadAcceptancePage: React.FC = () => {
  const { id } = useParams<{ id: string }>()
  const assignmentId = new URLSearchParams(window.location.search).get('assignmentId') ?? undefined
  const navigate = useNavigate()
  const { token } = theme.useToken()
  const ui = useUiFeedback()

  const [state, setState] = useState<ScreenState>('loading')
  const [stateMessage, setStateMessage] = useState<string>('')
  const [lead, setLead] = useState<Lead | null>(null)
  const [actionLoading, setActionLoading] = useState<'accept' | 'reject' | null>(null)

  const resolveState = useCallback((data: Lead): ScreenState => {
    if (data.acceptanceAssignmentStatus === 'Expired' || data.acceptanceAssignmentStatus === 2) {
      return 'expired'
    }
    if (data.acceptanceAssignmentStatus === 'Rejected' || data.acceptanceAssignmentStatus === 3) {
      return 'unavailable'
    }
    // Decidido por outro fluxo (perdido ou já em processo de venda) — independente de máscara
    if (data.isLost || data.saleId || data.status === LeadStatus.Lost || data.status === LeadStatus.InSalesProcess) {
      return 'unavailable'
    }
    // Já aceito (ADMIN sempre vê desmascarado; corretor vê após aceitar)
    if (data.acceptedAt) {
      return 'accepted'
    }
    // Janela de aceite expirada
    if (data.expiresAt && new Date(data.expiresAt).getTime() <= Date.now()) {
      return 'expired'
    }
    // Ainda aguardando aceite — vale tanto para o corretor (dados mascarados)
    // quanto para ADMIN (dados visíveis, mas aceite ainda pendente)
    if (data.status === LeadStatus.AwaitingAcceptance || data.contactInfoRestricted === true) {
      return 'awaiting'
    }
    return 'unavailable'
  }, [])

  const loadLead = useCallback(async () => {
    if (!id || !GUID_REGEX.test(id)) {
      setState('notFound')
      return
    }
    setState('loading')
    try {
      const data = await getLeadById(id, assignmentId)
      setLead(data)
      setState(resolveState(data))
    } catch (err) {
      if (axios.isAxiosError(err)) {
        if (err.response?.status === 404) {
          setState('notFound')
          return
        }
        if (err.response?.status === 403) {
          setState('forbidden')
          return
        }
      }
      setState('error')
    }
  }, [assignmentId, id, resolveState])

  useEffect(() => {
    void loadLead()
  }, [loadLead])

  const extractBackendMessage = (err: unknown, fallback: string): string => {
    if (axios.isAxiosError(err)) {
      const data = err.response?.data
      if (typeof data === 'string' && data.trim()) return data
      if (data && typeof data === 'object' && 'message' in data && typeof data.message === 'string') {
        return data.message
      }
    }
    return fallback
  }

  const handleAccept = async () => {
    if (!id || actionLoading) return
    setActionLoading('accept')
    try {
      const updated = await acceptLead(id, assignmentId)
      setLead(updated)
      setState('accepted')
      ui.success('Lead aceito!')
    } catch (err) {
      if (axios.isAxiosError(err) && err.response?.status === 403) {
        setState('forbidden')
        return
      }
      ui.error(extractBackendMessage(err, 'Não foi possível aceitar o lead. Tente novamente.'))
      await loadLead()
    } finally {
      setActionLoading(null)
    }
  }

  const handleReject = () => {
    if (!id || actionLoading) return
    ui.confirm({
      title: 'Recusar lead',
      content: 'O lead será encaminhado para outro corretor. Confirmar?',
      okText: 'Recusar',
      okType: 'danger',
      cancelText: 'Cancelar',
      onOk: async () => {
        setActionLoading('reject')
        try {
          await rejectLead(id)
          setState('unavailable')
          setStateMessage('Lead recusado. Ele foi encaminhado para outro corretor.')
        } catch (err) {
          if (axios.isAxiosError(err) && err.response?.status === 403) {
            setState('forbidden')
            return
          }
          ui.error(extractBackendMessage(err, 'Não foi possível recusar o lead. Tente novamente.'))
          await loadLead()
        } finally {
          setActionLoading(null)
        }
      },
    })
  }

  const handleCopyContact = async () => {
    if (!lead) return
    const phone = formatPhoneNumber(lead.phoneNumber ?? '')
    const text = phone !== '-' ? `${lead.name} - ${phone}` : lead.name
    try {
      await navigator.clipboard.writeText(text)
      ui.success('Dados do cliente copiados')
    } catch {
      try {
        const textarea = document.createElement('textarea')
        textarea.value = text
        textarea.style.position = 'fixed'
        textarea.style.opacity = '0'
        document.body.appendChild(textarea)
        textarea.select()
        document.execCommand('copy')
        document.body.removeChild(textarea)
        ui.success('Dados do cliente copiados')
      } catch {
        ui.error('Não foi possível copiar')
      }
    }
  }

  const handleOpenWhatsApp = () => {
    if (!lead?.phoneNumber) return
    const digits = digitsOnly(lead.phoneNumber)
    if (!digits) return
    const withCountryCode = digits.length <= 11 ? `55${digits}` : digits
    window.open(`https://wa.me/${withCountryCode}`, '_blank', 'noopener,noreferrer')
  }

  const goToPipeline = () => navigate('/leads/kanban')

  const pageStyle: React.CSSProperties = {
    minHeight: '100dvh',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    padding:
      'calc(24px + env(safe-area-inset-top, 0px)) calc(16px + env(safe-area-inset-right, 0px)) calc(24px + env(safe-area-inset-bottom, 0px)) calc(16px + env(safe-area-inset-left, 0px))',
    background: 'var(--app-base-bg, ' + token.colorBgBase + ')',
  }

  const cardStyle: React.CSSProperties = {
    width: '100%',
    maxWidth: 480,
    background: token.colorBgContainer,
    border: `1px solid ${token.colorBorderSecondary}`,
    borderRadius: 16,
    boxShadow: token.boxShadowSecondary,
    padding: '32px 24px',
    display: 'flex',
    flexDirection: 'column',
    gap: 20,
  }

  const centeredStyle: React.CSSProperties = {
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    textAlign: 'center',
    gap: 12,
  }

  const titleStyle: React.CSSProperties = {
    margin: 0,
    fontSize: 20,
    fontWeight: 700,
    color: token.colorText,
  }

  const bodyTextStyle: React.CSSProperties = {
    margin: 0,
    fontSize: 14,
    color: token.colorTextSecondary,
    lineHeight: 1.6,
  }

  const sectionLabelStyle: React.CSSProperties = {
    fontSize: 11,
    fontWeight: 700,
    textTransform: 'uppercase',
    letterSpacing: '0.06em',
    color: token.colorTextSecondary,
    marginBottom: 8,
  }

  const infoRowStyle: React.CSSProperties = {
    display: 'flex',
    alignItems: 'center',
    gap: 10,
    fontSize: 14,
    color: token.colorText,
    padding: '6px 0',
  }

  const renderMessage = (icon: React.ReactNode, title: string, message: string, showPipelineButton = true) => (
    <div style={centeredStyle}>
      {icon}
      <h1 style={titleStyle}>{title}</h1>
      <p style={bodyTextStyle}>{message}</p>
      {showPipelineButton && (
        <Button
          type="primary"
          icon={<Kanban size={18} weight="bold" />}
          onClick={goToPipeline}
          style={{ marginTop: 8, height: 44 }}
        >
          Ir para o Pipeline
        </Button>
      )}
    </div>
  )

  const renderContent = () => {
    switch (state) {
      case 'loading':
        return (
          <div style={centeredStyle}>
            <Spin size="large" />
            <p style={bodyTextStyle}>Carregando lead...</p>
          </div>
        )

      case 'notFound':
        return renderMessage(
          <WarningCircle size={48} weight="fill" color="#f87171" />,
          'Lead não encontrado',
          'O link pode estar inválido ou o lead não existe mais.'
        )

      case 'forbidden':
        return renderMessage(
          <Lock size={48} weight="fill" color="#f87171" />,
          'Acesso não permitido',
          'Você não tem permissão para acessar este lead.'
        )

      case 'error':
        return (
          <div style={centeredStyle}>
            <WarningCircle size={48} weight="fill" color="#fb923c" />
            <h1 style={titleStyle}>Falha ao carregar</h1>
            <p style={bodyTextStyle}>Não foi possível carregar os dados. Verifique sua conexão e tente novamente.</p>
            <Button type="primary" onClick={() => void loadLead()} style={{ marginTop: 8, height: 44 }}>
              Tentar novamente
            </Button>
          </div>
        )

      case 'expired':
        return renderMessage(
          <WarningCircle size={48} weight="fill" color="#fb923c" />,
          'Prazo expirado',
          'O prazo para aceitar este lead expirou. Ele foi redistribuído para outro corretor.'
        )

      case 'unavailable':
        return renderMessage(
          <XCircle size={48} weight="fill" color="#9AA5C0" />,
          'Lead indisponível',
          stateMessage || 'Este lead não está mais disponível para aceite.'
        )

      case 'awaiting':
        return (
          <div style={centeredStyle}>
            <img
              src={logo}
              alt="Logo"
              style={{ width: 64, height: 64, objectFit: 'contain' }}
            />
            <h1 style={titleStyle}>Você recebeu um novo lead</h1>
            <p style={bodyTextStyle}>
              Para ver os dados de contato deste lead, você precisa aceitá-lo.
            </p>
            {lead?.expiresAt && (
              <LeadAcceptanceCountdown
                expiresAt={lead.expiresAt}
                timerStartsAt={lead.acceptanceTimerStartsAt}
              />
            )}
            <div style={{ display: 'flex', flexDirection: 'column', gap: 12, width: '100%', marginTop: 8 }}>
              <Button
                type="primary"
                size="large"
                block
                icon={<CheckCircle size={20} weight="bold" />}
                loading={actionLoading === 'accept'}
                disabled={actionLoading !== null}
                onClick={() => void handleAccept()}
                style={{ height: 52, fontWeight: 600 }}
              >
                Aceitar lead
              </Button>
              <Button
                size="large"
                block
                danger
                type="text"
                loading={actionLoading === 'reject'}
                disabled={actionLoading !== null}
                onClick={handleReject}
                style={{ height: 48 }}
              >
                Não aceitar
              </Button>
            </div>
          </div>
        )

      case 'accepted':
        if (!lead) return null
        const hasCampaignInfo = Boolean(
          lead.campaignName || lead.adSetName || lead.adName || lead.leadRouletteName || lead.sourceRaw
        )
        const hasPhone = Boolean(digitsOnly(lead.phoneNumber))
        return (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
            <div style={centeredStyle}>
              <CheckCircle size={48} weight="fill" color="#22c55e" />
              <h1 style={titleStyle}>Lead aceito!</h1>
            </div>

            <div>
              <div style={sectionLabelStyle}>Contato</div>
              <div style={infoRowStyle}>
                <UserIcon size={18} style={{ color: token.colorTextSecondary, flexShrink: 0 }} />
                <span style={{ fontWeight: 600 }}>{lead.name}</span>
              </div>
              {lead.phoneNumber && (
                <div style={infoRowStyle}>
                  <Phone size={18} style={{ color: token.colorTextSecondary, flexShrink: 0 }} />
                  <span>{formatPhoneNumber(lead.phoneNumber)}</span>
                </div>
              )}
              {lead.email && (
                <div style={infoRowStyle}>
                  <Envelope size={18} style={{ color: token.colorTextSecondary, flexShrink: 0 }} />
                  <span style={{ wordBreak: 'break-all' }}>{lead.email}</span>
                </div>
              )}
              <div style={infoRowStyle}>
                <Tag color="orange" style={{ margin: 0 }}>{getLeadSourceLabel(lead)}</Tag>
                {lead.pipelineStageName && (
                  <span style={{ fontSize: 12, color: token.colorTextSecondary }}>
                    Etapa: {lead.pipelineStageName}
                  </span>
                )}
              </div>
            </div>

            {hasCampaignInfo && (
              <div>
                <div style={sectionLabelStyle}>
                  <Megaphone size={14} style={{ marginRight: 4, verticalAlign: 'middle' }} />
                  Origem & Campanha
                </div>
                {lead.campaignName && <div style={infoRowStyle}>Campanha: {lead.campaignName}</div>}
                {lead.adSetName && <div style={infoRowStyle}>Conjunto: {lead.adSetName}</div>}
                {lead.adName && <div style={infoRowStyle}>Anúncio: {lead.adName}</div>}
                {lead.leadRouletteName && <div style={infoRowStyle}>Roleta: {lead.leadRouletteName}</div>}
                {lead.sourceRaw && <div style={infoRowStyle}>Origem bruta: {lead.sourceRaw}</div>}
              </div>
            )}

            {lead.notes && (
              <div>
                <div style={sectionLabelStyle}>Observações</div>
                <p style={{ ...bodyTextStyle, textAlign: 'left' }}>{lead.notes}</p>
              </div>
            )}

            <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
              <Tooltip title={!hasPhone ? 'Lead sem telefone cadastrado' : undefined}>
                <Button
                  type="primary"
                  size="large"
                  block
                  icon={<WhatsappLogo size={20} weight="fill" />}
                  disabled={!hasPhone}
                  onClick={handleOpenWhatsApp}
                  style={{ height: 52, fontWeight: 600, background: hasPhone ? '#22c55e' : undefined }}
                >
                  Chamar no WhatsApp
                </Button>
              </Tooltip>
              <Button
                size="large"
                block
                icon={<Copy size={18} weight="bold" />}
                onClick={() => void handleCopyContact()}
                style={{ height: 48 }}
              >
                Copiar dados do cliente
              </Button>
              <Button
                size="large"
                block
                type="text"
                icon={<Kanban size={18} weight="bold" />}
                onClick={goToPipeline}
                style={{ height: 48 }}
              >
                Ir para o Pipeline
              </Button>
            </div>
          </div>
        )
    }
  }

  return (
    <div style={pageStyle}>
      <div style={cardStyle}>{renderContent()}</div>
    </div>
  )
}

export default LeadAcceptancePage
