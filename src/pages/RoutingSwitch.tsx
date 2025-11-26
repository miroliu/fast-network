import { useMemo, useState } from 'react'
import type { LucideIcon } from 'lucide-react'
import { Share2, Network, Layers3, Cable, GaugeCircle, ShieldCheck, Waypoints } from 'lucide-react'
import './RoutingSwitch.css'

type DeviceId = 'router' | 'layer3' | 'layer2'

interface DeviceProfile {
  id: DeviceId
  name: string
  icon: LucideIcon
  role: string
  highlights: string[]
  bestFor: string
  controlPlane: string
  forwardingPlane: string
  notes: string
}

const deviceProfiles: DeviceProfile[] = [
  {
    id: 'router',
    name: '路由器',
    icon: Share2,
    role: '三层边界设备，负责不同网络之间的路由与策略控制',
    highlights: ['多协议路由（OSPF/BGP）', 'NAT/ACL/策略路由', 'WAN接入 & SD-WAN控制'],
    bestFor: '跨网段互联、广域网边界、安全策略控制',
    controlPlane: '独立CPU运行路由算法、策略引擎',
    forwardingPlane: '基于路由表的最长匹配转发，常带硬件加速',
    notes: '擅长复杂策略、WAN聚合，端口密度通常不如交换机'
  },
  {
    id: 'layer3',
    name: '三层交换机',
    icon: Layers3,
    role: '融合交换与路由能力，常用于园区汇聚或大二层划分',
    highlights: ['线速三层转发', 'VLAN间路由', '支持静态/小规模动态路由'],
    bestFor: '园区/数据中心核心与汇聚、子网隔离',
    controlPlane: '部分机型支持OSPF/RIP/VRRP等，策略相对简单',
    forwardingPlane: 'ASIC硬件线速转发，路由条目直接下沉至芯片',
    notes: '当需要大量端口+线速三层转发时是首选'
  },
  {
    id: 'layer2',
    name: '二层交换机',
    icon: Cable,
    role: '负责同一广播域内的帧转发，提供高密度接入',
    highlights: ['MAC表学习', 'VLAN/QoS基础能力', 'PoE供电'],
    bestFor: '终端接入、楼层布线、IoT/摄像头等边缘设备',
    controlPlane: '简单管理平面，主要承担ARP/MAC学习',
    forwardingPlane: '基于MAC地址的硬件转发，延迟极低',
    notes: '不负责跨网段路由，需要上行至三层设备'
  }
]

const comparisonMatrix = [
  { metric: '主要关注层级', router: '网络层/L3', layer3: 'L2+L3 融合', layer2: '数据链路层/L2' },
  { metric: '典型端口', router: '少量WAN/GE/10GE', layer3: '高密GE/10GE/40GE', layer2: '高密GE/PoE' },
  { metric: '路由协议', router: 'OSPF/BGP/EIGRP/IS-IS', layer3: '静态、RIP、OSPF等基础', layer2: '不支持' },
  { metric: '策略能力', router: 'NAT、ACL、VPN、QoS丰富', layer3: 'ACL、QoS、VRRP', layer2: '基本ACL/QoS' },
  { metric: '典型场景', router: '广域网出口/跨网段互联', layer3: '园区汇聚、数据中心核心', layer2: '终端接入/楼层交换' }
]

const interactiveTips = [
  { id: 'layer', label: '层级 & 广播域', detail: '路由器隔离广播域；三层交换机可在芯片内转发表；二层交换机共享广播域需结合VLAN。' },
  { id: 'performance', label: '性能 & 延迟', detail: '三层交换机依赖ASIC做到线速路由；路由器更注重多业务处理，延迟略高但功能更多。' },
  { id: 'resiliency', label: '冗余与协议', detail: '汇聚层常用VRRP/HSRP；路由器可实现双活、BGP多出口；二层则借助STP/MSTP。' }
]

const simpleDifferences = [
  {
    id: 'roads',
    title: '它们像不同的交通工具',
    analogy: '二层交换机像同一小区里的穿梭巴士，三层交换机像城区快速路，路由器就是跨城高速收费站。',
    takeaway: '越往上层，越擅长跨网段、跨城市，但管理也更复杂。'
  },
  {
    id: 'broadcast',
    title: '广播范围',
    analogy: '二层广播会传到同一VLAN的所有设备；三层交换机会在芯片里“拦截”；路由器直接阻断不同网段的广播。',
    takeaway: '如果担心广播风暴，就尽量把封锁点放在三层或路由器。'
  },
  {
    id: 'brains',
    title: '“脑力”分配',
    analogy: '路由器CPU要算路由、做策略；三层交换机把结果塞进芯片；二层交换机则几乎全靠硬件记忆MAC地址。',
    takeaway: '想要功能多选路由器，想要线速转发选三层交换机。'
  }
]

const flowSteps = [
  { id: 'devices', title: '终端接入', detail: '电脑/摄像头/IoT 先接入二层交换机，获取本地广播域内的地址。' },
  { id: 'vlans', title: 'VLAN 汇聚', detail: '三层交换机在芯片中完成不同 VLAN 之间的路由，保证楼层之间互通。' },
  { id: 'edge', title: '出口控制', detail: '业务流量到达路由器，执行策略/NAT/VPN 后再进入广域网或云端。' }
]

export default function RoutingSwitch() {
  const [selectedDevice, setSelectedDevice] = useState<DeviceProfile>(deviceProfiles[0])
  const [scaleValue, setScaleValue] = useState(300)
  const [activeTip, setActiveTip] = useState<string | null>(interactiveTips[0].id)
  const [focusedDifference, setFocusedDifference] = useState(simpleDifferences[0])

  const scaleSuggestion = useMemo(() => {
    if (scaleValue < 100) {
      return { device: '二层交换机 + 路由器', text: '小型网络，使用二层交换机接入 + 单台路由器出网', color: '#0ea5e9' }
    }
    if (scaleValue < 1000) {
      return { device: '三层交换机汇聚', text: '中型园区，汇聚层使用三层交换机并配合冗余路由', color: '#6366f1' }
    }
    return { device: '路由器 + SD-WAN', text: '大型/多分支，依赖高性能路由器或SD-WAN网关', color: '#ec4899' }
  }, [scaleValue])

  return (
    <div className="routing-switch-page">
      <header className="page-hero">
        <h1>路由器 vs 三层/二层交换机</h1>
        <p>通过交互式对比，快速理解不同网络设备在角色、性能与应用场景上的差异。</p>
      </header>

      <section className="device-overview">
        <div className="section-header">
          <h2>角色速览</h2>
          <p>点击卡片了解每种设备的核心能力与控制/转发平面特性。</p>
        </div>
        <div className="device-grid">
          {deviceProfiles.map(device => {
            const Icon = device.icon
            const isActive = selectedDevice.id === device.id
            return (
              <button
                key={device.id}
                className={`device-card ${isActive ? 'active' : ''}`}
                onClick={() => setSelectedDevice(device)}
              >
                <span className="device-icon">
                  <Icon size={28} />
                </span>
                <div>
                  <h3>{device.name}</h3>
                  <p>{device.role}</p>
                </div>
              </button>
            )
          })}
        </div>

        <div className="device-detail-panel">
          <div className="detail-columns">
            <div>
              <h4>优势亮点</h4>
              <ul>
                {selectedDevice.highlights.map(item => (
                  <li key={item}>{item}</li>
                ))}
              </ul>
            </div>
            <div>
              <h4>控制平面</h4>
              <p>{selectedDevice.controlPlane}</p>
              <h4>转发平面</h4>
              <p>{selectedDevice.forwardingPlane}</p>
            </div>
            <div>
              <h4>适用场景</h4>
              <p>{selectedDevice.bestFor}</p>
              <div className="device-note">{selectedDevice.notes}</div>
            </div>
          </div>
        </div>
      </section>

      <section className="plain-explain">
        <div className="section-header">
          <h2>一句话把差异讲清</h2>
          <p>挑一个角度，下面立即给出类比和重点。</p>
        </div>
        <div className="difference-buttons">
          {simpleDifferences.map(item => (
            <button
              key={item.id}
              className={`difference-btn ${focusedDifference.id === item.id ? 'active' : ''}`}
              onClick={() => setFocusedDifference(item)}
            >
              {item.title}
            </button>
          ))}
        </div>
        <div className="difference-card">
          <span>类比</span>
          <p>{focusedDifference.analogy}</p>
          <strong>要点：{focusedDifference.takeaway}</strong>
        </div>
      </section>

      <section className="flow-story">
        <div className="section-header">
          <h2>一段流量怎么走？</h2>
          <p>按照这条路线记忆三种设备的配合方式。</p>
        </div>
        <div className="flow-steps">
          {flowSteps.map((step, index) => (
            <div key={step.id} className="flow-step">
              <div className="step-icon">
                {index === 0 && <Cable size={20} />}
                {index === 1 && <Layers3 size={20} />}
                {index === 2 && <Share2 size={20} />}
              </div>
              <div>
                <h4>{step.title}</h4>
                <p>{step.detail}</p>
              </div>
              {index < flowSteps.length - 1 && <Waypoints size={18} className="step-arrow" />}
            </div>
          ))}
        </div>
      </section>

      <section className="scale-planner">
        <div className="section-header">
          <h2>规模规划互动条</h2>
          <p>拖动滑块模拟终端数量，查看推荐的设备组合。</p>
        </div>
        <div className="scale-slider">
          <div className="slider-labels">
            <span>10台终端</span>
            <span>300台</span>
            <span>1000台+</span>
          </div>
          <input
            type="range"
            min={10}
            max={2000}
            value={scaleValue}
            onChange={(e) => setScaleValue(Number(e.target.value))}
          />
          <div className="scale-output" style={{ borderColor: scaleSuggestion.color }}>
            <GaugeCircle size={20} />
            <div>
              <strong>{scaleSuggestion.device}</strong>
              <p>{scaleSuggestion.text}</p>
            </div>
            <span>{scaleValue} 台终端</span>
          </div>
        </div>
      </section>

      <section className="comparison-section">
        <div className="section-header">
          <h2>能力矩阵对比</h2>
          <p>表格中悬停可快速比较三种设备的典型指标。</p>
        </div>
        <div className="comparison-table">
          <div className="comparison-head">
            <div>指标</div>
            <div>路由器</div>
            <div>三层交换机</div>
            <div>二层交换机</div>
          </div>
          {comparisonMatrix.map((row) => (
            <div key={row.metric} className="comparison-row">
              <div>{row.metric}</div>
              <div>{row.router}</div>
              <div>{row.layer3}</div>
              <div>{row.layer2}</div>
            </div>
          ))}
        </div>
      </section>

      <section className="tip-cards">
        <div className="section-header">
          <h2>选择关键点</h2>
          <p>点击不同主题，获取部署规划建议。</p>
        </div>
        <div className="tips-grid">
          {interactiveTips.map(tip => (
            <button
              key={tip.id}
              className={`tip-card ${activeTip === tip.id ? 'active' : ''}`}
              onClick={() => setActiveTip(tip.id)}
            >
              <ShieldCheck size={18} />
              <h4>{tip.label}</h4>
              <p>{tip.detail}</p>
            </button>
          ))}
        </div>
      </section>

      <section className="callout">
        <Network size={32} />
        <div>
          <h3>部署建议</h3>
          <p>接入层 → 二层交换机；汇聚层 → 三层交换机；边界层 → 高性能路由器。为关键链路配置VRRP+链路聚合，配合网关冗余确保业务连续。</p>
        </div>
      </section>
    </div>
  )
}


