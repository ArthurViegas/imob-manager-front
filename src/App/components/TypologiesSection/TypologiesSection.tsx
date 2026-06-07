import React, { useState } from 'react'
import { Input, InputNumber, Button, Card, Row, Col, Switch, Collapse, Tag } from 'antd'
import { DeleteOutlined, AppstoreAddOutlined, CaretRightOutlined } from '@ant-design/icons'
import type { TypologyFormItem } from '../../components/modais/_propertyFormShared'
import { useThemeMode } from '../../../contexts/ThemeContext'

const EMPTY_ITEM = (): TypologyFormItem => ({
  id: undefined,
  name: '',
  specifications: '',
  bedrooms: undefined,
  bathrooms: undefined,
  suites: undefined,
  lavabo: undefined,
  parkingSpots: undefined,
  coveredParkingSpots: undefined,
  privateArea: undefined,
  totalArea: undefined,
  builtArea: undefined,
  balconyArea: undefined,
  hasBalcony: undefined,
  hasGourmetBalcony: undefined,
  hasBarbecueArea: undefined,
  hasGarden: undefined,
  hasStorage: undefined,
  finishingStandard: undefined,
  startingPrice: undefined,
})

interface Props {
  items: TypologyFormItem[]
  onChange: (items: TypologyFormItem[]) => void
  disabled?: boolean
}

const labelStyle = (isDark: boolean): React.CSSProperties => ({
  marginBottom: 4,
  fontSize: 11,
  color: isDark ? '#6B7599' : '#8c8c8c',
  fontWeight: 600,
  textTransform: 'uppercase',
  letterSpacing: '0.04em',
})

const TypologiesSection: React.FC<Props> = ({ items, onChange, disabled }) => {
  const { mode } = useThemeMode()
  const isDark = mode === 'dark'
  const [openPanels, setOpenPanels] = useState<Record<number, string[]>>({})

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
    if (next.length === 0) next.push(EMPTY_ITEM())
    onChange(next)
  }

  const cardBg = isDark ? 'rgba(255,255,255,0.03)' : '#fafafa'
  const cardBorder = isDark ? 'rgba(255,255,255,0.08)' : '#e8e8e8'

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
      {items.map((item, index) => {
        const isLast = index === items.length - 1
        const isEmpty = !item.name?.trim()
        const canRemove = !(isLast && isEmpty && items.length === 1)

        const roomCount = [item.bedrooms, item.bathrooms, item.suites].filter(v => v != null).length
        const areaCount = [item.privateArea, item.totalArea, item.builtArea].filter(v => v != null).length
        const boolCount = [item.hasBalcony, item.hasGourmetBalcony, item.hasBarbecueArea, item.hasGarden, item.hasStorage].filter(v => v === true).length

        const collapseItems = [
          {
            key: 'rooms',
            label: (
              <span style={{ fontSize: 12, fontWeight: 600 }}>
                Cômodos
                {roomCount > 0 && <Tag color="blue" style={{ marginLeft: 8, fontSize: 10 }}>{roomCount}</Tag>}
              </span>
            ),
            children: (
              <Row gutter={[8, 8]}>
                {([
                  { field: 'bedrooms', label: 'Quartos' },
                  { field: 'bathrooms', label: 'Banheiros' },
                  { field: 'suites', label: 'Suítes' },
                  { field: 'lavabo', label: 'Lavabo' },
                ] as { field: keyof TypologyFormItem; label: string }[]).map(({ field, label }) => (
                  <Col xs={12} sm={6} key={field}>
                    <div style={labelStyle(isDark)}>{label}</div>
                    <InputNumber
                      min={0}
                      max={99}
                      style={{ width: '100%' }}
                      value={item[field] as number | undefined}
                      disabled={disabled}
                      onChange={(v) => updateItem(index, { [field]: v ?? undefined })}
                    />
                  </Col>
                ))}
              </Row>
            ),
          },
          {
            key: 'areas',
            label: (
              <span style={{ fontSize: 12, fontWeight: 600 }}>
                Áreas (m²)
                {areaCount > 0 && <Tag color="green" style={{ marginLeft: 8, fontSize: 10 }}>{areaCount}</Tag>}
              </span>
            ),
            children: (
              <Row gutter={[8, 8]}>
                {([
                  { field: 'privateArea', label: 'Privativa' },
                  { field: 'builtArea', label: 'Construída' },
                  { field: 'totalArea', label: 'Total' },
                  { field: 'balconyArea', label: 'Varanda' },
                ] as { field: keyof TypologyFormItem; label: string }[]).map(({ field, label }) => (
                  <Col xs={12} sm={6} key={field}>
                    <div style={labelStyle(isDark)}>{label}</div>
                    <InputNumber
                      min={0}
                      precision={2}
                      style={{ width: '100%' }}
                      value={item[field] as number | undefined}
                      disabled={disabled}
                      onChange={(v) => updateItem(index, { [field]: v ?? undefined })}
                    />
                  </Col>
                ))}
              </Row>
            ),
          },
          {
            key: 'parking',
            label: (
              <span style={{ fontSize: 12, fontWeight: 600 }}>
                Estacionamento
                {(item.parkingSpots != null || item.coveredParkingSpots != null) && (
                  <Tag color="orange" style={{ marginLeft: 8, fontSize: 10 }}>
                    {[item.parkingSpots != null && 'vagas', item.coveredParkingSpots != null && 'cobertas'].filter(Boolean).length}
                  </Tag>
                )}
              </span>
            ),
            children: (
              <Row gutter={[8, 8]}>
                <Col xs={12}>
                  <div style={labelStyle(isDark)}>Vagas Totais</div>
                  <InputNumber
                    min={0}
                    max={99}
                    style={{ width: '100%' }}
                    value={item.parkingSpots}
                    disabled={disabled}
                    onChange={(v) => updateItem(index, { parkingSpots: v ?? undefined })}
                  />
                </Col>
                <Col xs={12}>
                  <div style={labelStyle(isDark)}>Vagas Cobertas</div>
                  <InputNumber
                    min={0}
                    max={99}
                    style={{ width: '100%' }}
                    value={item.coveredParkingSpots}
                    disabled={disabled}
                    onChange={(v) => updateItem(index, { coveredParkingSpots: v ?? undefined })}
                  />
                </Col>
              </Row>
            ),
          },
          {
            key: 'outdoor',
            label: (
              <span style={{ fontSize: 12, fontWeight: 600 }}>
                Características Externas
                {boolCount > 0 && <Tag color="cyan" style={{ marginLeft: 8, fontSize: 10 }}>{boolCount}</Tag>}
              </span>
            ),
            children: (
              <Row gutter={[8, 16]}>
                {([
                  { field: 'hasBalcony', label: 'Varanda / Sacada' },
                  { field: 'hasGourmetBalcony', label: 'Varanda Gourmet' },
                  { field: 'hasBarbecueArea', label: 'Churrasqueira' },
                  { field: 'hasGarden', label: 'Jardim Privativo' },
                  { field: 'hasStorage', label: 'Depósito / Box' },
                ] as { field: keyof TypologyFormItem; label: string }[]).map(({ field, label }) => (
                  <Col xs={24} sm={12} key={field}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                      <Switch
                        size="small"
                        checked={item[field] === true}
                        disabled={disabled}
                        onChange={(checked) => updateItem(index, { [field]: checked || undefined })}
                      />
                      <span style={{ fontSize: 13 }}>{label}</span>
                    </div>
                  </Col>
                ))}
              </Row>
            ),
          },
          {
            key: 'finishing',
            label: <span style={{ fontSize: 12, fontWeight: 600 }}>Acabamento & Preço</span>,
            children: (
              <Row gutter={[8, 8]}>
                <Col xs={24} sm={12}>
                  <div style={labelStyle(isDark)}>Padrão de Acabamento</div>
                  <Input
                    placeholder="Ex: Alto, Médio, Econômico"
                    value={item.finishingStandard ?? ''}
                    disabled={disabled}
                    onChange={(e) => updateItem(index, { finishingStandard: e.target.value || undefined })}
                  />
                </Col>
                <Col xs={24} sm={12}>
                  <div style={labelStyle(isDark)}>Preço a Partir de (R$)</div>
                  <InputNumber
                    min={0}
                    precision={2}
                    style={{ width: '100%' }}
                    placeholder="450000.00"
                    value={item.startingPrice}
                    disabled={disabled}
                    formatter={(v) => v ? `${v}`.replace(/\B(?=(\d{3})+(?!\d))/g, '.') : ''}
                    onChange={(v) => updateItem(index, { startingPrice: v ?? undefined })}
                  />
                </Col>
              </Row>
            ),
          },
        ]

        return (
          <Card
            key={item.id ?? `new-${index}`}
            size="small"
            style={{ background: cardBg, border: `1px solid ${cardBorder}` }}
            styles={{ body: { padding: '10px 12px' } }}
          >
            {/* ─── Header row: Name + Specifications + Delete ─── */}
            <Row gutter={8} align="middle" style={{ marginBottom: isEmpty ? 0 : 8 }}>
              <Col flex="1">
                <Row gutter={8}>
                  <Col xs={24} sm={10}>
                    <div style={labelStyle(isDark)}>Nome da Tipologia</div>
                    <Input
                      value={item.name ?? ''}
                      placeholder="Ex: 2 Quartos"
                      disabled={disabled}
                      onChange={(e) => updateItem(index, { name: e.target.value })}
                    />
                  </Col>
                  <Col xs={24} sm={14}>
                    <div style={labelStyle(isDark)}>Especificações</div>
                    <Input
                      value={item.specifications ?? ''}
                      placeholder="Ex: 2 Quartos, 45m², 1 Vaga"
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

            {/* ─── Collapsible detail sections ─── */}
            {!isEmpty && (
              <Collapse
                ghost
                size="small"
                expandIcon={({ isActive }) => (
                  <CaretRightOutlined rotate={isActive ? 90 : 0} style={{ fontSize: 11 }} />
                )}
                activeKey={openPanels[index] ?? []}
                onChange={(keys) => setOpenPanels((prev) => ({ ...prev, [index]: keys as string[] }))}
                items={collapseItems}
                style={{ marginTop: 4 }}
              />
            )}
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
