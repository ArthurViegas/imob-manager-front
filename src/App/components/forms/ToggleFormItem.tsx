import React from 'react'
import { Form, Switch, Typography, theme } from 'antd'

const { Text } = Typography

export interface ToggleFormItemProps {
  name: string
  label: string
  description?: string
}

// Generic label-left / switch-right row for boolean form fields.
// Reusable wherever a vertical list of toggles reads better than
// spreading multiple Switch controls horizontally.
const ToggleFormItem: React.FC<ToggleFormItemProps> = ({ name, label, description }) => {
  const { token } = theme.useToken()

  return (
    <div
      style={{
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        gap: 12,
        padding: '10px 0',
        borderBottom: `1px solid ${token.colorBorderSecondary}`,
      }}
    >
      <div>
        <div style={{ fontSize: 13, color: token.colorText, fontWeight: 500 }}>{label}</div>
        {description && (
          <Text style={{ fontSize: 11, color: token.colorTextSecondary }}>{description}</Text>
        )}
      </div>
      <Form.Item name={name} valuePropName="checked" style={{ marginBottom: 0 }} noStyle>
        <Switch />
      </Form.Item>
    </div>
  )
}

export default ToggleFormItem
