import React, { useEffect, useState } from 'react'
import { Table, Tag, Button, Modal, Form, Input, Select, message } from 'antd'
import { useAuth } from '../../../contexts/AuthContext'
import { getUsers, createUser, updateUser } from '../../../services/userService'
import { ProfileType, User } from '../../../types/auth'

let currentUser: User | null = null

const UsersManagement: React.FC = () => {
  const { user: authUser, token } = useAuth()
  const [users, setUsers] = useState<User[]>([])
  const [loading, setLoading] = useState(false)
  const [modalOpen, setModalOpen] = useState(false)
  const [form] = Form.useForm()
  const [editingUser, setEditingUser] = useState<User | null>(null)

  const handleEdit = (user: User) => {
    setEditingUser(user)
    setModalOpen(true)
    form.setFieldsValue({
      name: user.name,
      email: user.email,
      password: '',
      profileType: user.profileType,
    })
  }

  useEffect(() => {
    currentUser = authUser
  }, [authUser])

  useEffect(() => {
    const fetchUsers = async () => {
      setLoading(true)
      try {
        const data = await getUsers()
        setUsers(data)
      } catch (e) {
        // Trate o erro conforme necessário
      } finally {
        setLoading(false)
      }
    }
    fetchUsers()
  }, [token])

  const handleCreateUser = async (values: any) => {
    try {
      if (editingUser) {
        await updateUser(editingUser.id, values)
        message.success('Usuário atualizado com sucesso!')
      } else {
        await createUser(values)
        message.success('Usuário cadastrado com sucesso!')
      }
      setModalOpen(false)
      setEditingUser(null)
      form.resetFields()
      const data = await getUsers()
      setUsers(data)
    } catch (e) {
      message.error('Erro ao salvar usuário')
    }
  }

  const handleOpenModal = () => {
    setEditingUser(null)
    setModalOpen(true)
    form.resetFields()
  }

  const columns = [
  { title: 'Nome', dataIndex: 'name', key: 'name' },
  { title: 'E-mail', dataIndex: 'email', key: 'email' },
  { title: 'Perfil', dataIndex: 'profileType', key: 'profileType',
    render: (profileType: ProfileType) => (
      <Tag color={profileType === ProfileType.ADMIN ? 'blue' : 'green'}>
        {profileType === ProfileType.ADMIN ? 'ADMIN' : 'BROKER'}
      </Tag>
    )
  },
  { title: 'Status', dataIndex: 'status', key: 'status',
    render: (status: boolean) => (
      <Tag color={status ? 'green' : 'red'}>
        {status ? 'Ativo' : 'Inativo'}
      </Tag>
    )
  },
  {
    title: 'Ações',
    key: 'actions',
    render: (_: any, record: User) =>
      currentUser?.profileType === ProfileType.ADMIN && (
        <Button type="link" onClick={() => handleEdit(record)}>
          Editar
        </Button>
      )
  }
]

  return (
    <>
      {authUser?.profileType === ProfileType.ADMIN && (
        <Button type="primary" onClick={handleOpenModal} style={{ marginBottom: 16 }}>
          Cadastrar Usuário
        </Button>
      )}
      <Table<User> rowKey="id" columns={columns} dataSource={users} loading={loading} />
      <Modal
        title={editingUser ? 'Editar Usuário' : 'Cadastrar Usuário'}
        open={modalOpen}
        onCancel={() => { setModalOpen(false); setEditingUser(null); }}
        onOk={() => form.submit()}
        okText={editingUser ? 'Salvar' : 'Cadastrar'}
        cancelText="Cancelar"
      >
        <Form form={form} layout="vertical" onFinish={handleCreateUser}>
          <Form.Item name="name" label="Nome" rules={[{ required: true, message: 'Informe o nome' }]}> 
            <Input />
          </Form.Item>
          <Form.Item name="email" label="E-mail" rules={[{ required: true, message: 'Informe o e-mail' }]}> 
            <Input type="email" />
          </Form.Item>
          <Form.Item name="password" label="Senha" rules={editingUser ? [] : [{ required: true, message: 'Informe a senha' }]}> 
            <Input.Password />
          </Form.Item>
          <Form.Item name="profileType" label="Perfil" rules={[{ required: true, message: 'Selecione o perfil' }]}> 
            <Select placeholder="Selecione">
              <Select.Option value={ProfileType.ADMIN}>ADMIN</Select.Option>
              <Select.Option value={ProfileType.BROKER}>BROKER</Select.Option>
            </Select>
          </Form.Item>
        </Form>
      </Modal>
    </>
  )
}

export default UsersManagement