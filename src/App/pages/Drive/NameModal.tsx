import React, { useEffect } from 'react'
import { Modal, Form, Input } from 'antd'

interface NameModalProps {
  open: boolean
  title: string
  okText: string
  initialName?: string
  onCancel: () => void
  onSubmit: (name: string) => void
}

const NameModal: React.FC<NameModalProps> = ({ open, title, okText, initialName, onCancel, onSubmit }) => {
  const [form] = Form.useForm<{ name: string }>()

  useEffect(() => {
    if (open) {
      form.setFieldsValue({ name: initialName ?? '' })
    }
  }, [open, initialName, form])

  const handleOk = async () => {
    const values = await form.validateFields()
    onSubmit(values.name.trim())
  }

  return (
    <Modal open={open} title={title} okText={okText} cancelText="Cancelar" onCancel={onCancel} onOk={handleOk} destroyOnClose>
      <Form form={form} layout="vertical" onFinish={handleOk}>
        <Form.Item
          name="name"
          label="Nome"
          rules={[{ required: true, whitespace: true, message: 'Informe um nome' }]}
        >
          <Input autoFocus placeholder="Nome da pasta ou arquivo" onPressEnter={handleOk} />
        </Form.Item>
      </Form>
    </Modal>
  )
}

export default NameModal
