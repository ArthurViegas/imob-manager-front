/**
 * WhatsApp instance connection status
 */
export enum WhatsAppConnectionStatus {
  Disconnected = 0,
  Connecting = 1,
  Connected = 2,
  Hibernated = 3,
}

/**
 * WhatsApp instance data
 */
export interface WhatsAppInstanceDTO {
  id: string
  organizationId: string
  name: string
  systemName: string
  connectionStatus: WhatsAppConnectionStatus
  connectedPhoneNumber?: string
  profileName?: string
  lastConnectedAt?: string
  lastStatusCheckAt?: string
  createdAt: string
  updatedAt?: string
}

/**
 * Request to create a new WhatsApp instance
 */
export interface CreateWhatsAppInstanceDTO {
  name: string
  systemName?: string
}

/**
 * Response from connect endpoint with QR code
 */
export interface WhatsAppInstanceConnectionDTO {
  instanceId: string
  status: WhatsAppConnectionStatus
  qrCode?: string
  pairCode?: string
  message?: string
}

/**
 * Helper to get status label
 */
export const getStatusLabel = (status: WhatsAppConnectionStatus): string => {
  switch (status) {
    case WhatsAppConnectionStatus.Disconnected:
      return 'Desconectado'
    case WhatsAppConnectionStatus.Connecting:
      return 'Conectando'
    case WhatsAppConnectionStatus.Connected:
      return 'Conectado'
    case WhatsAppConnectionStatus.Hibernated:
      return 'Hibernado'
    default:
      return 'Desconhecido'
  }
}

/**
 * Helper to get status color
 */
export const getStatusColor = (status: WhatsAppConnectionStatus): string => {
  switch (status) {
    case WhatsAppConnectionStatus.Connected:
      return 'success'
    case WhatsAppConnectionStatus.Connecting:
      return 'processing'
    case WhatsAppConnectionStatus.Hibernated:
      return 'warning'
    case WhatsAppConnectionStatus.Disconnected:
    default:
      return 'default'
  }
}
