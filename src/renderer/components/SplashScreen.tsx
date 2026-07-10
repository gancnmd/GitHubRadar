import { useEffect, useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'

interface SplashScreenProps {
  onComplete: () => void
}

export default function SplashScreen({ onComplete }: SplashScreenProps) {
  const [phase, setPhase] = useState<'logo' | 'reveal' | 'done'>('logo')
  const [progress, setProgress] = useState(0)

  useEffect(() => {
    // 模拟加载进度
    const timer = setInterval(() => {
      setProgress(p => {
        if (p >= 100) { clearInterval(timer); return 100 }
        return p + Math.random() * 15
      })
    }, 80)

    // 动画时序
    const t1 = setTimeout(() => setPhase('reveal'), 1200)
    const t2 = setTimeout(() => setPhase('done'), 2000)
    const t3 = setTimeout(() => onComplete(), 2500)

    return () => { clearInterval(timer); clearTimeout(t1); clearTimeout(t2); clearTimeout(t3) }
  }, [onComplete])

  return (
    <AnimatePresence>
      {phase !== 'done' && (
        <motion.div
          className="fixed inset-0 z-50 flex flex-col items-center justify-center bg-bg-deep overflow-hidden"
          exit={{ opacity: 0, transition: { duration: 0.6, ease: 'easeInOut' } }}
        >
          {/* 背景光晕 */}
          <div className="absolute inset-0">
            <motion.div
              className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] rounded-full"
              style={{ background: 'radial-gradient(circle, rgba(99,102,241,0.12) 0%, transparent 70%)' }}
              animate={{ scale: [0.8, 1.2, 1], opacity: [0, 0.6, 0.3] }}
              transition={{ duration: 2, ease: 'easeInOut' }}
            />
            <motion.div
              className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[300px] h-[300px] rounded-full"
              style={{ background: 'radial-gradient(circle, rgba(168,85,247,0.10) 0%, transparent 70%)' }}
              animate={{ scale: [0.5, 1.5, 0.8], opacity: [0, 0.4, 0.2] }}
              transition={{ duration: 2.5, ease: 'easeInOut' }}
            />
          </div>

          {/* Logo */}
          <motion.div
            className="relative z-10 flex flex-col items-center gap-6"
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, ease: 'easeOut' }}
          >
            {/* 指南针图标 */}
            <motion.div
              className="relative w-20 h-20"
              animate={{ rotate: phase === 'logo' ? [0, 360] : 360 }}
              transition={phase === 'logo' ? { duration: 3, repeat: Infinity, ease: 'linear' } : { duration: 0.8, ease: 'easeOut' }}
            >
              {/* 外圈 */}
              <div className="absolute inset-0 rounded-full border-2 border-brand-400/30" />
              {/* 十字指针 */}
              <div className="absolute top-1/2 left-1/2 w-16 h-[2px] bg-gradient-to-r from-transparent via-brand-400 to-brand-400 -translate-x-1/2 -translate-y-1/2" />
              <div className="absolute top-1/2 left-1/2 h-16 w-[2px] bg-gradient-to-b from-brand-400 via-brand-400 to-transparent -translate-x-1/2 -translate-y-1/2" />
              {/* 中心点 */}
              <div className="absolute top-1/2 left-1/2 w-2.5 h-2.5 rounded-full bg-brand-400 shadow-lg shadow-brand-400/50 -translate-x-1/2 -translate-y-1/2" />
              {/* N 标记 */}
              <span className="absolute top-1.5 left-1/2 -translate-x-1/2 text-[10px] font-bold text-brand-400">N</span>
            </motion.div>

            {/* 标题 */}
            <div className="text-center">
              <motion.h1
                className="text-3xl font-display font-bold tracking-tight bg-gradient-to-r from-brand-400 via-accent-violet to-accent-cyan bg-clip-text text-transparent mb-2"
              >
                开源指南针
              </motion.h1>
              <motion.p
                className="text-sm text-text-tertiary tracking-widest uppercase"
                animate={{ opacity: [0.3, 0.7, 0.3] }}
                transition={{ duration: 2, repeat: Infinity }}
              >
                OpenCompass
              </motion.p>
            </div>
          </motion.div>

          {/* 进度条 */}
          <motion.div
            className="absolute bottom-20 left-1/2 -translate-x-1/2 w-48"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.5 }}
          >
            <div className="h-[2px] bg-white/5 rounded-full overflow-hidden">
              <motion.div
                className="h-full bg-gradient-to-r from-brand-500 to-accent-violet rounded-full"
                style={{ width: `${Math.min(progress, 100)}%` }}
              />
            </div>
            <p className="text-center text-[11px] text-text-tertiary mt-3 tracking-wider">
              发现前沿科技项目
            </p>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}
