import { useState } from 'react'
import { motion } from 'framer-motion'
import './AdvancedRouting.css'

interface RoutingProtocol {
  id: string
  name: string
  fullName: string
  category: string
  description: string
  features: string[]
  advantages: string[]
  disadvantages: string[]
  useCases: string[]
  technicalDetails: {
    algorithm?: string
    metric?: string
    updateType?: string
    convergence?: string
    scalability?: string
  }
  color: string
}

const routingProtocols: RoutingProtocol[] = [
  {
    id: 'ospf',
    name: 'OSPF',
    fullName: 'Open Shortest Path First',
    category: '链路状态路由协议',
    description: 'OSPF是一种基于链路状态的路由协议，使用Dijkstra算法计算最短路径，广泛用于企业网络和ISP内部网络。',
    features: [
      '链路状态数据库(LSDB)',
      'Dijkstra最短路径算法',
      '支持VLSM和CIDR',
      '快速收敛',
      '支持多区域设计',
      '认证机制',
      '负载均衡'
    ],
    advantages: [
      '收敛速度快',
      '支持大型网络',
      '无路由环路',
      '支持多路径负载均衡',
      '详细的网络拓扑信息'
    ],
    disadvantages: [
      'CPU和内存消耗较高',
      '配置相对复杂',
      '需要网络规划',
      '不适合小型网络'
    ],
    useCases: [
      '企业网络',
      'ISP内部网络',
      '大型园区网络',
      '需要快速收敛的网络'
    ],
    technicalDetails: {
      algorithm: 'Dijkstra (SPF)',
      metric: 'Cost (基于带宽)',
      updateType: '增量更新',
      convergence: '快速 (秒级)',
      scalability: '支持大型网络 (数千路由器)'
    },
    color: '#3b82f6'
  },
  {
    id: 'isis',
    name: 'IS-IS',
    fullName: 'Intermediate System to Intermediate System',
    category: '链路状态路由协议',
    description: 'IS-IS最初为OSI网络设计，后来扩展到支持IP路由。在运营商网络中广泛使用，具有优秀的扩展性和稳定性。',
    features: [
      '链路状态协议',
      '支持CLNS和IP',
      '分层架构(Level 1/2)',
      'TLV编码',
      '快速收敛',
      '支持多拓扑',
      '高度可扩展'
    ],
    advantages: [
      '运营商级稳定性',
      '优秀的扩展性',
      '支持IPv4和IPv6',
      '灵活的TLV结构',
      '分层设计减少开销'
    ],
    disadvantages: [
      '配置复杂',
      '学习曲线陡峭',
      '在企业网络中使用较少',
      '文档和资源相对较少'
    ],
    useCases: [
      '运营商核心网络',
      '大型ISP网络',
      '数据中心网络',
      '需要高扩展性的网络'
    ],
    technicalDetails: {
      algorithm: 'Dijkstra (SPF)',
      metric: '默认metric或wide metric',
      updateType: '增量更新',
      convergence: '快速 (秒级)',
      scalability: '极高 (支持数万路由器)'
    },
    color: '#8b5cf6'
  },
  {
    id: 'bgp',
    name: 'BGP',
    fullName: 'Border Gateway Protocol',
    category: '路径向量路由协议',
    description: 'BGP是互联网的核心路由协议，用于在不同自治系统(AS)之间交换路由信息。它是唯一用于互联网骨干网的路由协议。',
    features: [
      '路径向量协议',
      '基于TCP (端口179)',
      '丰富的路径属性',
      '策略控制',
      '支持CIDR',
      '路由聚合',
      '多协议扩展(MP-BGP)'
    ],
    advantages: [
      '互联网标准',
      '强大的策略控制',
      '支持大规模网络',
      '灵活的路由选择',
      '支持IPv4/IPv6/VPN'
    ],
    disadvantages: [
      '收敛速度较慢',
      '配置复杂',
      '需要深入理解',
      '不适合小型网络'
    ],
    useCases: [
      '互联网骨干网',
      'ISP之间互联',
      '企业多站点连接',
      'MPLS VPN',
      '数据中心互联'
    ],
    technicalDetails: {
      algorithm: '路径向量',
      metric: 'AS路径、本地优先级等',
      updateType: '增量更新',
      convergence: '较慢 (分钟级)',
      scalability: '极高 (支持整个互联网)'
    },
    color: '#ef4444'
  },
  {
    id: 'stp',
    name: 'STP',
    fullName: 'Spanning Tree Protocol',
    category: '二层环路防止协议',
    description: 'STP用于在交换网络中防止环路，通过阻塞冗余链路来创建无环的树形拓扑。有多种变体如RSTP、MSTP等。',
    features: [
      '防止二层环路',
      '自动拓扑发现',
      '冗余链路备份',
      '端口状态管理',
      '根桥选举',
      '路径成本计算'
    ],
    advantages: [
      '自动防止环路',
      '支持冗余设计',
      '标准协议',
      '自动故障恢复'
    ],
    disadvantages: [
      '收敛速度慢(传统STP)',
      '阻塞端口浪费带宽',
      '需要网络规划',
      '可能影响网络性能'
    ],
    useCases: [
      '交换网络',
      '冗余链路设计',
      '防止广播风暴',
      '网络环路防护'
    ],
    technicalDetails: {
      algorithm: '生成树算法',
      metric: '路径成本',
      updateType: '拓扑变化',
      convergence: '慢 (30-50秒，传统STP)',
      scalability: '中等 (数百交换机)'
    },
    color: '#10b981'
  }
]

export default function AdvancedRouting() {
  const [selectedProtocol, setSelectedProtocol] = useState<RoutingProtocol | null>(null)
  const [filter, setFilter] = useState<string>('all')

  const filteredProtocols = filter === 'all' 
    ? routingProtocols 
    : routingProtocols.filter(p => p.category === filter)

  const categories = ['all', '链路状态路由协议', '路径向量路由协议', '二层环路防止协议']

  return (
    <div className="advanced-routing-page">
      <div className="page-header">
        <h1>高级路由协议</h1>
        <p>深入学习企业级和运营商级路由协议，掌握大型网络的设计与优化</p>
      </div>

      <div className="filter-buttons">
        {categories.map((category) => (
          <button
            key={category}
            className={`filter-btn ${filter === category ? 'active' : ''}`}
            onClick={() => setFilter(category)}
          >
            {category === 'all' ? '全部' : category}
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
            <div className="protocol-category">
              <span>{protocol.category}</span>
            </div>
            <p className="protocol-description">{protocol.description}</p>
            <div className="protocol-preview">
              <div className="preview-item">
                <span className="preview-label">算法:</span>
                <span>{protocol.technicalDetails.algorithm || 'N/A'}</span>
              </div>
              <div className="preview-item">
                <span className="preview-label">收敛:</span>
                <span>{protocol.technicalDetails.convergence || 'N/A'}</span>
              </div>
            </div>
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
              <h4>协议类别</h4>
              <p>{selectedProtocol.category}</p>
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
              <h4>技术细节</h4>
              <div className="technical-details">
                {selectedProtocol.technicalDetails.algorithm && (
                  <div className="tech-item">
                    <span className="tech-label">算法:</span>
                    <span>{selectedProtocol.technicalDetails.algorithm}</span>
                  </div>
                )}
                {selectedProtocol.technicalDetails.metric && (
                  <div className="tech-item">
                    <span className="tech-label">度量值:</span>
                    <span>{selectedProtocol.technicalDetails.metric}</span>
                  </div>
                )}
                {selectedProtocol.technicalDetails.updateType && (
                  <div className="tech-item">
                    <span className="tech-label">更新方式:</span>
                    <span>{selectedProtocol.technicalDetails.updateType}</span>
                  </div>
                )}
                {selectedProtocol.technicalDetails.convergence && (
                  <div className="tech-item">
                    <span className="tech-label">收敛速度:</span>
                    <span>{selectedProtocol.technicalDetails.convergence}</span>
                  </div>
                )}
                {selectedProtocol.technicalDetails.scalability && (
                  <div className="tech-item">
                    <span className="tech-label">扩展性:</span>
                    <span>{selectedProtocol.technicalDetails.scalability}</span>
                  </div>
                )}
              </div>
            </div>
            <div className="detail-section">
              <h4>优势</h4>
              <ul>
                {selectedProtocol.advantages.map((advantage, idx) => (
                  <li key={idx} className="advantage-item">{advantage}</li>
                ))}
              </ul>
            </div>
            <div className="detail-section">
              <h4>劣势</h4>
              <ul>
                {selectedProtocol.disadvantages.map((disadvantage, idx) => (
                  <li key={idx} className="disadvantage-item">{disadvantage}</li>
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
            <div>类型</div>
            <div>算法</div>
            <div>收敛速度</div>
            <div>扩展性</div>
            <div>主要应用</div>
          </div>
          {routingProtocols.map((protocol) => (
            <div key={protocol.id} className="comparison-row">
              <div><strong>{protocol.name}</strong></div>
              <div>{protocol.category}</div>
              <div>{protocol.technicalDetails.algorithm || 'N/A'}</div>
              <div>{protocol.technicalDetails.convergence || 'N/A'}</div>
              <div>{protocol.technicalDetails.scalability || 'N/A'}</div>
              <div>{protocol.useCases[0]}</div>
            </div>
          ))}
        </div>
      </div>

      <div className="learning-tips">
        <h2>学习建议</h2>
        <div className="tips-grid">
          <div className="tip-card">
            <h3>📚 基础知识</h3>
            <p>在学习高级路由协议之前，建议先掌握：</p>
            <ul>
              <li>IP路由基础</li>
              <li>网络拓扑结构</li>
              <li>路由表工作原理</li>
              <li>网络分层设计</li>
            </ul>
          </div>
          <div className="tip-card">
            <h3>🎯 实践建议</h3>
            <p>通过以下方式加深理解：</p>
            <ul>
              <li>使用模拟器(GNS3/EVE-NG)实验</li>
              <li>分析实际网络拓扑</li>
              <li>配置小型测试网络</li>
              <li>观察路由表变化</li>
            </ul>
          </div>
          <div className="tip-card">
            <h3>💡 进阶学习</h3>
            <p>深入学习的重点：</p>
            <ul>
              <li>协议报文格式</li>
              <li>算法实现原理</li>
              <li>故障排查技巧</li>
              <li>性能优化方法</li>
            </ul>
          </div>
        </div>
      </div>
    </div>
  )
}

