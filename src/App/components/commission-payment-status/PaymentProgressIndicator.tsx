import React from 'react'
import { Progress } from 'antd'

interface PaymentProgressIndicatorProps {
  percentage: number
  size?: 'small' | 'default'
  showLabel?: boolean
  color?: string
  strokeWidth?: number
}

const PaymentProgressIndicator: React.FC<PaymentProgressIndicatorProps> = ({
  percentage,
  size = 'default',
  showLabel = false,
  color,
  strokeWidth,
}) => {
  const sizeConfig = {
    small: { height: strokeWidth || 4, showInfo: false },
    default: { height: strokeWidth || 6, showInfo: showLabel },
  }

  const config = sizeConfig[size]

  return (
    <Progress
      percent={percentage}
      strokeColor={color}
      trailColor="rgba(255, 255, 255, 0.08)"
      size="small"
      strokeWidth={config.height}
      showInfo={config.showInfo}
      format={(percent) => `${percent}%`}
      style={{ minWidth: size === 'small' ? 40 : 60 }}
    />
  )
}

export default PaymentProgressIndicator
