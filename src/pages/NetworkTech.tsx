import { useState, useEffect } from 'react'
import type { LucideIcon } from 'lucide-react'
import { ShieldCheck, Lock, Globe2, RadioTower, Network, Sparkles, Shield } from 'lucide-react'
import './NetworkTech.css'

interface TechOption {
  id: 'vpn' | 'ipsec' | 'sdwan' | 'pptp'
  name: string
  icon: LucideIcon
  description: string
  bestFor: string
  strength: string[]
  note: string
}

const techOptions: TechOption[] = [
  {
    id: 'vpn',
    name: 'SSL VPN',
    icon: ShieldCheck,
    description: '基于TLS的远程访问方案，浏览器即可接入，适合移动办公。',
    bestFor: '远程办公 / BYOD',
    strength: ['细粒度应用发布', '无需专用客户端', 'Web+TCP流量加密'],
    note: '建议启用MFA并限制访问入口。'
  },
  {
    id: 'ipsec',
    name: 'IPSec 隧道',
    icon: Lock,
    description: '在三层封装加密，实现站点到站点或终端到站点的安全互联。',
    bestFor: '分支-总部、云-本地互联',
    strength: ['IKEv2 快速协商', '全流量加密', '兼容多厂商'],
    note: '注意NAT穿越与MTU调整以避免碎片。'
  },
  {
    id: 'sdwan',
    name: 'SD-WAN',
    icon: Globe2,
    description: '集中控制平面，叠加多线路并依据业务策略自动选路。',
    bestFor: '大规模分支、云优先架构',
    strength: ['链路叠加+应用识别', '零接触部署', '内置可视化'],
    note: '需要配套控制器与统一编排。'
  },
  {
    id: 'pptp',
    name: 'PPTP/L2TP',
    icon: RadioTower,
    description: '传统二层隧道协议，部署简单，但安全性较弱。',
    bestFor: '兼容历史终端/临时接入',
    strength: ['配置简单', '客户端普及', '对旧系统友好'],
    note: '优先启用L2TP over IPSec 或替换为更安全方案。'
  }
]

const scenarioMix = [
  {
    id: 'remote',
    label: '移动办公',
    summary: '员工跨地域访问企业SaaS与内部系统',
    stack: ['SSL VPN', '零信任网关', 'MFA'],
    hint: '将高风险操作强制跳转到浏览器隔离环境。'
  },
  {
    id: 'branch',
    label: '多分支互联',
    summary: '总部与多个分支/门店实时同步业务',
    stack: ['SD-WAN', 'IPSec 隧道', '本地分流'],
    hint: '利用应用识别策略将语音视频优先走低时延链路。'
  },
  {
    id: 'cloud',
    label: '云混合架构',
    summary: 'IDC + 公有云 + SaaS 统一接入',
    stack: ['IPSec VPN', '云专线/ER', '安全接入代理'],
    hint: '在云侧使用Route-Based隧道便于动态路由。'
  }
]

const ipsecSteps = [
  { title: '阶段0：准备', detail: '规划双方公网IP、子网、加密算法及预共享密钥。' },
  { title: '阶段1：IKE SA', detail: '双方验证身份并协商DH组、加密/哈希算法，建立控制信道。' },
  { title: '阶段2：IPSec SA', detail: '协商IPSec隧道参数（ESP/AH、加密算法、生命周期）。' },
  { title: '阶段3：数据传输', detail: '业务流量被封装为受保护的ESP报文，在隧道中双向传递。' },
  { title: '阶段4：重协商', detail: 'SA即将过期时自动刷新，避免会话中断。' }
]

const quickQuiz = [
  {
    id: 'q1',
    question: '哪种技术最适合为大量分支提供应用感知的智能选路？',
    answer: 'SD-WAN'
  },
  {
    id: 'q2',
    question: '当遇到NAT设备时，需要启用哪项能力让IPSec穿越？',
    answer: 'NAT-T（UDP 4500封装）'
  },
  {
    id: 'q3',
    question: '想要兼顾历史终端并提升安全性，应选择哪个组合？',
    answer: 'L2TP over IPSec'
  }
]

const connectionStages = [
  { id: 'discover', title: '线路探测', detail: '分支设备检测可用的 MPLS / 互联网链路并上报控制器。' },
  { id: 'auth', title: '身份验证', detail: '控制器校验证书/密钥，分发临时令牌，建立安全控制通道。' },
  { id: 'policy', title: '策略下发', detail: '根据业务标签下发应用识别、QoS、分流等策略。' },
  { id: 'optimize', title: '链路优化', detail: '实时采集时延/丢包，执行负载分担与前向纠错。' },
  { id: 'online', title: '业务上线', detail: '隧道稳定后业务流量切换至最佳路径，对端用户感知无缝。' }
]

export default function NetworkTech() {
  const [selectedTech, setSelectedTech] = useState<TechOption>(techOptions[0])
  const [activeScenario, setActiveScenario] = useState(scenarioMix[0])
  const [ipsecStage, setIpsecStage] = useState(0)
  const [revealedQuiz, setRevealedQuiz] = useState<string[]>([])
  const [connectionStage, setConnectionStage] = useState(0)
  const [isAnimating, setIsAnimating] = useState(false)

  const handleQuizToggle = (id: string) => {
    setRevealedQuiz(prev => prev.includes(id) ? prev.filter(item => item !== id) : [...prev, id])
  }

  useEffect(() => {
    let timer: ReturnType<typeof setTimeout> | null = null
    if (isAnimating) {
      timer = setTimeout(() => {
        setConnectionStage(prev => {
          if (prev >= connectionStages.length - 1) {
            setIsAnimating(false)
            return prev
          }
          return prev + 1
        })
      }, 1500)
    }
    return () => {
      if (timer) clearTimeout(timer)
    }
  }, [connectionStage, isAnimating])

  const startConnectionAnimation = () => {
    setConnectionStage(0)
    setIsAnimating(true)
  }

  const handleStageChange = (direction: 'prev' | 'next') => {
    setIpsecStage(prev => {
      if (direction === 'prev') {
        return Math.max(prev - 1, 0)
      }
      return Math.min(prev + 1, ipsecSteps.length - 1)
    })
  }

  return (
    <div className="network-tech-page">
      <header className="page-hero">
        <div className="eyebrow">组网技术实验室</div>
        <h1>VPN / IPSec / SD-WAN / PPTP 互动指南</h1>
        <p>
          通过互动卡片与步骤动画，快速理解远程接入与组网技术的差异、优势与典型应用方式。
        </p>
      </header>

      <section className="tech-selector">
        <div className="section-header">
          <h2>技术雷达</h2>
          <p>点击查看每个方案的最佳场景、优势以及部署提醒。</p>
        </div>
        <div className="tech-grid">
          {techOptions.map((tech) => {
            const Icon = tech.icon
            const isActive = selectedTech.id === tech.id
            return (
              <button
                key={tech.id}
                className={`tech-card ${isActive ? 'active' : ''}`}
                onClick={() => setSelectedTech(tech)}
              >
                <span className="tech-icon">
                  <Icon size={26} />
                </span>
                <div>
                  <h3>{tech.name}</h3>
                  <p>{tech.description}</p>
                </div>
              </button>
            )
          })}
        </div>

        <div className="tech-detail">
          <div className="detail-label">
            <Shield size={16} />
            <span>最佳场景</span>
          </div>
          <strong>{selectedTech.bestFor}</strong>
          <ul>
            {selectedTech.strength.map(item => <li key={item}>{item}</li>)}
          </ul>
          <p className="detail-note">{selectedTech.note}</p>
        </div>
      </section>

      <section className="scenario-lab">
        <div className="section-header">
          <h2>场景组合沙盘</h2>
          <p>选择一个业务场景，查看推荐的技术栈组合与实践提示。</p>
        </div>
        <div className="scenario-pill-group">
          {scenarioMix.map(scenario => (
            <button
              key={scenario.id}
              className={`scenario-pill ${activeScenario.id === scenario.id ? 'active' : ''}`}
              onClick={() => setActiveScenario(scenario)}
            >
              {scenario.label}
            </button>
          ))}
        </div>
        <div className="scenario-panel">
          <div className="panel-description">
            <h3>{activeScenario.label}</h3>
            <p>{activeScenario.summary}</p>
            <div className="stack-list">
              {activeScenario.stack.map(item => (
                <span key={item} className="stack-chip">{item}</span>
              ))}
            </div>
            <div className="panel-hint">
              <Sparkles size={16} />
              <span>{activeScenario.hint}</span>
            </div>
          </div>
          <div className="panel-visual">
            <Network size={36} />
            <p>将技术模块在控制面和数据面按需组合，形成可扩展架构。</p>
          </div>
        </div>
      </section>

      <section className="ipsec-timeline">
        <div className="section-header">
          <h2>IPSec 建立步骤动画</h2>
          <p>使用下一步/上一步查看隧道建立的关键阶段，理解协议握手全过程。</p>
        </div>
        <div className="timeline-controls">
          <button onClick={() => handleStageChange('prev')} disabled={ipsecStage === 0}>上一步</button>
          <div className="timeline-progress">
            <div className="timeline-progress-value" style={{ width: `${(ipsecStage / (ipsecSteps.length - 1)) * 100}%` }} />
          </div>
          <button onClick={() => handleStageChange('next')} disabled={ipsecStage === ipsecSteps.length - 1}>下一步</button>
        </div>
        <div className="timeline-card">
          <h3>{ipsecSteps[ipsecStage].title}</h3>
          <p>{ipsecSteps[ipsecStage].detail}</p>
        </div>
      </section>

      <section className="connection-simulator">
        <div className="section-header">
          <h2>互动连接动画</h2>
          <p>点击播放，观察一条 SD-WAN 业务隧道从发现到上线的全过程。</p>
        </div>
        <div className="simulator-panel">
          <div className="simulator-nodes">
            <div className={`sim-node ${connectionStage >= 0 ? 'active' : ''}`}>
              <span>分支</span>
            </div>
            <div className="sim-link">
              <div className="link-track">
                <div
                  className="link-progress"
                  style={{ width: `${(connectionStage / (connectionStages.length - 1)) * 100}%` }}
                />
              </div>
              <div className="link-pulses">
                {connectionStages.map((stage, index) => (
                  <span key={stage.id} className={index <= connectionStage ? 'pulse active' : 'pulse'} />
                ))}
              </div>
            </div>
            <div className={`sim-node ${connectionStage === connectionStages.length - 1 ? 'active' : ''}`}>
              <span>总部/云</span>
            </div>
          </div>
          <button onClick={startConnectionAnimation} disabled={isAnimating}>
            {isAnimating ? '动画进行中...' : '播放动画'}
          </button>
        </div>
        <div className="simulator-detail">
          <h3>{connectionStages[connectionStage].title}</h3>
          <p>{connectionStages[connectionStage].detail}</p>
        </div>
      </section>

      <section className="quiz-corner">
        <div className="section-header">
          <h2>互动问答</h2>
          <p>点击卡片查看答案，用更轻松的方式验证理解。</p>
        </div>
        <div className="quiz-grid">
          {quickQuiz.map(item => (
            <button
              key={item.id}
              className={`quiz-card ${revealedQuiz.includes(item.id) ? 'revealed' : ''}`}
              onClick={() => handleQuizToggle(item.id)}
            >
              <p>{revealedQuiz.includes(item.id) ? item.answer : item.question}</p>
            </button>
          ))}
        </div>
      </section>
    </div>
  )
}


