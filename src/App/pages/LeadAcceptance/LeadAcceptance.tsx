import React, { useCallback, useEffect, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { Button, Spin, theme, Tooltip } from 'antd'
import {
  CheckCircle,
  Lock,
  Kanban,
  XCircle,
  WarningCircle,
} from '@phosphor-icons/react'
import { getLeadById, acceptLead, rejectLead } from '../../../services/leadService'
import { isDirectBrokerLead, LeadStatus, type Lead } from '../../../types/lead'
import { useUiFeedback } from '../../../hooks/useUiFeedback'
import LeadAcceptanceCountdown from '../../components/LeadCountdown/LeadAcceptanceCountdown'
import LeadAcceptedSummary from '../../components/LeadAcceptedSummary/LeadAcceptedSummary'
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
              <Tooltip
                title={lead && isDirectBrokerLead(lead)
                  ? 'Leads da sua própria integração não podem ser recusados'
                  : undefined}
              >
                {/* span wrapper: tooltips don't fire on disabled buttons */}
                <span style={{ display: 'block' }}>
                  <Button
                    size="large"
                    block
                    danger
                    type="text"
                    loading={actionLoading === 'reject'}
                    disabled={actionLoading !== null || (!!lead && isDirectBrokerLead(lead))}
                    onClick={handleReject}
                    style={{ height: 48 }}
                  >
                    Não aceitar
                  </Button>
                </span>
              </Tooltip>
            </div>
          </div>
        )

      case 'accepted':
        if (!lead) return null
        return <LeadAcceptedSummary lead={lead} onGoToPipeline={goToPipeline} />
    }
  }

  return (
    <div style={pageStyle}>
      <div style={cardStyle}>{renderContent()}</div>
    </div>
  )
}

export default LeadAcceptancePage
