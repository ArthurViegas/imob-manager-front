import React from 'react'
import { Button, Tag, theme, Tooltip } from 'antd'
import {
  CheckCircle,
  Copy,
  Phone,
  Envelope,
  WhatsappLogo,
  Kanban,
  Megaphone,
  User as UserIcon,
} from '@phosphor-icons/react'
import { getLeadSourceLabel, type Lead } from '../../../types/lead'
import { digitsOnly, formatPhoneNumber } from '../../common/helpers'
import { useUiFeedback } from '../../../hooks/useUiFeedback'

interface LeadAcceptedSummaryProps {
  lead: Lead
  onGoToPipeline: () => void
  /** Label of the pipeline button (e.g. close the modal when already on the kanban). */
  pipelineButtonLabel?: string
}

/**
 * Content shown right after a broker accepts a lead: contact data, WhatsApp
 * shortcut, copy contact and go to pipeline. Shared by the acceptance page
 * (/leads/aceite/:id) and the post-acceptance modal on the kanban.
 */
const LeadAcceptedSummary: React.FC<LeadAcceptedSummaryProps> = ({
  lead,
  onGoToPipeline,
  pipelineButtonLabel = 'Ir para o Pipeline',
}) => {
  const { token } = theme.useToken()
  const ui = useUiFeedback()

  const hasCampaignInfo = Boolean(
    lead.campaignName || lead.adSetName || lead.adName || lead.leadRouletteName || lead.sourceRaw
  )
  const hasPhone = Boolean(digitsOnly(lead.phoneNumber))

  const handleCopyContact = async () => {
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
    const digits = digitsOnly(lead.phoneNumber)
    if (!digits) return
    const withCountryCode = digits.length <= 11 ? `55${digits}` : digits
    window.open(`https://wa.me/${withCountryCode}`, '_blank', 'noopener,noreferrer')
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
          onClick={onGoToPipeline}
          style={{ height: 48 }}
        >
          {pipelineButtonLabel}
        </Button>
      </div>
    </div>
  )
}

export default LeadAcceptedSummary
