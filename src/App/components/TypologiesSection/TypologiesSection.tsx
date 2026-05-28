import React from 'react'
import { Input, Button, Card, Row, Col } from 'antd'
import { DeleteOutlined, AppstoreAddOutlined } from '@ant-design/icons'
import type { TypologyFormItem } from '../../components/modais/_propertyFormShared'
import { useThemeMode } from '../../../contexts/ThemeContext'

const EMPTY_ITEM = (): TypologyFormItem => ({ id: undefined, name: '', specifications: '' })

interface Props {
  items: TypologyFormItem[]
  onChange: (items: TypologyFormItem[]) => void
  disabled?: boolean
}

const TypologiesSection: React.FC<Props> = ({ items, onChange, disabled }) => {
  const { mode } = useThemeMode()
  const isDark = mode === 'dark'

  const updateItem = (index: number, patch: Partial<TypologyFormItem>) => {
    const next = items.map((item, i) => (i === index ? { ...item, ...patch } : item))

    const last = next[next.length - 1]
    if (last && last.name?.trim()) {
      next.push(EMPTY_ITEM())
    }

    onChange(next)
  }

  const removeItem = (index: number) => {
    const next = items.filter((_, i) => i !== index)
    if (next.length === 0) {
      next.push(EMPTY_ITEM())
    }
    onChange(next)
  }

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
      {items.map((item, index) => {
        const isLast = index === items.length - 1
        const isEmpty = !item.name?.trim() && !item.specifications?.trim()
        const canRemove = !(isLast && isEmpty && items.length === 1)

        return (
          <Card
            key={item.id ?? `new-${index}`}
            size="small"
            style={{
              background: isDark ? 'rgba(255,255,255,0.03)' : '#fafafa',
              border: `1px solid ${isDark ? 'rgba(255,255,255,0.08)' : '#e8e8e8'}`,
            }}
            styles={{ body: { padding: '10px 12px' } }}
          >
            <Row gutter={8} align="middle">
              <Col flex="1">
                <Row gutter={8}>
                  <Col xs={24} md={10}>
                    <div style={{ marginBottom: 4, fontSize: 12, color: isDark ? '#6B7599' : '#8c8c8c', fontWeight: 600 }}>
                      Nome
                    </div>
                    <Input
                      value={item.name ?? ''}
                      placeholder="Ex: 2 Quartos"
                      disabled={disabled}
                      onChange={(e) => updateItem(index, { name: e.target.value })}
                    />
                  </Col>
                  <Col xs={24} md={14}>
                    <div style={{ marginBottom: 4, fontSize: 12, color: isDark ? '#6B7599' : '#8c8c8c', fontWeight: 600 }}>
                      Especificações
                    </div>
                    <Input
                      value={item.specifications ?? ''}
                      placeholder="Ex: 2 Quartos: 45.00m²"
                      disabled={disabled}
                      onChange={(e) => updateItem(index, { specifications: e.target.value })}
                    />
                  </Col>
                </Row>
              </Col>
              {canRemove && (
                <Col flex="none" style={{ paddingLeft: 8 }}>
                  <Button
                    type="text"
                    danger
                    icon={<DeleteOutlined />}
                    disabled={disabled}
                    onClick={() => removeItem(index)}
                    style={{ marginTop: 20 }}
                  />
                </Col>
              )}
            </Row>
          </Card>
        )
      })}

      <Button
        type="dashed"
        icon={<AppstoreAddOutlined />}
        disabled={disabled}
        onClick={() => {
          const last = items[items.length - 1]
          if (last && !last.name?.trim()) return
          onChange([...items, EMPTY_ITEM()])
        }}
        style={{ marginTop: 4 }}
      >
        Adicionar Tipologia
      </Button>
    </div>
  )
}

export default TypologiesSection
