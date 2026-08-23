/**
 * SalesDashboardProgression - Gráfico de Progressão de Vendas
 * 
 * Componente para exibir a progressão de vendas por período
 * Usa Recharts para visualização
 */

import React from 'react'
import { Card, Empty, Skeleton, theme } from 'antd'
import {
  LineChart,
  Line,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from 'recharts'
import ChartTitle from './ChartTitle'
import type { SalesProgression } from '../../../../types/salesDashboard'

export interface SalesDashboardProgressionProps {
  data: SalesProgression[] | null
  loading?: boolean
  description?: string
}

const SalesDashboardProgression: React.FC<SalesDashboardProgressionProps> = ({ data, loading = false, description }) => {
  const { token } = theme.useToken()

  if (loading) {
    return (
      <Card style={{ marginBottom: 24 }}>
        <Skeleton active paragraph={{ rows: 10 }} />
      </Card>
    )
  }

  if (!data || data.length === 0) {
    return (
      <Card style={{ marginBottom: 24 }}>
        <Empty description="Nenhum dado de progressão disponível" />
      </Card>
    )
  }

  const formatCurrency = (value: number) => {
    return new Intl.NumberFormat('pt-BR', {
      style: 'currency',
      currency: 'BRL',
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    }).format(value)
  }

  return (
    <Card
      title={<ChartTitle title="Progressão de Vendas" description={description} />}
      style={{ marginBottom: 24 }}
      bodyStyle={{ paddingTop: 16 }}
    >
      <ResponsiveContainer width="100%" height={300}>
        <BarChart data={data} margin={{ top: 20, right: 30, left: 0, bottom: 20 }}>
          <CartesianGrid strokeDasharray="3 3" stroke={token.colorBorderSecondary} />
          <XAxis
            dataKey="label"
            tick={{ fill: token.colorTextSecondary, fontSize: 12 }}
            axisLine={{ stroke: token.colorBorderSecondary }}
          />
          <YAxis
            tick={{ fill: token.colorTextSecondary, fontSize: 12 }}
            axisLine={{ stroke: token.colorBorderSecondary }}
          />
          <Tooltip
            contentStyle={{
              backgroundColor: token.colorBgElevated,
              border: `1px solid ${token.colorBorderSecondary}`,
              borderRadius: 8,
            }}
            formatter={(value: number) => formatCurrency(value)}
            labelFormatter={(label) => `Período: ${label}`}
          />
          <Legend
            wrapperStyle={{ paddingTop: 16 }}
            iconType="square"
          />
          <Bar
            dataKey="vgvTotal"
            fill="#FF7A18"
            name="VGV Total"
            radius={[8, 8, 0, 0]}
          />
          <Bar
            dataKey="commissionsGenerated"
            fill="#52C41A"
            name="Comissões Geradas"
            radius={[8, 8, 0, 0]}
          />
        </BarChart>
      </ResponsiveContainer>

      {/* Tabela de Detalhes */}
      <div style={{ marginTop: 24 }}>
        <div style={{ fontSize: 14, fontWeight: 600, marginBottom: 12, color: token.colorText }}>
          Detalhes por Período
        </div>
        <div style={{ overflowX: 'auto' }}>
          <table
            style={{
              width: '100%',
              borderCollapse: 'collapse',
              fontSize: 12,
            }}
          >
            <thead>
              <tr style={{ borderBottom: `1px solid ${token.colorBorderSecondary}` }}>
                <th style={{ padding: 8, textAlign: 'left', color: token.colorTextSecondary }}>
                  Período
                </th>
                <th style={{ padding: 8, textAlign: 'right', color: token.colorTextSecondary }}>
                  Vendas
                </th>
                <th style={{ padding: 8, textAlign: 'right', color: token.colorTextSecondary }}>
                  VGV Total
                </th>
                <th style={{ padding: 8, textAlign: 'right', color: token.colorTextSecondary }}>
                  Comissões
                </th>
              </tr>
            </thead>
            <tbody>
              {data.map((row, idx) => (
                <tr
                  key={idx}
                  style={{
                    borderBottom: `1px solid ${token.colorBorderSecondary}`,
                    backgroundColor: idx % 2 === 0 ? token.colorBgBase : 'transparent',
                  }}
                >
                  <td style={{ padding: 8, color: token.colorText }}>{row.label}</td>
                  <td style={{ padding: 8, textAlign: 'right', color: token.colorText }}>
                    {row.salesCount}
                  </td>
                  <td style={{ padding: 8, textAlign: 'right', color: token.colorText }}>
                    {formatCurrency(row.vgvTotal)}
                  </td>
                  <td style={{ padding: 8, textAlign: 'right', color: token.colorText }}>
                    {formatCurrency(row.commissionsGenerated)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </Card>
  )
}

export default SalesDashboardProgression
