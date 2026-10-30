import React from 'react'
import { Card, DatePicker, Select, theme } from 'antd'
import type { Dayjs } from 'dayjs'
import dayjs from 'dayjs'
import type { ManagementDashboardFilters } from '../../../services/dashboardService'

const DATE_TIME_FORMAT = 'YYYY-MM-DD[T]HH:mm:ss.SSS'

export const createDefaultAnalyticsDashboardFilters = (): ManagementDashboardFilters => ({
  startDate: dayjs().startOf('month').format(DATE_TIME_FORMAT),
  endDate: dayjs().endOf('month').format(DATE_TIME_FORMAT),
})

interface AnalyticsDashboardFiltersProps {
  filters: ManagementDashboardFilters
  onFiltersChange: (filters: ManagementDashboardFilters) => void
  isAdmin?: boolean
  brokerOptions?: Array<{ label: string; value: string }>
  brokerOptionsLoading?: boolean
}

const filterLabelStyle: React.CSSProperties = {
  display: 'block',
  fontSize: 11,
  fontWeight: 700,
  letterSpacing: '0.06em',
  textTransform: 'uppercase',
  marginBottom: 4,
}

const AnalyticsDashboardFilters: React.FC<AnalyticsDashboardFiltersProps> = ({
  filters,
  onFiltersChange,
  isAdmin = false,
  brokerOptions = [],
  brokerOptionsLoading = false,
}) => {
  const { token } = theme.useToken()

  const periodValue: [Dayjs | null, Dayjs | null] | null =
    filters.startDate && filters.endDate
      ? [dayjs(filters.startDate), dayjs(filters.endDate)]
      : null

  const handlePeriodChange = (dates: [Dayjs | null, Dayjs | null] | null) => {
    if (!dates?.[0] || !dates?.[1]) return

    onFiltersChange({
      ...filters,
      startDate: dates[0].startOf('day').format(DATE_TIME_FORMAT),
      endDate: dates[1].endOf('day').format(DATE_TIME_FORMAT),
    })
  }

  const renderDisabledFilter = (label: string, placeholder: string) => (
    <div key={label}>
      <span style={{ ...filterLabelStyle, color: token.colorTextSecondary }}>{label}</span>
      <Select
        aria-label={`Filtro por ${label}`}
        placeholder={placeholder}
        disabled
        style={{ minWidth: 150 }}
      />
    </div>
  )

  return (
    <Card
      variant="borderless"
      style={{
        borderRadius: 12,
        border: `1px solid ${token.colorBorderSecondary}`,
        boxShadow: token.boxShadowTertiary,
      }}
      styles={{ body: { padding: 12 } }}
    >
      <div style={{ display: 'flex', alignItems: 'flex-end', gap: 12, flexWrap: 'wrap' }}>
        <div>
          <span style={{ ...filterLabelStyle, color: token.colorTextSecondary }}>Período</span>
          <DatePicker.RangePicker
            aria-label="Filtrar por período"
            value={periodValue}
            onChange={handlePeriodChange}
            format="DD/MM/YYYY"
            placeholder={['Data inicial', 'Data final']}
            allowClear={false}
            style={{ minWidth: 260 }}
          />
        </div>

        {isAdmin && (
          <>
            <div>
              <span style={{ ...filterLabelStyle, color: token.colorTextSecondary }}>Corretor</span>
              <Select
                aria-label="Filtrar por corretor"
                placeholder="Todos os corretores"
                value={filters.brokerId}
                onChange={(value) => onFiltersChange({ ...filters, brokerId: value })}
                options={brokerOptions}
                loading={brokerOptionsLoading}
                showSearch
                optionFilterProp="label"
                allowClear
                style={{ minWidth: 210 }}
              />
            </div>
            {renderDisabledFilter('Loja', 'Em revisão')}
            {renderDisabledFilter('Equipe', 'Em breve')}
            {renderDisabledFilter('Gerente', 'Em breve')}
            {renderDisabledFilter('Grupo', 'Em breve')}
          </>
        )}
      </div>
    </Card>
  )
}

export default AnalyticsDashboardFilters
