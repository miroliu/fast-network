import { motion, AnimatePresence } from 'framer-motion'
import { Cloud, Server, Monitor, Globe } from 'lucide-react'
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
    title: '① 什么是 VPC',
    detail:
      'VPC（Virtual Private Cloud）是你在云上划出的一块独立虚拟网络空间。它有自己的路由表、安全组，完全和你自己的物理网络隔离。',
    from: 'vpc',
    to: 'vpc',
    label: 'VPC 边界',
    hint: 'VPC 的 CIDR 块之间不能重叠——所有 VPC 的地址规划必须全局唯一，否则无法互联。',
    tone: 'blue'
  },
  {
    title: '② 为什么 VPC 内不能用 169.254.0.0/16',
    detail:
      '169.254.0.0/16 是链路本地地址（Link-Local），用于设备在没有正式地址时自我通信。AWS 保留了这个段，云平台内不能用。',
    from: 'vpc',
    to: 'vpc',
    label: '保留段',
    hint: '169.254.0.0/16 相当于云平台的「内部保留区」，规划 VPC 时要避开。',
    tone: 'amber'
  },
  {
    title: '③ 划分子网：公有子网 vs 私有子网',
    detail:
      '一个 VPC 内再划分多个子网。公有子网直接绑定公网 IP（对外可达），私有子网只能通过 NAT 网关出网。',
    from: 'pub',
    to: 'priv',
    label: '子网划分',
    hint: '数据库、后台服务必须放私有子网。只有入口网关需要暴露在公网。',
    tone: 'purple'
  },
  {
    title: '④ 实例在私有子网，只有内网 IP',
    detail:
      '私有子网里的 ECS 实例只有私有 IP（如 10.0.1.20），外部无法直接访问。',
    from: 'priv',
    to: 'priv',
    label: 'IP: 10.0.1.20',
    hint: '这是安全的基本盘：业务系统不暴露在公网。',
    tone: 'green'
  },
  {
    title: '⑤ 出网走 NAT 网关',
    detail:
      '实例要访问公网（比如调外部 API），流量先到路由表的默认路由，再由 NAT 网关做地址转换后出网。',
    from: 'priv',
    to: 'nat',
    label: 'NAT 网关',
    hint: 'NAT 网关是有公网 IP 的实例（费用较高）。用 NAT 网关比给每台实例绑 EIP 便宜得多。',
    tone: 'amber'
  },
  {
    title: '⑥ 入站：公网子网 + 弹性 IP',
    detail:
      '外部用户访问网站：流量到 VPC 边界，路由表把公网 IP 指向 NAT 网关上的 EIP，再 DNAT 到私有子网里的负载均衡器和后端。',
    from: 'nat',
    to: 'app',
    label: 'DNAT 到内网服务',
    hint: '弹性 IP（EIP）是可独立申请和保留的公网 IP，会话中断后还能保留，方便运维。',
    tone: 'green'
  },
  {
    title: '⑦ 安全组做最后一道防线',
    detail:
      '安全组是有状态的（出方向自动放行入方向的响应），按实例生效。默认拒绝所有入站，除非显式放行 80/443。',
    from: 'app',
    to: 'app',
    label: '安全组过滤',
    hint: '安全组 = 有状态 + 实例级；网络 ACL = 无状态 + 子网级。两者通常配合使用。',
    tone: 'purple'
  }
]

export default function Vpc() {
  const machine = useStepMachine<BaseStep>(steps)
  const step = machine.current

  const nodes: LabNode[] = [
    { id: 'vpc', label: 'VPC 10.0.0.0/16', sub: 'CIDR 块', x: 380, y: 175, kind: 'cloud', icon: <Cloud size={20} /> },
    { id: 'pub', label: '公有子网', sub: '10.0.1.0/24', x: 200, y: 90, kind: 'cloud', icon: <Globe size={18} /> },
    { id: 'priv', label: '私有子网', sub: '10.0.2.0/24', x: 200, y: 265, kind: 'cloud', icon: <Server size={18} /> },
    { id: 'nat', label: 'NAT 网关', sub: '带 EIP', x: 560, y: 90, kind: 'server', icon: <Server size={18} /> },
    { id: 'app', label: '应用实例', sub: '10.0.2.20', x: 560, y: 265, kind: 'host', icon: <Monitor size={18} /> }
  ]

  const edges: LabEdge[] = [
    { id: 'e1', from: 'pub', to: 'vpc' },
    { id: 'e2', from: 'priv', to: 'vpc' },
    { id: 'e3', from: 'vpc', to: 'nat' },
    { id: 'e4', from: 'vpc', to: 'app' }
  ]

  return (
    <LabLayout
      lessonId="e-anim-vpc"
      level="advanced"
      title="动画实验：VPC 与子网的设计"
      subtitle="云网络的核心是「先规划 CIDR，再设计进出流量」。这一课用最通用的模型讲清所有云平台的 VPC 概念。"
      oneLiner="VPC 是一块独立地址空间，里面分公有/私有子网，进出流量分别由路由表、安全组和 NAT 网关把控。"
      objectives={[
        '理解 VPC、子网、路由表的关系',
        '分清公有子网与私有子网的用途',
        '掌握安全组与网络 ACL 的配合方式'
      ]}
      quiz={[
        {
          q: '为什么 VPC 内不能使用 169.254.0.0/16？',
          options: ['它太老了', '这是链路本地保留段，云平台内部占用', '它不能路由', '它只能用于 IPv6'],
          answer: 1,
          explain: '链路本地地址用于无正式地址时的自我通信，云平台保留了这个段。'
        },
        {
          q: '数据库实例应该放在哪个子网？',
          options: ['公有子网', '私有子网', '随便', 'NAT 网关子网'],
          answer: 1,
          explain: '数据库绝不能暴露公网。私有子网通过 NAT 网关出网，入站只能经指定服务。'
        },
        {
          q: '安全组与网络 ACL 的核心差别是？',
          options: ['安全组更快', '安全组有状态、网络 ACL 无状态', '安全组支持更多协议', '没有差别'],
          answer: 1,
          explain: '有状态意味着出方向允许的响应会自动放行入方向，无状态则要双向都写规则。'
        },
        {
          q: 'NAT 网关的主要作用是？',
          options: ['提供公网入口', '让私有子网实例能出网访问互联网', '加速内网流量', '负载均衡'],
          answer: 1,
          explain: '出网靠 NAT 网关（源地址转换）；入网靠 EIP + 负载均衡（目的地址转换）。'
        }
      ]}
      tips={[
        { title: 'CIDR 规划原则', body: '给未来留空间：每个 VPC/子网之间留出可扩展的间隔，避免后续无法扩容。' },
        { title: '跨云也要规划', body: '多云环境下各云 VPC 的 CIDR 不能重叠，否则专线/对等互联会冲突。' },
        { title: '成本意识', body: 'NAT 网关按小时计费并处理流量费。EIP 也收费。设计时优先走对等连接而非全 NAT。' }
      ]}
    >
      <section className="lab-card">
        <h3 className="lab-card-title">VPC 结构与流量走向</h3>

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
              <h4>各云平台对应概念</h4>
              <table className="lab-table" style={{ marginTop: '0.5rem' }}>
                <thead>
                  <tr>
                    <th>能力</th>
                    <th>AWS</th>
                    <th>阿里云</th>
                    <th>Azure</th>
                  </tr>
                </thead>
                <tbody>
                  {[
                    ['VPC', 'VPC', 'VPC', 'VNet'],
                    ['多VPC互联', 'Transit Gateway', 'CEN', '对等连接 / Hub'],
                    ['云专线', 'Direct Connect', '高速通道', 'ExpressRoute'],
                    ['NAT', 'NAT Gateway', 'NAT 网关', 'NAT Gateway']
                  ].map((r) => (
                    <tr key={r[0]}>
                      <td>
                        <b>{r[0]}</b>
                      </td>
                      <td>{r[1]}</td>
                      <td>{r[2]}</td>
                      <td>{r[3]}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div className="lab-mini-card" style={{ marginTop: '0.75rem' }}>
              <h4>出入流量对照</h4>
              <ul style={{ fontSize: '0.84rem', color: 'var(--text-light)', paddingLeft: '1.1rem', marginTop: '0.4rem', lineHeight: '1.9' }}>
                <li>
                  <b>出网</b>：私有子网 → 路由表默认路由 → NAT 网关 → 互联网
                </li>
                <li>
                  <b>入站</b>：互联网 → 边界 → EIP / 负载均衡 → 私有子网
                </li>
                <li>
                  <b>东西向</b>：安全组 + 网络 ACL 双重过滤
                </li>
              </ul>
            </div>
          </div>
        </div>
      </section>
    </LabLayout>
  )
}
