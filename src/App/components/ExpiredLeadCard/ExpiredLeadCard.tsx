import React from 'react'
import { Card, Tag, Typography, theme } from 'antd'
import { ClockCounterClockwise } from '@phosphor-icons/react'
import type { ExpiredLeadCard as ExpiredLeadCardData } from '../../../services/leadService'

interface ExpiredLeadCardProps {
  lead: ExpiredLeadCardData
}

const ExpiredLeadCard: React.FC<ExpiredLeadCardProps> = ({ lead }) => {
  const { token } = theme.useToken()

  return (
    <Card
      size="small"
      style={{
        background: token.colorBgContainer,
        borderColor: token.colorBorder,
        opacity: 0.88,
      }}
      bodyStyle={{ padding: 12 }}
    >
      <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', gap: 8, alignItems: 'flex-start' }}>
          <Typography.Text strong ellipsis={{ tooltip: lead.name }} style={{ minWidth: 0 }}>
            {lead.name}
          </Typography.Text>
          <Tag color="warning" style={{ margin: 0, flexShrink: 0 }}>
            Expirado
          </Tag>
        </div>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 4, fontSize: 12, color: token.colorTextSecondary }}>
          <span style={{ display: 'flex', gap: 6, alignItems: 'center' }}>
            <ClockCounterClockwise size={14} />
            Expirou em {new Date(lead.expiredAt).toLocaleString('pt-BR')}
          </span>
        </div>
      </div>
    </Card>
  )
}

export default ExpiredLeadCard
