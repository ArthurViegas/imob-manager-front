import React from 'react'

export interface DashboardMetricGridProps {
  children: React.ReactNode
  minColumnWidth?: number
}

// Purely structural. Delegates all content decisions to DashboardMetricCard.
const DashboardMetricGrid: React.FC<DashboardMetricGridProps> = ({ children, minColumnWidth = 220 }) => {
  return (
    <div
      style={{
        display: 'grid',
        gridTemplateColumns: `repeat(auto-fit, minmax(${minColumnWidth}px, 1fr))`,
        gap: 16,
      }}
    >
      {children}
    </div>
  )
}

export default DashboardMetricGrid
