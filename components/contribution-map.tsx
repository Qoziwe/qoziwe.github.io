'use client'

import { motion } from 'framer-motion'
import { useMemo, useRef, useState, useEffect } from 'react'


interface ContributionMapProps {
  data: number[][]
}

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']
const DAY_LABELS = ['', 'Mon', '', 'Wed', '', 'Fri', '']

/**
 * Premium contribution heatmap that auto-scales to fill its container.
 * Uses a blue-purple palette that matches the site-wide glassmorphism theme.
 */
export function ContributionMap({ data }: ContributionMapProps) {
  const containerRef = useRef<HTMLDivElement>(null)
  const [cellSize, setCellSize] = useState(0)

  const weeks = data.length || 0
  const gap = 3
  const labelWidth = 28 // space for day-labels on the left

  /* ── auto-size cells to fill container ── */
  useEffect(() => {
    if (!containerRef.current || weeks === 0) return

    const observer = new ResizeObserver((entries) => {
      const width = entries[0].contentRect.width
      // available width minus labels, divided across all weeks + gaps
      const available = width - labelWidth
      const size = Math.max(Math.floor((available - gap * (weeks - 1)) / weeks), 10)
      setCellSize(size)
    })

    observer.observe(containerRef.current)
    return () => observer.disconnect()
  }, [weeks])

  const maxContribution = useMemo(() => Math.max(...data.flat(), 1), [data])

  /* ── colour palette (blue ➜ purple ➜ cyan glow) ── */
  const getColor = (value: number): string => {
    if (value === 0) return 'rgba(255,255,255,0.04)'
    const t = value / maxContribution
    if (t <= 0.25) return 'rgba(80,120,200,0.35)'
    if (t <= 0.50) return 'rgba(100,140,255,0.55)'
    if (t <= 0.75) return 'rgba(140,120,255,0.75)'
    return 'rgba(180,140,255,0.95)'
  }

  const getGlow = (value: number): string => {
    if (value === 0) return 'none'
    const t = value / maxContribution
    if (t <= 0.25) return '0 0 4px rgba(80,120,200,0.25)'
    if (t <= 0.50) return '0 0 6px rgba(100,140,255,0.35)'
    if (t <= 0.75) return '0 0 10px rgba(140,120,255,0.45)'
    return '0 0 14px rgba(180,140,255,0.6)'
  }

  /* ── month labels derived from week count ── */
  const monthLabels = useMemo(() => {
    if (weeks === 0) return []
    const today = new Date()
    const startDate = new Date(today)
    startDate.setDate(startDate.getDate() - (weeks * 7))

    const labels: { text: string; weekIndex: number }[] = []
    let lastMonth = -1

    for (let w = 0; w < weeks; w++) {
      const d = new Date(startDate)
      d.setDate(d.getDate() + w * 7)
      const month = d.getMonth()
      if (month !== lastMonth) {
        labels.push({ text: MONTHS[month], weekIndex: w })
        lastMonth = month
      }
    }
    return labels
  }, [weeks])

  /* ── tooltip state ── */
  const [tooltip, setTooltip] = useState<{
    x: number; y: number; count: number
  } | null>(null)

  if (weeks === 0 || cellSize === 0) {
    return (
      <div ref={containerRef} className="w-full min-h-[120px] flex items-center justify-center">
        <span className="text-white/30 text-sm">No contribution data</span>
      </div>
    )
  }

  const gridHeight = cellSize * 7 + gap * 6
  const monthLabelHeight = 18

  return (
    <div ref={containerRef} className="w-full relative select-none">
      {/* Month labels */}
      <div
        className="flex text-[10px] text-white/40 font-medium tracking-wide"
        style={{ paddingLeft: labelWidth, height: monthLabelHeight, marginBottom: 4 }}
      >
        {monthLabels.map((m, i) => (
          <span
            key={i}
            className="absolute"
            style={{
              left: labelWidth + m.weekIndex * (cellSize + gap),
            }}
          >
            {m.text}
          </span>
        ))}
      </div>

      <div className="flex" style={{ gap: 0 }}>
        {/* Day labels */}
        <div
          className="flex flex-col justify-around text-[10px] text-white/35 font-medium shrink-0"
          style={{ width: labelWidth, height: gridHeight }}
        >
          {DAY_LABELS.map((l, i) => (
            <span key={i} className="leading-none">{l}</span>
          ))}
        </div>

        {/* Grid */}
        <div className="flex" style={{ gap }}>
          {data.map((week, wi) => (
            <div key={wi} className="flex flex-col" style={{ gap }}>
              {week.map((day, di) => (
                <motion.div
                  key={`${wi}-${di}`}
                  style={{
                    width: cellSize,
                    height: cellSize,
                    backgroundColor: getColor(day),
                    boxShadow: getGlow(day),
                    borderRadius: Math.max(cellSize * 0.2, 2),
                  }}
                  initial={{ opacity: 0, scale: 0.3 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{
                    delay: wi * 0.008,
                    duration: 0.25,
                    ease: 'easeOut',
                  }}
                  whileHover={{
                    scale: 1.4,
                    boxShadow: day > 0
                      ? '0 0 18px rgba(160,140,255,0.7)'
                      : '0 0 8px rgba(255,255,255,0.15)',
                    transition: { duration: 0.15 },
                  }}
                  onHoverStart={(e) => {
                    const event = e as any;
                    if (event.clientX !== undefined && event.clientY !== undefined && containerRef.current) {
                      const rect = containerRef.current.getBoundingClientRect();
                      setTooltip({
                        x: event.clientX - rect.left,
                        y: event.clientY - rect.top,
                        count: day
                      });
                    }
                  }}
                  onHoverEnd={() => setTooltip(null)}
                />
              ))}
            </div>
          ))}
        </div>
      </div>

      {/* Legend */}
      <div className="flex flex-col sm:flex-row items-center justify-between mt-4 gap-3 sm:gap-0">
        {/* Total contributions quick stat */}
        <div className="text-[11px] text-white/35 text-center sm:text-left">
          <span className="text-white/70 font-semibold">
            {data.flat().reduce((s, v) => s + v, 0).toLocaleString()}
          </span>{' '}
          contributions in the last year
        </div>

        <div className="flex items-center gap-2 text-[10px] text-white/40">
          <span>Less</span>
          <div className="flex" style={{ gap: 3 }}>
            {[
              'rgba(255,255,255,0.04)',
              'rgba(80,120,200,0.35)',
              'rgba(100,140,255,0.55)',
              'rgba(140,120,255,0.75)',
              'rgba(180,140,255,0.95)',
            ].map((c, i) => (
              <div
                key={i}
                style={{
                  width: cellSize || 11,
                  height: cellSize || 11,
                  backgroundColor: c,
                  borderRadius: Math.max((cellSize || 11) * 0.2, 2),
                  boxShadow: i >= 3 ? '0 0 6px rgba(160,140,255,0.4)' : 'none',
                }}
              />
            ))}
          </div>
          <span>More</span>
        </div>
      </div>

      {/* Floating tooltip */}
      {tooltip && (
        <motion.div
          className="absolute z-50 px-3 py-2
                     liquid-glass text-white/90 pointer-events-none
                     text-xs whitespace-nowrap rounded-lg shadow-xl"
          style={{
            left: tooltip.x + 16,
            top: tooltip.y - 12,
          }}
          initial={{ opacity: 0, y: 4 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.12 }}
        >
          {tooltip.count > 0
            ? `${tooltip.count} contribution${tooltip.count > 1 ? 's' : ''}`
            : 'No contributions'}
        </motion.div>
      )}
    </div>
  )
}
