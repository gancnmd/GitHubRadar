import { useCallback, useRef } from 'react'

const audioCtxRef = { current: null as AudioContext | null }

function getCtx(): AudioContext {
  if (!audioCtxRef.current) {
    audioCtxRef.current = new AudioContext()
  }
  return audioCtxRef.current
}

export type SoundType = 'click' | 'hover' | 'confirm' | 'switch' | 'whoosh'

const soundConfigs: Record<SoundType, { freq: number; type: OscillatorType; duration: number; gain: number; ramp?: 'up' | 'down' }> = {
  click:    { freq: 800,  type: 'sine',   duration: 0.06, gain: 0.08 },
  hover:    { freq: 1200, type: 'sine',   duration: 0.04, gain: 0.04, ramp: 'up' },
  confirm:  { freq: 600,  type: 'triangle', duration: 0.15, gain: 0.1 },
  switch:   { freq: 400,  type: 'square', duration: 0.05, gain: 0.03 },
  whoosh:   { freq: 300,  type: 'sawtooth', duration: 0.2, gain: 0.05, ramp: 'down' },
}

export function useSound() {
  const enabled = useRef(true)

  const play = useCallback((type: SoundType) => {
    if (!enabled.current) return
    try {
      const ctx = getCtx()
      const cfg = soundConfigs[type]
      const osc = ctx.createOscillator()
      const gainNode = ctx.createGain()

      osc.type = cfg.type
      osc.frequency.value = cfg.freq
      gainNode.gain.setValueAtTime(cfg.gain, ctx.currentTime)

      if (cfg.ramp === 'up') {
        osc.frequency.linearRampToValueAtTime(cfg.freq * 1.5, ctx.currentTime + cfg.duration)
      } else if (cfg.ramp === 'down') {
        osc.frequency.linearRampToValueAtTime(cfg.freq * 0.3, ctx.currentTime + cfg.duration)
      }
      gainNode.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + cfg.duration)

      osc.connect(gainNode)
      gainNode.connect(ctx.destination)
      osc.start(ctx.currentTime)
      osc.stop(ctx.currentTime + cfg.duration)
    } catch { /* 静默失败 */ }
  }, [])

  const toggle = useCallback(() => {
    enabled.current = !enabled.current
    return enabled.current
  }, [])

  return { play, toggle, enabled }
}
