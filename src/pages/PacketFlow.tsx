import { useState, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Play, Pause, RotateCcw } from 'lucide-react'
import './PacketFlow.css'

interface Packet {
  id: number
  source: string
  target: string
  data: string
  progress: number
  layer: number
}

export default function PacketFlow() {
  const [isPlaying, setIsPlaying] = useState(false)
  const [packets, setPackets] = useState<Packet[]>([])
  const [selectedPacket, setSelectedPacket] = useState<Packet | null>(null)

  const devices = [
    { id: 'client1', name: '客户端A', x: 100, y: 200, type: 'client' },
    { id: 'router1', name: '路由器1', x: 400, y: 200, type: 'router' },
    { id: 'router2', name: '路由器2', x: 700, y: 200, type: 'router' },
    { id: 'server1', name: '服务器B', x: 1000, y: 200, type: 'server' }
  ]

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
        const newPackets = prev.map((p) => ({
          ...p,
          progress: Math.min(p.progress + 2, 100)
        }))

        if (newPackets.some((p) => p.progress >= 100)) {
          setIsPlaying(false)
        }

        return newPackets.filter((p) => p.progress < 100)
      })
    }, 50)

    return () => clearInterval(interval)
  }, [isPlaying, packets])

  const startFlow = () => {
    const newPacket: Packet = {
      id: Date.now(),
      source: 'client1',
      target: 'server1',
      data: 'HTTP请求',
      progress: 0,
      layer: 0
    }
    setPackets([newPacket])
    setIsPlaying(true)
  }

  const reset = () => {
    setPackets([])
    setIsPlaying(false)
    setSelectedPacket(null)
  }

  const getPacketPosition = (packet: Packet) => {
    const sourceDevice = devices.find((d) => d.id === packet.source)!
    const targetDevice = devices.find((d) => d.id === packet.target)!
    const totalDistance = targetDevice.x - sourceDevice.x
    const currentX = sourceDevice.x + (totalDistance * packet.progress) / 100
    return { x: currentX, y: 200 }
  }

  return (
    <div className="packet-flow-page">
      <div className="page-header">
        <h1>数据包流动演示</h1>
        <p>可视化数据包在网络中的传输过程</p>
      </div>

      <div className="controls">
        <button onClick={startFlow} disabled={isPlaying} className="control-btn">
          <Play size={18} />
          开始传输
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
        <div className="network-diagram">
          <div className="devices">
            {devices.map((device) => (
              <motion.div
                key={device.id}
                className={`device device-${device.type}`}
                style={{ left: device.x, top: device.y }}
                initial={{ scale: 0 }}
                animate={{ scale: 1 }}
                transition={{ delay: 0.2 }}
              >
                <div className="device-icon"></div>
                <div className="device-label">{device.name}</div>
              </motion.div>
            ))}
          </div>

          <svg className="connection-lines" viewBox="0 0 1200 400" preserveAspectRatio="none">
            <line x1="150" y1="200" x2="400" y2="200" stroke="#94a3b8" strokeWidth="2" />
            <line x1="450" y1="200" x2="700" y2="200" stroke="#94a3b8" strokeWidth="2" />
            <line x1="750" y1="200" x2="1000" y2="200" stroke="#94a3b8" strokeWidth="2" />
          </svg>

          <AnimatePresence>
            {packets.map((packet) => {
              const pos = getPacketPosition(packet)
              return (
                <motion.div
                  key={packet.id}
                  className="packet"
                  style={{ left: pos.x, top: pos.y }}
                  initial={{ opacity: 0, scale: 0 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0 }}
                  onClick={() => setSelectedPacket(packet)}
                >
                  <div className="packet-content">{packet.data}</div>
                </motion.div>
              )
            })}
          </AnimatePresence>
        </div>

        <div className="layer-stack">
          <h3>数据封装过程</h3>
          <div className="layers">
            {layers.map((layer, idx) => (
              <div key={idx} className="layer-item">
                <div className="layer-name">{layer.name}</div>
                <div className="layer-data">
                  {idx === 0 && '应用数据'}
                  {idx > 0 && idx < layers.length - 1 && '数据 + 头部'}
                  {idx === layers.length - 1 && '比特流'}
                </div>
              </div>
            ))}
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

