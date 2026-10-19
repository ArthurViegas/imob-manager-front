import React, { useEffect, useState } from 'react'
import { Button, Checkbox, Input, Modal, Typography } from 'antd'
import { useThemeMode } from '../../../contexts/ThemeContext'
import type { Lead } from '../../../types/lead'
import type { UpdateLeadResponseStatusPayload } from '../../../services/leadService'
import type { LeadResponseStatus } from '../../../types/lead'

interface LeadNoResponseModalProps {
  open: boolean
  lead: Lead | null
  responseStatus: Exclude<LeadResponseStatus, 'NONE'>
  submitting?: boolean
  onCancel: () => void
  onSubmit: (payload: Omit<UpdateLeadResponseStatusPayload, 'status'>) => void
}

const LeadNoResponseModal: React.FC<LeadNoResponseModalProps> = ({
  open,
  lead,
  responseStatus,
  submitting = false,
  onCancel,
  onSubmit,
}) => {
  const { mode } = useThemeMode()
  const isDark = mode === 'dark'
  const [hasMadeFiveContactAttempts, setHasMadeFiveContactAttempts] = useState(false)
  const [hasRespondedToMessage, setHasRespondedToMessage] = useState(false)
  const [notes, setNotes] = useState('')

  useEffect(() => {
    if (!open) return
    setHasMadeFiveContactAttempts(false)
    setHasRespondedToMessage(false)
    setNotes('')
  }, [open])

  const canSubmit = hasMadeFiveContactAttempts

  const handleSubmit = () => {
    if (!canSubmit) return

    onSubmit({
      hasMadeFiveContactAttempts: true,
      hasRespondedToMessage,
      notes: notes.trim() || undefined,
    })
  }

  return (
    <Modal
      open={open}
      title={responseStatus === 'STOPPED_RESPONDING' ? 'Registrar que parou de responder' : 'Registrar sem resposta'}
      onCancel={onCancel}
      destroyOnHidden
      width={560}
      footer={[
        <Button key="cancel" onClick={onCancel} disabled={submitting}>
          Cancelar
        </Button>,
        <Button key="submit" type="primary" loading={submitting} disabled={!canSubmit} onClick={handleSubmit}>
          Salvar
        </Button>,
      ]}
      styles={{
        content: {
          background: isDark ? '#0D1126' : '#f9fafc',
          border: isDark ? '1px solid rgba(255,255,255,0.08)' : '1px solid rgba(15,23,42,0.08)',
          boxShadow: isDark ? '0 20px 60px rgba(0,0,0,0.65)' : '0 25px 80px rgba(15,23,42,0.25)',
          borderRadius: 20,
        },
        body: {
          paddingBottom: 24,
        },
      }}
    >
      <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
        <div
          style={{
            padding: '16px 18px',
            borderRadius: 12,
            background: isDark ? 'rgba(255, 122, 24, 0.1)' : 'rgba(255, 122, 24, 0.08)',
            border: '1px solid rgba(255, 122, 24, 0.3)',
          }}
        >
          <Typography.Text strong style={{ display: 'block', marginBottom: 10 }}>
            Estudos apontam que:
          </Typography.Text>
          <Typography.Text type="secondary" style={{ display: 'block', whiteSpace: 'pre-line', lineHeight: 1.7 }}>
            {'• 80% das vendas exigem entre 5–12 tentativas de contato;\n• 44% dos vendedores desistem após a 1ª tentativa;\n• Apenas 8% fazem mais de 5 tentativas;'}
          </Typography.Text>
          <Typography.Text strong style={{ display: 'block', marginTop: 12, lineHeight: 1.6 }}>
            Persistência é diferencial: não desistir cedo muda o jogo!
          </Typography.Text>
          <Typography.Text type="secondary" style={{ display: 'block', marginTop: 12 }}>
            Obrigado!
          </Typography.Text>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
          <Checkbox
            checked={hasMadeFiveContactAttempts}
            onChange={(event) => setHasMadeFiveContactAttempts(event.target.checked)}
          >
            Você fez pelo menos 5 tentativas?
          </Checkbox>
          <Checkbox
            checked={hasRespondedToMessage}
            onChange={(event) => setHasRespondedToMessage(event.target.checked)}
          >
            O lead respondeu pelo menos uma das mensagens?
          </Checkbox>
          <Input.TextArea
            value={notes}
            onChange={(event) => setNotes(event.target.value)}
            placeholder={`Justificativa para ${responseStatus === 'STOPPED_RESPONDING' ? 'parou de responder' : 'sem resposta'}${lead?.name ? ` - ${lead.name}` : ''}`}
            rows={3}
            maxLength={1000}
            showCount
          />
        </div>
      </div>
    </Modal>
  )
}

export default LeadNoResponseModal
