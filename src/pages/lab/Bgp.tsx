import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Router, Globe } from 'lucide-react'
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
    title: '① BGP 是怎么建立邻居的',
    detail:
      '两个 BGP 路由器用 TCP 179 建立会话，然后互相交换 Open 报文交换 AS 号、Router ID 等参数，协商完成后进入 Established。',
    from: 'r1',
    to: 'r2',
    label: 'Open / Keepalive',
    hint: 'BGP 跑在 TCP 之上，所以 BGP 邻居不需要直连，只要三层可达即可（这是 eBGP 的常见误解）。',
    tone: 'blue'
  },
  {
    title: '② 交换路由信息：Update 报文',
    detail:
      '邻居建立后，双方把自己 BGP 路由表里的路由通告给对方。每条路由携带路径属性（Path Attributes）。',
    from: 'r1',
    to: 'r2',
    label: 'Update: 10.1.0.0/16',
    hint: 'BGP 通告的是「网络前缀 + 一串属性」，属性决定了这条路由的优劣。',
    tone: 'purple'
  },
  {
    title: '③ 选路规则：先比 Local Preference',
    detail:
      '收到多条到同一目的地的路由时，BGP 按固定顺序比较。第一步比 Local Preference（大者优），这是本地策略，影响范围只在本站 AS 内。',
    from: 'r2',
    to: 'r2',
    label: 'Local Pref: 200 vs 100',
    answer: '选择 Local Pref=200 的路径',
    hint: 'Local Preference 是「本地偏好」，同 AS 内用 MED 前，Local Preference 优先级更高。',
    tone: 'amber'
  },
  {
    title: '④ 再比 AS-Path（长度短者优）',
    detail:
      'Local Preference 相同时比 AS-Path。经过的 AS 越少越优，这是 BGP 防环的核心：自己的 AS 号不会出现在收到的 AS-Path 里。',
    from: 'r2',
    to: 'r2',
    label: 'AS-Path: 65001 65002 vs 65001 65003 65004',
    answer: '选择 AS-Path 更短的路径',
    hint: 'AS-Path 短 = 路径短 = 离目的地近。链路状态协议靠度量值，BGP 靠这个。',
    tone: 'amber'
  },
  {
    title: '⑤ 再比 MED 和 Origin',
    detail:
      '继续比较 MED（多出口判别，只在同一 AS 的邻居间比较）、Origin（起源类型）、EBGP 优先于 IBGP。',
    from: 'r2',
    to: 'r2',
    label: 'MED / Origin',
    hint: 'MED 只能在同一 AS 的 eBGP 邻居间比较，这让同 AS 内不同出口的选择变得「不可预测」，这是 BGP 的经典坑。',
    tone: 'purple'
  },
  {
    title: '⑥ 最优路径确定，写入路由表',
    detail:
      '经过完整的 11 步选路流程，BGP 确定最优路由，将其放入 BGP 路由表，再根据 BGP 优先级（EBGP > IBGP > 本地）决定是否放进 IP 路由表。',
    from: 'r2',
    to: 'r1',
    label: '最优路径通告回 r1',
    answer: '最终选中：via AS65002',
    hint: '注意 BGP 选路是「选一条」，不像 ECMP 那样可以多选。',
    tone: 'green'
  },
  {
    title: '⑦ 路由黑洞是怎么来的',
    detail:
      '如果一条路由被通告给邻居，但本机并没有对应的转发路径（比如下一跳不可达），就会形成黑洞：流量被丢弃，且不会有 ICMP 通知。',
    from: 'r1',
    to: 'r1',
    label: '黑洞：静默丢包',
    hint: '解决方式：用 next-hop-self 改写下一跳、用 BGP 同步（sync）、或用 IGP 保障下一跳可达。',
    tone: 'red'
  },
  {
    title: '⑧ BFD 快速检测邻居故障',
    detail:
      'BGP 自身的 Keepalive 默认 60 秒（eBGP 180 秒），故障感知太慢。企业通常配 BFD 把检测时间降到亚秒级。',
    from: 'r1',
    to: 'r2',
    label: 'BFD 检测',
    answer: '故障检测：< 1 秒',
    hint: 'BFD 是单点机制：只要 BFD 会话断了，相关的 BGP 邻居立即被撤销。',
    tone: 'green'
  }
]

export default function Bgp() {
  const machine = useStepMachine<BaseStep>(steps)
  const step = machine.current
  const [blackhole, setBlackhole] = useState(false)

  const nodes: LabNode[] = [
    { id: 'r1', label: 'AS 65001', sub: 'R1 · ISP-A', x: 130, y: 130, kind: 'router', icon: <Router size={20} /> },
    { id: 'r2', label: 'AS 65002', sub: 'R2 · 企业边界', x: 390, y: 130, kind: 'router', icon: <Router size={20} /> },
    { id: 'r3', label: 'AS 65003', sub: 'R3 · ISP-B', x: 650, y: 130, kind: 'router', icon: <Router size={20} /> },
    { id: 'net', label: '目的网段', sub: '10.1.0.0/16', x: 390, y: 280, kind: 'cloud', icon: <Globe size={18} /> }
  ]

  const edges: LabEdge[] = [
    { id: 'e12', from: 'r1', to: 'r2', label: 'eBGP' },
    { id: 'e23', from: 'r2', to: 'r3', label: 'eBGP' },
    { id: 'e2n', from: 'r2', to: 'net' }
  ]

  return (
    <LabLayout
      lessonId="e-anim-bgp"
      level="advanced"
      title="动画实验：BGP 选路与路由黑洞"
      subtitle="BGP 是互联网的路由协议，也是企业多出口场景的核心。这一课把选路规则一步步走给你看。"
      oneLiner="BGP 选路由像比身高：先比 Local Preference，再比 AS-Path 长度，一路比下去选最优。"
      objectives={[
        '记住 BGP 选路的关键步骤与顺序',
        '理解 AS-Path 如何防环',
        '知道路由黑洞的成因与规避方法'
      ]}
      quiz={[
        {
          q: 'BGP 选路时，Local Preference 和 AS-Path 谁先比较？',
          options: ['AS-Path', 'Local Preference', 'MED', 'Origin'],
          answer: 1,
          explain: 'Local Preference 优先级最高（内部出口决策），其次才是 AS-Path。'
        },
        {
          q: 'AS-Path 的作用除了选路还有什么？',
          options: ['加密数据', '防环路', '压缩路由表', '负载均衡'],
          answer: 1,
          explain: '收到的路由里如果包含自己的 AS 号，说明存在环路，会被直接丢弃。'
        },
        {
          q: 'BGP 路由黑洞的典型表现是？',
          options: ['收到 ICMP 不可达', '流量被静默丢弃，没有任何提示', '路由表里没有路由', 'TCP 握手失败'],
          answer: 1,
          explain: '黑洞就是「静默丢包」，比明确的错误提示更难排查，所以要用 IGP 保障下一跳可达。'
        },
        {
          q: '为什么企业 BGP 通常用 eBGP 而不是 iBGP？',
          options: ['eBGP 更安全', '企业一般只有少数几个出口，iBGP 只在超大型多站点才需要', 'iBGP 不支持策略', 'eBGP 收敛更快'],
          answer: 1,
          explain: 'iBGP 需要全互联或路由反射器，复杂度高。普通企业用 eBGP 对接运营商就够了。'
        }
      ]}
      tips={[
        { title: '企业 BGP 没那么复杂', body: '主要就是对接运营商的 eBGP，加上本地策略（Local Preference 控制走哪家运营商）。' },
        { title: 'MED 的坑', body: 'MED 只在同一个 AS 的 eBGP 邻居间比较，导致同一 AS 内不同出口选择不同源站时会「抖动」。' },
        { title: 'BFD 配套', body: '企业做双出口时，一定要配 BFD。默认 180 秒的 Keepalive 意味着一次链路故障会黑洞三分钟。' }
      ]}
    >
      <section className="lab-card">
        <h3 className="lab-card-title">BGP 邻居建立与选路</h3>

        <div className="lab-toolbar">
          <button
            className={`btn ${blackhole ? 'btn-primary' : ''}`}
            onClick={() => setBlackhole(!blackhole)}
          >
            {blackhole ? '✅ 恢复路由' : '⚠️ 模拟路由黑洞'}
          </button>
          {blackhole && (
            <span className="lab-note danger">目的网段不可达，流量被静默丢弃（无 ICMP 通知）</span>
          )}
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
              blackhole && n.id === 'net'
                ? 'error'
                : n.id === step.from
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
              color={blackhole ? '#ef4444' : '#3b82f6'}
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
                {step.answer && (
                  <div className="seq-answer">
                    <span>选路结果：</span>
                    <b>{step.answer}</b>
                  </div>
                )}
                <InfoPanel title="为什么重要" tone={step.tone || 'blue'}>
                  {step.hint}
                </InfoPanel>
              </motion.div>
            </AnimatePresence>
          </div>

          <div>
            <div className="lab-mini-card">
              <h4>BGP 选路顺序（前 5 步）</h4>
              <table className="lab-table" style={{ marginTop: '0.5rem' }}>
                <thead>
                  <tr>
                    <th>顺序</th>
                    <th>属性</th>
                    <th>规则</th>
                  </tr>
                </thead>
                <tbody>
                  {[
                    ['1', 'Local Preference', '大者优'],
                    ['2', '本地起源', '本机产生优先'],
                    ['3', 'AS-Path', '短者优'],
                    ['4', 'Origin', 'IGP < EGP < Incomplete'],
                    ['5', 'MED', '小者优（仅同 AS eBGP）']
                  ].map((r) => (
                    <tr key={r[0]}>
                      <td>{r[0]}</td>
                      <td>
                        <b>{r[1]}</b>
                      </td>
                      <td>{r[2]}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div className="lab-mini-card" style={{ marginTop: '0.75rem' }}>
              <h4>企业 BGP 核心技能</h4>
              <ul style={{ fontSize: '0.84rem', color: 'var(--text-light)', paddingLeft: '1.1rem', marginTop: '0.4rem', lineHeight: '1.9' }}>
                <li>Local Preference 控制主备出口</li>
                <li>route-policy / prefix-list 做路由过滤</li>
                <li>default-route originate 发布默认路由</li>
                <li>聚合路由时慎用 aggregate（注意 detail-suppressed）</li>
              </ul>
            </div>
          </div>
        </div>
      </section>
    </LabLayout>
  )
}
