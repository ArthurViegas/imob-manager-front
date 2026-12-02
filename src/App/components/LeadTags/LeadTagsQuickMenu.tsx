import React, { useEffect, useMemo, useState } from 'react'
import { Empty, Popover, Tag as AntTag, theme } from 'antd'
import type { Tag } from '../../../types/tag'

interface LeadTagsQuickMenuProps {
  tags: Tag[]
  selectedTagIds: string[]
  onChange: (tagIds: string[]) => void
  children: React.ReactNode
  title?: string
}

const LeadTagsQuickMenu: React.FC<LeadTagsQuickMenuProps> = ({
  tags,
  selectedTagIds,
  onChange,
  children,
  title = 'Tags do lead',
}) => {
  const { token } = theme.useToken()
  const [open, setOpen] = useState(false)
  const [draftTagIds, setDraftTagIds] = useState<string[]>(selectedTagIds)

  useEffect(() => {
    if (open) {
      setDraftTagIds(selectedTagIds)
    }
  }, [open, selectedTagIds])

  const selectedSet = useMemo(() => new Set(draftTagIds), [draftTagIds])

  const handleToggle = (tagId: string) => {
    const nextTagIds = selectedSet.has(tagId)
      ? draftTagIds.filter((id) => id !== tagId)
      : [...draftTagIds, tagId]

    setDraftTagIds(nextTagIds)
    onChange(nextTagIds)
  }

  const content = (
    <div
      style={{
        display: 'inline-block',
        width: 'max-content',
        minWidth: 140,
        maxWidth: 'min(320px, calc(100vw - 32px))',
      }}
      onClick={(event) => event.stopPropagation()}
      onMouseDown={(event) => event.stopPropagation()}
    >
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 8 }}>
        <strong style={{ fontSize: 12, color: token.colorText }}>{title}</strong>
      </div>

      {tags.length === 0 ? (
        <Empty image={Empty.PRESENTED_IMAGE_SIMPLE} description="Nenhuma tag cadastrada" />
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 4, maxHeight: 240, overflowY: 'auto', width: '100%' }}>
          {tags.map((tag) => (
            <button
              key={tag.id}
              type="button"
              onClick={() => handleToggle(tag.id)}
              onFocus={(event) => {
                event.currentTarget.style.outline = 'none'
                event.currentTarget.style.boxShadow = 'none'
              }}
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: 8,
                width: '100%',
                minHeight: 30,
                padding: '3px 6px',
                border: 'none',
                borderRadius: 6,
                background: 'transparent',
                color: token.colorText,
                cursor: 'pointer',
                textAlign: 'left',
                outline: 'none',
                boxShadow: 'none',
              }}
            >
              <AntTag
                style={{
                  margin: 0,
                  display: 'flex',
                  width: '100%',
                  flex: '0 0 auto',
                  alignItems: 'center',
                  justifyContent: 'flex-start',
                  overflow: 'hidden',
                  textOverflow: 'ellipsis',
                  whiteSpace: 'nowrap',
                  color: selectedSet.has(tag.id) ? '#fff' : tag.color,
                  background: selectedSet.has(tag.id) ? tag.color : `${tag.color}26`,
                  borderColor: selectedSet.has(tag.id) ? tag.color : `${tag.color}66`,
                  opacity: selectedSet.has(tag.id) ? 1 : 0.82,
                }}
              >
                {tag.name}
              </AntTag>
            </button>
          ))}
        </div>
      )}
    </div>
  )

  return (
    <Popover
      trigger="click"
      placement="bottomLeft"
      open={open}
      onOpenChange={setOpen}
      content={content}
      destroyOnHidden
    >
      <span
        role="button"
        tabIndex={0}
        aria-label={`Selecionar ${title.toLowerCase()}`}
        onClick={(event) => event.stopPropagation()}
        onMouseDown={(event) => event.stopPropagation()}
        onKeyDown={(event) => {
          if (event.key === 'Enter' || event.key === ' ') {
            event.preventDefault()
            setOpen(true)
          }
        }}
        style={{
          display: 'flex',
          minWidth: 0,
          flex: 1,
          cursor: 'pointer',
          outline: 'none',
          boxShadow: 'none',
        }}
      >
        {children}
      </span>
    </Popover>
  )
}

export default LeadTagsQuickMenu
