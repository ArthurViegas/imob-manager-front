import React from 'react'

export interface DashboardAlertSectionProps {
  children: React.ReactNode
}

// Purely structural layout for a group of DashboardAlertCard items.
const DashboardAlertSection: React.FC<DashboardAlertSectionProps> = ({ children }) => {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
      {children}
    </div>
  )
}

export default DashboardAlertSection
