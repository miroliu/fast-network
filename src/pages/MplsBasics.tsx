import { useMemo, useState } from 'react'
import { Layers, Tag, Activity, ShieldCheck, Copy, PackageCheck, Waypoints } from 'lucide-react'
import './MplsBasics.css'
import { copyText } from '../utils/copyText'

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
        <h1>用快递故事讲清 MPLS</h1>
        <p>把每个数据包想象成快递包裹：入口 PE 是揽件员，贴上“客户标签 + 快递路线”，骨干节点只认标签不拆包，从而实现跨网的高速转发。</p>
      </header>

      <section className="label-section">
        <div className="section-header">
          <Tag size={18} />
          <h2>快递单有几层？</h2>
          <p>调节滑杆，理解“一层/两层/三层标签”的常见含义。</p>
        </div>
        <div className="label-controls">
          <label>
            <span>快递单层数</span>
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
              {idx === labelCount - 1 ? '里层：客户/VRF' : idx === labelCount - 2 ? '外层：传输/骨干' : '额外：TE / QoS'}
            </div>
          ))}
        </div>
      </section>

      <section className="flow-section">
        <div className="section-header">
          <Activity size={18} />
          <h2>数据包走一遍</h2>
          <p>点击节点，看“快递包裹”在各角色的动作。</p>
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
          <h2>常见玩法</h2>
          <p>选择一个，看看标签组合与适用场景。</p>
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
          <Waypoints size={18} />
          <h2>主备分流模拟</h2>
          <p>调节滑杆，模拟主/备路径拆分的偏好。</p>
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
          <h2>常用启用命令</h2>
        </div>
        <div className="command-grid">
          {commandSnippets.map(snippet => (
            <div key={snippet.title} className="command-card">
              <div className="command-header">
                <h4>{snippet.title}</h4>
                <button onClick={() => copyText(snippet.content)}>
                  <Copy size={14} />复制
                </button>
              </div>
              <pre>{snippet.content}</pre>
              <p className="command-note"><PackageCheck size={14} />贴好标签的“快递单”（LDP）才能在骨干上行走。</p>
            </div>
          ))}
        </div>
      </section>
    </div>
  )
}


