import { useState } from 'react'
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
  Info
} from 'lucide-react'
import './DHCP.css'

interface DHCPMessage {
  type: 'DISCOVER' | 'OFFER' | 'REQUEST' | 'ACK' | 'DECLINE' | 'NAK'
  from: 'client' | 'server'
  to: 'client' | 'server'
  content: string
  details: string[]
}

interface Device {
  id: string
  type: 'client' | 'server' | 'router'
  name: string
  ip?: string
  mac?: string
  status: 'idle' | 'requesting' | 'configured' | 'error'
  x: number
  y: number
}

export default function DHCP() {
  const [showTutorial, setShowTutorial] = useState(false)
  const [currentStep, setCurrentStep] = useState(0)
  const [isAnimating, setIsAnimating] = useState(false)
  const [animationSpeed, setAnimationSpeed] = useState(1)
  const [selectedDevice, setSelectedDevice] = useState<string | null>(null)
  const [messages, setMessages] = useState<DHCPMessage[]>([])
  const [practiceAnswer, setPracticeAnswer] = useState('')
  const [practiceResult, setPracticeResult] = useState<'correct' | 'wrong' | null>(null)
  const [currentPractice, setCurrentPractice] = useState(0)
  const [deviceStates, setDeviceStates] = useState<Record<string, Device['status']>>({
    'client1': 'idle',
    'server': 'idle',
    'router': 'idle'
  })

  const devices: Device[] = [
    { id: 'client1', type: 'client', name: '客户端1', x: 100, y: 200, status: deviceStates['client1'] || 'idle', ip: deviceStates['client1'] === 'configured' ? '192.168.1.100' : undefined },
    { id: 'server', type: 'server', name: 'DHCP服务器', x: 400, y: 200, status: deviceStates['server'] || 'idle' },
    { id: 'router', type: 'router', name: '路由器', x: 250, y: 100, status: deviceStates['router'] || 'idle' }
  ]

  const tutorialSteps = [
    {
      title: '什么是DHCP？',
      content: 'DHCP（动态主机配置协议）就像一个"自动分配地址的邮局"。当你连接网络时，不需要手动设置IP地址，DHCP服务器会自动给你分配一个可用的IP地址，就像邮局自动给你分配一个邮箱号码。',
      example: '想象你搬到一个新小区：以前需要手动去物业登记门牌号，现在DHCP就像智能物业系统，自动给你分配门牌号，你只需要"申请"一下。',
      icon: '🏠'
    },
    {
      title: '为什么需要DHCP？',
      content: '手动配置IP地址就像手动给每台设备分配门牌号，容易出错、效率低。DHCP让网络管理员只需要配置一次服务器，所有设备都能自动获得正确的网络配置。',
      example: '手动配置：需要记住哪些IP已用、哪些可用，容易冲突。DHCP：服务器自动管理，永远不会分配重复的IP地址。',
      icon: '⚡'
    },
    {
      title: 'DHCP的四个步骤（DORA）',
      content: 'DHCP工作流程就像租房的四个步骤：发现房源（Discover）、收到报价（Offer）、提出申请（Request）、确认入住（Acknowledge）。',
      example: '1. Discover：客户端广播"我需要IP地址"\n2. Offer：服务器回复"我给你这个IP地址"\n3. Request：客户端确认"我要这个IP地址"\n4. ACK：服务器确认"好的，这个IP地址归你了"',
      icon: '📋'
    },
    {
      title: 'DHCP租约机制',
      content: 'DHCP分配的IP地址不是永久的，而是"租用"的，就像租房有租期。租期到了可以续租，如果设备离开网络，IP地址会被回收重新分配。',
      example: '租期通常24小时或更长。设备会在一半租期时尝试续租，如果续租失败，会在75%租期时再次尝试，确保不会突然断网。',
      icon: '⏰'
    }
  ]

  const dhcpSteps = [
    {
      name: 'DISCOVER',
      title: '发现阶段',
      description: '客户端广播DHCP Discover消息，寻找可用的DHCP服务器',
      icon: '🔍',
      color: '#3b82f6'
    },
    {
      name: 'OFFER',
      title: '提供阶段',
      description: 'DHCP服务器响应，提供可用的IP地址和网络配置',
      icon: '📦',
      color: '#10b981'
    },
    {
      name: 'REQUEST',
      title: '请求阶段',
      description: '客户端选择其中一个服务器，发送DHCP Request确认',
      icon: '✋',
      color: '#f59e0b'
    },
    {
      name: 'ACK',
      title: '确认阶段',
      description: '服务器确认分配，客户端获得IP地址和配置信息',
      icon: '✅',
      color: '#8b5cf6'
    }
  ]

  const practiceQuestions = [
    {
      question: 'DHCP的四个步骤（DORA）分别代表什么？',
      answer: 'Discover, Offer, Request, ACK',
      hint: '💡 记住DORA这个缩写：发现、提供、请求、确认'
    },
    {
      question: 'DHCP服务器在哪个阶段提供IP地址？',
      answer: 'OFFER',
      hint: '💡 服务器在收到Discover后，会发送Offer消息提供IP地址'
    },
    {
      question: '客户端在什么时候发送Request消息？',
      answer: '收到OFFER后',
      hint: '💡 客户端收到服务器的Offer后，会发送Request确认要这个IP地址'
    }
  ]

  const startAnimation = () => {
    setIsAnimating(true)
    setMessages([])
    setCurrentStep(0)
    setDeviceStates({
      'client1': 'requesting',
      'server': 'idle',
      'router': 'idle'
    })

    // 模拟DHCP消息交换
    const messageSequence: DHCPMessage[] = [
      {
        type: 'DISCOVER',
        from: 'client',
        to: 'server',
        content: '我需要一个IP地址！',
        details: ['广播发送', '源MAC: 00:11:22:33:44:55', '目标: 255.255.255.255']
      },
      {
        type: 'OFFER',
        from: 'server',
        to: 'client',
        content: '我给你IP: 192.168.1.100',
        details: ['单播回复', 'IP地址: 192.168.1.100', '子网掩码: 255.255.255.0', '网关: 192.168.1.1', 'DNS: 8.8.8.8']
      },
      {
        type: 'REQUEST',
        from: 'client',
        to: 'server',
        content: '我接受这个IP地址',
        details: ['确认请求', '请求IP: 192.168.1.100', '租期: 24小时']
      },
      {
        type: 'ACK',
        from: 'server',
        to: 'client',
        content: '确认！IP地址已分配',
        details: ['分配确认', 'IP: 192.168.1.100', '租期开始', '可以开始通信']
      }
    ]

    let stepIndex = 0
    const interval = setInterval(() => {
      if (stepIndex < messageSequence.length && messageSequence[stepIndex]) {
        setMessages(prev => [...prev, messageSequence[stepIndex]])
        setCurrentStep(stepIndex)
        
        // 在最后一步更新客户端状态为已配置
        if (stepIndex === messageSequence.length - 1) {
          setTimeout(() => {
            setDeviceStates(prev => ({
              ...prev,
              'client1': 'configured'
            }))
          }, 500)
        }
        
        stepIndex++
      } else {
        clearInterval(interval)
        setIsAnimating(false)
      }
    }, 2000 / animationSpeed)
  }

  const stopAnimation = () => {
    setIsAnimating(false)
  }

  const resetAnimation = () => {
    setIsAnimating(false)
    setMessages([])
    setCurrentStep(0)
    setDeviceStates({
      'client1': 'idle',
      'server': 'idle',
      'router': 'idle'
    })
  }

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
    <div className="dhcp-page">
      <div className="page-header">
        <h1>DHCP动态主机配置协议</h1>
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
      <div className="dhcp-main-content">
        {/* 左侧：DHCP流程可视化 */}
        <div className="dhcp-visualization">
          <div className="visualization-header">
            <h2>🎬 DHCP工作流程演示</h2>
            <div className="animation-controls">
              <button 
                onClick={isAnimating ? stopAnimation : startAnimation}
                className="control-btn"
                disabled={isAnimating && currentStep < dhcpSteps.length - 1}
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
                  style={{ left: `calc(${device.x} / 460 * 100%)`, top: `${device.y}px` }}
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
                  {device.ip && (
                    <div className="device-ip">{device.ip}</div>
                  )}
                </motion.div>
              )
            })}

            {/* 连接线：viewBox 固定坐标系，随容器等比缩放 */}
            <svg className="connection-lines" viewBox="0 0 460 300" preserveAspectRatio="none" width="100%" height="300">
              <line x1="100" y1="200" x2="400" y2="200" stroke="var(--border)" strokeWidth="2" strokeDasharray="5,5" />
              <line x1="250" y1="100" x2="250" y2="200" stroke="var(--border)" strokeWidth="2" strokeDasharray="5,5" />
            </svg>

            {/* 消息流动动画 */}
            <AnimatePresence>
              {messages.map((message, index) => {
                if (!message || !message.from || !message.to) return null
                
                const fromDevice = devices.find(d => 
                  (message.from === 'client' && d.type === 'client') ||
                  (message.from === 'server' && d.type === 'server')
                )
                const toDevice = devices.find(d => 
                  (message.to === 'client' && d.type === 'client') ||
                  (message.to === 'server' && d.type === 'server')
                )
                
                if (!fromDevice || !toDevice) return null

                return (
                  <motion.div
                    key={index}
                    className="message-flow"
                    initial={{ 
                      left: `${fromDevice.x}px`, 
                      top: `${fromDevice.y}px`,
                      opacity: 0,
                      scale: 0
                    }}
                    animate={{ 
                      left: `${toDevice.x}px`, 
                      top: `${toDevice.y}px`,
                      opacity: 1,
                      scale: 1
                    }}
                    exit={{ opacity: 0, scale: 0 }}
                    transition={{ duration: 1.5 / animationSpeed }}
                  >
                    <div className={`message-bubble ${message.type.toLowerCase()}`}>
                      <div className="message-type">{message.type}</div>
                      <div className="message-content">{message.content}</div>
                    </div>
                  </motion.div>
                )
              })}
            </AnimatePresence>
          </div>

          {/* DHCP步骤指示器 */}
          <div className="dhcp-steps-indicator">
            {dhcpSteps.map((step, index) => (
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
                {index < dhcpSteps.length - 1 && (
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
                    <span className={`message-badge ${messages[messages.length - 1].type.toLowerCase()}`}>
                      {messages[messages.length - 1].type}
                    </span>
                    <span className="message-direction">
                      {messages[messages.length - 1].from} → {messages[messages.length - 1].to}
                    </span>
                  </div>
                  <p className="message-text">{messages[messages.length - 1].content}</p>
                  <div className="message-detail-list">
                    {messages[messages.length - 1].details?.map((detail, idx) => (
                      <div key={idx} className="detail-item">
                        <Info size={14} />
                        {detail}
                      </div>
                    ))}
                  </div>
                </>
              ) : (
                <p style={{ textAlign: 'center', color: 'var(--text-light)', padding: '2rem', margin: 0 }}>
                  点击"开始演示"按钮查看DHCP工作流程
                </p>
              )}
            </div>
          </motion.div>
        </div>

        {/* 右侧：详细说明和交互 */}
        <div className="dhcp-details">
          {/* DHCP步骤详解 */}
          <div className="details-section">
            <h2>📚 DHCP工作流程详解</h2>
            <div className="steps-detail-list">
              {dhcpSteps.map((step, index) => (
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
                  {step.name === 'DISCOVER' && (
                    <div className="step-example">
                      <strong>💡 示例：</strong>客户端开机后，发送广播消息"我需要IP地址"，所有DHCP服务器都能收到。
                    </div>
                  )}
                  {step.name === 'OFFER' && (
                    <div className="step-example">
                      <strong>💡 示例：</strong>服务器收到请求后，从IP地址池中选择一个可用地址，发送给客户端。
                    </div>
                  )}
                  {step.name === 'REQUEST' && (
                    <div className="step-example">
                      <strong>💡 示例：</strong>客户端可能收到多个服务器的Offer，选择一个并发送Request确认。
                    </div>
                  )}
                  {step.name === 'ACK' && (
                    <div className="step-example">
                      <strong>💡 示例：</strong>服务器确认分配，客户端获得IP地址、子网掩码、网关、DNS等配置。
                    </div>
                  )}
                </motion.div>
              ))}
            </div>
          </div>

          {/* DHCP配置信息 */}
          <div className="details-section">
            <h2>⚙️ DHCP配置信息</h2>
            <div className="config-card">
              <div className="config-item">
                <span className="config-label">IP地址池：</span>
                <span className="config-value">192.168.1.100 - 192.168.1.200</span>
              </div>
              <div className="config-item">
                <span className="config-label">子网掩码：</span>
                <span className="config-value">255.255.255.0</span>
              </div>
              <div className="config-item">
                <span className="config-label">默认网关：</span>
                <span className="config-value">192.168.1.1</span>
              </div>
              <div className="config-item">
                <span className="config-label">DNS服务器：</span>
                <span className="config-value">8.8.8.8, 8.8.4.4</span>
              </div>
              <div className="config-item">
                <span className="config-label">租期时间：</span>
                <span className="config-value">24小时</span>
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
                        <strong>设备类型：</strong>{device.type === 'client' ? '客户端' : device.type === 'server' ? '服务器' : '路由器'}
                      </div>
                      <div className="device-info-item">
                        <strong>状态：</strong>
                        <span className={`status-badge ${device.status}`}>
                          {device.status === 'idle' ? '空闲' : 
                           device.status === 'requesting' ? '请求中' : 
                           device.status === 'configured' ? '已配置' : '错误'}
                        </span>
                      </div>
                      {device.ip && (
                        <div className="device-info-item">
                          <strong>IP地址：</strong>{device.ip}
                        </div>
                      )}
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
          <span>DHCP 练习</span>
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
            <h3>DHCP安全</h3>
            <p>DHCP服务器可以配置MAC地址绑定，防止未授权设备获取IP地址。还可以设置DHCP Snooping防止恶意DHCP服务器攻击。</p>
          </div>
          <div className="extension-card">
            <div className="extension-icon">🌐</div>
            <h3>DHCP中继</h3>
            <p>当客户端和DHCP服务器不在同一网段时，需要配置DHCP中继代理（Relay Agent）来转发DHCP消息。</p>
          </div>
          <div className="extension-card">
            <div className="extension-icon">⚡</div>
            <h3>DHCPv6</h3>
            <p>IPv6网络使用DHCPv6协议，除了分配IPv6地址外，还可以分配DNS服务器、域名等配置信息。</p>
          </div>
          <div className="extension-card">
            <div className="extension-icon">🔄</div>
            <h3>租约续期</h3>
            <p>客户端会在租期50%时尝试续租（DHCP Request），如果失败会在75%时再次尝试，确保网络连接不中断。</p>
          </div>
        </div>
      </div>
    </div>
  )
}

