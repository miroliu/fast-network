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
  ArrowRight, 
  CheckCircle, 
  XCircle,
  Target,
  Shield,
  Key,
  FileText,
  Lock,
  Unlock,
  UserCheck,
  Settings,
  Activity
} from 'lucide-react'
import './AAA.css'

interface AAARequest {
  type: 'AUTHENTICATION' | 'AUTHORIZATION' | 'ACCOUNTING'
  from: 'client' | 'nas' | 'server'
  to: 'client' | 'nas' | 'server'
  content: string
  details: string[]
  protocol?: 'RADIUS' | 'TACACS+'
}

interface Device {
  id: string
  type: 'client' | 'nas' | 'server'
  name: string
  status: 'idle' | 'requesting' | 'authenticated' | 'authorized' | 'error'
  x: number
  y: number
}

export default function AAA() {
  const [showTutorial, setShowTutorial] = useState(false)
  const [currentStep, setCurrentStep] = useState(0)
  const [isAnimating, setIsAnimating] = useState(false)
  const [animationSpeed, setAnimationSpeed] = useState(1)
  const [selectedDevice, setSelectedDevice] = useState<string | null>(null)
  const [messages, setMessages] = useState<AAARequest[]>([])
  const [practiceAnswer, setPracticeAnswer] = useState('')
  const [practiceResult, setPracticeResult] = useState<'correct' | 'wrong' | null>(null)
  const [currentPractice, setCurrentPractice] = useState(0)
  const [selectedProtocol, setSelectedProtocol] = useState<'RADIUS' | 'TACACS+'>('RADIUS')
  const [deviceStates, setDeviceStates] = useState<Record<string, Device['status']>>({
    'client': 'idle',
    'nas': 'idle',
    'server': 'idle'
  })
  const animationIntervalRef = useRef<NodeJS.Timeout | null>(null)

  const devices: Device[] = [
    { id: 'client', type: 'client', name: '用户设备', x: 100, y: 250, status: deviceStates['client'] || 'idle' },
    { id: 'nas', type: 'nas', name: '网络接入服务器', x: 300, y: 250, status: deviceStates['nas'] || 'idle' },
    { id: 'server', type: 'server', name: selectedProtocol === 'RADIUS' ? 'RADIUS服务器' : 'TACACS+服务器', x: 500, y: 250, status: deviceStates['server'] || 'idle' }
  ]

  const tutorialSteps = [
    {
      title: '什么是AAA认证？',
      content: 'AAA就像网络世界的"门卫系统"：Authentication（认证）- 你是谁？Authorization（授权）- 你能做什么？Accounting（审计）- 你做了什么？',
      example: '想象进入公司大楼：认证=刷卡验证身份，授权=根据职位决定能去哪些楼层，审计=记录你什么时候进入、去了哪里。',
      icon: '🔐'
    },
    {
      title: '为什么需要AAA？',
      content: '没有AAA，就像没有门卫的大楼，任何人都能随意进出。AAA确保只有合法用户能访问网络，并且只能做被允许的事情，同时记录所有操作。',
      example: '企业网络有1000个员工，没有AAA：无法控制谁可以访问，无法限制权限，无法追踪问题。有了AAA：统一管理，精确控制，完整记录。',
      icon: '🛡️'
    },
    {
      title: 'RADIUS协议',
      content: 'RADIUS（远程认证拨号用户服务）就像"快速通道"：使用UDP协议，速度快但不可靠；认证和授权一起完成；适合大规模网络。',
      example: '就像快递员送包裹：快速送达（UDP），但可能丢失（不可靠）。适合需要快速响应的场景，比如WiFi认证。',
      icon: '⚡'
    },
    {
      title: 'TACACS+协议',
      content: 'TACACS+（终端访问控制器访问控制系统）就像"VIP通道"：使用TCP协议，可靠但稍慢；认证、授权、审计分离；适合需要精细控制的场景。',
      example: '就像挂号信：必须签收确认（TCP可靠），但速度稍慢。适合需要严格控制的场景，比如网络设备管理。',
      icon: '🎯'
    },
    {
      title: 'RADIUS vs TACACS+',
      content: 'RADIUS：快速、简单，认证授权合并，适合用户认证。TACACS+：可靠、灵活，认证授权分离，适合设备管理。',
      example: 'RADIUS像快餐店：快速方便，适合大量用户。TACACS+像高级餐厅：精细服务，适合重要设备。',
      icon: '⚖️'
    }
  ]

  const aaaSteps = [
    {
      name: 'AUTHENTICATION',
      title: '认证阶段',
      description: '验证用户身份，确认"你是谁"',
      icon: '🔑',
      color: '#3b82f6'
    },
    {
      name: 'AUTHORIZATION',
      title: '授权阶段',
      description: '确定用户权限，决定"你能做什么"',
      icon: '✅',
      color: '#10b981'
    },
    {
      name: 'ACCOUNTING',
      title: '审计阶段',
      description: '记录用户操作，追踪"你做了什么"',
      icon: '📝',
      color: '#f59e0b'
    }
  ]

  const practiceQuestions = [
    {
      question: 'AAA中的三个A分别代表什么？',
      answer: 'Authentication, Authorization, Accounting',
      hint: '💡 记住：认证、授权、审计'
    },
    {
      question: 'RADIUS使用什么传输协议？',
      answer: 'UDP',
      hint: '💡 RADIUS追求速度，使用UDP协议'
    },
    {
      question: 'TACACS+使用什么传输协议？',
      answer: 'TCP',
      hint: '💡 TACACS+追求可靠性，使用TCP协议'
    },
    {
      question: '哪个协议将认证、授权、审计分离？',
      answer: 'TACACS+',
      hint: '💡 TACACS+提供更精细的控制'
    }
  ]

  const startAnimation = () => {
    // 清除之前的动画
    if (animationIntervalRef.current) {
      clearInterval(animationIntervalRef.current)
    }
    
    setIsAnimating(true)
    setMessages([])
    setCurrentStep(0)
    setDeviceStates({
      'client': 'requesting',
      'nas': 'idle',
      'server': 'idle'
    })

    const messageSequence: AAARequest[] = [
      {
        type: 'AUTHENTICATION',
        from: 'client',
        to: 'nas',
        content: '我要登录网络',
        details: ['用户名: user001', '密码: ******'],
        protocol: selectedProtocol
      },
      {
        type: 'AUTHENTICATION',
        from: 'nas',
        to: 'server',
        content: selectedProtocol === 'RADIUS' ? 'RADIUS认证请求' : 'TACACS+认证请求',
        details: selectedProtocol === 'RADIUS' 
          ? ['协议: RADIUS', '端口: 1812', '传输: UDP', '加密: MD5']
          : ['协议: TACACS+', '端口: 49', '传输: TCP', '加密: 完整加密'],
        protocol: selectedProtocol
      },
      {
        type: 'AUTHENTICATION',
        from: 'server',
        to: 'nas',
        content: '认证成功',
        details: ['用户验证通过', '返回访问权限'],
        protocol: selectedProtocol
      },
      {
        type: 'AUTHORIZATION',
        from: 'nas',
        to: 'server',
        content: '请求授权信息',
        details: ['查询用户权限', '获取访问策略'],
        protocol: selectedProtocol
      },
      {
        type: 'AUTHORIZATION',
        from: 'server',
        to: 'nas',
        content: '授权信息',
        details: ['允许访问: 内网资源', '禁止访问: 外网', '带宽限制: 10Mbps'],
        protocol: selectedProtocol
      },
      {
        type: 'ACCOUNTING',
        from: 'nas',
        to: 'server',
        content: '开始记录',
        details: ['记录登录时间', '记录IP地址', '记录会话ID'],
        protocol: selectedProtocol
      }
    ]

    let stepIndex = 0
    const messageDelay = 2000 / animationSpeed
    const animationDuration = 1500 / animationSpeed
    
    const interval = setInterval(() => {
      if (stepIndex < messageSequence.length && messageSequence[stepIndex]) {
        // 添加唯一 ID 和时间戳
        const messageWithId = {
          ...messageSequence[stepIndex],
          id: `msg-${stepIndex}-${Date.now()}`,
          timestamp: Date.now()
        }
        
        // 添加新消息
        setMessages(prev => [...prev, messageWithId])
        
        // 在动画完成后自动清除该消息
        setTimeout(() => {
          setMessages(prev => prev.filter(msg => (msg as any).id !== messageWithId.id))
        }, animationDuration + 100)
        
        // 更新步骤
        if (stepIndex < 2) {
          setCurrentStep(0) // Authentication
        } else if (stepIndex < 4) {
          setCurrentStep(1) // Authorization
        } else {
          setCurrentStep(2) // Accounting
        }

        // 更新设备状态
        if (stepIndex === 2) {
          setTimeout(() => {
            setDeviceStates(prev => ({
              ...prev,
              'client': 'authenticated',
              'server': 'authenticated'
            }))
          }, animationDuration * 0.3)
        } else if (stepIndex === 4) {
          setTimeout(() => {
            setDeviceStates(prev => ({
              ...prev,
              'client': 'authorized',
              'nas': 'authorized'
            }))
          }, animationDuration * 0.3)
        }
        
        stepIndex++
      } else {
        clearInterval(interval)
        animationIntervalRef.current = null
        setIsAnimating(false)
      }
    }, messageDelay)
    
    animationIntervalRef.current = interval
  }

  const stopAnimation = () => {
    if (animationIntervalRef.current) {
      clearInterval(animationIntervalRef.current)
      animationIntervalRef.current = null
    }
    setIsAnimating(false)
  }

  const resetAnimation = () => {
    if (animationIntervalRef.current) {
      clearInterval(animationIntervalRef.current)
      animationIntervalRef.current = null
    }
    setIsAnimating(false)
    setMessages([])
    setCurrentStep(0)
    setDeviceStates({
      'client': 'idle',
      'nas': 'idle',
      'server': 'idle'
    })
  }

  // 组件卸载时清理
  useEffect(() => {
    return () => {
      if (animationIntervalRef.current) {
        clearInterval(animationIntervalRef.current)
      }
    }
  }, [])

  const checkPractice = () => {
    const correctAnswer = practiceQuestions[currentPractice].answer.toLowerCase()
    const userAnswer = practiceAnswer.trim().toLowerCase()
    
    if (userAnswer === correctAnswer) {
      setPracticeResult('correct')
      setTimeout(() => {
        if (currentPractice < practiceQuestions.length - 1) {
          setCurrentPractice(currentPractice + 1)
          setPracticeAnswer('')
          setPracticeResult(null)
        }
      }, 2000)
    } else {
      setPracticeResult('wrong')
    }
  }

  return (
    <div className="aaa-page">
      <div className="aaa-page-header">
        <h1>AAA认证系统</h1>
        <button 
          className="tutorial-toggle"
          onClick={() => setShowTutorial(!showTutorial)}
        >
          <Lightbulb size={18} />
          {showTutorial ? '隐藏' : '显示'}快速教程
        </button>
      </div>

      {/* 折叠式教程 */}
      {showTutorial && (
        <motion.div
          className="tutorial-section"
          initial={{ opacity: 0, height: 0 }}
          animate={{ opacity: 1, height: 'auto' }}
          exit={{ opacity: 0, height: 0 }}
        >
          <div className="tutorial-grid">
            {tutorialSteps.map((step, index) => (
              <motion.div 
                key={index} 
                className="tutorial-card-compact"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.1 }}
              >
                <div className="tutorial-number">{index + 1}</div>
                <div className="tutorial-icon">{step.icon}</div>
                <h3>{step.title}</h3>
                <p>{step.content}</p>
                <div className="tutorial-example-compact">
                  <strong>💡</strong> {step.example}
                </div>
              </motion.div>
            ))}
          </div>
        </motion.div>
      )}

      {/* 主内容区 */}
      <div className="aaa-main-content">
        {/* 左侧：AAA流程可视化 */}
        <div className="aaa-visualization">
          <div className="visualization-header">
            <h2>🎬 AAA工作流程演示</h2>
            <div className="animation-controls">
              <div className="protocol-selector">
                <label>协议选择：</label>
                <button
                  className={`protocol-btn ${selectedProtocol === 'RADIUS' ? 'active' : ''}`}
                  onClick={() => {
                    setSelectedProtocol('RADIUS')
                    resetAnimation()
                  }}
                >
                  RADIUS
                </button>
                <button
                  className={`protocol-btn ${selectedProtocol === 'TACACS+' ? 'active' : ''}`}
                  onClick={() => {
                    setSelectedProtocol('TACACS+')
                    resetAnimation()
                  }}
                >
                  TACACS+
                </button>
              </div>
              <button 
                onClick={isAnimating ? stopAnimation : startAnimation}
                className="control-btn"
                disabled={isAnimating && currentStep < aaaSteps.length - 1}
              >
                {isAnimating ? <Pause size={16} /> : <Play size={16} />}
                {isAnimating ? '暂停' : '开始演示'}
              </button>
              <button onClick={resetAnimation} className="control-btn">
                <RotateCcw size={16} />
                重置
              </button>
              <div className="speed-control">
                <label>速度:</label>
                <input
                  type="range"
                  min="0.5"
                  max="2"
                  step="0.5"
                  value={animationSpeed}
                  onChange={(e) => setAnimationSpeed(parseFloat(e.target.value))}
                />
                <span>{animationSpeed}x</span>
              </div>
            </div>
          </div>

          {/* 网络拓扑图 */}
          <div className="network-topology">
            {devices.map((device) => {
              const Icon = device.type === 'client' ? Laptop : 
                          device.type === 'server' ? Server : Router
              return (
                <motion.div
                  key={device.id}
                  className={`device-node ${device.type} ${selectedDevice === device.id ? 'selected' : ''} ${device.status}`}
                  style={{ left: `${device.x}px`, top: `${device.y}px` }}
                  onClick={() => setSelectedDevice(device.id === selectedDevice ? null : device.id)}
                  whileHover={{ scale: 1.1 }}
                  whileTap={{ scale: 0.95 }}
                  animate={device.status === 'requesting' ? {
                    scale: [1, 1.2, 1],
                    opacity: [1, 0.7, 1]
                  } : {}}
                  transition={{ duration: 1, repeat: device.status === 'requesting' ? Infinity : 0 }}
                >
                  <Icon size={32} />
                  <div className="device-label">{device.name}</div>
                </motion.div>
              )
            })}

            {/* 连接线 */}
            <svg className="connection-lines" viewBox="0 0 600 350" preserveAspectRatio="none">
              <line 
                x1={devices[0].x + 40} 
                y1={devices[0].y + 40} 
                x2={devices[1].x + 40} 
                y2={devices[1].y + 40} 
                stroke="var(--border)" 
                strokeWidth="2" 
                strokeDasharray="5,5" 
              />
              <line 
                x1={devices[1].x + 40} 
                y1={devices[1].y + 40} 
                x2={devices[2].x + 40} 
                y2={devices[2].y + 40} 
                stroke="var(--border)" 
                strokeWidth="2" 
                strokeDasharray="5,5" 
              />
            </svg>

            {/* 消息流动动画 */}
            <AnimatePresence mode="wait">
              {messages.filter(message => message && message.from && message.to).map((message) => {
                const fromDevice = devices.find(d => 
                  (message.from === 'client' && d.type === 'client') ||
                  (message.from === 'nas' && d.type === 'nas') ||
                  (message.from === 'server' && d.type === 'server')
                )
                const toDevice = devices.find(d => 
                  (message.to === 'client' && d.type === 'client') ||
                  (message.to === 'nas' && d.type === 'nas') ||
                  (message.to === 'server' && d.type === 'server')
                )
                
                if (!fromDevice || !toDevice || !message) return null

                // 精确计算设备节点中心点（设备节点是 80x80px）
                const DEVICE_WIDTH = 80
                const DEVICE_HEIGHT = 80
                const fromCenterX = fromDevice.x + DEVICE_WIDTH / 2
                const fromCenterY = fromDevice.y + DEVICE_HEIGHT / 2
                const toCenterX = toDevice.x + DEVICE_WIDTH / 2
                const toCenterY = toDevice.y + DEVICE_HEIGHT / 2

                return (
                  <motion.div
                    key={(message as any).id || `msg-${message.from}-${message.to}`}
                    className="message-flow"
                    initial={{ 
                      left: `${fromCenterX}px`,
                      top: `${fromCenterY}px`,
                      opacity: 0,
                      scale: 0.5
                    }}
                    animate={{ 
                      left: `${toCenterX}px`,
                      top: `${toCenterY}px`,
                      opacity: [0, 1, 1, 0],
                      scale: [0.5, 1, 1, 0.5]
                    }}
                    exit={{ 
                      opacity: 0, 
                      scale: 0.5,
                      transition: { duration: 0.2 }
                    }}
                    transition={{ 
                      duration: 1.5 / animationSpeed,
                      ease: "linear",
                      times: [0, 0.1, 0.9, 1]
                    }}
                  >
                    <div className={`message-bubble ${message.type.toLowerCase()}`}>
                      <div className="message-type">{message.type}</div>
                      <div className="message-content">{message.content}</div>
                      {message.protocol && (
                        <div className="message-protocol">{message.protocol}</div>
                      )}
                    </div>
                  </motion.div>
                )
              })}
            </AnimatePresence>
          </div>

          {/* AAA步骤指示器 */}
          <div className="aaa-steps-indicator">
            {aaaSteps.map((step, index) => (
              <motion.div
                key={step.name}
                className={`step-indicator ${currentStep >= index ? 'active' : ''} ${currentStep === index ? 'current' : ''}`}
                initial={{ opacity: 0.3 }}
                animate={{ 
                  opacity: currentStep >= index ? 1 : 0.3,
                  scale: currentStep === index ? 1.1 : 1
                }}
              >
                <div className="step-icon" style={{ color: step.color }}>
                  {step.icon}
                </div>
                <div className="step-info">
                  <div className="step-name">{step.name}</div>
                  <div className="step-title">{step.title}</div>
                </div>
                {index < aaaSteps.length - 1 && (
                  <ArrowRight className="step-arrow" size={20} />
                )}
              </motion.div>
            ))}
          </div>

          {/* 消息详情 */}
          <motion.div
            className="message-details"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            key={messages.length || 'empty'}
          >
            <h3>📨 {messages.length > 0 ? (isAnimating ? '当前消息详情' : '演示完成 - 最后消息详情') : '消息详情'}</h3>
            <div className="message-detail-card" style={{ flex: 1, display: 'flex', flexDirection: 'column', justifyContent: messages.length > 0 ? 'flex-start' : 'center' }}>
              {messages.length > 0 && messages[messages.length - 1] ? (
                <>
                  <div className="message-header">
                    <span className={`message-badge ${messages[messages.length - 1].type?.toLowerCase() || 'authentication'}`}>
                      {messages[messages.length - 1].type}
                    </span>
                    <span className="message-direction">
                      {messages[messages.length - 1].from} → {messages[messages.length - 1].to}
                    </span>
                    {messages[messages.length - 1].protocol && (
                      <span className="message-protocol-badge">
                        {messages[messages.length - 1].protocol}
                      </span>
                    )}
                  </div>
                  <p className="message-text">{messages[messages.length - 1].content}</p>
                  <div className="message-detail-list">
                    {messages[messages.length - 1].details?.map((detail, idx) => (
                      <div key={idx} className="detail-item">
                        <Activity size={14} />
                        {detail}
                      </div>
                    ))}
                  </div>
                </>
              ) : (
                <p style={{ textAlign: 'center', color: 'var(--text-light)', padding: '2rem', margin: 0 }}>
                  点击"开始演示"按钮查看AAA工作流程
                </p>
              )}
            </div>
          </motion.div>
        </div>

        {/* 右侧：详细说明和对比 */}
        <div className="aaa-details">
          {/* AAA三个步骤详解 */}
          <div className="details-section">
            <h2>📚 AAA三个步骤详解</h2>
            <div className="steps-detail-list">
              {aaaSteps.map((step, index) => (
                <motion.div
                  key={step.name}
                  className={`step-detail-card ${currentStep === index ? 'highlight' : ''}`}
                  onClick={() => setCurrentStep(index)}
                  whileHover={{ scale: 1.02, x: 5 }}
                  whileTap={{ scale: 0.98 }}
                >
                  <div className="step-detail-header">
                    <div className="step-detail-number">{index + 1}</div>
                    <div className="step-detail-icon" style={{ color: step.color }}>
                      {step.icon}
                    </div>
                    <h3>{step.title}</h3>
                  </div>
                  <p>{step.description}</p>
                  {step.name === 'AUTHENTICATION' && (
                    <div className="step-example">
                      <strong>💡 示例：</strong>用户输入用户名和密码，系统验证身份是否正确，就像刷卡进入大楼。
                    </div>
                  )}
                  {step.name === 'AUTHORIZATION' && (
                    <div className="step-example">
                      <strong>💡 示例：</strong>认证成功后，系统查询用户权限，决定可以访问哪些资源，就像根据职位决定能去哪些楼层。
                    </div>
                  )}
                  {step.name === 'ACCOUNTING' && (
                    <div className="step-example">
                      <strong>💡 示例：</strong>记录用户的登录时间、访问的资源、使用的带宽等，就像监控系统记录所有活动。
                    </div>
                  )}
                </motion.div>
              ))}
            </div>
          </div>

          {/* RADIUS vs TACACS+ 对比 */}
          <div className="details-section">
            <h2>⚖️ RADIUS vs TACACS+ 对比</h2>
            <div className="comparison-table">
              <div className="comparison-header">
                <div className="comparison-cell">特性</div>
                <div className="comparison-cell radius-header">RADIUS</div>
                <div className="comparison-cell tacacs-header">TACACS+</div>
              </div>
              <div className="comparison-row">
                <div className="comparison-cell">传输协议</div>
                <div className="comparison-cell">UDP（快速）</div>
                <div className="comparison-cell">TCP（可靠）</div>
              </div>
              <div className="comparison-row">
                <div className="comparison-cell">端口</div>
                <div className="comparison-cell">1812（认证）<br/>1813（审计）</div>
                <div className="comparison-cell">49（所有功能）</div>
              </div>
              <div className="comparison-row">
                <div className="comparison-cell">加密</div>
                <div className="comparison-cell">密码加密（部分）</div>
                <div className="comparison-cell">完整加密</div>
              </div>
              <div className="comparison-row">
                <div className="comparison-cell">认证授权</div>
                <div className="comparison-cell">合并处理</div>
                <div className="comparison-cell">分离处理</div>
              </div>
              <div className="comparison-row">
                <div className="comparison-cell">适用场景</div>
                <div className="comparison-cell">用户认证<br/>WiFi接入</div>
                <div className="comparison-cell">设备管理<br/>网络配置</div>
              </div>
              <div className="comparison-row">
                <div className="comparison-cell">优势</div>
                <div className="comparison-cell">速度快<br/>部署简单</div>
                <div className="comparison-cell">安全性高<br/>控制精细</div>
              </div>
            </div>
          </div>

          {/* 设备信息 */}
          {selectedDevice && (
            <motion.div
              className="details-section"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
            >
              <h2>🖥️ 设备信息</h2>
              <div className="device-info-card">
                {(() => {
                  const device = devices.find(d => d.id === selectedDevice)
                  if (!device) return null
                  return (
                    <>
                      <div className="device-info-item">
                        <strong>设备名称：</strong>{device.name}
                      </div>
                      <div className="device-info-item">
                        <strong>设备类型：</strong>
                        {device.type === 'client' ? '用户设备' : 
                         device.type === 'nas' ? '网络接入服务器' : 
                         selectedProtocol === 'RADIUS' ? 'RADIUS服务器' : 'TACACS+服务器'}
                      </div>
                      <div className="device-info-item">
                        <strong>状态：</strong>
                        <span className={`status-badge ${device.status}`}>
                          {device.status === 'idle' ? '空闲' : 
                           device.status === 'requesting' ? '请求中' : 
                           device.status === 'authenticated' ? '已认证' :
                           device.status === 'authorized' ? '已授权' : '错误'}
                        </span>
                      </div>
                    </>
                  )
                })()}
              </div>
            </motion.div>
          )}
        </div>
      </div>

      {/* 练习部分 */}
      <div className="practice-section-compact">
        <div className="section-title">
          <Target size={18} />
          <span>AAA 练习</span>
        </div>
        <div className="practice-content">
          <p className="practice-question-compact">{practiceQuestions[currentPractice].question}</p>
          <div className="practice-input-group-compact">
            <input
              type="text"
              value={practiceAnswer}
              onChange={(e) => setPracticeAnswer(e.target.value)}
              placeholder="输入答案"
              className="practice-input-compact"
              onKeyPress={(e) => e.key === 'Enter' && checkPractice()}
            />
            <button onClick={checkPractice} className="check-btn-compact">✓</button>
          </div>
          {practiceResult && (
            <motion.div
              className={`practice-result-compact ${practiceResult}`}
              initial={{ opacity: 0, scale: 0.8 }}
              animate={{ opacity: 1, scale: 1 }}
            >
              {practiceResult === 'correct' ? (
                <>
                  <CheckCircle size={18} />
                  <span>正确！</span>
                </>
              ) : (
                <>
                  <XCircle size={18} />
                  <span>错误，请重试</span>
                </>
              )}
            </motion.div>
          )}
          <div className="practice-hint-compact">
            💡 {practiceQuestions[currentPractice].hint}
          </div>
        </div>
      </div>

      {/* 知识扩展 */}
      <div className="knowledge-extension">
        <h2>📖 知识扩展</h2>
        <div className="extension-grid">
          <div className="extension-card">
            <div className="extension-icon">🔒</div>
            <h3>AAA安全机制</h3>
            <p>AAA系统通过加密传输、密码哈希、会话管理等方式保护认证信息，防止中间人攻击和密码泄露。</p>
          </div>
          <div className="extension-card">
            <div className="extension-icon">🌐</div>
            <h3>AAA应用场景</h3>
            <p>广泛应用于企业网络、WiFi热点、VPN接入、网络设备管理等场景，是网络安全的基础设施。</p>
          </div>
          <div className="extension-card">
            <div className="extension-icon">⚡</div>
            <h3>RADIUS特点</h3>
            <p>RADIUS使用UDP协议，响应速度快，适合大规模用户认证场景，如校园网、企业WiFi等。</p>
          </div>
          <div className="extension-card">
            <div className="extension-icon">🎯</div>
            <h3>TACACS+特点</h3>
            <p>TACACS+使用TCP协议，提供完整的加密和分离的AAA功能，适合需要精细控制的设备管理场景。</p>
          </div>
        </div>
      </div>
    </div>
  )
}

