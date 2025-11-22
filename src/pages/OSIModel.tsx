import { useState } from 'react'
import { motion } from 'framer-motion'
import './OSIModel.css'

interface OSILayer {
  id: number
  name: string
  fullName: string
  description: string
  examples: string[]
  color: string
}

const osiLayers: OSILayer[] = [
  {
    id: 7,
    name: '应用层',
    fullName: 'Application Layer',
    description: '为用户提供网络服务接口，如HTTP、FTP、SMTP等协议',
    examples: ['HTTP', 'HTTPS', 'FTP', 'SMTP', 'DNS', 'SSH'],
    color: '#ef4444'
  },
  {
    id: 6,
    name: '表示层',
    fullName: 'Presentation Layer',
    description: '负责数据格式转换、加密解密、数据压缩',
    examples: ['SSL/TLS', 'JPEG', 'MPEG', 'ASCII', 'EBCDIC'],
    color: '#f59e0b'
  },
  {
    id: 5,
    name: '会话层',
    fullName: 'Session Layer',
    description: '建立、管理和终止会话连接',
    examples: ['RPC', 'NetBIOS', 'PPTP', 'SQL'],
    color: '#10b981'
  },
  {
    id: 4,
    name: '传输层',
    fullName: 'Transport Layer',
    description: '提供端到端的数据传输服务，确保数据可靠传输',
    examples: ['TCP', 'UDP', 'SCTP'],
    color: '#3b82f6'
  },
  {
    id: 3,
    name: '网络层',
    fullName: 'Network Layer',
    description: '负责路由选择和数据包转发，实现不同网络间的通信',
    examples: ['IP', 'ICMP', 'ARP', 'RIP', 'OSPF'],
    color: '#8b5cf6'
  },
  {
    id: 2,
    name: '数据链路层',
    fullName: 'Data Link Layer',
    description: '在物理连接上提供可靠的数据传输，进行错误检测和纠正',
    examples: ['Ethernet', 'PPP', 'Frame Relay', 'VLAN'],
    color: '#06b6d4'
  },
  {
    id: 1,
    name: '物理层',
    fullName: 'Physical Layer',
    description: '定义物理传输介质和电气特性，传输原始比特流',
    examples: ['双绞线', '光纤', '无线电', '同轴电缆'],
    color: '#64748b'
  }
]

export default function OSIModel() {
  const [selectedLayer, setSelectedLayer] = useState<OSILayer | null>(null)
  const [hoveredLayer, setHoveredLayer] = useState<number | null>(null)
  const [isAnimating, setIsAnimating] = useState(false)
  const [currentAnimatingLayer, setCurrentAnimatingLayer] = useState<number | null>(null)

  const startAnimation = () => {
    setIsAnimating(true)
    let layerIndex = 0
    
    const animateNext = () => {
      if (layerIndex < osiLayers.length) {
        setCurrentAnimatingLayer(osiLayers[layerIndex].id)
        setSelectedLayer(osiLayers[layerIndex])
        layerIndex++
        setTimeout(animateNext, 2000)
      } else {
        setIsAnimating(false)
        setCurrentAnimatingLayer(null)
      }
    }
    
    animateNext()
  }

  return (
    <div className="osi-model-page">
      <div className="page-header">
        <h1>OSI七层模型</h1>
        <p>开放系统互联参考模型（Open Systems Interconnection Reference Model）</p>
        <button onClick={startAnimation} disabled={isAnimating} className="demo-btn">
          {isAnimating ? '演示中...' : '自动演示'}
        </button>
      </div>

      <div className="osi-container">
        <div className="osi-layers">
          {osiLayers.map((layer) => (
            <motion.div
              key={layer.id}
              className={`osi-layer ${selectedLayer?.id === layer.id ? 'selected' : ''} ${hoveredLayer === layer.id ? 'hovered' : ''} ${currentAnimatingLayer === layer.id ? 'animating' : ''}`}
              style={{ 
                '--layer-color': layer.color,
                zIndex: 8 - layer.id
              } as React.CSSProperties}
              onClick={() => {
                setSelectedLayer(selectedLayer?.id === layer.id ? null : layer)
                setIsAnimating(false)
              }}
              onHoverStart={() => setHoveredLayer(layer.id)}
              onHoverEnd={() => setHoveredLayer(null)}
              whileHover={{ scale: 1.02, x: 10 }}
              whileTap={{ scale: 0.98 }}
              animate={currentAnimatingLayer === layer.id ? {
                scale: [1, 1.05, 1],
                x: [0, 15, 0]
              } : {}}
              transition={{
                duration: 0.6,
                repeat: currentAnimatingLayer === layer.id ? Infinity : 0,
                repeatType: "reverse"
              }}
            >
              <div className="layer-number">{layer.id}</div>
              <div className="layer-content">
                <h3>{layer.name}</h3>
                <p className="layer-fullname">{layer.fullName}</p>
              </div>
            </motion.div>
          ))}
        </div>

        {selectedLayer && (
          <motion.div
            className="layer-details"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 20 }}
          >
            <div className="details-header" style={{ borderLeftColor: selectedLayer.color }}>
              <h2>{selectedLayer.name} ({selectedLayer.fullName})</h2>
            </div>
            <div className="details-content">
              <div className="details-section">
                <h4>功能描述</h4>
                <p>{selectedLayer.description}</p>
              </div>
              <div className="details-section">
                <h4>典型协议/技术</h4>
                <div className="examples">
                  {selectedLayer.examples.map((example, idx) => (
                    <span key={idx} className="example-tag">{example}</span>
                  ))}
                </div>
              </div>
            </div>
          </motion.div>
        )}
      </div>

      <div className="data-flow-demo">
        <h2>数据流动演示</h2>
        <div className="flow-diagram">
          <div className="flow-direction">
            <div className="flow-label">发送端（封装）</div>
            <motion.div 
              className="flow-arrow"
              animate={{ y: [0, 10, 0] }}
              transition={{ duration: 2, repeat: Infinity }}
            >
              ↓
            </motion.div>
            <div className="flow-label">接收端（解封装）</div>
          </div>
          <div className="flow-layers">
            {osiLayers.slice().reverse().map((layer, idx) => (
              <motion.div 
                key={layer.id} 
                className="flow-layer" 
                style={{ '--layer-color': layer.color } as React.CSSProperties}
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: idx * 0.1 }}
                whileHover={{ scale: 1.05, x: 10 }}
              >
                <div className="flow-layer-name">{layer.name}</div>
                <div className="flow-layer-data">
                  {idx === 0 && '数据'}
                  {idx > 0 && idx < osiLayers.length - 1 && '数据 + 头部'}
                  {idx === osiLayers.length - 1 && '比特流'}
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}

