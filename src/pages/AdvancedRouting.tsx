import { useState, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Play, Pause, RotateCcw, Network, Zap } from 'lucide-react'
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

// OSPF最短路径演示组件
function OSPFDemo() {
  const [isPlaying, setIsPlaying] = useState(false)
  const [currentStep, setCurrentStep] = useState(0)
  const [selectedPath, setSelectedPath] = useState<number[]>([])

  // 简化的网络拓扑：节点和链路
  const nodes = [
    { id: 0, name: 'A', x: 50, y: 150 },
    { id: 1, name: 'B', x: 200, y: 100 },
    { id: 2, name: 'C', x: 200, y: 200 },
    { id: 3, name: 'D', x: 350, y: 150 },
    { id: 4, name: 'E', x: 500, y: 150 }
  ]

  const links = [
    { from: 0, to: 1, cost: 10, label: '10' },
    { from: 0, to: 2, cost: 5, label: '5' },
    { from: 1, to: 3, cost: 2, label: '2' },
    { from: 2, to: 3, cost: 8, label: '8' },
    { from: 3, to: 4, cost: 3, label: '3' },
    { from: 1, to: 4, cost: 15, label: '15' }
  ]

  // Dijkstra算法计算最短路径
  const calculateShortestPath = (start: number, end: number) => {
    const distances: { [key: number]: number } = {}
    const previous: { [key: number]: number | null } = {}
    const unvisited = new Set(nodes.map(n => n.id))

    nodes.forEach(node => {
      distances[node.id] = node.id === start ? 0 : Infinity
      previous[node.id] = null
    })

    while (unvisited.size > 0) {
      const current = Array.from(unvisited).reduce((min, node) => 
        distances[node] < distances[min] ? node : min
      )

      unvisited.delete(current)

      links
        .filter(link => link.from === current || link.to === current)
        .forEach(link => {
          const neighbor = link.from === current ? link.to : link.from
          const alt = distances[current] + link.cost
          if (alt < distances[neighbor]) {
            distances[neighbor] = alt
            previous[neighbor] = current
          }
        })
    }

    const path: number[] = []
    let current: number | null = end
    while (current !== null) {
      path.unshift(current)
      current = previous[current]
    }
    return path
  }

  const shortestPath = calculateShortestPath(0, 4)

  useEffect(() => {
    if (isPlaying && currentStep < shortestPath.length - 1) {
      const timer = setTimeout(() => {
        setCurrentStep(prev => prev + 1)
        setSelectedPath(shortestPath.slice(0, currentStep + 2))
      }, 1000)
      return () => clearTimeout(timer)
    } else if (currentStep >= shortestPath.length - 1) {
      setIsPlaying(false)
    }
  }, [isPlaying, currentStep, shortestPath])

  const reset = () => {
    setIsPlaying(false)
    setCurrentStep(0)
    setSelectedPath([])
  }

  const start = () => {
    reset()
    setIsPlaying(true)
    setSelectedPath([shortestPath[0]])
  }

  return (
    <div className="interactive-demo">
      <div className="demo-header">
        <h3>OSPF最短路径计算演示</h3>
        <p>演示Dijkstra算法如何计算从节点A到节点E的最短路径</p>
      </div>
      <div className="demo-controls">
        <button onClick={start} disabled={isPlaying} className="demo-btn">
          <Play size={16} />
          开始演示
        </button>
        <button onClick={() => setIsPlaying(false)} disabled={!isPlaying} className="demo-btn">
          <Pause size={16} />
          暂停
        </button>
        <button onClick={reset} className="demo-btn">
          <RotateCcw size={16} />
          重置
        </button>
      </div>
      <div className="network-topology">
        <svg width="600" height="300" style={{ border: '1px solid var(--border)', borderRadius: '8px' }}>
          {/* 绘制链路 */}
          {links.map((link, idx) => {
            const fromNode = nodes[link.from]
            const toNode = nodes[link.to]
            const isInPath = selectedPath.includes(link.from) && selectedPath.includes(link.to) &&
              Math.abs(selectedPath.indexOf(link.from) - selectedPath.indexOf(link.to)) === 1
            return (
              <g key={idx}>
                <line
                  x1={fromNode.x}
                  y1={fromNode.y}
                  x2={toNode.x}
                  y2={toNode.y}
                  stroke={isInPath ? '#3b82f6' : '#94a3b8'}
                  strokeWidth={isInPath ? 3 : 2}
                  strokeDasharray={isInPath ? '0' : '5,5'}
                />
                <text
                  x={(fromNode.x + toNode.x) / 2}
                  y={(fromNode.y + toNode.y) / 2 - 10}
                  fill={isInPath ? '#3b82f6' : '#64748b'}
                  fontSize="12"
                  fontWeight={isInPath ? 'bold' : 'normal'}
                  textAnchor="middle"
                >
                  {link.label}
                </text>
              </g>
            )
          })}
          {/* 绘制节点 */}
          {nodes.map((node) => {
            const isInPath = selectedPath.includes(node.id)
            const isCurrent = selectedPath[selectedPath.length - 1] === node.id
            return (
              <g key={node.id}>
                <circle
                  cx={node.x}
                  cy={node.y}
                  r={isCurrent ? 25 : 20}
                  fill={isInPath ? '#3b82f6' : '#e2e8f0'}
                  stroke={isCurrent ? '#1e40af' : '#94a3b8'}
                  strokeWidth={isCurrent ? 3 : 2}
                />
                <text
                  x={node.x}
                  y={node.y + 5}
                  fill={isInPath ? 'white' : '#475569'}
                  fontSize="16"
                  fontWeight="bold"
                  textAnchor="middle"
                >
                  {node.name}
                </text>
              </g>
            )
          })}
        </svg>
      </div>
      <div className="demo-info">
        <p><strong>最短路径：</strong> {shortestPath.map(i => nodes[i].name).join(' → ')}</p>
        <p><strong>总成本：</strong> {
          shortestPath.slice(0, -1).reduce((sum, nodeId, idx) => {
            const nextNodeId = shortestPath[idx + 1]
            const link = links.find(l => 
              (l.from === nodeId && l.to === nextNodeId) || 
              (l.from === nextNodeId && l.to === nodeId)
            )
            return sum + (link?.cost || 0)
          }, 0)
        }</p>
      </div>
    </div>
  )
}

// BGP路径选择演示组件
function BGPDemo() {
  const [selectedRoute, setSelectedRoute] = useState<number | null>(null)

  const routes = [
    {
      id: 1,
      network: '10.0.0.0/8',
      asPath: '64512 64513 64514',
      localPref: 100,
      origin: 'IGP',
      med: 0,
      selected: false,
      description: '通过AS 64512 → 64513 → 64514'
    },
    {
      id: 2,
      network: '10.0.0.0/8',
      asPath: '64512 64515',
      localPref: 200,
      origin: 'IGP',
      med: 0,
      selected: false,
      description: '通过AS 64512 → 64515（更高本地优先级）'
    },
    {
      id: 3,
      network: '10.0.0.0/8',
      asPath: '64512 64516 64517',
      localPref: 100,
      origin: 'EGP',
      med: 10,
      selected: false,
      description: '通过AS 64512 → 64516 → 64517（AS路径更长）'
    }
  ]

  const selectRoute = (routeId: number) => {
    setSelectedRoute(routeId)
  }

  // BGP路径选择规则（简化版）
  const getSelectionReason = (routeId: number) => {
    const route = routes.find(r => r.id === routeId)
    if (!route) return ''
    
    if (route.localPref > 100) return '选择原因：本地优先级最高（200 > 100）'
    if (route.asPath.split(' ').length < 3) return '选择原因：AS路径最短'
    return '选择原因：其他路由被淘汰'
  }

  return (
    <div className="interactive-demo">
      <div className="demo-header">
        <h3>BGP路径选择演示</h3>
        <p>BGP按照优先级选择最佳路径：本地优先级 &gt; AS路径长度 &gt; 起源类型 &gt; MED值</p>
      </div>
      <div className="bgp-routes">
        {routes.map((route) => (
          <div
            key={route.id}
            className={`bgp-route-card ${selectedRoute === route.id ? 'selected' : ''}`}
            onClick={() => selectRoute(route.id)}
          >
            <div className="route-header">
              <h4>{route.network}</h4>
              {selectedRoute === route.id && <span className="selected-badge">✓ 已选择</span>}
            </div>
            <div className="route-attributes">
              <div className="attr-item">
                <span className="attr-label">AS路径:</span>
                <span className="attr-value">{route.asPath}</span>
              </div>
              <div className="attr-item">
                <span className="attr-label">本地优先级:</span>
                <span className="attr-value">{route.localPref}</span>
              </div>
              <div className="attr-item">
                <span className="attr-label">起源:</span>
                <span className="attr-value">{route.origin}</span>
              </div>
              <div className="attr-item">
                <span className="attr-label">MED:</span>
                <span className="attr-value">{route.med}</span>
              </div>
            </div>
            <p className="route-description">{route.description}</p>
            {selectedRoute === route.id && (
              <div className="selection-reason">
                {getSelectionReason(route.id)}
              </div>
            )}
          </div>
        ))}
      </div>
      <div className="demo-info">
        <p><strong>提示：</strong>点击路由卡片查看BGP如何选择最佳路径</p>
      </div>
    </div>
  )
}

// STP生成树演示组件
function STPDemo() {
  const [isPlaying, setIsPlaying] = useState(false)
  const [step, setStep] = useState(0)
  const [rootBridge, setRootBridge] = useState<string | null>(null)
  const [blockedPorts, setBlockedPorts] = useState<string[]>([])

  const switches = [
    { id: 'SW1', name: 'SW1', mac: '00:00:00:00:00:01', priority: 32768, x: 150, y: 100 },
    { id: 'SW2', name: 'SW2', mac: '00:00:00:00:00:02', priority: 32768, x: 300, y: 100 },
    { id: 'SW3', name: 'SW3', mac: '00:00:00:00:00:03', priority: 32768, x: 150, y: 200 },
    { id: 'SW4', name: 'SW4', mac: '00:00:00:00:00:04', priority: 32768, x: 300, y: 200 }
  ]

  const links = [
    { from: 'SW1', to: 'SW2', cost: 19 },
    { from: 'SW1', to: 'SW3', cost: 19 },
    { from: 'SW2', to: 'SW4', cost: 19 },
    { from: 'SW3', to: 'SW4', cost: 19 }
  ]

  const steps = [
    { title: '步骤1: 选举根桥', description: '比较优先级和MAC地址，SW1成为根桥' },
    { title: '步骤2: 选择根端口', description: '每个非根桥选择到根桥成本最低的端口作为根端口' },
    { title: '步骤3: 选择指定端口', description: '每个网段选择到根桥成本最低的端口作为指定端口' },
    { title: '步骤4: 阻塞冗余端口', description: '阻塞非根端口和非指定端口，形成无环树形拓扑' }
  ]

  useEffect(() => {
    if (isPlaying && step < steps.length) {
      const timer = setTimeout(() => {
        if (step === 0) {
          setRootBridge('SW1')
        } else if (step === 3) {
          setBlockedPorts(['SW3-SW4'])
        }
        setStep(prev => prev + 1)
      }, 2000)
      return () => clearTimeout(timer)
    } else if (step >= steps.length) {
      setIsPlaying(false)
    }
  }, [isPlaying, step, steps.length])

  const reset = () => {
    setIsPlaying(false)
    setStep(0)
    setRootBridge(null)
    setBlockedPorts([])
  }

  const start = () => {
    reset()
    setIsPlaying(true)
  }

  return (
    <div className="interactive-demo">
      <div className="demo-header">
        <h3>STP生成树协议演示</h3>
        <p>演示STP如何通过选举根桥、选择根端口和指定端口来防止环路</p>
      </div>
      <div className="demo-controls">
        <button onClick={start} disabled={isPlaying} className="demo-btn">
          <Play size={16} />
          开始演示
        </button>
        <button onClick={() => setIsPlaying(false)} disabled={!isPlaying} className="demo-btn">
          <Pause size={16} />
          暂停
        </button>
        <button onClick={reset} className="demo-btn">
          <RotateCcw size={16} />
          重置
        </button>
      </div>
      <div className="stp-topology">
        <svg width="500" height="300" style={{ border: '1px solid var(--border)', borderRadius: '8px' }}>
          {links.map((link, idx) => {
            const fromSwitch = switches.find(s => s.id === link.from)
            const toSwitch = switches.find(s => s.id === link.to)
            if (!fromSwitch || !toSwitch) return null
            const isBlocked = blockedPorts.includes(`${link.from}-${link.to}`) || 
                             blockedPorts.includes(`${link.to}-${link.from}`)
            return (
              <g key={idx}>
                <line
                  x1={fromSwitch.x}
                  y1={fromSwitch.y}
                  x2={toSwitch.x}
                  y2={toSwitch.y}
                  stroke={isBlocked ? '#ef4444' : '#10b981'}
                  strokeWidth={isBlocked ? 2 : 3}
                  strokeDasharray={isBlocked ? '5,5' : '0'}
                />
              </g>
            )
          })}
          {switches.map((sw) => {
            const isRoot = rootBridge === sw.id
            return (
              <g key={sw.id}>
                <rect
                  x={sw.x - 30}
                  y={sw.y - 20}
                  width={60}
                  height={40}
                  fill={isRoot ? '#10b981' : '#e2e8f0'}
                  stroke={isRoot ? '#059669' : '#94a3b8'}
                  strokeWidth={isRoot ? 3 : 2}
                  rx="5"
                />
                <text
                  x={sw.x}
                  y={sw.y + 5}
                  fill={isRoot ? 'white' : '#475569'}
                  fontSize="14"
                  fontWeight="bold"
                  textAnchor="middle"
                >
                  {sw.name}
                </text>
                {isRoot && (
                  <text
                    x={sw.x}
                    y={sw.y - 30}
                    fill="#10b981"
                    fontSize="12"
                    fontWeight="bold"
                    textAnchor="middle"
                  >
                    根桥
                  </text>
                )}
              </g>
            )
          })}
        </svg>
      </div>
      <div className="stp-steps">
        {steps.map((s, idx) => (
          <div key={idx} className={`stp-step ${step > idx ? 'completed' : step === idx ? 'current' : ''}`}>
            <div className="step-number">{idx + 1}</div>
            <div className="step-content">
              <h4>{s.title}</h4>
              <p>{s.description}</p>
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}

export default function AdvancedRouting() {
  const [selectedProtocol, setSelectedProtocol] = useState<RoutingProtocol | null>(null)
  const [filter, setFilter] = useState<string>('all')
  const [activeDemo, setActiveDemo] = useState<string | null>(null)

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

      <div className="interactive-demos-section">
        <h2>互动案例演示</h2>
        <p className="section-description">通过互动演示深入理解路由协议的工作原理</p>
        
        <div className="demo-tabs">
          <button
            className={`demo-tab ${activeDemo === 'ospf' ? 'active' : ''}`}
            onClick={() => setActiveDemo(activeDemo === 'ospf' ? null : 'ospf')}
          >
            <Network size={18} />
            OSPF最短路径
          </button>
          <button
            className={`demo-tab ${activeDemo === 'bgp' ? 'active' : ''}`}
            onClick={() => setActiveDemo(activeDemo === 'bgp' ? null : 'bgp')}
          >
            <Zap size={18} />
            BGP路径选择
          </button>
          <button
            className={`demo-tab ${activeDemo === 'stp' ? 'active' : ''}`}
            onClick={() => setActiveDemo(activeDemo === 'stp' ? null : 'stp')}
          >
            <Network size={18} />
            STP生成树
          </button>
        </div>

        <AnimatePresence mode="wait">
          {activeDemo === 'ospf' && (
            <motion.div
              key="ospf"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
            >
              <OSPFDemo />
            </motion.div>
          )}
          {activeDemo === 'bgp' && (
            <motion.div
              key="bgp"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
            >
              <BGPDemo />
            </motion.div>
          )}
          {activeDemo === 'stp' && (
            <motion.div
              key="stp"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
            >
              <STPDemo />
            </motion.div>
          )}
        </AnimatePresence>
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

