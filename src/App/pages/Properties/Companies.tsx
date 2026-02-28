import React, { useEffect, useState } from 'react'
import { Table, Tag, Button, Modal, Form, Input, Switch, message, Tooltip } from 'antd'
import { EditOutlined, EyeOutlined } from '@ant-design/icons'
import { Row, Col, Typography } from 'antd'
import { getPropertiesByCompany, Property } from '../../../services/propertyService'
import { getCompanies, Company, updateCompany, createCompany } from '../../../services/companyService'
import { useAuth } from '../../../contexts/AuthContext'
import { ProfileType } from '../../../types/auth'

const { Title } = Typography

// agora columns recebe também onDetails para o botão de visualização
const columns = (onEdit: (company: Company) => void, isAdmin: boolean, onDetails: (company: Company) => void) => {
  const baseColumns = [
    { title: 'Nome', dataIndex: 'name', key: 'name' },
    { title: 'CNPJ', dataIndex: 'cnpj', key: 'cnpj' },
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
      render: (_: any, record: Company) => (
        <div style={{ display: 'flex', gap: 8 }}>
          <Tooltip title="Imóveis">
            <Button
              type="text"
              icon={<EyeOutlined />}
              onClick={() => onDetails(record)}
              aria-label="Ver Imóveis"
            />
          </Tooltip>
          <Tooltip title="Editar">
            <Button
              type="text"
              icon={<EditOutlined />}
              onClick={() => onEdit(record)}
              aria-label="Editar Construtora"
            />
          </Tooltip>
        </div>
      )
    } as any)
  }
  return baseColumns
}

const CompaniesManagement: React.FC = () => {
  const { user } = useAuth()
  const isAdmin = user?.profileType === ProfileType.ADMIN
  const [companies, setCompanies] = useState<Company[]>([])
  const [properties, setProperties] = useState<Property[]>([])
  const [companyProperties, setCompanyProperties] = useState<Property[]>([])
  const [loading, setLoading] = useState(false)
  const [propsLoading, setPropsLoading] = useState(false)
  const [modalOpen, setModalOpen] = useState(false)
  const [propsModalOpen, setPropsModalOpen] = useState(false)
  const [selectedCompanyForProps, setSelectedCompanyForProps] = useState<Company | null>(null)
  const [form] = Form.useForm()
  const [editingCompany, setEditingCompany] = useState<Company | null>(null)

  useEffect(() => {
    const fetchCompanies = async () => {
      setLoading(true)
      try {
        const data = await getCompanies()
        setCompanies(data)
      } catch (e) {
        // Trate o erro conforme necessário
      } finally {
        setLoading(false)
      }
    }
    fetchCompanies()
  }, [])

  // Handler de visualização (chamado por clique único no botão)
  const handleCompanyDetails = async (company: Company) => {
    setSelectedCompanyForProps(company)
    setPropsLoading(true)
    try {
      const props = await getPropertiesByCompany(company.id)
      setCompanyProperties(props)
      setPropsModalOpen(true)
    } catch (e) {
      message.error('Erro ao carregar imóveis da construtora')
      console.error(e)
    } finally {
      setPropsLoading(false)
    }
  }

  // Handler de double click: mantém a ação de abrir modal de imóveis via double-click na linha
  const handleCompanyDoubleClick = async (company: Company) => {
    await handleCompanyDetails(company)
  }

  const handleSave = async (values: any) => {
    try {
      if (editingCompany) {
        await updateCompany(editingCompany.id, values)
        message.success('Construtora atualizada com sucesso!')
      } else {
        await createCompany(values)
        message.success('Construtora cadastrada com sucesso!')
      }
      setModalOpen(false)
      setEditingCompany(null)
      form.resetFields()
      const data = await getCompanies()
      setCompanies(data)
    } catch (e) {
      message.error('Erro ao salvar construtora')
    }
  }

  const handleEdit = (company: Company) => {
    setEditingCompany(company)
    setModalOpen(true)
    form.setFieldsValue({
      name: company.name,
      cnpj: company.cnpj,
      status: company.status,
    })
  }

  const handleOpenModal = () => {
    setEditingCompany(null)
    setModalOpen(true)
    form.resetFields()
  }

  return (
    <>
      {/* Cabeçalho similar ao das Comissões */}
      <Row justify="space-between" align="middle" style={{ marginBottom: 16 }}>
        <Col>
          <Title level={4}>Construtoras</Title>
        </Col>
        <Col>
          {isAdmin && <Button onClick={handleOpenModal}>Cadastrar Construtora</Button>}
        </Col>
      </Row>

      <Table<Company>
        rowKey="id"
        columns={columns(handleEdit, isAdmin, handleCompanyDetails)}
        dataSource={companies}
        loading={loading}
        onRow={(record) => ({
          onDoubleClick: () => handleCompanyDoubleClick(record),
          style: { cursor: 'pointer' }
        })}
      />

      <Modal
        title={editingCompany ? 'Editar Construtora' : 'Cadastrar Construtora'}
        open={modalOpen}
        onCancel={() => { setModalOpen(false); setEditingCompany(null); }}
        onOk={() => form.submit()}
        okText={editingCompany ? 'Salvar' : 'Cadastrar'}
        cancelText="Cancelar"
      >
        <Form form={form} layout="vertical" onFinish={handleSave}>
          <Form.Item name="name" label="Nome" rules={[{ required: true, message: 'Informe o nome' }]}>
            <Input />
          </Form.Item>
          <Form.Item name="cnpj" label="CNPJ" rules={[{ required: true, message: 'Informe o CNPJ' }]}>
            <Input />
          </Form.Item>
          <Form.Item name="status" label="Status" valuePropName="checked">
            <Switch checkedChildren="Ativo" unCheckedChildren="Inativo" />
          </Form.Item>
        </Form>
      </Modal>

      {/* Modal: Imóveis da Construtora selecionada */}
      <Modal
        title={selectedCompanyForProps ? `Empreendimentos - ${selectedCompanyForProps.name}` : 'Empreendimentos'}
        open={propsModalOpen}
        onCancel={() => { setPropsModalOpen(false); setCompanyProperties([]); setSelectedCompanyForProps(null); }}
        footer={null}
        width={800}
        destroyOnClose
      >
        <Table<Property>
          rowKey="id"
          dataSource={companyProperties}
          loading={propsLoading}
          pagination={false}
          columns={[
            { title: 'Nome', dataIndex: 'name', key: 'name' },
            { title: 'CNPJ', dataIndex: 'cnpj', key: 'cnpj' },
            { title: 'Status', dataIndex: 'status', key: 'status', render: (s: boolean) => <Tag color={s ? 'green' : 'red'}>{s ? 'Ativo' : 'Inativo'}</Tag> },
          ]}
        />
      </Modal>
    </>
  )
}

export default CompaniesManagement
