import React from 'react'
import { theme } from 'antd'

interface KanbanToolbarProps {
  isMobile: boolean
  filterLabel: string
  filters: React.ReactNode
  actionLabel: string
  actions: React.ReactNode
}

const KanbanToolbar: React.FC<KanbanToolbarProps> = ({ isMobile, filterLabel, filters, actionLabel, actions }) => {
  const { token } = theme.useToken()

  const groupStyle: React.CSSProperties = {
    minWidth: 0,
    display: 'flex',
    flexWrap: 'wrap',
    alignItems: 'center',
    gap: '8px',
    padding: '12px',
    border: `1px solid ${token.colorBorderSecondary}`,
    borderRadius: '12px',
  }

  return (
    <div
      style={{
        display: 'grid',
        gridTemplateColumns: isMobile ? 'minmax(0, 1fr)' : 'minmax(0, 1fr) auto',
        alignItems: 'stretch',
        gap: '12px',
        width: '100%',
      }}
    >
      <div
        role="group"
        aria-label={filterLabel}
        style={{ ...groupStyle, background: token.colorBgContainer }}
      >
        {filters}
      </div>
      <div
        role="group"
        aria-label={actionLabel}
        style={{
          ...groupStyle,
          flexDirection: isMobile ? 'column' : 'row',
          justifyContent: isMobile ? 'flex-start' : 'flex-end',
          alignItems: isMobile ? 'stretch' : 'center',
          background: token.colorBgElevated,
        }}
      >
        {actions}
      </div>
    </div>
  )
}

export default KanbanToolbar
