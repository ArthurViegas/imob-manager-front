import React, { useEffect, useState } from 'react'
import { Empty, Popover, Spin, Tag as AntTag, theme } from 'antd'
import type { LeadBusinessStatus } from '../../../types/leadBusinessStatus'
import { getBusinessStatusTagColor } from '../../../utils/statusTagColors'

interface LeadBusinessStatusQuickMenuProps {
  statuses: LeadBusinessStatus[]
  selectedStatusId?: string
  onChange: (statusId: string) => Promise<void> | void
  saving?: boolean
}

const LeadBusinessStatusQuickMenu: React.FC<LeadBusinessStatusQuickMenuProps> = ({
  statuses,
  selectedStatusId,
  onChange,
  saving = false,
}) => {
  const { token } = theme.useToken()
  const [open, setOpen] = useState(false)
  const [draftStatusId, setDraftStatusId] = useState(selectedStatusId)

  useEffect(() => {
    if (!open) setDraftStatusId(selectedStatusId)
  }, [open, selectedStatusId])

  const selectedStatus = statuses.find((status) => status.id === selectedStatusId)
  const selectedColor = getBusinessStatusTagColor(selectedStatus?.order)

  const handleSelect = async (statusId: string) => {
    if (saving || statusId === selectedStatusId) {
      setOpen(false)
      return
    }

    setDraftStatusId(statusId)
    await onChange(statusId)
    setOpen(false)
  }

  const content = (
    <div
      style={{ width: 'max-content', minWidth: 190, maxWidth: 'min(300px, calc(100vw - 32px))' }}
      onClick={(event) => event.stopPropagation()}
      onMouseDown={(event) => event.stopPropagation()}
    >
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 8 }}>
        <strong style={{ fontSize: 12, color: token.colorText }}>Status do lead</strong>
        {saving && <Spin size="small" />}
      </div>

      {statuses.length === 0 ? (
        <Empty image={Empty.PRESENTED_IMAGE_SIMPLE} description="Nenhum status cadastrado" />
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 4, maxHeight: 240, overflowY: 'auto' }}>
          {statuses.map((status) => {
            const color = getBusinessStatusTagColor(status.order)
            const selected = status.id === draftStatusId
            return (
              <button
                key={status.id}
                type="button"
                disabled={saving}
                onClick={() => void handleSelect(status.id)}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: 8,
                  width: '100%',
                  minHeight: 34,
                  padding: '4px 6px',
                  border: 'none',
                  borderRadius: 6,
                  background: selected ? token.colorFillTertiary : 'transparent',
                  color: token.colorText,
                  cursor: saving ? 'wait' : 'pointer',
                  textAlign: 'left',
                }}
              >
                <span style={{ width: 14, color: token.colorSuccess, fontWeight: 700 }}>
                  {selected ? '✓' : ''}
                </span>
                <AntTag
                  style={{
                    margin: 0,
                    color,
                    borderColor: `${color}66`,
                    background: `${color}1F`,
                    whiteSpace: 'nowrap',
                  }}
                >
                  {status.order} - {status.name}
                </AntTag>
              </button>
            )
          })}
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
        aria-label={selectedStatus ? `Status: ${selectedStatus.name}` : 'Definir status do lead'}
        onClick={(event) => event.stopPropagation()}
        onMouseDown={(event) => event.stopPropagation()}
        onKeyDown={(event) => {
          if (event.key === 'Enter' || event.key === ' ') {
            event.preventDefault()
            setOpen(true)
          }
        }}
        style={{ display: 'inline-flex', minWidth: 0, cursor: 'pointer', outline: 'none' }}
      >
        <AntTag
          style={{
            margin: 0,
            display: 'inline-flex',
            alignItems: 'center',
            gap: 5,
            color: selectedStatus ? selectedColor : token.colorTextSecondary,
            borderColor: selectedStatus ? `${selectedColor}66` : token.colorBorderSecondary,
            background: selectedStatus ? `${selectedColor}1F` : token.colorFillTertiary,
            fontSize: 10,
            fontWeight: 600,
          }}
        >
          <span style={{ width: 6, height: 6, borderRadius: '50%', background: selectedStatus ? selectedColor : token.colorTextTertiary }} />
          {selectedStatus ? selectedStatus.name : 'Definir status'}
        </AntTag>
      </span>
    </Popover>
  )
}

export default LeadBusinessStatusQuickMenu
