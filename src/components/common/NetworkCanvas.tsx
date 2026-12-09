import { createContext, useContext, useId, type ReactNode } from 'react'
import { motion, AnimatePresence } from 'framer-motion'

export interface LabNode {
  id: string
  label: string
  x: number
  y: number
  icon?: ReactNode
  kind?: 'host' | 'switch' | 'router' | 'server' | 'cloud' | 'firewall' | 'ap'
  state?: 'idle' | 'active' | 'sending' | 'receiving' | 'error' | 'done'
  sub?: string
}

export interface LabEdge {
  id: string
  from: string
  to: string
  label?: string
  active?: boolean
  dashed?: boolean
  weight?: number
}

export interface NetworkCanvasProps {
  nodes: LabNode[]
  edges: LabEdge[]
  /** 节点坐标系宽度（viewBox 单位） */
  width?: number
  /** 节点坐标系高度（viewBox 单位），底部会自动追加标签留白 */
  height?: number
  children?: ReactNode
  background?: string
}

/**
 * 画布内部坐标系。
 * 节点坐标使用「逻辑坐标系」（width × height），
 * 实际渲染时在底部追加 LABEL_PAD 留白，避免节点标签被裁切。
 */
export interface CanvasSpace {
  vbWidth: number
  vbHeight: number
}

const CanvasContext = createContext<CanvasSpace>({ vbWidth: 760, vbHeight: 340 })

/** 在 NetworkCanvas 内部读取当前画布坐标系 */
export function useCanvasSpace(): CanvasSpace {
  return useContext(CanvasContext)
}

const KIND_COLORS: Record<string, { fill: string; stroke: string }> = {
  host: { fill: '#f59e0b', stroke: '#d97706' },
  switch: { fill: '#3b82f6', stroke: '#2563eb' },
  router: { fill: '#8b5cf6', stroke: '#7c3aed' },
  server: { fill: '#10b981', stroke: '#059669' },
  cloud: { fill: '#06b6d4', stroke: '#0891b2' },
  firewall: { fill: '#ef4444', stroke: '#dc2626' },
  ap: { fill: '#ec4899', stroke: '#db2777' }
}

const STATE_RING: Record<string, string> = {
  idle: 'transparent',
  active: '#3b82f6',
  sending: '#f59e0b',
  receiving: '#8b5cf6',
  error: '#ef4444',
  done: '#10b981'
}

/** 底部预留的标签留白（viewBox 单位），用于容纳节点下方的名称/说明 */
const LABEL_PAD = 24

/**
 * 通用网络拓扑动画画布：SVG 负责连线，HTML 负责节点与浮动气泡。
 *
 * 坐标约定：节点的 (x, y) 指的是「图标中心」，连线端点直接落在图标中心，
 * 因此不存在缩放后的偏移问题。
 */
export default function NetworkCanvas({
  nodes,
  edges,
  width = 760,
  height = 340,
  children,
  background = 'var(--bg-soft)'
}: NetworkCanvasProps) {
  const byId = (id: string) => nodes.find((n) => n.id === id)
  const uid = useId().replace(/:/g, '')
  const arrowIdle = `arrow-${uid}`
  const arrowActive = `arrowActive-${uid}`

  const vbWidth = width
  const vbHeight = height + LABEL_PAD
  const space: CanvasSpace = { vbWidth, vbHeight }

  return (
    <CanvasContext.Provider value={space}>
      <div
        className="lab-canvas"
        style={{ aspectRatio: `${vbWidth} / ${vbHeight}` }}
      >
        <svg
          className="lab-canvas-svg"
          viewBox={`0 0 ${vbWidth} ${vbHeight}`}
          preserveAspectRatio="none"
          style={{ background }}
        >
          <defs>
            <marker id={arrowIdle} markerWidth="10" markerHeight="8" refX="9" refY="4" orient="auto">
              <path d="M0,0 L10,4 L0,8 z" fill="#94a3b8" />
            </marker>
            <marker id={arrowActive} markerWidth="10" markerHeight="8" refX="9" refY="4" orient="auto">
              <path d="M0,0 L10,4 L0,8 z" fill="#3b82f6" />
            </marker>
          </defs>

          {edges.map((edge) => {
            const a = byId(edge.from)
            const b = byId(edge.to)
            if (!a || !b) return null
            // 连线端点精确落在节点图标中心（与 HTML 节点使用同一坐标系）
            const ay = a.y
            const by = b.y
            const midX = (a.x + b.x) / 2
            const midY = (ay + by) / 2
            return (
              <g key={edge.id}>
                <line
                  x1={a.x}
                  y1={ay}
                  x2={b.x}
                  y2={by}
                  stroke={edge.active ? '#3b82f6' : '#cbd5e1'}
                  strokeWidth={edge.active ? 3 : 2}
                  strokeDasharray={edge.dashed ? '6 6' : undefined}
                  markerEnd={edge.active ? `url(#${arrowActive})` : `url(#${arrowIdle})`}
                  className={edge.active ? 'lab-edge active' : 'lab-edge'}
                />
                {edge.active && (
                  <line
                    x1={a.x}
                    y1={ay}
                    x2={b.x}
                    y2={by}
                    stroke="#3b82f6"
                    strokeWidth="3"
                    strokeDasharray="8 24"
                    className="lab-edge-flow"
                  />
                )}
                {edge.label && (
                  <text x={midX} y={midY - 6} textAnchor="middle" className="lab-edge-label">
                    {edge.label}
                  </text>
                )}
              </g>
            )
          })}
        </svg>

        {nodes.map((node) => {
          const colors = KIND_COLORS[node.kind || 'host']
          const state = node.state || 'idle'
          const ring = STATE_RING[state]
          return (
            <motion.div
              key={node.id}
              className={`lab-node lab-node-${node.kind || 'host'} state-${state}`}
              style={{
                left: `${(node.x / vbWidth) * 100}%`,
                top: `${(node.y / vbHeight) * 100}%`,
                // 用 motion 的 x/y 做居中，避免 animate 的 transform 覆盖 CSS 的 translate(-50%,-50%)
                x: '-50%',
                y: '-50%'
              }}
              animate={
                state === 'sending'
                  ? {
                      scale: [1, 1.12, 1],
                      boxShadow: [
                        '0 0 0 0 rgba(245,158,11,0.6)',
                        '0 0 0 14px rgba(245,158,11,0)',
                        '0 0 0 0 rgba(245,158,11,0)'
                      ]
                    }
                  : state === 'receiving'
                    ? {
                        scale: [1, 1.08, 1],
                        boxShadow: [
                          '0 0 0 0 rgba(139,92,246,0.6)',
                          '0 0 0 14px rgba(139,92,246,0)',
                          '0 0 0 0 rgba(139,92,246,0)'
                        ]
                      }
                    : { scale: 1 }
              }
              transition={{
                duration: 1.2,
                repeat: state === 'sending' || state === 'receiving' ? Infinity : 0
              }}
            >
              <span className="lab-node-anchor">
                {ring !== 'transparent' && (
                  <span className="lab-node-ring" style={{ borderColor: ring }} />
                )}
                <span className="lab-node-icon" style={{ background: colors.fill, borderColor: colors.stroke }}>
                  {node.icon}
                </span>
              </span>
              <span className="lab-node-label">{node.label}</span>
              {node.sub && <span className="lab-node-sub">{node.sub}</span>}
            </motion.div>
          )
        })}

        <AnimatePresence>{children}</AnimatePresence>
      </div>
    </CanvasContext.Provider>
  )
}
