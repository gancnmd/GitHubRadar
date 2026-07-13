import { motion, AnimatePresence } from 'framer-motion'
import { type SubscribeCategory } from '../hooks/useNotification'

interface Props {
  open: boolean
  onClose: () => void
  enabled: boolean
  categories: SubscribeCategory[]
  permission: NotificationPermission
  toggleEnabled: () => void
  toggleCategory: (cat: SubscribeCategory) => void
  requestPermission: () => Promise<boolean>
}

const CATEGORIES: { key: SubscribeCategory; icon: string; label: string }[] = [
  { key: 'today',     icon: '🔥', label: '今日最热' },
  { key: 'blackHorse', icon: '🐴', label: '黑马' },
  { key: 'thisWeek',  icon: '📈', label: '本周飙升' },
  { key: 'thisMonth', icon: '🚀', label: '月度黑马' },
  { key: 'all',       icon: '📦', label: '全部' },
]

export default function SubscribePanel({
  open, onClose,
  enabled, categories, permission,
  toggleEnabled, toggleCategory, requestPermission,
}: Props) {
  return (
    <div className="relative">
      {/* Bell button */}
      <button
        onClick={() => onClose()}
        className={`w-7 h-7 rounded-md border flex items-center justify-center transition-all duration-300 shrink-0
          ${enabled
            ? 'border-cyan-500/25 bg-cyan-500/10'
            : 'border-white/[0.06] hover:border-white/[0.15]'}`}
        title="订阅通知"
      >
        <svg width="12" height="12" viewBox="0 0 24 24" fill="none"
          stroke={enabled ? '#22d3ee' : '#5c5c78'} strokeWidth="2">
          <path strokeLinecap="round" d="M18 8A6 6 0 006 8c0 7-3 9-3 9h18s-3-2-3-9"/>
          <path strokeLinecap="round" d="M13.73 21a2 2 0 01-3.46 0"/>
        </svg>
      </button>

      {/* Panel */}
      <AnimatePresence>
        {open && (
          <>
            <div className="fixed inset-0 z-40" onClick={() => onClose()} />
            <motion.div
              initial={{ opacity: 0, y: -4, scale: 0.96 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -4, scale: 0.96 }}
              transition={{ duration: 0.15 }}
              className="absolute right-0 top-full mt-2 w-56 p-3 rounded-xl border backdrop-blur-xl z-50"
              style={{ backgroundColor: 'var(--color-bg-elevated)', borderColor: 'var(--color-border-hover)' }}
            >
              <div className="flex items-center justify-between mb-2.5">
                <p className="text-[11px] font-semibold" style={{ color: 'var(--color-text-primary)' }}>
                  每日通知订阅
                </p>
                {permission === 'granted' ? (
                  <button
                    onClick={toggleEnabled}
                    className={`relative w-9 h-5 rounded-full transition-all duration-300 ${
                      enabled ? 'bg-cyan-500' : 'bg-white/[0.08]'
                    }`}
                  >
                    <motion.span
                      className="absolute top-0.5 left-0.5 w-4 h-4 rounded-full bg-white shadow"
                      animate={{ x: enabled ? 16 : 0 }}
                      transition={{ type: 'spring', stiffness: 600, damping: 30 }}
                    />
                  </button>
                ) : (
                  <button
                    onClick={requestPermission}
                    className="text-[10px] px-2 py-1 rounded bg-cyan-500/10 text-cyan-400 border border-cyan-500/25 hover:bg-cyan-500/15 transition-colors"
                  >
                    开启通知
                  </button>
                )}
              </div>

              {permission === 'denied' && (
                <p className="text-[10px] text-rose-400 mb-2">
                  通知权限已被浏览器拒绝，请在浏览器设置中开启。
                </p>
              )}

              {enabled && (
                <>
                  <p className="text-[10px] text-text-tertiary mb-1.5">
                    每日下午 6 点推送所选分类的 Top 3 热门项目
                  </p>
                  <div className="space-y-0.5">
                    {CATEGORIES.map(cat => (
                      <label
                        key={cat.key}
                        className="flex items-center gap-2 px-2 py-1.5 rounded-md hover:bg-white/[0.03] cursor-pointer transition-colors"
                      >
                        <input
                          type="checkbox"
                          checked={categories.includes(cat.key)}
                          onChange={() => toggleCategory(cat.key)}
                          className="w-3 h-3 rounded accent-cyan-500"
                        />
                        <span className="text-[10px] text-text-secondary">
                          {cat.icon} {cat.label}
                        </span>
                      </label>
                    ))}
                  </div>
                </>
              )}
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </div>
  )
}
