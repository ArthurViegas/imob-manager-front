import React from 'react'
import { Button, DatePicker, Input, theme, Space } from 'antd'
import { ArrowsClockwise } from '@phosphor-icons/react'
import type { Dayjs } from 'dayjs'
import dayjs from 'dayjs'
import type { CampaignDashboardFilters } from '../../../../types/campaignDashboard'

export interface CampaignDashboardHeaderProps {
  filters: CampaignDashboardFilters
  onFiltersChange: (filters: CampaignDashboardFilters) => void
  onRefresh?: () => void
  refreshing?: boolean
}

const CampaignDashboardHeader: React.FC<CampaignDashboardHeaderProps> = ({
  filters,
  onFiltersChange,
  onRefresh,
  refreshing = false,
}) => {
  const { token } = theme.useToken()

  const handleDateRangeChange = (dates: [Dayjs | null, Dayjs | null] | null) => {
    if (dates && dates[0] && dates[1]) {
      onFiltersChange({
        ...filters,
        startDate: dates[0].toDate(),
        endDate: dates[1].toDate(),
      })
    } else {
      onFiltersChange({
        ...filters,
        startDate: null,
        endDate: null,
      })
    }
  }

  const handleCampaignChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    onFiltersChange({ ...filters, campaignName: e.target.value })
  }

  const handleAdChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    onFiltersChange({ ...filters, adName: e.target.value })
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
      <div>
        <div style={{ fontSize: 20, fontWeight: 700, color: token.colorText }}>
          Dashboard de Campanhas
        </div>
        <div style={{ fontSize: 13, color: token.colorTextSecondary, marginTop: 4 }}>
          Métricas de leads por campanha e anúncio
        </div>
      </div>

      <Space direction="vertical" size={8} style={{ flex: 1, minWidth: 300 }}>
        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', alignItems: 'center' }}>
          <DatePicker.RangePicker
            value={dateRangeValue}
            onChange={handleDateRangeChange}
            format="DD/MM/YYYY"
            placeholder={['Data inicial', 'Data final']}
            style={{ flex: 1, minWidth: 250 }}
          />

          <Input
            placeholder="Nome da campanha"
            value={filters.campaignName}
            onChange={handleCampaignChange}
            style={{ minWidth: 160 }}
          />

          <Input
            placeholder="Nome do anúncio"
            value={filters.adName}
            onChange={handleAdChange}
            style={{ minWidth: 160 }}
          />

          <Button
            icon={<ArrowsClockwise size={16} />}
            onClick={onRefresh}
            loading={refreshing}
          >
            Atualizar
          </Button>
        </div>
      </Space>
    </div>
  )
}

export default CampaignDashboardHeader
