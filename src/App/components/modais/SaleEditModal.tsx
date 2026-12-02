import React, { useEffect, useState } from 'react'
import { Modal, Form, Input, Row, Col, Button, Descriptions, Select, DatePicker } from 'antd'
import dayjs from 'dayjs'
import type { Sale } from '../../../types/sale'
import type { Property } from '../../../services/propertyService'
import InputMoney from '../inputs/inputMoney/InputMoney'
import { formatPersonName } from '../../common/helpers'

export interface SaleEditValues {
  propertyId?: string
  saleValue: number
  vgv?: number
  propertyCommissionPercent: number
  brokerCommissionPercent: number
  bonus?: number
  notes?: string
  saleDate?: string
}

interface SaleEditModalProps {
  open: boolean
  sale: Sale | null
  properties: Property[]
  submitting?: boolean
  onCancel: () => void
  onSubmit: (values: SaleEditValues) => void
}

const PERCENT_PATTERN = /^\d{1,3}([.,]\d{1,2})?$/
const AVULSO_PROPERTY_ID = '__AVULSO__'

const parseBrazilianNumber = (value: string | number): number => {
  if (typeof value === 'number') return value
  return parseFloat(value.replace(/\./g, '').replace(',', '.')) || 0
}

const propertyCommissionValidator = (_: unknown, value: string) => {
  if (!value || !PERCENT_PATTERN.test(value)) return Promise.resolve()
  const parsed = parseBrazilianNumber(value)
  return parsed > 0 && parsed <= 10
    ? Promise.resolve()
    : Promise.reject(new Error('A comissão da construtora deve ser maior que 0% e no máximo 10%'))
}

const brokerCommissionValidator = (_: unknown, value: string) => {
  if (!value || !PERCENT_PATTERN.test(value)) return Promise.resolve()
  const parsed = parseBrazilianNumber(value)
  return parsed >= 30 && parsed <= 70
    ? Promise.resolve()
    : Promise.reject(new Error('A comissão do corretor deve estar entre 30% e 70%'))
}

const SaleEditModal: React.FC<SaleEditModalProps> = ({
  open,
  sale,
  properties,
  submitting = false,
  onCancel,
  onSubmit,
}) => {
  const [form] = Form.useForm()
  const [saleValue, setSaleValue] = useState<number>(0)
  const [vgv, setVgv] = useState<number>(0)
  const [bonus, setBonus] = useState<number>(0)

  useEffect(() => {
    if (open && sale) {
      setSaleValue(sale.saleValue ?? 0)
      setVgv(sale.vgv ?? sale.saleValue ?? 0)
      setBonus(sale.bonus ?? 0)
      form.setFieldsValue({
        propertyId: sale.propertyId ?? AVULSO_PROPERTY_ID,
        propertyCommissionPercent: sale.propertyCommissionPercent?.toString().replace('.', ',') || '',
        brokerCommissionPercent: sale.brokerCommissionPercent?.toString().replace('.', ',') || '',
        notes: sale.notes || '',
        saleDate: sale.saleDate ? dayjs(sale.saleDate) : undefined,
      })
    }
  }, [open, sale, form])

  const handleSubmit = async () => {
    const values = await form.validateFields()
    onSubmit({
      propertyId: values.propertyId === AVULSO_PROPERTY_ID ? undefined : values.propertyId,
      saleValue,
      vgv,
      propertyCommissionPercent: parseBrazilianNumber(values.propertyCommissionPercent),
      brokerCommissionPercent: parseBrazilianNumber(values.brokerCommissionPercent),
      bonus,
      notes: values.notes?.trim() || undefined,
      saleDate: values.saleDate?.toISOString(),
    })
  }

  return (
    <Modal
      open={open}
      title="Editar Venda"
      onCancel={onCancel}
      footer={null}
      width={520}
      destroyOnHidden
    >
      {sale && (
        <Descriptions column={1} size="small" style={{ marginBottom: 16 }}>
          <Descriptions.Item label="Cliente">{formatPersonName(sale.leadName || sale.customerName)}</Descriptions.Item>
          <Descriptions.Item label="Imóvel">{sale.propertyName || 'Avulso'}</Descriptions.Item>
          <Descriptions.Item label="Corretor">{sale.brokerName || '-'}</Descriptions.Item>
        </Descriptions>
      )}

      <Form form={form} layout="vertical" onFinish={handleSubmit}>
        <Form.Item name="propertyId" label="Empreendimento">
          <Select showSearch optionFilterProp="children">
            <Select.Option value={AVULSO_PROPERTY_ID}>Avulso</Select.Option>
            {properties.map((property) => (
              <Select.Option key={property.id} value={property.id}>
                {property.name}
              </Select.Option>
            ))}
          </Select>
        </Form.Item>
        <Form.Item name="saleDate" label="Data da venda" rules={[{ required: true, message: 'Informe a data da venda' }]}>
          <DatePicker style={{ width: '100%' }} format="DD/MM/YYYY" />
        </Form.Item>
        <Row gutter={16}>
          <Col xs={24} md={12}>
            <Form.Item label="Valor da Venda" required>
              <InputMoney value={saleValue} onChange={setSaleValue} />
            </Form.Item>
          </Col>
          <Col xs={24} md={12}>
            <Form.Item label="Valor de referência (base da comissão)">
              <InputMoney value={vgv} onChange={setVgv} />
            </Form.Item>
          </Col>
        </Row>

        <Row gutter={16}>
          <Col xs={24} md={12}>
            <Form.Item
              name="propertyCommissionPercent"
              label="% Comissão Imóvel"
              rules={[
                { required: true, message: 'Informe a comissão' },
                {
                  pattern: PERCENT_PATTERN,
                  message: 'Use até 2 casas decimais (ex: 3,5)',
                },
                { validator: propertyCommissionValidator },
              ]}
            >
              <Input placeholder="Ex: 3,5 ou 5" />
            </Form.Item>
          </Col>
          <Col xs={24} md={12}>
            <Form.Item
              name="brokerCommissionPercent"
              label="% Comissão Corretor"
              rules={[
                { required: true, message: 'Informe a comissão' },
                {
                  pattern: PERCENT_PATTERN,
                  message: 'Use até 2 casas decimais (ex: 50,5)',
                },
                { validator: brokerCommissionValidator },
              ]}
            >
              <Input placeholder="Ex: 50 ou 50,5" />
            </Form.Item>
          </Col>
        </Row>

        <Form.Item label="Bônus (opcional)">
          <InputMoney value={bonus} onChange={setBonus} />
        </Form.Item>

        <Form.Item name="notes" label="Observações">
          <Input.TextArea rows={3} maxLength={1000} showCount placeholder="Observações da venda" />
        </Form.Item>

        <Form.Item style={{ marginBottom: 0, textAlign: 'right' }}>
          <Button onClick={onCancel} style={{ marginRight: 8 }}>
            Cancelar
          </Button>
          <Button type="primary" htmlType="submit" loading={submitting}>
            Salvar
          </Button>
        </Form.Item>
      </Form>
    </Modal>
  )
}

export default SaleEditModal
