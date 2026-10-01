import React, { useEffect, useState } from 'react'
import { Button, Input, Modal, Select, Typography } from 'antd'
import type { Lead } from '../../../types/lead'
import type { PipelineStage } from '../../../types/pipelineStage'
import type { User } from '../../../types/auth'
import { useThemeMode } from '../../../contexts/ThemeContext'

export type DiscardedTreatmentAction =
  | { type: 'reactivate'; pipelineStageId: string; assignedBrokerId: string }
  | { type: 'inactivate'; notes?: string }

interface Props {
  open: boolean
  lead: Lead | null
  stages: PipelineStage[]
  brokers: User[]
  submitting?: boolean
  onCancel: () => void
  onSubmit: (action: DiscardedTreatmentAction) => void
}

const LeadDiscardedTreatmentModal: React.FC<Props> = ({
  open,
  lead,
  stages,
  brokers,
  submitting = false,
  onCancel,
  onSubmit,
}) => {
  const { mode } = useThemeMode()
  const isDark = mode === 'dark'
  const [pipelineStageId, setPipelineStageId] = useState<string>()
  const [assignedBrokerId, setAssignedBrokerId] = useState<string>()
  const [inactivationNotes, setInactivationNotes] = useState('')

  useEffect(() => {
    if (!open) return
    setPipelineStageId(undefined)
    setAssignedBrokerId(undefined)
    setInactivationNotes('')
  }, [open, lead])

  const canReactivate = Boolean(pipelineStageId && assignedBrokerId)

  return (
    <Modal
      open={open}
      title="Tratar lead descartado"
      onCancel={onCancel}
      destroyOnHidden
      width={520}
      footer={null}
      styles={{
        content: {
          background: isDark ? '#0D1126' : '#f9fafc',
          border: isDark ? '1px solid rgba(255,255,255,0.08)' : '1px solid rgba(15,23,42,0.08)',
          borderRadius: 20,
        },
      }}
    >
      <Typography.Text strong style={{ display: 'block', marginBottom: 20 }}>
        {lead?.name}
      </Typography.Text>

      <Typography.Text type="secondary" style={{ display: 'block', marginBottom: 8 }}>
        Reativar / redistribuir
      </Typography.Text>
      <Select
        value={pipelineStageId}
        onChange={setPipelineStageId}
        placeholder="Selecione a etapa de retorno"
        style={{ width: '100%', marginBottom: 12 }}
        options={stages.map((stage) => ({ value: stage.id, label: stage.name }))}
      />
      <Select
        value={assignedBrokerId}
        onChange={setAssignedBrokerId}
        placeholder="Selecione o corretor responsável"
        showSearch
        optionFilterProp="label"
        style={{ width: '100%' }}
        options={brokers
          .filter((broker) => broker.status)
          .map((broker) => ({ value: broker.id, label: broker.name }))}
      />
      <Button
        type="primary"
        block
        loading={submitting}
        disabled={!canReactivate}
        onClick={() => {
          if (pipelineStageId && assignedBrokerId) {
            onSubmit({ type: 'reactivate', pipelineStageId, assignedBrokerId })
          }
        }}
        style={{ marginTop: 16 }}
      >
        Reativar e redistribuir
      </Button>

      <div style={{ marginTop: 24, paddingTop: 20, borderTop: `1px solid ${isDark ? 'rgba(255,255,255,0.1)' : 'rgba(15,23,42,0.1)'}` }}>
        <Typography.Text strong style={{ display: 'block', color: isDark ? '#ff7875' : '#cf1322', marginBottom: 8 }}>
          Inativar definitivamente
        </Typography.Text>
        <Input.TextArea
          value={inactivationNotes}
          onChange={(event) => setInactivationNotes(event.target.value)}
          placeholder="Observação final (opcional)"
          rows={3}
          maxLength={1000}
          showCount
          style={{ marginBottom: 20 }}
        />
        <Button
          danger
          block
          loading={submitting}
          onClick={() => onSubmit({ type: 'inactivate', notes: inactivationNotes.trim() || undefined })}
          style={{ marginTop: 12 }}
        >
          Inativar lead
        </Button>
      </div>

      <Button block onClick={onCancel} disabled={submitting} style={{ marginTop: 16 }}>
        Cancelar
      </Button>
    </Modal>
  )
}

export default LeadDiscardedTreatmentModal
