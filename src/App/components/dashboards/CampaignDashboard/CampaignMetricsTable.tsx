import React from 'react'
import { CaretDown, CaretRight } from '@phosphor-icons/react'
import { Card, Empty, Skeleton, theme } from 'antd'
import ChartTitle from '../SalesDashboard/ChartTitle'
import CampaignLeadDetailsTable from './CampaignLeadDetailsTable'
import type { CampaignDashboardFilters, CampaignLeadDetailsPage, CampaignMetric } from '../../../../types/campaignDashboard'

export interface CampaignMetricsTableProps {
  items: CampaignMetric[]
  loading?: boolean
  description?: string
  expandedKey?: string | null
  details?: CampaignLeadDetailsPage | null
  detailsLoading?: boolean
  onToggleDetails?: (key: string, filters: CampaignDashboardFilters) => void
  onDetailsPageChange?: (filters: CampaignDashboardFilters, page: number, pageSize: number) => void
  filters?: CampaignDashboardFilters
  onOpenLeadInKanban?: (leadId: string) => void
}

const CampaignMetricsTable: React.FC<CampaignMetricsTableProps> = ({
  items, loading = false, description, expandedKey, details, detailsLoading,
  onToggleDetails, onDetailsPageChange, filters, onOpenLeadInKanban,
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
        <Empty description="Nenhuma campanha encontrada" />
      </Card>
    )
  }

  return (
    <Card style={{ marginBottom: 16 }}>
      {description && <ChartTitle title="Por Campanha" description={description} />}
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
              <th style={{ padding: 10, textAlign: 'left', color: token.colorTextSecondary }}>Campanha</th>
              <th style={{ padding: 10, textAlign: 'right', color: token.colorTextSecondary }}>Leads</th>
              <th style={{ padding: 10, textAlign: 'right', color: token.colorTextSecondary }}>Convertidos</th>
              <th style={{ padding: 10, textAlign: 'right', color: token.colorTextSecondary }}>Perdidos</th>
              <th style={{ padding: 10, textAlign: 'right', color: token.colorTextSecondary }}>Taxa</th>
            </tr>
          </thead>
          <tbody>
            {items.map((item, idx) => (
              <React.Fragment key={item.campaignName || idx}>
                <tr
                  onClick={() => onToggleDetails?.(`campaign:${item.campaignName}`, {
                    ...baseFilters,
                    campaignName: item.campaignName,
                  })}
                  style={{
                    borderBottom: `1px solid ${token.colorBorderSecondary}`,
                    backgroundColor: idx % 2 === 0 ? token.colorBgBase : 'transparent',
                    cursor: onToggleDetails ? 'pointer' : 'default',
                  }}
                >
                  <td style={{ padding: 10, color: token.colorText, maxWidth: 250, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                    {expandedKey === `campaign:${item.campaignName}` ? <CaretDown size={14} /> : <CaretRight size={14} />} {item.campaignName}
                  </td>
                  <td style={{ padding: 10, textAlign: 'right', color: token.colorText }}>{item.totalLeads}</td>
                  <td style={{ padding: 10, textAlign: 'right', color: token.colorText }}>{item.convertedLeads}</td>
                  <td style={{ padding: 10, textAlign: 'right', color: token.colorText }}>{item.lostLeads}</td>
                  <td style={{ padding: 10, textAlign: 'right', color: token.colorText }}>{item.conversionRate.toFixed(1)}%</td>
                </tr>
                {expandedKey === `campaign:${item.campaignName}` && (
                  <tr>
                    <td colSpan={5} style={{ padding: 12, background: token.colorBgContainer }}>
                      <CampaignLeadDetailsTable
                        data={details ?? null}
                        loading={detailsLoading}
                        onPageChange={(page, pageSize) => onDetailsPageChange?.({
                          ...baseFilters,
                          campaignName: item.campaignName,
                        }, page, pageSize)}
                        onOpenInKanban={onOpenLeadInKanban}
                      />
                    </td>
                  </tr>
                )}
              </React.Fragment>
            ))}
          </tbody>
        </table>
      </div>
    </Card>
  )
}

export default CampaignMetricsTable
