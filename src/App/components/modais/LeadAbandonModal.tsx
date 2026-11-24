import React, { useEffect, useState } from 'react'
import { Input, Modal, Select, Space, Typography, theme } from 'antd'
import type { Lead } from '../../../types/lead'
import type { LeadDiscardReason } from '../../../services/leadService'

interface LeadAbandonModalProps {
  open: boolean
  lead: Lead | null
  submitting?: boolean
  onCancel: () => void
  onSubmit: (reason: LeadDiscardReason, notes: string) => void
}

const LeadAbandonModal: React.FC<LeadAbandonModalProps> = ({
  open,
  lead,
  submitting = false,
  onCancel,
  onSubmit,
}) => {
  const { token } = theme.useToken()
  const [reason, setReason] = useState<LeadDiscardReason | undefined>()
  const [notes, setNotes] = useState('')

  useEffect(() => {
    if (open) {
      setReason(undefined)
      setNotes('')
    }
  }, [open, lead?.id])

  return (
    <Modal
      open={open}
      title="Abandonar lead"
      okText="Abandonar lead"
      okType="danger"
      cancelText="Cancelar"
      confirmLoading={submitting}
      okButtonProps={{ disabled: !reason }}
      onCancel={onCancel}
      onOk={() => {
        if (reason) onSubmit(reason, notes.trim())
      }}
      width={480}
      styles={{
        content: {
          border: `1px solid ${token.colorError}99`,
          boxShadow: `0 12px 40px ${token.colorError}22`,
        },
        body: {
          paddingTop: 8,
          paddingBottom: 20,
        },
      }}
      destroyOnHidden
    >
      <Space direction="vertical" size={16} style={{ width: '100%' }}>
        <Typography.Paragraph type="secondary" style={{ margin: 0, lineHeight: 1.5 }}>
          Informe por que o lead <strong>{lead?.name ?? ''}</strong> não continuará no atendimento.
        </Typography.Paragraph>
        <div>
          <Typography.Text strong style={{ display: 'block', marginBottom: 6 }}>
            Motivo
          </Typography.Text>
          <Select
            value={reason}
            onChange={(value) => setReason(value as LeadDiscardReason)}
            placeholder="Selecione o motivo"
            options={[
              { value: 'WRONG_NUMBER', label: 'Número errado' },
              { value: 'OUT_OF_REGION', label: 'Lead fora da região' },
              { value: 'ALREADY_PURCHASED', label: 'Já comprou' },
              { value: 'BLOCKED_ME', label: 'Me bloqueou' },
            ]}
            style={{ width: '100%' }}
          />
        </div>
        <div>
          <Typography.Text strong style={{ display: 'block', marginBottom: 6 }}>
            Detalhes do motivo
          </Typography.Text>
          <Input.TextArea
            value={notes}
            onChange={(event) => setNotes(event.target.value)}
            placeholder="Descreva os detalhes do abandono"
            rows={4}
            maxLength={1000}
            showCount
          />
        </div>
      </Space>
    </Modal>
  )
}

export default LeadAbandonModal
