import React from 'react'
import { LineChart, Line, ResponsiveContainer } from 'recharts'

export interface DashboardSparklineProps {
  data: number[]
  color: string
  height?: number
}

// Decorative sparkline for KPI cards.
// No axes, no labels, no tooltip.
// Purely visual to add movement and beauty.
const DashboardSparkline: React.FC<DashboardSparklineProps> = ({ data, color, height = 40 }) => {
  const chartData = data.map((value, index) => ({ index, value }))

  return (
    <ResponsiveContainer width="100%" height={height}>
      <LineChart data={chartData} margin={{ top: 0, right: 0, bottom: 0, left: 0 }}>
        <Line
          type="monotone"
          dataKey="value"
          stroke={color}
          strokeWidth={2}
          dot={false}
          isAnimationActive={false}
        />
      </LineChart>
    </ResponsiveContainer>
  )
}

export default DashboardSparkline
