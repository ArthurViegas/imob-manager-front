import React from 'react'
import { Button, DatePicker, Empty, Input, Select, Spin, Timeline, Tooltip, Typography, theme } from 'antd'
import { ArrowsClockwise, ClockCounterClockwise } from '@phosphor-icons/react'
import dayjs from 'dayjs'
import type { ActivityLogEntry } from '../../../types/activityLog'

interface ActivityTimelineProps {
  entries: ActivityLogEntry[]
  loading: boolean
  loaded: boolean
  onLoad: () => void
  title?: string
}

const ACTION_LABELS: Record<string, string> = {
  Created: 'Registro criado',
  FieldUpdated: 'Campo atualizado',
  StageMoved: 'Lead movido de etapa',
  BrokerAssigned: 'Corretor atribuído',
  BrokerReassigned: 'Corretor reatribuído',
  AssignmentAccepted: 'Distribuição aceita',
  AssignmentRejected: 'Distribuição recusada',
  AssignmentExpired: 'Distribuição expirada',
  Discarded: 'Lead descartado',
  Reactivated: 'Lead reativado',
  SaleGenerated: 'Venda gerada',
  LockedByOtherSale: 'Lead bloqueado por outra venda',
  BusinessStatusChanged: 'Status comercial alterado',
  DistributionChanged: 'Distribuição alterada',
  CommercialDataUpdated: 'Dados comerciais atualizados',
  SaleStageMoved: 'Venda movida de etapa',
}

const formatValue = (value?: string | null) => value && value.trim() ? value : 'vazio'

const ActivityTimeline: React.FC<ActivityTimelineProps> = ({
  entries,
  loading,
  loaded,
  onLoad,
  title = 'Histórico de atividades',
}) => {
  const { token } = theme.useToken()
  const [actionFilter, setActionFilter] = React.useState<string>()
  const [actorFilter, setActorFilter] = React.useState<string>()
  const [periodFilter, setPeriodFilter] = React.useState<[dayjs.Dayjs, dayjs.Dayjs] | null>(null)
  const [search, setSearch] = React.useState('')

  const actionOptions = Array.from(new Set(entries.map((entry) => entry.action)))
    .map((action) => ({ value: action, label: ACTION_LABELS[action] || action }))
    .sort((a, b) => a.label.localeCompare(b.label))
  const actorOptions = Array.from(new Set(entries.map((entry) => entry.actorName || (entry.actorSource === 'Integration' ? 'Integração' : 'Sistema'))))
    .map((actor) => ({ value: actor, label: actor }))
    .sort((a, b) => a.label.localeCompare(b.label))
  const normalizedSearch = search.trim().toLocaleLowerCase()
  const filteredEntries = entries.filter((entry) => {
    const actor = entry.actorName || (entry.actorSource === 'Integration' ? 'Integração' : 'Sistema')
    const eventDate = dayjs(entry.occurredAt)
    const matchesAction = !actionFilter || entry.action === actionFilter
    const matchesActor = !actorFilter || actor === actorFilter
    const matchesPeriod = !periodFilter || (
      eventDate.isAfter(periodFilter[0].startOf('day').subtract(1, 'millisecond'))
      && eventDate.isBefore(periodFilter[1].endOf('day').add(1, 'millisecond'))
    )
    const searchable = [
      ACTION_LABELS[entry.action] || entry.action,
      entry.fieldName,
      entry.oldValue,
      entry.newValue,
      actor,
    ].filter(Boolean).join(' ').toLocaleLowerCase()
    return matchesAction && matchesActor && matchesPeriod && (!normalizedSearch || searchable.includes(normalizedSearch))
  })

  return (
    <section aria-label={title}>
      {loading && !loaded ? (
        <div style={{ display: 'flex', justifyContent: 'center', padding: '20px 0' }}>
          <Spin size="small" />
        </div>
      ) : loaded && entries.length === 0 ? (
        <Empty image={Empty.PRESENTED_IMAGE_SIMPLE} description="Nenhuma atividade registrada." />
      ) : loaded ? (
        <>
          <div
            style={{
              display: 'flex',
              flexWrap: 'nowrap',
              gap: 8,
              marginTop: 0,
              overflow: 'hidden',
              paddingBottom: 4,
            }}
          >
            <Input
              allowClear
              placeholder="Buscar no histórico"
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              onPressEnter={(event) => setSearch(event.currentTarget.value)}
              style={{ minWidth: 175, flex: '1 1 175px' }}
            />
            <Select
              allowClear
              placeholder="Ação"
              value={actionFilter}
              onChange={setActionFilter}
              options={actionOptions}
              style={{ minWidth: 125, flex: '1 1 125px' }}
            />
            <Select
              allowClear
              placeholder="Usuário"
              value={actorFilter}
              onChange={setActorFilter}
              options={actorOptions}
              style={{ minWidth: 125, flex: '1 1 125px' }}
            />
            <DatePicker.RangePicker
              allowClear
              value={periodFilter}
              onChange={(values) => setPeriodFilter(values as [dayjs.Dayjs, dayjs.Dayjs] | null)}
              format="DD/MM/YYYY"
              placeholder={['Data inicial', 'Data final']}
              style={{ minWidth: 205, flex: '1 1 205px' }}
            />
            <Tooltip title="Atualizar histórico">
              <Button
                type="text"
                icon={<ArrowsClockwise size={16} />}
                onClick={() => void onLoad()}
                loading={loading}
                aria-label="Atualizar histórico"
                style={{ flex: '0 0 auto' }}
              />
            </Tooltip>
          </div>
          <div style={{ color: token.colorTextSecondary, fontSize: 12, marginTop: 10 }}>
            {filteredEntries.length} de {entries.length} atividades
          </div>
          {filteredEntries.length === 0 ? (
            <Empty image={Empty.PRESENTED_IMAGE_SIMPLE} description="Nenhuma atividade corresponde aos filtros." />
          ) : (
            <Timeline
              style={{ marginTop: 16 }}
              items={filteredEntries.map((entry) => {
            const fieldChange = entry.action === 'FieldUpdated' && entry.fieldName
              ? `${entry.fieldName}: ${formatValue(entry.oldValue)} → ${formatValue(entry.newValue)}`
              : null
            const actor = entry.actorName || (entry.actorSource === 'Integration' ? 'Integração' : 'Sistema')

            return {
              dot: <ClockCounterClockwise size={16} />,
              color: entry.action === 'FieldUpdated' ? token.colorInfo : token.colorPrimary,
              children: (
                <div>
                  <Typography.Text strong>
                    {ACTION_LABELS[entry.action] || entry.action}
                  </Typography.Text>
                  {fieldChange && (
                    <div style={{ color: token.colorTextSecondary, fontSize: 12, marginTop: 2 }}>
                      {fieldChange}
                    </div>
                  )}
                  <div style={{ color: token.colorTextSecondary, fontSize: 12, marginTop: 2 }}>
                    {dayjs(entry.occurredAt).format('DD/MM/YYYY HH:mm')} · {actor}
                  </div>
                </div>
              ),
            }
              })}
            />
          )}
        </>
      ) : null}
    </section>
  )
}

export default ActivityTimeline
