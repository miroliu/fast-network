import { useMemo, useState } from 'react'
import type { LucideIcon } from 'lucide-react'
import { Wifi, RadioTower, Settings, ShieldCheck, SignalHigh, ActivitySquare, GaugeCircle } from 'lucide-react'
import './WlanInfrastructure.css'

interface RoleCard {
  id: 'ac' | 'ap'
  name: string
  icon: LucideIcon
  description: string
  highlights: string[]
  responsibilities: string[]
}

const roleCards: RoleCard[] = [
  {
    id: 'ac',
    name: 'AC（无线控制器）',
    icon: Settings,
    description: '集中大脑，负责配置下发、漫游控制与安全策略。',
    highlights: ['统一频率/功率调优', '漫游与负载均衡', 'CAPWAP/DTLS 隧道'],
    responsibilities: ['下发SSID/VLAN策略', '监控AP在线状态', '接入认证（802.1X/Portal）']
  },
  {
    id: 'ap',
    name: 'AP（无线接入点）',
    icon: RadioTower,
    description: '贴近终端的“手臂”，负责射频覆盖与数据转发。',
    highlights: ['2.4G/5G/6G 射频', 'PoE供电', '本地/隧道数据转发'],
    responsibilities: ['处理终端关联', '执行射频参数', '将数据回传至AC或上联交换机']
  }
]

const deploymentScenarios = [
  {
    id: 'office',
    title: '开放办公区',
    need: '移动办公、语音会议多',
    tips: ['优先 5G 频段', '密度 < 6米/个AP', '开启语音优先 QoS']
  },
  {
    id: 'warehouse',
    title: '仓储/工厂',
    need: '金属反射多，终端移动',
    tips: ['使用定向天线', '锁定信道避免跳频', '部署防尘防潮 AP']
  },
  {
    id: 'education',
    title: '校园/教育',
    need: '高峰人数多，门户认证',
    tips: ['AC接入AAA/Portal', '按班级划分VLAN', '弹性扩容 AP 许可']
  }
]

const coverageBands = [
  { band: '2.4GHz', pros: '穿透强、兼容性好', cons: '信道少、干扰多', best: '老旧终端、物联设备' },
  { band: '5GHz', pros: '信道多、速率高', cons: '穿透差、衰减快', best: '办公终端、语音视频' },
  { band: '6GHz', pros: '超宽信道、干扰少', cons: '需要 Wi-Fi 6E 终端、覆盖半径更小', best: '会议室、大带宽业务' }
]

export default function WlanInfrastructure() {
  const [selectedRole, setSelectedRole] = useState<RoleCard>(roleCards[0])
  const [apCount, setApCount] = useState(25)
  const [scenario, setScenario] = useState(deploymentScenarios[0])
  const [bandFocus, setBandFocus] = useState(coverageBands[1])

  const controllerSizing = useMemo(() => {
    if (apCount <= 20) return { title: '单AC或云AC即可', detail: '可选云托管AC或小型物理AC，单机管理足够。', color: '#0ea5e9' }
    if (apCount <= 100) return { title: '建议冗余AC', detail: '配置双机热备，结合PoE交换机堆叠，确保不停机升级。', color: '#6366f1' }
    return { title: '多AC + 分布式架构', detail: '采用集中控制+分布式本地转发，必要时引入无线网关。', color: '#ec4899' }
  }, [apCount])

  return (
    <div className="wlan-page">
      <header className="page-hero">
        <h1>WLAN 基础架构（AC / AP）</h1>
        <p>用一页图解集中式无线网络：AC 负责控制，AP 负责覆盖，两者协同提供稳定的企业无线体验。</p>
      </header>

      <section className="role-section">
        <div className="section-header">
          <h2>角色对照</h2>
          <p>点击卡片即可对比 AC 与 AP 的作用与能力。</p>
        </div>
        <div className="role-grid">
          {roleCards.map((role) => {
            const Icon = role.icon
            const isActive = selectedRole.id === role.id
            return (
              <button
                key={role.id}
                className={`role-card ${isActive ? 'active' : ''}`}
                onClick={() => setSelectedRole(role)}
              >
                <span className="role-icon">
                  <Icon size={28} />
                </span>
                <div>
                  <h3>{role.name}</h3>
                  <p>{role.description}</p>
                </div>
              </button>
            )
          })}
        </div>
        <div className="role-detail">
          <div>
            <h4>关键亮点</h4>
            <ul>
              {selectedRole.highlights.map(item => <li key={item}>{item}</li>)}
            </ul>
          </div>
          <div>
            <h4>主要职责</h4>
            <ul>
              {selectedRole.responsibilities.map(item => <li key={item}>{item}</li>)}
            </ul>
          </div>
        </div>
      </section>

      <section className="architecture-overview">
        <div className="section-header">
          <h2>拓扑示意</h2>
          <p>以简图说明 AC 与 AP 在层次结构中的位置。</p>
        </div>
        <div className="topology-card">
          <div className="topology-layer core">
            <div className="node">
              <ShieldCheck size={20} />
              <span>核心/数据中心</span>
            </div>
            <div className="node">
              <Wifi size={20} />
              <span>无线控制器 AC</span>
            </div>
          </div>
          <div className="topology-link">CAPWAP / DTLS</div>
          <div className="topology-layer access">
            <div className="node">
              <RadioTower size={20} />
              <span>AP1</span>
            </div>
            <div className="node">
              <RadioTower size={20} />
              <span>AP2</span>
            </div>
            <div className="node">
              <RadioTower size={20} />
              <span>AP3</span>
            </div>
          </div>
          <div className="topology-link">终端关联 / 数据回传</div>
          <div className="topology-layer clients">
            <div className="node small">
              <SignalHigh size={18} />
              <span>终端</span>
            </div>
            <div className="node small">
              <SignalHigh size={18} />
              <span>IoT</span>
            </div>
            <div className="node small">
              <SignalHigh size={18} />
              <span>访客</span>
            </div>
          </div>
        </div>
      </section>

      <section className="sizing-section">
        <div className="section-header">
          <h2>AC 规模估算</h2>
          <p>拖动 AP 数量，快速得出控制器部署建议。</p>
        </div>
        <div className="ap-slider">
          <div className="slider-labels">
            <span>10 台 AP</span>
            <span>100 台</span>
            <span>300 台+</span>
          </div>
          <input
            type="range"
            min={5}
            max={400}
            value={apCount}
            onChange={(e) => setApCount(Number(e.target.value))}
          />
          <div className="slider-output" style={{ borderColor: controllerSizing.color }}>
            <GaugeCircle size={20} />
            <div>
              <strong>{controllerSizing.title}</strong>
              <p>{controllerSizing.detail}</p>
            </div>
            <span>{apCount} 台 AP</span>
          </div>
        </div>
      </section>

      <section className="scenario-section">
        <div className="section-header">
          <h2>场景化贴士</h2>
          <p>选择常见场景，查看部署注意事项。</p>
        </div>
        <div className="scenario-buttons">
          {deploymentScenarios.map(item => (
            <button
              key={item.id}
              className={`scenario-btn ${scenario.id === item.id ? 'active' : ''}`}
              onClick={() => setScenario(item)}
            >
              {item.title}
            </button>
          ))}
        </div>
        <div className="scenario-card">
          <h3>{scenario.title}</h3>
          <p>需求：{scenario.need}</p>
          <ul>
            {scenario.tips.map(tip => <li key={tip}>{tip}</li>)}
          </ul>
        </div>
      </section>

      <section className="band-section">
        <div className="section-header">
          <h2>频段选择</h2>
          <p>点选频段卡片，了解优缺点和推荐应用。</p>
        </div>
        <div className="band-grid">
          {coverageBands.map(band => (
            <button
              key={band.band}
              className={`band-card ${bandFocus.band === band.band ? 'active' : ''}`}
              onClick={() => setBandFocus(band)}
            >
              <h3>{band.band}</h3>
              <p>优势：{band.pros}</p>
              <p>注意：{band.cons}</p>
              <span>适用：{band.best}</span>
            </button>
          ))}
        </div>
      </section>

      <section className="callout">
        <ActivitySquare size={28} />
        <div>
          <h3>组合建议</h3>
          <p>“AC 负责策略 + AP 负责覆盖 + 有线 PoE 负责供电” 是基础三件套，别忘了配合 NTP/日志，才能快速定位无线体验问题。</p>
        </div>
      </section>
    </div>
  )
}


