import { useMemo, useState } from 'react'
import { motion } from 'framer-motion'
import './Protocols.css'

interface Protocol {
  id: string
  name: string
  fullName: string
  layer: string
  description: string
  features: string[]
  useCases: string[]
  color: string
}

const protocols: Protocol[] = [
  {
    id: 'http',
    name: 'HTTP',
    fullName: 'HyperText Transfer Protocol',
    layer: '应用层',
    description: '用于传输超文本的协议，是万维网的基础',
    features: ['无状态', '请求-响应模式', '基于TCP', '默认端口80'],
    useCases: ['网页浏览', 'API调用', 'RESTful服务'],
    color: '#3b82f6'
  },
  {
    id: 'https',
    name: 'HTTPS',
    fullName: 'HTTP Secure',
    layer: '应用层',
    description: 'HTTP的安全版本，使用TLS/SSL加密',
    features: ['加密传输', '身份验证', '数据完整性', '默认端口443'],
    useCases: ['安全网页', '在线支付', '登录认证'],
    color: '#10b981'
  },
  {
    id: 'tcp',
    name: 'TCP',
    fullName: 'Transmission Control Protocol',
    layer: '传输层',
    description: '面向连接的可靠传输协议',
    features: ['可靠传输', '流量控制', '拥塞控制', '全双工通信'],
    useCases: ['文件传输', '邮件', '网页浏览'],
    color: '#8b5cf6'
  },
  {
    id: 'udp',
    name: 'UDP',
    fullName: 'User Datagram Protocol',
    layer: '传输层',
    description: '无连接的不可靠传输协议',
    features: ['低延迟', '开销小', '无连接', '不保证顺序'],
    useCases: ['视频流', '在线游戏', 'DNS查询'],
    color: '#f59e0b'
  },
  {
    id: 'ip',
    name: 'IP',
    fullName: 'Internet Protocol',
    layer: '网络层',
    description: '网络层的核心协议，负责路由和转发',
    features: ['无连接', '尽力而为', '路由选择', '分片重组'],
    useCases: ['数据包路由', '网络互联', '地址分配'],
    color: '#ef4444'
  },
  {
    id: 'dns',
    name: 'DNS',
    fullName: 'Domain Name System',
    layer: '应用层',
    description: '域名解析系统，将域名转换为IP地址',
    features: ['分布式', '层次结构', '缓存机制', '默认端口53'],
    useCases: ['域名解析', '负载均衡', 'CDN'],
    color: '#06b6d4'
  },
  {
    id: 'ftp',
    name: 'FTP',
    fullName: 'File Transfer Protocol',
    layer: '应用层',
    description: '文件传输协议，用于在网络上传输文件',
    features: ['双向传输', '支持断点续传', '目录操作', '默认端口21'],
    useCases: ['文件上传', '文件下载', '网站维护'],
    color: '#ec4899'
  },
  {
    id: 'smtp',
    name: 'SMTP',
    fullName: 'Simple Mail Transfer Protocol',
    layer: '应用层',
    description: '简单邮件传输协议，用于发送邮件',
    features: ['文本协议', '可靠传输', '队列机制', '默认端口25'],
    useCases: ['邮件发送', '邮件服务器'],
    color: '#14b8a6'
  }
]

export default function Protocols() {
  const [selectedProtocol, setSelectedProtocol] = useState<Protocol | null>(null)
  const [filter, setFilter] = useState<string>('all')
  const comparisonProtocols = useMemo(() => protocols.slice(0, 5), [])
  const [hoveredProtocolId, setHoveredProtocolId] = useState<string>(comparisonProtocols[0].id)
  const hoveredProtocol = useMemo(
    () => protocols.find(p => p.id === hoveredProtocolId) ?? comparisonProtocols[0],
    [hoveredProtocolId, comparisonProtocols]
  )

  const filteredProtocols = filter === 'all' 
    ? protocols 
    : protocols.filter(p => p.layer === filter)

  const layers = ['all', '应用层', '传输层', '网络层']

  return (
    <div className="protocols-page">
      <div className="page-header">
        <h1>网络协议详解</h1>
        <p>深入了解各种网络协议的工作原理和应用场景</p>
      </div>

      <div className="filter-buttons">
        {layers.map((layer) => (
          <button
            key={layer}
            className={`filter-btn ${filter === layer ? 'active' : ''}`}
            onClick={() => setFilter(layer)}
          >
            {layer === 'all' ? '全部' : layer}
          </button>
        ))}
      </div>

      <div className="protocols-grid">
        {filteredProtocols.map((protocol) => (
          <motion.div
            key={protocol.id}
            className="protocol-card"
            style={{ '--protocol-color': protocol.color } as React.CSSProperties}
            onClick={() => setSelectedProtocol(selectedProtocol?.id === protocol.id ? null : protocol)}
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
          >
            <div className="protocol-header">
              <div className="protocol-icon" style={{ background: `${protocol.color}20`, color: protocol.color }}>
                {protocol.name}
              </div>
              <div className="protocol-title">
                <h3>{protocol.name}</h3>
                <p className="protocol-fullname">{protocol.fullName}</p>
              </div>
            </div>
            <div className="protocol-layer">
              <span>{protocol.layer}</span>
            </div>
            <p className="protocol-description">{protocol.description}</p>
          </motion.div>
        ))}
      </div>

      {selectedProtocol && (
        <motion.div
          className="protocol-details-modal"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: 20 }}
        >
          <div className="modal-header" style={{ borderLeftColor: selectedProtocol.color }}>
            <h2>{selectedProtocol.name} - {selectedProtocol.fullName}</h2>
            <button className="close-btn" onClick={() => setSelectedProtocol(null)}>×</button>
          </div>
          <div className="modal-content">
            <div className="detail-section">
              <h4>所属层级</h4>
              <p>{selectedProtocol.layer}</p>
            </div>
            <div className="detail-section">
              <h4>协议描述</h4>
              <p>{selectedProtocol.description}</p>
            </div>
            <div className="detail-section">
              <h4>主要特性</h4>
              <ul>
                {selectedProtocol.features.map((feature, idx) => (
                  <li key={idx}>{feature}</li>
                ))}
              </ul>
            </div>
            <div className="detail-section">
              <h4>应用场景</h4>
              <ul>
                {selectedProtocol.useCases.map((useCase, idx) => (
                  <li key={idx}>{useCase}</li>
                ))}
              </ul>
            </div>
          </div>
        </motion.div>
      )}

      <div className="protocol-comparison">
        <h2>协议对比</h2>
        <div className="comparison-table">
          <div className="comparison-header">
            <div>协议</div>
            <div>层级</div>
            <div>连接方式</div>
            <div>可靠性</div>
          </div>
          {comparisonProtocols.map((protocol) => (
            <div
              key={protocol.id}
              className={`comparison-row ${hoveredProtocolId === protocol.id ? 'active' : ''}`}
              onMouseEnter={() => setHoveredProtocolId(protocol.id)}
              onFocus={() => setHoveredProtocolId(protocol.id)}
              tabIndex={0}
            >
              <div><strong>{protocol.name}</strong></div>
              <div>{protocol.layer}</div>
              <div>
                {protocol.id === 'tcp' ? '面向连接' : protocol.id === 'udp' ? '无连接' : '基于TCP/UDP'}
              </div>
              <div>
                {protocol.id === 'tcp' ? '可靠' : protocol.id === 'udp' ? '不可靠' : '取决于传输层'}
              </div>
            </div>
          ))}
        </div>
        {hoveredProtocol && (
          <div className="comparison-hint">
            <div className="hint-header">
              <h3>更多提示 · {hoveredProtocol.name}</h3>
              <span>{hoveredProtocol.layer}</span>
            </div>
            <p>{hoveredProtocol.description}</p>
            <div className="hint-tags">
              {hoveredProtocol.features.slice(0, 2).map(feature => (
                <span key={feature}>{feature}</span>
              ))}
              <span className="hint-usecase">
                常见应用：{hoveredProtocol.useCases.join('、')}
              </span>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}

