import React, { useEffect, useState } from 'react'
import { Input, Modal, Radio, Space, Typography, theme } from 'antd'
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
      okButtonProps={{ disabled: !reason || !notes.trim() }}
      onCancel={onCancel}
      onOk={() => {
        if (reason && notes.trim()) onSubmit(reason, notes.trim())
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
        <Radio.Group
          value={reason}
          onChange={(event) => setReason(event.target.value as LeadDiscardReason)}
          options={[
            { value: 'WRONG_NUMBER', label: 'Número errado' },
            { value: 'OUT_OF_REGION', label: 'Lead fora da região' },
          ]}
          style={{ display: 'flex', gap: 16 }}
        />
        <Input.TextArea
          value={notes}
          onChange={(event) => setNotes(event.target.value)}
          placeholder="Informe o motivo do abandono"
          rows={4}
          maxLength={1000}
          showCount
        />
      </Space>
    </Modal>
  )
}

export default LeadAbandonModal
