import React from 'react'
import { Tag as AntTag, Tooltip } from 'antd'
import { Tag as TagIcon } from '@phosphor-icons/react'
import type { Tag } from '../../../types/tag'

interface LeadTagsDisplayProps {
  tags: Array<Pick<Tag, 'id' | 'name' | 'color' | 'description'>>
  maxVisible?: number
  size?: 'small' | 'default'
  showTooltips?: boolean
  onClick?: (e: React.MouseEvent) => void
}

// Renders a compact, color-coded list of tags/flags assigned to a lead.
// Shows up to `maxVisible` tags inline and groups the rest into a "+N" chip with a tooltip.
const LeadTagsDisplay: React.FC<LeadTagsDisplayProps> = ({ tags, maxVisible = 3, size = 'small', showTooltips = true, onClick }) => {
  if (!tags || tags.length === 0) {
    return null
  }

  const visibleTags = tags.slice(0, maxVisible)
  const hiddenTags = tags.slice(maxVisible)

  const fontSize = size === 'small' ? '11px' : '12px'
  const padding = size === 'small' ? '0 6px' : '1px 8px'
  const hiddenTagsChip = (
    <AntTag
      style={{
        margin: 0,
        fontSize,
        padding,
        lineHeight: size === 'small' ? '18px' : '20px',
        borderRadius: '4px',
        fontWeight: 500,
        flexShrink: 0,
      }}
    >
      +{hiddenTags.length}
    </AntTag>
  )

  return (
    <div
      style={{ display: 'flex', flexWrap: 'nowrap', gap: '4px', alignItems: 'center', overflow: 'hidden', minWidth: 0, flex: 1 }}
      onClick={onClick}
    >
      {visibleTags.map((tag) => (
        <AntTag
          key={tag.id}
          color={tag.color}
          style={{
            margin: 0,
            fontSize,
            padding,
            lineHeight: size === 'small' ? '18px' : '20px',
            borderRadius: '4px',
            fontWeight: 500,
            flexShrink: 1,
            minWidth: 0,
            overflow: 'hidden',
            textOverflow: 'ellipsis',
            whiteSpace: 'nowrap',
          }}
          title={showTooltips ? tag.description : undefined}
        >
          {tag.name}
        </AntTag>
      ))}
      {hiddenTags.length > 0 && (showTooltips
        ? <Tooltip title={hiddenTags.map((t) => t.name).join(', ')}>{hiddenTagsChip}</Tooltip>
        : hiddenTagsChip)}
    </div>
  )
}

export const LeadTagsEmptyState: React.FC = () => (
  <div style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '12px', color: 'var(--app-base-text)', opacity: 0.5 }}>
    <TagIcon size={14} weight="regular" />
    <span>Nenhuma tag</span>
  </div>
)

export default LeadTagsDisplay
