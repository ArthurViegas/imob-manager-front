import React from 'react'
import { Card, Empty, Skeleton, theme } from 'antd'
import ChartTitle from '../SalesDashboard/ChartTitle'
import type { AdSetMetric } from '../../../../types/campaignDashboard'

export interface AdSetMetricsTableProps {
  items: AdSetMetric[]
  loading?: boolean
  description?: string
}

const AdSetMetricsTable: React.FC<AdSetMetricsTableProps> = ({ items, loading = false, description }) => {
  const { token } = theme.useToken()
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
            {items.map((item, idx) => (
              <tr
                key={idx}
                style={{
                  borderBottom: `1px solid ${token.colorBorderSecondary}`,
                  backgroundColor: idx % 2 === 0 ? token.colorBgBase : 'transparent',
                }}
              >
                <td style={{ padding: 10, color: token.colorText, maxWidth: 250, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{item.adSetName}</td>
                <td style={{ padding: 10, color: token.colorText, maxWidth: 200, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{item.campaignName}</td>
                <td style={{ padding: 10, textAlign: 'right', color: token.colorText }}>{item.totalLeads}</td>
                <td style={{ padding: 10, textAlign: 'right', color: token.colorText }}>{item.convertedLeads}</td>
                <td style={{ padding: 10, textAlign: 'right', color: token.colorText }}>{item.lostLeads}</td>
                <td style={{ padding: 10, textAlign: 'right', color: token.colorText }}>{item.conversionRate.toFixed(1)}%</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </Card>
  )
}

export default AdSetMetricsTable
