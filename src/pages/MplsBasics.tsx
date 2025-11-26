import { useMemo, useState } from 'react'
import { Layers, Tag, Activity, ShieldCheck, Copy } from 'lucide-react'
import './MplsBasics.css'

const labelStacks = [
  { id: 'l3vpn', name: 'L3VPN 双标签', labels: ['Inner (VPN)', 'Outer (LDP)'], note: '最常见的 MPLS 应用，内层标签指向 VRF。' },
  { id: 'l2vpn', name: 'L2VPN 单/双标签', labels: ['VC Label', 'Transport'], note: 'VPLS/VPWS 透传二层帧，可带 QoS。' },
  { id: 'te', name: 'Traffic Engineering', labels: ['TE Label'], note: '显式路径或 SR-TE，控制流量走向。' }
]

const nodeFlow = [
  { id: 'ingress', title: 'Ingress PE', detail: '根据 FIB / VRF 查找出口，推入 VPN/传输标签。' },
  { id: 'p', title: 'P 节点', detail: '只看外层标签转发，类似“快递中转站”。' },
  { id: 'egress', title: 'Egress PE', detail: '弹出外层标签，依据 VPN 标签找到 CE。' },
  { id: 'ce', title: 'CE/CPE', detail: '对 MPLS 透明，只看普通 IP/二层帧。' }
]

const commandSnippets = [
  {
    title: '华为 - 启用 MPLS + LDP',
    content: `mpls lsr-id 1.1.1.1
mpls
 mpls ldp
 interface GigabitEthernet0/0/0
  mpls ldp enable
  mpls enable`
  },
  {
    title: 'Cisco - MPLS LDP',
    content: `mpls label protocol ldp
mpls ldp router-id Loopback0 force
interface GigabitEthernet0/0
 mpls ip`
  }
]

export default function MplsBasics() {
  const [activeStack, setActiveStack] = useState(labelStacks[0])
  const [activeNode, setActiveNode] = useState(nodeFlow[0])
  const [labelCount, setLabelCount] = useState(2)
  const [trafficShare, setTrafficShare] = useState(70)

  const labelTip = useMemo(() => {
    if (labelCount === 1) return '单标签通常用于 L2VPN 或 SR-TE，没有 VRF 区分需求。'
    if (labelCount === 2) return '双标签：内 VPN，外传输，是 L3VPN 与 VPLS 的经典组合。'
    return '三层标签多见于 TE/SR 或高级 QoS，需要硬件支持。'
  }, [labelCount])

  const trafficTip = useMemo(() => {
    if (trafficShare < 50) return '当前更多流量走备用路径，可用于灰度/调试。'
    if (trafficShare === 50) return '主备平均分流，适合等价负载。'
    return '主路径承载更多业务，注意监控 SLA。'
  }, [trafficShare])

  return (
    <div className="mpls-basics-page">
      <header className="page-hero">
        <h1>什么是 MPLS？</h1>
        <p>Multi-Protocol Label Switching：把复杂的路由查表变成“贴标签快递”，一眼看懂入网路径与常见场景。</p>
      </header>

      <section className="label-section">
        <div className="section-header">
          <Tag size={18} />
          <h2>标签栈互动</h2>
        </div>
        <div className="label-controls">
          <label>
            <span>标签数量</span>
            <input
              type="range"
              min={1}
              max={3}
              value={labelCount}
              onChange={e => setLabelCount(Number(e.target.value))}
            />
            <strong>{labelCount}</strong>
          </label>
          <p>{labelTip}</p>
        </div>
        <div className="label-stack">
          {Array.from({ length: labelCount }).map((_, idx) => (
            <div key={idx} className="label-chip">
              Label {labelCount - idx}
            </div>
          ))}
        </div>
      </section>

      <section className="flow-section">
        <div className="section-header">
          <Activity size={18} />
          <h2>PE → P → PE 动画</h2>
        </div>
        <div className="flow-board">
          {nodeFlow.map(node => (
            <button
              key={node.id}
              className={`flow-node ${activeNode.id === node.id ? 'active' : ''}`}
              onClick={() => setActiveNode(node)}
            >
              <span>{node.title}</span>
            </button>
          ))}
        </div>
        <p className="flow-detail">{activeNode.detail}</p>
      </section>

      <section className="flavor-section">
        <div className="section-header">
          <Layers size={18} />
          <h2>应用场景图解</h2>
        </div>
        <div className="flavor-grid">
          {labelStacks.map(stack => (
            <button
              key={stack.id}
              className={`flavor-card ${activeStack.id === stack.id ? 'active' : ''}`}
              onClick={() => setActiveStack(stack)}
            >
              <h3>{stack.name}</h3>
              <div className="label-list">
                {stack.labels.map(label => <span key={label}>{label}</span>)}
              </div>
              <p>{stack.note}</p>
            </button>
          ))}
        </div>
      </section>

      <section className="traffic-section">
        <div className="section-header">
          <Activity size={18} />
          <h2>主备流量滑杆</h2>
        </div>
        <label className="traffic-slider">
          <span>主路径承载比例</span>
          <input
            type="range"
            min={0}
            max={100}
            value={trafficShare}
            onChange={e => setTrafficShare(Number(e.target.value))}
          />
          <strong>{trafficShare}% / {100 - trafficShare}%</strong>
        </label>
        <p>{trafficTip}</p>
      </section>

      <section className="command-section">
        <div className="section-header">
          <ShieldCheck size={18} />
          <h2>快速启用 MPLS 环境</h2>
        </div>
        <div className="command-grid">
          {commandSnippets.map(snippet => (
            <div key={snippet.title} className="command-card">
              <div className="command-header">
                <h4>{snippet.title}</h4>
                <button onClick={() => navigator.clipboard?.writeText(snippet.content)}>
                  <Copy size={14} />复制
                </button>
              </div>
              <pre>{snippet.content}</pre>
            </div>
          ))}
        </div>
      </section>
    </div>
  )
}


