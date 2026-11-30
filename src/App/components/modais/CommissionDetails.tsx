import React, { useEffect, useState } from 'react'
import { Modal, Button, Row, Col, Typography, Table, Form, Input, Select, Switch, DatePicker } from 'antd'
import type { Commission } from '../../../services/commissionService'
import {
  getByCommission,
  createPayment,
  updatePayment,
  deletePayment,
  CommissionPayment,
  PaymentMethod,
  CommissionPaymentDetails,
} from '../../../services/paymentService'
import { useAuth } from '../../../contexts/AuthContext'
import { ProfileType, isAdminEquivalent } from '../../../types/auth'
import { formatBRL } from '../../common/helpers'
import dayjs from 'dayjs'
import InputMoney from '../inputs/inputMoney/InputMoney'
import { CommissionPaymentStatusBadge } from '../commission-payment-status'
import { useUiFeedback } from '../../../hooks/useUiFeedback'
import { StatusBadge } from '../../components/management'

const { Title, Text } = Typography

interface Props {
  open: boolean
  onCancel: () => void
  commission: Commission | null
  onEdit: (commission: Commission) => void
}

const formatDate = (iso?: string) =>
  iso ? dayjs(iso).format('DD/MM/YYYY') : '-'

const CommissionDetails: React.FC<Props> = ({ open, onCancel, commission, onEdit }) => {
  const ui = useUiFeedback()
  const { user } = useAuth()
  const isAdmin = isAdminEquivalent(user?.profileType)

  const [payments, setPayments] = useState<CommissionPaymentDetails>({
  commissionPayments: [],
  amount: 0,
  remainingAmount: 0,
})
  const [paymentsLoading, setPaymentsLoading] = useState(false)
  const [paymentModalOpen, setPaymentModalOpen] = useState(false)
  const [editingPayment, setEditingPayment] = useState<CommissionPayment | null>(null)
  const [paymentForm] = Form.useForm()
  const [paymentSaving, setPaymentSaving] = useState(false)

  useEffect(() => {
    if (open && commission?.id) {
      setPaymentsLoading(true)
      getByCommission(commission.id)
        .then(setPayments)
        .catch(() => ui.error('Erro ao carregar pagamentos'))
        .finally(() => setPaymentsLoading(false))
    } else {
      setPayments({ commissionPayments: [], amount: 0, remainingAmount: 0 })
    }
  }, [open, commission?.id])

  const commissionGuid = commission?.id ?? ''

  const handleOpenPaymentModal = (payment?: CommissionPayment) => {
    setEditingPayment(payment ?? null)
    if (payment) {
      paymentForm.setFieldsValue({
        amount: payment.amount,
        bonusAmount: payment.bonusAmount,
        paymentDate: payment.paymentDate ? dayjs(payment.paymentDate) : null,
        paymentMethod: payment.paymentMethod,
        notes: payment.notes ?? '',
      })
    } else {
      paymentForm.resetFields()
      paymentForm.setFieldsValue({ paymentMethod: PaymentMethod.PIX })
      paymentForm.setFieldsValue({ amount: 0, bonusAmount: 0 })
    }
    setPaymentModalOpen(true)
  }

  const handlePaymentFormFinish = async (values: {
    amount: number
    bonusAmount: number
    paymentDate: dayjs.Dayjs
    paymentMethod: PaymentMethod
    notes?: string
    status: boolean
  }) => {
    if (!commissionGuid) return
    setPaymentSaving(true)
    try {
      const payload = {
        commissionId: commissionGuid,
        amount: values.amount,
        bonusAmount: values.bonusAmount ?? 0,
        paymentDate: values.paymentDate.toISOString(),
        paymentMethod: values.paymentMethod,
        notes: values.notes ?? '',
        status: editingPayment?.status ?? true,
      }
      if (editingPayment) {
        await updatePayment(editingPayment.id, payload)
        ui.success('Pagamento atualizado')
      } else {
        await createPayment(payload)
        ui.success('Pagamento registrado')
      }
      setPaymentModalOpen(false)
      setEditingPayment(null)
      paymentForm.resetFields()
      const list = await getByCommission(commissionGuid)
      setPayments(list)
    } catch (e) {
      ui.error(editingPayment ? 'Erro ao atualizar pagamento' : 'Erro ao registrar pagamento')
    } finally {
      setPaymentSaving(false)
    }
  }

  const handleDeletePayment = (payment: CommissionPayment) => {
    ui.confirm({
      title: 'Excluir pagamento',
      content: 'Tem certeza que deseja excluir este pagamento?',
      okText: 'Excluir',
      okType: 'danger',
      cancelText: 'Cancelar',
      centered: true,
      zIndex: 2000,
      getContainer: () => document.body,
      onOk: async () => {
        try {
          await deletePayment(payment.id)
          ui.success('Pagamento excluído')
          if (commissionGuid) {
            const list = await getByCommission(commissionGuid)
            setPayments(list)
          } else {
            setPayments({ commissionPayments: [], amount: 0, remainingAmount: 0 })
          }
        } catch (e) {
          ui.error('Erro ao excluir pagamento')
        }
      },
    })
  }

  if (!commission) return null

  const paymentColumns = [
    { title: 'Data', dataIndex: 'paymentDate', key: 'paymentDate', render: (v: string) => formatDate(v) },
    { title: 'Valor', dataIndex: 'amount', key: 'amount', render: (v: number) => formatBRL(v) },
    { title: 'Bônus', dataIndex: 'bonusAmount', key: 'bonusAmount', render: (v: number) => formatBRL(v ?? 0) },
    {
      title: 'Forma',
      dataIndex: 'paymentMethod',
      key: 'paymentMethod',
      render: (v: PaymentMethod) => (v === PaymentMethod.PIX ? 'PIX' : 'Dinheiro'),
    },
    {
      title: 'Status',
      dataIndex: 'status',
      key: 'status',
      render: (v: boolean) => <StatusBadge status={v ? 'active' : 'inactive'} />,
    },
    { title: 'Obs.', dataIndex: 'notes', key: 'notes', ellipsis: true },
    ...(isAdmin
      ? [
          {
            title: 'Ações',
            key: 'actions',
            render: (_: unknown, record: CommissionPayment) => (
              <div style={{ display: 'flex', gap: 8 }}>
                <Button type="link" size="small" onClick={() => handleOpenPaymentModal(record)}>
                  Editar
                </Button>
                <Button type="link" size="small" danger onClick={() => handleDeletePayment(record)}>
                  Excluir
                </Button>
              </div>
            ),
          },
        ]
      : []),
  ]

  return (
    <>
      <Modal
        title="Detalhes da Comissão"
        open={open}
        onCancel={onCancel}
        footer={[
          <Button key="close" onClick={onCancel}>Fechar</Button>,
          <Button key="edit" type="primary" onClick={() => { onEdit(commission); onCancel() }}>Editar</Button>,
        ]}
        width={800}
      >
        <Row gutter={[24, 24]}>
          <Col span={6}>
            <Title level={5}>Dados do Corretor</Title>
            <Text strong>Nome: </Text><Text>{commission.user?.name ?? '-'}</Text><br />
            <Text strong>Perfil: </Text><Text>{commission.user?.profileType === ProfileType.BROKER ? 'Corretor' : 'Gestor'}</Text><br />
            <Text strong>Email: </Text><Text>{commission.user?.email ?? '-'}</Text><br />
            <Text strong>% Corretor (input): </Text><Text>{commission.brokerCommissionPercent ?? '-'}</Text><br />
          </Col>

          <Col span={6}>
            <Title level={5}>Dados do Cliente</Title>
            <Text strong>Nome: </Text><Text>{commission.customer?.name ?? '-'}</Text><br />
            <Text strong>CPF: </Text><Text>{commission.customer?.cpf ?? '-'}</Text><br />
            <Text strong>Telefone: </Text><Text>{commission.customer?.phoneNumber ?? '-'}</Text><br />
            <Text strong>Email: </Text><Text>{commission.customer?.email ?? '-'}</Text><br />
          </Col>

          <Col span={6}>
            <Title level={5}>Imóvel / Empresa</Title>
            <Text strong>Empresa: </Text><Text>{commission.property?.company?.name ?? '-'}</Text><br />
            <Text strong>Imóvel: </Text><Text>{commission.property?.name ?? '-'}</Text><br />
            <Text strong>CNPJ: </Text><Text>{commission.property?.cnpj ?? '-'}</Text><br />
            <Text strong>VGV: </Text><Text>{formatBRL(commission.vgv ?? 0)}</Text><br />
          </Col>

          <Col span={6}>
            <Title level={5}>Valores</Title>
          {isAdmin && (
            <>
              <Text strong>Comissão Total: </Text><Text>{formatBRL(commission.saleCommission ?? 0)}</Text><br />
            </>
          )}
            <Text strong>Comissão Corretor: </Text><Text>{formatBRL(commission.brokerCommission ?? 0)}</Text><br />
            {isAdmin && (
              <>
                <Text strong>Comissão Imobiliária: </Text><Text>{formatBRL(commission.realStateCommission ?? 0)}</Text><br />
              </>
            )}
            <Text strong>Bônus: </Text><Text>{formatBRL(commission.bonus ?? 0)}</Text><br />
          </Col>
        </Row>

        <Title level={5} style={{ marginTop: 24, marginBottom: 8 }}>Pagamentos</Title>
        <Row gutter={[12, 12]} style={{ marginBottom: 8, alignItems: 'center' }}>
          <Col>
            <CommissionPaymentStatusBadge
              paymentStatus={commission.paymentStatus || 0}
              totalAmount={commission.brokerCommission || 0}
              paidAmount={payments.amount}
              remainingAmount={payments.remainingAmount}
              variant="detailed"
              showProgress={true}
              showAmounts={true}
            />
          </Col>
        </Row>
        {isAdmin && (
          <Button type="primary" size="small" style={{ marginBottom: 8 }} onClick={() => handleOpenPaymentModal()}>
            Registrar pagamento
          </Button>
        )}
        <Table<CommissionPayment>
          rowKey="id"
          size="small"
          loading={paymentsLoading}
          dataSource={payments.commissionPayments.filter(p => p.status)}
          columns={paymentColumns}
          pagination={false}
        />
      </Modal>

      <Modal
        title={editingPayment ? 'Editar pagamento' : 'Registrar pagamento'}
        open={paymentModalOpen}
        onCancel={() => { setPaymentModalOpen(false); setEditingPayment(null); paymentForm.resetFields() }}
        onOk={() => paymentForm.submit()}
        okText={editingPayment ? 'Salvar' : 'Registrar'}
        cancelText="Cancelar"
        confirmLoading={paymentSaving}
        destroyOnClose
      >
        <Form
          form={paymentForm}
          layout="vertical"
          onFinish={handlePaymentFormFinish}
          initialValues={{ status: true, paymentMethod: PaymentMethod.PIX }}
        >
          <Form.Item name="amount" label="Valor (R$)" rules={[{ required: true, message: 'Informe o valor' }]}>
            <InputMoney
              value={paymentForm.getFieldValue('amount') ?? 0}
              onChange={val => paymentForm.setFieldValue('amount', val)}
            />
          </Form.Item>
          <Form.Item name="bonusAmount" label="Valor bônus (R$)" initialValue={0}>
            <InputMoney
              value={paymentForm.getFieldValue('bonusAmount') ?? 0}
              onChange={val => paymentForm.setFieldValue('bonusAmount', val)}
            />
          </Form.Item>
          <Form.Item name="paymentDate" label="Data" rules={[{ required: true, message: 'Informe a data' }]}>
            <DatePicker style={{ width: '100%' }} format="DD/MM/YYYY" />
          </Form.Item>
          <Form.Item name="paymentMethod" label="Forma de pagamento" rules={[{ required: true }]}>
            <Select>
              <Select.Option value={PaymentMethod.PIX}>PIX</Select.Option>
              <Select.Option value={PaymentMethod.DINHEIRO}>Dinheiro</Select.Option>
            </Select>
          </Form.Item>
          <Form.Item name="notes" label="Observações">
            <Input.TextArea rows={2} />
          </Form.Item>
        </Form>
      </Modal>
    </>
  )
}

export default CommissionDetails
