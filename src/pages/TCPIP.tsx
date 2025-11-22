import { useState } from 'react'
import { motion } from 'framer-motion'
import './TCPIP.css'

interface TCPIPLayer {
  id: number
  name: string
  description: string
  protocols: string[]
  color: string
  osiMapping: string
}

const tcpipLayers: TCPIPLayer[] = [
  {
    id: 4,
    name: '应用层',
    description: '提供应用程序与网络之间的接口，包含各种应用协议',
    protocols: ['HTTP', 'HTTPS', 'FTP', 'SMTP', 'POP3', 'IMAP', 'DNS', 'DHCP', 'SSH', 'Telnet'],
    color: '#ef4444',
    osiMapping: '应用层 + 表示层 + 会话层'
  },
  {
    id: 3,
    name: '传输层',
    description: '提供端到端的数据传输服务，确保数据的可靠传输',
    protocols: ['TCP', 'UDP', 'SCTP'],
    color: '#3b82f6',
    osiMapping: '传输层'
  },
  {
    id: 2,
    name: '网络层',
    description: '负责数据包的路由和转发，实现不同网络间的通信',
    protocols: ['IP', 'ICMP', 'IGMP', 'ARP', 'RARP'],
    color: '#8b5cf6',
    osiMapping: '网络层'
  },
  {
    id: 1,
    name: '网络接口层',
    description: '负责在物理网络上传输数据帧',
    protocols: ['Ethernet', 'Wi-Fi', 'PPP', 'Frame Relay'],
    color: '#10b981',
    osiMapping: '数据链路层 + 物理层'
  }
]

export default function TCPIP() {
  const [selectedLayer, setSelectedLayer] = useState<TCPIPLayer | null>(null)

  return (
    <div className="tcpip-page">
      <div className="page-header">
        <h1>TCP/IP协议栈</h1>
        <p>互联网协议族（Internet Protocol Suite）</p>
      </div>

      <div className="tcpip-container">
        <div className="tcpip-layers">
          {tcpipLayers.map((layer) => (
            <motion.div
              key={layer.id}
              className={`tcpip-layer ${selectedLayer?.id === layer.id ? 'selected' : ''}`}
              style={{ '--layer-color': layer.color } as React.CSSProperties}
              onClick={() => setSelectedLayer(selectedLayer?.id === layer.id ? null : layer)}
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
            >
              <div className="layer-number">{layer.id}</div>
              <div className="layer-content">
                <h3>{layer.name}</h3>
                <p>{layer.description}</p>
              </div>
            </motion.div>
          ))}
        </div>

        {selectedLayer && (
          <motion.div
            className="layer-details"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
          >
            <div className="details-header" style={{ borderLeftColor: selectedLayer.color }}>
              <h2>{selectedLayer.name}</h2>
            </div>
            <div className="details-content">
              <div className="details-section">
                <h4>功能描述</h4>
                <p>{selectedLayer.description}</p>
              </div>
              <div className="details-section">
                <h4>对应OSI模型</h4>
                <p>{selectedLayer.osiMapping}</p>
              </div>
              <div className="details-section">
                <h4>主要协议</h4>
                <div className="protocols-grid">
                  {selectedLayer.protocols.map((protocol, idx) => (
                    <div key={idx} className="protocol-card">
                      {protocol}
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </motion.div>
        )}
      </div>

      <div className="comparison-section">
        <h2>TCP/IP vs OSI模型对比</h2>
        <div className="comparison-table">
          <div className="comparison-row header">
            <div>TCP/IP层</div>
            <div>OSI层</div>
            <div>主要功能</div>
          </div>
          <div className="comparison-row">
            <div>应用层</div>
            <div>应用层、表示层、会话层</div>
            <div>应用程序接口</div>
          </div>
          <div className="comparison-row">
            <div>传输层</div>
            <div>传输层</div>
            <div>端到端数据传输</div>
          </div>
          <div className="comparison-row">
            <div>网络层</div>
            <div>网络层</div>
            <div>路由和转发</div>
          </div>
          <div className="comparison-row">
            <div>网络接口层</div>
            <div>数据链路层、物理层</div>
            <div>物理传输</div>
          </div>
        </div>
      </div>

      <div className="protocol-details">
        <h2>核心协议详解</h2>
        <div className="protocol-cards">
          <div className="protocol-detail-card">
            <h3>TCP (传输控制协议)</h3>
            <ul>
              <li>面向连接的可靠传输</li>
              <li>三次握手建立连接</li>
              <li>流量控制和拥塞控制</li>
              <li>适用于需要可靠传输的应用</li>
            </ul>
          </div>
          <div className="protocol-detail-card">
            <h3>UDP (用户数据报协议)</h3>
            <ul>
              <li>无连接的不可靠传输</li>
              <li>低延迟，开销小</li>
              <li>不保证数据顺序和完整性</li>
              <li>适用于实时应用</li>
            </ul>
          </div>
          <div className="protocol-detail-card">
            <h3>IP (网际协议)</h3>
            <ul>
              <li>无连接的数据报服务</li>
              <li>负责路由和转发</li>
              <li>IPv4和IPv6两个版本</li>
              <li>网络层的核心协议</li>
            </ul>
          </div>
        </div>
      </div>
    </div>
  )
}

