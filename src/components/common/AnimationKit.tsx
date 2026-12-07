import { motion, AnimatePresence } from 'framer-motion'
import type { ReactNode } from 'react'
import { useCanvasSpace } from './NetworkCanvas'

/** 在两个坐标之间飞行的数据包气泡 */
export function FlyingPacket({
  from,
  to,
  label,
  color = '#3b82f6',
  visible = true,
  duration = 1.2,
  delay = 0
}: {
  from: { x: number; y: number }
  to: { x: number; y: number }
  label?: string
  color?: string
  visible?: boolean
  duration?: number
  delay?: number
}) {
  // 节点坐标是画布逻辑坐标系，这里换算成画布内的百分比（自动跟随画布尺寸）
  const { vbWidth, vbHeight } = useCanvasSpace()
  const pct = (n: { x: number; y: number }) => ({
    left: `${(n.x / vbWidth) * 100}%`,
    top: `${(n.y / vbHeight) * 100}%`
  })
  return (
    <AnimatePresence>
      {visible && (
        <motion.div
          className="flying-packet"
          style={{ background: color }}
          initial={{ ...pct(from), opacity: 0, scale: 0.4, x: '-50%', y: '-50%' }}
          animate={{ ...pct(to), opacity: 1, scale: 1, x: '-50%', y: '-50%' }}
          exit={{ opacity: 0, scale: 0.3 }}
          transition={{ duration, delay, ease: 'easeInOut' }}
        >
          {label && <span>{label}</span>}
        </motion.div>
      )}
    </AnimatePresence>
  )
}

/** 数据包头部逐层堆叠的动画展示 */
export function HeaderStack({
  layers,
  activeIndex
}: {
  layers: { name: string; header: string; desc?: string }[]
  activeIndex: number
}) {
  return (
    <div className="header-stack">
      <AnimatePresence mode="popLayout">
        {layers.map((layer, i) => {
          const added = i <= activeIndex
          return (
            <motion.div
              key={layer.name}
              className={`header-layer ${added ? 'added' : ''} ${i === activeIndex ? 'current' : ''}`}
              initial={{ opacity: 0, y: -12, height: 0 }}
              animate={{ opacity: 1, y: 0, height: 'auto' }}
              exit={{ opacity: 0 }}
              transition={{ delay: i * 0.05 }}
            >
              <div className="header-layer-left">
                <span className="header-layer-name">{layer.name}</span>
                {added && layer.header && <code>{layer.header}</code>}
              </div>
              {layer.desc && <div className="header-layer-desc">{layer.desc}</div>}
            </motion.div>
          )
        })}
      </AnimatePresence>
    </div>
  )
}

/** 通用说明面板 */
export function InfoPanel({
  title,
  children,
  tone = 'blue'
}: {
  title: string
  children: ReactNode
  tone?: 'blue' | 'green' | 'amber' | 'red' | 'purple'
}) {
  return (
    <motion.div
      className={`info-panel tone-${tone}`}
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3 }}
    >
      <h4>{title}</h4>
      <div className="info-panel-body">{children}</div>
    </motion.div>
  )
}

/** 步骤时间轴 */
export function StepTimeline({
  steps,
  current,
  onSelect
}: {
  steps: { title: string; desc?: string }[]
  current: number
  onSelect?: (i: number) => void
}) {
  return (
    <div className="step-timeline">
      {steps.map((s, i) => (
        <button
          key={s.title}
          className={`timeline-step ${i === current ? 'current' : ''} ${i < current ? 'done' : ''}`}
          onClick={() => onSelect?.(i)}
        >
          <span className="timeline-dot">{i < current ? '✓' : i + 1}</span>
          <span className="timeline-title">{s.title}</span>
          {s.desc && <span className="timeline-desc">{s.desc}</span>}
        </button>
      ))}
    </div>
  )
}
