import React from 'react'
import { theme } from 'antd'
import { useThemeMode } from '../../../contexts/ThemeContext'

interface DetailField {
  label: string
  value: React.ReactNode
  span?: 1 | 2
}

interface LeadDetailsGridProps {
  title: string
  fields: DetailField[]
}

export const LeadDetailsGrid: React.FC<LeadDetailsGridProps> = ({ title, fields }) => {
  const { mode } = useThemeMode()
  const { token } = theme.useToken()
  const isDark = mode === 'dark'

  const containerStyle: React.CSSProperties = {
    marginBottom: '24px',
  }

  const titleStyle: React.CSSProperties = {
    fontSize: '14px',
    fontWeight: 600,
    color: isDark ? token.colorTextHeading : token.colorText,
    marginBottom: '12px',
    textTransform: 'uppercase',
    letterSpacing: '0.5px',
  }

  const gridStyle: React.CSSProperties = {
    display: 'grid',
    gridTemplateColumns: 'repeat(2, 1fr)',
    gap: '16px',
    padding: '12px',
    backgroundColor: isDark ? 'rgba(255, 255, 255, 0.04)' : token.colorBgContainer,
    borderRadius: '8px',
    border: `1px solid ${token.colorBorderSecondary}`,
  }

  const fieldStyle: React.CSSProperties = {
    display: 'flex',
    flexDirection: 'column',
    gap: '4px',
  }

  const labelStyle: React.CSSProperties = {
    fontSize: '12px',
    fontWeight: 500,
    color: isDark ? token.colorTextTertiary : token.colorTextSecondary,
    textTransform: 'uppercase',
    letterSpacing: '0.3px',
  }

  const valueStyle: React.CSSProperties = {
    fontSize: '13px',
    fontWeight: 500,
    color: isDark ? token.colorText : token.colorTextHeading,
    wordBreak: 'break-word',
  }

  const longTextValueStyle: React.CSSProperties = {
    ...valueStyle,
    maxHeight: '120px',
    overflowY: 'auto',
    paddingRight: '8px',
  }

  const isLongText = (value: React.ReactNode): boolean => {
    if (typeof value === 'string') {
      return value.length > 100 || value.split('\n').length > 2
    }
    return false
  }

  return (
    <div style={containerStyle}>
      <div style={titleStyle}>{title}</div>
      <div style={gridStyle}>
        {fields.map((field, index) => (
          <div
            key={index}
            style={{
              ...fieldStyle,
              gridColumn: field.span === 2 ? 'span 2' : 'span 1',
            }}
          >
            <div style={labelStyle}>{field.label}</div>
            <div style={isLongText(field.value) ? longTextValueStyle : valueStyle}>{field.value}</div>
          </div>
        ))}
      </div>
    </div>
  )
}
