import React from 'react'
import { Modal, Button, Row, Col, Typography } from 'antd'
import type { Commission } from '../../../services/commissionService'
import { ProfileType } from '../../../types/auth'
import { formatBRL } from '../../common/helpers'

const { Title, Text } = Typography

interface Props {
  open: boolean
  onCancel: () => void
  commission: Commission | null
  onEdit: (commission: Commission) => void
}

const CommissionDetails: React.FC<Props> = ({ open, onCancel, commission, onEdit }) => {
  if (!commission) return null

  return (
    <Modal
      title="Detalhes da Comissão"
      open={open}
      onCancel={onCancel}
      footer={[
        <Button key="close" onClick={onCancel}>Fechar</Button>,
        <Button key="edit" type="primary" onClick={() => { onEdit(commission); onCancel() }}>Editar</Button>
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
          <Text strong>VGV: </Text><Text>{formatBRL(commission.vgv)}</Text><br />
        </Col>

        <Col span={6}>
          <Title level={5}>Valores</Title>
          <Text strong>Comissão Total: </Text><Text>{formatBRL(commission.saleCommission ?? 0)}</Text><br />
          <Text strong>Comissão Corretor: </Text><Text>{formatBRL(commission.brokerCommission ?? 0)}</Text><br />
          <Text strong>Comissão Imobiliária: </Text><Text>{formatBRL(commission.realStateCommission ?? 0)}</Text><br />
        </Col>
      </Row>
    </Modal>
  )
}

export default CommissionDetails