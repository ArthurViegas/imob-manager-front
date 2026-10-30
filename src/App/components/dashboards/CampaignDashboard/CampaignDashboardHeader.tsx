import React from 'react'
import { DatePicker, Input, Select } from 'antd'
import type { Dayjs } from 'dayjs'
import dayjs from 'dayjs'
import type { CampaignDashboardFilters } from '../../../../types/campaignDashboard'
import type { CampaignDashboardBrokerOption } from '../../../../types/campaignDashboard'

const ORGANIZATION_INTEGRATION_VALUE = '00000000-0000-0000-0000-000000000000'

export interface CampaignDashboardHeaderProps {
  pendingFilters: CampaignDashboardFilters
  onPendingFiltersChange: (filters: CampaignDashboardFilters) => void
  integrationOptions?: CampaignDashboardBrokerOption[]
  brokerOptions?: CampaignDashboardBrokerOption[]
  showBrokerFilter?: boolean
}

const CampaignDashboardHeader: React.FC<CampaignDashboardHeaderProps> = ({
  pendingFilters,
  onPendingFiltersChange,
  integrationOptions = [],
  brokerOptions = [],
  showBrokerFilter = false,
}) => {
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

      {showBrokerFilter && (
        <>
          <Select
            allowClear
            showSearch
            optionFilterProp="label"
            placeholder="Integração"
            value={pendingFilters.integrationOwnerId || undefined}
            options={[
              { value: ORGANIZATION_INTEGRATION_VALUE, label: 'Integração IMOB' },
              ...integrationOptions.map((owner) => ({ value: owner.id, label: owner.name })),
            ]}
            onChange={(integrationOwnerId) => onPendingFiltersChange({ ...pendingFilters, integrationOwnerId })}
            style={{ width: 220 }}
          />

          <Select
            allowClear
            showSearch
            optionFilterProp="label"
            placeholder="Corretor"
            value={pendingFilters.assignedBrokerId || undefined}
            options={brokerOptions.map((broker) => ({ value: broker.id, label: broker.name }))}
            onChange={(assignedBrokerId) => onPendingFiltersChange({ ...pendingFilters, assignedBrokerId })}
            style={{ width: 220 }}
          />
        </>
      )}

      <Input
        placeholder="Nome da campanha"
        value={pendingFilters.campaignName}
        onChange={handleCampaignChange}
        allowClear
        style={{ width: 220 }}
      />

      <Input
        placeholder="Nome do conjunto de anúncios"
        value={pendingFilters.adSetName}
        onChange={handleAdSetChange}
        allowClear
        style={{ width: 220 }}
      />

      <Input
        placeholder="Nome do anúncio"
        value={pendingFilters.adName}
        onChange={handleAdChange}
        allowClear
        style={{ width: 220 }}
      />
    </div>
  )
}

export default CampaignDashboardHeader
