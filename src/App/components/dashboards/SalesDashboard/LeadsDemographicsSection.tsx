/**
 * LeadsDemographicsSection - Seção de Dados Demográficos de Leads
 * 
 * Componente para exibir agregações demográficas:
 * - Por Origem
 * - Por Cidade
 * - Por Gênero
 * - Por Faixa de Renda Mensal
 * - Por Tipo de Emprego
 * - Por Faixa Etária derivada da data de nascimento
 */

import React from 'react'
import { Card, Row, Col, Empty, Skeleton, theme, Progress } from 'antd'
import ChartTitle from './ChartTitle'
import type { AggregationItem, LeadsDemographics } from '../../../../types/salesDashboard'

export interface LeadsDemographicsSectionProps {
  data: LeadsDemographics | null
  loading?: boolean
  description?: string
}

const DemographicCard: React.FC<{
  title: string
  items: AggregationItem[]
  loading?: boolean
}> = ({ title, items, loading = false }) => {
  const { token } = theme.useToken()

  if (loading) {
    return (
      <Card title={title} style={{ height: '100%' }}>
        <Skeleton active paragraph={{ rows: 5 }} />
      </Card>
    )
  }

  if (!items || items.length === 0) {
    return (
      <Card title={title} style={{ height: '100%' }}>
        <Empty description="Nenhum dado disponível" />
      </Card>
    )
  }

  // Calcular total para percentuais
  const totalCount = items.reduce((sum, item) => sum + item.count, 0)

  return (
    <Card title={title} style={{ height: '100%' }}>
      <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
        {items.slice(0, 5).map((item, idx) => {
          const percentage = totalCount > 0 ? (item.count / totalCount) * 100 : 0
          return (
            <div key={idx}>
              <div
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  marginBottom: 4,
                  fontSize: 12,
                }}
              >
                <span style={{ color: token.colorText, fontWeight: 500 }}>
                  {item.name}
                </span>
                <span style={{ color: token.colorTextSecondary }}>
                  {item.count} ({Math.round(percentage)}%)
                </span>
              </div>
              <Progress
                percent={Math.round(percentage)}
                strokeColor="#FF7A18"
                size="small"
                showInfo={false}
              />
            </div>
          )
        })}
        {items.length > 5 && (
          <div style={{ fontSize: 12, color: token.colorTextSecondary, marginTop: 8 }}>
            +{items.length - 5} outros
          </div>
        )}
      </div>
    </Card>
  )
}

const LeadsDemographicsSection: React.FC<LeadsDemographicsSectionProps> = ({ data, loading = false, description }) => {
  if (loading) {
    return (
      <div style={{ marginBottom: 24 }}>
        <div style={{ fontSize: 16, fontWeight: 600, marginBottom: 16 }}>
          Dados Demográficos de Leads
        </div>
        <Row gutter={[16, 16]}>
          {Array.from({ length: 6 }).map((_, i) => (
            <Col key={i} xs={24} sm={12} md={8}>
              <DemographicCard title="Carregando..." items={[]} loading={true} />
            </Col>
          ))}
        </Row>
      </div>
    )
  }

  if (!data) {
    return null
  }

  return (
    <div style={{ marginBottom: 24 }}>
      <div style={{ marginBottom: 16 }}>
        <ChartTitle
          title="Dados Demográficos de Leads"
          description={description}
        />
      </div>
      <Row gutter={[16, 16]}>
        <Col xs={24} sm={12} md={8}>
          <DemographicCard title="Por Origem" items={data.originAggregation} />
        </Col>
        <Col xs={24} sm={12} md={8}>
          <DemographicCard title="Por Cidade" items={data.cityAggregation} />
        </Col>
        <Col xs={24} sm={12} md={8}>
          <DemographicCard title="Por Gênero" items={data.genderAggregation} />
        </Col>
        <Col xs={24} sm={12} md={8}>
          <DemographicCard title="Por Faixa de Renda Mensal" items={data.monthlyIncomeAggregation} />
        </Col>
        <Col xs={24} sm={12} md={8}>
          <DemographicCard title="Por Tipo de Emprego" items={data.employmentTypeAggregation} />
        </Col>
        <Col xs={24} sm={12} md={8}>
          <DemographicCard title="Por Faixa Etária" items={data.ageAggregation} />
        </Col>
      </Row>
    </div>
  )
}

export default LeadsDemographicsSection
