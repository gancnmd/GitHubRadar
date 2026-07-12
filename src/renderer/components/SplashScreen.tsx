import { useEffect, useState, useRef, useCallback } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { useTranslation } from '../i18n'

interface SplashScreenProps {
  onComplete: () => void
}

interface Particle {
  x: number
  y: number
  targetX: number
  targetY: number
  vx: number
  vy: number
  radius: number
  hue: number
}

const PARTICLE_COUNT = 300
const CONVERGE_DURATION = 800 // ms

export default function SplashScreen({ onComplete }: SplashScreenProps) {
  const { t } = useTranslation()
  const [phase, setPhase] = useState<'logo' | 'converge' | 'done'>('logo')
  const [progress, setProgress] = useState(0)
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const particlesRef = useRef<Particle[]>([])
  const animRef = useRef(0)
  const convergeStartRef = useRef(0)

  const initParticles = useCallback(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    const w = canvas.width, h = canvas.height
    const cx = w / 2, cy = h / 2 - 40

    particlesRef.current = []
    for (let i = 0; i < PARTICLE_COUNT; i++) {
      const angle = Math.random() * Math.PI * 2
      const dist = 100 + Math.random() * Math.max(w, h) * 0.6
      particlesRef.current.push({
        x: cx + Math.cos(angle) * dist,
        y: cy + Math.sin(angle) * dist,
        targetX: cx + (Math.random() - 0.5) * 160,
        targetY: cy + (Math.random() - 0.5) * 30,
        vx: 0,
        vy: 0,
        radius: Math.random() * 2 + 0.8,
        hue: 240 + Math.random() * 60,
      })
    }
  }, [])

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    const ctx = canvas.getContext('2d')
    if (!ctx) return

    function resize() {
      canvas!.width = window.innerWidth
      canvas!.height = window.innerHeight
    }
    resize()
    window.addEventListener('resize', resize)
    initParticles()

    let running = true
    let lastTime = performance.now()

    function draw(timestamp: number) {
      if (!running || !ctx || !canvas) return
      const dt = Math.min(timestamp - lastTime, 50)
      lastTime = timestamp

      ctx.clearRect(0, 0, canvas!.width, canvas!.height)
      const particles = particlesRef.current

      if (phase === 'logo') {
        // Random floating with slight drift toward center
        const cx = canvas!.width / 2, cy = canvas!.height / 2 - 40
        for (const p of particles) {
          const dx = cx - p.x
          const dy = cy - p.y
          const dist = Math.sqrt(dx * dx + dy * dy)
          const force = 0.00005

          p.vx += dx * force + (Math.random() - 0.5) * 0.3
          p.vy += dy * force + (Math.random() - 0.5) * 0.3
          p.vx *= 0.98
          p.vy *= 0.98
          p.x += p.vx * dt * 0.05
          p.y += p.vy * dt * 0.05

          ctx.beginPath()
          ctx.arc(p.x, p.y, p.radius, 0, Math.PI * 2)
          ctx.fillStyle = `hsla(${p.hue}, 70%, 65%, ${0.2 + 0.3 * (1 - Math.min(dist, 400) / 400)})`
          ctx.fill()
        }
      } else if (phase === 'converge') {
        const elapsed = timestamp - convergeStartRef.current
        const progress = Math.min(elapsed / CONVERGE_DURATION, 1)
        const eased = 1 - Math.pow(1 - progress, 3) // easeOutCubic

        for (const p of particles) {
          const targetX = p.targetX
          const targetY = p.targetY
          const dx = targetX - p.x
          const dy = targetY - p.y

          const speed = 0.08 + eased * 0.15
          p.x += dx * speed
          p.y += dy * speed

          // Add wobble for organic feel
          p.x += (Math.random() - 0.5) * (1 - eased) * 2
          p.y += (Math.random() - 0.5) * (1 - eased) * 2

          ctx.beginPath()
          ctx.arc(p.x, p.y, p.radius * (0.6 + 0.4 * eased), 0, Math.PI * 2)
          const alpha = 0.2 + 0.5 * eased
          ctx.fillStyle = `hsla(${p.hue}, 70%, 65%, ${alpha})`
          ctx.fill()
        }

        if (progress >= 1) {
          // Hold the formed text briefly then done
          setTimeout(() => setPhase('done'), 500)
        }
      }

      animRef.current = requestAnimationFrame(draw)
    }

    animRef.current = requestAnimationFrame(draw)

    return () => {
      running = false
      cancelAnimationFrame(animRef.current)
      window.removeEventListener('resize', resize)
    }
  }, [phase, initParticles])

  // Progress bar timer
  useEffect(() => {
    const timer = setInterval(() => {
      setProgress(p => {
        if (p >= 100) { clearInterval(timer); return 100 }
        return p + Math.random() * 15
      })
    }, 80)
    return () => clearInterval(timer)
  }, [])

  // Phase transitions
  useEffect(() => {
    const t1 = setTimeout(() => {
      if (phase === 'logo') {
        // Wait for progress to complete, then trigger converge
        const checkProgress = setInterval(() => {
          if (progress >= 100) {
            clearInterval(checkProgress)
            setPhase('converge')
            convergeStartRef.current = performance.now()
            initParticles() // reset particles to scattered positions
          }
        }, 50)
        return () => clearInterval(checkProgress)
      }
    }, 100)
    return () => clearTimeout(t1)
  }, [progress, initParticles])

  // Done -> complete
  useEffect(() => {
    if (phase === 'done') {
      const t = setTimeout(onComplete, 600)
      return () => clearTimeout(t)
    }
  }, [phase, onComplete])

  return (
    <AnimatePresence>
      {phase !== 'done' && (
        <motion.div
          className="fixed inset-0 z-50 flex flex-col items-center justify-center bg-bg-deep overflow-hidden"
          exit={{ opacity: 0, transition: { duration: 0.6, ease: 'easeInOut' } }}
        >
          {/* Particle Canvas */}
          <canvas ref={canvasRef} className="absolute inset-0 z-0" />

          {/* Background glow */}
          <div className="absolute inset-0 z-10 pointer-events-none">
            <motion.div
              className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[500px] h-[500px] rounded-full"
              style={{ background: 'radial-gradient(circle, rgba(99,102,241,0.08) 0%, transparent 70%)' }}
              animate={{ scale: [0.8, 1.2, 1], opacity: [0, 0.4, 0.2] }}
              transition={{ duration: 2, ease: 'easeInOut' }}
            />
          </div>

          {/* Static text logo (visible during converge phase) */}
          <motion.div
            className="relative z-20 flex flex-col items-center gap-6"
            initial={{ opacity: 0 }}
            animate={{ opacity: phase === 'converge' ? 1 : 0 }}
            transition={{ duration: 0.6 }}
          >
            <h1 className="text-3xl font-display font-bold tracking-tight bg-gradient-to-r from-brand-400 via-accent-violet to-accent-cyan bg-clip-text text-transparent">
              开源指南针
            </h1>
            <p className="text-sm text-text-tertiary tracking-widest uppercase">
              OpenCompass
            </p>
          </motion.div>

          {/* Progress bar */}
          <motion.div
            className="absolute bottom-24 left-1/2 -translate-x-1/2 w-48 z-20"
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
              {t('app.splashSubtitle')}
            </p>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}
