/**
 * SalesDashboardDistribution - Gráfico de Distribuição de Vendas
 * 
 * Componente para exibir a distribuição de vendas por construtora
 * Usa Recharts PieChart para visualização
 */

import React from 'react'
import { Card, Empty, Skeleton, theme } from 'antd'
import {
  PieChart,
  Pie,
  Cell,
  Legend,
  Tooltip,
  ResponsiveContainer,
} from 'recharts'
import ChartTitle from './ChartTitle'
import type { AggregationItem } from '../../../../types/salesDashboard'

export interface SalesDashboardDistributionProps {
  data: AggregationItem[] | null
  loading?: boolean
  title?: string
  description?: string
}

const COLORS = [
  '#FF7A18',
  '#52C41A',
  '#1890FF',
  '#722ED1',
  '#13C2C2',
  '#EB2F96',
  '#FA8C16',
  '#2F54EB',
  '#13C2C2',
  '#52C41A',
]

const SalesDashboardDistribution: React.FC<SalesDashboardDistributionProps> = ({
  data,
  loading = false,
  title = 'Distribuição de Vendas por Construtora',
  description,
}) => {
  const { token } = theme.useToken()

  if (loading) {
    return (
      <Card title={<ChartTitle title={title} description={description} />} style={{ marginBottom: 24 }}>
        <Skeleton active paragraph={{ rows: 10 }} />
      </Card>
    )
  }

  if (!data || data.length === 0) {
    return (
      <Card title={<ChartTitle title={title} description={description} />} style={{ marginBottom: 24 }}>
        <Empty description="Nenhum dado de distribuição disponível" />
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

  // Preparar dados para o gráfico
  const chartData = data.map((item) => ({
    name: item.name,
    value: item.vgvTotal,
    count: item.count,
  }))

  return (
    <Card
      title={<ChartTitle title={title} description={description} />}
      style={{ marginBottom: 24 }}
      bodyStyle={{ paddingTop: 16 }}
    >
      <ResponsiveContainer width="100%" height={300}>
        <PieChart>
          <Pie
            data={chartData}
            cx="50%"
            cy="50%"
            labelLine={false}
            label={({ name, value }) => `${name}: ${formatCurrency(typeof value === 'number' ? value : 0)}`}
            outerRadius={80}
            fill="#8884d8"
            dataKey="value"
          >
            {chartData.map((entry, index) => (
              <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
            ))}
          </Pie>
          <Tooltip
            contentStyle={{
              backgroundColor: token.colorBgElevated,
              border: `1px solid ${token.colorBorderSecondary}`,
              borderRadius: 8,
            }}
            formatter={(value: number) => formatCurrency(value)}
          />
          <Legend
            wrapperStyle={{ paddingTop: 16 }}
            verticalAlign="bottom"
            height={36}
          />
        </PieChart>
      </ResponsiveContainer>

      {/* Legenda Detalhada */}
      <div style={{ marginTop: 24 }}>
        <div style={{ fontSize: 14, fontWeight: 600, marginBottom: 12, color: token.colorText }}>
          Detalhes
        </div>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))', gap: 12 }}>
          {data.map((item, idx) => (
            <div
              key={idx}
              style={{
                padding: 12,
                borderRadius: 8,
                border: `1px solid ${token.colorBorderSecondary}`,
                backgroundColor: token.colorBgBase,
              }}
            >
              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: 8,
                  marginBottom: 8,
                }}
              >
                <div
                  style={{
                    width: 12,
                    height: 12,
                    borderRadius: '50%',
                    backgroundColor: COLORS[idx % COLORS.length],
                  }}
                />
                <div style={{ fontSize: 12, fontWeight: 600, color: token.colorText, flex: 1 }}>
                  {item.name}
                </div>
              </div>
              <div style={{ fontSize: 11, color: token.colorTextSecondary, marginBottom: 4 }}>
                VGV: {formatCurrency(item.vgvTotal)}
              </div>
              <div style={{ fontSize: 11, color: token.colorTextSecondary }}>
                Vendas: {item.count}
              </div>
            </div>
          ))}
        </div>
      </div>
    </Card>
  )
}

export default SalesDashboardDistribution
