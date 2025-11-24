import { useState, useEffect, useRef } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { 
  Lightbulb, 
  Play, 
  Pause, 
  RotateCcw, 
  Server, 
  Laptop, 
  Router, 
  Boxes,
  Plus,
  Trash2,
  Edit2,
  Save,
  X,
  CheckCircle,
  XCircle,
  Network,
  Settings,
  Activity,
  ArrowRight,
  Info,
  BookOpen
} from 'lucide-react'
import './VLAN.css'

interface VLAN {
  id: number
  name: string
  description: string
  ports: number[]
  color: string
  ipRange?: string
}

interface Device {
  id: string
  type: 'switch' | 'router' | 'pc'
  name: string
  x: number
  y: number
  ports: Port[]
  vlanId?: number
}

interface Port {
  id: number
  vlanId?: number
  status: 'access' | 'trunk' | 'disabled'
  connectedDevice?: string
}

interface Packet {
  id: string
  from: string
  to: string
  vlanId: number
  path: Array<{x: number, y: number}>
  currentPathIndex: number
}

export default function VLAN() {
  const [showTutorial, setShowTutorial] = useState(false)
  const [currentStep, setCurrentStep] = useState(0)
  const [vlans, setVlans] = useState<VLAN[]>([
    { id: 1, name: 'VLAN 10', description: '管理网络', ports: [1, 2], color: '#3b82f6', ipRange: '192.168.10.0/24' },
    { id: 2, name: 'VLAN 20', description: '员工网络', ports: [3, 4, 5], color: '#10b981', ipRange: '192.168.20.0/24' },
    { id: 3, name: 'VLAN 30', description: '访客网络', ports: [6, 7], color: '#f59e0b', ipRange: '192.168.30.0/24' }
  ])
  const [editingVlan, setEditingVlan] = useState<VLAN | null>(null)
  const [newVlan, setNewVlan] = useState({ name: '', description: '', ipRange: '' })
  const [selectedVlan, setSelectedVlan] = useState<number | null>(null)
  const [isAnimating, setIsAnimating] = useState(false)
  const [animationSpeed, setAnimationSpeed] = useState(1)
  const [packets, setPackets] = useState<Packet[]>([])
  const [showVlanForm, setShowVlanForm] = useState(false)
  const animationIntervalRef = useRef<NodeJS.Timeout | null>(null)

  const colors = ['#3b82f6', '#10b981', '#f59e0b', '#ef4444', '#8b5cf6', '#ec4899', '#06b6d4', '#f97316']

  const devices: Device[] = [
    { 
      id: 'switch1', 
      type: 'switch', 
      name: '核心交换机', 
      x: 350, 
      y: 250,
      ports: Array.from({ length: 8 }, (_, i) => ({
        id: i + 1,
        vlanId: vlans.find(v => v.ports.includes(i + 1))?.id,
        status: vlans.find(v => v.ports.includes(i + 1)) ? 'access' : 'disabled',
        connectedDevice: i < 7 ? `pc${i + 1}` : undefined
      }))
    },
    { 
      id: 'router1', 
      type: 'router', 
      name: '路由器', 
      x: 200, 
      y: 250,
      ports: []
    },
    { 
      id: 'pc1', 
      type: 'pc', 
      name: 'PC1', 
      x: 50, 
      y: 80,
      ports: [],
      vlanId: 1
    },
    { 
      id: 'pc2', 
      type: 'pc', 
      name: 'PC2', 
      x: 50, 
      y: 160,
      ports: [],
      vlanId: 1
    },
    { 
      id: 'pc3', 
      type: 'pc', 
      name: 'PC3', 
      x: 50, 
      y: 280,
      ports: [],
      vlanId: 2
    },
    { 
      id: 'pc4', 
      type: 'pc', 
      name: 'PC4', 
      x: 50, 
      y: 360,
      ports: [],
      vlanId: 2
    },
    { 
      id: 'pc5', 
      type: 'pc', 
      name: 'PC5', 
      x: 50, 
      y: 440,
      ports: [],
      vlanId: 2
    },
    { 
      id: 'pc6', 
      type: 'pc', 
      name: 'PC6', 
      x: 50, 
      y: 520,
      ports: [],
      vlanId: 3
    },
    { 
      id: 'pc7', 
      type: 'pc', 
      name: 'PC7', 
      x: 50, 
      y: 600,
      ports: [],
      vlanId: 3
    }
  ]

  const tutorialSteps = [
    {
      title: '什么是VLAN？',
      content: 'VLAN（虚拟局域网）就像在同一个物理网络中创建多个"虚拟房间"。即使所有设备都连接在同一台交换机上，VLAN可以将它们逻辑上分隔成不同的网络，就像在同一栋楼里划分不同的楼层。',
      example: '想象一栋办公楼：物理上所有房间都在同一栋楼（同一台交换机），但通过VLAN，我们可以让财务部、技术部、市场部各自形成一个独立的网络，互不干扰。',
      icon: '🏢'
    },
    {
      title: '为什么需要VLAN？',
      content: 'VLAN提供网络分段、安全隔离、广播域控制等功能。没有VLAN，所有设备都在同一个广播域，一个设备的问题可能影响整个网络。有了VLAN，可以将网络划分成多个独立的广播域。',
      example: '没有VLAN：100台设备共享一个广播域，广播风暴会影响所有设备。有VLAN：分成10个VLAN，每个VLAN只有10台设备，问题被隔离在单个VLAN内。',
      icon: '🛡️'
    },
    {
      title: 'Access端口 vs Trunk端口',
      content: 'Access端口：连接终端设备（PC、服务器），只属于一个VLAN。Trunk端口：连接交换机之间，可以传输多个VLAN的流量，通过VLAN标签区分。',
      example: 'Access端口像单间门：只能进入一个房间（VLAN）。Trunk端口像走廊门：可以通往多个房间（VLAN），通过门牌号（VLAN标签）区分。',
      icon: '🚪'
    },
    {
      title: 'VLAN间路由',
      content: '不同VLAN之间默认不能通信，就像不同楼层之间需要电梯（路由器）才能互通。路由器或三层交换机可以配置VLAN间路由，让不同VLAN的设备能够通信。',
      example: 'VLAN 10（财务部）和VLAN 20（技术部）需要通信时，数据包必须经过路由器，路由器根据路由表决定是否允许通信。',
      icon: '🔄'
    },
    {
      title: 'VLAN标签（802.1Q）',
      content: '当数据包通过Trunk端口时，会添加4字节的VLAN标签（802.1Q），包含VLAN ID（12位，可表示1-4094）。Access端口收到带标签的数据包会去掉标签，发送时不会添加标签。',
      example: '就像快递包裹上的标签：Trunk端口传输时贴上VLAN标签，Access端口收到后去掉标签，就像快递员送到家门口时撕掉标签。',
      icon: '🏷️'
    }
  ]

  const handleCreateVlan = () => {
    if (!newVlan.name) return
    
    const vlanId = Math.max(...vlans.map(v => v.id), 0) + 1
    const color = colors[(vlanId - 1) % colors.length]
    
    const vlan: VLAN = {
      id: vlanId,
      name: newVlan.name,
      description: newVlan.description,
      ports: [],
      color,
      ipRange: newVlan.ipRange || undefined
    }
    
    setVlans([...vlans, vlan])
    setNewVlan({ name: '', description: '', ipRange: '' })
    setShowVlanForm(false)
  }

  const handleDeleteVlan = (id: number) => {
    setVlans(vlans.filter(v => v.id !== id))
    if (selectedVlan === id) {
      setSelectedVlan(null)
    }
  }

  const handleEditVlan = (vlan: VLAN) => {
    setEditingVlan({ ...vlan })
  }

  const handleSaveVlan = () => {
    if (!editingVlan) return
    setVlans(vlans.map(v => v.id === editingVlan.id ? editingVlan : v))
    setEditingVlan(null)
  }

  const handleAssignPort = (vlanId: number, portId: number) => {
    setVlans(vlans.map(v => {
      if (v.id === vlanId) {
        if (!v.ports.includes(portId)) {
          return { ...v, ports: [...v.ports, portId] }
        }
      } else {
        return { ...v, ports: v.ports.filter(p => p !== portId) }
      }
      return v
    }))
  }

  const calculatePacketPath = (fromId: string, toId: string): Array<{x: number, y: number}> => {
    const fromDevice = devices.find(d => d.id === fromId)
    const toDevice = devices.find(d => d.id === toId)
    const switchDevice = devices.find(d => d.type === 'switch')
    const routerDevice = devices.find(d => d.type === 'router')
    
    if (!fromDevice || !toDevice || !switchDevice) return []
    
    const fromVlan = fromDevice.vlanId
    const toVlan = toDevice.vlanId
    
    // 同VLAN通信：PC -> Switch -> 目标PC
    if (fromVlan === toVlan) {
      return [
        { x: fromDevice.x + 40, y: fromDevice.y + 40 },
        { x: switchDevice.x + 40, y: switchDevice.y + 40 },
        { x: toDevice.x + 40, y: toDevice.y + 40 }
      ]
    }
    
    // 跨VLAN通信：PC -> Switch -> Router -> Switch -> 目标PC
    if (routerDevice) {
      return [
        { x: fromDevice.x + 40, y: fromDevice.y + 40 },
        { x: switchDevice.x + 40, y: switchDevice.y + 40 },
        { x: routerDevice.x + 40, y: routerDevice.y + 40 },
        { x: switchDevice.x + 40, y: switchDevice.y + 40 },
        { x: toDevice.x + 40, y: toDevice.y + 40 }
      ]
    }
    
    return [
      { x: fromDevice.x + 40, y: fromDevice.y + 40 },
      { x: switchDevice.x + 40, y: switchDevice.y + 40 },
      { x: toDevice.x + 40, y: toDevice.y + 40 }
    ]
  }

  const startAnimation = () => {
    if (animationIntervalRef.current) {
      clearInterval(animationIntervalRef.current)
    }
    
    setIsAnimating(true)
    setPackets([])
    
    // 创建VLAN间通信的数据包
    const packetSequence: Array<{from: string, to: string}> = [
      { from: 'pc1', to: 'pc2' }, // 同VLAN通信 (VLAN 1 -> VLAN 1)
      { from: 'pc3', to: 'pc1' }, // 跨VLAN通信 (VLAN 2 -> VLAN 1)
      { from: 'pc6', to: 'pc7' }, // 同VLAN通信 (VLAN 3 -> VLAN 3)
      { from: 'pc1', to: 'pc3' }  // 跨VLAN通信 (VLAN 1 -> VLAN 2)
    ]

    let packetIndex = 0
    const packetDelay = 3500 / animationSpeed
    
    const interval = setInterval(() => {
      if (packetIndex < packetSequence.length) {
        const packetInfo = packetSequence[packetIndex]
        const fromDevice = devices.find(d => d.id === packetInfo.from)
        const path = calculatePacketPath(packetInfo.from, packetInfo.to)
        
        if (path.length > 0 && fromDevice) {
          const packet: Packet = {
            id: `packet-${packetIndex}-${Date.now()}`,
            from: packetInfo.from,
            to: packetInfo.to,
            vlanId: fromDevice.vlanId || 1,
            path: path,
            currentPathIndex: 0
          }
          
          setPackets(prev => [...prev, packet])
          
          // 根据路径长度计算动画持续时间（每段1.2秒）
          const segmentDuration = 1200 / animationSpeed
          const animationDuration = (path.length - 1) * segmentDuration
          
          // 使用setTimeout在动画完成后移除数据包
          setTimeout(() => {
            setPackets(prev => prev.filter(p => p.id !== packet.id))
          }, animationDuration + 100)
        }
        
        packetIndex++
      } else {
        clearInterval(interval)
        animationIntervalRef.current = null
        setIsAnimating(false)
      }
    }, packetDelay)
    
    animationIntervalRef.current = interval
  }

  const stopAnimation = () => {
    if (animationIntervalRef.current) {
      clearInterval(animationIntervalRef.current)
      animationIntervalRef.current = null
    }
    setIsAnimating(false)
    setPackets([])
  }

  const resetAnimation = () => {
    stopAnimation()
    setPackets([])
  }

  useEffect(() => {
    return () => {
      if (animationIntervalRef.current) {
        clearInterval(animationIntervalRef.current)
      }
    }
  }, [])

  return (
    <div className="vlan-page">
      <div className="page-header">
        <h1>VLAN配置与管理</h1>
        <p>学习虚拟局域网的配置、管理和工作原理</p>
      </div>

      <div className="vlan-controls">
        <button 
          className="tutorial-btn"
          onClick={() => setShowTutorial(!showTutorial)}
        >
          <Lightbulb size={18} />
          {showTutorial ? '隐藏教程' : '显示教程'}
        </button>
        <button 
          className="create-vlan-btn"
          onClick={() => setShowVlanForm(!showVlanForm)}
        >
          <Plus size={18} />
          创建VLAN
        </button>
      </div>

      <AnimatePresence>
        {showTutorial && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            className="tutorial-panel"
          >
            <div className="tutorial-header">
              <h2>VLAN基础知识</h2>
              <button onClick={() => setShowTutorial(false)}>
                <X size={20} />
              </button>
            </div>
            <div className="tutorial-content">
              <div className="tutorial-steps">
                {tutorialSteps.map((step, index) => (
                  <div
                    key={index}
                    className={`tutorial-step ${currentStep === index ? 'active' : ''}`}
                    onClick={() => setCurrentStep(index)}
                  >
                    <div className="step-icon">{step.icon}</div>
                    <div className="step-content">
                      <h3>{step.title}</h3>
                      <p>{step.content}</p>
                      <div className="step-example">
                        <strong>💡 生活化理解：</strong>
                        <p>{step.example}</p>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
              <div className="tutorial-navigation">
                <button
                  onClick={() => setCurrentStep(Math.max(0, currentStep - 1))}
                  disabled={currentStep === 0}
                >
                  上一步
                </button>
                <span>{currentStep + 1} / {tutorialSteps.length}</span>
                <button
                  onClick={() => setCurrentStep(Math.min(tutorialSteps.length - 1, currentStep + 1))}
                  disabled={currentStep === tutorialSteps.length - 1}
                >
                  下一步
                </button>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <AnimatePresence>
        {showVlanForm && (
          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            className="vlan-form-panel"
          >
            <div className="form-header">
              <h3>创建新VLAN</h3>
              <button onClick={() => setShowVlanForm(false)}>
                <X size={20} />
              </button>
            </div>
            <div className="form-content">
              <div className="form-group">
                <label>VLAN名称</label>
                <input
                  type="text"
                  value={newVlan.name}
                  onChange={(e) => setNewVlan({ ...newVlan, name: e.target.value })}
                  placeholder="例如: VLAN 40"
                />
              </div>
              <div className="form-group">
                <label>描述</label>
                <input
                  type="text"
                  value={newVlan.description}
                  onChange={(e) => setNewVlan({ ...newVlan, description: e.target.value })}
                  placeholder="例如: 研发部门网络"
                />
              </div>
              <div className="form-group">
                <label>IP地址范围（可选）</label>
                <input
                  type="text"
                  value={newVlan.ipRange}
                  onChange={(e) => setNewVlan({ ...newVlan, ipRange: e.target.value })}
                  placeholder="例如: 192.168.40.0/24"
                />
              </div>
              <button className="submit-btn" onClick={handleCreateVlan}>
                创建VLAN
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <div className="vlan-main-content">
        <div className="vlan-list-panel">
          <h3>VLAN列表</h3>
          <div className="vlan-list">
            {vlans.map(vlan => (
              <div
                key={vlan.id}
                className={`vlan-item ${selectedVlan === vlan.id ? 'selected' : ''}`}
                onClick={() => setSelectedVlan(vlan.id)}
                style={{ borderLeftColor: vlan.color }}
              >
                <div className="vlan-header">
                  <div className="vlan-info">
                    <h4>{vlan.name}</h4>
                    <span className="vlan-id">ID: {vlan.id}</span>
                  </div>
                  <div className="vlan-actions">
                    {editingVlan?.id === vlan.id ? (
                      <>
                        <button onClick={handleSaveVlan} className="icon-btn">
                          <Save size={16} />
                        </button>
                        <button onClick={() => setEditingVlan(null)} className="icon-btn">
                          <X size={16} />
                        </button>
                      </>
                    ) : (
                      <>
                        <button onClick={() => handleEditVlan(vlan)} className="icon-btn">
                          <Edit2 size={16} />
                        </button>
                        <button onClick={() => handleDeleteVlan(vlan.id)} className="icon-btn">
                          <Trash2 size={16} />
                        </button>
                      </>
                    )}
                  </div>
                </div>
                {editingVlan?.id === vlan.id ? (
                  <div className="vlan-edit-form">
                    <input
                      type="text"
                      value={editingVlan.name}
                      onChange={(e) => setEditingVlan({ ...editingVlan, name: e.target.value })}
                    />
                    <input
                      type="text"
                      value={editingVlan.description}
                      onChange={(e) => setEditingVlan({ ...editingVlan, description: e.target.value })}
                    />
                    <input
                      type="text"
                      value={editingVlan.ipRange || ''}
                      onChange={(e) => setEditingVlan({ ...editingVlan, ipRange: e.target.value })}
                      placeholder="IP范围"
                    />
                  </div>
                ) : (
                  <>
                    <p className="vlan-description">{vlan.description}</p>
                    <div className="vlan-details">
                      <span>端口: {vlan.ports.length > 0 ? vlan.ports.join(', ') : '未分配'}</span>
                      {vlan.ipRange && <span>IP: {vlan.ipRange}</span>}
                    </div>
                  </>
                )}
              </div>
            ))}
          </div>
        </div>

        <div className="vlan-visualization">
          <div className="visualization-header">
            <h3>网络拓扑</h3>
            <div className="animation-controls">
              <label>
                速度:
                <input
                  type="range"
                  min="0.5"
                  max="3"
                  step="0.5"
                  value={animationSpeed}
                  onChange={(e) => setAnimationSpeed(parseFloat(e.target.value))}
                />
                {animationSpeed}x
              </label>
              <button
                onClick={isAnimating ? stopAnimation : startAnimation}
                className="play-btn"
              >
                {isAnimating ? <Pause size={18} /> : <Play size={18} />}
                {isAnimating ? '暂停' : '开始演示'}
              </button>
              <button onClick={resetAnimation} className="reset-btn">
                <RotateCcw size={18} />
                重置
              </button>
            </div>
          </div>
          <div className="topology-canvas">
            {/* 设备 */}
            {devices.map(device => {
              const vlan = vlans.find(v => v.id === device.vlanId)
              return (
                <motion.div
                  key={device.id}
                  className={`device device-${device.type}`}
                  style={{
                    left: `${device.x}px`,
                    top: `${device.y}px`,
                    borderColor: vlan?.color || '#666'
                  }}
                  whileHover={{ scale: 1.1 }}
                >
                  {device.type === 'switch' && <Boxes size={32} />}
                  {device.type === 'router' && <Router size={32} />}
                  {device.type === 'pc' && <Laptop size={32} />}
                  <div className="device-name">{device.name}</div>
                  {vlan && (
                    <div className="device-vlan" style={{ backgroundColor: vlan.color }}>
                      {vlan.name}
                    </div>
                  )}
                </motion.div>
              )
            })}

            {/* 连接线 */}
            <svg className="connections-svg">
              {devices.filter(d => d.type === 'pc').map(pc => {
                const switchDevice = devices.find(d => d.type === 'switch')
                if (!switchDevice) return null
                const vlan = vlans.find(v => v.id === pc.vlanId)
                return (
                  <line
                    key={`line-${pc.id}`}
                    x1={pc.x + 40}
                    y1={pc.y + 40}
                    x2={switchDevice.x + 40}
                    y2={switchDevice.y + 40}
                    stroke={vlan?.color || '#666'}
                    strokeWidth="2"
                    strokeDasharray={vlan ? '0' : '5,5'}
                  />
                )
              })}
              {devices.find(d => d.type === 'switch') && devices.find(d => d.type === 'router') && (
                <line
                  x1={devices.find(d => d.type === 'switch')!.x + 40}
                  y1={devices.find(d => d.type === 'switch')!.y + 40}
                  x2={devices.find(d => d.type === 'router')!.x + 40}
                  y2={devices.find(d => d.type === 'router')!.y + 40}
                  stroke="#8b5cf6"
                  strokeWidth="3"
                />
              )}
            </svg>

            {/* 数据包动画 */}
            <AnimatePresence>
              {packets.map(packet => {
                const vlan = vlans.find(v => v.id === packet.vlanId)
                
                if (!packet.path || packet.path.length < 2) return null
                
                // 构建关键帧数组，使数据包沿着路径移动
                const xKeyframes = packet.path.map(p => p.x)
                const yKeyframes = packet.path.map(p => p.y)
                const segmentDuration = 1.2 / animationSpeed
                const totalDuration = (packet.path.length - 1) * segmentDuration
                
                // 为每个路径点创建时间点（均匀分布）
                const pathTimes = packet.path.map((_, i) => i / (packet.path.length - 1))
                
                return (
                  <motion.div
                    key={packet.id}
                    className="packet"
                    style={{
                      backgroundColor: vlan?.color || '#666'
                    }}
                    initial={{ 
                      x: packet.path[0].x,
                      y: packet.path[0].y,
                      scale: 0
                    }}
                    animate={{ 
                      x: xKeyframes,
                      y: yKeyframes,
                      scale: [0, 1, 1, 0]
                    }}
                    exit={{ 
                      scale: 0
                    }}
                    transition={{ 
                      x: {
                        duration: totalDuration,
                        ease: "easeInOut",
                        times: pathTimes
                      },
                      y: {
                        duration: totalDuration,
                        ease: "easeInOut",
                        times: pathTimes
                      },
                      scale: {
                        times: [0, 0.1, 0.9, 1],
                        duration: totalDuration,
                        ease: "easeInOut"
                      }
                    }}
                  >
                    <Activity size={16} />
                  </motion.div>
                )
              })}
            </AnimatePresence>
          </div>
        </div>

        <div className="vlan-port-panel">
          <h3>端口分配</h3>
          <div className="port-assignment">
            <div className="switch-ports">
              <h4>交换机端口</h4>
              <div className="ports-grid">
                {Array.from({ length: 8 }, (_, i) => {
                  const portId = i + 1
                  const assignedVlan = vlans.find(v => v.ports.includes(portId))
                  return (
                    <div
                      key={portId}
                      className={`port ${assignedVlan ? 'assigned' : 'unassigned'}`}
                      style={{
                        borderColor: assignedVlan?.color || '#ccc',
                        backgroundColor: assignedVlan ? `${assignedVlan.color}20` : '#f5f5f5'
                      }}
                      onClick={() => {
                        if (selectedVlan) {
                          handleAssignPort(selectedVlan, portId)
                        }
                      }}
                    >
                      <div className="port-number">端口 {portId}</div>
                      {assignedVlan ? (
                        <div className="port-vlan" style={{ color: assignedVlan.color }}>
                          {assignedVlan.name}
                        </div>
                      ) : (
                        <div className="port-status">未分配</div>
                      )}
                    </div>
                  )
                })}
              </div>
              <p className="port-hint">
                {selectedVlan 
                  ? `点击端口将其分配到 ${vlans.find(v => v.id === selectedVlan)?.name}` 
                  : '选择一个VLAN来分配端口'}
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

