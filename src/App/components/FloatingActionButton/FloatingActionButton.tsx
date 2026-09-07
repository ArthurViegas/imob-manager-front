import React, { useState } from 'react'
import { LoadingOutlined } from '@ant-design/icons'
import { Plus } from '@phosphor-icons/react'

const FAB_SIZE = 48
const ACCENT = '#FF7A18'
const ACCENT_HOVER = '#E86B0A'

type FloatingActionVariant = 'floating' | 'inline'

export interface FloatingActionButtonProps {
  label: string
  icon?: React.ReactNode
  alwaysShowLabel?: boolean
  onClick: () => void
  loading?: boolean
  disabled?: boolean
  position?: 'fixed' | 'absolute'
  bottom?: number | string
  right?: number | string
  zIndex?: number
  className?: string
  style?: React.CSSProperties
  variant?: FloatingActionVariant
}

const FloatingActionButton: React.FC<FloatingActionButtonProps> = ({
  label,
  icon = <Plus size={20} weight="bold" />,
  alwaysShowLabel = false,
  onClick,
  loading = false,
  disabled = false,
  position = 'fixed',
  bottom = 'calc(32px + env(safe-area-inset-bottom, 0px))',
  right = 32,
  zIndex = 1050,
  className,
  style: styleProp,
  variant = 'floating',
}) => {
  const [hovered, setHovered] = useState(false)
  const isInteractive = !disabled && !loading
  const isExpanded = hovered && isInteractive
  const shouldShowLabel = alwaysShowLabel || isExpanded
  const isInline = variant === 'inline'
  const showIcon = icon !== null || loading

  const buttonStyle: React.CSSProperties = {
    display: 'inline-flex',
    alignItems: 'center',
    height: FAB_SIZE,
    maxWidth: shouldShowLabel ? 320 : FAB_SIZE,
    borderRadius: FAB_SIZE / 2,
    overflow: 'hidden',
    border: 'none',
    cursor: isInteractive ? 'pointer' : disabled ? 'not-allowed' : 'default',
    padding: 0,
    paddingInline: showIcon ? 0 : 20,
    background: isExpanded ? ACCENT_HOVER : ACCENT,
    color: '#fff',
    fontWeight: 600,
    fontSize: 14,
    letterSpacing: '0.01em',
    whiteSpace: 'nowrap',
    opacity: disabled ? 0.5 : 1,
    boxShadow: isInline
      ? 'none'
      : isExpanded
        ? '0 8px 28px rgba(255,122,24,0.42)'
        : '0 4px 16px rgba(255,122,24,0.30)',
    transition: [
      'max-width 0.30s cubic-bezier(0.4,0,0.2,1)',
      'background 0.18s ease',
      'box-shadow 0.20s ease',
      'opacity 0.18s ease',
    ].join(', '),
    outline: 'none',
    userSelect: 'none',
    WebkitTapHighlightColor: 'transparent',
  }

  const iconZoneStyle: React.CSSProperties = {
    width: FAB_SIZE,
    height: FAB_SIZE,
    flexShrink: 0,
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
  }

  const labelStyle: React.CSSProperties = {
    paddingRight: showIcon ? 20 : 0,
    opacity: shouldShowLabel ? 1 : 0,
    transition: shouldShowLabel
      ? 'opacity 0.14s ease 0.14s'
      : 'opacity 0.08s ease 0s',
  }

  const wrapperStyle: React.CSSProperties = isInline
    ? { display: 'inline-flex', ...styleProp }
    : {
        position,
        bottom,
        right,
        zIndex,
        ...styleProp,
      }

  return (
    <div style={wrapperStyle} className={className}>
      <button
        type="button"
        aria-label={label}
        disabled={disabled || loading}
        onClick={isInteractive ? onClick : undefined}
        onMouseEnter={() => setHovered(true)}
        onMouseLeave={() => setHovered(false)}
        onFocus={() => setHovered(true)}
        onBlur={() => setHovered(false)}
        style={buttonStyle}
      >
        {showIcon && (
          <span style={iconZoneStyle}>
            {loading
              ? <LoadingOutlined style={{ color: '#fff', fontSize: 18 }} spin />
              : icon}
          </span>
        )}
        <span style={labelStyle}>{label}</span>
      </button>
    </div>
  )
}

export default FloatingActionButton
