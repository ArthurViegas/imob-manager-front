import React, { useEffect, useState } from 'react'
import { Modal, Form, Input, Button, ColorPicker, Empty, Popconfirm, Tag as AntTag } from 'antd'
import type { Color } from 'antd/es/color-picker'
import { Trash, PencilSimple, Plus, X } from '@phosphor-icons/react'
import type { Tag } from '../../../types/tag'

interface TagManagementModalProps {
  open: boolean
  tags: Tag[]
  submitting?: boolean
  onCancel: () => void
  onCreate: (name: string, color: string, description?: string) => void
  onUpdate: (id: string, name: string, color: string, description?: string) => void
  onDelete: (id: string) => void
}

const DEFAULT_COLOR = '#1890ff'

const TagManagementModal: React.FC<TagManagementModalProps> = ({
  open,
  tags,
  submitting,
  onCancel,
  onCreate,
  onUpdate,
  onDelete,
}) => {
  const [form] = Form.useForm()
  const [editingTag, setEditingTag] = useState<Tag | null>(null)

  useEffect(() => {
    if (open) {
      setEditingTag(null)
      form.resetFields()
      form.setFieldsValue({ color: DEFAULT_COLOR })
    }
  }, [open, form])

  const startEditing = (tag: Tag) => {
    setEditingTag(tag)
    form.setFieldsValue({
      name: tag.name,
      color: tag.color,
      description: tag.description,
    })
  }

  const cancelEditing = () => {
    setEditingTag(null)
    form.resetFields()
    form.setFieldsValue({ color: DEFAULT_COLOR })
  }

  const handleFinish = (values: { name: string; color: string | Color; description?: string }) => {
    const color = typeof values.color === 'string' ? values.color : values.color?.toHexString?.() ?? DEFAULT_COLOR
    const name = values.name.trim()
    const description = values.description?.trim() || undefined

    if (editingTag) {
      onUpdate(editingTag.id, name, color, description)
    } else {
      onCreate(name, color, description)
    }

    cancelEditing()
  }

  return (
    <Modal
      open={open}
      title="Gerenciar Tags"
      onCancel={onCancel}
      footer={null}
      destroyOnHidden
      width={480}
    >
      <Form form={form} layout="vertical" onFinish={handleFinish} initialValues={{ color: DEFAULT_COLOR }}>
        <div style={{ display: 'flex', gap: '12px', alignItems: 'flex-start' }}>
          <Form.Item
            name="name"
            label="Nome da Tag"
            style={{ flex: 1, marginBottom: '12px' }}
            rules={[{ required: true, message: 'Informe o nome da tag' }, { max: 50, message: 'Máximo de 50 caracteres' }]}
          >
            <Input placeholder="Ex: Condicionado" autoFocus />
          </Form.Item>

          <Form.Item name="color" label="Cor" style={{ marginBottom: '12px' }}>
            <ColorPicker format="hex" />
          </Form.Item>
        </div>

        <Form.Item name="description" label="Descrição (opcional)" style={{ marginBottom: '12px' }}>
          <Input placeholder="Ex: Aprovação condicionada a pendências" maxLength={200} />
        </Form.Item>

        <Form.Item style={{ marginBottom: 0, textAlign: 'right' }}>
          {editingTag && (
            <Button onClick={cancelEditing} style={{ marginRight: 8 }} icon={<X size={14} weight="regular" />}>
              Cancelar edição
            </Button>
          )}
          <Button type="primary" htmlType="submit" loading={submitting} icon={editingTag ? <PencilSimple size={14} weight="regular" /> : <Plus size={14} weight="regular" />}>
            {editingTag ? 'Salvar Alterações' : 'Criar Tag'}
          </Button>
        </Form.Item>
      </Form>

      <div
        style={{
          marginTop: '20px',
          borderTop: '1px solid var(--app-surface)',
          paddingTop: '12px',
          maxHeight: '320px',
          overflowY: 'auto',
        }}
      >
        {tags.length === 0 ? (
          <Empty description="Nenhuma tag cadastrada ainda" />
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
            {tags.map((tag) => (
              <div
                key={tag.id}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  padding: '8px 12px',
                  borderRadius: '8px',
                  background: 'var(--app-surface)',
                }}
              >
                <AntTag color={tag.color} style={{ marginRight: 0 }}>
                  {tag.name}
                </AntTag>
                <div style={{ display: 'flex', gap: '4px' }}>
                  <Button
                    type="text"
                    size="small"
                    icon={<PencilSimple size={14} weight="regular" />}
                    onClick={() => startEditing(tag)}
                    aria-label={`Editar tag ${tag.name}`}
                  />
                  <Popconfirm
                    title="Remover esta tag?"
                    description="Ela será removida de todos os leads/vendas que a possuem."
                    okText="Remover"
                    cancelText="Cancelar"
                    onConfirm={() => onDelete(tag.id)}
                  >
                    <Button type="text" size="small" danger icon={<Trash size={14} weight="regular" />} aria-label={`Remover tag ${tag.name}`} />
                  </Popconfirm>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </Modal>
  )
}

export default TagManagementModal
