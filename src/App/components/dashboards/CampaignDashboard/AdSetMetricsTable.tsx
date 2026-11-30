import React from 'react'
import { CaretDown, CaretRight } from '@phosphor-icons/react'
import { Card, Empty, Skeleton, theme } from 'antd'
import ChartTitle from '../SalesDashboard/ChartTitle'
import CampaignLeadDetailsTable from './CampaignLeadDetailsTable'
import type { AdSetMetric, CampaignDashboardFilters, CampaignLeadDetailsPage } from '../../../../types/campaignDashboard'

export interface AdSetMetricsTableProps {
  items: AdSetMetric[]
  loading?: boolean
  description?: string
  expandedKey?: string | null
  details?: CampaignLeadDetailsPage | null
  detailsLoading?: boolean
  filters?: CampaignDashboardFilters
  onToggleDetails?: (key: string, filters: CampaignDashboardFilters) => void
  onDetailsPageChange?: (filters: CampaignDashboardFilters, page: number, pageSize: number) => void
  onOpenLeadInKanban?: (leadId: string) => void
}

const AdSetMetricsTable: React.FC<AdSetMetricsTableProps> = ({
  items, loading = false, description, expandedKey, details, detailsLoading, filters,
  onToggleDetails, onDetailsPageChange, onOpenLeadInKanban,
}) => {
  const { token } = theme.useToken()
  const baseFilters: CampaignDashboardFilters = {
    ...filters,
    startDate: filters?.startDate ?? null,
    endDate: filters?.endDate ?? null,
  }
  if (loading) {
    return (
      <Card style={{ marginBottom: 16 }}>
        <Skeleton active paragraph={{ rows: 5 }} />
      </Card>
    )
  }

  if (items.length === 0) {
    return (
      <Card style={{ marginBottom: 16 }}>
        <Empty description="Nenhum conjunto de anúncios encontrado" />
      </Card>
    )
  }

  return (
    <Card style={{ marginBottom: 16 }}>
      {description && <ChartTitle title="Por Conjunto de Anúncios" description={description} />}
      <div style={{ maxHeight: 420, overflow: 'auto' }}>
        <table
          style={{
            width: '100%',
            borderCollapse: 'collapse',
            fontSize: 13,
          }}
        >
          <thead>
            <tr style={{ borderBottom: `1px solid ${token.colorBorderSecondary}`, position: 'sticky', top: 0, background: token.colorBgContainer, zIndex: 1 }}>
              <th style={{ padding: 10, textAlign: 'left', color: token.colorTextSecondary }}>Conjunto de Anúncios</th>
              <th style={{ padding: 10, textAlign: 'left', color: token.colorTextSecondary }}>Campanha</th>
              <th style={{ padding: 10, textAlign: 'right', color: token.colorTextSecondary }}>Leads</th>
              <th style={{ padding: 10, textAlign: 'right', color: token.colorTextSecondary }}>Convertidos</th>
              <th style={{ padding: 10, textAlign: 'right', color: token.colorTextSecondary }}>Perdidos</th>
              <th style={{ padding: 10, textAlign: 'right', color: token.colorTextSecondary }}>Taxa</th>
            </tr>
          </thead>
          <tbody>
            {items.map((item, idx) => {
              const key = `adset:${item.campaignName}:${item.adSetName}`
              const rowFilters: CampaignDashboardFilters = { ...baseFilters, campaignName: item.campaignName, adSetName: item.adSetName }
              return (
              <React.Fragment key={key}>
              <tr
                onClick={() => onToggleDetails?.(key, rowFilters)}
                style={{
                  borderBottom: `1px solid ${token.colorBorderSecondary}`,
                  backgroundColor: idx % 2 === 0 ? token.colorBgBase : 'transparent',
                  cursor: onToggleDetails ? 'pointer' : 'default',
                }}
              >
                <td style={{ padding: 10, color: token.colorText, maxWidth: 250, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                  {expandedKey === key ? <CaretDown size={14} /> : <CaretRight size={14} />} {item.adSetName}
                </td>
                <td style={{ padding: 10, color: token.colorText, maxWidth: 200, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{item.campaignName}</td>
                <td style={{ padding: 10, textAlign: 'right', color: token.colorText }}>{item.totalLeads}</td>
                <td style={{ padding: 10, textAlign: 'right', color: token.colorText }}>{item.convertedLeads}</td>
                <td style={{ padding: 10, textAlign: 'right', color: token.colorText }}>{item.lostLeads}</td>
                <td style={{ padding: 10, textAlign: 'right', color: token.colorText }}>{item.conversionRate.toFixed(1)}%</td>
              </tr>
              {expandedKey === key && (
                <tr>
                  <td colSpan={6} style={{ padding: 12, background: token.colorBgContainer }}>
                    <CampaignLeadDetailsTable
                      data={details ?? null}
                      loading={detailsLoading}
                      onPageChange={(page, pageSize) => onDetailsPageChange?.(rowFilters, page, pageSize)}
                      onOpenInKanban={onOpenLeadInKanban}
                    />
                  </td>
                </tr>
              )}
              </React.Fragment>
              )
            })}
          </tbody>
        </table>
      </div>
    </Card>
  )
}

export default AdSetMetricsTable
