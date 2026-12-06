import { useMemo } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { InfoPanel } from './AnimationKit'
import NetworkCanvas, { type LabEdge, type LabNode } from './NetworkCanvas'
import { FlyingPacket } from './AnimationKit'

export interface SeqStep {
  title: string
  detail: string
  hint: string
  /** 参与本步的两个节点 id；相同表示「本机内部动作」 */
  from: string
  to: string
  /** 飞行标签 */
  label?: string
  /** 回应内容 */
  answer?: string
  /** 涉及节点变为高亮 */
  highlight?: string[]
  tone?: 'blue' | 'green' | 'amber' | 'red' | 'purple'
}

export interface SeqLabProps {
  steps: SeqStep[]
  nodes: LabNode[]
  edges: LabEdge[]
  width?: number
  height?: number
  speed: number
  playing: boolean
  onPlay: () => void
  onPause: () => void
  onReset: () => void
  onStep: () => void
  onSpeedChange: (s: number) => void
  stepIndex: number
}

/**
 * 通用「时序实验」渲染器：
 * 把 steps 里定义的每一帧渲染成拓扑上的数据包飞行动画 + 文字说明。
 */
export default function SequenceLab({
  steps,
  nodes,
  edges,
  width = 760,
  height = 360,
  speed = 1,
  playing,
  onPlay,
  onPause,
  onReset,
  onStep,
  onSpeedChange,
  stepIndex
}: SeqLabProps) {
  const step = steps[Math.min(stepIndex, steps.length - 1)]

  const activeEdge = useMemo(() => {
    if (!step || step.from === step.to) return null
    return (
      edges.find(
        (e) =>
          (e.from === step.from && e.to === step.to) ||
          (e.from === step.to && e.to === step.from)
      ) || null
    )
  }, [step, edges])

  const nodeState = useMemo(() => {
    const map: Record<string, LabNode['state']> = {}
    ;(step?.highlight || []).forEach((id) => {
      map[id] = 'active'
    })
    if (step && step.from !== step.to) {
      map[step.from] = 'sending'
      map[step.to] = 'receiving'
    }
    return map
  }, [step])

  const fromNode = nodes.find((n) => n.id === step?.from)
  const toNode = nodes.find((n) => n.id === step?.to)

  return (
    <>
      <div className="play-controls">
        <button className="btn btn-primary" onClick={playing ? onPause : onPlay}>
          {playing ? '⏸ 暂停' : '▶ 播放'}
        </button>
        <button className="btn" onClick={onStep} disabled={playing}>
          ⏭ 单步
        </button>
        <button className="btn" onClick={onReset}>
          ↺ 重置
        </button>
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
        <span className="play-label">
          第 {stepIndex + 1} / {steps.length} 步
        </span>
      </div>

      <div className="seq-layout">
        <div className="seq-canvas-wrap">
          <NetworkCanvas
            nodes={nodes.map((n) => ({ ...n, state: nodeState[n.id] || 'idle' }))}
            edges={edges.map((e) => ({ ...e, active: activeEdge?.id === e.id }))}
            width={width}
            height={height}
          >
            {step && step.from !== step.to && fromNode && toNode && (
              <FlyingPacket
                key={`${stepIndex}-${step.from}-${step.to}`}
                from={fromNode}
                to={toNode}
                label={step.label}
                duration={1.1}
              />
            )}
          </NetworkCanvas>
        </div>

        <div className="seq-explain">
          <AnimatePresence mode="wait">
            <motion.div
              key={stepIndex}
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -12 }}
              transition={{ duration: 0.25 }}
            >
              <h4 className="seq-step-title">{step?.title}</h4>
              <p className="seq-step-detail">{step?.detail}</p>
              {step?.answer && (
                <div className="seq-answer">
                  <span>结果：</span>
                  <b>{step.answer}</b>
                </div>
              )}
              {step?.hint && (
                <InfoPanel title="为什么重要" tone={step?.tone || 'blue'}>
                  {step.hint}
                </InfoPanel>
              )}
            </motion.div>
          </AnimatePresence>
        </div>
      </div>
    </>
  )
}
