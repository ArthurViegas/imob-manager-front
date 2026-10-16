import React, { useEffect, useState } from 'react'
import { Button, Input, Modal, Segmented, Typography } from 'antd'
import { useThemeMode } from '../../../contexts/ThemeContext'
import type { Lead } from '../../../types/lead'
import type { MoveLeadToStageQualificationPayload } from '../../../services/leadService'

interface LeadQualificationModalProps {
  open: boolean
  lead: Lead | null
  submitting?: boolean
  onCancel: () => void
  onSubmit: (payload: MoveLeadToStageQualificationPayload) => void
}

type QualificationChoice = 'qualified' | 'notQualified'

const LeadQualificationModal: React.FC<LeadQualificationModalProps> = ({
  open,
  lead,
  submitting,
  onCancel,
  onSubmit,
}) => {
  const { mode } = useThemeMode()
  const isDark = mode === 'dark'
  const [choice, setChoice] = useState<QualificationChoice>('qualified')
  const [reason, setReason] = useState('')

  useEffect(() => {
    if (open) {
      setChoice('qualified')
      setReason('')
    }
  }, [open])

  const isQualified = choice === 'qualified'
  const trimmedReason = reason.trim()
  const canSubmit = isQualified || trimmedReason.length > 0

  const handleSubmit = () => {
    if (!canSubmit) return
    onSubmit(isQualified
      ? { isQualified: true }
      : { isQualified: false, qualificationReason: trimmedReason })
  }

  return (
    <Modal
      open={open}
      title="Qualificação do Lead"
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
          background: mode === 'dark' ? '#0D1126' : '#f9fafc',
          border: mode === 'dark' ? '1px solid rgba(255,255,255,0.08)' : '1px solid rgba(15,23,42,0.08)',
          boxShadow: mode === 'dark' ? '0 20px 60px rgba(0,0,0,0.65)' : '0 25px 80px rgba(15,23,42,0.25)',
          borderRadius: 20,
        },
        body: {
          paddingBottom: 24,
        },
      }}
    >
      <Typography.Text type="secondary" style={{ fontSize: 13 }}>
        De acordo com o perfil financeiro, <strong>{lead?.name}</strong> estaria APTO ou NÃO APTO para
        comprar pelo menos um dos nossos empreendimentos?
      </Typography.Text>

      <Segmented
        block
        style={{ marginTop: 16 }}
        value={choice}
        onChange={(value) => setChoice(value as QualificationChoice)}
        options={[
          { value: 'qualified', label: 'Apto' },
          { value: 'notQualified', label: 'Não apto' },
        ]}
      />

      {!isQualified && (
        <div style={{ marginTop: 16 }}>
          <Typography.Text type="secondary" style={{ fontSize: 12, display: 'block', marginBottom: 6 }}>
            Motivo por não estar apto
          </Typography.Text>
          <Input.TextArea
            autoFocus
            value={reason}
            onChange={(event) => setReason(event.target.value)}
            placeholder="Informe por que o lead não tem perfil para comprar agora"
            rows={4}
            maxLength={500}
            showCount
          />
        </div>
      )}

    </Modal>
  )
}

export default LeadQualificationModal
