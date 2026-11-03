import React, { useEffect, useState } from 'react'
import FloatingActionButton from '../../components/FloatingActionButton/FloatingActionButton'
import { formatBRL } from '../../common/helpers'
import { DataTable } from '../../components/management'
import {
  Table,
  Card,
  Tag,
  Button,
  Modal,
  Tooltip,
  Row,
  Col,
  Typography,
  Image,
  Descriptions,
  Spin,
  Empty,
  Select,
} from 'antd'
import { DeleteOutlined, UploadOutlined, MoreOutlined } from '@ant-design/icons'
import { getProperties, deleteProperty, Property, PropertyType, getPropertyTypeLabel, type PropertyImage } from '../../../services/propertyService'
import { getUnitsByPropertyId, Unit } from '../../../services/unitsService'
import { importUnitsFromPdf } from '../../../services/pdfImportService'
import { useAuth } from '../../../contexts/AuthContext'
import { ProfileType } from '../../../types/auth'
import { useThemeMode } from '../../../contexts/ThemeContext'
import PropertyForm from '../../components/modais/PropertyForm'
import ExpandableTable from '../../components/ExpandableTable/ExpandableTable'
import ImageCarousel from '../../components/ImageCarousel/ImageCarousel'
import { useUiFeedback } from '../../../hooks/useUiFeedback'
import dayjs from 'dayjs'
import 'dayjs/locale/pt-br'

dayjs.locale('pt-br')

const UNITS_PAGE_SIZE_OPTIONS = [15, 30, 50, 100]
const DEFAULT_UNITS_PAGE_SIZE = UNITS_PAGE_SIZE_OPTIONS[0]

type PropertyUnitsState = {
  data: Unit[]
  loading: boolean
  error?: string
  page: number
  pageSize: number
  total: number
}

const PropertiesManagement: React.FC = () => {
  const ui = useUiFeedback()
  const { user } = useAuth()
  const { mode } = useThemeMode()
  const isDark = mode === 'dark'
  const isAdmin = user?.profileType === ProfileType.ADMIN
  const [properties, setProperties] = useState<Property[]>([])
  const [loading, setLoading] = useState(false)
  const [modalOpen, setModalOpen] = useState(false)
  const [editingProp, setEditingProp] = useState<Property | null>(null)
  const [expandedRowKeys, setExpandedRowKeys] = useState<React.Key[]>([])
  const [unitsState, setUnitsState] = useState<Record<string, PropertyUnitsState>>({})
  const [unitsPageSize, setUnitsPageSize] = useState(DEFAULT_UNITS_PAGE_SIZE)
  const [unitsAccordionState, setUnitsAccordionState] = useState<Record<string, boolean>>({})
  const [unitsManualExpand, setUnitsManualExpand] = useState<Record<string, boolean>>({})
  const [propertyForImport, setPropertyForImport] = useState<Property | null>(null)
  const [pdfModalOpen, setPdfModalOpen] = useState(false)
  const [pdfFile, setPdfFile] = useState<File | null>(null)
  const [pdfUploading, setPdfUploading] = useState(false)
  const [pdfError, setPdfError] = useState<string | null>(null)
  const [carouselOpen, setCarouselOpen] = useState(false)
  const [carouselImages, setCarouselImages] = useState<PropertyImage[]>([])
  const [carouselInitialIndex, setCarouselInitialIndex] = useState(0)
  const [companyFilter, setCompanyFilter] = useState<string>()
  const [cityFilter, setCityFilter] = useState<string>()
  const [propertyTypeFilter, setPropertyTypeFilter] = useState<PropertyType>()
  const [pagination, setPagination] = useState({ current: 1, pageSize: 10 })

  const valueCellStyle: React.CSSProperties = {
    minWidth: 220,
    display: 'inline-block',
    whiteSpace: 'nowrap',
    overflowX: 'auto',
  }

  const descriptionContentStyle: React.CSSProperties = {
    maxHeight: 160,
    overflowY: 'auto',
    whiteSpace: 'pre-wrap',
  }

  useEffect(() => {
    const fetchAll = async () => {
      setLoading(true)
      try {
        const props = await getProperties()
        setProperties(props)
      } catch (e) {
        // Trate o erro conforme necessário
      } finally {
        setLoading(false)
      }
    }

    fetchAll()
  }, [])

  const fetchUnitsForProperty = async (propertyId: string, page = 1, pageSize = unitsPageSize) => {
    setUnitsState((prev) => ({
      ...prev,
      [propertyId]: {
        data: prev[propertyId]?.data ?? [],
        loading: true,
        error: undefined,
        page,
        pageSize,
        total: prev[propertyId]?.total ?? 0,
      },
    }))

    try {
      const pagedUnits = await getUnitsByPropertyId(propertyId, { page, pageSize })
      setUnitsState((prev) => ({
        ...prev,
        [propertyId]: {
          data: pagedUnits.rows,
          loading: false,
          error: undefined,
          page,
          pageSize,
          total: pagedUnits.rowCount,
        },
      }))
    } catch (error) {
      console.error('Erro ao carregar unidades do empreendimento:', error)
      setUnitsState((prev) => ({
        ...prev,
        [propertyId]: {
          data: prev[propertyId]?.data ?? [],
          loading: false,
          error: 'Não foi possível carregar as unidades deste empreendimento.',
          page,
          pageSize,
          total: prev[propertyId]?.total ?? 0,
        },
      }))
      ui.error('Erro ao carregar unidades do empreendimento')
    }
  }

  const handleExpandPropertyRow = (expanded: boolean, record: Property) => {
    if (expanded) {
      void fetchUnitsForProperty(record.id, 1, unitsPageSize)
    }
  }

  const handleUnitsPageChange = (propertyId: string, page: number) => {
    const pageSizeToUse = unitsState[propertyId]?.pageSize ?? unitsPageSize
    void fetchUnitsForProperty(propertyId, page, pageSizeToUse)
    if (unitsManualExpand[propertyId]) {
      setUnitsAccordionState((prev) => ({
        ...prev,
        [propertyId]: true,
      }))
    }
  }

  const handleUnitsPageSizeChange = (value: number) => {
    setUnitsPageSize(value)
    setUnitsState((prev) => {
      const updatedState: typeof prev = {}
      Object.keys(prev).forEach((key) => {
        updatedState[key] = {
          ...prev[key],
          page: 1,
          pageSize: value,
        }
      })
      return updatedState
    })

    expandedRowKeys.forEach((propertyId) => {
      void fetchUnitsForProperty(propertyId.toString(), 1, value)
    })
  }

  const unitColumns = [
    { title: 'Nº da Unidade', dataIndex: 'unitNumber', key: 'unitNumber' },
    { title: 'Tipo', dataIndex: 'type', key: 'type', render: (value: string | undefined) => value || '-' },
    {
      title: 'Área',
      dataIndex: 'area',
      key: 'area',
      render: (value: number | undefined) => (value != null ? `${value} m²` : '-'),
    },
    {
      title: 'Vagas',
      dataIndex: 'parkingSpots',
      key: 'parkingSpots',
      render: (value: number | undefined) => (value != null ? value : '-'),
    },
    {
      title: 'Preço',
      dataIndex: 'price',
      key: 'price',
      render: (value: number | undefined) => (value != null ? formatBRL(value) : '-'),
    },
    { title: 'Status', dataIndex: 'status', key: 'status', render: (value: string | undefined) => value || '-' },
  ]

  const handleOpenPdfModal = (property: Property) => {
    if (!isAdmin) {
      ui.error('Apenas administradores podem importar unidades via PDF.')
      return
    }

    if (!property.enablePdfUnitImport) {
      ui.error('A importação via PDF não está habilitada para este empreendimento.')
      return
    }

    setPropertyForImport(property)
    setPdfModalOpen(true)
    setPdfFile(null)
    setPdfError(null)
  }

  const handlePdfModalClose = () => {
    setPdfModalOpen(false)
    setPropertyForImport(null)
    setPdfFile(null)
    setPdfError(null)
  }

  const handlePdfFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0] ?? null
    if (file && file.type !== 'application/pdf' && !file.name.toLowerCase().endsWith('.pdf')) {
      setPdfError('Selecione um arquivo PDF válido.')
      setPdfFile(null)
      return
    }
    setPdfError(null)
    setPdfFile(file)
  }

  const handlePdfImport = async () => {
    if (!isAdmin) {
      ui.error('Apenas administradores podem importar unidades via PDF.')
      return
    }

    if (!propertyForImport)
      return

    if (!propertyForImport.enablePdfUnitImport) {
      ui.error('A importação via PDF não está habilitada para este empreendimento.')
      return
    }

    if (!pdfFile) {
      setPdfError('Selecione um arquivo PDF para importar.')
      return
    }

    const cnpj = propertyForImport.company?.cnpj
    if (!cnpj) {
      ui.error('Este empreendimento não possui CNPJ associado.')
      return
    }

    setPdfUploading(true)
    try {
      const result = await importUnitsFromPdf(cnpj, pdfFile)
      ui.success(`Importação concluída! ${result.extractedCount} unidades processadas.`)
      setPdfModalOpen(false)
      setPdfFile(null)
      setPdfError(null)
      await fetchUnitsForProperty(propertyForImport.id, 1, unitsPageSize)
    } catch (error: any) {
      const errorMessage = error?.response?.data?.error ?? 'Não foi possível importar o PDF.'
      ui.error(errorMessage)
    } finally {
      setPdfUploading(false)
    }
  }

  const renderUnitsSection = (property: Property) => {
    const propertyId = property.id
    const unitInfo = unitsState[propertyId]
    const shouldShowInitialLoading = !!unitInfo && unitInfo.loading && unitInfo.data.length === 0

    return (
      <div style={{ marginTop: 16 }}>
        <Row justify="space-between" align="middle" style={{ marginBottom: 8, gap: 12, flexWrap: 'wrap' }}>
          <Col>
            <Typography.Title level={5} style={{ margin: 0 }}>
              Unidades
            </Typography.Title>
          </Col>
          <Col>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
              <Typography.Text type="secondary">Itens por página:</Typography.Text>
              <Select
                size="small"
                value={unitsPageSize}
                onChange={handleUnitsPageSizeChange}
                options={UNITS_PAGE_SIZE_OPTIONS.map((value) => ({ label: value, value }))}
                style={{ width: 100 }}
              />
              {isAdmin && property.enablePdfUnitImport && (
                <Button
                  icon={<UploadOutlined />}
                  size="small"
                  onClick={() => handleOpenPdfModal(property)}
                  disabled={!property.company?.cnpj}
                >
                  Importar PDF
                </Button>
              )}
            </div>
          </Col>
        </Row>
        {!unitInfo ? (
          <Typography.Text type="secondary">Clique no empreendimento para carregar as unidades.</Typography.Text>
        ) : unitInfo.error ? (
          <Typography.Text type="danger">{unitInfo.error}</Typography.Text>
        ) : shouldShowInitialLoading ? (
          <div style={{ display: 'flex', justifyContent: 'center', padding: '16px 0' }}>
            <Spin />
          </div>
        ) : unitInfo.data.length ? (
          <ExpandableTable<Unit>
            dataSource={unitInfo.data}
            columns={unitColumns}
            rowKey="id"
            collapsedRows={3}
            overlayText="Ver mais"
            collapseText="Mostrar menos"
            expanded={unitsAccordionState[propertyId] ?? false}
            onExpandedChange={(isOpen) => {
              setUnitsAccordionState((prev) => ({
                ...prev,
                [propertyId]: isOpen,
              }))
              setUnitsManualExpand((prev) => ({
                ...prev,
                [propertyId]: isOpen,
              }))
            }}
            pagination={
              unitInfo.total > unitInfo.pageSize
                ? {
                    current: unitInfo.page,
                    pageSize: unitInfo.pageSize,
                    total: unitInfo.total,
                    showSizeChanger: false,
                  }
                : false
            }
            loading={unitInfo.loading}
            size="small"
            onChange={(paginationConfig) => {
              const nextPage = paginationConfig.current ?? 1
              if (nextPage !== unitInfo.page) {
                handleUnitsPageChange(propertyId, nextPage)
              }
            }}
          />
        ) : (
          <Empty description="Nenhuma unidade encontrada" />
        )}
      </div>
    )
  }

  const handleEdit = (prop: Property) => {
    setEditingProp(prop)
    setModalOpen(true)
  }

  const handleOpenModal = () => {
    setEditingProp(null)
    setModalOpen(true)
  }

  const handlePropertySaved = async (prop: Property) => {
    try {
      const props = await getProperties()
      setProperties(props)
    } catch (e) {
      console.error('Erro ao recarregar empreendimentos:', e)
    }
    setModalOpen(false)
    setEditingProp(null)
  }

  const companyOptions = Array.from(
    new Map(
      properties
        .filter((property) => property.company?.id && property.company.name)
        .map((property) => [property.company!.id, property.company!.name]),
    ).entries(),
  )
    .map(([value, label]) => ({ value, label }))
    .sort((a, b) => a.label.localeCompare(b.label, 'pt-BR'))

  const cityOptions = Array.from(
    new Set(properties.map((property) => property.city?.trim()).filter((city): city is string => Boolean(city))),
  )
    .sort((a, b) => a.localeCompare(b, 'pt-BR'))
    .map((city) => ({ value: city, label: city }))

  const propertyTypeOptions = Object.values(PropertyType)
    .filter((value): value is PropertyType => typeof value === 'number')
    .map((value) => ({ value, label: getPropertyTypeLabel(value) }))

  const filteredProperties = properties.filter((property) => (
    (!companyFilter || property.company?.id === companyFilter) &&
    (!cityFilter || property.city?.trim() === cityFilter) &&
    (propertyTypeFilter === undefined || property.propertyType === propertyTypeFilter)
  ))

  const handleImagesUpdated = (propertyId: string, images?: PropertyImage[]) => {
    if (!images) return
    setProperties((prev) => prev.map((property) => (property.id === propertyId ? { ...property, images } : property)))
    setEditingProp((prev) => (prev && prev.id === propertyId ? { ...prev, images } : prev))
  }

  const handleOpenCarousel = (images: PropertyImage[], index: number) => {
    setCarouselImages(images)
    setCarouselInitialIndex(index)
    setCarouselOpen(true)
  }

  const handleDelete = (prop: Property) => {
    ui.confirm({
      title: 'Excluir empreendimento',
      content: `Tem certeza que deseja excluir "${prop.name}"?`,
      okText: 'Excluir',
      okType: 'danger',
      cancelText: 'Cancelar',
      onOk: async () => {
        try {
          await deleteProperty(prop.id)
          ui.success('Empreendimento excluído com sucesso')
          const propsList = await getProperties()
          setProperties(propsList)
        } catch (e) {
          ui.error('Erro ao excluir empreendimento')
        }
      },
    })
  }

  const columns = (onEdit: (prop: Property) => void, onDelete: (prop: Property) => void, isAdmin: boolean) => {
    const baseColumns = [
      {
        title: 'Imagem',
        dataIndex: 'images',
        key: 'image',
        width: 80,
        render: (images: any[]) => {
          const sortedImages = images ? [...images].sort((a, b) => a.sortOrder - b.sortOrder) : []
          const firstImage = sortedImages[0]
          return firstImage ? (
            <Image
              src={firstImage.url}
              alt={firstImage.name || 'Imagem'}
              width={60}
              height={60}
              style={{ objectFit: 'cover', borderRadius: 4 }}
            />
          ) : (
            <div
              style={{
                width: 60,
                height: 60,
                background: isDark ? 'rgba(255,255,255,0.05)' : '#f0f0f0',
                borderRadius: 4,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                fontSize: 11,
                color: isDark ? '#6B7599' : '#999',
                border: isDark ? '1px solid rgba(255,255,255,0.06)' : '1px solid #e0e0e0',
              }}
            >
              Sem foto
            </div>
          )
        },
      },
      { title: 'Nome', dataIndex: 'name', key: 'name' },
      {
        title: 'Tipologias',
        dataIndex: 'typologies',
        key: 'typologies',
        render: (typologies: any[]) => {
          if (!typologies || typologies.length === 0) return '-'
          return (
            typologies
              .slice(0, 2)
              .map((t: any) => t.name)
              .join(', ') + (typologies.length > 2 ? ` (+${typologies.length - 2})` : '')
          )
        },
      },
      {
        title: 'Tipo',
        dataIndex: 'propertyType',
        key: 'propertyType',
        render: (type: number) => getPropertyTypeLabel(type),
      },
      {
        title: 'Construtora',
        dataIndex: ['company', 'name'],
        key: 'company',
        render: (_: any, record: Property) => record.company?.name || '-',
      },
      {
        title: 'Status',
        dataIndex: 'isActive',
        key: 'isActive',
        render(isActive: boolean) {
          return <Tag color={isActive ? 'green' : 'red'}>{isActive ? 'Ativo' : 'Inativo'}</Tag>
        },
      },
    ]
    if (isAdmin) {
      baseColumns.push({
        title: 'Ações',
        key: 'actions',
        render: (_: any, record: Property) => (
          <Button
            type="text"
            icon={<MoreOutlined />}
            onClick={() => onEdit(record)}
            aria-label="Gerenciar Empreendimento"
          />
        ),
      } as any)
    }
    return baseColumns
  }

  return (
    <>
      <Card
        size="small"
        style={{ marginBottom: 16 }}
        styles={{ body: { padding: 12 } }}
      >
        <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap' }}>
          <Select
            allowClear
            showSearch
            optionFilterProp="label"
            placeholder="Construtora"
            value={companyFilter}
            options={companyOptions}
            onChange={(value) => { setCompanyFilter(value); setPagination((prev) => ({ ...prev, current: 1 })) }}
            style={{ width: 220 }}
          />
          <Select
            allowClear
            showSearch
            optionFilterProp="label"
            placeholder="Cidade"
            value={cityFilter}
            options={cityOptions}
            onChange={(value) => { setCityFilter(value); setPagination((prev) => ({ ...prev, current: 1 })) }}
            style={{ width: 220 }}
          />
          <Select
            allowClear
            placeholder="Tipo"
            value={propertyTypeFilter}
            options={propertyTypeOptions}
            onChange={(value) => { setPropertyTypeFilter(value); setPagination((prev) => ({ ...prev, current: 1 })) }}
            style={{ width: 220 }}
          />
        </div>
      </Card>
      <DataTable<Property>
        rowKey="id"
        columns={columns(handleEdit, handleDelete, isAdmin)}
        dataSource={filteredProperties}
        loading={loading}
        locale={{ emptyText: loading ? undefined : 'Nenhum empreendimento encontrado com os filtros selecionados' }}
        pagination={{
          current: pagination.current,
          pageSize: pagination.pageSize,
          showSizeChanger: true,
          pageSizeOptions: ['10', '20', '50'],
          onChange: (current, pageSize) => setPagination({ current, pageSize }),
        }}
        onRow={(record) => ({
          onDoubleClick: () => {
            const key = record.id as React.Key
            const isExpanded = expandedRowKeys.includes(key)
            if (isExpanded) {
              setExpandedRowKeys((prev) => prev.filter((k) => k !== key))
            } else {
              setExpandedRowKeys((prev) => [...prev, key])
              void fetchUnitsForProperty(record.id, 1, unitsPageSize)
            }
          },
          style: { cursor: 'pointer' },
        })}
        expandable={{
          expandedRowKeys,
          onExpandedRowsChange: (keys) => setExpandedRowKeys(keys as React.Key[]),
          onExpand: handleExpandPropertyRow,
          expandedRowRender: (record: Property) => (
            <div style={{ padding: 16 }}>
              <Descriptions title="Detalhes do Empreendimento" bordered column={2} size="small">
                <Descriptions.Item label="Título">
                  <div style={valueCellStyle}>{record.title || '-'}</div>
                </Descriptions.Item>
                <Descriptions.Item label="Descrição">
                  <div style={descriptionContentStyle}>{record.description || '-'}</div>
                </Descriptions.Item>
                <Descriptions.Item label="Cidade">
                  <div style={valueCellStyle}>{record.city || '-'}</div>
                </Descriptions.Item>
                <Descriptions.Item label="Estado">
                  <div style={valueCellStyle}>{record.state || '-'}</div>
                </Descriptions.Item>
                <Descriptions.Item label="Bairro">
                  <div style={valueCellStyle}>{record.neighborhood || '-'}</div>
                </Descriptions.Item>
                <Descriptions.Item label="Endereço">
                  <div style={valueCellStyle}>{record.addressLine || '-'}</div>
                </Descriptions.Item>
                <Descriptions.Item label="CEP">
                  <div style={valueCellStyle}>{record.zipCode || '-'}</div>
                </Descriptions.Item>
                <Descriptions.Item label="Área Construída">
                  <div style={valueCellStyle}>{record.builtArea ? `${record.builtArea} m²` : '-'}</div>
                </Descriptions.Item>
                <Descriptions.Item label="Área Privativa"> 
                  <div style={valueCellStyle}>{record.privateArea ? `${record.privateArea} m²` : '-'}</div>
                </Descriptions.Item>
                <Descriptions.Item label="Unidades Disponíveis">
                  <div style={valueCellStyle}>{record.availableUnits || '-'}</div>
                </Descriptions.Item>
                <Descriptions.Item label="Previsão de Entrega">
                  <div style={valueCellStyle}>{record.deliveryForecast ? dayjs(record.deliveryForecast).format('DD/MM/YYYY') : '-'}</div>
                </Descriptions.Item>
                <Descriptions.Item label="Estágio da Construção">
                  <div style={valueCellStyle}>{record.constructionStage || '-'}</div>
                </Descriptions.Item>
              </Descriptions>

              {record.typologies && record.typologies.length > 0 && (
                <div style={{ marginTop: 16 }}>
                  <Typography.Title level={5}>Tipologias</Typography.Title>
                  <Table
                    dataSource={record.typologies}
                    rowKey="id"
                    pagination={false}
                    size="small"
                    columns={[
                      { title: 'Nome', dataIndex: 'name', key: 'name' },
                      { title: 'Especificações', dataIndex: 'specifications', key: 'specifications' },
                    ]}
                  />
                </div>
              )}

              {record.images && record.images.length > 0 && (
                <div style={{ marginTop: 16 }}>
                  <Typography.Title level={5}>Imagens</Typography.Title>
                  <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                    {[...record.images].sort((a, b) => a.sortOrder - b.sortOrder).map((img: any, idx: number) => (
                      <img
                        key={img.id}
                        src={img.url}
                        alt={img.name || 'Imagem'}
                        width={100}
                        height={100}
                        style={{ objectFit: 'cover', borderRadius: 4, cursor: 'pointer' }}
                        onClick={() => handleOpenCarousel(record.images!, idx)}
                      />
                    ))}
                  </div>
                </div>
              )}

              {record.features && record.features.length > 0 && (
                <div style={{ marginTop: 16 }}>
                  <Typography.Title level={5}>Características</Typography.Title>
                  <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                    {record.features.map((feature: any) => (
                      <Tag key={feature.id} color="blue">
                        {feature.name}
                      </Tag>
                    ))}
                  </div>
                </div>
              )}

              {renderUnitsSection(record)}
            </div>
          ),
        }}
      />

      <PropertyForm
        open={modalOpen}
        onCancel={() => {
          setModalOpen(false)
          setEditingProp(null)
        }}
        initialValues={editingProp ?? undefined}
        onSaved={handlePropertySaved}
        onImagesUpdated={handleImagesUpdated}
        onDeleted={async () => {
          const props = await getProperties()
          setProperties(props)
        }}
      />

      <Modal
        title={propertyForImport ? `Importar unidades via PDF - ${propertyForImport.name}` : 'Importar unidades via PDF'}
        open={pdfModalOpen}
        onCancel={handlePdfModalClose}
        onOk={handlePdfImport}
        okText="Importar"
        cancelText="Cancelar"
        confirmLoading={pdfUploading}
      >
        <Typography.Paragraph>
          Faça upload de um arquivo PDF com a tabela de preços para carregar as unidades deste empreendimento.
        </Typography.Paragraph>
        <input type="file" accept="application/pdf" onChange={handlePdfFileChange} />
        {pdfFile && (
          <Typography.Paragraph style={{ marginTop: 8 }}>
            Arquivo selecionado: <strong>{pdfFile.name}</strong>
          </Typography.Paragraph>
        )}
        {pdfError && (
          <Typography.Text type="danger" style={{ display: 'block', marginTop: 8 }}>
            {pdfError}
          </Typography.Text>
        )}
        {propertyForImport && !propertyForImport.company?.cnpj && (
          <Typography.Text type="secondary" style={{ display: 'block', marginTop: 8 }}>
            Este empreendimento não possui CNPJ vinculado. Associe uma construtora para habilitar a importação.
          </Typography.Text>
        )}
      </Modal>

      {carouselOpen && (
        <ImageCarousel
          images={carouselImages}
          initialIndex={carouselInitialIndex}
          open={carouselOpen}
          onClose={() => setCarouselOpen(false)}
        />
      )}

      {isAdmin && (
        <FloatingActionButton
          label="Cadastrar Empreendimento"
          onClick={handleOpenModal}
          position="absolute"
          bottom={24}
          right={24}
        />
      )}
    </>
  )
}

export default PropertiesManagement
