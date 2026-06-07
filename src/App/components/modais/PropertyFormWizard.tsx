import React, { useCallback, useEffect, useRef, useState } from 'react'
import {
  Modal,
  Form,
  Input,
  Switch,
  Select,
  App,
  DatePicker,
  InputNumber,
  Row,
  Col,
  Steps,
  Button,
  Divider,
  Spin,
  Typography,
  Alert,
  Space,
} from 'antd'
import { LoadingOutlined, AppstoreOutlined } from '@ant-design/icons'
import dayjs from 'dayjs'
import 'dayjs/locale/pt-br'
import type { Property, PropertyImage } from '../../../services/propertyService'
import { createProperty, updateProperty } from '../../../services/propertyService'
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

dayjs.locale('pt-br')

const { Text } = Typography

const scrollableTextAreaStyle: React.CSSProperties = {
  maxHeight: 200,
  overflowY: 'auto',
}

interface Props {
  open: boolean
  onCancel: () => void
  onSaved?: (property: Property) => void
  initialValues?: Partial<Property>
  onImagesUpdated?: (propertyId: string, images: Property['images'] extends (infer T)[] ? T[] : Property['images']) => void
}

const STEP_FIELDS: Record<number, (keyof PropertyFormValues)[]> = {
  0: ['companyId', 'propertyType', 'name', 'title', 'externalPropertyId', 'description', 'enablePdfUnitImport'],
  1: ['cep', 'state', 'city', 'neighborhood', 'addressLine', 'latitude', 'longitude'],
  2: ['constructionStage', 'deliveryForecast', 'availableUnits', 'builtArea', 'privateArea', 'mcmvMetadata', 'isActive'],
  3: [],
}

const stepTitles = ['Informações Básicas', 'Endereço', 'Detalhes', 'Imagens']

const labelStyle: React.CSSProperties = {
  fontSize: 11,
  fontWeight: 700,
  letterSpacing: '0.08em',
  textTransform: 'uppercase',
  color: '#8c8c8c',
}

const PropertyFormWizard: React.FC<Props> = ({ open, onCancel, onSaved, initialValues }) => {
  const { message } = App.useApp()
  const [form] = Form.useForm<PropertyFormValues>()
  const [companies, setCompanies] = useState<Company[]>([])
  const [loading, setLoading] = useState(false)
  const [currentStep, setCurrentStep] = useState(0)
  const [selectedUF, setSelectedUF] = useState<string | undefined>(undefined)
  const [stagedFiles, setStagedFiles] = useState<StagedFile[]>([])
  const [typologies, setTypologies] = useState<TypologyFormItem[]>([{ name: '', specifications: '' }])
  const originalTypologiesRef = useRef<TypologyFormItem[]>([])
  const initialImagesRef = useRef<PropertyImage[]>([])
  const [hasImageUpdates, setHasImageUpdates] = useState(false)

  const isEditing = Boolean(initialValues?.id)
  const { states, statesLoading } = useStates()
  const { cities, citiesLoading } = useCities(selectedUF)
  const { lookupCep, cepLoading, cepError } = useCepLookup()

  useEffect(() => {
    if (!open) return
    setCurrentStep(0)
    form.resetFields()
    setStagedFiles([])
    const mapped = mapInitialFormValues(initialValues)
    form.setFieldsValue(mapped)
    setSelectedUF(mapped.state ?? undefined)
    const existingTypologies = mapped.typologies ?? []
    const initial = existingTypologies.length > 0
      ? [...existingTypologies, { name: '', specifications: '' }]
      : [{ name: '', specifications: '' }]
    setTypologies(initial)
    originalTypologiesRef.current = existingTypologies
    const startingImages = initialValues?.images ?? []
    initialImagesRef.current = startingImages.map((img) => ({ ...img }))
    setHasImageUpdates(false)
    const fetchCompanies = async () => {
      try {
        const comps = await getCompanies()
        setCompanies(comps)
      } catch {
        // silent
      }
    }
    void fetchCompanies()
  }, [open, initialValues])  // eslint-disable-line react-hooks/exhaustive-deps

  const handleImagesChange = useCallback((updated: PropertyImage[]) => {
    if (!isEditing || !initialValues?.id) return
    setHasImageUpdates(haveImagesChanged(initialImagesRef.current, updated))
  }, [initialValues?.id, isEditing])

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

  const handleNext = async () => {
    try {
      await form.validateFields(STEP_FIELDS[currentStep] as string[])
      setCurrentStep((s) => s + 1)
    } catch {
      // validation errors shown inline
    }
  }

  const handleBack = () => setCurrentStep((s) => s - 1)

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
      const fields: (keyof TypologyFormItem)[] = [
        'name', 'specifications', 'bedrooms', 'bathrooms', 'suites', 'lavabo',
        'parkingSpots', 'coveredParkingSpots', 'privateArea', 'totalArea', 'builtArea',
        'balconyArea', 'hasBalcony', 'hasGourmetBalcony', 'hasBarbecueArea', 'hasGarden',
        'hasStorage', 'finishingStandard', 'startingPrice',
      ]
      return fields.some((k) => (orig[k] ?? null) !== (t[k] ?? null))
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

  const handleFinish = async () => {
    const values = form.getFieldsValue(true) as PropertyFormValues
    setLoading(true)
    try {
      const base = mapFormValuesToPayload(values, initialValues)
      if (isEditing && initialValues?.id) {
        const updated = await updateProperty(initialValues.id, base)
        try {
          await syncTypologiesOnEdit(initialValues.id)
        } catch {
          message.warning('Empreendimento salvo, mas houve erro ao sincronizar tipologias.')
        }
        message.success('Empreendimento atualizado com sucesso!')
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
              message.success('Imagens enviadas com sucesso!')
            } catch {
              message.warning('Algumas imagens não puderam ser enviadas.')
            }
          }
          message.success('Empreendimento cadastrado com sucesso!')
          onSaved?.(created)
          onCancel()
        } else {
          message.error('Erro ao cadastrar empreendimento')
        }
      }
    } catch {
      message.error('Erro ao salvar empreendimento')
    } finally {
      setLoading(false)
    }
  }

  const footer = (
    <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: 8 }}>
      <Button onClick={onCancel} style={{ letterSpacing: '0.05em', textTransform: 'uppercase' }}>
        Cancelar
      </Button>
      <Space>
        {currentStep > 0 && (
          <Button onClick={handleBack} disabled={loading}>
            Voltar
          </Button>
        )}
        {currentStep < stepTitles.length - 1 ? (
          <Button type="primary" onClick={handleNext} style={{ background: '#f97316', borderColor: '#f97316', fontWeight: 600, letterSpacing: '0.05em', textTransform: 'uppercase' }}>
            Próximo
          </Button>
        ) : (
          <Button
            type="primary"
            loading={loading}
            onClick={hasImageUpdates && isEditing ? onCancel : handleFinish}
            style={{ background: '#f97316', borderColor: '#f97316', fontWeight: 600, letterSpacing: '0.05em', textTransform: 'uppercase' }}
          >
            {hasImageUpdates && isEditing ? 'Fechar' : (isEditing ? 'Salvar' : 'Cadastrar')}
          </Button>
        )}
      </Space>
    </div>
  )

  return (
    <Modal
      title={
        <div style={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
          <span style={{ fontSize: 16, fontWeight: 700, letterSpacing: '0.04em', textTransform: 'uppercase' }}>
            {isEditing ? 'Editar Empreendimento' : 'Cadastrar Empreendimento'}
          </span>
          <Text type="secondary" style={{ fontSize: 11, fontWeight: 400, letterSpacing: '0.06em', textTransform: 'uppercase' }}>
            {isEditing ? 'Atualize os dados do empreendimento' : 'Preencha os dados do novo empreendimento'}
          </Text>
        </div>
      }
      open={open}
      onCancel={onCancel}
      footer={footer}
      destroyOnClose
      width={680}
      styles={{ body: { paddingTop: 8 } }}
    >
      <Steps
        current={currentStep}
        size="small"
        style={{ marginBottom: 24 }}
        items={stepTitles.map((title) => ({ title }))}
      />

      <Form form={form} layout="vertical" onFinish={() => void handleFinish()}>

        {/* ─── STEP 0: INFORMAÇÕES BÁSICAS ─── */}
        <div style={{ display: currentStep === 0 ? 'block' : 'none' }}>
          <Row gutter={16}>
            <Col xs={24} md={12}>
              <Form.Item name="companyId" label="Construtora" rules={[{ required: true, message: 'Selecione a construtora' }]}>
                <Select
                  placeholder="Selecione"
                  options={companies.map((c) => ({ value: c.id, label: c.name }))}
                  showSearch
                  optionFilterProp="label"
                />
              </Form.Item>
            </Col>
            <Col xs={24} md={12}>
              <Form.Item name="propertyType" label="Tipo" rules={[{ required: true, message: 'Selecione o tipo' }]}>
                <Select placeholder="Selecione" options={propertyTypeOptions} />
              </Form.Item>
            </Col>
          </Row>

          <Row gutter={16}>
            <Col xs={24} md={12}>
              <Form.Item name="name" label="Nome" rules={[{ required: true, message: 'Informe o nome' }]}>
                <Input placeholder="Ex: Residencial Aurora" />
              </Form.Item>
            </Col>
            <Col xs={24} md={12}>
              <Form.Item name="title" label="Título">
                <Input placeholder="Ex: Aurora Residence" />
              </Form.Item>
            </Col>
          </Row>

          <Form.Item
            name="externalPropertyId"
            label="CNPJ (ID Externo)"
            normalize={formatCnpjInput}
            tooltip="CNPJ do empreendimento"
          >
            <Input placeholder="00.000.000/0000-00" inputMode="numeric" maxLength={18} />
          </Form.Item>

          <Form.Item name="description" label="Descrição">
            <Input.TextArea
              rows={3}
              autoSize={{ minRows: 3, maxRows: 8 }}
              style={scrollableTextAreaStyle}
              placeholder="Descrição do empreendimento..."
            />
          </Form.Item>

          <Form.Item
            name="enablePdfUnitImport"
            label="Importar unidades via PDF"
            valuePropName="checked"
            tooltip="Permite importar unidades a partir de uma tabela de preços em PDF"
          >
            <Switch checkedChildren="Ativado" unCheckedChildren="Desativado" />
          </Form.Item>
        </div>

        {/* ─── STEP 1: ENDEREÇO ─── */}
        <div style={{ display: currentStep === 1 ? 'block' : 'none' }}>
          <Row gutter={16}>
            <Col xs={24} md={8}>
              <Form.Item
                name="cep"
                label={
                  <span style={labelStyle}>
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
            <Col xs={24} md={8}>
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
            <Col xs={24} md={8}>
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
            <Col xs={24} md={12}>
              <Form.Item name="neighborhood" label="Bairro">
                <Input placeholder="Ex: Centro" />
              </Form.Item>
            </Col>
            <Col xs={24} md={12}>
              <Form.Item name="addressLine" label="Logradouro">
                <Input placeholder="Ex: Rua das Flores" />
              </Form.Item>
            </Col>
          </Row>

          <Row gutter={16}>
            <Col xs={24} md={12}>
              <Form.Item name="latitude" label="Latitude">
                <InputNumber style={{ width: '100%' }} step={0.000001} placeholder="-23.550520" />
              </Form.Item>
            </Col>
            <Col xs={24} md={12}>
              <Form.Item name="longitude" label="Longitude">
                <InputNumber style={{ width: '100%' }} step={0.000001} placeholder="-46.633308" />
              </Form.Item>
            </Col>
          </Row>

          {cepError && (
            <Alert message={cepError} type="warning" showIcon style={{ marginBottom: 12 }} />
          )}
        </div>

        {/* ─── STEP 2: DETALHES + ADMINISTRATIVO + TIPOLOGIAS ─── */}
        <div style={{ display: currentStep === 2 ? 'block' : 'none' }}>
          <Row gutter={16}>
            <Col xs={24} md={12}>
              <Form.Item name="constructionStage" label="Estágio da Construção">
                <Input placeholder="Ex: Lançamento" />
              </Form.Item>
            </Col>
            <Col xs={24} md={12}>
              <Form.Item name="deliveryForecast" label="Previsão de Entrega">
                <DatePicker format="DD/MM/YYYY" style={{ width: '100%' }} placeholder="dd/mm/aaaa" />
              </Form.Item>
            </Col>
          </Row>

          <Row gutter={16}>
            <Col xs={24} md={8}>
              <Form.Item name="availableUnits" label="Unidades Disponíveis">
                <InputNumber min={0} style={{ width: '100%' }} placeholder="0" />
              </Form.Item>
            </Col>
            <Col xs={24} md={8}>
              <Form.Item name="builtArea" label="Área Construída (m²)">
                <InputNumber min={0} style={{ width: '100%' }} placeholder="0" />
              </Form.Item>
            </Col>
            <Col xs={24} md={8}>
              <Form.Item name="privateArea" label="Área Privativa (m²)">
                <InputNumber min={0} style={{ width: '100%' }} placeholder="0" />
              </Form.Item>
            </Col>
          </Row>

          <Form.Item name="mcmvMetadata" label="Dados MCMV">
            <Input.TextArea rows={2} placeholder="Informações do programa MCMV..." />
          </Form.Item>

          {isEditing && (
            <Form.Item name="isActive" label="Status" valuePropName="checked">
              <Switch checkedChildren="Ativo" unCheckedChildren="Inativo" />
            </Form.Item>
          )}

          <Divider orientation="left" orientationMargin={0} style={{ marginTop: 20 }}>
            <span style={{ fontSize: 11, fontWeight: 700, letterSpacing: '0.08em', textTransform: 'uppercase', color: '#8c8c8c' }}>
              <AppstoreOutlined /> Tipologias
            </span>
          </Divider>

          <TypologiesSection
            items={typologies}
            onChange={setTypologies}
            disabled={loading}
          />
        </div>

        {/* ─── STEP 3: IMAGENS ─── */}
        <div style={{ display: currentStep === 3 ? 'block' : 'none' }}>
          <PropertyImageGallery
            propertyId={isEditing ? initialValues?.id : undefined}
            initialImages={initialValues?.images}
            stagedFiles={stagedFiles}
            onStagedFilesChange={setStagedFiles}
            onImagesChange={handleImagesChange}
            disabled={loading}
          />
        </div>

      </Form>
    </Modal>
  )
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

export default PropertyFormWizard
