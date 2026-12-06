import { useState, useEffect, useMemo, useRef } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Play, Pause, RotateCcw, Repeat } from 'lucide-react'
import './PacketFlow.css'

interface Packet {
  id: number
  source: string
  target: string
  data: string
  progress: number
  layer: number
  currentDevice?: string
  stage: 'encapsulating' | 'transmitting' | 'decapsulating'
  encapsulationLayer?: number // 0-4: 应用层到物理层
}

export default function PacketFlow() {
  const [isPlaying, setIsPlaying] = useState(false)
  const [autoPlay, setAutoPlay] = useState(false)
  const [packets, setPackets] = useState<Packet[]>([])
  const [selectedPacket, setSelectedPacket] = useState<Packet | null>(null)
  const [activeConnections, setActiveConnections] = useState<string[]>([])
  const [showEncapsulation, setShowEncapsulation] = useState(false)

  const [containerWidth, setContainerWidth] = useState(800)
  const containerRef = useRef<HTMLDivElement>(null)
  
  const devices = useMemo(() => [
    { id: 'client1', name: '客户端A', x: containerWidth * 0.1, y: 200, type: 'client' },
    { id: 'router1', name: '路由器1', x: containerWidth * 0.4, y: 200, type: 'router' },
    { id: 'router2', name: '路由器2', x: containerWidth * 0.7, y: 200, type: 'router' },
    { id: 'server1', name: '服务器B', x: containerWidth * 0.9, y: 200, type: 'server' }
  ], [containerWidth])

  const layers = [
    { name: '应用层', y: 50 },
    { name: '传输层', y: 100 },
    { name: '网络层', y: 150 },
    { name: '数据链路层', y: 250 },
    { name: '物理层', y: 300 }
  ]

  useEffect(() => {
    if (!isPlaying) return

    const interval = setInterval(() => {
      setPackets((prev) => {
        const newPackets = prev.map((p) => {
          // 封装阶段
          if (p.stage === 'encapsulating') {
            const newLayer = Math.min((p.encapsulationLayer || 0) + 0.2, 5)
            if (newLayer >= 5) {
              // 封装完成，开始传输
              return {
                ...p,
                stage: 'transmitting' as const,
                progress: 0,
                encapsulationLayer: 5
              }
            }
            return {
              ...p,
              encapsulationLayer: newLayer
            }
          }

          // 传输阶段
          if (p.stage === 'transmitting') {
            const newProgress = Math.min(p.progress + 1.5, 100)
            const segment = Math.floor(newProgress / 33.33)
            let currentDevice = p.source
            
            if (segment >= 1) currentDevice = 'router1'
            if (segment >= 2) currentDevice = 'router2'
            if (newProgress >= 100) {
              // 到达目标，开始解封装
              return {
                ...p,
                progress: 100,
                currentDevice: p.target,
                stage: 'decapsulating' as const,
                encapsulationLayer: 4
              }
            }

            return {
              ...p,
              progress: newProgress,
              currentDevice
            }
          }

          // 解封装阶段
          if (p.stage === 'decapsulating') {
            const newLayer = Math.max((p.encapsulationLayer || 4) - 0.2, -1)
            if (newLayer < 0) {
              // 解封装完成，移除数据包
              return { ...p, encapsulationLayer: -1 }
            }
            return {
              ...p,
              encapsulationLayer: newLayer
            }
          }

          return p
        })

        // 更新活跃连接
        const active: string[] = []
        newPackets.forEach((p) => {
          if (p.stage === 'transmitting') {
            if (p.currentDevice === 'router1' && p.progress < 66) {
              active.push('client1-router1')
            } else if (p.currentDevice === 'router2' && p.progress >= 33 && p.progress < 100) {
              active.push('router1-router2')
            } else if (p.progress >= 66 && p.progress < 100) {
              active.push('router2-server1')
            }
          }
        })
        setActiveConnections(active)

        // 检查是否完成
        const completedPackets = newPackets.filter((p) => 
          p.stage === 'decapsulating' && (p.encapsulationLayer || 0) < 0
        )
        
        if (completedPackets.length > 0) {
          setIsPlaying(false)
          setShowEncapsulation(false)
          if (autoPlay) {
            setTimeout(() => {
              startFlow()
            }, 1000)
          }
        }

        return newPackets.filter((p) => 
          !(p.stage === 'decapsulating' && (p.encapsulationLayer || 0) < 0)
        )
      })
    }, 30)

    return () => clearInterval(interval)
  }, [isPlaying, packets, autoPlay])

  const startFlow = () => {
    const packetTypes = ['HTTP请求', 'TCP数据包', 'IP数据包', '数据帧']
    const randomData = packetTypes[Math.floor(Math.random() * packetTypes.length)]
    
    const newPacket: Packet = {
      id: Date.now() + Math.random(),
      source: 'client1',
      target: 'server1',
      data: randomData,
      progress: 0,
      layer: 0,
      currentDevice: 'client1',
      stage: 'encapsulating',
      encapsulationLayer: 0
    }
    setPackets((prev) => [...prev, newPacket])
    setShowEncapsulation(true)
    setIsPlaying(true)
  }

  const startContinuousFlow = () => {
    setAutoPlay(true)
    startFlow()
  }

  const reset = () => {
    setPackets([])
    setIsPlaying(false)
    setAutoPlay(false)
    setSelectedPacket(null)
    setActiveConnections([])
    setShowEncapsulation(false)
  }

  const getPacketPosition = (packet: Packet) => {
    const sourceDevice = devices.find((d) => d.id === packet.source)!
    const targetDevice = devices.find((d) => d.id === packet.target)!
    const totalDistance = targetDevice.x - sourceDevice.x
    const currentX = sourceDevice.x + (totalDistance * packet.progress) / 100
    // 确保数据包位置在容器内
    const clampedX = Math.max(0, Math.min(currentX, containerWidth))
    return { x: clampedX, y: 200 }
  }

  useEffect(() => {
    const updateContainerWidth = () => {
      if (containerRef.current) {
        const width = containerRef.current.clientWidth - 64 // 减去 padding (2rem * 2 = 64px)
        setContainerWidth(Math.max(600, width))
      }
    }
    
    // 延迟一下确保 DOM 已渲染
    const timer = setTimeout(updateContainerWidth, 100)
    window.addEventListener('resize', updateContainerWidth)
    return () => {
      clearTimeout(timer)
      window.removeEventListener('resize', updateContainerWidth)
    }
  }, [])

  return (
    <div className="packet-flow-page">
      <div className="page-header">
        <h1>数据包流动演示</h1>
        <p>可视化数据包在网络中的传输过程</p>
      </div>

      <div className="controls">
        <button onClick={startFlow} disabled={isPlaying} className="control-btn">
          <Play size={18} />
          发送数据包
        </button>
        <button onClick={startContinuousFlow} disabled={isPlaying || autoPlay} className="control-btn">
          <Repeat size={18} />
          连续发送
        </button>
        <button onClick={() => setIsPlaying(false)} disabled={!isPlaying} className="control-btn">
          <Pause size={18} />
          暂停
        </button>
        <button onClick={reset} className="control-btn">
          <RotateCcw size={18} />
          重置
        </button>
      </div>

      <div className="flow-container">
        <div className="network-diagram" ref={containerRef}>
          <div className="devices">
            {devices.map((device) => {
              const isActive = packets.some(p => p.currentDevice === device.id)
              return (
                <motion.div
                  key={device.id}
                  className={`device device-${device.type} ${isActive ? 'active' : ''}`}
                  style={{ left: device.x, top: device.y }}
                  initial={{ scale: 0 }}
                  animate={{ 
                    scale: isActive ? [1, 1.1, 1] : 1,
                    boxShadow: isActive ? [
                      '0 0 0 0 rgba(59, 130, 246, 0.7)',
                      '0 0 0 10px rgba(59, 130, 246, 0)',
                      '0 0 0 0 rgba(59, 130, 246, 0)'
                    ] : 'none'
                  }}
                  transition={{ 
                    delay: 0.2,
                    scale: {
                      duration: 0.6,
                      repeat: isActive ? Infinity : 0,
                      repeatType: "reverse"
                    },
                    boxShadow: {
                      duration: 1.5,
                      repeat: isActive ? Infinity : 0
                    }
                  }}
                >
                  <div className="device-icon"></div>
                  <div className="device-label">{device.name}</div>
                  {isActive && <div className="device-pulse"></div>}
                </motion.div>
              )
            })}
          </div>

          <svg className="connection-lines" viewBox={`0 0 ${containerWidth} 400`} preserveAspectRatio="none">
            <defs>
              <linearGradient id="pulseGradient" x1="0%" y1="0%" x2="100%" y2="0%">
                <stop offset="0%" stopColor="#3b82f6" stopOpacity="0.3">
                  <animate attributeName="stop-opacity" values="0.3;1;0.3" dur="1.5s" repeatCount="indefinite" />
                </stop>
                <stop offset="50%" stopColor="#3b82f6" stopOpacity="1">
                  <animate attributeName="stop-opacity" values="1;0.3;1" dur="1.5s" repeatCount="indefinite" />
                </stop>
                <stop offset="100%" stopColor="#3b82f6" stopOpacity="0.3">
                  <animate attributeName="stop-opacity" values="0.3;1;0.3" dur="1.5s" repeatCount="indefinite" />
                </stop>
              </linearGradient>
            </defs>
            <line 
              x1={devices[0].x} y1="200" x2={devices[1].x} y2="200" 
              stroke={activeConnections.includes('client1-router1') ? "url(#pulseGradient)" : "#94a3b8"} 
              strokeWidth={activeConnections.includes('client1-router1') ? "4" : "2"}
              className="connection-line"
            />
            <line 
              x1={devices[1].x} y1="200" x2={devices[2].x} y2="200" 
              stroke={activeConnections.includes('router1-router2') ? "url(#pulseGradient)" : "#94a3b8"} 
              strokeWidth={activeConnections.includes('router1-router2') ? "4" : "2"}
              className="connection-line"
            />
            <line 
              x1={devices[2].x} y1="200" x2={devices[3].x} y2="200" 
              stroke={activeConnections.includes('router2-server1') ? "url(#pulseGradient)" : "#94a3b8"} 
              strokeWidth={activeConnections.includes('router2-server1') ? "4" : "2"}
              className="connection-line"
            />
          </svg>

          <AnimatePresence>
            {packets.map((packet) => {
              const pos = getPacketPosition(packet)
              return (
                <motion.div
                  key={packet.id}
                  className="packet"
                  style={{ 
                    left: pos.x, 
                    top: pos.y,
                    x: '-50%',
                    y: '-50%'
                  }}
                  initial={{ opacity: 0, scale: 0 }}
                  animate={{ 
                    opacity: 1, 
                    scale: [1, 1.1, 1],
                    rotate: [0, 5, -5, 0]
                  }}
                  exit={{ opacity: 0, scale: 0 }}
                  transition={{
                    scale: {
                      duration: 0.5,
                      repeat: Infinity,
                      repeatType: "reverse"
                    },
                    rotate: {
                      duration: 2,
                      repeat: Infinity
                    }
                  }}
                  onClick={() => setSelectedPacket(packet)}
                  whileHover={{ scale: 1.2, zIndex: 100 }}
                >
                  <div className="packet-content">{packet.data}</div>
                  <div className="packet-trail"></div>
                </motion.div>
              )
            })}
          </AnimatePresence>
        </div>

        <div className="layer-stack">
          <h3>
            {packets.some(p => p.stage === 'decapsulating') 
              ? '数据解封装过程' 
              : showEncapsulation 
                ? '数据封装过程' 
                : '数据封装过程'}
          </h3>
          <div className="layers">
            {layers.map((layer, idx) => {
              const layerIndex = showEncapsulation ? idx : layers.length - 1 - idx
              const isEncapsulating = showEncapsulation && packets.some(p => 
                p.stage === 'encapsulating' && (p.encapsulationLayer || 0) > layerIndex
              )
              const isDecapsulating = packets.some(p => 
                p.stage === 'decapsulating' && (p.encapsulationLayer || 0) >= layerIndex
              )
              const isActive = isEncapsulating || isDecapsulating
              
              return (
              <motion.div 
                key={idx} 
                className={`layer-item ${isActive ? 'active' : ''}`}
                animate={{
                  backgroundColor: isActive ? 'rgba(59, 130, 246, 0.1)' : 'transparent',
                  borderColor: isActive ? '#3b82f6' : '#e2e8f0'
                }}
                transition={{ duration: 0.3 }}
              >
                <div className="layer-name">
                  {layer.name}
                  {isActive && (
                    <motion.span
                      className="layer-status"
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                    >
                      {showEncapsulation ? '✓ 已封装' : '正在解封装...'}
                    </motion.span>
                  )}
                </div>
                <div className="layer-data">
                  {idx === 0 && '应用数据'}
                  {idx > 0 && idx < layers.length - 1 && (
                    <motion.span
                      animate={{ 
                        opacity: isActive ? 1 : 0.5 
                      }}
                    >
                      数据 + {isActive ? '头部' : '头部(待添加)'}
                    </motion.span>
                  )}
                  {idx === layers.length - 1 && '比特流'}
                </div>
              </motion.div>
            )})}
          </div>
        </div>
      </div>

      {selectedPacket && (
        <motion.div
          className="packet-details"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
        >
          <h3>数据包详情</h3>
          <div className="detail-item">
            <strong>源地址:</strong> {devices.find((d) => d.id === selectedPacket.source)?.name}
          </div>
          <div className="detail-item">
            <strong>目标地址:</strong> {devices.find((d) => d.id === selectedPacket.target)?.name}
          </div>
          <div className="detail-item">
            <strong>数据内容:</strong> {selectedPacket.data}
          </div>
          <div className="detail-item">
            <strong>传输进度:</strong> {Math.round(selectedPacket.progress)}%
          </div>
        </motion.div>
      )}

      <div className="explanation">
        <h2>数据包传输过程</h2>
        <div className="steps">
          <div className="step">
            <div className="step-number">1</div>
            <div className="step-content">
              <h4>封装</h4>
              <p>数据从应用层开始，逐层添加协议头部信息</p>
            </div>
          </div>
          <div className="step">
            <div className="step-number">2</div>
            <div className="step-content">
              <h4>路由</h4>
              <p>网络层根据目标地址选择最佳路径</p>
            </div>
          </div>
          <div className="step">
            <div className="step-number">3</div>
            <div className="step-content">
              <h4>转发</h4>
              <p>路由器根据路由表转发数据包</p>
            </div>
          </div>
          <div className="step">
            <div className="step-number">4</div>
            <div className="step-content">
              <h4>解封装</h4>
              <p>目标设备逐层去除头部，恢复原始数据</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

