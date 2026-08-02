import React, { ReactNode } from 'react'
import { Descriptions, theme } from 'antd'
import { useThemeMode } from '../../../contexts/ThemeContext'

interface DescriptionsWithBetterContrastProps {
  children: ReactNode
  [key: string]: any
}

export const DescriptionsWithBetterContrast: React.FC<DescriptionsWithBetterContrastProps> = ({
  children,
  ...props
}: DescriptionsWithBetterContrastProps) => {
  const { mode } = useThemeMode()
  const { token } = theme.useToken()
  const isDark = mode === 'dark'

  return (
    <Descriptions
      {...props}
      style={{
        ...props.style,
      }}
      contentStyle={
        isDark
          ? {
              color: token.colorText,
            }
          : props.contentStyle
      }
      labelStyle={
        isDark
          ? {
              color: token.colorTextHeading,
              fontWeight: 600,
            }
          : props.labelStyle
      }
    >
      {children}
    </Descriptions>
  )
}
