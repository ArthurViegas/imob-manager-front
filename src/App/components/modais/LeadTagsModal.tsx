import React, { useEffect, useState } from 'react'
import { Modal, Select, Button, Empty, Tag as AntTag } from 'antd'
import { Gear } from '@phosphor-icons/react'
import type { Lead } from '../../../types/lead'
import type { Tag } from '../../../types/tag'

interface LeadTagsModalProps {
  open: boolean
  lead: Lead | null
  tags: Tag[]
  submitting?: boolean
  canManageTags?: boolean
  onCancel: () => void
  onSubmit: (tagIds: string[]) => void
  onManageTags?: () => void
}

const LeadTagsModal: React.FC<LeadTagsModalProps> = ({
  open,
  lead,
  tags,
  submitting,
  canManageTags = false,
  onCancel,
  onSubmit,
  onManageTags,
}) => {
  const [selectedTagIds, setSelectedTagIds] = useState<string[]>([])

  useEffect(() => {
    if (open) {
      setSelectedTagIds(lead?.tags?.map((t) => t.id) ?? [])
    }
  }, [open, lead])

  const handleOk = () => {
    onSubmit(selectedTagIds)
  }

  const tagById = new Map(tags.map((t) => [t.id, t]))

  return (
    <Modal
      open={open}
      title="Tags do Lead"
      onCancel={onCancel}
      destroyOnHidden
      footer={[
        <Button key="cancel" onClick={onCancel}>
          Cancelar
        </Button>,
        <Button key="submit" type="primary" loading={submitting} onClick={handleOk}>
          Salvar
        </Button>,
      ]}
    >
      <div style={{ marginBottom: '4px', fontSize: '12px', color: 'var(--app-base-text)', opacity: 0.7 }}>
        Marque este lead com tags para sinalizar situações específicas (ex: "Condicionado", "Pendência Doc")
        sem precisar movê-lo de etapa no funil.
      </div>

      {tags.length === 0 ? (
        <Empty
          description="Nenhuma tag cadastrada ainda"
          style={{ margin: '16px 0' }}
        />
      ) : (
        <Select
          mode="multiple"
          allowClear
          style={{ width: '100%', marginTop: '12px' }}
          placeholder="Selecione as tags"
          value={selectedTagIds}
          onChange={setSelectedTagIds}
          optionLabelProp="label"
          tagRender={(props) => {
            const tag = tagById.get(props.value as string)
            return (
              <AntTag
                color={tag?.color}
                closable={props.closable}
                onClose={props.onClose}
                style={{ marginInlineEnd: 4 }}
              >
                {tag?.name ?? props.label}
              </AntTag>
            )
          }}
        >
          {tags.map((tag) => (
            <Select.Option key={tag.id} value={tag.id} label={tag.name}>
              <span style={{ display: 'inline-flex', alignItems: 'center', gap: '8px' }}>
                <span
                  style={{
                    display: 'inline-block',
                    width: '10px',
                    height: '10px',
                    borderRadius: '50%',
                    background: tag.color,
                  }}
                />
                {tag.name}
              </span>
            </Select.Option>
          ))}
        </Select>
      )}

      {canManageTags && onManageTags && (
        <div style={{ marginTop: '16px', textAlign: 'right' }}>
          <Button type="link" icon={<Gear size={14} weight="regular" />} onClick={onManageTags} style={{ padding: 0 }}>
            Gerenciar Tags
          </Button>
        </div>
      )}
    </Modal>
  )
}

export default LeadTagsModal
