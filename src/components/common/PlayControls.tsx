import { useCallback, useEffect, useRef, useState } from 'react'
import { Play, Pause, RotateCcw, SkipForward } from 'lucide-react'

export interface PlayControlsProps {
  playing: boolean
  onPlay: () => void
  onPause: () => void
  onReset: () => void
  onStep?: () => void
  speed?: number
  onSpeedChange?: (s: number) => void
  label?: string
  extra?: React.ReactNode
}

/** 统一的动画播放控制条：播放 / 暂停 / 单步 / 重置 / 速度 */
export default function PlayControls({
  playing,
  onPlay,
  onPause,
  onReset,
  onStep,
  speed = 1,
  onSpeedChange,
  label,
  extra
}: PlayControlsProps) {
  return (
    <div className="play-controls">
      <button className="btn btn-primary" onClick={playing ? onPause : onPlay}>
        {playing ? <Pause size={15} /> : <Play size={15} />}
        {playing ? '暂停' : '播放'}
      </button>
      {onStep && (
        <button className="btn" onClick={onStep} disabled={playing}>
          <SkipForward size={15} />
          单步
        </button>
      )}
      <button className="btn" onClick={onReset}>
        <RotateCcw size={15} />
        重置
      </button>
      {onSpeedChange && (
        <label className="speed-picker">
          <span>速度</span>
          <input
            type="range"
            min={0.5}
            max={2}
            step={0.5}
            value={speed}
            onChange={(e) => onSpeedChange(parseFloat(e.target.value))}
          />
          <b>{speed}x</b>
        </label>
      )}
      {label && <span className="play-label">{label}</span>}
      {extra}
    </div>
  )
}

/**
 * 按步推进的动画驱动器。
 * steps: 步骤数组；每个 tick 前进一帧，帧间隔受 speed 控制。
 */
export function useStepMachine<T>(steps: T[], { loop = false } = {}) {
  const [index, setIndex] = useState(0)
  const [playing, setPlaying] = useState(false)
  const [speed, setSpeed] = useState(1)
  const timer = useRef<number | null>(null)

  const total = steps.length

  const reset = useCallback(() => {
    setPlaying(false)
    setIndex(0)
  }, [])

  const step = useCallback(() => {
    setIndex((i) => (i + 1 >= total ? (loop ? 0 : total - 1) : i + 1))
  }, [total, loop])

  useEffect(() => {
    if (!playing) return
    const interval = 1400 / speed
    timer.current = window.setInterval(() => {
      setIndex((i) => {
        if (i + 1 >= total) {
          if (loop) return 0
          setPlaying(false)
          return total - 1
        }
        return i + 1
      })
    }, interval)
    return () => {
      if (timer.current) window.clearInterval(timer.current)
    }
  }, [playing, speed, total, loop])

  // 到最后一步后自动停止
  useEffect(() => {
    if (!loop && index >= total - 1 && playing) {
      const t = window.setTimeout(() => setPlaying(false), 200)
      return () => window.clearTimeout(t)
    }
  }, [index, total, playing, loop])

  return {
    index,
    setIndex,
    playing,
    setPlaying,
    speed,
    setSpeed,
    reset,
    step,
    current: steps[Math.min(index, total - 1)],
    total
  }
}
