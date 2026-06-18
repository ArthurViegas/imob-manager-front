import React, { useEffect, useState } from 'react'
import {
  Modal,
  Form,
  Input,
  Select,
  Row,
  Col,
  Divider,
  Typography,
  Button,
} from 'antd'
import { Lead, LeadStatus, LeadSource, LEAD_STATUS_LABELS, LEAD_SOURCE_LABELS } from '../../../types/lead'
import { updateLead, assignBroker, acceptLead } from '../../../services/leadService'
import { getUsers } from '../../../services/userService'
import { useUiFeedback } from '../../../hooks/useUiFeedback'
import { useThemeMode } from '../../../contexts/ThemeContext'
import { useAuth } from '../../../contexts/AuthContext'
import type { User } from '../../../types/auth'
import { ProfileType } from '../../../types/auth'

const { Text } = Typography

interface Props {
  open: boolean
  onCancel: () => void
  onSaved?: (lead: Lead) => void
  initialValues?: Lead
}

const renderSectionLabel = (label: React.ReactNode, color: string) => (
  <Text
    style={{
      fontSize: 11,
      fontWeight: 700,
      letterSpacing: '0.08em',
      textTransform: 'uppercase',
      color,
    }}
  >
    {label}
  </Text>
)

const LeadFormModal: React.FC<Props> = ({ open, onCancel, onSaved, initialValues }) => {
  const ui = useUiFeedback()
  const { mode } = useThemeMode()
  const { user } = useAuth()
  const isDark = mode === 'dark'
  const sectionColor = isDark ? '#6B7599' : '#8693b1'
  const [form] = Form.useForm()
  const [loading, setLoading] = React.useState(false)
  const [assigningBroker, setAssigningBroker] = useState(false)
  const [acceptingLead, setAcceptingLead] = useState(false)
  const [brokers, setBrokers] = useState<User[]>([])
  const [selectedBrokerId, setSelectedBrokerId] = useState<string | undefined>(initialValues?.assignedBrokerId)

  const isEditing = Boolean(initialValues?.id)
  const isConverted = initialValues?.status === LeadStatus.Converted || initialValues?.convertedSaleId !== null
  const isAdmin = user?.profileType === ProfileType.ADMIN
  const isAssignedBroker = user?.id === initialValues?.assignedBrokerId
  const canAccept = initialValues?.status === LeadStatus.AwaitingAcceptance && isAssignedBroker && !isConverted
  const canAssign = isAdmin && !isConverted
  const isLocked = isConverted

  useEffect(() => {
    if (open && initialValues) {
      form.setFieldsValue({
        name: initialValues.name,
        email: initialValues.email,
        phoneNumber: initialValues.phoneNumber,
        source: initialValues.source,
        status: initialValues.status,
        notes: initialValues.notes,
      })

      // Load brokers for admin assignment
      if (isAdmin) {
        loadBrokers()
      }

      setSelectedBrokerId(initialValues.assignedBrokerId)
      return
    }

    if (open && !initialValues) {
      setSelectedBrokerId(undefined)
    }
  }, [open, initialValues, form, isAdmin])

  const loadBrokers = async () => {
    try {
      const users = await getUsers()
      // Filter for brokers only
      const brokerUsers = users.filter(u => u.profileType === ProfileType.BROKER)
      setBrokers(brokerUsers)
    } catch (error) {
      console.error('Error loading brokers:', error)
    }
  }

  const handleSubmit = async (values: any) => {
    if (!initialValues?.id) return

    // Prevent editing converted leads
    if (isLocked) {
      ui.error('Este lead já foi convertido em uma venda e não pode mais ser editado.')
      return
    }

    setLoading(true)
    try {
      const updatedLead = await updateLead(initialValues.id, {
        ...values,
        id: initialValues.id,
        active: initialValues.active,
        assignedBrokerId: initialValues.assignedBrokerId,
        convertedCustomerId: initialValues.convertedCustomerId,
        convertedSaleId: initialValues.convertedSaleId,
        createdAt: initialValues.createdAt,
        updatedAt: initialValues.updatedAt,
      })
      ui.success('Lead atualizado com sucesso')
      onSaved?.(updatedLead)
      onCancel()
    } catch (error) {
      ui.error('Erro ao atualizar lead')
    } finally {
      setLoading(false)
    }
  }

  const handleAssignBroker = async (brokerId: string) => {
    if (!initialValues?.id) return

    const previousBrokerId = selectedBrokerId
    setSelectedBrokerId(brokerId)
    setAssigningBroker(true)
    try {
      const updatedLead = await assignBroker(initialValues.id, brokerId)
      ui.success('Corretor atribuído com sucesso. O lead foi movido para "Aguardando Aceite" e deve ser aceito novamente.')
      onSaved?.(updatedLead)
      onCancel()
    } catch (error) {
      setSelectedBrokerId(previousBrokerId)
      ui.error('Erro ao atribuir corretor')
    } finally {
      setAssigningBroker(false)
    }
  }

  const handleAcceptLead = async () => {
    if (!initialValues?.id) return

    setAcceptingLead(true)
    try {
      const updatedLead = await acceptLead(initialValues.id)
      ui.success('Lead aceito com sucesso.')
      onSaved?.(updatedLead)
      onCancel()
    } catch (error) {
      console.error('Erro ao aceitar lead', error)
      ui.error('Você não pode aceitar este lead.')
    } finally {
      setAcceptingLead(false)
    }
  }

  const resolvedAssignedBrokerName = initialValues?.assignedBrokerName
    ?? (selectedBrokerId ? brokers.find((broker) => broker.id === selectedBrokerId)?.name : undefined)

  const responsibilityDisplay = selectedBrokerId
    ? resolvedAssignedBrokerName ?? 'Corretor atribuído'
    : 'Sem corretor atribuído'

  const modalContentStyle: React.CSSProperties = {
    padding: '24px',
    color: 'var(--app-base-text)',
  }

  return (
    <Modal
      open={open}
      onCancel={onCancel}
      onOk={() => form.submit()}
      confirmLoading={loading}
      okText="Salvar"
      cancelText="Cancelar"
      width={600}
      title={isEditing ? 'Editar Lead' : 'Novo Lead'}
      okButtonProps={{ disabled: isLocked }}
    >
      <div style={modalContentStyle}>
        <Form
          form={form}
          layout="vertical"
          onFinish={handleSubmit}
          autoComplete="off"
        >
          <Divider style={{ margin: '0 0 16px 0' }} />
          {renderSectionLabel('Informações Básicas', sectionColor)}
          <Divider style={{ margin: '0 0 16px 0' }} />

          <Row gutter={16}>
            <Col span={24}>
              <Form.Item
                label="Nome"
                name="name"
                rules={[{ required: true, message: 'Nome é obrigatório' }]}
              >
                <Input placeholder="Nome do lead" disabled={isLocked} />
              </Form.Item>
            </Col>
          </Row>

          <Row gutter={16}>
            <Col span={12}>
              <Form.Item
                label="Telefone"
                name="phoneNumber"
              >
                <Input placeholder="(00) 00000-0000" disabled={isLocked} />
              </Form.Item>
            </Col>
            <Col span={12}>
              <Form.Item
                label="E-mail"
                name="email"
                rules={[{ type: 'email', message: 'E-mail inválido' }]}
              >
                <Input placeholder="email@exemplo.com" disabled={isLocked} />
              </Form.Item>
            </Col>
          </Row>

          <Row gutter={16}>
            <Col span={12}>
              <Form.Item
                label="Origem"
                name="source"
                rules={[{ required: true, message: 'Origem é obrigatória' }]}
              >
                <Select placeholder="Selecione a origem" disabled={isLocked}>
                  {Object.entries(LEAD_SOURCE_LABELS).map(([value, label]) => (
                    <Select.Option key={value} value={parseInt(value)}>
                      {label}
                    </Select.Option>
                  ))}
                </Select>
              </Form.Item>
            </Col>
            <Col span={12}>
              <Form.Item
                label="Status"
                name="status"
                rules={[{ required: true, message: 'Status é obrigatório' }]}
              >
                <Select
                  placeholder="Selecione o status"
                  disabled={isLocked}
                >
                  {Object.entries(LEAD_STATUS_LABELS).map(([value, label]) => (
                    <Select.Option key={value} value={parseInt(value)}>
                      {label}
                    </Select.Option>
                  ))}
                </Select>
              </Form.Item>
            </Col>
          </Row>

          <Divider style={{ margin: '16px 0' }} />
          {renderSectionLabel('Informações Adicionais', sectionColor)}
          <Divider style={{ margin: '0 0 16px 0' }} />

          <Row gutter={16}>
            <Col span={24}>
              <Form.Item
                label="Notas"
                name="notes"
              >
                <Input.TextArea
                  rows={4}
                  placeholder="Observações sobre o lead..."
                  style={{ resize: 'vertical' }}
                  disabled={isLocked}
                />
              </Form.Item>
            </Col>
          </Row>

          {initialValues && (
            <>
              <Divider style={{ margin: '16px 0' }} />
              {renderSectionLabel('RESPONSABILIDADE', sectionColor)}
              <Divider style={{ margin: '0 0 16px 0' }} />

              <div style={{ display: 'flex', flexDirection: 'column', gap: 4, marginBottom: canAssign ? 12 : 0 }}>
                <Text style={{ fontSize: 11, letterSpacing: '0.08em', textTransform: 'uppercase', color: sectionColor }}>
                  Responsável
                </Text>
                <Text style={{ fontSize: 16, fontWeight: 600, color: 'var(--app-base-text)' }}>
                  {responsibilityDisplay}
                </Text>
              </div>

              {canAssign && (
                <Row gutter={16}>
                  <Col span={24}>
                    <Form.Item label="Alterar corretor">
                      <Select
                        placeholder={selectedBrokerId ? undefined : 'Selecione um corretor'}
                        loading={assigningBroker}
                        onChange={handleAssignBroker}
                        value={selectedBrokerId}
                        showSearch
                        optionLabelProp="label"
                        filterOption={(input, option) =>
                          String(option?.label ?? '').toLowerCase().includes(input.toLowerCase())
                        }
                      >
                        {brokers.map((broker) => (
                          <Select.Option key={broker.id} value={broker.id} label={broker.name}>
                            {broker.name}
                          </Select.Option>
                        ))}
                      </Select>
                    </Form.Item>
                  </Col>
                </Row>
              )}
            </>
          )}

          {canAccept && (
            <>
              <Divider style={{ margin: '16px 0' }} />
              <Row gutter={16}>
                <Col span={24}>
                  <Button
                    type="primary"
                    onClick={handleAcceptLead}
                    loading={acceptingLead}
                    style={{ width: '100%' }}
                  >
                    Aceitar Lead
                  </Button>
                </Col>
              </Row>
            </>
          )}

          {isConverted && (
            <div style={{
              marginTop: '16px',
              padding: '12px',
              background: 'rgba(255, 122, 24, 0.1)',
              border: '1px solid rgba(255, 122, 24, 0.3)',
              borderRadius: '8px',
              color: 'rgba(255, 122, 24, 0.9)',
              fontSize: '13px',
            }}>
              Este lead já foi convertido em uma venda e está bloqueado para edição. É agora um dado histórico do CRM.
            </div>
          )}
        </Form>
      </div>
    </Modal>
  )
}

export default LeadFormModal
