import React, { useEffect, useState } from 'react'
import { Table, Tag, Button, Modal, Form, Input, Switch, Tooltip } from 'antd'
import { EditOutlined, EyeOutlined, DeleteOutlined } from '@ant-design/icons'
import { Row, Col, Typography } from 'antd'
import { getPropertiesByCompany, Property } from '../../../services/propertyService'
import { getCompanies, Company, updateCompany, createCompany, deleteCompany, CompanyPayload } from '../../../services/companyService'
import { formatCnpj } from '../../common/helpers'
import { useAuth } from '../../../contexts/AuthContext'
import { ProfileType } from '../../../types/auth'
import FloatingActionButton from '../../components/FloatingActionButton/FloatingActionButton'
import { useUiFeedback } from '../../../hooks/useUiFeedback'

const { Title } = Typography

const columns = (
  onEdit: (company: Company) => void,
  isAdmin: boolean,
  onDetails: (company: Company) => void,
  onDelete: (company: Company) => void
) => {
  const baseColumns = [
    { title: 'Nome', dataIndex: 'name', key: 'name' },
    {
      title: 'CNPJ',
      dataIndex: 'cnpj',
      key: 'cnpj',
      render: (value: string) => formatCnpj(value),
    },
    { title: 'Status', dataIndex: 'isActive', key: 'isActive',
      render: function renderStatus(isActive: boolean) {
        return (
          <Tag color={isActive ? 'green' : 'red'}>
            {isActive ? 'Ativo' : 'Inativo'}
          </Tag>
        )
      }
    },
    { title: 'Scraping', dataIndex: 'enableScraping', key: 'enableScraping',
      render: function renderScraping(enableScraping: boolean) {
        return (
          <Tag color={enableScraping ? 'blue' : 'default'}>
            {enableScraping ? 'Habilitado' : 'Desabilitado'}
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
          <Tooltip title="Excluir">
            <Button
              type="text"
              danger
              icon={<DeleteOutlined />}
              onClick={() => onDelete(record)}
              aria-label="Excluir Construtora"
            />
          </Tooltip>
        </div>
      )
    } as any)
  }
  return baseColumns
}

const CompaniesManagement: React.FC = () => {
  const ui = useUiFeedback()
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
      ui.error('Erro ao carregar imóveis da construtora')
      console.error(e)
    } finally {
      setPropsLoading(false)
    }
  }

  // Handler de double click: mantém a ação de abrir modal de imóveis via double-click na linha
  const handleCompanyDoubleClick = async (company: Company) => {
    await handleCompanyDetails(company)
  }

  const normalizeCnpj = (cnpj: string) => cnpj.replace(/\D/g, '')

  const handleSave = async (values: any) => {
    const payload: CompanyPayload = {
      name: values.name,
      cnpj: normalizeCnpj(values.cnpj ?? ''),
      isActive: values.isActive ?? true,
      enableScraping: values.enableScraping ?? false,
      websiteUrl: values.websiteUrl || null,
    }

    try {
      if (editingCompany) {
        await updateCompany(editingCompany.id, payload)
        ui.success('Construtora atualizada com sucesso!')
      } else {
        await createCompany(payload)
        ui.success('Construtora cadastrada com sucesso!')
      }
      setModalOpen(false)
      setEditingCompany(null)
      form.resetFields()
      const data = await getCompanies()
      setCompanies(data)
    } catch (e) {
      ui.error('Erro ao salvar construtora')
    }
  }

  const handleEdit = (company: Company) => {
    setEditingCompany(company)
    setModalOpen(true)
    form.setFieldsValue({
      name: company.name,
      cnpj: company.cnpj,
      isActive: company.isActive,
      enableScraping: company.enableScraping,
      websiteUrl: company.websiteUrl,
    })
  }

  const handleOpenModal = () => {
    setEditingCompany(null)
    setModalOpen(true)
    form.resetFields()
  }

  const handleDelete = (company: Company) => {
    ui.confirm({
      title: 'Excluir construtora',
      content: `Tem certeza que deseja excluir "${company.name}"?`,
      okText: 'Excluir',
      okType: 'danger',
      cancelText: 'Cancelar',
      onOk: async () => {
        try {
          await deleteCompany(company.id)
          ui.success('Construtora excluída com sucesso')
          const data = await getCompanies()
          setCompanies(data)
        } catch (e) {
          ui.error('Erro ao excluir construtora')
        }
      },
    })
  }

  return (
    <>
      {/* Cabeçalho similar ao das Comissões */}
      <Row justify="space-between" align="middle" style={{ marginBottom: 16 }}>
        <Col>
          <Title level={4}>Construtoras</Title>
        </Col>
      </Row>

      <Table<Company>
        rowKey="id"
        columns={columns(handleEdit, isAdmin, handleCompanyDetails, handleDelete)}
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
          <Form.Item name="isActive" label="Status" valuePropName="checked">
            <Switch checkedChildren="Ativo" unCheckedChildren="Inativo" />
          </Form.Item>
          <Form.Item name="websiteUrl" label="URL do Site (para Scraping)">
            <Input placeholder="https://www.construtora.com.br/empreendimentos" />
          </Form.Item>
          <Form.Item name="enableScraping" label="Habilitar Scraping" valuePropName="checked">
            <Switch checkedChildren="Habilitado" unCheckedChildren="Desabilitado" />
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
            { title: 'Status', dataIndex: 'isActive', key: 'isActive', render: (s: boolean) => <Tag color={s ? 'green' : 'red'}>{s ? 'Ativo' : 'Inativo'}</Tag> },
          ]}
        />
      </Modal>

      {isAdmin && (
        <FloatingActionButton
          label="Cadastrar Construtora"
          onClick={handleOpenModal}
          position="absolute"
          bottom={24}
          right={24}
        />
      )}
    </>
  )
}

export default CompaniesManagement
