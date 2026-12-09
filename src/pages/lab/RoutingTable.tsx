import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Router, Network, Play } from 'lucide-react'
import LabLayout from '../../components/common/LabLayout'
import { InfoPanel, StepTimeline, FlyingPacket } from '../../components/common/AnimationKit'
import NetworkCanvas, { type LabEdge, type LabNode } from '../../components/common/NetworkCanvas'
import { useStepMachine } from '../../components/common/PlayControls'
import type { BaseStep } from '../../components/common/lab-steps'
import '../../components/common/common.css'
import '../../components/common/lab-layout.css'
import './lab-shared.css'

interface RouteEntry {
  prefix: string
  mask: string
  nextHop: string
  interface: string
  metric: number
}

const initialTable: RouteEntry[] = [
  { prefix: '10.0.0.0/8', mask: '255.0.0.0', nextHop: 'R2', interface: 'Eth0/1', metric: 10 },
  { prefix: '192.168.1.0/24', mask: '255.255.255.0', nextHop: '直接连接', interface: 'Vlanif 10', metric: 0 },
  { prefix: '192.168.2.0/24', mask: '255.255.255.0', nextHop: '直接连接', interface: 'Vlanif 20', metric: 0 },
  { prefix: '0.0.0.0/0', mask: '0.0.0.0', nextHop: 'R3', interface: 'Eth0/2', metric: 10 }
]

const steps: BaseStep[] = [
  {
    title: '① 路由表里有什么',
    detail:
      '路由表的每一行是一个「网络前缀 + 出接口 + 下一跳」。设备要转发一个包时，拿包的目标 IP 去和表里每一行比对。',
    from: 'r1',
    to: 'r1',
    label: '查表准备',
    hint: '路由表来自三个地方：直连、静态路由、动态协议学习到的路由。',
    tone: 'blue'
  },
  {
    title: '② 目标 192.168.5.10：最长前缀匹配',
    detail:
      '没有完全匹配的直连路由。继续比对：10.0.0.0/8 能匹配，但 0.0.0.0/0 也能匹配。规则是选<b>前缀最长</b>的那一条，所以先看 /8。',
    from: 'r1',
    to: 'r2',
    label: '匹配 /8',
    hint: '最长前缀匹配（Longest Prefix Match）是三层转发的唯一算法。掩码越长越具体，优先级越高。',
    tone: 'amber'
  },
  {
    title: '③ 但 /8 匹配失败，最终走默认路由',
    detail:
      '继续往下比，0.0.0.0/0 是默认路由，匹配任何地址。所以 192.168.5.10 最终从 Eth0/2 交给 R3 转发。',
    from: 'r1',
    to: 'r3',
    label: '默认路由',
    answer: '出接口 Eth0/2 → R3',
    hint: '默认路由等价于「路由表最后的救命稻草」，掩码长度 0。',
    tone: 'green'
  },
  {
    title: '④ 目标 192.168.1.50：直连路由命中',
    detail:
      '192.168.1.0/24 与直连接口 Vlanif 10 匹配，前缀长度 24 是表中最长的，所以直接从这个接口送出去，不查下一跳。',
    from: 'r1',
    to: 'r1',
    label: '直连 /24',
    answer: '出接口 Vlanif 10',
    hint: '直连路由的下一跳写的是「直接连接」，因为目标就在自己挂的网段里。',
    tone: 'purple'
  },
  {
    title: '⑤ 目标 10.1.2.3：静态路由精确命中',
    detail:
      '如果表里有一条更具体的静态路由 10.1.2.0/24，那么它会胜过 10.0.0.0/8。越长越优先。',
    from: 'r1',
    to: 'r2',
    label: '精确 /24 优先',
    hint: '这就是为什么精细规划路由能覆盖粗粒度的默认策略，而不需要改动默认路由。',
    tone: 'purple'
  },
  {
    title: '⑥ 递归查下一跳',
    detail:
      '如果下一跳是一个 IP 地址而不是直连接口，设备还要再查一次路由表，找到到达那个下一跳的路径。这叫递归查找。',
    from: 'r1',
    to: 'r2',
    label: '递归查找',
    hint: '递归查表最多 16 跳，超过就报递归路由错误。设计路由时要避免环路。',
    tone: 'red'
  }
]

export default function RoutingTable() {
  const machine = useStepMachine<BaseStep>(steps)
  const step = machine.current
  const [dest, setDest] = useState('192.168.5.10')

  const matchResult = (() => {
    if (!/^\d+\.\d+\.\d+\.\d+$/.test(dest)) return null
    const parts = dest.split('.').map(Number)
    let best: RouteEntry | null = null
    let bestLen = -1
    initialTable.forEach((r) => {
      const m = r.mask.split('.').map(Number)
      const cidr = m.join('').split('1').length - 1
      const matched = parts.every((p, i) => (p & m[i]) === (parts[i] & m[i]))
      if (matched && cidr > bestLen) {
        bestLen = cidr
        best = r
      }
    })
    return best ? { route: best as RouteEntry, cidr: bestLen } : null
  })()

  const nodes: LabNode[] = [
    { id: 'r1', label: 'R1', sub: '本地路由器', x: 130, y: 180, kind: 'router', icon: <Router size={20} /> },
    { id: 'r2', label: 'R2', sub: '10.0.0.0/8', x: 400, y: 90, kind: 'router', icon: <Router size={20} /> },
    { id: 'r3', label: 'R3', sub: '默认路由', x: 400, y: 270, kind: 'router', icon: <Router size={20} /> },
    { id: 'net1', label: '192.168.1.0/24', sub: '直连', x: 660, y: 90, kind: 'cloud', icon: <Network size={18} /> },
    { id: 'net2', label: '互联网', sub: '默认', x: 660, y: 270, kind: 'cloud', icon: <Network size={18} /> }
  ]

  const edges: LabEdge[] = [
    { id: 'e12', from: 'r1', to: 'r2' },
    { id: 'e13', from: 'r1', to: 'r3' },
    { id: 'e2n', from: 'r2', to: 'net1' },
    { id: 'e3n', from: 'r3', to: 'net2' }
  ]

  return (
    <LabLayout
      lessonId="i-anim-route"
      level="intermediate"
      title="动画实验：路由表查表与最长前缀匹配"
      subtitle="路由器转发的核心算法只有一个：最长前缀匹配。这一课用真实路由表把它逐条走一遍。"
      oneLiner="拿目标 IP 和路由表每一行比对，掩码最长的那条胜出；都比不上就走默认路由。"
      objectives={[
        '理解最长前缀匹配算法',
        '读懂路由表的四要素',
        '理解递归查表与下一跳解析'
      ]}
      quiz={[
        {
          q: '最长前缀匹配指的是？',
          options: ['路径跳数最少', '掩码最长（最具体）的那条优先', 'metric 最小的那条', '最先配置的优先'],
          answer: 1,
          explain: '掩码越长表示网段越小越具体，所以优先级越高。与 metric 是两个不同维度。'
        },
        {
          q: '默认路由 0.0.0.0/0 的作用是？',
          options: ['阻断所有流量', '作为最后的兜底，匹配任何目标', '指定本地主机', '只允许 DHCP'],
          answer: 1,
          explain: '掩码 0 位匹配任何地址，永远是优先级最低的一条。'
        },
        {
          q: '路由表中的「下一跳」是 IP 地址时会发生什么？',
          options: ['直接转发', '需要再查一次路由表（递归查找）', '丢弃报文', '广播 ARP'],
          answer: 1,
          explain: '递归查找，最多 16 跳，超过则报递归路由错误。'
        },
        {
          q: '直连路由的下一跳为什么写「直接连接」？',
          options: ['因为不需要下一跳设备', '因为目标就在本机挂载的网段内', '因为是静态路由', '因为是默认路由'],
          answer: 1,
          explain: '目标与本机直连接口在同一个网段，直接 ARP 解析后从该口发出即可。'
        }
      ]}
      tips={[
        { title: 'CIDR vs 掩码', body: '路由表里两种写法都常见。/24 等价于 255.255.255.0，最长前缀匹配算的是 1 的个数。' },
        { title: '为什么需要多张表', body: '实际设备还有 VRF 路由表、策略路由表。多表查询让不同业务走不同出口。' },
        { title: '默认路由的坑', body: '两条默认路由如果 metric 相同会出现 ECMP（等价多路径），两条都转发。' }
      ]}
    >
      <section className="lab-card">
        <h3 className="lab-card-title">路由表与转发决策</h3>

        <div className="lab-2col">
          <div>
            <div className="lab-toolbar">
              <label style={{ fontSize: '0.85rem', color: 'var(--text-light)' }}>目标 IP：</label>
              <input
                className="lab-input"
                style={{ maxWidth: '180px' }}
                value={dest}
                onChange={(e) => setDest(e.target.value)}
              />
            </div>

            <table className="lab-table">
              <thead>
                <tr>
                  <th>目标网络</th>
                  <th>掩码</th>
                  <th>下一跳</th>
                  <th>出接口</th>
                  <th>Metric</th>
                </tr>
              </thead>
              <tbody>
                {initialTable.map((r) => {
                  const isBest = matchResult?.route.prefix === r.prefix
                  const m = r.mask.split('.').map(Number)
                  const parts = dest.split('.').map(Number)
                  const matches =
                    /^\d+\.\d+\.\d+\.\d+$/.test(dest) &&
                    parts.every((p, i) => (p & m[i]) === (parts[i] & m[i]))
                  return (
                    <tr
                      key={r.prefix}
                      className={
                        isBest
                          ? 'lab-hl on'
                          : matches
                          ? 'lab-hl'
                          : 'lab-hl dim'
                      }
                    >
                      <td>
                        <code>{r.prefix}</code>
                      </td>
                      <td>
                        <code>{r.mask}</code>
                      </td>
                      <td>{r.nextHop}</td>
                      <td>{r.interface}</td>
                      <td>{r.metric}</td>
                    </tr>
                  )
                })}
              </tbody>
            </table>

            {matchResult && (
              <div className="lab-note ok" style={{ marginTop: '0.75rem' }}>
                目标 <code>{dest}</code> 匹配到 <code>{matchResult.route.prefix}</code>（/{matchResult.cidr}，
                最长前缀），出接口 <b>{matchResult.route.interface}</b>，下一跳 <b>{matchResult.route.nextHop}</b>。
              </div>
            )}
          </div>

          <div>
            <InfoPanel title="最长前缀匹配" tone="blue">
              路由器把目标 IP 和路由表每一行的掩码做按位与运算，结果等于网络地址就算「匹配」。
              <br />
              匹配上的多条里，<b>掩码 1 的个数最多</b>的那条被选中。
            </InfoPanel>

            <div className="lab-mini-card" style={{ marginTop: '0.85rem' }}>
              <h4>前缀长度速查</h4>
              <table className="lab-table" style={{ marginTop: '0.5rem' }}>
                <thead>
                  <tr>
                    <th>前缀</th>
                    <th>匹配范围</th>
                  </tr>
                </thead>
                <tbody>
                  {[
                    ['/8', '16,777,216 个地址'],
                    ['/16', '65,536 个地址'],
                    ['/24', '256 个地址'],
                    ['/30', '4 个地址']
                  ].map((r) => (
                    <tr key={r[0]}>
                      <td>
                        <code>{r[0]}</code>
                      </td>
                      <td>{r[1]}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>

        <div className="lab-demo-block">
          <h4 className="lab-card-title" style={{ fontSize: '1rem' }}>
            <Play size={16} />
            转发过程演示
          </h4>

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
              state: n.id === step.from ? 'sending' : n.id === step.to ? 'receiving' : 'idle'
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

          <AnimatePresence mode="wait">
            <motion.div
              key={machine.index}
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -12 }}
              className="lab-demo-explain"
            >
              <h4 className="seq-step-title" style={{ marginTop: 0 }}>
                {step.title}
              </h4>
              <p className="seq-step-detail">{step.detail}</p>
              {step.answer && (
                <div className="seq-answer">
                  <span>转发结果：</span>
                  <b>{step.answer}</b>
                </div>
              )}
              <InfoPanel title="为什么重要" tone={step.tone || 'blue'}>
                {step.hint}
              </InfoPanel>
            </motion.div>
          </AnimatePresence>
        </div>
      </section>
    </LabLayout>
  )
}
