import React, { useEffect, useState } from 'react'
import { Button, Modal, Form, Input, Tooltip, Space, Typography, Select, theme, Row, Col, DatePicker } from 'antd'
import type { ColumnsType } from 'antd/es/table'
import { EditOutlined, DeleteOutlined, ReloadOutlined, SearchOutlined } from '@ant-design/icons'
import { User, IdentificationCard, Wallet } from '@phosphor-icons/react'
import { getCustomers, createCustomer, updateCustomer, deleteCustomer, Customer } from '../../../services/customerService'
import { useAuth } from '../../../contexts/AuthContext'
import { isAdminEquivalent } from '../../../types/auth'
import FloatingActionButton from '../../components/FloatingActionButton/FloatingActionButton'
import { useUiFeedback } from '../../../hooks/useUiFeedback'
import { PageHeader, DataTable, StatusBadge, Avatar, EmptyState, StatusType } from '../../components/management'
import { useThemeMode } from '../../../contexts/ThemeContext'
import InputMoney from '../../components/inputs/inputMoney/InputMoney'
import FormSectionCard from '../../components/forms/FormSectionCard'
import ToggleFormItem from '../../components/forms/ToggleFormItem'
import dayjs from 'dayjs'

const { Text } = Typography
const { Option } = Select

const civilStatusOptions = [
  { label: 'Solteiro', value: 1 },
  { label: 'Casado', value: 2 },
  { label: 'União Estável', value: 3 },
  { label: 'Divorciado', value: 4 },
  { label: 'Viúvo', value: 5 },
  { label: 'Outro', value: 6 },
]

const CustomersManagement: React.FC = () => {
  const ui = useUiFeedback()
  const { user } = useAuth()
  const { mode } = useThemeMode()
  const { token } = theme.useToken()
  const isDark = mode === 'dark'
  const isAdmin = isAdminEquivalent(user?.profileType)
  const [customers, setCustomers] = useState<Customer[]>([])
  const [loading, setLoading] = useState(false)
  const [modalOpen, setModalOpen] = useState(false)
  const [form] = Form.useForm()
  const [editingCustomer, setEditingCustomer] = useState<Customer | null>(null)
  const [searchValue, setSearchValue] = useState('')
  const [statusFilter, setStatusFilter] = useState<string>('')
  const [sortValue, setSortValue] = useState<string>('')
  const [pagination, setPagination] = useState({ current: 1, pageSize: 10 })

  useEffect(() => {
    const fetchCustomers = async () => {
      setLoading(true)
      try {
        const data = await getCustomers()
        setCustomers(data)
      } catch (_e) {
        // Trate o erro conforme necessário
      } finally {
        setLoading(false)
      }
    }
    fetchCustomers()
  }, [])

  const handleSave = async (values: any) => {
    try {
      const payload = {
        ...values,
        birthDate: values.birthDate ? values.birthDate.toISOString() : undefined,
      }

      if (editingCustomer) {
        await updateCustomer(editingCustomer.id, payload)
        ui.success('Cliente atualizado com sucesso!')
        setModalOpen(false)
        setEditingCustomer(null)
        form.resetFields()
        const data = await getCustomers()
        setCustomers(data)
      } else {
        const customerToCreate = { ...payload, status: true }
        const created = await createCustomer(customerToCreate)
        if (created.id && Number(created.id) > 0) {
          ui.success('Cliente cadastrado com sucesso!')
          setModalOpen(false)
          setEditingCustomer(null)
          form.resetFields()
          setCustomers(prev => [created, ...prev])
        } else {
          ui.error('Erro ao cadastrar cliente')
        }
      }
    } catch (_e) {
      ui.error('Erro ao salvar cliente')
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
      monthlyIncome: customer.monthlyIncome,
      hasDependents: customer.hasDependents,
      availableDownPayment: customer.availableDownPayment,
      birthDate: customer.birthDate ? dayjs(customer.birthDate) : undefined,
      civilStatus: customer.civilStatus,
      profession: customer.profession,
      employer: customer.employer,
      isFirstProperty: customer.isFirstProperty,
      usesFGTS: customer.usesFGTS,
    })
  }

  const handleOpenModal = () => {
    setEditingCustomer(null)
    setModalOpen(true)
    form.resetFields()
    form.setFieldsValue({ status: true })
  }

  const handleDelete = (customer: Customer) => {
    ui.confirm({
      title: 'Excluir cliente',
      content: `Tem certeza que deseja excluir "${customer.name}"?`,
      okText: 'Excluir',
      okType: 'danger',
      cancelText: 'Cancelar',
      onOk: async () => {
        try {
          await deleteCustomer(customer.id)
          ui.success('Cliente excluído com sucesso')
          const data = await getCustomers()
          setCustomers(data)
        } catch (_e) {
          ui.error('Erro ao excluir cliente')
        }
      },
    })
  }

  const handleRefresh = async () => {
    setLoading(true)
    try {
      const data = await getCustomers()
      setCustomers(data)
    } catch (_e) {
      ui.error('Erro ao atualizar clientes')
    } finally {
      setLoading(false)
    }
  }

  const handleClearFilters = () => {
    setSearchValue('')
    setStatusFilter('')
    setSortValue('')
  }

  const getFilteredCustomers = () => {
    let filtered = [...customers]

    if (searchValue) {
      const searchLower = searchValue.toLowerCase()
      filtered = filtered.filter(
        (c) =>
          (c.name && c.name.toLowerCase().includes(searchLower)) ||
          (c.email && c.email.toLowerCase().includes(searchLower)) ||
          (c.cpf && c.cpf.includes(searchLower)) ||
          (c.phoneNumber && c.phoneNumber.includes(searchLower))
      )
    }

    if (statusFilter) {
      if (statusFilter === 'active') {
        filtered = filtered.filter((c) => c.status === true)
      } else if (statusFilter === 'inactive') {
        filtered = filtered.filter((c) => c.status === false)
      }
    }

    if (sortValue) {
      if (sortValue === 'name-asc') {
        filtered.sort((a, b) => a.name.localeCompare(b.name))
      } else if (sortValue === 'name-desc') {
        filtered.sort((a, b) => b.name.localeCompare(a.name))
      } else if (sortValue === 'cpf-asc') {
        filtered.sort((a, b) => a.cpf.localeCompare(b.cpf))
      }
    }

    return filtered
  }

  const filteredCustomers = getFilteredCustomers()

  const civilStatusLabels: Record<number, string> = {
    1: 'Solteiro',
    2: 'Casado',
    3: 'União Estável',
    4: 'Divorciado',
    5: 'Viúvo',
    6: 'Outro',
  }

  const formatCurrency = (value: number | null | undefined) => {
    if (value == null) return '-'
    return new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(value)
  }

  const baseColumns: ColumnsType<Customer> = [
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
      title: 'CPF',
      dataIndex: 'cpf',
      key: 'cpf',
      render: (cpf: string) => (
        <Text type="secondary" style={{ fontSize: 13 }}>
          {cpf}
        </Text>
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
      render: (phone: string) => (
        <Text type="secondary" style={{ fontSize: 13 }}>
          {phone}
        </Text>
      ),
    },
    {
      title: 'Profissão',
      dataIndex: 'profession',
      key: 'profession',
      render: (profession: string | null) => (
        <Text type="secondary" style={{ fontSize: 13 }}>
          {profession || '-'}
        </Text>
      ),
    },
    {
      title: 'Estado Civil',
      dataIndex: 'civilStatus',
      key: 'civilStatus',
      render: (civilStatus: number | null) => (
        <Text type="secondary" style={{ fontSize: 13 }}>
          {civilStatus ? civilStatusLabels[civilStatus] : '-'}
        </Text>
      ),
    },
    {
      title: 'Renda Mensal',
      dataIndex: 'monthlyIncome',
      key: 'monthlyIncome',
      render: (monthlyIncome: number | null) => (
        <Text type="secondary" style={{ fontSize: 13 }}>
          {formatCurrency(monthlyIncome)}
        </Text>
      ),
    },
    {
      title: 'Status',
      dataIndex: 'status',
      key: 'status',
      render: (status: boolean) => (
        <StatusBadge status={status ? 'active' : 'inactive'} />
      ),
    },
  ]

  const columns: ColumnsType<Customer> = isAdmin
    ? [
        ...baseColumns,
        {
          title: 'Ações',
          key: 'actions',
          width: 100,
          render: (_: unknown, record: Customer) => (
            <Space size="small">
              <Tooltip title="Editar">
                <Button
                  type="text"
                  icon={<EditOutlined />}
                  onClick={() => handleEdit(record)}
                  style={{ color: isDark ? 'var(--app-base-text)' : undefined }}
                />
              </Tooltip>
              <Tooltip title="Excluir">
                <Button
                  type="text"
                  danger
                  icon={<DeleteOutlined />}
                  onClick={() => handleDelete(record)}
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
          placeholder="Buscar por nome, e-mail, CPF..."
          prefix={<SearchOutlined />}
          value={searchValue}
          onChange={(e) => setSearchValue(e.target.value)}
          allowClear
          style={{
            width: 300,
            background: 'var(--app-surface)',
            border: `1px solid ${token.colorBorderSecondary}`,
          }}
        />

        <Select
          placeholder="Status"
          value={statusFilter || undefined}
          onChange={setStatusFilter}
          allowClear
          style={{
            width: 140,
            background: token.colorBgContainer,
          }}
        >
          <Option value="active">Ativo</Option>
          <Option value="inactive">Inativo</Option>
        </Select>

        <Select
          placeholder="Ordenar"
          value={sortValue || undefined}
          onChange={setSortValue}
          allowClear
          style={{
            width: 140,
            background: token.colorBgContainer,
          }}
        >
          <Option value="name-asc">Nome (A-Z)</Option>
          <Option value="name-desc">Nome (Z-A)</Option>
          <Option value="cpf-asc">CPF</Option>
        </Select>

        <Button
          icon={<ReloadOutlined />}
          onClick={handleRefresh}
          aria-label="Atualizar"
          style={{
            borderColor: token.colorBorderSecondary,
            color: token.colorTextSecondary,
          }}
        />

        <Button
          onClick={handleClearFilters}
          style={{
            borderColor: token.colorBorderSecondary,
            color: token.colorTextSecondary,
          }}
        >
          Limpar Filtros
        </Button>
      </div>

      {filteredCustomers.length === 0 && !loading ? (
        <EmptyState
          title="Nenhum cliente encontrado"
          description="Comece cadastrando seu primeiro cliente."
          actionLabel="+ Novo Cliente"
          onActionClick={handleOpenModal}
        />
      ) : (
        <DataTable<Customer>
          rowKey="id"
          columns={columns}
          dataSource={filteredCustomers}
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
        title={
          <div style={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
            <span style={{ fontSize: 16, fontWeight: 700 }}>
              {editingCustomer ? 'Editar Cliente' : 'Cadastrar Cliente'}
            </span>
            <Text style={{ fontSize: 12, fontWeight: 400, color: isDark ? '#9da8c8' : '#6b7280' }}>
              {editingCustomer ? 'Atualize as informações do cliente' : 'Complete as informações do novo cliente'}
            </Text>
          </div>
        }
        open={modalOpen}
        onCancel={() => { setModalOpen(false); setEditingCustomer(null); }}
        footer={
          <Space style={{ width: '100%', justifyContent: 'space-between' }}>
            <Button onClick={() => { setModalOpen(false); setEditingCustomer(null); }} size="large">
              Cancelar
            </Button>
            <FloatingActionButton
              label={editingCustomer ? 'Salvar' : 'Salvar Cliente'}
              icon={null}
              alwaysShowLabel
              onClick={() => form.submit()}
              variant="inline"
              style={{ position: 'relative' }}
            />
          </Space>
        }
        width={720}
        destroyOnClose
        styles={{
          content: {
            background: isDark ? '#0D1126' : '#f9fafc',
            border: isDark ? '1px solid rgba(255,255,255,0.08)' : '1px solid rgba(15,23,42,0.08)',
            boxShadow: isDark ? '0 20px 60px rgba(0,0,0,0.65)' : '0 25px 80px rgba(15,23,42,0.25)',
            borderRadius: 20,
          },
          body: { maxHeight: '68vh', overflowY: 'auto', paddingRight: 4 },
        }}
      >
        <Form form={form} layout="vertical" onFinish={handleSave} style={{ marginTop: 12 }}>
          <FormSectionCard
            icon={<User size={18} weight="bold" />}
            title="Informações Básicas"
          >
            <Row gutter={16}>
              <Col xs={24} md={12}>
                <Form.Item name="name" label="Nome" rules={[{ required: true, message: 'Informe o nome' }]}>
                  <Input />
                </Form.Item>
              </Col>
              <Col xs={24} md={12}>
                <Form.Item name="cpf" label="CPF" rules={[{ required: true, message: 'Informe o CPF' }]}>
                  <Input />
                </Form.Item>
              </Col>
            </Row>
            <Row gutter={16}>
              <Col xs={24} md={12}>
                <Form.Item name="email" label="E-mail" rules={[{ required: true, message: 'Informe o e-mail' }]}>
                  <Input type="email" />
                </Form.Item>
              </Col>
              <Col xs={24} md={12}>
                <Form.Item name="phoneNumber" label="Telefone" rules={[{ required: true, message: 'Informe o telefone' }]}>
                  <Input />
                </Form.Item>
              </Col>
            </Row>
          </FormSectionCard>

          <FormSectionCard
            icon={<IdentificationCard size={18} weight="bold" />}
            title="Perfil Pessoal"
          >
            <Row gutter={16}>
              <Col xs={24} md={12}>
                <Form.Item name="birthDate" label="Data de Nascimento">
                  <DatePicker style={{ width: '100%' }} format="DD/MM/YYYY" />
                </Form.Item>
              </Col>
              <Col xs={24} md={12}>
                <Form.Item name="civilStatus" label="Estado Civil">
                  <Select options={civilStatusOptions} allowClear />
                </Form.Item>
              </Col>
            </Row>
            <Row gutter={16}>
              <Col xs={24} md={12}>
                <Form.Item name="profession" label="Profissão">
                  <Input />
                </Form.Item>
              </Col>
              <Col xs={24} md={12}>
                <Form.Item name="employer" label="Empresa">
                  <Input />
                </Form.Item>
              </Col>
            </Row>
          </FormSectionCard>

          <FormSectionCard
            icon={<Wallet size={18} weight="bold" />}
            title="Perfil Financeiro"
            color="#FF7A18"
          >
            <Row gutter={16}>
              <Col xs={24} md={12}>
                <Form.Item name="monthlyIncome" label="Renda Mensal">
                  <InputMoney onChange={(value) => form.setFieldValue('monthlyIncome', value)} />
                </Form.Item>
              </Col>
              <Col xs={24} md={12}>
                <Form.Item name="availableDownPayment" label="Entrada Disponível">
                  <InputMoney onChange={(value) => form.setFieldValue('availableDownPayment', value)} />
                </Form.Item>
              </Col>
            </Row>

            <div style={{ marginTop: 4 }}>
              <ToggleFormItem name="usesFGTS" label="Usa FGTS" />
              <ToggleFormItem name="isFirstProperty" label="Primeiro Imóvel" />
              <ToggleFormItem name="hasDependents" label="Possui Dependentes" />
            </div>
          </FormSectionCard>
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
