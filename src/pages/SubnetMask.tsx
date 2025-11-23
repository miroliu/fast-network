import { useState, useEffect } from 'react'
import { motion } from 'framer-motion'
import { Calculator, Lightbulb, Target, CheckCircle, XCircle } from 'lucide-react'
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
  const [currentStep, setCurrentStep] = useState(0)
  const [showBinary, setShowBinary] = useState(true)
  const [practiceAnswer, setPracticeAnswer] = useState('')
  const [practiceResult, setPracticeResult] = useState<'correct' | 'wrong' | null>(null)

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

  useEffect(() => {
    const info = calculateSubnet(ipAddress, subnetMask)
    setSubnetInfo(info)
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

  return (
    <div className="subnet-mask-page">
      <div className="page-header">
        <h1>子网掩码教程</h1>
        <p>用最简单的方式理解子网掩码，让网络划分变得清晰明了</p>
      </div>

      {/* 教程步骤 */}
      <div className="tutorial-section">
        <div className="tutorial-nav">
          {tutorialSteps.map((step, index) => (
            <button
              key={index}
              className={`tutorial-nav-btn ${currentStep === index ? 'active' : ''}`}
              onClick={() => setCurrentStep(index)}
            >
              {index + 1}
            </button>
          ))}
        </div>
        <motion.div
          key={currentStep}
          className="tutorial-card"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3 }}
        >
          <div className="tutorial-icon">
            <Lightbulb size={32} />
          </div>
          <h2>{tutorialSteps[currentStep].title}</h2>
          <p className="tutorial-content">{tutorialSteps[currentStep].content}</p>
          <div className="tutorial-example">
            <strong>💡 例子：</strong>
            <p>{tutorialSteps[currentStep].example}</p>
          </div>
        </motion.div>
      </div>

      {/* 可视化展示 */}
      <div className="visualization-section">
        <h2>可视化理解</h2>
        <div className="ip-visualization">
          <div className="ip-input-group">
            <label>IP地址：</label>
            <input
              type="text"
              value={ipAddress}
              onChange={(e) => setIpAddress(e.target.value)}
              placeholder="192.168.1.100"
              className="ip-input"
            />
          </div>
          <div className="ip-input-group">
            <label>子网掩码：</label>
            <input
              type="text"
              value={subnetMask}
              onChange={(e) => setSubnetMask(e.target.value)}
              placeholder="255.255.255.0"
              className="ip-input"
            />
          </div>
          <button
            className="toggle-btn"
            onClick={() => setShowBinary(!showBinary)}
          >
            {showBinary ? '隐藏' : '显示'}二进制
          </button>
        </div>

        {subnetInfo && (
          <div className="binary-display">
            <div className="binary-row">
              <div className="binary-label">IP地址：</div>
              <div className="binary-bits">
                {ipAddress.split('.').map((octet, i) => (
                  <div key={i} className="octet-group">
                    <span className="octet-decimal">{octet}</span>
                    {showBinary && (
                      <span className="octet-binary">
                        {parseInt(octet).toString(2).padStart(8, '0')}
                      </span>
                    )}
                  </div>
                ))}
              </div>
            </div>
            <div className="binary-row">
              <div className="binary-label">子网掩码：</div>
              <div className="binary-bits">
                {subnetMask.split('.').map((octet, i) => (
                  <div key={i} className="octet-group">
                    <span className="octet-decimal">{octet}</span>
                    {showBinary && (
                      <span className="octet-binary">
                        {parseInt(octet).toString(2).padStart(8, '0')}
                      </span>
                    )}
                  </div>
                ))}
              </div>
            </div>
            <div className="bit-separation">
              <div className="network-bits">
                <span className="bit-label">网络位 ({getNetworkBits(subnetMask)}位)</span>
                <div className="bit-visual">
                  {Array(getNetworkBits(subnetMask)).fill(0).map((_, i) => (
                    <span key={i} className="bit-1">1</span>
                  ))}
                </div>
              </div>
              <div className="host-bits">
                <span className="bit-label">主机位 ({getHostBits(subnetMask)}位)</span>
                <div className="bit-visual">
                  {Array(getHostBits(subnetMask)).fill(0).map((_, i) => (
                    <span key={i} className="bit-0">0</span>
                  ))}
                </div>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* 计算器 */}
      {subnetInfo && (
        <div className="calculator-section">
          <div className="section-header">
            <Calculator size={24} />
            <h2>子网计算器</h2>
          </div>
          <div className="calculator-grid">
            <div className="calc-item">
              <div className="calc-label">网络地址</div>
              <div className="calc-value">{subnetInfo.networkAddress}</div>
              <div className="calc-cidr">/{subnetInfo.cidr}</div>
            </div>
            <div className="calc-item">
              <div className="calc-label">广播地址</div>
              <div className="calc-value">{subnetInfo.broadcastAddress}</div>
            </div>
            <div className="calc-item">
              <div className="calc-label">第一个可用主机</div>
              <div className="calc-value">{subnetInfo.firstHost}</div>
            </div>
            <div className="calc-item">
              <div className="calc-label">最后一个可用主机</div>
              <div className="calc-value">{subnetInfo.lastHost}</div>
            </div>
            <div className="calc-item highlight">
              <div className="calc-label">总地址数</div>
              <div className="calc-value-large">{subnetInfo.totalHosts}</div>
            </div>
            <div className="calc-item highlight">
              <div className="calc-label">可用主机数</div>
              <div className="calc-value-large">{subnetInfo.usableHosts}</div>
            </div>
          </div>
        </div>
      )}

      {/* 练习区 */}
      <div className="practice-section">
        <div className="section-header">
          <Target size={24} />
          <h2>实战练习</h2>
        </div>
        <div className="practice-card">
          <div className="practice-question">
            <h3>题目 {currentPractice + 1}</h3>
            <p>{practiceQuestions[currentPractice].question}</p>
            <div className="practice-hint">
              <strong>提示：</strong>
              {practiceQuestions[currentPractice].hint}
            </div>
          </div>
          <div className="practice-input-group">
            <input
              type="text"
              value={practiceAnswer}
              onChange={(e) => setPracticeAnswer(e.target.value)}
              placeholder="输入你的答案"
              className="practice-input"
              onKeyPress={(e) => e.key === 'Enter' && checkPractice()}
            />
            <button onClick={checkPractice} className="check-btn">
              检查答案
            </button>
          </div>
          {practiceResult && (
            <motion.div
              className={`practice-result ${practiceResult}`}
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
            >
              {practiceResult === 'correct' ? (
                <>
                  <CheckCircle size={24} />
                  <span>回答正确！🎉</span>
                </>
              ) : (
                <>
                  <XCircle size={24} />
                  <span>回答错误，再想想吧！💪</span>
                </>
              )}
            </motion.div>
          )}
        </div>
      </div>

      {/* 常见子网掩码参考 */}
      <div className="reference-section">
        <h2>常见子网掩码参考</h2>
        <div className="reference-table">
          <div className="table-header">
            <div>CIDR</div>
            <div>子网掩码</div>
            <div>可用主机数</div>
            <div>适用场景</div>
          </div>
          {[
            { cidr: '/24', mask: '255.255.255.0', hosts: 254, scene: '小型局域网' },
            { cidr: '/25', mask: '255.255.255.128', hosts: 126, scene: '小型办公室' },
            { cidr: '/26', mask: '255.255.255.192', hosts: 62, scene: '部门网络' },
            { cidr: '/27', mask: '255.255.255.224', hosts: 30, scene: '小型团队' },
            { cidr: '/28', mask: '255.255.255.240', hosts: 14, scene: '小型工作组' },
            { cidr: '/16', mask: '255.255.0.0', hosts: 65534, scene: '大型企业网络' },
            { cidr: '/8', mask: '255.0.0.0', hosts: 16777214, scene: '超大型网络' }
          ].map((item, index) => (
            <div key={index} className="table-row">
              <div className="table-cell cidr">{item.cidr}</div>
              <div className="table-cell mask">{item.mask}</div>
              <div className="table-cell hosts">{item.hosts}</div>
              <div className="table-cell scene">{item.scene}</div>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}

