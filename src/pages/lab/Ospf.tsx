import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Router, Network, Activity } from 'lucide-react'
import LabLayout from '../../components/common/LabLayout'
import { InfoPanel, StepTimeline, FlyingPacket } from '../../components/common/AnimationKit'
import NetworkCanvas, { type LabEdge, type LabNode } from '../../components/common/NetworkCanvas'
import { useStepMachine } from '../../components/common/PlayControls'
import type { BaseStep } from '../../components/common/lab-steps'
import '../../components/common/common.css'
import '../../components/common/lab-layout.css'
import './lab-shared.css'

const steps: BaseStep[] = [
  {
    title: '① 路由器之间互相打招呼',
    detail:
      '所有运行 OSPF 的路由器在链路上周期性发送 Hello 报文（默认 10 秒一次）。Hello 里带着自己的 Router ID、优先级、以及在哪些区域里。',
    from: 'r1',
    to: 'r2',
    label: 'Hello',
    hint: 'Router ID 是 OSPF 中路由器的唯一标识（32 位），通常由 loopback 接口 IP 或手工指定。',
    tone: 'blue'
  },
  {
    title: '② 邻居关系建立：Hello 互相识别',
    detail:
      '双方收到对端 Hello，发现网络类型、区域 ID、Hello/死机间隔、认证方式都一致，就进入 ExStart 状态开始协商 Master/Slave。',
    from: 'r2',
    to: 'r1',
    label: 'Hello (ACK)',
    hint: '这里的关键条件：同一个网段、区域一致、Hello 间隔一致、认证一致。任何一项不一致都建立不了邻居。',
    tone: 'purple'
  },
  {
    title: '③ 交换 DD 报文：描述数据库摘要',
    detail:
      '进入 ExStart → Exchange 阶段。主从关系确定后，Master 先发 DD 报文，里面是本机 LSDB（链路状态数据库）的摘要列表，不是完整内容。',
    from: 'r1',
    to: 'r2',
    label: 'DD',
    hint: '数据库摘要 = 所有 LSA 的头部信息。接收方比对自己缺哪些 LSA。',
    tone: 'amber'
  },
  {
    title: '④ 请求缺失的 LSA：LSR',
    detail:
      'Slave 发现自己缺少某些 LSA，就发送 Link State Request 报文，明确列出需要哪些 LSA。',
    from: 'r2',
    to: 'r1',
    label: 'LSR',
    hint: 'LSR = 我要这些。这是 OSPF 可靠性的关键：按需请求，而不是盲目全量同步。',
    tone: 'amber'
  },
  {
    title: '⑤ 发送完整 LSA：LSAck / LSU',
    detail:
      'Master 用 Link State Update 发送完整的 LSA 报文，再用 Link State Acknowledgment 确认收到。Slave 检查后，双方 LSDB 完全一致。',
    from: 'r1',
    to: 'r2',
    label: 'LSU + LSAck',
    hint: 'DD 交换完毕后进入 Full 状态。Full 才是 OSPF 的稳定状态，此时才会计算路由。',
    tone: 'green'
  },
  {
    title: '⑥ 运行 SPF 算法生成路由表',
    detail:
      '每台路由器用自己的视角，把 LSDB 当成一张完整的拓扑图，跑 Dijkstra（SPF）算法，算出到所有网段的最短路径，写入路由表。',
    from: 'r1',
    to: 'r1',
    label: 'SPF 计算',
    answer: '生成路由表',
    hint: '注意：每台路由器独立算全网拓扑。这是链路状态协议和距离向量协议最本质的区别。',
    tone: 'purple'
  },
  {
    title: '⑦ 周期泛洪 LSA，保持数据库同步',
    detail:
      '只要网络拓扑有变化，路由器就会产生新的 LSA 并泛洪给所有邻居。全网 LSDB 一致后，各自重跑 SPF。这是 OSPF 能快速收敛的根本原因。',
    from: 'r1',
    to: 'r2',
    label: 'LSA 泛洪',
    hint: '泛洪（Flooding）保证全网视图一致。这也解释了为什么 OSPF 收敛快：不需要等所有路由器互相通告路由，只需要同步拓扑。'
  }
]

export default function Ospf() {
  const machine = useStepMachine<BaseStep>(steps)
  const step = machine.current
  const [showLsa] = useState(true)

  const nodes: LabNode[] = [
    { id: 'r1', label: 'R1', sub: 'Area 0 · RID 1.1.1.1', x: 130, y: 150, kind: 'router', icon: <Router size={20} /> },
    { id: 'r2', label: 'R2', sub: 'Area 0 · RID 2.2.2.2', x: 400, y: 150, kind: 'router', icon: <Router size={20} /> },
    { id: 'r3', label: 'R3', sub: 'Area 1 · RID 3.3.3.3', x: 670, y: 150, kind: 'router', icon: <Router size={20} /> },
    { id: 'net1', label: '网络 10.1.1.0/24', sub: 'R1 网段', x: 130, y: 290, kind: 'cloud', icon: <Network size={18} /> },
    { id: 'net3', label: '网络 10.1.3.0/24', sub: 'R3 网段', x: 670, y: 290, kind: 'cloud', icon: <Network size={18} /> }
  ]

  const edges: LabEdge[] = [
    { id: 'e12', from: 'r1', to: 'r2', label: 'Cost 10' },
    { id: 'e23', from: 'r2', to: 'r3', label: 'Cost 10' },
    { id: 'e1n', from: 'r1', to: 'net1' },
    { id: 'e3n', from: 'r3', to: 'net3' }
  ]

  const lsaTypes = [
    { type: 'LSA Type 1', name: 'Router LSA', who: '每台路由器产生', scope: '仅本区域内', desc: '描述自己有哪些直连链路和邻居' },
    { type: 'LSA Type 2', name: 'Network LSA', who: 'DR 产生', scope: '仅本区域内', desc: '描述某个多播网段上有哪些路由器' },
    { type: 'LSA Type 3', name: 'Summary LSA', who: 'ABR 产生', scope: '跨区域', desc: '把区域内的路由汇总后通告给其它区域' },
    { type: 'LSA Type 4', name: 'ASBR Summary', who: 'ABR 产生', scope: '跨区域', desc: '通告外部路由的可达性' },
    { type: 'LSA Type 5', name: 'External LSA', who: 'ASBR 产生', scope: '全 AS', desc: '把外部（重分发进来的）路由扩散出去' },
    { type: 'LSA Type 7', name: 'NSSA External', who: 'NSSA 内的 ASBR 产生', scope: '仅 NSSA 内部', desc: '在 NSSA 区域内传递外部路由，由 ABR 转成 Type 5' }
  ]

  return (
    <LabLayout
      lessonId="e-anim-ospf"
      level="advanced"
      title="动画实验：OSPF 邻居建立与 LSDB 同步"
      subtitle="OSPF 是企业内网的第一选择。这一课把「Hello → 邻接 → 数据库同步 → SPF 计算」这条链路完整演一遍。"
      oneLiner="OSPF 的本质是：让全网所有路由器拿到同一张拓扑图，然后各自算出最短路径。"
      objectives={[
        '记住 OSPF 邻接建立的 5 种报文',
        '理解 LSDB 同步与 SPF 计算的关系',
        '分清 6 种 LSA 的产生者与作用范围'
      ]}
      quiz={[
        {
          q: 'OSPF 建立邻居时首先交换什么报文？',
          options: ['LSU', 'Hello', 'DD', 'LSR'],
          answer: 1,
          explain: 'Hello 是第一个，用来发现邻居并维持双向确认。'
        },
        {
          q: 'OSPF 的链路状态数据库 LSDB 是怎么同步的？',
          options: ['路由器把完整路由表互相通告', '通过 DD 交换摘要、LSR 请求缺失、LSU 发送完整 LSA', '由中心路由器统一分发', '靠周期性全量广播'],
          answer: 1,
          explain: '这是 OSPF 的高效之处：先交换摘要，只按需请求缺失的 LSA，避免带宽浪费。'
        },
        {
          q: 'LSA Type 3（Summary LSA）由谁产生？',
          options: ['区域内任意路由器', 'DR', 'ABR', 'ASBR'],
          answer: 2,
          explain: 'ABR（区域边界路由器）把区域内路由汇总成 Type 3 通告给其它区域。'
        },
        {
          q: 'OSPF 计算路由用的是什么算法？',
          options: ['Bellman-Ford 距离向量', 'Dijkstra 最短路径（SPF）', 'Flooding 泛洪', '随机选路'],
          answer: 1,
          explain: '链路状态协议用 Dijkstra。距离向量协议（如 RIP）才用 Bellman-Ford。'
        },
        {
          q: 'NSSA 区域里传递外部路由用的是哪种 LSA？',
          options: ['Type 1', 'Type 3', 'Type 5', 'Type 7'],
          answer: 3,
          explain: 'Type 7 只存在于 NSSA 内部，由 ABR 转换成 Type 5 再扩散出去。'
        }
      ]}
      tips={[
        { title: '为什么 OSPF 收敛快', body: '因为它同步的是拓扑而不是路由。一旦 LSDB 一致，所有路由器算出的结果必然相同。' },
        { title: 'Area 0 必须连续', body: '所有非 backbone 区域必须连到 Area 0，否则无法保证全网拓扑一致。' },
        { title: 'DR 选举', body: '点到点网络不需要 DR。多路访问网络中，优先级高的当 DR，优先级都为 0 时比 Router ID。' }
      ]}
    >
      <section className="lab-card">
        <div className="lab-card-title">
          <Activity size={18} />
          OSPF 邻接建立与收敛
        </div>

        <div className="play-controls">
          <button className="btn btn-primary" onClick={() => machine.setPlaying(!machine.playing)}>
            {machine.playing ? '⏸ 暂停' : '▶ 播放'}
          </button>
          <button className="btn" onClick={machine.step} disabled={machine.playing}>
            ⏭ 单步
          </button>
          <button className="btn" onClick={machine.reset}>
            ↺ 重置
          </button>
          <label className="speed-picker">
            <span>速度</span>
            <input
              type="range"
              min={0.5}
              max={2}
              step={0.5}
              value={machine.speed}
              onChange={(e) => machine.setSpeed(parseFloat(e.target.value))}
            />
            <b>{machine.speed}x</b>
          </label>
          <span className="play-label">
            第 {machine.index + 1} / {machine.total} 步
          </span>
        </div>

        <StepTimeline
          steps={steps.map((s) => ({ title: s.title, desc: s.label }))}
          current={machine.index}
          onSelect={(i) => {
            machine.setIndex(i)
            machine.setPlaying(false)
          }}
        />

        <NetworkCanvas
          nodes={nodes.map((n) => ({
            ...n,
            state:
              n.id === step.from
                ? 'sending'
                : n.id === step.to
                ? 'receiving'
                : 'idle'
          }))}
          edges={edges.map((e) => ({
            ...e,
            active:
              (e.from === step.from && e.to === step.to) ||
              (e.from === step.to && e.to === step.from)
          }))}
          width={760}
          height={340}
        >
          {step.from !== step.to && (
            <FlyingPacket
              key={machine.index}
              from={nodes.find((n) => n.id === step.from)!}
              to={nodes.find((n) => n.id === step.to)!}
              label={step.label}
              duration={1.1}
            />
          )}
        </NetworkCanvas>

        <div className="lab-2col" style={{ marginTop: '1rem' }}>
          <div>
            <AnimatePresence mode="wait">
              <motion.div
                key={machine.index}
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -12 }}
              >
                <h4 className="seq-step-title">{step.title}</h4>
                <p className="seq-step-detail">{step.detail}</p>
                <InfoPanel title="为什么重要" tone={step.tone || 'blue'}>
                  {step.hint}
                </InfoPanel>
              </motion.div>
            </AnimatePresence>
          </div>

          <div>
            <div className="lab-mini-card">
              <h4>OSPF 邻居状态机</h4>
              <div className="lab-dotrow" style={{ marginTop: '0.5rem' }}>
                {['Down', 'Init', '2-Way', 'ExStart', 'Exchange', 'Loading', 'Full'].map((s, i) => {
                  const currentIdx = [0, 1, 1, 2, 2, 4, 4][i]
                  return (
                    <span
                      key={s}
                      className={`lab-dot ${machine.index > currentIdx ? 'done' : machine.index === currentIdx ? 'current' : ''}`}
                      title={s}
                    >
                      {i + 1}
                    </span>
                  )
                })}
              </div>
              <p style={{ fontSize: '0.78rem', color: 'var(--text-light)', marginTop: '0.5rem' }}>
                Down → Init → 2-Way → ExStart → Exchange → Loading → Full
              </p>
            </div>

            {showLsa && (
              <div className="lab-mini-card" style={{ marginTop: '0.75rem' }}>
                <h4>六种 LSA 对照表</h4>
                <table className="lab-table" style={{ marginTop: '0.5rem' }}>
                  <thead>
                    <tr>
                      <th>类型</th>
                      <th>名称</th>
                      <th>产生者</th>
                      <th>范围</th>
                    </tr>
                  </thead>
                  <tbody>
                    {lsaTypes.map((l) => (
                      <tr key={l.type}>
                        <td>
                          <code>{l.type.replace('LSA ', '')}</code>
                        </td>
                        <td>{l.name}</td>
                        <td>{l.who}</td>
                        <td>{l.scope}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>
      </section>
    </LabLayout>
  )
}
