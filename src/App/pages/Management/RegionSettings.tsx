import React, { useEffect, useState } from 'react'
import { Select, Button, Typography, Tag, Space, Modal, Form, Input } from 'antd'
import { MapPin } from '@phosphor-icons/react'
import FormSectionCard from '../../components/forms/FormSectionCard'
import { useUiFeedback } from '../../../hooks/useUiFeedback'
import { listRegions, getCurrentRegion, createRegion, joinRegion } from '../../../services/regionService'
import type { Region } from '../../../types/region'

const { Text } = Typography

const RegionSettings: React.FC = () => {
  const ui = useUiFeedback()
  const [loading, setLoading] = useState(false)
  const [currentRegion, setCurrentRegion] = useState<Region | null>(null)
  const [regions, setRegions] = useState<Region[]>([])
  const [selectedRegionId, setSelectedRegionId] = useState<string | undefined>()
  const [joining, setJoining] = useState(false)
  const [createModalOpen, setCreateModalOpen] = useState(false)
  const [creating, setCreating] = useState(false)
  const [form] = Form.useForm()

  const loadData = async () => {
    setLoading(true)
    try {
      const [current, all] = await Promise.all([getCurrentRegion(), listRegions()])
      setCurrentRegion(current)
      setRegions(all)
    } catch {
      ui.error('Não foi possível carregar as informações de grupo/região.')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    void loadData()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  const handleJoin = async () => {
    if (!selectedRegionId) return
    setJoining(true)
    try {
      const region = await joinRegion(selectedRegionId)
      setCurrentRegion(region)
      ui.success(`Organização vinculada ao grupo "${region.name}".`)
    } catch {
      ui.error('Não foi possível vincular a organização a este grupo.')
    } finally {
      setJoining(false)
    }
  }

  const handleCreate = async () => {
    try {
      const values = await form.validateFields()
      setCreating(true)
      const region = await createRegion(values.name)
      setCurrentRegion(region)
      ui.success(`Grupo "${region.name}" criado e vinculado à sua organização.`)
      setCreateModalOpen(false)
      form.resetFields()
      void loadData()
    } catch (error) {
      if (error && typeof error === 'object' && 'errorFields' in error) return
      ui.error('Não foi possível criar o grupo. Verifique o nome e tente novamente.')
    } finally {
      setCreating(false)
    }
  }

  const otherRegions = regions.filter((r) => r.id !== currentRegion?.id)

  return (
    <div style={{ maxWidth: 640 }}>
      <FormSectionCard
        icon={<MapPin size={16} />}
        title="Grupo / Região"
        color="#722ED1"
      >
        {currentRegion ? (
          <Space direction="vertical" size={8} style={{ width: '100%' }}>
            <Text type="secondary">Esta organização está vinculada ao grupo:</Text>
            <Tag color="purple" style={{ fontSize: 14, padding: '4px 12px' }}>
              {currentRegion.name}
            </Tag>
            <Text type="secondary" style={{ fontSize: 12 }}>
              Usuários com perfil Master Regional desta organização podem alternar entre todas as organizações deste grupo pelo topo da tela.
            </Text>
          </Space>
        ) : (
          <Space direction="vertical" size={16} style={{ width: '100%' }}>
            <Text type="secondary">
              Esta organização ainda não está vinculada a nenhum grupo/região. Vincule-a a um grupo existente ou crie um novo para permitir que um usuário Master Regional alterne entre as lojas do grupo.
            </Text>

            {otherRegions.length > 0 && (
              <Space.Compact style={{ width: '100%' }}>
                <Select
                  placeholder="Selecione um grupo existente"
                  style={{ width: '100%' }}
                  value={selectedRegionId}
                  onChange={setSelectedRegionId}
                  loading={loading}
                  options={otherRegions.map((r) => ({ value: r.id, label: r.name }))}
                />
                <Button type="primary" loading={joining} disabled={!selectedRegionId} onClick={handleJoin}>
                  Entrar
                </Button>
              </Space.Compact>
            )}

            <Button onClick={() => setCreateModalOpen(true)}>
              Criar novo grupo
            </Button>
          </Space>
        )}
      </FormSectionCard>

      <Modal
        title="Criar novo grupo/região"
        open={createModalOpen}
        onCancel={() => setCreateModalOpen(false)}
        onOk={handleCreate}
        confirmLoading={creating}
        okText="Criar"
        cancelText="Cancelar"
      >
        <Form form={form} layout="vertical">
          <Form.Item
            name="name"
            label="Nome do grupo"
            rules={[{ required: true, whitespace: true, message: 'Informe o nome do grupo' }]}
          >
            <Input placeholder="Ex.: Vale dos Sinos" />
          </Form.Item>
        </Form>
      </Modal>
    </div>
  )
}

export default RegionSettings
