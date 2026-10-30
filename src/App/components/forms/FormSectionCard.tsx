import React from 'react'
import { Card, theme } from 'antd'

export interface FormSectionCardProps {
  icon?: React.ReactNode
  title: string
  extra?: React.ReactNode
  color?: string
  style?: React.CSSProperties
  children: React.ReactNode
}

// Generic, presentational card wrapper for grouping form fields into a
// visually independent section (icon + title header).
// Reusable across any create/edit modal that needs a "profile-like"
// sectioned layout instead of a single long form.
const FormSectionCard: React.FC<FormSectionCardProps> = ({
  icon,
  title,
  extra,
  color,
  style,
  children,
}) => {
  const { token } = theme.useToken()
  const accent = color ?? token.colorPrimary

  return (
    <Card
      variant="borderless"
      style={{
        borderRadius: 14,
        border: `1px solid ${token.colorBorderSecondary}`,
        boxShadow: token.boxShadowTertiary,
        marginBottom: 16,
        ...style,
      }}
      styles={{ body: { padding: 20 } }}
    >
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: 12,
          marginBottom: children ? 18 : 0,
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          {icon && (
            <div
              style={{
                width: 28,
                height: 28,
                borderRadius: '50%',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                background: `${accent}1F`,
                color: accent,
                flexShrink: 0,
              }}
            >
              {icon}
            </div>
          )}
          <div
            style={{
              fontSize: 13,
              fontWeight: 700,
              color: token.colorText,
              letterSpacing: '0.01em',
            }}
          >
            {title}
          </div>
        </div>
        {extra}
      </div>

      {children}
    </Card>
  )
}

export default FormSectionCard
