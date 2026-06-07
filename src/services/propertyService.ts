import api from './api'
import type { Company } from './companyService'
import { ProviderType, type ProviderAccount } from '../types/providerAccount'

// Enums
export enum PropertyType {
  Condominium = 1,
  House = 2,
  Apartment = 3,
  Commercial = 4,
  Land = 5
}

// Helper function to get PropertyType label in Portuguese
export const getPropertyTypeLabel = (type: PropertyType): string => {
  const labels: Record<PropertyType, string> = {
    [PropertyType.Condominium]: 'Condomínio',
    [PropertyType.House]: 'Casa',
    [PropertyType.Apartment]: 'Apartamento',
    [PropertyType.Commercial]: 'Comercial',
    [PropertyType.Land]: 'Terreno'
  }
  return labels[type] || 'Desconhecido'
}

export enum FeatureScope {
  Property = 1,
  Typology = 2
}

export interface PropertyTypology {
  id: string
  propertyId: string
  externalTypologyId?: string
  name?: string
  specifications?: string
  floorPlanImageUrl?: string
  sourceFingerprint: string
  bedrooms?: number
  bathrooms?: number
  suites?: number
  lavabo?: number
  parkingSpots?: number
  coveredParkingSpots?: number
  privateArea?: number
  totalArea?: number
  builtArea?: number
  balconyArea?: number
  hasBalcony?: boolean
  hasGourmetBalcony?: boolean
  hasBarbecueArea?: boolean
  hasGarden?: boolean
  hasStorage?: boolean
  finishingStandard?: string
  startingPrice?: number
  createdAt: string
  updatedAt?: string | null
}

export interface PropertyImage {
  id: string
  propertyId: string
  externalImageId?: string
  name?: string
  description?: string
  url: string
  sortOrder: number
  createdAt: string
}

export interface PropertyFeature {
  id: string
  propertyId: string
  scope: FeatureScope
  name: string
  typologyId?: string
  createdAt: string
  typology?: PropertyTypology
}

// Main Property interface
export interface Property {
  id: string
  companyId: string
  providerAccountId?: string | null
  externalPropertyId?: string
  name: string
  title?: string
  description?: string
  cnpj?: string
  city?: string
  state?: string
  neighborhood?: string
  addressLine?: string
  zipCode?: string
  latitude?: number
  longitude?: number
  constructionStage?: string
  deliveryForecast?: string
  builtArea?: number
  privateArea?: number
  availableUnits?: number
  mcmvMetadata?: string
  propertyType: PropertyType
  isActive: boolean
  enablePdfUnitImport: boolean
  lastSeenAt: string
  sourceFingerprint: string
  createdAt: string
  updatedAt?: string | null
  company?: Company
  providerAccount?: ProviderAccount | null
  typologies?: PropertyTypology[]
  images?: PropertyImage[]
  features?: PropertyFeature[]
}

export type PropertyTypologyInput = Omit<PropertyTypology, 'id' | 'propertyId' | 'createdAt' | 'updatedAt'>
export type PropertyImageInput = Omit<PropertyImage, 'id' | 'propertyId' | 'createdAt'>
export type PropertyBasePayload = Omit<
  Property,
  'id' | 'company' | 'providerAccount' | 'typologies' | 'images' | 'features' | 'cnpj' | 'createdAt'
>
export type CreatePropertyPayload = PropertyBasePayload & {
  typologies?: PropertyTypologyInput[]
  images?: PropertyImageInput[]
}
export type UpdatePropertyPayload = PropertyBasePayload

export const getProperties = async (): Promise<Property[]> => {
  const { data } = await api.get<Property[]>('/properties')
  return data
}

export const getPropertiesByCompany = async (companyId: string): Promise<Property[]> => {
  const { data } = await api.get<Property[]>(`/properties/by-company-id/${companyId}`)
  return data
}

export const createProperty = async (property: CreatePropertyPayload) => {
  const { data } = await api.post<Property>('/properties', property)
  return data
}

export const updateProperty = async (id: string, property: UpdatePropertyPayload) => {
  const { data } = await api.put<Property>(`/properties/${id}`, property)
  return data
}

export const deleteProperty = async (id: string): Promise<void> => {
  await api.delete(`/properties/${id}`)
}
