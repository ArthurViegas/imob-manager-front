/**
 * SalesDashboardSkeleton - Skeleton Loading para Dashboard de Vendas
 * 
 * Componente para exibir um skeleton enquanto os dados estão sendo carregados
 */

import React from 'react'
import { Skeleton, Row, Col, Card } from 'antd'

const SalesDashboardSkeleton: React.FC = () => {
  return (
    <div>
      {/* Header Skeleton */}
      <Card style={{ marginBottom: 24 }}>
        <Skeleton active paragraph={{ rows: 2 }} />
      </Card>

      {/* KPI Grid Skeleton */}
      <Row gutter={[16, 16]} style={{ marginBottom: 24 }}>
        {Array.from({ length: 6 }).map((_, i) => (
          <Col key={i} xs={24} sm={12} md={8} lg={4}>
            <Card>
              <Skeleton active paragraph={{ rows: 2 }} />
            </Card>
          </Col>
        ))}
      </Row>

      {/* Progression Chart Skeleton */}
      <Card style={{ marginBottom: 24 }}>
        <Skeleton active paragraph={{ rows: 10 }} />
      </Card>

      {/* Aggregations Skeleton */}
      <Row gutter={[16, 16]} style={{ marginBottom: 24 }}>
        {Array.from({ length: 4 }).map((_, i) => (
          <Col key={i} xs={24} lg={12}>
            <Card>
              <Skeleton active paragraph={{ rows: 8 }} />
            </Card>
          </Col>
        ))}
      </Row>

      {/* Distribution Chart Skeleton */}
      <Card style={{ marginBottom: 24 }}>
        <Skeleton active paragraph={{ rows: 10 }} />
      </Card>

      {/* Demographics Skeleton */}
      <div style={{ marginBottom: 24 }}>
        <Skeleton active paragraph={{ rows: 2 }} style={{ marginBottom: 16 }} />
        <Row gutter={[16, 16]}>
          {Array.from({ length: 6 }).map((_, i) => (
            <Col key={i} xs={24} sm={12} md={8}>
              <Card>
                <Skeleton active paragraph={{ rows: 5 }} />
              </Card>
            </Col>
          ))}
        </Row>
      </div>
    </div>
  )
}

export default SalesDashboardSkeleton
