import React, { useEffect, useState } from 'react'
import { Button, Modal, Form, Input, Select, Tooltip, Space, Typography, theme } from 'antd'
import type { ColumnsType } from 'antd/es/table'
import { EditOutlined, DeleteOutlined, ReloadOutlined, SearchOutlined, MailOutlined } from '@ant-design/icons'
import { useAuth } from '../../../contexts/AuthContext'
import { getUsers, createUser, updateUser, deleteUser, resendInvite, type UserFormPayload } from '../../../services/userService'
import { ProfileType, User } from '../../../types/auth'
import FloatingActionButton from '../../components/FloatingActionButton/FloatingActionButton'
import { useUiFeedback } from '../../../hooks/useUiFeedback'
import { PageHeader, DataTable, StatusBadge, RoleBadge, Avatar, EmptyState } from '../../components/management'
import { useThemeMode } from '../../../contexts/ThemeContext'
import OrganizationRegistrationLinkCard from '../../components/OrganizationRegistrationLinkCard/OrganizationRegistrationLinkCard'
import UserPhotoUpload from '../../components/UserPhotoUpload/UserPhotoUpload'

const { Text } = Typography
const { Option } = Select

const UsersManagement: React.FC = () => {
  const ui = useUiFeedback()
  const { user: authUser, token } = useAuth()
  const { mode } = useThemeMode()
  const { token: themeToken } = theme.useToken()
  const isDark = mode === 'dark'
  const [users, setUsers] = useState<User[]>([])
  const [loading, setLoading] = useState(false)
  const [modalOpen, setModalOpen] = useState(false)
  const [form] = Form.useForm()
  const [editingUser, setEditingUser] = useState<User | null>(null)
  const [searchValue, setSearchValue] = useState('')
  const [statusFilter, setStatusFilter] = useState<string>('')
  const [roleFilter, setRoleFilter] = useState<string>('')
  const [sortValue, setSortValue] = useState<string>('')
  const [photo, setPhoto] = useState<File | null>(null)
  const [pagination, setPagination] = useState({ current: 1, pageSize: 10 })

  const handleEdit = (user: User) => {
    setPhoto(null)
    setEditingUser(user)
    setModalOpen(true)
    form.setFieldsValue({
      name: user.name,
      email: user.email,
      password: '',
      profileType: user.profileType,
      status: user.status,
      phoneNumber: user.phoneNumber,
      creci: user.creci,
    })
  }

  useEffect(() => {
    const fetchUsers = async () => {
      setLoading(true)
      try {
        const data = await getUsers()
        setUsers(data)
      } catch {
        // Trate o erro conforme necessário
      } finally {
        setLoading(false)
      }
    }
    fetchUsers()
  }, [token])

  const handleCreateUser = async (values: Omit<UserFormPayload, 'photo'>) => {
    try {
      const payload: UserFormPayload = { ...values, photo }
      if (editingUser) {
        await updateUser(editingUser.id, payload)
        ui.success('Usuário atualizado com sucesso!')
      } else {
        await createUser(payload)
        ui.success('Convite enviado com sucesso!')
      }
      setModalOpen(false)
      setEditingUser(null)
      setPhoto(null)
      form.resetFields()
      const data = await getUsers()
      setUsers(data)
    } catch {
      ui.error('Erro ao salvar usuário')
    }
  }

  const handleResendInvite = (record: User) => {
    ui.confirm({
      title: 'Reenviar convite',
      content: `Deseja reenviar o convite para "${record.name}"?`,
      okText: 'Reenviar',
      cancelText: 'Cancelar',
      onOk: async () => {
        try {
          await resendInvite(record.id)
          ui.success('Convite reenviado com sucesso!')
        } catch {
          ui.error('Erro ao reenviar convite')
        }
      },
    })
  }

  const handleOpenModal = () => {
    setPhoto(null)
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
        } catch {
          ui.error('Erro ao excluir usuário')
        }
      },
    })
  }

  const handleRefresh = async () => {
    setLoading(true)
    try {
      const data = await getUsers()
      setUsers(data)
    } catch {
      ui.error('Erro ao atualizar usuários')
    } finally {
      setLoading(false)
    }
  }

  const handleClearFilters = () => {
    setSearchValue('')
    setStatusFilter('')
    setRoleFilter('')
    setSortValue('')
  }

  const getFilteredUsers = () => {
    let filtered = [...users]

    if (searchValue) {
      const searchLower = searchValue.toLowerCase()
      filtered = filtered.filter(
        (u) =>
          u.name.toLowerCase().includes(searchLower) ||
          u.email.toLowerCase().includes(searchLower) ||
          u.phoneNumber?.toLowerCase().includes(searchLower)
      )
    }

    if (statusFilter) {
      if (statusFilter === 'active') {
        filtered = filtered.filter((u) => u.status === true)
      } else if (statusFilter === 'inactive') {
        filtered = filtered.filter((u) => u.status === false)
      }
    }

    if (roleFilter) {
      if (roleFilter === 'admin') {
        filtered = filtered.filter((u) => u.profileType === ProfileType.ADMIN)
      } else if (roleFilter === 'broker') {
        filtered = filtered.filter((u) => u.profileType === ProfileType.BROKER)
      } else if (roleFilter === 'regional_master') {
        filtered = filtered.filter((u) => u.profileType === ProfileType.REGIONAL_MASTER)
      }
    }

    if (sortValue === 'name-desc') {
      filtered.sort((a, b) => b.name.localeCompare(a.name))
    } else if (sortValue === 'email-asc') {
      filtered.sort((a, b) => a.email.localeCompare(b.email))
    } else {
      // Default ordering: name A-Z (also applies to 'name-asc')
      filtered.sort((a, b) => a.name.localeCompare(b.name, 'pt-BR', { sensitivity: 'base' }))
    }

    return filtered
  }

  const filteredUsers = getFilteredUsers()

  const baseColumns: ColumnsType<User> = [
    {
      title: 'Nome',
      dataIndex: 'name',
      key: 'name',
      render: (name: string) => (
        <Space size="middle" align="center">
          <Avatar name={name} size={36} />
          <div>
            <div style={{ fontWeight: 500, fontSize: 14 }}>{name}</div>
          </div>
        </Space>
      ),
    },
    {
      title: 'E-mail',
      dataIndex: 'email',
      key: 'email',
      render: (email: string) => (
        <Text type="secondary" style={{ fontSize: 13 }}>
          {email}
        </Text>
      ),
    },
    {
      title: 'Telefone',
      dataIndex: 'phoneNumber',
      key: 'phoneNumber',
      render: (phoneNumber: string | null | undefined) => (
        <Text type="secondary" style={{ fontSize: 13 }}>
          {phoneNumber || '-'}
        </Text>
      ),
    },
    {
      title: 'Perfil',
      dataIndex: 'profileType',
      key: 'profileType',
      render: (profileType: ProfileType) => <RoleBadge role={profileType} />,
    },
    {
      title: 'Status',
      dataIndex: 'status',
      key: 'status',
      render: (status: boolean) => (
        <StatusBadge
          status={status ? 'active' : 'inactive'}
          text={status ? 'Ativo' : 'Inativo'}
        />
      ),
    },
  ]

  const isUserAdmin = authUser?.profileType === ProfileType.ADMIN || authUser?.profileType === ProfileType.REGIONAL_MASTER

  const columns: ColumnsType<User> = isUserAdmin
    ? [
        ...baseColumns,
        {
          title: 'Ações',
          key: 'actions',
          width: 150,
          render: (_: unknown, record: User) => (
            <Space size="small">
              <Tooltip title="Editar">
                <Button
                  type="text"
                  icon={<EditOutlined />}
                  onClick={() => handleEdit(record)}
                  style={{ color: isDark ? 'var(--app-base-text)' : undefined }}
                />
              </Tooltip>
              {!record.status && (
                <Tooltip title="Reenviar convite">
                  <Button
                    type="text"
                    icon={<MailOutlined />}
                    onClick={() => handleResendInvite(record)}
                    style={{ color: isDark ? 'var(--app-base-text)' : undefined }}
                  />
                </Tooltip>
              )}
              <Tooltip title="Excluir">
                <Button
                  type="text"
                  danger
                  icon={<DeleteOutlined />}
                  onClick={() => handleDelete(record)}
                  disabled={authUser?.id === record.id}
                />
              </Tooltip>
            </Space>
          ),
        },
      ]
    : baseColumns

  return (
    <>
      <PageHeader />

      <div style={{ display: 'flex', gap: '12px', flexWrap: 'wrap', marginBottom: '24px' }}>
        <Input
          placeholder="Buscar por nome, e-mail..."
          prefix={<SearchOutlined />}
          value={searchValue}
          onChange={(e) => setSearchValue(e.target.value)}
          allowClear
          style={{
            width: 300,
            background: 'var(--app-surface)',
            border: `1px solid ${themeToken.colorBorderSecondary}`,
          }}
        />

        <Select
          placeholder="Status"
          value={statusFilter || undefined}
          onChange={setStatusFilter}
          allowClear
          style={{
            width: 140,
            background: themeToken.colorBgContainer,
          }}
        >
          <Option value="active">Ativo</Option>
          <Option value="inactive">Inativo</Option>
        </Select>

        <Select
          placeholder="Perfil"
          value={roleFilter || undefined}
          onChange={setRoleFilter}
          allowClear
          style={{
            width: 140,
            background: themeToken.colorBgContainer,
          }}
        >
          <Option value="admin">Gerente</Option>
          <Option value="broker">Corretor</Option>
          <Option value="regional_master">Master Regional</Option>
        </Select>

        <Select
          placeholder="Ordenar"
          value={sortValue || undefined}
          onChange={setSortValue}
          allowClear
          style={{
            width: 140,
            background: themeToken.colorBgContainer,
          }}
        >
          <Option value="name-asc">Nome (A-Z)</Option>
          <Option value="name-desc">Nome (Z-A)</Option>
          <Option value="email-asc">E-mail</Option>
        </Select>

        <Button
          icon={<ReloadOutlined />}
          onClick={handleRefresh}
          aria-label="Atualizar"
          style={{
            borderColor: themeToken.colorBorderSecondary,
            color: themeToken.colorTextSecondary,
          }}
        />

        <Button
          onClick={handleClearFilters}
          style={{
            borderColor: themeToken.colorBorderSecondary,
            color: themeToken.colorTextSecondary,
          }}
        >
          Limpar Filtros
        </Button>
      </div>

      {filteredUsers.length === 0 && !loading ? (
        <EmptyState
          title="Nenhum usuário encontrado"
          description="Comece convidando seu primeiro usuário."
          actionLabel="+ Convidar Usuário"
          onActionClick={handleOpenModal}
        />
      ) : (
        <DataTable<User>
          rowKey="id"
          columns={columns}
          dataSource={filteredUsers}
          loading={loading}
          pagination={{
            current: pagination.current,
            pageSize: pagination.pageSize,
            showSizeChanger: true,
            pageSizeOptions: ['10', '20', '50'],
            onChange: (current, pageSize) => setPagination({ current, pageSize }),
          }}
        />
      )}
      <Modal
        title={editingUser ? 'Editar Usuário' : 'Enviar Convite'}
        open={modalOpen}
        onCancel={() => { setModalOpen(false); setEditingUser(null); setPhoto(null); form.resetFields() }}
        onOk={() => form.submit()}
        okText={editingUser ? 'Salvar' : 'Enviar Convite'}
        cancelText="Cancelar"
      >
        <Form form={form} layout="vertical" onFinish={handleCreateUser}>
          <UserPhotoUpload value={editingUser?.photoUrl} onChange={setPhoto} disabled={loading} />
          <Form.Item name="name" label="Nome" rules={[{ required: true, message: 'Informe o nome' }]}> 
            <Input />
          </Form.Item>
          <Form.Item name="email" label="E-mail" rules={[{ required: true, message: 'Informe o e-mail' }]}> 
            <Input type="email" />
          </Form.Item>
          <Form.Item name="phoneNumber" label="Telefone de contato">
            <Input placeholder="(51) 99999-9999" />
          </Form.Item>
          <Form.Item name="profileType" label="Perfil" rules={[{ required: true, message: 'Selecione o perfil' }]}> 
            <Select placeholder="Selecione">
              <Select.Option value={ProfileType.ADMIN}>ADMIN</Select.Option>
              <Select.Option value={ProfileType.BROKER}>BROKER</Select.Option>
              <Select.Option value={ProfileType.REGIONAL_MASTER}>REGIONAL_MASTER</Select.Option>
            </Select>
          </Form.Item>
          {editingUser && (
            <Form.Item name="status" label="Status" rules={[{ required: true, message: 'Selecione o status' }]}>
              <Select>
                <Select.Option value={true}>ATIVO</Select.Option>
                <Select.Option value={false}>INATIVO</Select.Option>
              </Select>
            </Form.Item>
          )}
        </Form>
        {!editingUser && <OrganizationRegistrationLinkCard />}
      </Modal>

      {isUserAdmin && (
        <FloatingActionButton
          label="Convidar Usuário"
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
