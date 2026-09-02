import React from 'react'
import { Modal, Form, Input, Button, Space } from 'antd'
import whatsappInstanceService from '../../../services/whatsappInstanceService'
import { useUiFeedback } from '../../../hooks/useUiFeedback'
import FloatingActionButton from '../FloatingActionButton/FloatingActionButton'

interface WhatsAppInstanceFormModalProps {
  open: boolean
  onClose: () => void
  onSuccess: () => void
}

const WhatsAppInstanceFormModal: React.FC<WhatsAppInstanceFormModalProps> = ({
  open,
  onClose,
  onSuccess,
}) => {
  const [form] = Form.useForm()
  const [loading, setLoading] = React.useState(false)
  const ui = useUiFeedback()

  const handleSubmit = async (values: any) => {
    setLoading(true)
    try {
      await whatsappInstanceService.create({
        name: values.name,
        systemName: values.systemName || undefined,
      })
      ui.success('Instância criada com sucesso!')
      form.resetFields()
      onSuccess()
    } catch (error: any) {
      const message = error?.response?.data?.message || 'Erro ao criar instância'
      ui.error(message)
    } finally {
      setLoading(false)
    }
  }

  const handleClose = () => {
    form.resetFields()
    onClose()
  }

  return (
    <Modal
      title="Criar Instância WhatsApp"
      open={open}
      onCancel={handleClose}
      footer={null}
      width={500}
    >
      <Form
        form={form}
        layout="vertical"
        onFinish={handleSubmit}
        style={{ marginTop: '24px' }}
      >
        <Form.Item
          label="Nome da Instância"
          name="name"
          rules={[
            { required: true, message: 'Nome é obrigatório' },
            { min: 1, max: 255, message: 'Nome deve ter entre 1 e 255 caracteres' },
          ]}
        >
          <Input placeholder="Ex: Conta Principal" />
        </Form.Item>

        <Form.Item
          label="Nome do Sistema (opcional)"
          name="systemName"
          rules={[
            { max: 255, message: 'Nome do sistema deve ter no máximo 255 caracteres' },
          ]}
        >
          <Input placeholder="Ex: IMOB Manager" />
        </Form.Item>

        <Form.Item>
          <Space style={{ width: '100%', justifyContent: 'flex-end' }}>
            <Button onClick={handleClose}>Cancelar</Button>
            <FloatingActionButton
              label="Criar"
              onClick={() => form.submit()}
              loading={loading}
              variant="inline"
            />
          </Space>
        </Form.Item>
      </Form>
    </Modal>
  )
}

export default WhatsAppInstanceFormModal
