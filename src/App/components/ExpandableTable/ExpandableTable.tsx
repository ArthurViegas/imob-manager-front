import React, { useMemo, useState } from 'react'
import { Table } from 'antd'
import type { TableProps } from 'antd'
import { DownOutlined, UpOutlined } from '@ant-design/icons'
import clsx from 'clsx'
import { useThemeMode } from '../../../contexts/ThemeContext'
import './ExpandableTable.css'

export interface ExpandableTableProps<T> extends TableProps<T> {
  collapsedRows?: number
  overlayText?: string
  collapseText?: string
  containerId?: string
  defaultExpanded?: boolean
  expanded?: boolean
  onExpandedChange?: (expanded: boolean) => void
}

function ExpandableTable<T extends object>(props: ExpandableTableProps<T>) {
  const {
    collapsedRows = 3,
    overlayText = 'Ver mais',
    collapseText = 'Mostrar menos',
    dataSource = [],
    pagination,
    className,
    containerId,
    defaultExpanded = false,
    expanded: controlledExpanded,
    onExpandedChange,
    ...tableProps
  } = props
  const { mode } = useThemeMode()
  const overlayBg = mode === 'dark' ? '#0A0F20' : '#ffffff'

  const isControlled = controlledExpanded !== undefined
  const [uncontrolledExpanded, setUncontrolledExpanded] = useState(defaultExpanded)
  const expanded = isControlled ? (controlledExpanded as boolean) : uncontrolledExpanded

  const shouldShowOverlay = useMemo(() => {
    return !expanded && (dataSource?.length ?? 0) > collapsedRows
  }, [expanded, dataSource, collapsedRows])

  const collapsedHeight = useMemo(() => {
    const approximateRowHeight = 54
    const headerHeight = 58
    return headerHeight + collapsedRows * approximateRowHeight
  }, [collapsedRows])

  const updateExpanded = (nextValue: boolean | ((prev: boolean) => boolean)) => {
    const resolved = typeof nextValue === 'function' ? nextValue(expanded) : nextValue
    if (!isControlled) {
      setUncontrolledExpanded(resolved)
    }
    onExpandedChange?.(resolved)
  }

  return (
    <div className={clsx('expandable-table', className)}>
      <div
        id={containerId}
        className={clsx('expandable-table__content', { 'is-expanded': expanded })}
        style={{ maxHeight: expanded ? undefined : collapsedHeight }}
      >
        <Table
          {...tableProps}
          dataSource={dataSource}
          pagination={expanded ? pagination : false}
        />

        {shouldShowOverlay && (
          <button
            type="button"
            className="expandable-table__overlay"
            style={{ background: `linear-gradient(180deg, transparent 0%, ${overlayBg} 70%)`, color: mode === 'dark' ? '#FF7A18' : '#1890ff' }}
            onClick={() => updateExpanded(true)}
            aria-expanded={expanded}
            aria-controls={containerId}
          >
            <span className="expandable-table__overlay-icon">
              <DownOutlined />
            </span>
            <span>{overlayText}</span>
          </button>
        )}
      </div>

      {expanded && (dataSource?.length ?? 0) > collapsedRows && (
        <button
          type="button"
          className="expandable-table__collapse"
          style={{ color: mode === 'dark' ? '#FF7A18' : '#1890ff' }}
          onClick={() => updateExpanded(false)}
          aria-expanded={expanded}
          aria-controls={containerId}
        >
          <span>{collapseText}</span>
          <span className="expandable-table__overlay-icon">
            <UpOutlined />
          </span>
        </button>
      )}
    </div>
  )
}

export default ExpandableTable
