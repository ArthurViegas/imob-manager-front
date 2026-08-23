/**
 * SalesDashboardKPIGrid - Grid de KPIs do Dashboard de Vendas
 * 
 * Componente para exibir KPIs principais:
 * - VGV Total
 * - Ticket Médio
 * - Quantidade de Leads
 * - Quantidade de Clientes
 * - Quantidade de Vendas
 * - Comissões (geradas, pagas, pendentes)
 */

import React from 'react'
import { Row, Col, Skeleton } from 'antd'
import {
  TrendUp,
  CurrencyDollar,
  Users,
  ShoppingCart,
  Target,
  CheckCircle,
} from '@phosphor-icons/react'
import DashboardMetricCard from '../../dashboard/DashboardMetricCard'
import ChartTitle from './ChartTitle'
import type { SalesDashboardKPI } from '../../../../types/salesDashboard'

export interface SalesDashboardKPIGridProps {
  kpis: SalesDashboardKPI | null
  loading?: boolean
  description?: string
}

const SalesDashboardKPIGrid: React.FC<SalesDashboardKPIGridProps> = ({ kpis, loading = false, description }) => {
  const formatCurrency = (value: number) => {
    return new Intl.NumberFormat('pt-BR', {
      style: 'currency',
      currency: 'BRL',
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    }).format(value)
  }

  const formatNumber = (value: number) => {
    return new Intl.NumberFormat('pt-BR').format(value)
  }

  if (loading) {
    return (
      <Row gutter={[16, 16]}>
        {Array.from({ length: 6 }).map((_, i) => (
          <Col key={i} xs={24} sm={12} md={8} lg={4}>
            <Skeleton active paragraph={{ rows: 2 }} />
          </Col>
        ))}
      </Row>
    )
  }

  if (!kpis) {
    return null
  }

  return (
    <Row gutter={[16, 16]} style={{ marginBottom: 24 }}>
      {description && (
        <Col xs={24} style={{ marginBottom: 8 }}>
          <ChartTitle title="Indicadores Principais" description={description} />
        </Col>
      )}

      {/* VGV Total */}
      <Col xs={24} sm={12} md={8} lg={4}>
        <DashboardMetricCard
          title="VGV Total"
          value={formatCurrency(kpis.vgvTotal)}
          icon={<CurrencyDollar size={20} weight="bold" />}
          color="#FF7A18"
        />
      </Col>

      {/* Ticket Médio */}
      <Col xs={24} sm={12} md={8} lg={4}>
        <DashboardMetricCard
          title="Ticket Médio"
          value={formatCurrency(kpis.ticketAverage)}
          icon={<TrendUp size={20} weight="bold" />}
          color="#52C41A"
        />
      </Col>

      {/* Quantidade de Vendas */}
      <Col xs={24} sm={12} md={8} lg={4}>
        <DashboardMetricCard
          title="Vendas"
          value={formatNumber(kpis.salesCount)}
          icon={<ShoppingCart size={20} weight="bold" />}
          color="#1890FF"
        />
      </Col>

      {/* Quantidade de Leads */}
      <Col xs={24} sm={12} md={8} lg={4}>
        <DashboardMetricCard
          title="Leads"
          value={formatNumber(kpis.leadsCount)}
          icon={<Target size={20} weight="bold" />}
          color="#722ED1"
        />
      </Col>

      {/* Quantidade de Clientes */}
      <Col xs={24} sm={12} md={8} lg={4}>
        <DashboardMetricCard
          title="Clientes"
          value={formatNumber(kpis.customersCount)}
          icon={<Users size={20} weight="bold" />}
          color="#13C2C2"
        />
      </Col>

      {/* Comissões Pendentes */}
      <Col xs={24} sm={12} md={8} lg={4}>
        <DashboardMetricCard
          title="Comissões Pendentes"
          value={formatCurrency(kpis.pendingCommissions)}
          icon={<CheckCircle size={20} weight="bold" />}
          color="#EB2F96"
        />
      </Col>
    </Row>
  )
}

export default SalesDashboardKPIGrid
