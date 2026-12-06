import { motion, AnimatePresence } from 'framer-motion'
import { Monitor, Server, Router } from 'lucide-react'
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
    title: '① 主机想发数据，但不知道对方 MAC',
    detail:
      'PC 想把数据发给默认网关 192.168.1.1。它知道对方的 IP，但以太网帧必须填目标 MAC 地址。查本机 ARP 缓存，没有。',
    from: 'pc',
    to: 'pc',
    label: '查 ARP 缓存：未命中',
    hint: 'MAC 地址只在同一二层网段内有效。跨网段通信时，PC 真正要找的是「默认网关的 MAC」。',
    tone: 'blue'
  },
  {
    title: '② 广播 ARP Request',
    detail:
      'PC 在网段内广播：「谁是 192.168.1.1？请告诉 192.168.1.10。」ARP Request 的目标 MAC 是全 F，这是二层广播。',
    from: 'pc',
    to: 'gw',
    label: 'ARP Request (广播)',
    hint: '广播域内所有设备都会收到这个帧，但只有 IP 匹配的设备才会响应。',
    tone: 'amber'
  },
  {
    title: '③ 其它主机收到，丢弃',
    detail:
      '同网段的其它 PC 收到广播，发现目标 IP 不是自己，直接丢弃。只有默认网关会处理。',
    from: 'pc',
    to: 'pc',
    label: '其它主机：忽略',
    hint: '这就是为什么 ARP 攻击在同网段内危害大：所有人都能收到广播，也就都有机会伪造应答。',
    tone: 'red'
  },
  {
    title: '④ 网关单播回复 ARP Reply',
    detail:
      '网关识别出自己的 IP，用单播回复自己的 MAC 地址：「192.168.1.1 在我这里是 00:0c:29:aa:bb:cc」。',
    from: 'gw',
    to: 'pc',
    label: 'ARP Reply (单播)',
    hint: 'ARP Reply 是单播的，只有发起请求的那台主机会处理，不会造成广播风暴。',
    tone: 'green'
  },
  {
    title: '⑤ PC 写入 ARP 缓存表',
    detail:
      'PC 把「192.168.1.1 → 00:0c:29:aa:bb:cc」写进 ARP 缓存，之后发往这个网段的数据就不需要再广播了。',
    from: 'pc',
    to: 'pc',
    label: 'ARP 缓存更新',
    answer: '192.168.1.1 → 00:0c:29:aa:bb:cc',
    hint: 'ARP 缓存有超时时间（Windows 通常 2 分钟），超时后会重新发起 ARP。',
    tone: 'purple'
  },
  {
    title: '⑥ 封装数据帧并发送',
    detail:
      '现在 PC 拿到了网关的 MAC，终于可以封装以太网帧了。帧的目标 MAC 是网关，IP 头里的目标 IP 仍然是最终服务器。',
    from: 'pc',
    to: 'gw',
    label: '数据帧',
    hint: '关键区分：IP 头里的目标 IP 全程不变（指向最终服务器），而帧的目标 MAC 每跳都会变（指向下一跳）。',
    tone: 'green'
  }
]

export default function Arp() {
  const machine = useStepMachine<BaseStep>(steps)
  const step = machine.current

  const nodes: LabNode[] = [
    { id: 'pc', label: 'PC-10', sub: '192.168.1.10', x: 130, y: 170, kind: 'host', icon: <Monitor size={20} /> },
    { id: 'pc2', label: 'PC-20', sub: '192.168.1.20', x: 130, y: 300, kind: 'host', icon: <Monitor size={20} /> },
    { id: 'gw', label: '默认网关', sub: '192.168.1.1', x: 460, y: 170, kind: 'router', icon: <Router size={20} /> },
    { id: 'srv', label: '服务器', sub: '93.184.216.34', x: 690, y: 300, kind: 'server', icon: <Server size={20} /> }
  ]

  const edges: LabEdge[] = [
    { id: 'e12', from: 'pc', to: 'pc2' },
    { id: 'e1g', from: 'pc', to: 'gw' },
    { id: 'e2g', from: 'pc2', to: 'gw' },
    { id: 'e1s', from: 'gw', to: 'srv' }
  ]

  const showCache = machine.index >= 4

  return (
    <LabLayout
      lessonId="b-anim-arp"
      level="beginner"
      title="动画实验：ARP 是怎么找到 MAC 的"
      subtitle="你可能从没听过 ARP，但每次打开网页它都在你电脑里悄悄跑。这一课把它完整演出来。"
      oneLiner="ARP 是一本「IP 地址查 MAC 地址」的动态电话簿，查一次就缓存起来一段时间。"
      objectives={[
        '理解 ARP Request / Reply 的广播与单播',
        '知道 ARP 缓存的作用与超时机制',
        '分清「IP 目标地址」和「MAC 目标地址」的区别'
      ]}
      quiz={[
        {
          q: 'ARP Request 是什么形式发出的？',
          options: ['单播', '广播', '组播', '任播'],
          answer: 1,
          explain: 'ARP Request 是二层广播，目标 MAC 为 FF:FF:FF:FF:FF:FF，因为此时还不知道对方在哪。'
        },
        {
          q: 'ARP Reply 是什么形式？',
          options: ['广播', '组播', '单播', '不发送'],
          answer: 2,
          explain: 'ARP Reply 单播发给请求方，避免造成广播风暴。'
        },
        {
          q: 'PC 要访问不在本网段的服务器时，ARP 解析的是谁？',
          options: ['最终服务器', '默认网关', 'DNS 服务器', '广播地址'],
          answer: 1,
          explain: '解析默认网关的 MAC。IP 头里的目标仍是最终服务器，帧的目标 MAC 是网关。'
        },
        {
          q: 'ARP 缓存的作用是？',
          options: ['加密 ARP 报文', '避免重复广播查询，节省带宽', '备份路由表', '记录 DNS 记录'],
          answer: 1,
          explain: '缓存命中时直接用旧 MAC，不再发起广播查询。'
        }
      ]}
      tips={[
        { title: 'ARP 欺骗怎么发生的', body: '攻击者持续发伪造的 ARP Reply，让网关的 MAC 指向自己，就能做中间人。防御靠 DHCP Snooping + 动态 ARP 检测 + 端口安全。' },
        { title: '抓包看 ARP', body: 'Wireshark 过滤 arp，就能看到完整的请求与应答。' },
        { title: '免费 ARP', body: 'ARP 协议还有一种 gratuitous ARP，设备用它来宣告自己的 IP（常用于检测 IP 冲突和更新网关缓存）。' }
      ]}
    >
      <section className="lab-card">
        <div className="lab-card-title">ARP 解析过程</div>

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
              (e.from === step.to && e.to === step.from),
            dashed: step.label?.includes('广播')
          }))}
          width={760}
          height={340}
        >
          {step.from !== step.to && (
            <FlyingPacket
              key={machine.index}
              from={nodes.find((n) => n.id === step.from)!}
              to={nodes.find((n) => n.id === step.to)!}
              label={step.label ?? ''}
              color={step.label?.includes('广播') ? '#f59e0b' : '#3b82f6'}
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
                    <span>ARP 缓存：</span>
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
              <h4>本机 ARP 缓存表</h4>
              <table className="lab-table" style={{ marginTop: '0.5rem' }}>
                <thead>
                  <tr>
                    <th>IP 地址</th>
                    <th>MAC 地址</th>
                    <th>类型</th>
                  </tr>
                </thead>
                <tbody>
                  <tr>
                    <td>
                      <code>192.168.1.10</code>
                    </td>
                    <td>
                      <code>AA:BB:CC:DD:EE:FF</code>
                    </td>
                    <td>本机</td>
                  </tr>
                  {showCache ? (
                    <tr className="lab-hl on">
                      <td>
                        <code>192.168.1.1</code>
                      </td>
                      <td>
                        <code>00:0c:29:aa:bb:cc</code>
                      </td>
                      <td>动态</td>
                    </tr>
                  ) : (
                    <tr className="lab-hl dim">
                      <td colSpan={3}>（空）</td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>

            <div className="lab-mini-card" style={{ marginTop: '0.75rem' }}>
              <h4>IP 目标 vs MAC 目标</h4>
              <p style={{ marginTop: '0.4rem' }}>
                访问 <code>93.184.216.34</code>（公网服务器）时：
              </p>
              <ul style={{ fontSize: '0.84rem', color: 'var(--text-light)', paddingLeft: '1.1rem', marginTop: '0.4rem' }}>
                <li>IP 头目标：<b>93.184.216.34</b>（全程不变）</li>
                <li>帧目标 MAC：<b>默认网关的 MAC</b>（每跳变化）</li>
              </ul>
            </div>
          </div>
        </div>
      </section>
    </LabLayout>
  )
}
