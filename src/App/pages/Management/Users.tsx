import React, { useEffect, useState } from 'react'
import { Table, Tag, Button, Modal, Form, Input, Select } from 'antd'
import { useAuth } from '../../../contexts/AuthContext'
import { getUsers, createUser, updateUser, deleteUser } from '../../../services/userService'
import { ProfileType, User } from '../../../types/auth'
import FloatingActionButton from '../../components/FloatingActionButton/FloatingActionButton'
import { useUiFeedback } from '../../../hooks/useUiFeedback'

let currentUser: User | null = null

const UsersManagement: React.FC = () => {
  const ui = useUiFeedback()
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
        ui.success('Usuário atualizado com sucesso!')
      } else {
        await createUser(values)
        ui.success('Usuário cadastrado com sucesso!')
      }
      setModalOpen(false)
      setEditingUser(null)
      form.resetFields()
      const data = await getUsers()
      setUsers(data)
    } catch (e) {
      ui.error('Erro ao salvar usuário')
    }
  }

  const handleOpenModal = () => {
    setEditingUser(null)
    setModalOpen(true)
    form.resetFields()
  }

  const handleDelete = (record: User) => {
    if (authUser?.id === record.id) {
      ui.warning('Você não pode excluir seu próprio usuário')
      return
    }
    ui.confirm({
      title: 'Excluir usuário',
      content: `Tem certeza que deseja excluir o usuário "${record.name}"?`,
      okText: 'Excluir',
      okType: 'danger',
      cancelText: 'Cancelar',
      onOk: async () => {
        try {
          await deleteUser(record.id)
          ui.success('Usuário excluído com sucesso')
          const data = await getUsers()
          setUsers(data)
        } catch (e) {
          ui.error('Erro ao excluir usuário')
        }
      },
    })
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
        <div style={{ display: 'flex', gap: 8 }}>
          <Button type="link" onClick={() => handleEdit(record)}>Editar</Button>
          <Button type="link" danger disabled={authUser?.id === record.id} onClick={() => handleDelete(record)}>
            Excluir
          </Button>
        </div>
      )
  }
]

  return (
    <>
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

      {authUser?.profileType === ProfileType.ADMIN && (
        <FloatingActionButton
          label="Cadastrar Usuário"
          onClick={handleOpenModal}
          position="absolute"
          bottom={24}
          right={24}
        />
      )}
    </>
  )
}

export default UsersManagement