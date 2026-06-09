import React, { useCallback, useEffect, useRef, useState } from 'react'
import {
  Modal,
  Form,
  Input,
  Button,
  Select,
  Segmented,
  DatePicker,
  InputNumber,
  Row,
  Col,
  Divider,
  Spin,
  Typography,
  Alert,
  Space,
} from 'antd'
import { LoadingOutlined, PictureOutlined, AppstoreOutlined } from '@ant-design/icons'
import dayjs from 'dayjs'
import 'dayjs/locale/pt-br'
import type { Property, PropertyImage } from '../../../services/propertyService'
import { createProperty, updateProperty, deleteProperty } from '../../../services/propertyService'
import { addTypology, updateTypology, deleteTypology } from '../../../services/typologyService'
import { getCompanies, type Company } from '../../../services/companyService'
import { useStates } from '../../../hooks/useStates'
import { useCities } from '../../../hooks/useCities'
import { useCepLookup } from '../../../hooks/useCepLookup'
import { formatCnpjInput, formatCepInput, normalizeCep } from '../../common/helpers'
import {
  propertyTypeOptions,
  mapInitialFormValues,
  mapFormValuesToPayload,
  buildCreatePayload,
  mapTypologyItemsToInput,
  type PropertyFormValues,
  type TypologyFormItem,
} from './_propertyFormShared'
import TypologiesSection from '../TypologiesSection/TypologiesSection'
import PropertyImageGallery, { type StagedFile } from '../PropertyImageGallery/PropertyImageGallery'
import { bulkUploadPropertyImages } from '../../../services/imageService'
import FloatingActionButton from '../FloatingActionButton/FloatingActionButton'
import { useThemeMode } from '../../../contexts/ThemeContext'
import { useUiFeedback } from '../../../hooks/useUiFeedback'

dayjs.locale('pt-br')

const { Text } = Typography

interface Props {
  open: boolean
  onCancel: () => void
  onSaved?: (property: Property) => void
  onDeleted?: () => void
  initialValues?: Partial<Property>
  onImagesUpdated?: (propertyId: string, images?: PropertyImage[]) => void
}

const renderSectionLabel = (label: React.ReactNode, color: string) => (
  <Text
    style={{
      fontSize: 11,
      fontWeight: 700,
      letterSpacing: '0.08em',
      textTransform: 'uppercase',
      color,
    }}
  >
    {label}
  </Text>
)

const scrollableTextAreaStyle: React.CSSProperties = {
  maxHeight: 200,
  overflowY: 'auto',
}

const PropertyFormScrollable: React.FC<Props> = ({ open, onCancel, onSaved, onDeleted, initialValues, onImagesUpdated }) => {
  const ui = useUiFeedback()
  const { mode } = useThemeMode()
  const isDark = mode === 'dark'
  const sectionColor = isDark ? '#6B7599' : '#8693b1'
  const [form] = Form.useForm<PropertyFormValues>()
  const [companies, setCompanies] = useState<Company[]>([])
  const [loading, setLoading] = useState(false)
  const [stagedFiles, setStagedFiles] = useState<StagedFile[]>([])
  const [selectedUF, setSelectedUF] = useState<string | undefined>(undefined)
  const [typologies, setTypologies] = useState<TypologyFormItem[]>([{ name: '', specifications: '' }])
  const originalTypologiesRef = useRef<TypologyFormItem[]>([])
  const baselineValuesRef = useRef<PropertyFormValues | null>(null)
  const initialImagesRef = useRef<PropertyImage[]>([])
  const [hasPropertyChanges, setHasPropertyChanges] = useState(false)
  const [hasImageUpdates, setHasImageUpdates] = useState(false)

  const isEditing = Boolean(initialValues?.id)
  const { states, statesLoading } = useStates()
  const { cities, citiesLoading } = useCities(selectedUF)
  const { lookupCep, cepLoading, cepError } = useCepLookup()

  useEffect(() => {
    if (!open) return
    form.resetFields()
    setStagedFiles([])
    const mapped = mapInitialFormValues(initialValues)
    form.setFieldsValue(mapped)
    baselineValuesRef.current = mapped
    setHasPropertyChanges(false)
    setHasImageUpdates(false)
    setSelectedUF(mapped.state ?? undefined)
    const existingTypologies = mapped.typologies ?? []
    const initial = existingTypologies.length > 0
      ? [...existingTypologies, { name: '', specifications: '' }]
      : [{ name: '', specifications: '' }]
    setTypologies(initial)
    originalTypologiesRef.current = existingTypologies
    const startingImages = initialValues?.images ?? []
    initialImagesRef.current = startingImages.map((img) => ({ ...img }))
    const fetchCompanies = async () => {
      try {
        const comps = await getCompanies()
        setCompanies(comps)
      } catch {
        // silent
      }
    }
    void fetchCompanies()
  }, [open, initialValues?.id])

  const haveTypologiesChanged = useCallback(() => {
    const initialSanitized = sanitizeTypologyList(originalTypologiesRef.current)
    const currentSanitized = sanitizeTypologyList(typologies)
    if (initialSanitized.length !== currentSanitized.length) return true
    for (let i = 0; i < initialSanitized.length; i += 1) {
      if (JSON.stringify(initialSanitized[i]) !== JSON.stringify(currentSanitized[i])) {
        return true
      }
    }
    return false
  }, [typologies])

  const evaluatePropertyChanges = useCallback(() => {
    if (!isEditing) {
      setHasPropertyChanges(false)
      return
    }
    const baseline = baselineValuesRef.current
    if (!baseline) {
      setHasPropertyChanges(false)
      return
    }
    const currentValues = form.getFieldsValue()
    const fieldsChanged = trackedPropertyFields.some((field) => {
      const currentValue = normalizeFieldValue(field, currentValues[field])
      const baselineValue = normalizeFieldValue(field, baseline[field])
      return currentValue !== baselineValue
    })
    const typologyChanged = haveTypologiesChanged()
    setHasPropertyChanges(fieldsChanged || typologyChanged)
  }, [form, haveTypologiesChanged, isEditing])

  const handleValuesChange = useCallback(() => {
    evaluatePropertyChanges()
  }, [evaluatePropertyChanges])

  useEffect(() => {
    evaluatePropertyChanges()
  }, [evaluatePropertyChanges])

  const handleCepBlur = async () => {
    const cepRaw: string = form.getFieldValue('cep') ?? ''
    if (normalizeCep(cepRaw).length !== 8) return
    const result = await lookupCep(cepRaw)
    if (!result) return
    setSelectedUF(result.uf)
    form.setFieldsValue({
      state: result.uf,
      city: result.localidade,
      neighborhood: result.bairro || form.getFieldValue('neighborhood'),
      addressLine: result.logradouro || form.getFieldValue('addressLine'),
      zipCode: result.cep.replace('-', ''),
    })
  }

  const handleStateChange = (uf: string) => {
    setSelectedUF(uf)
    form.setFieldsValue({ city: undefined })
  }

  const syncTypologiesOnEdit = async (propertyId: string) => {
    const original = originalTypologiesRef.current
    const currentWithName = typologies.filter((t) => t.name?.trim())
    const currentIds = new Set(currentWithName.map((t) => t.id).filter(Boolean) as string[])

    const toDelete = original.filter((t) => t.id && !currentIds.has(t.id))
    const toAdd = currentWithName.filter((t) => !t.id)
    const toUpdate = currentWithName.filter((t) => {
      if (!t.id) return false
      const orig = original.find((o) => o.id === t.id)
      if (!orig) return false
      return hasTypologyChanged(orig, t)
    })

    for (const t of toDelete) {
      await deleteTypology(propertyId, t.id!)
    }
    for (const t of toAdd) {
      const [input] = mapTypologyItemsToInput([t])
      if (input) await addTypology(propertyId, input)
    }
    for (const t of toUpdate) {
      const [input] = mapTypologyItemsToInput([t])
      if (input) await updateTypology(propertyId, t.id!, input)
    }
  }

  const handleFinish = async (values: PropertyFormValues) => {
    setLoading(true)
    try {
      const base = mapFormValuesToPayload(values, initialValues)
      if (isEditing && initialValues?.id) {
        const updated = await updateProperty(initialValues.id, base)
        try {
          await syncTypologiesOnEdit(initialValues.id)
        } catch {
          ui.warning('Empreendimento salvo, mas houve erro ao sincronizar tipologias.')
        }
        ui.success('Empreendimento atualizado com sucesso!')
        onSaved?.(updated as Property)
        onCancel()
      } else {
        const created = await createProperty(buildCreatePayload(base, typologies))
        if (created?.id) {
          // Upload staged images after property creation
          if (stagedFiles.length > 0) {
            try {
              const files = stagedFiles.map(f => f.file)
              await bulkUploadPropertyImages(created.id, files)
              ui.success('Imagens enviadas com sucesso!')
            } catch {
              ui.warning('Algumas imagens não puderam ser enviadas.')
            }
          }
          ui.success('Empreendimento cadastrado com sucesso!')
          onSaved?.(created)
          onCancel()
        } else {
          ui.error('Erro ao cadastrar empreendimento')
        }
      }
    } catch {
      ui.error('Erro ao salvar empreendimento')
    } finally {
      setLoading(false)
    }
  }

  const handleImagesChange = useCallback((updated: PropertyImage[]) => {
    if (!isEditing || !initialValues?.id) return
    setHasImageUpdates(haveImagesChanged(initialImagesRef.current, updated))
    onImagesUpdated?.(initialValues.id, updated)
  }, [initialValues?.id, isEditing, onImagesUpdated])

  const handleDelete = useCallback(async () => {
    if (!initialValues?.id) return

    ui.confirm({
      title: 'Excluir Empreendimento',
      content: (
        <div>
          <p>Este empreendimento e todos os dados vinculados serão permanentemente removidos do sistema.</p>
          <p style={{ marginTop: 8, fontWeight: 500 }}>Isso inclui:</p>
          <ul style={{ marginTop: 4, paddingLeft: 20 }}>
            <li>Todas as unidades do empreendimento</li>
            <li>Imagens e arquivos de armazenamento</li>
            <li>Tipologias configuradas</li>
          </ul>
          <p style={{ marginTop: 12, color: '#ff4d4f', fontWeight: 500 }}>
            Esta ação não pode ser desfeita.
          </p>
        </div>
      ),
      okText: 'Excluir Permanentemente',
      okType: 'danger',
      cancelText: 'Cancelar',
      onOk: async () => {
        try {
          if (!initialValues?.id) return
          await deleteProperty(initialValues.id)
          ui.success('Empreendimento excluído com sucesso')
          onDeleted?.()
          onCancel()
        } catch (error: unknown) {
          const errorMessage =
            (typeof error === 'object' && error !== null && 'response' in error
              ? (error as { response?: { data?: { message?: string } } }).response?.data?.message
              : undefined)
            || (typeof error === 'object' && error !== null && 'message' in error
              ? (error as { message?: string }).message
              : undefined)
            || 'Erro ao excluir empreendimento'
          if (errorMessage.includes('registros financeiros') || errorMessage.includes('comissões')) {
            ui.error('Este empreendimento não pode ser excluído porque existem registros financeiros vinculados. Desative o empreendimento em vez de excluí-lo.')
          } else {
            ui.error(errorMessage)
          }
        }
      },
    })
  }, [initialValues?.id, ui, onCancel, onDeleted])

  const modalPrimaryAction = (() => {
    if (isEditing) {
      if (hasPropertyChanges) {
        return { disabled: loading, handler: () => form.submit() }
      }
      if (hasImageUpdates) {
        return { disabled: false, handler: onCancel }
      }
      return { disabled: true, handler: undefined }
    }
    return { disabled: loading, handler: () => form.submit() }
  })()

  const modalTitle = (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
      <span style={{ fontSize: 16, fontWeight: 700, letterSpacing: '0.04em', textTransform: 'uppercase' }}>
        {isEditing ? 'Editar Empreendimento' : 'Cadastrar Empreendimento'}
      </span>
      <Text style={{ fontSize: 11, fontWeight: 500, letterSpacing: '0.06em', textTransform: 'uppercase', color: isDark ? '#9da8c8' : '#6b7280' }}>
        {isEditing ? 'Atualize os dados' : 'Preencha os dados do novo empreendimento'}
      </Text>
    </div>
  )

  const footer = (
    <div style={{ width: '100%', display: 'flex', flexDirection: 'column', gap: 8 }}>
      <Space style={{ width: '100%', justifyContent: 'space-between' }}>
        <Button onClick={onCancel} disabled={loading} size="large">
          Cancelar
        </Button>
        <FloatingActionButton
          label="Salvar"
          icon={null}
          alwaysShowLabel
          onClick={modalPrimaryAction.handler ?? (() => {})}
          disabled={modalPrimaryAction.disabled}
          loading={loading}
          variant="inline"
          style={{ position: 'relative' }}
        />
      </Space>
    </div>
  )

  return (
    <Modal
      title={modalTitle}
      open={open}
      onCancel={onCancel}
      footer={footer}
      confirmLoading={loading}
      destroyOnClose
      width={780}
      styles={{
        content: {
          background: isDark ? '#0D1126' : '#f9fafc',
          border: isDark ? '1px solid rgba(255,255,255,0.08)' : '1px solid rgba(15,23,42,0.08)',
          boxShadow: isDark ? '0 20px 60px rgba(0,0,0,0.65)' : '0 25px 80px rgba(15,23,42,0.25)',
          borderRadius: 20,
        },
        body: { maxHeight: '70vh', overflowY: 'auto', paddingRight: 8 },
      }}
    >
      <Form
        form={form}
        layout="vertical"
        onFinish={handleFinish}
        onValuesChange={handleValuesChange}
        style={{ marginTop: 8 }}
      >
        <Divider orientation="left" orientationMargin={0}>
          {renderSectionLabel('Informações Básicas', sectionColor)}
        </Divider>

        <Row gutter={16}>
          <Col xs={24} md={12} lg={8}>
            <Form.Item name="name" label="Nome" rules={[{ required: true, message: 'Informe o nome' }]}>
              <Input placeholder="Ex: Residencial Aurora" />
            </Form.Item>
          </Col>
          <Col xs={24} md={12} lg={8}>
            <Form.Item name="companyId" label="Construtora" rules={[{ required: true, message: 'Selecione a construtora' }]}>
              <Select
                placeholder="Selecione"
                options={companies.map((c) => ({ value: c.id, label: c.name }))}
                showSearch
                optionFilterProp="label"
              />
            </Form.Item>
          </Col>
          <Col xs={24} md={12} lg={8}>
            <Form.Item name="propertyType" label="Tipo" rules={[{ required: true, message: 'Selecione o tipo' }]}>
              <Select placeholder="Selecione" options={propertyTypeOptions} />
            </Form.Item>
          </Col>
        </Row>

        <Row gutter={16}>
          <Col xs={24} md={12} lg={8}>
            <Form.Item name="title" label="Título">
              <Input placeholder="Ex: Aurora Residence" />
            </Form.Item>
          </Col>
          <Col xs={24} md={12} lg={8}>
            <Form.Item
              name="externalPropertyId"
              label="CNPJ"
              normalize={formatCnpjInput}
            >
              <Input placeholder="00.000.000/0000-00" inputMode="numeric" maxLength={18} />
            </Form.Item>
          </Col>
        </Row>

        <Form.Item name="description" label="Descrição">
          <Input.TextArea
            rows={3}
            autoSize={{ minRows: 3, maxRows: 8 }}
            style={scrollableTextAreaStyle}
            placeholder="Descrição do empreendimento..."
          />
        </Form.Item>

        <Divider orientation="left" orientationMargin={0}>
          {renderSectionLabel('Status do Empreendimento', sectionColor)}
        </Divider>

        <Row gutter={16}>
          <Col xs={24} md={12} lg={8}>
            <Form.Item
              name="isActive"
              label="Status"
              normalize={(value) => value === 'active'}
              getValueProps={(value) => ({ value: value === false ? 'inactive' : 'active' })}
            >
              <Segmented
                block
                options={[
                  { label: 'Ativo', value: 'active' },
                  { label: 'Inativo', value: 'inactive' },
                ]}
              />
            </Form.Item>
          </Col>
        </Row>

        <Divider orientation="left" orientationMargin={0}>
          {renderSectionLabel('Localização', sectionColor)}
        </Divider>

        <Row gutter={16}>
          <Col xs={24} md={8} lg={6}>
            <Form.Item
              name="cep"
              label={
                <span>
                  CEP{' '}
                  {cepLoading && <Spin indicator={<LoadingOutlined style={{ fontSize: 12 }} />} />}
                </span>
              }
              normalize={formatCepInput}
              validateStatus={cepError ? 'error' : undefined}
              help={cepError ?? undefined}
            >
              <Input
                placeholder="00000-000"
                inputMode="numeric"
                maxLength={9}
                onBlur={handleCepBlur}
              />
            </Form.Item>
          </Col>
          <Col xs={24} md={8} lg={6}>
            <Form.Item name="state" label="Estado">
              <Select
                placeholder="UF"
                showSearch
                loading={statesLoading}
                optionFilterProp="label"
                onChange={handleStateChange}
                options={states.map((s) => ({ value: s.sigla, label: `${s.sigla} – ${s.nome}` }))}
              />
            </Form.Item>
          </Col>
          <Col xs={24} md={8} lg={12}>
            <Form.Item name="city" label="Cidade">
              <Select
                placeholder={selectedUF ? 'Selecione a cidade' : 'Selecione o estado primeiro'}
                showSearch
                loading={citiesLoading}
                disabled={!selectedUF}
                optionFilterProp="label"
                options={cities.map((c) => ({ value: c.nome, label: c.nome }))}
              />
            </Form.Item>
          </Col>
        </Row>

        <Row gutter={16}>
          <Col xs={24} md={12} lg={8}>
            <Form.Item name="neighborhood" label="Bairro">
              <Input placeholder="Ex: Centro" />
            </Form.Item>
          </Col>
          <Col xs={24} md={12} lg={12}>
            <Form.Item name="addressLine" label="Logradouro">
              <Input placeholder="Ex: Rua das Flores" />
            </Form.Item>
          </Col>
        </Row>

        <Row gutter={16}>
          <Col xs={24} md={12} lg={8}>
            <Form.Item name="latitude" label="Latitude">
              <InputNumber style={{ width: '100%' }} step={0.000001} placeholder="-23.550520" />
            </Form.Item>
          </Col>
          <Col xs={24} md={12} lg={8}>
            <Form.Item name="longitude" label="Longitude">
              <InputNumber style={{ width: '100%' }} step={0.000001} placeholder="-46.633308" />
            </Form.Item>
          </Col>
        </Row>

        <Divider orientation="left" orientationMargin={0}>
          {renderSectionLabel('Detalhes do Empreendimento', sectionColor)}
        </Divider>

        <Row gutter={16}>
          <Col xs={24} md={12} lg={8}>
            <Form.Item name="constructionStage" label="Estágio da Construção">
              <Input placeholder="Ex: Lançamento" />
            </Form.Item>
          </Col>
          <Col xs={24} md={12} lg={8}>
            <Form.Item name="deliveryForecast" label="Previsão de Entrega">
              <DatePicker format="DD/MM/YYYY" style={{ width: '100%' }} placeholder="dd/mm/aaaa" />
            </Form.Item>
          </Col>
          <Col xs={24} md={12} lg={8}>
            <Form.Item name="availableUnits" label="Unidades Disponíveis">
              <InputNumber min={0} style={{ width: '100%' }} placeholder="0" />
            </Form.Item>
          </Col>
        </Row>

        <Row gutter={16}>
          <Col xs={24} md={12} lg={8}>
            <Form.Item name="builtArea" label="Área Construída (m²)">
              <InputNumber min={0} style={{ width: '100%' }} placeholder="0" />
            </Form.Item>
          </Col>
          <Col xs={24} md={12} lg={8}>
            <Form.Item name="privateArea" label="Área Privativa (m²)">
              <InputNumber min={0} style={{ width: '100%' }} placeholder="0" />
            </Form.Item>
          </Col>
        </Row>

        <Divider orientation="left" orientationMargin={0}>
          {renderSectionLabel(<><PictureOutlined /> Imagens</>, sectionColor)}
        </Divider>

        <PropertyImageGallery
          propertyId={isEditing ? initialValues?.id : undefined}
          initialImages={initialValues?.images}
          stagedFiles={stagedFiles}
          onStagedFilesChange={setStagedFiles}
          onImagesChange={handleImagesChange}
          disabled={loading}
        />

        <Divider orientation="left" orientationMargin={0}>
          {renderSectionLabel(<><AppstoreOutlined /> Tipologias</>, sectionColor)}
        </Divider>

        <TypologiesSection
          items={typologies}
          onChange={setTypologies}
          disabled={loading}
        />

        <Divider orientation="left" orientationMargin={0}>
          {renderSectionLabel('Configurações de Importação', sectionColor)}
        </Divider>

        <Row gutter={16}>
          <Col xs={24} md={12} lg={8}>
            <Form.Item
              name="enablePdfUnitImport"
              label="Origem dos Dados"
              tooltip="Define como as unidades deste empreendimento serão importadas"
              normalize={(value) => value === 'pdf'}
              getValueProps={(value) => ({ value: value ? 'pdf' : 'manual' })}
            >
              <Segmented
                block
                options={[
                  { label: 'Manual', value: 'manual' },
                  { label: 'PDF', value: 'pdf' },
                ]}
              />
            </Form.Item>
          </Col>
        </Row>

        {isEditing && (
          <>
            <Divider orientation="left" orientationMargin={0}>
              {renderSectionLabel('Ações Avançadas', sectionColor)}
            </Divider>

            <Button
              danger
              type="text"
              size="small"
              onClick={handleDelete}
              disabled={loading}
              style={{ paddingInline: 0, marginBottom: 12 }}
            >
              Excluir Empreendimento
            </Button>
          </>
        )}

        {cepError && (
          <Alert message={cepError} type="warning" showIcon style={{ marginBottom: 12 }} />
        )}
      </Form>
    </Modal>
  )
}
const trackedPropertyFields: (keyof PropertyFormValues)[] = [
  'companyId',
  'propertyType',
  'enablePdfUnitImport',
  'name',
  'title',
  'externalPropertyId',
  'description',
  'constructionStage',
  'deliveryForecast',
  'availableUnits',
  'cep',
  'state',
  'city',
  'neighborhood',
  'addressLine',
  'zipCode',
  'latitude',
  'longitude',
  'builtArea',
  'privateArea',
  'isActive',
]

const stringFields = new Set<keyof PropertyFormValues>([
  'companyId',
  'name',
  'title',
  'externalPropertyId',
  'description',
  'constructionStage',
  'cep',
  'state',
  'city',
  'neighborhood',
  'addressLine',
  'zipCode',
])

const numberFields = new Set<keyof PropertyFormValues>([
  'propertyType',
  'availableUnits',
  'latitude',
  'longitude',
  'builtArea',
  'privateArea',
])

const booleanFields = new Set<keyof PropertyFormValues>([
  'enablePdfUnitImport',
  'isActive',
])

const dateFields = new Set<keyof PropertyFormValues>(['deliveryForecast'])

const normalizeFieldValue = (field: keyof PropertyFormValues, value: PropertyFormValues[keyof PropertyFormValues]) => {
  if (dateFields.has(field)) {
    if (!value) return null
    if (dayjs.isDayjs(value)) {
      return value.startOf('day').valueOf()
    }
    if (value instanceof Date || typeof value === 'string' || typeof value === 'number') {
      return dayjs(value).startOf('day').valueOf()
    }
    return null
  }
  if (stringFields.has(field)) {
    return typeof value === 'string' ? value.trim() : ''
  }
  if (numberFields.has(field)) {
    return typeof value === 'number' ? value : null
  }
  if (booleanFields.has(field)) {
    return Boolean(value)
  }
  return value ?? null
}

const sanitizeTypologyList = (items: TypologyFormItem[] = []) =>
  items
    .filter((t) => (t.name ?? '').trim())
    .map((t) => ({
      id: t.id ?? '',
      name: (t.name ?? '').trim(),
      specifications: (t.specifications ?? '').trim(),
    }))
    .sort((a, b) => {
      const refA = a.id || a.name
      const refB = b.id || b.name
      return refA.localeCompare(refB)
    })

const hasTypologyChanged = (orig: TypologyFormItem, current: TypologyFormItem): boolean => {
  const fields: (keyof TypologyFormItem)[] = ['name', 'specifications']
  return fields.some((k) => (orig[k] ?? null) !== (current[k] ?? null))
}

const haveImagesChanged = (initial: PropertyImage[], current: PropertyImage[]) => {
  if (initial.length !== current.length) return true
  const serialize = (images: PropertyImage[]) =>
    [...images]
      .sort((a, b) => a.id.localeCompare(b.id))
      .map((img) => `${img.id}-${img.sortOrder}`)
      .join('|')
  return serialize(initial) !== serialize(current)
}

export default PropertyFormScrollable
