import React from 'react'
import { Input, Button, Card, Row, Col } from 'antd'
import { DeleteOutlined } from '@ant-design/icons'
import type { TypologyFormItem } from '../../components/modais/_propertyFormShared'

const EMPTY_ITEM = (): TypologyFormItem => ({
  id: undefined,
  name: '',
  specifications: '',
})

interface Props {
  items: TypologyFormItem[]
  onChange: (items: TypologyFormItem[]) => void
  disabled?: boolean
}

const labelStyle = (): React.CSSProperties => ({
  fontSize: 11,
  fontWeight: 600,
  letterSpacing: '0.05em',
  textTransform: 'uppercase',
  color: '#6b7280',
  marginBottom: 6,
})

const ensureTrailingEmpty = (list: TypologyFormItem[]): TypologyFormItem[] => {
  if (list.length === 0) return [EMPTY_ITEM()]
  const clone = [...list]
  const last = clone[clone.length - 1]
  if (last && (last.name?.trim() || last.specifications?.trim())) {
    clone.push(EMPTY_ITEM())
  }
  return clone
}

const TypologiesSection: React.FC<Props> = ({ items, onChange, disabled }) => {
  const updateItem = (index: number, patch: Partial<TypologyFormItem>) => {
    const next = items.map((item, i) => (i === index ? { ...item, ...patch } : item))
    onChange(ensureTrailingEmpty(next))
  }

  const removeItem = (index: number) => {
    const next = items.filter((_, i) => i !== index)
    onChange(ensureTrailingEmpty(next.length > 0 ? next : [EMPTY_ITEM()]))
  }

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
      {items.map((item, index) => {
        const isPlaceholder = !item.name?.trim() && !item.specifications?.trim()
        const canRemove = !(items.length === 1 && isPlaceholder)

        return (
          <Card
            key={item.id ?? `typology-${index}`}
            size="small"
            style={{ background: 'rgba(255, 255, 255, 0.04)', border: '1px dashed rgba(255, 255, 255, 0.08)', borderRadius: 12 }}
            styles={{ body: { padding: '14px 16px' } }}
          >
            <Row gutter={[12, 12]} align="middle" wrap>
              <Col xs={24} md={10}>
                <div style={labelStyle()}>Nome da Tipologia</div>
                <Input
                  value={item.name ?? ''}
                  placeholder="Ex: 2 Dormitórios"
                  disabled={disabled}
                  onChange={(e) => updateItem(index, { name: e.target.value })}
                />
              </Col>
              <Col xs={24} md={13}>
                <div style={labelStyle()}>Especificações</div>
                <Input
                  value={item.specifications ?? ''}
                  placeholder="Ex: 2 Quartos, 45m², 1 vaga"
                  disabled={disabled}
                  onChange={(e) => updateItem(index, { specifications: e.target.value })}
                />
              </Col>
              {canRemove && (
                <Col xs={24} md={1} style={{ display: 'flex', justifyContent: 'flex-end' }}>
                  <Button
                    type="text"
                    danger
                    icon={<DeleteOutlined />}
                    disabled={disabled}
                    onClick={() => removeItem(index)}
                  />
                </Col>
              )}
            </Row>
          </Card>
        )
      })}
    </div>
  )
}

export default TypologiesSection
