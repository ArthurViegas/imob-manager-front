import type { Dayjs } from 'dayjs'
import dayjs from 'dayjs'
import {
  PropertyType,
  getPropertyTypeLabel,
  type Property,
  type PropertyBasePayload,
  type CreatePropertyPayload,
  type PropertyTypologyInput,
} from '../../../services/propertyService'
import { formatCnpjInput, sanitizeCnpj } from '../../common/helpers'

export interface PropertyFormValues {
  companyId?: string
  propertyType?: PropertyType
  enablePdfUnitImport?: boolean
  name?: string
  title?: string
  externalPropertyId?: string
  description?: string
  constructionStage?: string
  deliveryForecast?: Dayjs
  availableUnits?: number
  cep?: string
  state?: string
  city?: string
  neighborhood?: string
  addressLine?: string
  zipCode?: string
  latitude?: number
  longitude?: number
  builtArea?: number
  privateArea?: number
  mcmvMetadata?: string
  isActive?: boolean
  typologies?: TypologyFormItem[]
}

export interface TypologyFormItem {
  id?: string
  name?: string
  specifications?: string
  externalTypologyId?: string
  floorPlanImageUrl?: string
  sourceFingerprint?: string
}

export const propertyTypeOptions = (
  Object.values(PropertyType).filter((v): v is PropertyType => typeof v === 'number') as PropertyType[]
).map((value) => ({ value, label: getPropertyTypeLabel(value) }))

const sanitizeString = (value?: string | null) => (value?.trim() ? value.trim() : undefined)

const generateFingerprint = (): string => {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID()
  }
  return `${Date.now()}-${Math.random().toString(36).slice(2, 10)}`
}

const API_DATE_TIME_FORMAT = 'YYYY-MM-DDTHH:mm:ss.SSS'

const normalizeDateTimeForApi = (value?: Dayjs | string | Date | null): string | undefined => {
  if (!value) return undefined
  const parsed = dayjs(value)
  if (!parsed.isValid()) return undefined
  return parsed.format(API_DATE_TIME_FORMAT)
}

const nowForApi = () => dayjs().format(API_DATE_TIME_FORMAT)

export const mapInitialFormValues = (initialValues?: Partial<Property>): PropertyFormValues => ({
  companyId: initialValues?.companyId,
  propertyType: initialValues?.propertyType ?? PropertyType.Condominium,
  enablePdfUnitImport: initialValues?.enablePdfUnitImport ?? false,
  name: initialValues?.name,
  title: initialValues?.title,
  externalPropertyId: (() => {
    const formatted = formatCnpjInput(initialValues?.externalPropertyId ?? initialValues?.cnpj)
    return formatted || undefined
  })(),
  description: initialValues?.description,
  constructionStage: initialValues?.constructionStage,
  deliveryForecast: initialValues?.deliveryForecast ? dayjs(initialValues.deliveryForecast) : undefined,
  availableUnits: initialValues?.availableUnits,
  cep: initialValues?.zipCode,
  state: initialValues?.state,
  city: initialValues?.city,
  neighborhood: initialValues?.neighborhood,
  addressLine: initialValues?.addressLine,
  zipCode: initialValues?.zipCode,
  latitude: initialValues?.latitude,
  longitude: initialValues?.longitude,
  builtArea: initialValues?.builtArea,
  privateArea: initialValues?.privateArea,
  mcmvMetadata: initialValues?.mcmvMetadata,
  isActive: initialValues?.isActive ?? true,
  typologies: initialValues?.typologies?.map((t) => ({
    id: t.id,
    name: t.name,
    specifications: t.specifications,
    externalTypologyId: t.externalTypologyId,
    floorPlanImageUrl: t.floorPlanImageUrl,
    sourceFingerprint: t.sourceFingerprint,
  })),
})

export const mapFormValuesToPayload = (
  values: PropertyFormValues,
  initialValues?: Partial<Property>,
): PropertyBasePayload => {
  const nowIso = nowForApi()
  const normalizedLastSeenAt = normalizeDateTimeForApi(initialValues?.lastSeenAt)
  return {
    companyId: values.companyId ?? initialValues?.companyId ?? '',
    providerAccountId: initialValues?.providerAccountId ?? null,
    externalPropertyId: sanitizeCnpj(values.externalPropertyId),
    name: sanitizeString(values.name) ?? '',
    title: sanitizeString(values.title),
    description: sanitizeString(values.description),
    city: sanitizeString(values.city),
    state: sanitizeString(values.state),
    neighborhood: sanitizeString(values.neighborhood),
    addressLine: sanitizeString(values.addressLine),
    zipCode: sanitizeString(values.zipCode ?? values.cep),
    latitude: typeof values.latitude === 'number' ? values.latitude : undefined,
    longitude: typeof values.longitude === 'number' ? values.longitude : undefined,
    constructionStage: sanitizeString(values.constructionStage),
    deliveryForecast: normalizeDateTimeForApi(values.deliveryForecast),
    builtArea: typeof values.builtArea === 'number' ? values.builtArea : undefined,
    privateArea: typeof values.privateArea === 'number' ? values.privateArea : undefined,
    availableUnits: typeof values.availableUnits === 'number' ? values.availableUnits : undefined,
    mcmvMetadata: sanitizeString(values.mcmvMetadata),
    propertyType: values.propertyType ?? PropertyType.Condominium,
    isActive: values.isActive ?? true,
    enablePdfUnitImport: values.enablePdfUnitImport ?? false,
    lastSeenAt: normalizedLastSeenAt ?? nowIso,
    sourceFingerprint: initialValues?.sourceFingerprint ?? generateFingerprint(),
    updatedAt: nowIso,
  }
}

export const buildCreatePayload = (base: PropertyBasePayload, typologies?: TypologyFormItem[]): CreatePropertyPayload => ({
  ...base,
  typologies: mapTypologyItemsToInput(typologies),
  images: [],
})

export const mapTypologyItemsToInput = (items?: TypologyFormItem[]): PropertyTypologyInput[] => {
  if (!items || items.length === 0) return []
  const result: PropertyTypologyInput[] = []
  for (const item of items) {
    const name = item.name?.trim()
    if (!name) continue
    result.push({
      name,
      specifications: item.specifications?.trim() || undefined,
      sourceFingerprint: item.sourceFingerprint || generateFingerprint(),
      externalTypologyId: item.externalTypologyId,
      floorPlanImageUrl: item.floorPlanImageUrl,
    })
  }
  return result
}
