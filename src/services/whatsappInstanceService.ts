import api from './api'
import {
  WhatsAppInstanceDTO,
  CreateWhatsAppInstanceDTO,
  WhatsAppInstanceConnectionDTO,
} from '../types/whatsapp'

/**
 * WhatsApp instance API service
 */
const whatsappInstanceService = {
  /**
   * Get all WhatsApp instances for the current organization
   */
  async getAll(): Promise<WhatsAppInstanceDTO[]> {
    const response = await api.get('/whatsapp-instances')
    return response.data
  },

  /**
   * Get a specific WhatsApp instance by ID
   */
  async getById(id: string): Promise<WhatsAppInstanceDTO> {
    const response = await api.get(`/whatsapp-instances/${id}`)
    return response.data
  },

  /**
   * Create a new WhatsApp instance
   */
  async create(data: CreateWhatsAppInstanceDTO): Promise<WhatsAppInstanceDTO> {
    const response = await api.post('/whatsapp-instances', data)
    return response.data
  },

  /**
   * Initiate connection and get QR code
   */
  async connect(id: string): Promise<WhatsAppInstanceConnectionDTO> {
    const response = await api.post(`/whatsapp-instances/${id}/connect`)
    return response.data
  },

  /**
   * Refresh the status of an instance
   */
  async refreshStatus(id: string): Promise<WhatsAppInstanceDTO> {
    const response = await api.get(`/whatsapp-instances/${id}/status`)
    return response.data
  },

  /**
   * Disconnect an instance
   */
  async disconnect(id: string): Promise<WhatsAppInstanceDTO> {
    const response = await api.post(`/whatsapp-instances/${id}/disconnect`)
    return response.data
  },

  /**
   * Delete an instance
   */
  async delete(id: string): Promise<void> {
    await api.delete(`/whatsapp-instances/${id}`)
  },
}

export default whatsappInstanceService
