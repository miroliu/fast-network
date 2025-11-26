import { useMemo, useState } from 'react'
import { Cable, Network, ShieldCheck, Waypoints, Layers3, Activity, Copy } from 'lucide-react'
import './MplsVpn.css'
import { copyText } from '../utils/copyText'

const vpnFlavors = [
  {
    id: 'l2vpn',
    name: 'L2VPN (VPLS/VPWS)',
    description: '像拉了一根“虚拟网线”，透明转发二层帧，适合老旧协议或需要广播域延伸的场景。',
    bestFor: '数据中心互联、工业控制、复用现有二层协议'
  },
  {
    id: 'l3vpn',
    name: 'L3VPN (BGP VPNv4)',
    description: 'PE 路由器帮你“代收代发”路由更新，不同客户通过 VRF 隔离，跨网段传输也不用繁琐隧道。',
    bestFor: '多分支企业、跨区域办公、共享运营商骨干'
  }
]

const stepStages = [
  { id: 1, title: '创建 VRF/Route Distinguisher', detail: '把每个客户的路由表装进自己的箱子里，互相隔离。' },
  { id: 2, title: '配置 PE-CE 协议', detail: '在客户侧（CE）与运营商 PE 之间跑 OSPF/BGP/static，同步客户路由。' },
  { id: 3, title: '启用 MP-BGP 传递 VPNv4/v6', detail: 'PE 之间通过 MP-BGP 承载 VPNv4 路由，携带 RT/标签信息。' },
  { id: 4, title: '分发/安装标签', detail: 'LDP/Segment Routing 为每条路径贴标签，骨干基于标签转发。' },
  { id: 5, title: '业务验证与监控', detail: 'CE 互 ping、检查 traceroute 是否显示标签，确认 SLA。' }
]

const commandTemplates = [
  {
    platform: 'Cisco PE',
    content: `ip vrf CUSTOMER_A
 rd 65000:10
 route-target import 65000:10
 route-target export 65000:10
!
interface Gig0/0
 ip vrf forwarding CUSTOMER_A
 ip address 10.1.1.1 255.255.255.252
!
router bgp 65000
 address-family vpnv4
  neighbor 2.2.2.2 activate
  neighbor 2.2.2.2 send-community extended
 exit-address-family`
  },
  {
    platform: 'Juniper PE',
    content: `routing-instances {
  CUSTOMER_A {
    instance-type vrf;
    interface ge-0/0/0.0;
    route-distinguisher 65000:10;
    vrf-target target:65000:10;
    protocols {
      ospf {
        area 0.0.0.0;
      }
    }
  }
}`
  }
]

const slaMetrics = [
  { metric: '时延', green: '< 50ms', amber: '50-100ms', red: '> 100ms' },
  { metric: '抖动', green: '< 10ms', amber: '10-30ms', red: '> 30ms' },
  { metric: '丢包', green: '< 0.5%', amber: '0.5-1%', red: '> 1%' }
]

export default function MplsVpn() {
  const [selectedFlavor, setSelectedFlavor] = useState(vpnFlavors[0])
  const [currentStep, setCurrentStep] = useState(stepStages[0])
  const [rd, setRd] = useState('65000:10')
  const [rt, setRt] = useState('65000:10')
  const [ceProtocol, setCeProtocol] = useState<'ospf' | 'bgp' | 'static'>('ospf')
  const [monitoredMetric, setMonitoredMetric] = useState<'delay' | 'jitter' | 'loss'>('delay')

  const slaTip = useMemo(() => {
    switch (monitoredMetric) {
      case 'delay':
        return '跨城 MPLS VPN 建议单程 < 50ms，超过 80ms 语音体验显著下降。'
      case 'jitter':
        return '实时业务抖动控制在 10ms 内，若 >30ms 可考虑 QoS 或链路优化。'
      case 'loss':
        return '丢包率 >1% 对 TCP 吞吐影响巨大，建议排查拥塞或链路质量。'
    }
  }, [monitoredMetric])

  return (
    <div className="mpls-page">
      <header className="page-hero">
        <h1>MPLS VPN 配置与管理</h1>
        <p>把复杂的 MPLS VPN 理解成“贴标签的快递网络”：PE 负责贴标识、骨干只认标签，CE 专心跑业务。</p>
      </header>

      <section className="flavor-section">
        <div className="section-header">
          <Layers3 size={18} />
          <h2>先选 VPN 类型</h2>
          <p>根据业务诉求选择 L2 或 L3，下面会给出相应提示。</p>
        </div>
        <div className="flavor-grid">
          {vpnFlavors.map(flavor => (
            <button
              key={flavor.id}
              className={`flavor-card ${selectedFlavor.id === flavor.id ? 'active' : ''}`}
              onClick={() => setSelectedFlavor(flavor)}
            >
              <h3>{flavor.name}</h3>
              <p>{flavor.description}</p>
              <span>最佳场景：{flavor.bestFor}</span>
            </button>
          ))}
        </div>
      </section>

      <section className="wizard-section">
        <div className="section-header">
          <Waypoints size={18} />
          <h2>MPLS VPN 五步走</h2>
        </div>
        <div className="steps-grid">
          {stepStages.map(step => (
            <button
              key={step.id}
              className={`step-card ${currentStep.id === step.id ? 'active' : ''}`}
              onClick={() => setCurrentStep(step)}
            >
              <span className="step-number">{step.id}</span>
              <h4>{step.title}</h4>
              <p>{step.detail}</p>
            </button>
          ))}
        </div>
        <div className="step-detail">
          <h3>{currentStep.title}</h3>
          <p>{currentStep.detail}</p>
          {currentStep.id === 1 && (
            <div className="rd-rt-form">
              <label>
                <span>Route Distinguisher</span>
                <input value={rd} onChange={e => setRd(e.target.value)} />
              </label>
              <label>
                <span>Route Target</span>
                <input value={rt} onChange={e => setRt(e.target.value)} />
              </label>
              <p className="hint">RD 用于区分 VPN 路由，RT 决定哪些 VRF 互通，可设置 import/export。</p>
            </div>
          )}
          {currentStep.id === 2 && (
            <div className="ce-protocol">
              <span>PE-CE 协议</span>
              <div className="protocol-buttons">
                {(['ospf', 'bgp', 'static'] as const).map(proto => (
                  <button
                    key={proto}
                    className={ceProtocol === proto ? 'active' : ''}
                    onClick={() => setCeProtocol(proto)}
                  >
                    {proto.toUpperCase()}
                  </button>
                ))}
              </div>
              <p className="hint">
                {ceProtocol === 'ospf'
                  ? 'OSPF 常用于园区互联，注意 area/hello-timer 要匹配。'
                  : ceProtocol === 'bgp'
                    ? 'BGP 灵活但要设置 MED/LocalPref 确保流量走向。'
                    : '静态配置简单，适合站点少、路由变化不大的客户。'}
              </p>
            </div>
          )}
        </div>
      </section>

      <section className="topology-section">
        <div className="section-header">
          <Network size={18} />
          <h2>拓扑动画</h2>
        </div>
        <div className="topology-board">
          <div className="node ce">CE-A<br /><small>10.1.0.0/24</small></div>
          <div className="node pe">PE-A<br /><small>VRF {selectedFlavor.id === 'l3vpn' ? 'CUSTOMER_A' : 'VPLS-10'}</small></div>
          <div className="link">
            <span>{selectedFlavor.id === 'l3vpn' ? 'MP-BGP VPNv4' : 'LDP/Pseudowire'}</span>
          </div>
          <div className="node pe">PE-B<br /><small>标签转发</small></div>
          <div className="node ce">CE-B<br /><small>10.2.0.0/24</small></div>
        </div>
        <p className="topology-hint">
          骨干只看标签，不看 IP。PE 在 ingress 处贴两层标签（VPN/传输），egress PE 剥标签转交 CE。
        </p>
      </section>

      <section className="command-section">
        <div className="section-header">
          <Cable size={18} />
          <h2>脚本模板速用</h2>
        </div>
        <div className="command-grid">
          {commandTemplates.map(cmd => (
            <div key={cmd.platform} className="command-card">
              <div className="command-header">
                <h4>{cmd.platform}</h4>
                <button onClick={() => copyText(cmd.content)}>
                  <Copy size={14} />复制
                </button>
              </div>
              <pre>{cmd.content}</pre>
            </div>
          ))}
        </div>
      </section>

      <section className="sla-section">
        <div className="section-header">
          <ShieldCheck size={18} />
          <h2>SLA 监控速查</h2>
        </div>
        <div className="sla-grid">
          {slaMetrics.map(metric => (
            <div key={metric.metric} className="sla-card">
              <strong>{metric.metric}</strong>
              <div>
                <span className="tag green">{metric.green}</span>
                <span className="tag amber">{metric.amber}</span>
                <span className="tag red">{metric.red}</span>
              </div>
            </div>
          ))}
        </div>
        <div className="monitor-panel">
          <label>
            <span>重点关注指标</span>
            <select value={monitoredMetric} onChange={e => setMonitoredMetric(e.target.value as typeof monitoredMetric)}>
              <option value="delay">时延</option>
              <option value="jitter">抖动</option>
              <option value="loss">丢包</option>
            </select>
          </label>
          <p>{slaTip}</p>
        </div>
      </section>
    </div>
  )
}


