import React, { useEffect, useMemo, useState } from 'react'
import { Tooltip } from 'antd'
import { ClockCountdownIcon } from '@phosphor-icons/react'
import dayjs from 'dayjs'

interface LeadAcceptanceCountdownProps {
  expiresAt: string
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
  if (minutesRemaining >= 0) return 'urgent'
  return 'expired'
}

const formatDuration = (differenceInMs: number) => {
  const isNegative = differenceInMs < 0
  const absoluteMs = Math.abs(differenceInMs)
  const totalSeconds = Math.floor(absoluteMs / 1000)
  const minutes = Math.floor(totalSeconds / 60)
  const seconds = totalSeconds % 60

  const minutesString = String(minutes).padStart(2, '0')
  const secondsString = String(seconds).padStart(2, '0')

  return `${isNegative ? '-' : ''}${minutesString}:${secondsString}`
}

const LeadAcceptanceCountdown: React.FC<LeadAcceptanceCountdownProps> = ({ expiresAt }) => {
  const targetTimestamp = useMemo(() => {
    const parsed = dayjs(expiresAt)
    return parsed.isValid() ? parsed.valueOf() : null
  }, [expiresAt])

  const [now, setNow] = useState(() => Date.now())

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

  if (!targetTimestamp) return null

  const difference = targetTimestamp - now
  const minutesRemaining = difference / 60000
  const tone = TONE_MAP[pickTone(minutesRemaining)]
  const formattedTime = formatDuration(difference)

  const containerStyle: React.CSSProperties = {
    display: 'inline-flex',
    alignItems: 'center',
    gap: '6px',
    padding: '4px 8px',
    borderRadius: '999px',
    border: `1px solid ${tone.border}`,
    background: tone.background,
    backdropFilter: 'blur(4px)',
  }

  const iconWrapperStyle: React.CSSProperties = {
    width: 18,
    height: 18,
    borderRadius: '999px',
    background: tone.icon,
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
  }

  const timerStyle: React.CSSProperties = {
    fontFamily: MONO_FONT_STACK,
    fontSize: '13px',
    fontWeight: 600,
    color: tone.text,
    letterSpacing: '0.06em',
    whiteSpace: 'nowrap',
  }

  return (
      <div style={containerStyle}>
        <div style={iconWrapperStyle} aria-hidden>
          <ClockCountdownIcon size={16} weight="bold" color={tone.text} />
        </div>
        <span style={timerStyle} aria-live="polite">
          {formattedTime}
        </span>
      </div>
  )
}

export default LeadAcceptanceCountdown
