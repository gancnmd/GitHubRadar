import { useState, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'

interface UpdateInfo {
  version?: string
  percent?: number
  message?: string
}

export default function UpdateBanner() {
  const [updateState, setUpdateState] = useState<'idle' | 'available' | 'downloading' | 'downloaded' | 'error'>('idle')
  const [info, setInfo] = useState<UpdateInfo>({})

  useEffect(() => {
    if (!window.api) return

    const handlers: Array<{ channel: string; handler: (...args: any[]) => void }> = [
      {
        channel: 'update-available',
        handler: (data: any) => {
          setUpdateState('available')
          setInfo({ version: data?.version })
        },
      },
      {
        channel: 'update-download-progress',
        handler: (data: any) => {
          setUpdateState('downloading')
          setInfo(prev => ({ ...prev, percent: data?.percent }))
        },
      },
      {
        channel: 'update-downloaded',
        handler: () => {
          setUpdateState('downloaded')
        },
      },
      {
        channel: 'update-error',
        handler: (data: any) => {
          setUpdateState('error')
          setInfo(prev => ({ ...prev, message: data?.message }))
        },
      },
    ]

    // We need to use ipcRenderer directly since these aren't exposed via contextBridge
    // Instead, we'll expose them through the API
    if ((window.api as any).onUpdateAvailable) {
      (window.api as any).onUpdateAvailable((data: any) => {
        setUpdateState('available')
        setInfo({ version: data?.version })
      })
    }
    if ((window.api as any).onUpdateProgress) {
      (window.api as any).onUpdateProgress((data: any) => {
        setUpdateState('downloading')
        setInfo(prev => ({ ...prev, percent: data?.percent }))
      })
    }
    if ((window.api as any).onUpdateDownloaded) {
      (window.api as any).onUpdateDownloaded(() => {
        setUpdateState('downloaded')
      })
    }
    if ((window.api as any).onUpdateError) {
      (window.api as any).onUpdateError((data: any) => {
        setUpdateState('error')
        setInfo(prev => ({ ...prev, message: data?.message }))
      })
    }
  }, [])

  const handleInstall = () => {
    if ((window.api as any).installUpdate) {
      (window.api as any).installUpdate()
    }
  }

  if ((updateState as string) === 'idle') return null

  return (
    <AnimatePresence>
      {updateState !== 'idle' && (
        <motion.div
          initial={{ y: 40, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          exit={{ y: 40, opacity: 0 }}
          className="fixed bottom-0 left-0 right-0 z-50"
        >
          <div className="max-w-[1100px] mx-auto px-6 pb-3">
            <div className="h-10 px-4 rounded-xl flex items-center gap-3 border backdrop-blur-xl"
              style={{
                backgroundColor: 'var(--color-bg-elevated)',
                borderColor: updateState === 'downloaded'
                  ? 'var(--color-accent-emerald)'
                  : updateState === 'error'
                  ? 'var(--color-accent-rose)'
                  : 'var(--color-border-hover)',
              }}
            >
              {updateState === 'available' && (
                <>
                  <span className="text-[11px]" style={{ color: 'var(--color-text-primary)' }}>
                    新版本 {info.version} 可用，正在下载...
                  </span>
                </>
              )}
              {updateState === 'downloading' && (
                <>
                  <div className="flex-1 h-1 rounded-full bg-white/[0.06] overflow-hidden">
                    <motion.div
                      className="h-full rounded-full"
                      style={{
                        background: `linear-gradient(90deg, var(--color-brand-500), var(--color-brand-400))`,
                        width: `${info.percent ?? 0}%`,
                      }}
                    />
                  </div>
                  <span className="text-[10px] text-text-tertiary shrink-0">
                    {Math.round(info.percent ?? 0)}%
                  </span>
                </>
              )}
              {updateState === 'downloaded' && (
                <>
                  <span className="text-[11px] text-accent-emerald">
                    更新已就绪，重启生效
                  </span>
                  <button
                    onClick={handleInstall}
                    className="ml-auto h-6.5 px-3 rounded-md text-[10px] font-semibold
                      bg-emerald-500/10 text-emerald-400 border border-emerald-500/25
                      hover:bg-emerald-500/15 transition-all duration-200"
                  >
                    立即重启
                  </button>
                </>
              )}
              {updateState === 'error' && (
                <span className="text-[11px] text-accent-rose">
                  更新失败: {info.message || '未知错误'}
                </span>
              )}
              <button
                onClick={() => setUpdateState('idle')}
                className="ml-auto w-5 h-5 flex items-center justify-center rounded text-text-tertiary hover:text-text-secondary transition-colors"
              >
                <svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <path strokeLinecap="round" d="M18 6L6 18M6 6l12 12"/>
                </svg>
              </button>
            </div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}
