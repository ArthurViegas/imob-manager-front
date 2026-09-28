import React, { useEffect, useState } from 'react'
import { Modal, Button, DatePicker, Segmented, Typography } from 'antd'
import { CalendarCheck } from '@phosphor-icons/react'
import dayjs, { Dayjs } from 'dayjs'
import 'dayjs/locale/pt-br'
import { useThemeMode } from '../../../contexts/ThemeContext'
import type { Lead } from '../../../types/lead'
import type { MoveLeadToStageVisitPayload } from '../../../services/leadService'

dayjs.locale('pt-br')

export type LeadVisitModalMode = 'entry' | 'exit'

interface LeadVisitModalProps {
  open: boolean
  mode: LeadVisitModalMode
  lead: Lead | null
  initialPayload?: MoveLeadToStageVisitPayload | null
  submitting?: boolean
  onCancel: () => void
  onSubmit: (payload: MoveLeadToStageVisitPayload) => void
}

type EntryKind = 'schedule' | 'done'

const LeadVisitModal: React.FC<LeadVisitModalProps> = ({
  open,
  mode,
  lead,
  initialPayload,
  submitting,
  onCancel,
  onSubmit,
}) => {
  const { mode: themeMode } = useThemeMode()
  const isDark = themeMode === 'dark'
  const [entryKind, setEntryKind] = useState<EntryKind>('schedule')
  const [visitAt, setVisitAt] = useState<Dayjs | null>(null)

  useEffect(() => {
    if (open) {
      const restoredVisitAt = initialPayload?.visitScheduledFor ?? initialPayload?.visitDoneAt
      setEntryKind(mode === 'entry' && initialPayload?.visitDoneAt ? 'done' : 'schedule')
      setVisitAt(restoredVisitAt ? dayjs(restoredVisitAt) : mode === 'exit' && lead?.visitDate ? dayjs(lead.visitDate) : null)
    }
  }, [open, mode, lead, initialPayload])

  const handleConfirm = () => {
    if (!visitAt) return
    if (mode === 'entry') {
      onSubmit(
        entryKind === 'schedule'
          ? { visitScheduledFor: visitAt.toISOString() }
          : { visitDoneAt: visitAt.toISOString() },
      )
    } else {
      onSubmit({ visitDoneAt: visitAt.toISOString() })
    }
  }

  const title = mode === 'entry' ? 'Registrar Visita' : 'Confirmar Visita'

  return (
    <Modal
      open={open}
      title={
        <span style={{ display: 'inline-flex', alignItems: 'center', gap: 8 }}>
          <CalendarCheck size={18} weight="regular" />
          {title}
        </span>
      }
      onCancel={onCancel}
      destroyOnHidden
      width={440}
      footer={null}
      styles={{
        content: {
          background: isDark ? '#0D1126' : '#f9fafc',
          border: isDark ? '1px solid rgba(255,255,255,0.08)' : '1px solid rgba(15,23,42,0.08)',
          boxShadow: isDark ? '0 20px 60px rgba(0,0,0,0.65)' : '0 25px 80px rgba(15,23,42,0.25)',
          borderRadius: 20,
        },
      }}
    >
      {mode === 'entry' ? (
        <>
          <Typography.Text type="secondary" style={{ fontSize: 13 }}>
            Informe se a visita de <strong>{lead?.name}</strong> foi agendada ou já realizada.
          </Typography.Text>

          <Segmented
            block
            style={{ marginTop: 16 }}
            value={entryKind}
            onChange={(value) => setEntryKind(value as EntryKind)}
            options={[
              { value: 'schedule', label: 'Agendar visita' },
              { value: 'done', label: 'Visita já realizada' },
            ]}
          />

          <div style={{ marginTop: 16 }}>
            <Typography.Text type="secondary" style={{ fontSize: 12, display: 'block', marginBottom: 6 }}>
              {entryKind === 'schedule' ? 'Dia e horário da visita' : 'Dia e horário em que a visita foi realizada'}
            </Typography.Text>
            <DatePicker
              showTime={{ format: 'HH:mm' }}
              format="DD/MM/YYYY HH:mm"
              placeholder="Selecione dia e horário"
              style={{ width: '100%' }}
              value={visitAt}
              onChange={(value) => setVisitAt(value)}
            />
          </div>

          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 8, marginTop: 24 }}>
            <Button onClick={onCancel}>Cancelar</Button>
            <Button type="primary" loading={submitting} disabled={!visitAt} onClick={handleConfirm}>
              Confirmar
            </Button>
          </div>
        </>
      ) : (
        <>
          <Typography.Text type="secondary" style={{ fontSize: 13 }}>
            A visita de <strong>{lead?.name}</strong>
            {lead?.visitDate ? (
              <> agendada para <strong>{dayjs(lead.visitDate).format('DD/MM/YYYY HH:mm')}</strong></>
            ) : null}{' '}
            foi realizada?
          </Typography.Text>

          <div style={{ marginTop: 16 }}>
            <Typography.Text type="secondary" style={{ fontSize: 12, display: 'block', marginBottom: 6 }}>
              Dia e horário em que a visita foi realizada
            </Typography.Text>
            <DatePicker
              showTime={{ format: 'HH:mm' }}
              format="DD/MM/YYYY HH:mm"
              placeholder="Selecione dia e horário"
              style={{ width: '100%' }}
              value={visitAt}
              onChange={(value) => setVisitAt(value)}
            />
          </div>

          <div style={{ display: 'flex', justifyContent: 'space-between', gap: 8, marginTop: 24 }}>
            <Button onClick={onCancel}>Cancelar</Button>
            <div style={{ display: 'flex', gap: 8 }}>
              <Button
                danger
                loading={submitting}
                onClick={() => onSubmit({ visitNotPerformed: true })}
              >
                Não realizada
              </Button>
              <Button type="primary" loading={submitting} disabled={!visitAt} onClick={handleConfirm}>
                Visita realizada
              </Button>
            </div>
          </div>
        </>
      )}
    </Modal>
  )
}

export default LeadVisitModal
