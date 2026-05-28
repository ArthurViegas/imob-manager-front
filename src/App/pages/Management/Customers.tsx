import React, { useEffect, useState } from 'react'
import { Table, Tag, Button, Modal, Form, Input, Switch, App } from 'antd'
import { getCustomers, createCustomer, updateCustomer, deleteCustomer, Customer } from '../../../services/customerService'
import { useAuth } from '../../../contexts/AuthContext'
import { ProfileType } from '../../../types/auth'
import { toast } from 'react-toastify'
import FloatingActionButton from '../../components/FloatingActionButton/FloatingActionButton'

const columns = (onEdit: (customer: Customer) => void, onDelete: (customer: Customer) => void, isAdmin: boolean) => {
  const baseColumns = [
    { title: 'Nome', dataIndex: 'name', key: 'name' },
    { title: 'CPF', dataIndex: 'cpf', key: 'cpf' },
    { title: 'E-mail', dataIndex: 'email', key: 'email' },
    { title: 'Telefone', dataIndex: 'phoneNumber', key: 'phoneNumber' },
    { title: 'Status', dataIndex: 'status', key: 'status',
      render: function renderStatus(status: boolean) {
        return (
          <Tag color={status ? 'green' : 'red'}>
            {status ? 'Ativo' : 'Inativo'}
          </Tag>
        )
      }
    },
  ]
  if (isAdmin) {
    baseColumns.push({
      title: 'Ações',
      key: 'actions',
      render: (_: any, record: Customer) => (
        <div style={{ display: 'flex', gap: 8 }}>
          <Button type="link" onClick={() => onEdit(record)}>Editar</Button>
          <Button type="link" danger onClick={() => onDelete(record)}>Excluir</Button>
        </div>
      )
    } as any)
  }
  return baseColumns
}

const CustomersManagement: React.FC = () => {
  const { message } = App.useApp()
  const { user } = useAuth()
  const isAdmin = user?.profileType === ProfileType.ADMIN
  const [customers, setCustomers] = useState<Customer[]>([])
  const [loading, setLoading] = useState(false)
  const [modalOpen, setModalOpen] = useState(false)
  const [form] = Form.useForm()
  const [editingCustomer, setEditingCustomer] = useState<Customer | null>(null)

  useEffect(() => {
    const fetchCustomers = async () => {
      setLoading(true)
      try {
        const data = await getCustomers()
        setCustomers(data)
      } catch (e) {
        // Trate o erro conforme necessário
      } finally {
        setLoading(false)
      }
    }
    fetchCustomers()
  }, [])

  const handleSave = async (values: any) => {
    try {
      if (editingCustomer) {
        await updateCustomer(editingCustomer.id, values)
        message.success('Cliente atualizado com sucesso!')
        setModalOpen(false)
        setEditingCustomer(null)
        form.resetFields()
        const data = await getCustomers()
        setCustomers(data)
      } else {
        const customerToCreate = { ...values, status: true }
        const created = await createCustomer(customerToCreate)
        if (created.id && Number(created.id) > 0) {
          toast.success('Cliente cadastrado com sucesso!')
          setModalOpen(false)
          setEditingCustomer(null)
          form.resetFields()
          setCustomers(prev => [created, ...prev])
        } else {
          message.error('Erro ao cadastrar cliente')
        }
      }
    } catch (e) {
      message.error('Erro ao salvar cliente')
    }
  }

  const handleEdit = (customer: Customer) => {
    setEditingCustomer(customer)
    setModalOpen(true)
    form.setFieldsValue({
      name: customer.name,
      cpf: customer.cpf,
      email: customer.email,
      phoneNumber: customer.phoneNumber,
      status: customer.status,
    })
  }

  const handleOpenModal = () => {
    setEditingCustomer(null)
    setModalOpen(true)
    form.setFieldsValue({ status: true })
  }

  const handleDelete = (customer: Customer) => {
    Modal.confirm({
      title: 'Excluir cliente',
      content: `Tem certeza que deseja excluir "${customer.name}"?`,
      okText: 'Excluir',
      okType: 'danger',
      cancelText: 'Cancelar',
      onOk: async () => {
        try {
          await deleteCustomer(customer.id)
          message.success('Cliente excluído com sucesso')
          const data = await getCustomers()
          setCustomers(data)
        } catch (e) {
          message.error('Erro ao excluir cliente')
        }
      },
    })
  }

  return (
    <>
      <Table<Customer> rowKey="id" columns={columns(handleEdit, handleDelete, isAdmin)} dataSource={customers} loading={loading} />
      <Modal
        title={editingCustomer ? 'Editar Cliente' : 'Cadastrar Cliente'}
        open={modalOpen}
        onCancel={() => { setModalOpen(false); setEditingCustomer(null); }}
        onOk={() => form.submit()}
        okText={editingCustomer ? 'Salvar' : 'Cadastrar'}
        cancelText="Cancelar"
      >
        <Form form={form} layout="vertical" onFinish={handleSave}>
          <Form.Item name="name" label="Nome" rules={[{ required: true, message: 'Informe o nome' }]}> 
            <Input />
          </Form.Item>
          <Form.Item name="cpf" label="CPF" rules={[{ required: true, message: 'Informe o CPF' }]}> 
            <Input />
          </Form.Item>
          <Form.Item name="email" label="E-mail" rules={[{ required: true, message: 'Informe o e-mail' }]}> 
            <Input type="email" />
          </Form.Item>
          <Form.Item name="phoneNumber" label="Telefone" rules={[{ required: true, message: 'Informe o telefone' }]}> 
            <Input />
          </Form.Item>
          <Form.Item name="status" label="Status" valuePropName="checked">
            <Switch checkedChildren="Ativo" unCheckedChildren="Inativo" defaultChecked={true} />
          </Form.Item>
        </Form>
      </Modal>

      {isAdmin && (
        <FloatingActionButton
          label="Cadastrar Cliente"
          onClick={handleOpenModal}
          position="absolute"
          bottom={24}
          right={24}
        />
      )}
    </>
  )
}

export default CustomersManagement
