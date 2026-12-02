import React, { useEffect, useState } from 'react'
import { Modal, Button, Checkbox, DatePicker, Segmented, Select, Typography } from 'antd'
import { CalendarCheck } from '@phosphor-icons/react'
import dayjs, { Dayjs } from 'dayjs'
import 'dayjs/locale/pt-br'
import { useThemeMode } from '../../../contexts/ThemeContext'
import type { Lead } from '../../../types/lead'
import type { LeadBusinessStatus } from '../../../types/leadBusinessStatus'
import type { MoveLeadToStageClosingPayload, MoveLeadToStageVisitPayload } from '../../../services/leadService'

dayjs.locale('pt-br')

export type LeadVisitModalMode = 'entry' | 'exit'
export type LeadActivity = 'visit' | 'closing'
export type LeadActivityPayload = MoveLeadToStageVisitPayload | MoveLeadToStageClosingPayload

interface LeadVisitModalProps {
  open: boolean
  mode: LeadVisitModalMode
  lead: Lead | null
  activity?: LeadActivity
  initialPayload?: LeadActivityPayload | null
  submitting?: boolean
  businessStatuses?: LeadBusinessStatus[]
  onCancel: () => void
  onSubmit: (payload: LeadActivityPayload) => void
}

type EntryKind = 'schedule' | 'done'

const LeadVisitModal: React.FC<LeadVisitModalProps> = ({
  open,
  mode,
  lead,
  activity = 'visit',
  initialPayload,
  submitting,
  businessStatuses = [],
  onCancel,
  onSubmit,
}) => {
  const { mode: themeMode } = useThemeMode()
  const isDark = themeMode === 'dark'
  const [entryKind, setEntryKind] = useState<EntryKind>('schedule')
  const [activityAt, setActivityAt] = useState<Dayjs | null>(null)
  const [analysisConfirmed, setAnalysisConfirmed] = useState(false)
  const [analysisStatusId, setAnalysisStatusId] = useState<string | undefined>(undefined)
  const label = activity === 'closing' ? 'fechamento' : 'visita'
  const titleLabel = activity === 'closing' ? 'Fechamento' : 'Visita'
  const showAnalysisSection = activity === 'closing' && mode === 'entry'

  useEffect(() => {
    if (open) {
      const closingPayload = activity === 'closing' ? initialPayload as MoveLeadToStageClosingPayload | null | undefined : null
      const visitPayload = activity === 'visit' ? initialPayload as MoveLeadToStageVisitPayload | null | undefined : null
      const restoredAt = activity === 'closing'
        ? closingPayload?.closingScheduledFor ?? closingPayload?.closingDoneAt
        : visitPayload?.visitScheduledFor ?? visitPayload?.visitDoneAt
      const existingDate = activity === 'closing' ? lead?.closingDate : lead?.visitDate
      setEntryKind(mode === 'entry' && Boolean(activity === 'closing' ? closingPayload?.closingDoneAt : visitPayload?.visitDoneAt) ? 'done' : 'schedule')
      setActivityAt(restoredAt ? dayjs(restoredAt) : mode === 'exit' && existingDate ? dayjs(existingDate) : null)
      setAnalysisConfirmed(false)
      setAnalysisStatusId(lead?.businessStatus?.id)
    }
  }, [open, mode, lead, initialPayload, activity])

  const handleConfirm = () => {
    if (!activityAt) return
    if (activity === 'closing') {
      const analysisFields = showAnalysisSection
        ? { businessStatusId: analysisStatusId }
        : {}
      onSubmit(mode === 'entry'
        ? entryKind === 'schedule'
          ? { closingScheduledFor: activityAt.toISOString(), ...analysisFields }
          : { closingDoneAt: activityAt.toISOString(), ...analysisFields }
        : { closingDoneAt: activityAt.toISOString() })
      return
    }

    onSubmit(mode === 'entry'
      ? entryKind === 'schedule'
        ? { visitScheduledFor: activityAt.toISOString() }
        : { visitDoneAt: activityAt.toISOString() }
      : { visitDoneAt: activityAt.toISOString() })
  }

  const title = mode === 'entry' ? `Registrar ${titleLabel}` : `Confirmar ${titleLabel}`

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
            Informe se o {label} de <strong>{lead?.name}</strong> foi agendado ou já realizado.
          </Typography.Text>

          <Segmented
            block
            style={{ marginTop: 16 }}
            value={entryKind}
            onChange={(value) => setEntryKind(value as EntryKind)}
            options={[
              { value: 'schedule', label: `Agendar ${label}` },
              { value: 'done', label: `${titleLabel} já realizado` },
            ]}
          />

          <div style={{ marginTop: 16 }}>
            <Typography.Text type="secondary" style={{ fontSize: 12, display: 'block', marginBottom: 6 }}>
              {entryKind === 'schedule' ? `Dia e horário do ${label}` : `Dia e horário em que o ${label} foi realizado`}
            </Typography.Text>
            <DatePicker
              showTime={{ format: 'HH:mm' }}
              format="DD/MM/YYYY HH:mm"
              placeholder="Selecione dia e horário"
              style={{ width: '100%' }}
              value={activityAt}
              onChange={(value) => setActivityAt(value)}
            />
          </div>

          {showAnalysisSection && (
            <div style={{ marginTop: 20 }}>
              <Checkbox
                checked={analysisConfirmed}
                onChange={(event) => setAnalysisConfirmed(event.target.checked)}
              >
                A análise do lead foi concluída
              </Checkbox>

              <div style={{ marginTop: 12 }}>
                <Typography.Text type="secondary" style={{ fontSize: 12, display: 'block', marginBottom: 6 }}>
                  Status final da análise
                </Typography.Text>
                <Select
                  style={{ width: '100%' }}
                  placeholder="Selecione o status"
                  value={analysisStatusId}
                  onChange={(value) => setAnalysisStatusId(value)}
                  disabled={!analysisConfirmed}
                  status={analysisConfirmed && !analysisStatusId ? 'error' : undefined}
                >
                  {businessStatuses.map((status) => (
                    <Select.Option key={status.id} value={status.id}>
                      {status.order} - {status.name}
                    </Select.Option>
                  ))}
                </Select>
              </div>
            </div>
          )}

          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 8, marginTop: 24 }}>
            <Button onClick={onCancel}>Cancelar</Button>
            <Button
              type="primary"
              loading={submitting}
              disabled={!activityAt || (showAnalysisSection && (!analysisConfirmed || !analysisStatusId))}
              onClick={handleConfirm}
            >
              Confirmar
            </Button>
          </div>
        </>
      ) : (
        <>
          <Typography.Text type="secondary" style={{ fontSize: 13 }}>
            O {label} de <strong>{lead?.name}</strong>
            {(activity === 'closing' ? lead?.closingDate : lead?.visitDate) ? (
              <> agendado para <strong>{dayjs(activity === 'closing' ? lead?.closingDate : lead?.visitDate).format('DD/MM/YYYY HH:mm')}</strong></>
            ) : null}{' '}
            foi realizado?
          </Typography.Text>

          <div style={{ marginTop: 16 }}>
            <Typography.Text type="secondary" style={{ fontSize: 12, display: 'block', marginBottom: 6 }}>
              Dia e horário em que o {label} foi realizado
            </Typography.Text>
            <DatePicker
              showTime={{ format: 'HH:mm' }}
              format="DD/MM/YYYY HH:mm"
              placeholder="Selecione dia e horário"
              style={{ width: '100%' }}
              value={activityAt}
              onChange={(value) => setActivityAt(value)}
            />
          </div>

          <div style={{ display: 'flex', justifyContent: 'space-between', gap: 8, marginTop: 24 }}>
            <Button onClick={onCancel}>Cancelar</Button>
            <div style={{ display: 'flex', gap: 8 }}>
              <Button
                danger
                loading={submitting}
                onClick={() => onSubmit(activity === 'closing' ? { closingNotPerformed: true } : { visitNotPerformed: true })}
              >
                Não realizado
              </Button>
              <Button type="primary" loading={submitting} disabled={!activityAt} onClick={handleConfirm}>
                {titleLabel} realizado
              </Button>
            </div>
          </div>
        </>
      )}
    </Modal>
  )
}

export default LeadVisitModal
