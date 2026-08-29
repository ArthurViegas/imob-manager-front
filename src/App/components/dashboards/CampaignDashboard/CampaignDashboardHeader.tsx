import React from 'react'
import { Button, DatePicker, Input, theme } from 'antd'
import { SearchOutlined, CloseCircleOutlined } from '@ant-design/icons'
import type { Dayjs } from 'dayjs'
import dayjs from 'dayjs'
import type { CampaignDashboardFilters } from '../../../../types/campaignDashboard'

export interface CampaignDashboardHeaderProps {
  pendingFilters: CampaignDashboardFilters
  onPendingFiltersChange: (filters: CampaignDashboardFilters) => void
  onSearch: () => void
  onClear: () => void
  loading?: boolean
}

const CampaignDashboardHeader: React.FC<CampaignDashboardHeaderProps> = ({
  pendingFilters,
  onPendingFiltersChange,
  onSearch,
  onClear,
  loading = false,
}) => {
  const { token } = theme.useToken()

  const handleDateRangeChange = (dates: [Dayjs | null, Dayjs | null] | null) => {
    if (dates && dates[0] && dates[1]) {
      onPendingFiltersChange({
        ...pendingFilters,
        startDate: dates[0].toDate(),
        endDate: dates[1].toDate(),
      })
    } else {
      onPendingFiltersChange({
        ...pendingFilters,
        startDate: null,
        endDate: null,
      })
    }
  }

  const handleCampaignChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    onPendingFiltersChange({ ...pendingFilters, campaignName: e.target.value })
  }

  const handleAdSetChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    onPendingFiltersChange({ ...pendingFilters, adSetName: e.target.value })
  }

  const handleAdChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    onPendingFiltersChange({ ...pendingFilters, adName: e.target.value })
  }

  const dateRangeValue: [Dayjs | null, Dayjs | null] | null =
    pendingFilters.startDate && pendingFilters.endDate
      ? [dayjs(pendingFilters.startDate), dayjs(pendingFilters.endDate)]
      : null

  return (
    <div
      style={{
        display: 'flex',
        gap: 12,
        flexWrap: 'wrap',
        marginBottom: 24,
      }}
    >
      <DatePicker.RangePicker
        value={dateRangeValue}
        onChange={handleDateRangeChange}
        format="DD/MM/YYYY"
        placeholder={['Data inicial', 'Data final']}
        style={{ width: 240 }}
      />

      <Input
        placeholder="Nome da campanha"
        value={pendingFilters.campaignName}
        onChange={handleCampaignChange}
        onPressEnter={onSearch}
        allowClear
        style={{ width: 220 }}
      />

      <Input
        placeholder="Nome do conjunto de anúncios"
        value={pendingFilters.adSetName}
        onChange={handleAdSetChange}
        onPressEnter={onSearch}
        allowClear
        style={{ width: 220 }}
      />

      <Input
        placeholder="Nome do anúncio"
        value={pendingFilters.adName}
        onChange={handleAdChange}
        onPressEnter={onSearch}
        allowClear
        style={{ width: 220 }}
      />

      <Button
        type="primary"
        icon={<SearchOutlined />}
        onClick={onSearch}
        loading={loading}
      >
        Buscar
      </Button>

      <Button
        icon={<CloseCircleOutlined />}
        onClick={onClear}
      >
        Limpar Filtros
      </Button>
    </div>
  )
}

export default CampaignDashboardHeader
