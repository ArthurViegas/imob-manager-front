/**
 * SalesDashboardHeader - Header do Dashboard de Vendas
 *
 * Componente reutilizável para o header do dashboard de vendas
 * Inclui:
 * - Filtros (data inicial, data final, broker)
 * - Botão de atualizar
 */

import React from 'react'
import { Button, DatePicker, Select, theme, Space, Spin } from 'antd'
import { ArrowsClockwise } from '@phosphor-icons/react'
import type { Dayjs } from 'dayjs'
import dayjs from 'dayjs'
import type { SalesDashboardFilters } from '../../../../types/salesDashboard'

export interface SalesDashboardHeaderProps {
  filters: SalesDashboardFilters
  onFiltersChange: (filters: SalesDashboardFilters) => void
  onRefresh?: () => void
  refreshing?: boolean
  brokerOptions?: Array<{ label: string; value: string }>
  isFetching?: boolean
}

const SalesDashboardHeader: React.FC<SalesDashboardHeaderProps> = ({
  filters,
  onFiltersChange,
  onRefresh,
  refreshing = false,
  brokerOptions = [],
  isFetching = false,
}) => {
  const { token } = theme.useToken()

  const handleDateRangeChange = (dates: [Dayjs | null, Dayjs | null] | null) => {
    if (dates && dates[0] && dates[1]) {
      onFiltersChange({
        ...filters,
        startDate: dates[0].toDate(),
        endDate: dates[1].toDate(),
      })
    }
  }

  const handleBrokerChange = (value: string | undefined) => {
    onFiltersChange({
      ...filters,
      brokerId: value,
    })
  }

  const dateRangeValue: [Dayjs | null, Dayjs | null] | null =
    filters.startDate && filters.endDate
      ? [dayjs(filters.startDate), dayjs(filters.endDate)]
      : null

  return (
    <div
      style={{
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        flexWrap: 'wrap',
        gap: 16,
        marginBottom: 24,
        padding: 16,
        borderRadius: 12,
        border: `1px solid ${token.colorBorderSecondary}`,
        background: token.colorBgContainer,
      }}
    >
      {/* Filtros */}
      <Space direction="vertical" size={8}>
        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', alignItems: 'center' }}>
          {/* Filtro de Período */}
          <DatePicker.RangePicker
            value={dateRangeValue}
            onChange={handleDateRangeChange}
            format="DD/MM/YYYY"
            placeholder={['Data inicial', 'Data final']}
            style={{ width: 260 }}
          />

          {/* Filtro de Broker (apenas para ADMIN) */}
          {brokerOptions.length > 0 && (
            <Select
              placeholder="Selecionar broker"
              value={filters.brokerId}
              onChange={handleBrokerChange}
              options={brokerOptions}
              allowClear
              style={{ minWidth: 180 }}
            />
          )}

          {/* Botão de Atualizar */}
          <Button
            icon={<ArrowsClockwise size={16} />}
            onClick={onRefresh}
            loading={refreshing}
            disabled={isFetching}
            aria-label="Atualizar"
          />
        </div>

        {/* Indicador de Carregamento */}
        {isFetching && (
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: 12, color: token.colorTextSecondary }}>
            <Spin size="small" />
            Atualizando dados...
          </div>
        )}
      </Space>
    </div>
  )
}

export default SalesDashboardHeader
