import React, { useEffect, useState } from 'react'
import { Button, Checkbox, Modal, Typography } from 'antd'
import { useThemeMode } from '../../../contexts/ThemeContext'
import type { Lead } from '../../../types/lead'
import type { MoveLeadToStageNoResponsePayload } from '../../../services/leadService'

interface LeadNoResponseModalProps {
  open: boolean
  lead: Lead | null
  submitting?: boolean
  onCancel: () => void
  onSubmit: (payload: MoveLeadToStageNoResponsePayload) => void
}

const LeadNoResponseModal: React.FC<LeadNoResponseModalProps> = ({
  open,
  lead: _lead,
  submitting = false,
  onCancel,
  onSubmit,
}) => {
  const { mode } = useThemeMode()
  const isDark = mode === 'dark'
  const [hasMadeFiveContactAttempts, setHasMadeFiveContactAttempts] = useState(false)
  const [hasRespondedToMessage, setHasRespondedToMessage] = useState(false)

  useEffect(() => {
    if (!open) return
    setHasMadeFiveContactAttempts(false)
    setHasRespondedToMessage(false)
  }, [open])

  const canSubmit = hasMadeFiveContactAttempts

  const handleSubmit = () => {
    if (!canSubmit) return

    onSubmit({
      hasMadeFiveContactAttempts: true,
      hasRespondedToMessage: true,
    })
  }

  return (
    <Modal
      open={open}
      title="Registrar tentativa de contato"
      onCancel={onCancel}
      destroyOnHidden
      width={560}
      footer={[
        <Button key="cancel" onClick={onCancel} disabled={submitting}>
          Cancelar
        </Button>,
        <Button key="submit" type="primary" loading={submitting} disabled={!canSubmit} onClick={handleSubmit}>
          Salvar e mover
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
            Mesmo que não tenha desenvolvido conversa, o lead respondeu pelo menos uma das mensagens?
          </Checkbox>
        </div>
      </div>
    </Modal>
  )
}

export default LeadNoResponseModal
