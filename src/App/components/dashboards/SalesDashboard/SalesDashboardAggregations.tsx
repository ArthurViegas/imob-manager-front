/**
 * SalesDashboardAggregations - Tabelas de Agregações
 * 
 * Componente para exibir agregações de vendas:
 * - Por Status/Estágio
 * - Por Construtora
 * - Por Empreendimento
 * - Por Estágio do Pipeline
 */

import React from 'react'
import { Card, Row, Col, Empty, Skeleton, theme } from 'antd'
import ChartTitle from './ChartTitle'
import type { AggregationItem, SalesDashboardOverview } from '../../../../types/salesDashboard'

export interface SalesDashboardAggregationsProps {
  data: SalesDashboardOverview | null
  loading?: boolean
}

const AggregationTable: React.FC<{
  title: string
  items: AggregationItem[]
  loading?: boolean
}> = ({ title, items, loading = false }) => {
  const { token } = theme.useToken()

  const formatCurrency = (value: number) => {
    return new Intl.NumberFormat('pt-BR', {
      style: 'currency',
      currency: 'BRL',
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    }).format(value)
  }

  if (loading) {
    return (
      <Card title={title} style={{ marginBottom: 16 }}>
        <Skeleton active paragraph={{ rows: 5 }} />
      </Card>
    )
  }

  if (!items || items.length === 0) {
    return (
      <Card title={title} style={{ marginBottom: 16 }}>
        <Empty description="Nenhum dado disponível" />
      </Card>
    )
  }

  // Calcular total de VGV para percentuais
  const totalVgv = items.reduce((sum, item) => sum + item.vgvTotal, 0)

  return (
    <Card title={title} style={{ marginBottom: 16 }}>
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
                Nome
              </th>
              <th style={{ padding: 8, textAlign: 'right', color: token.colorTextSecondary }}>
                Quantidade
              </th>
              <th style={{ padding: 8, textAlign: 'right', color: token.colorTextSecondary }}>
                VGV Total
              </th>
              <th style={{ padding: 8, textAlign: 'center', color: token.colorTextSecondary }}>
                Percentual
              </th>
            </tr>
          </thead>
          <tbody>
            {items.map((item, idx) => {
              const percentage = totalVgv > 0 ? (item.vgvTotal / totalVgv) * 100 : 0
              return (
                <tr
                  key={idx}
                  style={{
                    borderBottom: `1px solid ${token.colorBorderSecondary}`,
                    backgroundColor: idx % 2 === 0 ? token.colorBgBase : 'transparent',
                  }}
                >
                  <td style={{ padding: 8, color: token.colorText, maxWidth: 200, overflow: 'hidden', textOverflow: 'ellipsis' }}>
                    {item.name}
                  </td>
                  <td style={{ padding: 8, textAlign: 'right', color: token.colorText }}>
                    {item.count}
                  </td>
                  <td style={{ padding: 8, textAlign: 'right', color: token.colorText }}>
                    {formatCurrency(item.vgvTotal)}
                  </td>
                  <td style={{ padding: 8, textAlign: 'center' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                      <div
                        style={{
                          flex: 1,
                          height: 6,
                          backgroundColor: token.colorBgLayout,
                          borderRadius: 3,
                          overflow: 'hidden',
                        }}
                      >
                        <div
                          style={{
                            height: '100%',
                            width: `${percentage}%`,
                            backgroundColor: '#FF7A18',
                            transition: 'width 0.3s ease',
                          }}
                        />
                      </div>
                      <span style={{ fontSize: 12, minWidth: 30, textAlign: 'right', color: token.colorTextSecondary }}>
                        {Math.round(percentage)}%
                      </span>
                    </div>
                  </td>
                </tr>
              )
            })}
          </tbody>
        </table>
      </div>
    </Card>
  )
}

const SalesDashboardAggregations: React.FC<SalesDashboardAggregationsProps> = ({ data, loading = false }) => {
  if (loading) {
    return (
      <Row gutter={[16, 16]} style={{ marginBottom: 24 }}>
        <Col xs={24} lg={12}>
          <AggregationTable title="Por Status" items={[]} loading={true} />
        </Col>
        <Col xs={24} lg={12}>
          <AggregationTable title="Por Construtora" items={[]} loading={true} />
        </Col>
        <Col xs={24} lg={12}>
          <AggregationTable title="Por Empreendimento" items={[]} loading={true} />
        </Col>
        <Col xs={24} lg={12}>
          <AggregationTable title="Por Estágio" items={[]} loading={true} />
        </Col>
      </Row>
    )
  }

  if (!data) {
    return null
  }

  return (
    <Row gutter={[16, 16]} style={{ marginBottom: 24 }}>
      {data.chartDescriptions?.aggregations && (
        <Col xs={24} style={{ marginBottom: 8 }}>
          <ChartTitle
            title="Agregações de Vendas"
            description={data.chartDescriptions.aggregations}
          />
        </Col>
      )}

      <Col xs={24} lg={12}>
        <AggregationTable title="Por Status" items={data.statusAggregation} />
      </Col>
      <Col xs={24} lg={12}>
        <AggregationTable title="Por Construtora" items={data.companyAggregation} />
      </Col>
      <Col xs={24} lg={12}>
        <AggregationTable title="Por Empreendimento" items={data.propertyAggregation} />
      </Col>
      <Col xs={24} lg={12}>
        <AggregationTable title="Por Estágio" items={data.pipelineStageAggregation} />
      </Col>
    </Row>
  )
}

export default SalesDashboardAggregations
