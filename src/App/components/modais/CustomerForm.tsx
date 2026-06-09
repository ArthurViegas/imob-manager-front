import React, { useEffect } from 'react'
import { Modal, Form, Input } from 'antd'
import type { Customer } from '../../../services/customerService'
import { createCustomer, updateCustomer } from '../../../services/customerService' // <-- nova import
import { useUiFeedback } from '../../../hooks/useUiFeedback'

interface Props {
  open: boolean
  onCancel: () => void
  onSaved?: (customer: Customer) => void
  initialValues?: Partial<Customer>
}

const CustomerModal: React.FC<Props> = ({ open, onCancel, onSaved, initialValues }) => {
  const ui = useUiFeedback()
  const [form] = Form.useForm()

  useEffect(() => {
    if (open) {
      form.resetFields()
      if (initialValues) form.setFieldsValue(initialValues)
    }
  }, [open, initialValues, form])

  const handleFinish = async (values: any) => {
    try {
      if (initialValues?.id) {
        const updated = await updateCustomer(initialValues.id, { ...values, status: values.status ?? true })
        ui.success('Cliente atualizado com sucesso!')
        onSaved && updated && onSaved(updated)
        onCancel()
      } else {
        const created = await createCustomer({ ...values, status: true })
        if (created?.id) {
          ui.success('Cliente cadastrado com sucesso!')
          onSaved && onSaved(created)
          onCancel()
        } else {
          ui.error('Erro ao cadastrar cliente')
        }
      }
    } catch (e) {
      console.error(e)
      ui.error('Erro ao salvar cliente')
    }
  }

  return (
    <Modal
      title={initialValues ? 'Editar Cliente' : 'Cadastrar Novo Cliente'}
      open={open}
      onCancel={onCancel}
      onOk={() => form.submit()}
      okText={initialValues ? 'Salvar' : 'Cadastrar'}
      cancelText="Cancelar"
    >
      <Form form={form} layout="vertical" onFinish={handleFinish}>
        <Form.Item name="name" label="Nome" rules={[{ required: true, message: 'Informe o nome' }]}>
          <Input />
        </Form.Item>
        <Form.Item name="cpf" label="CPF" rules={[{ required: true, message: 'Informe o CPF' }]}>
          <Input />
        </Form.Item>
        <Form.Item name="email" label="E-mail" rules={[{ required: false, message: 'Informe o e-mail' }]}>
          <Input type="email" />
        </Form.Item>
        <Form.Item name="phoneNumber" label="Telefone" rules={[{ required: true, message: 'Informe o telefone' }]}>
          <Input />
        </Form.Item>
      </Form>
    </Modal>
  )
}

export default CustomerModal