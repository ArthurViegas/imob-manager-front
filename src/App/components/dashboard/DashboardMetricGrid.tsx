import React from 'react'
import { useBreakpoint } from '../../../hooks/useBreakpoint'

export interface DashboardMetricGridProps {
  children: React.ReactNode
  minColumnWidth?: number
  // Forces all cards into a single full-width row (equal columns) on
  // non-mobile; children are rendered in the card's compact layout.
  singleRow?: boolean
}

// Purely structural. Delegates all content decisions to DashboardMetricCard.
const DashboardMetricGrid: React.FC<DashboardMetricGridProps> = ({ children, minColumnWidth = 220, singleRow = false }) => {
  const { isMobile } = useBreakpoint()
  const items = React.Children.toArray(children)

  if (isMobile) {
    // 6-col grid: each card spans 2 cols (3 per row). Incomplete last row
    // stretches to fill the width while keeping the same visual height:
    // 1 leftover → span 6 (wide, ~3:1), 2 leftovers → span 3 each (~1.55:1).
    const remainder = items.length % 3
    return (
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(6, 1fr)', gap: 8 }}>
        {items.map((child, index) => {
          const isInLastRow = index >= items.length - remainder
          let gridColumn = 'span 2'
          let aspectRatio = '1 / 1'
          if (remainder !== 0 && isInLastRow) {
            if (remainder === 1) {
              gridColumn = 'span 6'
              aspectRatio = '3.1 / 1'
            } else {
              gridColumn = 'span 3'
              aspectRatio = '1.55 / 1'
            }
          }
          return (
            <div key={index} style={{ gridColumn, aspectRatio, minWidth: 0 }}>
              {child}
            </div>
          )
        })}
      </div>
    )
  }

  if (singleRow) {
    return (
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: `repeat(${items.length}, minmax(0, 1fr))`,
          gap: 8,
        }}
      >
        {items.map((child, index) => (
          <div key={index} style={{ minWidth: 0 }}>
            {React.isValidElement(child)
              ? React.cloneElement(child as React.ReactElement<{ compact?: boolean }>, { compact: true })
              : child}
          </div>
        ))}
      </div>
    )
  }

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
