interface Props {
  starsToday: number
  starsThisWeek: number
  starsThisMonth: number
}

export default function SparklineChart({ starsToday, starsThisWeek, starsThisMonth }: Props) {
  const points = [
    { label: '今日', value: starsToday },
    { label: '本周', value: starsThisWeek },
    { label: '本月', value: starsThisMonth },
  ]

  const validPoints = points.filter(p => p.value > 0)

  if (validPoints.length < 2) {
    return (
      <div className="flex items-center justify-center h-14 text-[10px] text-text-tertiary/60">
        数据收集中
      </div>
    )
  }

  const w = 120, h = 48, padX = 8, padY = 10
  const maxVal = Math.max(...validPoints.map(p => p.value), 1)

  const coords = validPoints.map((p, i) => ({
    x: padX + (i / (validPoints.length - 1)) * (w - padX * 2),
    y: h - padY - (p.value / maxVal) * (h - padY * 2),
  }))

  const linePath = coords.map((c, i) => `${i === 0 ? 'M' : 'L'} ${c.x} ${c.y}`).join(' ')
  const areaPath = coords.length > 0
    ? `${linePath} L ${coords[coords.length - 1].x} ${h - padY} L ${coords[0].x} ${h - padY} Z`
    : ''

  const gradientId = `sparkline-grad-${starsToday}-${starsThisWeek}-${starsThisMonth}`

  return (
    <div className="mt-2 pt-2 border-t border-white/[0.03]">
      <div className="flex items-center justify-between mb-1.5">
        <span className="text-[9px] text-text-tertiary uppercase tracking-wider">Star 趋势</span>
        <div className="flex items-center gap-3 text-[9px] text-text-tertiary/60">
          {validPoints.map(p => (
            <span key={p.label}>{p.label}</span>
          ))}
        </div>
      </div>
      <svg width="100%" height={h} viewBox={`0 0 ${w} ${h}`} className="overflow-visible">
        <defs>
          <linearGradient id={gradientId} x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="rgba(99,102,241,0.35)" />
            <stop offset="100%" stopColor="rgba(99,102,241,0.02)" />
          </linearGradient>
        </defs>
        {/* Area fill */}
        <path d={areaPath} fill={`url(#${gradientId})`} />
        {/* Line */}
        <path d={linePath} fill="none" stroke="rgba(99,102,241,0.8)" strokeWidth="1.2" strokeLinecap="round" strokeLinejoin="round" />
        {/* Dots */}
        {coords.map((c, i) => (
          <circle key={i} cx={c.x} cy={c.y} r="2" fill="#818cf8" />
        ))}
      </svg>
    </div>
  )
}
