import { motion, AnimatePresence } from 'framer-motion'
import { type ThemeMode, type BrandColor, type ThemeState } from '../hooks/useTheme'

interface Props {
  mode: ThemeMode
  brand: BrandColor
  brandColors: Record<BrandColor, { 400: string; 500: string; 600: string }>
  setMode: (mode: ThemeMode) => void
  setBrand: (brand: BrandColor) => void
}

const BRAND_OPTIONS: { key: BrandColor; label: string }[] = [
  { key: 'indigo', label: 'Indigo' },
  { key: 'emerald', label: 'Emerald' },
  { key: 'rose', label: 'Rose' },
  { key: 'amber', label: 'Amber' },
  { key: 'cyan', label: 'Cyan' },
]

export default function ThemeSwitcher({ mode, brand, brandColors, setMode, setBrand }: Props) {
  const currentColor = brandColors[brand]
  const isCustom = mode === 'custom'

  return (
    <div className="flex items-center gap-0.5 shrink-0">
      {/* Light mode */}
      <button
        onClick={() => setMode('light')}
        className={`w-7 h-7 rounded-md flex items-center justify-center transition-all duration-300
          ${mode === 'light' && !isCustom
            ? 'bg-amber-500/10 border border-amber-500/25'
            : 'border border-white/[0.06] hover:border-white/[0.15]'}`}
        title="亮色主题"
      >
        <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke={mode === 'light' && !isCustom ? '#f59e0b' : '#5c5c78'} strokeWidth="2">
          <circle cx="12" cy="12" r="5"/><path strokeLinecap="round" d="M12 1v2M12 21v2M4.22 4.22l1.42 1.42M18.36 18.36l1.42 1.42M1 12h2M21 12h2M4.22 19.78l1.42-1.42M18.36 5.64l1.42-1.42"/>
        </svg>
      </button>

      {/* Dark mode */}
      <button
        onClick={() => setMode('dark')}
        className={`w-7 h-7 rounded-md flex items-center justify-center transition-all duration-300
          ${mode === 'dark' && !isCustom
            ? 'bg-indigo-500/10 border border-indigo-500/25'
            : 'border border-white/[0.06] hover:border-white/[0.15]'}`}
        title="暗色主题"
      >
        <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke={mode === 'dark' && !isCustom ? '#818cf8' : '#5c5c78'} strokeWidth="2">
          <path strokeLinecap="round" d="M21 12.79A9 9 0 1111.21 3 7 7 0 0021 12.79z"/>
        </svg>
      </button>

      {/* Custom / Brand color */}
      <div className="relative">
        <button
          onClick={() => setMode('custom')}
          className={`w-7 h-7 rounded-md flex items-center justify-center transition-all duration-300
            ${isCustom
              ? 'bg-white/[0.04] border'
              : 'border border-white/[0.06] hover:border-white/[0.15]'}`}
          style={isCustom ? { borderColor: currentColor['500'] + '40' } : {}}
          title="自定义主题"
        >
          <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke={isCustom ? currentColor['500'] : '#5c5c78'} strokeWidth="2">
            <circle cx="12" cy="12" r="3"/><path strokeLinecap="round" d="M16.24 7.76a6 6 0 010 8.49M19.07 4.93a10 10 0 010 14.14M4.93 4.93a10 10 0 000 14.14M7.76 7.76a6 6 0 010 8.49"/>
          </svg>
        </button>

        {/* Brand color picker dropdown */}
        <AnimatePresence>
          {isCustom && (
            <motion.div
              initial={{ opacity: 0, y: -4, scale: 0.96 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -4, scale: 0.96 }}
              transition={{ duration: 0.15 }}
              className="absolute right-0 top-full mt-2 w-40 p-2 rounded-xl border backdrop-blur-xl z-50"
              style={{ backgroundColor: 'var(--color-bg-elevated)', borderColor: 'var(--color-border-hover)' }}
            >
              <p className="text-[10px] font-semibold text-text-tertiary px-2 pb-1.5">品牌色</p>
              <div className="space-y-0.5">
                {BRAND_OPTIONS.map(opt => (
                  <button
                    key={opt.key}
                    onClick={() => setBrand(opt.key)}
                    className={`w-full h-7 px-2.5 rounded-md text-[10px] font-medium flex items-center gap-2 transition-all duration-200
                      ${brand === opt.key ? 'bg-white/[0.06] text-text-primary' : 'text-text-tertiary hover:text-text-secondary hover:bg-white/[0.03]'}`}
                  >
                    <span
                      className="w-3 h-3 rounded-full shrink-0"
                      style={{ backgroundColor: brandColors[opt.key]['500'] }}
                    />
                    {opt.label}
                    {brand === opt.key && (
                      <svg className="ml-auto w-3 h-3" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                        <path strokeLinecap="round" d="M20 6L9 17l-5-5"/>
                      </svg>
                    )}
                  </button>
                ))}
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  )
}
