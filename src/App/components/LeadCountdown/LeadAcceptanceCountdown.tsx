import React, { useEffect, useMemo, useState } from 'react'
import { Tooltip } from 'antd'
import { ClockCountdownIcon } from '@phosphor-icons/react'
import dayjs from 'dayjs'
import { formatTimeAmountLong, formatTimeAmountShort } from '../../../utils/leadTime'

interface LeadAcceptanceCountdownProps {
  expiresAt: string
  timerStartsAt?: string
  // Fired once when the countdown flips into/out of the expired state, so
  // parents (e.g. LeadCard) can restyle without running their own interval
  onExpiredChange?: (expired: boolean) => void
}

const MONO_FONT_STACK = '"JetBrains Mono", "SFMono-Regular", "Roboto Mono", "Consolas", monospace'

const TONE_MAP = {
  healthy: {
    text: '#43d67a',
    border: 'rgba(67, 214, 122, 0.25)',
    background: 'rgba(67, 214, 122, 0.12)',
    icon: 'rgba(67, 214, 122, 0.22)',
  },
  attention: {
    text: '#facc15',
    border: 'rgba(250, 204, 21, 0.3)',
    background: 'rgba(250, 204, 21, 0.14)',
    icon: 'rgba(250, 204, 21, 0.22)',
  },
  urgent: {
    text: '#fb923c',
    border: 'rgba(251, 146, 60, 0.35)',
    background: 'rgba(251, 146, 60, 0.14)',
    icon: 'rgba(251, 146, 60, 0.24)',
  },
  expired: {
    text: '#f87171',
    border: 'rgba(248, 113, 113, 0.35)',
    background: 'rgba(248, 113, 113, 0.15)',
    icon: 'rgba(248, 113, 113, 0.28)',
  },
}

type ToneKey = keyof typeof TONE_MAP

const pickTone = (minutesRemaining: number): ToneKey => {
  if (minutesRemaining > 10) return 'healthy'
  if (minutesRemaining > 5) return 'attention'
  if (minutesRemaining > 0) return 'urgent'
  return 'expired'
}

const LeadAcceptanceCountdown: React.FC<LeadAcceptanceCountdownProps> = ({ expiresAt, timerStartsAt, onExpiredChange }) => {
  const targetTimestamp = useMemo(() => {
    const parsed = dayjs(expiresAt)
    return parsed.isValid() ? parsed.valueOf() : null
  }, [expiresAt])

  const [now, setNow] = useState(() => Date.now())
  const timerStartTimestamp = useMemo(() => {
    if (!timerStartsAt) return null
    const parsed = dayjs(timerStartsAt)
    return parsed.isValid() ? parsed.valueOf() : null
  }, [timerStartsAt])

  useEffect(() => {
    if (!targetTimestamp) return undefined

    setNow(Date.now())

    const intervalId = window.setInterval(() => {
      setNow(Date.now())
    }, 1000)

    return () => {
      window.clearInterval(intervalId)
    }
  }, [targetTimestamp])

  const expired = targetTimestamp != null && targetTimestamp - now <= 0

  useEffect(() => {
    onExpiredChange?.(expired)
  }, [expired, onExpiredChange])

  if (!targetTimestamp) return null

  const difference = Math.max(0, targetTimestamp - now)
  const tone = TONE_MAP[pickTone(difference / 60000)]
  const label = expired ? 'Expirado' : formatTimeAmountShort(difference)

  const containerStyle: React.CSSProperties = {
    display: 'inline-flex',
    alignItems: 'center',
    gap: '4px',
    padding: '2px 6px',
    borderRadius: '999px',
    border: `1px solid ${tone.border}`,
    background: tone.background,
    backdropFilter: 'blur(4px)',
  }

  const iconWrapperStyle: React.CSSProperties = {
    width: 14,
    height: 14,
    borderRadius: '999px',
    background: tone.icon,
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
  }

  const timerStyle: React.CSSProperties = {
    fontFamily: MONO_FONT_STACK,
    fontSize: '11px',
    fontWeight: 600,
    color: tone.text,
    letterSpacing: '0.06em',
    whiteSpace: 'nowrap',
  }

  if (timerStartTimestamp != null && now < timerStartTimestamp) {
    const resumeTime = dayjs(timerStartTimestamp).format('HH:mm')
    return (
      <Tooltip title={`O timer será iniciado às ${resumeTime}.`}>
        <div style={{ ...containerStyle, color: '#94a3b8' }}>
          <div style={iconWrapperStyle} aria-hidden>
            <ClockCountdownIcon size={11} weight="bold" color="#94a3b8" />
          </div>
          <span style={{ ...timerStyle, color: '#94a3b8' }} aria-live="polite">
            Timer pausado
          </span>
        </div>
      </Tooltip>
    )
  }

  const pill = (
    <div style={containerStyle}>
      <div style={iconWrapperStyle} aria-hidden>
        <ClockCountdownIcon size={11} weight="bold" color={tone.text} />
      </div>
      <span style={timerStyle} aria-live="polite">
        {label}
      </span>
    </div>
  )

  if (!expired) return pill

  return (
    <Tooltip title={`Expirado há ${formatTimeAmountLong(targetTimestamp - now)}`}>
      {pill}
    </Tooltip>
  )
}

export default LeadAcceptanceCountdown
