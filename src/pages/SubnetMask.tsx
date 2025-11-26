import { useState, useEffect, useRef } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Calculator, Lightbulb, Target, CheckCircle, XCircle, Copy, Check, Zap } from 'lucide-react'
import './SubnetMask.css'

interface SubnetInfo {
  networkAddress: string
  broadcastAddress: string
  firstHost: string
  lastHost: string
  totalHosts: number
  usableHosts: number
  cidr: number
}

export default function SubnetMask() {
  const [ipAddress, setIpAddress] = useState('192.168.1.100')
  const [subnetMask, setSubnetMask] = useState('255.255.255.0')
  const [subnetInfo, setSubnetInfo] = useState<SubnetInfo | null>(null)
  const [showTutorial, setShowTutorial] = useState(false)
  const [practiceAnswer, setPracticeAnswer] = useState('')
  const [practiceResult, setPracticeResult] = useState<'correct' | 'wrong' | null>(null)
  const [copiedField, setCopiedField] = useState<string | null>(null)
  const [inputError, setInputError] = useState({ ip: false, mask: false })
  const [animatedValue, setAnimatedValue] = useState(0)
  const prevHostsRef = useRef(0)

  // 将IP地址转换为二进制
  const ipToBinary = (ip: string): string => {
    return ip.split('.').map(octet => {
      const num = parseInt(octet)
      return num.toString(2).padStart(8, '0')
    }).join('.')
  }

  // 计算子网信息
  const calculateSubnet = (ip: string, mask: string): SubnetInfo | null => {
    try {
      const ipParts = ip.split('.').map(Number)
      const maskParts = mask.split('.').map(Number)
      
      if (ipParts.length !== 4 || maskParts.length !== 4) return null
      if (ipParts.some(p => p < 0 || p > 255) || maskParts.some(p => p < 0 || p > 255)) return null

      // 计算CIDR
      const maskBinary = maskParts.map(p => p.toString(2).padStart(8, '0')).join('')
      const cidr = maskBinary.split('1').length - 1

      // 计算网络地址
      const networkParts = ipParts.map((part, i) => part & maskParts[i])
      const networkAddress = networkParts.join('.')

      // 计算广播地址
      const wildcardParts = maskParts.map(p => 255 - p)
      const broadcastParts = networkParts.map((part, i) => part | wildcardParts[i])
      const broadcastAddress = broadcastParts.join('.')

      // 计算主机数
      const hostBits = 32 - cidr
      const totalHosts = Math.pow(2, hostBits)
      const usableHosts = totalHosts > 2 ? totalHosts - 2 : 0

      // 计算第一个和最后一个可用主机
      // 第一个可用主机 = 网络地址 + 1
      const firstHostParts = [...networkParts]
      for (let i = 3; i >= 0; i--) {
        if (firstHostParts[i] < 255) {
          firstHostParts[i]++
          break
        } else {
          firstHostParts[i] = 0
        }
      }
      const firstHost = firstHostParts.join('.')

      // 最后一个可用主机 = 广播地址 - 1
      const lastHostParts = [...broadcastParts]
      for (let i = 3; i >= 0; i--) {
        if (lastHostParts[i] > 0) {
          lastHostParts[i]--
          break
        } else {
          lastHostParts[i] = 255
        }
      }
      const lastHost = lastHostParts.join('.')

      return {
        networkAddress,
        broadcastAddress,
        firstHost,
        lastHost,
        totalHosts,
        usableHosts,
        cidr
      }
    } catch {
      return null
    }
  }

  // 验证IP地址格式
  const validateIP = (ip: string): boolean => {
    const parts = ip.split('.')
    if (parts.length !== 4) return false
    return parts.every(part => {
      const num = parseInt(part)
      return !isNaN(num) && num >= 0 && num <= 255
    })
  }

  // 验证子网掩码格式
  const validateMask = (mask: string): boolean => {
    const parts = mask.split('.')
    if (parts.length !== 4) return false
    return parts.every(part => {
      const num = parseInt(part)
      return !isNaN(num) && num >= 0 && num <= 255
    })
  }

  const fallbackCopy = (text: string) => {
    const textarea = document.createElement('textarea')
    textarea.value = text
    textarea.style.position = 'fixed'
    textarea.style.left = '-9999px'
    document.body.appendChild(textarea)
    textarea.select()
    document.execCommand('copy')
    document.body.removeChild(textarea)
  }

  // 复制到剪贴板
  const copyToClipboard = async (text: string, field: string) => {
    try {
      if (navigator.clipboard && window.isSecureContext) {
        await navigator.clipboard.writeText(text)
      } else {
        fallbackCopy(text)
      }
      setCopiedField(field)
      setTimeout(() => setCopiedField(null), 2000)
    } catch (err) {
      try {
        fallbackCopy(text)
        setCopiedField(field)
        setTimeout(() => setCopiedField(null), 2000)
      } catch (fallbackErr) {
        console.error('复制失败:', err, fallbackErr)
      }
    }
  }

  // 数字动画
  useEffect(() => {
    if (subnetInfo) {
      const target = subnetInfo.usableHosts
      const start = prevHostsRef.current || 0
      const duration = 600
      const startTime = Date.now()

      const animate = () => {
        const now = Date.now()
        const elapsed = now - startTime
        const progress = Math.min(elapsed / duration, 1)
        
        // 使用缓动函数
        const easeOut = 1 - Math.pow(1 - progress, 3)
        const current = Math.floor(start + (target - start) * easeOut)
        
        setAnimatedValue(current)
        
        if (progress < 1) {
          requestAnimationFrame(animate)
        } else {
          setAnimatedValue(target)
          prevHostsRef.current = target
        }
      }

      if (start !== target) {
        requestAnimationFrame(animate)
      } else {
        setAnimatedValue(target)
        prevHostsRef.current = target
      }
    } else {
      setAnimatedValue(0)
      prevHostsRef.current = 0
    }
  }, [subnetInfo?.usableHosts])

  useEffect(() => {
    const info = calculateSubnet(ipAddress, subnetMask)
    setSubnetInfo(info)
    setInputError({
      ip: ipAddress !== '' && !validateIP(ipAddress),
      mask: subnetMask !== '' && !validateMask(subnetMask)
    })
  }, [ipAddress, subnetMask])

  const tutorialSteps = [
    {
      title: '什么是子网掩码？',
      content: '想象一下：IP地址就像你家的完整地址"XX省XX市XX区XX街道100号"。子网掩码就像一把"尺子"，用来划分哪里是"街道名"（网络部分），哪里是"门牌号"（主机部分）。',
      example: '例如：192.168.1.100 / 255.255.255.0 → "192.168.1"是街道（网络），"100"是门牌号（主机）。就像同一街道的所有房子可以互相通信一样，同一网络的设备可以互相访问。'
    },
    {
      title: '子网掩码怎么工作？',
      content: '子网掩码用"1"标记网络部分，用"0"标记主机部分。就像用笔在地址上画线：画线的地方是街道名，没画的地方是门牌号。',
      example: '255.255.255.0 意思是：前3段（192.168.1）是网络，最后一段（100）是主机。这个网络可以容纳256个门牌号（0-255），但实际可用254个（去掉网络地址和广播地址）。'
    },
    {
      title: 'CIDR表示法（简单版）',
      content: 'CIDR就是子网掩码的简写方式。斜杠后面的数字表示"网络部分有多少位"。数字越大，网络越小，能容纳的设备越少。',
      example: '/24 = 255.255.255.0（常用，254台设备）\n/16 = 255.255.0.0（大网络，6万多台设备）\n/8 = 255.0.0.0（超大网络，1600多万台设备）'
    },
    {
      title: '为什么有两个地址不能用？',
      content: '网络地址（如192.168.1.0）是整个网络的"门牌"，广播地址（如192.168.1.255）是"广播站"，这两个地址是系统专用的，不能分配给普通设备。',
      example: '就像一栋楼：0号是"整栋楼"的标识，255号是"广播室"，都不能住人。所以实际能用的门牌号是1-254号，共254个。'
    }
  ]

  const practiceQuestions = [
    {
      question: 'IP地址 192.168.1.100，子网掩码 255.255.255.0，网络地址（街道名）是多少？',
      answer: '192.168.1.0',
      hint: '💡 用子网掩码"遮住"主机部分，只保留网络部分。就像从"XX街道100号"中提取"XX街道"'
    },
    {
      question: 'IP地址 10.0.0.50，子网掩码 255.255.0.0，这个网络能容纳多少台设备？',
      answer: '65534',
      hint: '💡 子网掩码255.255.0.0表示前16位是网络，后16位是主机。2^16=65536个地址，减去2个（网络地址和广播地址）= 65534台设备'
    }
  ]

  const [currentPractice, setCurrentPractice] = useState(0)

  const checkPractice = () => {
    if (practiceAnswer.trim() === practiceQuestions[currentPractice].answer) {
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

  const getNetworkBits = (mask: string): number => {
    const parts = mask.split('.').map(Number)
    const binary = parts.map(p => p.toString(2).padStart(8, '0')).join('')
    return binary.split('1').length - 1
  }

  const getHostBits = (mask: string): number => {
    return 32 - getNetworkBits(mask)
  }

  // 获取完整的32位二进制字符串
  const getFullBinary = (ip: string): string => {
    return ip.split('.').map(octet => {
      const num = parseInt(octet) || 0
      return num.toString(2).padStart(8, '0')
    }).join('')
  }

  // 获取网络地址的二进制（通过AND运算）
  const getNetworkBinary = (ip: string, mask: string): string => {
    const ipBinary = getFullBinary(ip)
    const maskBinary = getFullBinary(mask)
    return ipBinary.split('').map((bit, i) => {
      return (bit === '1' && maskBinary[i] === '1') ? '1' : '0'
    }).join('')
  }

  return (
    <div className="subnet-mask-page">
      <div className="page-header">
        <h1>子网掩码计算器</h1>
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
              <div key={index} className="tutorial-card-compact">
                <div className="tutorial-number">{index + 1}</div>
                <h3>{step.title}</h3>
                <p>{step.content}</p>
                <div className="tutorial-example-compact">
                  <strong>💡</strong> {step.example}
                </div>
              </div>
            ))}
          </div>
        </motion.div>
      )}

      {/* 主工作区 - 两栏布局 */}
      <div className="main-workspace">
        {/* 左侧：输入和可视化 */}
        <div className="workspace-left">
          <div className="input-section">
            <div className="ip-input-group">
              <label>
                IP地址（设备的完整地址）
                <span className="input-tooltip" title="例如：192.168.1.100，就像XX街道100号，每段范围0-255">ℹ️</span>
              </label>
              <div className="input-wrapper">
                <input
                  type="text"
                  value={ipAddress}
                  onChange={(e) => setIpAddress(e.target.value)}
                  placeholder="192.168.1.100"
                  className={`ip-input ${inputError.ip ? 'error' : ''}`}
                />
                <button
                  className="quick-fill-btn"
                  onClick={() => setIpAddress('192.168.1.100')}
                  title="快速填充示例IP"
                >
                  <Zap size={14} />
                </button>
              </div>
              {inputError.ip && (
                <motion.div
                  className="error-message"
                  initial={{ opacity: 0, y: -10 }}
                  animate={{ opacity: 1, y: 0 }}
                >
                  请输入有效的IP地址（格式：xxx.xxx.xxx.xxx，每段0-255）
                </motion.div>
              )}
            </div>
            <div className="ip-input-group">
              <label>
                子网掩码（划分街道和门牌号的尺子）
                <span className="input-tooltip" title="用于区分网络部分和主机部分，例如：255.255.255.0 表示前3段是网络，最后1段是主机">ℹ️</span>
              </label>
              <div className="input-wrapper">
                <input
                  type="text"
                  value={subnetMask}
                  onChange={(e) => setSubnetMask(e.target.value)}
                  placeholder="255.255.255.0"
                  className={`ip-input ${inputError.mask ? 'error' : ''}`}
                />
                <button
                  className="quick-fill-btn"
                  onClick={() => setSubnetMask('255.255.255.0')}
                  title="快速填充常用掩码"
                >
                  <Zap size={14} />
                </button>
              </div>
              {inputError.mask && (
                <motion.div
                  className="error-message"
                  initial={{ opacity: 0, y: -10 }}
                  animate={{ opacity: 1, y: 0 }}
                >
                  请输入有效的子网掩码（格式：xxx.xxx.xxx.xxx，每段0-255）
                </motion.div>
              )}
              {!inputError.mask && subnetMask && (
                <motion.div
                  className="input-hint"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                >
                  💡 CIDR: /{subnetInfo?.cidr || getNetworkBits(subnetMask)} | 
                  网络部分: {getNetworkBits(subnetMask)}位（街道） | 
                  主机部分: {getHostBits(subnetMask)}位（门牌号）
                </motion.div>
              )}
            </div>
          </div>

          {subnetInfo && (
            <>
              {/* 可视化二进制展示 */}
              <motion.div 
                className="binary-visualization"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.3 }}
              >
                <div className="visualization-header">
                  <h3>🔍 二进制可视化</h3>
                  <p className="visualization-hint">🟢 绿色=网络部分（街道名） | 🔵 蓝色=主机部分（门牌号） | 鼠标悬停查看详情</p>
                </div>
                
                {/* 32位二进制展示 */}
                <div className="full-binary-display">
                  <div className="binary-line">
                    <span className="line-label">IP地址（完整地址）:</span>
                    <div className="bits-container">
                      {getFullBinary(ipAddress).split('').map((bit, i) => {
                        const isNetworkBit = i < getNetworkBits(subnetMask)
                        return (
                          <motion.span
                            key={i}
                            className={`bit-cell ${isNetworkBit ? 'network-bit' : 'host-bit'}`}
                            initial={{ scale: 0, opacity: 0 }}
                            animate={{ scale: 1, opacity: 1 }}
                            transition={{ delay: i * 0.01, duration: 0.1 }}
                            whileHover={{ scale: 1.2, zIndex: 10 }}
                            title={`第 ${i + 1} 位: ${bit} (${isNetworkBit ? '网络部分-街道名' : '主机部分-门牌号'})`}
                          >
                            {bit}
                          </motion.span>
                        )
                      })}
                    </div>
                  </div>
                  
                  <div className="binary-line">
                    <span className="line-label">子网掩码（划分尺子）:</span>
                    <div className="bits-container">
                      {getFullBinary(subnetMask).split('').map((bit, i) => {
                        const isNetworkBit = i < getNetworkBits(subnetMask)
                        return (
                          <motion.span
                            key={i}
                            className={`bit-cell ${isNetworkBit ? 'network-bit' : 'host-bit'}`}
                            initial={{ scale: 0, opacity: 0 }}
                            animate={{ scale: 1, opacity: 1 }}
                            transition={{ delay: (i + 32) * 0.01, duration: 0.1 }}
                            whileHover={{ scale: 1.2, zIndex: 10 }}
                            title={`第 ${i + 1} 位: ${bit} (${isNetworkBit ? '网络部分-街道名' : '主机部分-门牌号'})`}
                          >
                            {bit}
                          </motion.span>
                        )
                      })}
                    </div>
                  </div>
                  
                  <div className="operation-symbol">🔀 AND 运算（提取网络部分）</div>
                  
                  <div className="binary-line result">
                    <span className="line-label">网络地址（街道名）:</span>
                    <div className="bits-container">
                      {getNetworkBinary(ipAddress, subnetMask).split('').map((bit, i) => {
                        const isNetworkBit = i < getNetworkBits(subnetMask)
                        return (
                          <motion.span
                            key={i}
                            className={`bit-cell ${isNetworkBit ? 'network-bit' : 'host-bit'} result-bit`}
                            initial={{ scale: 0, opacity: 0 }}
                            animate={{ scale: 1, opacity: 1 }}
                            transition={{ delay: (i + 64) * 0.01, duration: 0.1 }}
                            whileHover={{ scale: 1.2, zIndex: 10 }}
                            title={`第 ${i + 1} 位: ${bit} (${isNetworkBit ? '网络部分-街道名' : '主机部分-门牌号'})`}
                          >
                            {bit}
                          </motion.span>
                        )
                      })}
                    </div>
                    <span className="result-decimal">{subnetInfo.networkAddress}</span>
                  </div>
                </div>
                
                <motion.div 
                  className="bit-separation-compact"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{ delay: 0.5, duration: 0.3 }}
                >
                  <motion.span 
                    className="bit-badge network"
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.95 }}
                  >
                    🏠 网络部分 {getNetworkBits(subnetMask)} 位（街道名）
                  </motion.span>
                  <motion.span 
                    className="bit-badge host"
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.95 }}
                  >
                    💻 主机部分 {getHostBits(subnetMask)} 位（门牌号）
                  </motion.span>
                </motion.div>
              </motion.div>

              {/* 计算步骤说明 */}
              <motion.div 
                className="calculation-steps"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.2, duration: 0.3 }}
              >
                <h3>📝 计算步骤（通俗版）</h3>
                <div className="steps-list">
                  <motion.div 
                    className="step-item"
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: 0.3 }}
                  >
                    <span className="step-number">1</span>
                    <div className="step-content">
                      <strong>找出"街道名"（网络地址）</strong>
                      <p style={{ margin: '0.5rem 0' }}>用子网掩码"遮住"主机部分，只保留网络部分</p>
                      <p style={{ fontSize: '0.9rem', color: 'var(--text-light)' }}>
                        {ipAddress} 用 {subnetMask} 筛选 → <strong style={{ color: 'var(--primary)' }}>{subnetInfo.networkAddress}</strong>
                      </p>
                      <code className="step-code">
                        就像从"XX街道100号"中提取出"XX街道"
                      </code>
                    </div>
                  </motion.div>
                  
                  <motion.div 
                    className="step-item"
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: 0.4 }}
                  >
                    <span className="step-number">2</span>
                    <div className="step-content">
                      <strong>找出"广播站"（广播地址）</strong>
                      <p style={{ margin: '0.5rem 0' }}>把主机部分全部变成255，这就是广播地址</p>
                      <p style={{ fontSize: '0.9rem', color: 'var(--text-light)' }}>
                        网络地址 {subnetInfo.networkAddress} → <strong style={{ color: 'var(--secondary)' }}>{subnetInfo.broadcastAddress}</strong>
                      </p>
                      <code className="step-code">
                        就像"XX街道255号"是整条街的广播站，不能住人
                      </code>
                    </div>
                  </motion.div>
                  
                  <motion.div 
                    className="step-item"
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: 0.5 }}
                  >
                    <span className="step-number">3</span>
                    <div className="step-content">
                      <strong>算出能住多少"人"（可用主机数）</strong>
                      <p style={{ margin: '0.5rem 0' }}>总门牌数减去2个（网络地址和广播地址不能住人）</p>
                      <p style={{ fontSize: '0.9rem', color: 'var(--text-light)' }}>
                        总共有 {subnetInfo.totalHosts} 个门牌号（0-{subnetInfo.totalHosts - 1}）<br/>
                        减去2个（0号和255号不能住人）<br/>
                        = <strong style={{ color: 'var(--primary)', fontSize: '1.1rem' }}>{subnetInfo.usableHosts} 台设备</strong>
                      </p>
                      <code className="step-code">
                        实际可用：{subnetInfo.firstHost} 到 {subnetInfo.lastHost}
                      </code>
                    </div>
                  </motion.div>
                </div>
              </motion.div>

              <div className="calculator-grid-compact">
                <div 
                  className="calc-item-compact"
                  onClick={() => copyToClipboard(`${subnetInfo.networkAddress}/${subnetInfo.cidr}`, 'network')}
                >
                  <span className="calc-label-compact">网络地址（街道名）</span>
                  <div className="calc-value-with-copy">
                    <span className="calc-value-compact">{subnetInfo.networkAddress}/{subnetInfo.cidr}</span>
                    <button className="copy-btn" title="复制">
                      {copiedField === 'network' ? <Check size={14} /> : <Copy size={14} />}
                    </button>
                  </div>
                </div>
                <div 
                  className="calc-item-compact"
                  onClick={() => copyToClipboard(subnetInfo.broadcastAddress, 'broadcast')}
                >
                  <span className="calc-label-compact">广播地址（广播站）</span>
                  <div className="calc-value-with-copy">
                    <span className="calc-value-compact">{subnetInfo.broadcastAddress}</span>
                    <button className="copy-btn" title="复制">
                      {copiedField === 'broadcast' ? <Check size={14} /> : <Copy size={14} />}
                    </button>
                  </div>
                </div>
                <div 
                  className="calc-item-compact"
                  onClick={() => copyToClipboard(`${subnetInfo.firstHost} - ${subnetInfo.lastHost}`, 'range')}
                >
                  <span className="calc-label-compact">可用IP范围（能用的门牌号）</span>
                  <div className="calc-value-with-copy">
                    <span className="calc-value-compact">{subnetInfo.firstHost} - {subnetInfo.lastHost}</span>
                    <button className="copy-btn" title="复制">
                      {copiedField === 'range' ? <Check size={14} /> : <Copy size={14} />}
                    </button>
                  </div>
                </div>
                <motion.div 
                  className="calc-item-compact highlight"
                  key={subnetInfo.usableHosts}
                  initial={{ scale: 0.9, opacity: 0 }}
                  animate={{ scale: 1, opacity: 1 }}
                  transition={{ duration: 0.3 }}
                >
                  <span className="calc-label-compact">可用主机数（能连接多少台设备）</span>
                  <span className="calc-value-compact large">
                    {animatedValue.toLocaleString()}
                  </span>
                </motion.div>
              </div>
            </>
          )}
        </div>

        {/* 右侧：参考 */}
        <div className="workspace-right">
          <div className="reference-section-compact">
            <div className="section-title">
              <span>📚 常用子网掩码参考</span>
            </div>
            <p style={{ fontSize: '0.85rem', color: 'var(--text-light)', margin: '0.5rem 0 1rem 0', lineHeight: '1.6' }}>
              点击任意一项快速填充，数字越大网络越小（能容纳的设备越少）
            </p>
            <div className="reference-list">
              {[
                { cidr: '/24', mask: '255.255.255.0', hosts: 254 },
                { cidr: '/25', mask: '255.255.255.128', hosts: 126 },
                { cidr: '/26', mask: '255.255.255.192', hosts: 62 },
                { cidr: '/27', mask: '255.255.255.224', hosts: 30 },
                { cidr: '/28', mask: '255.255.255.240', hosts: 14 },
                { cidr: '/16', mask: '255.255.0.0', hosts: '65K' },
                { cidr: '/8', mask: '255.0.0.0', hosts: '16M' }
              ].map((item, index) => (
                <motion.div 
                  key={index} 
                  className="reference-item"
                  onClick={() => {
                    setSubnetMask(item.mask)
                    // 添加点击反馈动画
                  }}
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                  transition={{ type: "spring", stiffness: 400, damping: 17 }}
                >
                  <span className="ref-cidr">{item.cidr}</span>
                  <span className="ref-mask">{item.mask}</span>
                  <span className="ref-hosts">{item.hosts}</span>
                  <motion.span
                    className="ref-indicator"
                    initial={{ scale: 0 }}
                    animate={{ scale: subnetMask === item.mask ? 1 : 0 }}
                    transition={{ type: "spring", stiffness: 500, damping: 30 }}
                  >
                    ✓
                  </motion.span>
                </motion.div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* 练习部分 - 放在最底部 */}
      <div className="practice-section-compact">
        <div className="section-title">
          <Target size={18} />
          <span>子网掩码 练习</span>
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
            <div className={`practice-result-compact ${practiceResult}`}>
              {practiceResult === 'correct' ? '✓ 正确' : '✗ 错误'}
            </div>
          )}
          <div className="practice-hint-compact">
            💡 {practiceQuestions[currentPractice].hint}
          </div>
        </div>
      </div>

      {/* 动画演示区域 - 放在最底部 */}
      <motion.div 
        className="subnet-animation-demo"
        key={`${ipAddress}-${subnetMask}`}
        initial={{ opacity: 0, y: 50 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.3, duration: 0.5 }}
      >
        <div className="animation-demo-header">
          <h2>🎬 生动动画演示：子网掩码就像门牌号系统</h2>
          <p>用生活中的例子，直观理解子网掩码如何划分IP地址</p>
        </div>
        
        <div className="animation-demo-content">
          {/* 生活类比说明 */}
          <motion.div 
            className="analogy-intro"
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: 0.5, duration: 0.5 }}
          >
            <div className="analogy-card">
              <div className="analogy-icon">🏠</div>
              <div className="analogy-content">
                <h3>生活中的类比</h3>
                <p>想象你要寄一封信：</p>
                <div className="analogy-example">
                  <div className="analogy-item">
                    <span className="analogy-label">完整地址：</span>
                    <span className="analogy-value">北京市-朝阳区-建国路-88号</span>
                  </div>
                  <div className="analogy-item">
                    <span className="analogy-label">IP地址：</span>
                    <span className="analogy-value">{ipAddress}</span>
                  </div>
                  <div className="analogy-item">
                    <span className="analogy-label">子网掩码：</span>
                    <span className="analogy-value">就像一把"遮罩"，遮住门牌号，只显示街道</span>
                  </div>
                </div>
              </div>
            </div>
          </motion.div>

          <div className="animation-visualization">
            {/* IP地址展示 - 完整地址 */}
            <div className="animation-ip-section">
              <div className="animation-label">
                <span className="label-icon">📍</span>
                <span>IP地址 = 完整地址（省-市-区-街道-门牌号）</span>
              </div>
              <div className="animation-ip-display">
                {ipAddress.split('.').map((octet, i) => {
                  const num = parseInt(octet) || 0
                  const addressLabels = ['省', '市', '区', '门牌号']
                  return (
                    <motion.div
                      key={`ip-${i}-${num}`}
                      className="animation-octet ip-octet"
                      initial={{ scale: 0.8, opacity: 0, y: -20 }}
                      animate={{ scale: 1, opacity: 1, y: 0 }}
                      transition={{ delay: i * 0.15, duration: 0.4, type: "spring" }}
                      whileHover={{ scale: 1.05, y: -5 }}
                    >
                      <div className="octet-header">
                        <span className="octet-address-label">{addressLabels[i]}</span>
                      </div>
                      <span className="octet-value">{octet}</span>
                      <div className="octet-binary-container">
                        {num.toString(2).padStart(8, '0').split('').map((bit, bitIdx) => (
                          <motion.span
                            key={bitIdx}
                            className={`binary-bit bit-${bit}`}
                            initial={{ opacity: 0.3 }}
                            animate={{ opacity: 1 }}
                            transition={{ delay: i * 0.15 + bitIdx * 0.02, duration: 0.2 }}
                          >
                            {bit}
                          </motion.span>
                        ))}
                      </div>
                    </motion.div>
                  )
                })}
              </div>
            </div>

            {/* 子网掩码展示 - 遮罩效果 */}
            <div className="animation-mask-section">
              <div className="animation-label">
                <span className="label-icon">🎭</span>
                <span>子网掩码 = 遮罩（遮住门牌号，保留街道信息）</span>
              </div>
              <div className="animation-mask-display">
                {subnetMask.split('.').map((octet, i) => {
                  const num = parseInt(octet) || 0
                  const maskBinary = num.toString(2).padStart(8, '0')
                  const isFullMask = num === 255
                  return (
                    <motion.div
                      key={`mask-${i}-${num}`}
                      className={`animation-octet mask-octet ${isFullMask ? 'full-mask' : 'partial-mask'}`}
                      initial={{ scale: 0.8, opacity: 0, x: -20 }}
                      animate={{ scale: 1, opacity: 1, x: 0 }}
                      transition={{ delay: (i + 4) * 0.15, duration: 0.4, type: "spring" }}
                      whileHover={{ scale: 1.05, x: 5 }}
                    >
                      <div className="octet-header">
                        <span className="octet-mask-label">
                          {isFullMask ? '✅ 保留' : '❌ 遮住'}
                        </span>
                      </div>
                      <span className="octet-value">{octet}</span>
                      <div className="octet-binary-container">
                        {maskBinary.split('').map((bit, bitIdx) => (
                          <motion.span
                            key={bitIdx}
                            className={`binary-bit mask-bit bit-${bit} ${bit === '1' ? 'keep' : 'hide'}`}
                            initial={{ opacity: 0.3 }}
                            animate={{ 
                              opacity: bit === '1' ? 1 : 0.5,
                              scale: bit === '1' ? [1, 1.2, 1] : 1
                            }}
                            transition={{ 
                              delay: (i + 4) * 0.15 + bitIdx * 0.02,
                              duration: bit === '1' ? 0.3 : 0.2,
                              repeat: bit === '1' ? Infinity : 0,
                              repeatDelay: 1.5
                            }}
                          >
                            {bit}
                          </motion.span>
                        ))}
                      </div>
                    </motion.div>
                  )
                })}
              </div>
            </div>

            {/* AND运算动画 - 生动的遮罩过程 */}
            <div className="animation-operation">
              <motion.div
                className="operation-symbol-animated"
                animate={{ 
                  scale: [1, 1.3, 1],
                  rotate: [0, 5, -5, 0],
                  opacity: [0.6, 1, 0.6]
                }}
                transition={{ 
                  duration: 2,
                  repeat: Infinity,
                  ease: "easeInOut"
                }}
              >
                <span className="operation-icon">🎯</span>
                <span className="operation-text">AND 运算 = 应用遮罩</span>
                <motion.span
                  className="operation-arrow"
                  animate={{ x: [0, 10, 0] }}
                  transition={{ duration: 1, repeat: Infinity }}
                >
                  →
                </motion.span>
              </motion.div>
            </div>

            {/* 结果展示 - 网络地址 */}
            {subnetInfo && (
              <div className="animation-result-section">
                <div className="animation-label">
                  <span className="label-icon">🏘️</span>
                  <span>网络地址 = 街道地址（同一街道的所有房子共享这个地址）</span>
                </div>
                <div className="animation-result-display">
                  {subnetInfo.networkAddress.split('.').map((octet, i) => {
                    const ipOctet = parseInt(ipAddress.split('.')[i])
                    const maskOctet = parseInt(subnetMask.split('.')[i])
                    const networkOctet = parseInt(octet)
                    const isNetworkPart = maskOctet === 255
                    const networkBinary = networkOctet.toString(2).padStart(8, '0')
                    
                    return (
                      <motion.div
                        key={i}
                        className={`animation-octet result-octet ${isNetworkPart ? 'network-part' : 'host-part'}`}
                        initial={{ scale: 0.8, opacity: 0, y: 20 }}
                        animate={{ scale: 1, opacity: 1, y: 0 }}
                        transition={{ delay: (i + 8) * 0.15, duration: 0.4, type: "spring" }}
                        whileHover={{ scale: 1.1, y: -5 }}
                      >
                        <div className="octet-header">
                          <span className="octet-result-label">
                            {isNetworkPart ? '🏠 街道（网络）' : '🚪 门牌（主机）'}
                          </span>
                        </div>
                        <span className="octet-value">{octet}</span>
                        <div className="octet-binary-container">
                          {networkBinary.split('').map((bit, bitIdx) => {
                            const ipBit = parseInt(ipAddress.split('.')[i]).toString(2).padStart(8, '0')[bitIdx]
                            const maskBit = maskOctet.toString(2).padStart(8, '0')[bitIdx]
                            const isKept = maskBit === '1'
                            
                            return (
                              <motion.span
                                key={bitIdx}
                                className={`binary-bit result-bit bit-${bit} ${isKept ? 'kept' : 'hidden'}`}
                                initial={{ opacity: 0, scale: 0 }}
                                animate={{ opacity: isKept ? 1 : 0.3, scale: 1 }}
                                transition={{ 
                                  delay: (i + 8) * 0.15 + bitIdx * 0.03,
                                  duration: 0.3
                                }}
                              >
                                {bit}
                              </motion.span>
                            )
                          })}
                        </div>
                        <motion.div
                          className="octet-explanation"
                          initial={{ opacity: 0 }}
                          animate={{ opacity: 1 }}
                          transition={{ delay: (i + 8) * 0.15 + 0.5 }}
                        >
                          {isNetworkPart 
                            ? '✅ 这部分被保留，用来标识网络'
                            : '❌ 这部分被遮住，用来标识具体设备'}
                        </motion.div>
                      </motion.div>
                    )
                  })}
                </div>
              </div>
            )}

            {/* 生动的说明卡片 */}
            <div className="animation-explanation">
              <motion.div
                className="explanation-card"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 1.2, duration: 0.5 }}
              >
                <h3>💡 工作原理（用生活例子理解）</h3>
                <div className="explanation-content">
                  <div className="explanation-item">
                    <div className="explanation-icon">🏠</div>
                    <div className="explanation-text">
                      <strong>IP地址 = 完整地址</strong><br/>
                      就像：<span className="highlight">北京市-朝阳区-建国路-88号</span><br/>
                      包含所有信息：省、市、区、街道、门牌号
                    </div>
                  </div>
                  <div className="explanation-item">
                    <div className="explanation-icon">🎭</div>
                    <div className="explanation-text">
                      <strong>子网掩码 = 遮罩工具</strong><br/>
                      就像：<span className="highlight">用纸遮住门牌号，只显示街道</span><br/>
                      255 = 保留这部分，0 = 遮住这部分
                    </div>
                  </div>
                  <div className="explanation-item">
                    <div className="explanation-icon">🏘️</div>
                    <div className="explanation-text">
                      <strong>网络地址 = 街道地址</strong><br/>
                      就像：<span className="highlight">北京市-朝阳区-建国路</span><br/>
                      同一街道的所有房子（设备）共享这个地址
                    </div>
                  </div>
                  <div className="explanation-item">
                    <div className="explanation-icon">🚪</div>
                    <div className="explanation-text">
                      <strong>主机部分 = 门牌号</strong><br/>
                      就像：<span className="highlight">88号</span><br/>
                      每栋房子（设备）有独特的门牌号
                    </div>
                  </div>
                </div>
                <div className="example-box-vivid">
                  <div className="example-header">📌 实际例子</div>
                  <div className="example-content">
                    <div className="example-line">
                      <span className="example-label">IP地址：</span>
                      <span className="example-value">{ipAddress}</span>
                      <span className="example-note">（完整地址）</span>
                    </div>
                    <div className="example-line">
                      <span className="example-label">子网掩码：</span>
                      <span className="example-value">{subnetMask}</span>
                      <span className="example-note">（遮住最后一段）</span>
                    </div>
                    <div className="example-line result-line">
                      <span className="example-label">网络地址：</span>
                      <span className="example-value network-highlight">
                        {subnetInfo?.networkAddress.split('.').slice(0, 3).join('.')}
                      </span>
                      <span className="example-note">（街道地址）</span>
                    </div>
                    <div className="example-line result-line">
                      <span className="example-label">主机部分：</span>
                      <span className="example-value host-highlight">
                        {subnetInfo?.networkAddress.split('.')[3]}
                      </span>
                      <span className="example-note">（门牌号）</span>
                    </div>
                  </div>
                </div>
              </motion.div>
            </div>
          </div>
        </div>
      </motion.div>

      {/* 右下角说明框 - 默认隐藏，鼠标悬停显示 */}
      <motion.div 
        className="subnet-explanation-fixed"
        initial={{ opacity: 0, x: 100 }}
        whileHover={{ opacity: 1, x: 0 }}
        transition={{ duration: 0.3 }}
      >
        <div className="explanation-fixed-header">
          <Lightbulb size={18} />
          <span>子网掩码是什么？</span>
        </div>
        <div className="explanation-fixed-content">
          <p>子网掩码就像一把<strong>"尺子"</strong>，用来划分IP地址：</p>
          <ul>
            <li><strong>网络部分</strong>（街道名）</li>
            <li><strong>主机部分</strong>（门牌号）</li>
          </ul>
          <div className="explanation-fixed-example">
            <strong>例如：</strong>192.168.1.100 / 255.255.255.0<br/>
            <span className="network-part">192.168.1</span> 是街道<br/>
            <span className="host-part">100</span> 是门牌号
          </div>
        </div>
      </motion.div>
    </div>
  )
}

