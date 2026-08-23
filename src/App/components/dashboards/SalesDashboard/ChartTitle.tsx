import React from 'react'
import { Tooltip, theme } from 'antd'
import { Info } from '@phosphor-icons/react'

export interface ChartTitleProps {
  title: string
  description?: string
}

const ChartTitle: React.FC<ChartTitleProps> = ({ title, description }) => {
  const { token } = theme.useToken()

  return (
    <div
      style={{
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        gap: 8,
        width: '100%',
      }}
    >
      <span style={{ fontSize: 16, fontWeight: 600, color: token.colorText }}>
        {title}
      </span>
      {description && (
        <Tooltip title={description} placement="top">
          <span
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              color: token.colorTextSecondary,
              cursor: 'help',
              flexShrink: 0,
            }}
          >
            <Info size={18} color={token.colorTextSecondary} />
          </span>
        </Tooltip>
      )}
    </div>
  )
}

export default ChartTitle
