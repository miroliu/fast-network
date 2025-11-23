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

  // 复制到剪贴板
  const copyToClipboard = async (text: string, field: string) => {
    try {
      await navigator.clipboard.writeText(text)
      setCopiedField(field)
      setTimeout(() => setCopiedField(null), 2000)
    } catch (err) {
      console.error('复制失败:', err)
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
      content: '子网掩码就像一扇门，用来区分IP地址中哪些部分是"网络地址"（门牌号），哪些部分是"主机地址"（房间号）。',
      example: '就像地址"北京市朝阳区XX街道100号"，子网掩码告诉我们"北京市朝阳区XX街道"是网络部分，"100号"是主机部分。'
    },
    {
      title: '二进制表示',
      content: '子网掩码用二进制表示，1表示网络位，0表示主机位。例如255.255.255.0在二进制中是11111111.11111111.11111111.00000000',
      example: '前24位是1（网络部分），后8位是0（主机部分），所以可以容纳2^8=256个地址。'
    },
    {
      title: 'CIDR表示法',
      content: 'CIDR（无类别域间路由）用斜杠加数字表示，如/24表示前24位是网络位。',
      example: '192.168.1.0/24 等同于 192.168.1.0 255.255.255.0'
    },
    {
      title: '网络地址和广播地址',
      content: '网络地址是子网的第一个地址（主机位全为0），广播地址是最后一个地址（主机位全为1），这两个地址不能分配给主机。',
      example: '在192.168.1.0/24中，网络地址是192.168.1.0，广播地址是192.168.1.255'
    }
  ]

  const practiceQuestions = [
    {
      question: 'IP地址 192.168.1.100，子网掩码 255.255.255.0，网络地址是多少？',
      answer: '192.168.1.0',
      hint: '网络地址 = IP地址 AND 子网掩码'
    },
    {
      question: 'IP地址 10.0.0.50，子网掩码 255.255.0.0，可用主机数是多少？',
      answer: '65534',
      hint: '主机位数 = 32 - 网络位数，可用主机 = 2^主机位数 - 2'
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
          {/* 快速说明卡片 */}
          <motion.div 
            className="quick-explanation"
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.3 }}
          >
            <div className="explanation-icon">💡</div>
            <div className="explanation-content">
              <h4>子网掩码是什么？</h4>
              <p>子网掩码就像一把"筛子"，用来区分IP地址中哪些位是<strong>网络地址</strong>（门牌号），哪些位是<strong>主机地址</strong>（房间号）。</p>
              <div className="explanation-example">
                <span className="example-label">例如：</span>
                <span className="example-text">192.168.1.100 / 255.255.255.0</span>
                <span className="example-breakdown">
                  → 网络部分：192.168.1 | 主机部分：100
                </span>
              </div>
            </div>
          </motion.div>

          <div className="input-section">
            <div className="ip-input-group">
              <label>
                IP地址
                <span className="input-tooltip" title="例如：192.168.1.100，范围0-255">ℹ️</span>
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
                子网掩码
                <span className="input-tooltip" title="用于区分网络位和主机位，例如：255.255.255.0">ℹ️</span>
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
                  网络位: {getNetworkBits(subnetMask)} | 
                  主机位: {getHostBits(subnetMask)}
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
                  <p className="visualization-hint">绿色=网络位，蓝色=主机位，点击查看计算过程</p>
                </div>
                
                {/* 32位二进制展示 */}
                <div className="full-binary-display">
                  <div className="binary-line">
                    <span className="line-label">IP地址:</span>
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
                            title={`位 ${i + 1}: ${bit} (${isNetworkBit ? '网络位' : '主机位'})`}
                          >
                            {bit}
                          </motion.span>
                        )
                      })}
                    </div>
                  </div>
                  
                  <div className="binary-line">
                    <span className="line-label">子网掩码:</span>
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
                            title={`位 ${i + 1}: ${bit} (${isNetworkBit ? '网络位' : '主机位'})`}
                          >
                            {bit}
                          </motion.span>
                        )
                      })}
                    </div>
                  </div>
                  
                  <div className="operation-symbol">AND (按位与)</div>
                  
                  <div className="binary-line result">
                    <span className="line-label">网络地址:</span>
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
                            title={`位 ${i + 1}: ${bit} (${isNetworkBit ? '网络位' : '主机位'})`}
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
                    🏠 网络位 {getNetworkBits(subnetMask)} 位
                  </motion.span>
                  <motion.span 
                    className="bit-badge host"
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.95 }}
                  >
                    💻 主机位 {getHostBits(subnetMask)} 位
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
                <h3>📝 计算步骤</h3>
                <div className="steps-list">
                  <motion.div 
                    className="step-item"
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: 0.3 }}
                  >
                    <span className="step-number">1</span>
                    <div className="step-content">
                      <strong>计算网络地址</strong>
                      <p>IP地址 AND 子网掩码 = {subnetInfo.networkAddress}</p>
                      <code className="step-code">
                        {ipAddress} AND {subnetMask} = {subnetInfo.networkAddress}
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
                      <strong>计算广播地址</strong>
                      <p>网络地址 OR 反掩码 = {subnetInfo.broadcastAddress}</p>
                      <code className="step-code">
                        主机位全部置为1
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
                      <strong>计算可用主机数</strong>
                      <p>2^{getHostBits(subnetMask)} - 2 = {subnetInfo.usableHosts} 台</p>
                      <code className="step-code">
                        总地址数: 2^{getHostBits(subnetMask)} = {subnetInfo.totalHosts}，减去网络地址和广播地址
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
                  <span className="calc-label-compact">网络地址</span>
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
                  <span className="calc-label-compact">广播地址</span>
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
                  <span className="calc-label-compact">可用范围</span>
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
                  <span className="calc-label-compact">可用主机</span>
                  <span className="calc-value-compact large">
                    {animatedValue.toLocaleString()}
                  </span>
                </motion.div>
              </div>
            </>
          )}
        </div>

        {/* 右侧：练习和参考 */}
        <div className="workspace-right">
          <div className="practice-section-compact">
            <div className="section-title">
              <Target size={18} />
              <span>练习</span>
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

          <div className="reference-section-compact">
            <div className="section-title">
              <span>常用参考</span>
            </div>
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
    </div>
  )
}

