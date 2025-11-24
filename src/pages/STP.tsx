import { useState, useEffect, useRef } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { 
  Network, 
  Settings, 
  Play, 
  Pause, 
  RotateCcw, 
  Info, 
  Crown,
  Activity,
  Zap,
  Shield,
  CheckCircle,
  XCircle,
  AlertCircle,
  ChevronDown,
  ChevronUp,
  BookOpen,
  Lightbulb
} from 'lucide-react'
import './STP.css'

type ProtocolType = 'stp' | 'rstp' | 'mstp'

interface Switch {
  id: string
  name: string
  mac: string
  priority: number
  x: number
  y: number
  ports: Port[]
  rootBridge: boolean
  rootPathCost: number
}

interface Port {
  id: number
  name: string
  role: 'root' | 'designated' | 'alternate' | 'backup' | 'disabled'
  state: 'forwarding' | 'learning' | 'listening' | 'blocking' | 'discarding'
  priority: number
  cost: number
  connectedTo?: string
  connectedPort?: number
}

interface Link {
  from: string
  fromPort: number
  to: string
  toPort: number
  cost: number
}

interface MSTInstance {
  id: number
  name: string
  vlans: number[]
  rootBridge: string | null
}

export default function STP() {
  const [protocol, setProtocol] = useState<ProtocolType>('rstp')
  const [switches, setSwitches] = useState<Switch[]>([
    {
      id: 'sw1',
      name: 'SW1',
      mac: '00:00:00:00:00:01',
      priority: 32768,
      x: 200,
      y: 200,
      rootBridge: false,
      rootPathCost: 0,
      ports: [
        { id: 1, name: 'Fa0/1', role: 'designated', state: 'forwarding', priority: 128, cost: 19, connectedTo: 'sw2', connectedPort: 1 },
        { id: 2, name: 'Fa0/2', role: 'designated', state: 'forwarding', priority: 128, cost: 19, connectedTo: 'sw3', connectedPort: 1 }
      ]
    },
    {
      id: 'sw2',
      name: 'SW2',
      mac: '00:00:00:00:00:02',
      priority: 32768,
      x: 400,
      y: 200,
      rootBridge: false,
      rootPathCost: 19,
      ports: [
        { id: 1, name: 'Fa0/1', role: 'root', state: 'forwarding', priority: 128, cost: 19, connectedTo: 'sw1', connectedPort: 1 },
        { id: 2, name: 'Fa0/2', role: 'designated', state: 'forwarding', priority: 128, cost: 19, connectedTo: 'sw4', connectedPort: 1 }
      ]
    },
    {
      id: 'sw3',
      name: 'SW3',
      mac: '00:00:00:00:00:03',
      priority: 32768,
      x: 200,
      y: 350,
      rootBridge: false,
      rootPathCost: 19,
      ports: [
        { id: 1, name: 'Fa0/1', role: 'root', state: 'forwarding', priority: 128, cost: 19, connectedTo: 'sw1', connectedPort: 2 },
        { id: 2, name: 'Fa0/2', role: 'alternate', state: protocol === 'rstp' ? 'discarding' : 'blocking', priority: 128, cost: 19, connectedTo: 'sw4', connectedPort: 1 }
      ]
    },
    {
      id: 'sw4',
      name: 'SW4',
      mac: '00:00:00:00:00:04',
      priority: 32768,
      x: 400,
      y: 350,
      rootBridge: false,
      rootPathCost: 38,
      ports: [
        { id: 1, name: 'Fa0/1', role: 'root', state: 'forwarding', priority: 128, cost: 19, connectedTo: 'sw2', connectedPort: 2 },
        { id: 2, name: 'Fa0/2', role: 'alternate', state: protocol === 'rstp' ? 'discarding' : 'blocking', priority: 128, cost: 19, connectedTo: 'sw3', connectedPort: 2 }
      ]
    }
  ])
  
  const [links, setLinks] = useState<Link[]>([
    { from: 'sw1', fromPort: 1, to: 'sw2', toPort: 1, cost: 19 },
    { from: 'sw1', fromPort: 2, to: 'sw3', toPort: 1, cost: 19 },
    { from: 'sw2', fromPort: 2, to: 'sw4', toPort: 1, cost: 19 },
    { from: 'sw3', fromPort: 2, to: 'sw4', toPort: 2, cost: 19 }
  ])

  const [mstInstances, setMstInstances] = useState<MSTInstance[]>([
    { id: 0, name: 'MST0', vlans: [1], rootBridge: null },
    { id: 1, name: 'MST1', vlans: [10, 20], rootBridge: null },
    { id: 2, name: 'MST2', vlans: [30, 40], rootBridge: null }
  ])

  const [protocolParams, setProtocolParams] = useState({
    helloTime: protocol === 'rstp' ? 2 : 2,
    forwardDelay: protocol === 'rstp' ? 0 : 15,
    maxAge: protocol === 'rstp' ? 6 : 20,
    mstRegionName: 'Region1',
    mstRevision: 1
  })

  const [isCalculating, setIsCalculating] = useState(false)
  const [showTutorial, setShowTutorial] = useState(false)
  const [selectedSwitch, setSelectedSwitch] = useState<string | null>(null)
  const [editingSwitch, setEditingSwitch] = useState<string | null>(null)
  const [showInfo, setShowInfo] = useState(false)

  // 计算生成树
  const calculateSpanningTree = () => {
    setIsCalculating(true)
    
    setTimeout(() => {
      // 1. 选举根桥（优先级最低，MAC地址最小）
      const sortedSwitches = [...switches].sort((a, b) => {
        if (a.priority !== b.priority) return a.priority - b.priority
        return a.mac.localeCompare(b.mac)
      })
      const rootBridgeId = sortedSwitches[0].id

      // 2. 更新根桥状态和计算根路径成本
      const updatedSwitches = switches.map(sw => ({
        ...sw,
        rootBridge: sw.id === rootBridgeId,
        rootPathCost: sw.id === rootBridgeId ? 0 : calculateRootPathCost(sw.id, rootBridgeId, switches, links)
      }))

      // 3. 为每个交换机选择根端口
      const switchesWithRootPorts = updatedSwitches.map(sw => {
        if (sw.rootBridge) return sw
        
        const rootPort = findRootPort(sw, updatedSwitches, links, rootBridgeId)
        const updatedPorts = sw.ports.map(port => {
          if (port.id === rootPort?.id) {
            return { ...port, role: 'root', state: 'forwarding' }
          }
          return port
        })
        return { ...sw, ports: updatedPorts }
      })

      // 4. 选择指定端口
      const finalSwitches = selectDesignatedPorts(switchesWithRootPorts, links, rootBridgeId)

      // 5. 更新 MSTP 实例根桥（如果使用 MSTP）
      if (protocol === 'mstp') {
        setMstInstances(mstInstances.map(instance => ({
          ...instance,
          rootBridge: rootBridgeId
        })))
      }

      setSwitches(finalSwitches)
      setIsCalculating(false)
    }, 500)
  }

  const calculateRootPathCost = (switchId: string, rootBridgeId: string, allSwitches: Switch[], allLinks: Link[]): number => {
    if (switchId === rootBridgeId) return 0
    
    // 使用 BFS 查找最短路径
    const visited = new Set<string>()
    const queue: Array<{ id: string, cost: number }> = [{ id: rootBridgeId, cost: 0 }]
    
    while (queue.length > 0) {
      const current = queue.shift()!
      if (current.id === switchId) return current.cost
      if (visited.has(current.id)) continue
      visited.add(current.id)
      
      const currentSw = allSwitches.find(s => s.id === current.id)
      if (!currentSw) continue
      
      currentSw.ports.forEach(port => {
        if (port.connectedTo && !visited.has(port.connectedTo)) {
          const link = allLinks.find(l => 
            (l.from === current.id && l.fromPort === port.id && l.to === port.connectedTo) ||
            (l.to === current.id && l.toPort === port.id && l.from === port.connectedTo)
          )
          if (link) {
            queue.push({ id: port.connectedTo, cost: current.cost + link.cost })
          }
        }
      })
    }
    
    return Infinity
  }

  const findRootPort = (sw: Switch, allSwitches: Switch[], allLinks: Link[], rootBridgeId: string): Port | null => {
    // 找到到根桥成本最低的端口
    const pathsToRoot = sw.ports
      .filter(port => port.connectedTo)
      .map(port => {
        const link = allLinks.find(l => 
          (l.from === sw.id && l.fromPort === port.id && l.to === port.connectedTo) ||
          (l.to === sw.id && l.toPort === port.id && l.from === port.connectedTo)
        )
        return { port, cost: link?.cost || 0 }
      })
      .sort((a, b) => a.cost - b.cost)
    
    return pathsToRoot[0]?.port || null
  }

  const selectDesignatedPorts = (switches: Switch[], allLinks: Link[], rootBridgeId: string): Switch[] => {
    // 创建副本以避免直接修改
    const updatedSwitches = switches.map(sw => ({
      ...sw,
      ports: sw.ports.map(p => ({ ...p }))
    }))

    // 为每个网段选择指定端口
    const linkGroups = new Map<string, { link: Link, switches: Switch[], ports: Port[] }>()
    
    allLinks.forEach(link => {
      const key = [link.from, link.to].sort().join('-')
      if (!linkGroups.has(key)) {
        linkGroups.set(key, { link, switches: [], ports: [] })
      }
      const group = linkGroups.get(key)!
      const fromSw = updatedSwitches.find(s => s.id === link.from)
      const toSw = updatedSwitches.find(s => s.id === link.to)
      if (fromSw) {
        const port = fromSw.ports.find(p => p.id === link.fromPort)
        if (port) {
          group.switches.push(fromSw)
          group.ports.push(port)
        }
      }
      if (toSw) {
        const port = toSw.ports.find(p => p.id === link.toPort)
        if (port) {
          group.switches.push(toSw)
          group.ports.push(port)
        }
      }
    })

    // 为每个网段选择指定端口（到根桥成本最低的端口）
    linkGroups.forEach((group) => {
      const sorted = group.switches
        .map((sw, idx) => ({ sw, port: group.ports[idx], pathCost: sw.rootPathCost }))
        .sort((a, b) => a.pathCost - b.pathCost)
      
      const designated = sorted[0]
      if (designated) {
        const swIndex = updatedSwitches.findIndex(s => s.id === designated.sw.id)
        if (swIndex >= 0) {
          const portIndex = updatedSwitches[swIndex].ports.findIndex(p => p.id === designated.port.id)
          if (portIndex >= 0 && updatedSwitches[swIndex].ports[portIndex].role !== 'root') {
            updatedSwitches[swIndex].ports[portIndex].role = 'designated'
            updatedSwitches[swIndex].ports[portIndex].state = 'forwarding'
          }
        }
      }

      // 其他端口设为备用
      sorted.slice(1).forEach(({ sw, port }) => {
        const swIndex = updatedSwitches.findIndex(s => s.id === sw.id)
        if (swIndex >= 0) {
          const portIndex = updatedSwitches[swIndex].ports.findIndex(p => p.id === port.id)
          if (portIndex >= 0 && updatedSwitches[swIndex].ports[portIndex].role !== 'root') {
            updatedSwitches[swIndex].ports[portIndex].role = 'alternate'
            updatedSwitches[swIndex].ports[portIndex].state = protocol === 'rstp' ? 'discarding' : 'blocking'
          }
        }
      })
    })

    return updatedSwitches
  }

  useEffect(() => {
    // 当协议改变时，更新端口状态并重新计算生成树
    setSwitches(prevSwitches => prevSwitches.map(sw => ({
      ...sw,
      ports: sw.ports.map(port => ({
        ...port,
        state: port.state === 'blocking' && protocol === 'rstp' ? 'discarding' :
               port.state === 'discarding' && protocol !== 'rstp' ? 'blocking' : port.state
      }))
    })))
    calculateSpanningTree()
  }, [protocol])

  const getPortStateColor = (state: string) => {
    switch (state) {
      case 'forwarding': return '#10b981'
      case 'learning': return '#3b82f6'
      case 'listening': return '#f59e0b'
      case 'blocking': return '#ef4444'
      case 'discarding': return '#ef4444'
      default: return '#94a3b8'
    }
  }

  const getPortRoleIcon = (role: string) => {
    switch (role) {
      case 'root': return <Crown size={12} />
      case 'designated': return <CheckCircle size={12} />
      case 'alternate': return <XCircle size={12} />
      case 'backup': return <AlertCircle size={12} />
      default: return <Activity size={12} />
    }
  }

  const updateSwitchPriority = (switchId: string, priority: number) => {
    setSwitches(switches.map(sw => 
      sw.id === switchId ? { ...sw, priority } : sw
    ))
    calculateSpanningTree()
  }

  const updatePortCost = (switchId: string, portId: number, cost: number) => {
    setSwitches(switches.map(sw => 
      sw.id === switchId 
        ? { ...sw, ports: sw.ports.map(p => p.id === portId ? { ...p, cost } : p) }
        : sw
    ))
    setLinks(links.map(link => {
      const sw = switches.find(s => s.id === switchId)
      const port = sw?.ports.find(p => p.id === portId)
      if (port && ((link.from === switchId && link.fromPort === portId) || (link.to === switchId && link.toPort === portId))) {
        return { ...link, cost }
      }
      return link
    }))
    calculateSpanningTree()
  }

  const updatePortPriority = (switchId: string, portId: number, priority: number) => {
    setSwitches(switches.map(sw => 
      sw.id === switchId 
        ? { ...sw, ports: sw.ports.map(p => p.id === portId ? { ...p, priority } : p) }
        : sw
    ))
    calculateSpanningTree()
  }

  return (
    <div className="stp-page">
      <div className="stp-header">
        <div className="header-content">
          <div className="header-title">
            <Network size={28} />
            <div>
              <h1>STP/RSTP/MSTP 协议配置</h1>
              <p>配置和管理生成树协议，防止网络环路</p>
            </div>
          </div>
          <div className="header-actions">
            <button 
              className="info-btn"
              onClick={() => setShowInfo(!showInfo)}
              title="协议信息"
            >
              <Info size={20} />
            </button>
            <button 
              className="tutorial-btn"
              onClick={() => setShowTutorial(!showTutorial)}
              title="使用教程"
            >
              <BookOpen size={20} />
            </button>
          </div>
        </div>
      </div>

      <AnimatePresence>
        {showInfo && (
          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            className="info-panel"
          >
            <div className="info-content">
              <h3>生成树协议说明</h3>
              <div className="protocol-info">
                <div className="protocol-item">
                  <strong>STP (802.1D):</strong> 传统生成树协议，收敛时间30-50秒
                </div>
                <div className="protocol-item">
                  <strong>RSTP (802.1w):</strong> 快速生成树协议，收敛时间1-3秒
                </div>
                <div className="protocol-item">
                  <strong>MSTP (802.1s):</strong> 多生成树协议，支持多个生成树实例
                </div>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <div className="stp-content">
        <div className="stp-sidebar">
          <div className="config-section">
            <div className="section-header">
              <Settings size={18} />
              <h3>协议配置</h3>
            </div>
            <div className="protocol-selector">
              <label>协议类型</label>
              <div className="protocol-buttons">
                <button
                  className={protocol === 'stp' ? 'active' : ''}
                  onClick={() => setProtocol('stp')}
                >
                  STP
                </button>
                <button
                  className={protocol === 'rstp' ? 'active' : ''}
                  onClick={() => setProtocol('rstp')}
                >
                  RSTP
                </button>
                <button
                  className={protocol === 'mstp' ? 'active' : ''}
                  onClick={() => setProtocol('mstp')}
                >
                  MSTP
                </button>
              </div>
            </div>

            <div className="param-group">
              <label>Hello 时间 (秒)</label>
              <input
                type="number"
                value={protocolParams.helloTime}
                onChange={(e) => setProtocolParams({ ...protocolParams, helloTime: parseInt(e.target.value) || 2 })}
                min="1"
                max="10"
              />
            </div>

            {protocol !== 'rstp' && (
              <>
                <div className="param-group">
                  <label>转发延迟 (秒)</label>
                  <input
                    type="number"
                    value={protocolParams.forwardDelay}
                    onChange={(e) => setProtocolParams({ ...protocolParams, forwardDelay: parseInt(e.target.value) || 15 })}
                    min="4"
                    max="30"
                  />
                </div>
                <div className="param-group">
                  <label>最大老化时间 (秒)</label>
                  <input
                    type="number"
                    value={protocolParams.maxAge}
                    onChange={(e) => setProtocolParams({ ...protocolParams, maxAge: parseInt(e.target.value) || 20 })}
                    min="6"
                    max="40"
                  />
                </div>
              </>
            )}

            {protocol === 'mstp' && (
              <>
                <div className="param-group">
                  <label>MST 区域名称</label>
                  <input
                    type="text"
                    value={protocolParams.mstRegionName}
                    onChange={(e) => setProtocolParams({ ...protocolParams, mstRegionName: e.target.value })}
                  />
                </div>
                <div className="param-group">
                  <label>MST 修订号</label>
                  <input
                    type="number"
                    value={protocolParams.mstRevision}
                    onChange={(e) => setProtocolParams({ ...protocolParams, mstRevision: parseInt(e.target.value) || 1 })}
                    min="0"
                    max="65535"
                  />
                </div>
              </>
            )}

            <button className="calculate-btn" onClick={calculateSpanningTree} disabled={isCalculating}>
              {isCalculating ? (
                <>
                  <Activity size={16} className="spinning" />
                  计算中...
                </>
              ) : (
                <>
                  <Zap size={16} />
                  重新计算生成树
                </>
              )}
            </button>
          </div>

          <div className="config-section">
            <div className="section-header">
              <Network size={18} />
              <h3>交换机配置</h3>
            </div>
            <div className="switches-list">
              {switches.map(sw => (
                <div 
                  key={sw.id} 
                  className={`switch-item ${selectedSwitch === sw.id ? 'selected' : ''} ${sw.rootBridge ? 'root-bridge' : ''}`}
                  onClick={() => setSelectedSwitch(sw.id)}
                >
                  <div className="switch-header">
                    <div className="switch-name">
                      {sw.rootBridge && <Crown size={16} className="crown-icon" />}
                      <span>{sw.name}</span>
                    </div>
                    {sw.rootBridge && <span className="root-badge">根桥</span>}
                  </div>
                  <div className="switch-details">
                    <div className="detail-item">
                      <span>MAC:</span>
                      <span>{sw.mac}</span>
                    </div>
                    <div className="detail-item">
                      <span>优先级:</span>
                      <input
                        type="number"
                        value={sw.priority}
                        onChange={(e) => updateSwitchPriority(sw.id, parseInt(e.target.value) || 32768)}
                        className="priority-input"
                        min="0"
                        max="61440"
                        step="4096"
                      />
                    </div>
                    <div className="detail-item">
                      <span>根路径成本:</span>
                      <span>{sw.rootPathCost}</span>
                    </div>
                  </div>
                  <div className="switch-ports">
                    {sw.ports.map(port => (
                      <div key={port.id} className="port-item">
                        <div className="port-header">
                          <span className="port-name">{port.name}</span>
                          <span className={`port-role ${port.role}`}>{port.role}</span>
                        </div>
                        <div className="port-info">
                          <div className="port-state" style={{ backgroundColor: getPortStateColor(port.state) }}>
                            {port.state}
                          </div>
                          <div className="port-config">
                            <label>成本:</label>
                            <input
                              type="number"
                              value={port.cost}
                              onChange={(e) => updatePortCost(sw.id, port.id, parseInt(e.target.value) || 19)}
                              className="port-input"
                              min="1"
                              max="200000000"
                            />
                          </div>
                          <div className="port-config">
                            <label>优先级:</label>
                            <input
                              type="number"
                              value={port.priority}
                              onChange={(e) => updatePortPriority(sw.id, port.id, parseInt(e.target.value) || 128)}
                              className="port-input"
                              min="0"
                              max="240"
                              step="16"
                            />
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </div>

          {protocol === 'mstp' && (
            <div className="config-section">
              <div className="section-header">
                <Shield size={18} />
                <h3>MST 实例</h3>
              </div>
              <div className="mst-instances">
                {mstInstances.map(instance => (
                  <div key={instance.id} className="mst-instance">
                    <div className="instance-header">
                      <span>{instance.name}</span>
                      <span className="vlan-count">VLANs: {instance.vlans.join(', ')}</span>
                    </div>
                    <div className="instance-root">
                      根桥: {instance.rootBridge || '未选举'}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        <div className="stp-topology">
          <div className="topology-header">
            <h3>网络拓扑</h3>
            <div className="topology-legend">
              <div className="legend-item">
                <div className="legend-color" style={{ backgroundColor: '#10b981' }}></div>
                <span>转发 (Forwarding)</span>
              </div>
              <div className="legend-item">
                <div className="legend-color" style={{ backgroundColor: '#ef4444' }}></div>
                <span>{protocol === 'rstp' ? '丢弃 (Discarding)' : '阻塞 (Blocking)'}</span>
              </div>
              <div className="legend-item">
                <Crown size={16} className="crown-icon" />
                <span>根桥 (Root Bridge)</span>
              </div>
            </div>
          </div>
          <div className="topology-canvas">
            <svg className="topology-svg">
              {/* 绘制连接线 */}
              {links.map((link, idx) => {
                const fromSw = switches.find(s => s.id === link.from)
                const toSw = switches.find(s => s.id === link.to)
                if (!fromSw || !toSw) return null

                const fromPort = fromSw.ports.find(p => p.id === link.fromPort)
                const toPort = toSw.ports.find(p => p.id === link.toPort)
                
                const isBlocked = fromPort?.state === 'blocking' || fromPort?.state === 'discarding' ||
                                 toPort?.state === 'blocking' || toPort?.state === 'discarding'
                const isForwarding = fromPort?.state === 'forwarding' && toPort?.state === 'forwarding'

                return (
                  <g key={idx}>
                    <line
                      x1={fromSw.x}
                      y1={fromSw.y}
                      x2={toSw.x}
                      y2={toSw.y}
                      stroke={isForwarding ? '#10b981' : isBlocked ? '#ef4444' : '#94a3b8'}
                      strokeWidth={isForwarding ? 3 : 2}
                      strokeDasharray={isBlocked ? '5,5' : '0'}
                      opacity={isBlocked ? 0.5 : 1}
                    />
                    <text
                      x={(fromSw.x + toSw.x) / 2}
                      y={(fromSw.y + toSw.y) / 2 - 10}
                      fill="#64748b"
                      fontSize="12"
                      textAnchor="middle"
                    >
                      成本: {link.cost}
                    </text>
                  </g>
                )
              })}

              {/* 绘制交换机 */}
              {switches.map(sw => (
                <g key={sw.id}>
                  <circle
                    cx={sw.x}
                    cy={sw.y}
                    r={sw.rootBridge ? 35 : 30}
                    fill={sw.rootBridge ? '#10b981' : '#e2e8f0'}
                    stroke={sw.rootBridge ? '#059669' : '#94a3b8'}
                    strokeWidth={sw.rootBridge ? 3 : 2}
                    className="switch-node"
                    onClick={() => setSelectedSwitch(sw.id)}
                  />
                  <text
                    x={sw.x}
                    y={sw.y - 5}
                    fill={sw.rootBridge ? 'white' : '#475569'}
                    fontSize="16"
                    fontWeight="bold"
                    textAnchor="middle"
                  >
                    {sw.name}
                  </text>
                  {sw.rootBridge && (
                    <g>
                      <text
                        x={sw.x}
                        y={sw.y - 50}
                        fill="#fbbf24"
                        fontSize="20"
                        fontWeight="bold"
                        textAnchor="middle"
                      >
                        👑
                      </text>
                      <text
                        x={sw.x}
                        y={sw.y + 50}
                        fill="#10b981"
                        fontSize="12"
                        fontWeight="bold"
                        textAnchor="middle"
                      >
                        根桥
                      </text>
                    </g>
                  )}
                  <text
                    x={sw.x}
                    y={sw.y + 15}
                    fill={sw.rootBridge ? 'white' : '#64748b'}
                    fontSize="11"
                    textAnchor="middle"
                  >
                    P: {sw.priority}
                  </text>
                </g>
              ))}
            </svg>
          </div>
        </div>
      </div>
    </div>
  )
}

