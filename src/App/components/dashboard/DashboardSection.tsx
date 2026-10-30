import React from 'react'
import { Card, Empty, Skeleton, theme } from 'antd'

export interface DashboardSectionProps {
  title?: string
  subtitle?: string
  loading?: boolean
  isEmpty?: boolean
  emptyText?: string
  extra?: React.ReactNode
  minHeight?: number
  children: React.ReactNode
}

const DashboardSection: React.FC<DashboardSectionProps> = ({
  title,
  subtitle,
  loading = false,
  isEmpty = false,
  emptyText = 'Nenhum dado disponível.',
  extra,
  minHeight,
  children,
}) => {
  const { token } = theme.useToken()

  return (
    <Card
      variant="borderless"
      style={{
        borderRadius: 12,
        border: `1px solid ${token.colorBorderSecondary}`,
        boxShadow: token.boxShadowTertiary,
        height: '100%',
      }}
      styles={{ body: { padding: 16, minHeight } }}
    >
      {(title || extra) && (
        <div
          style={{
            display: 'flex',
            alignItems: 'flex-start',
            justifyContent: 'space-between',
            gap: 12,
            marginBottom: 12,
          }}
        >
          <div>
            {title && (
              <div style={{ fontSize: 13, fontWeight: 700, color: token.colorText, textTransform: 'uppercase', letterSpacing: '0.02em' }}>{title}</div>
            )}
            {subtitle && (
              <div style={{ fontSize: 11, color: token.colorTextSecondary, marginTop: 2 }}>{subtitle}</div>
            )}
          </div>
          {extra}
        </div>
      )}

      {loading ? (
        <Skeleton active paragraph={{ rows: 4 }} />
      ) : isEmpty ? (
        <Empty description={emptyText} image={Empty.PRESENTED_IMAGE_SIMPLE} style={{ padding: '16px 0' }} />
      ) : (
        children
      )}
    </Card>
  )
}

export default DashboardSection
