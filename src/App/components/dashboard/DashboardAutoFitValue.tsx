import React, { useCallback, useLayoutEffect, useRef, useState } from 'react'

export interface DashboardAutoFitValueProps {
  children: React.ReactNode
  baseSize: number
  minSize?: number
  style?: React.CSSProperties
}

// Shrinks the font size until the (single-line) value fits its container
// width, so long numbers like "R$ 1.071.541,67" never overflow the card.
const DashboardAutoFitValue: React.FC<DashboardAutoFitValueProps> = ({ children, baseSize, minSize = 9, style }) => {
  const ref = useRef<HTMLDivElement>(null)
  const [fontSize, setFontSize] = useState(baseSize)

  const fit = useCallback(() => {
    const el = ref.current
    if (!el) return
    el.style.fontSize = `${baseSize}px`
    const available = el.clientWidth
    const needed = el.scrollWidth
    if (available <= 0 || needed <= 0) return
    setFontSize(needed > available ? Math.max(minSize, Math.floor(baseSize * (available / needed))) : baseSize)
  }, [baseSize, minSize])

  useLayoutEffect(() => {
    fit()
    const el = ref.current
    if (!el || typeof ResizeObserver === 'undefined') return
    const observer = new ResizeObserver(fit)
    observer.observe(el)
    return () => observer.disconnect()
  }, [fit])

  useLayoutEffect(fit, [children, fit])

  return (
    <div
      ref={ref}
      style={{
        fontSize,
        fontWeight: 700,
        lineHeight: 1.2,
        whiteSpace: 'nowrap',
        overflow: 'hidden',
        minWidth: 0,
        ...style,
      }}
    >
      {children}
    </div>
  )
}

export default DashboardAutoFitValue
