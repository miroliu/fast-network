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
    title: '① 交换机的 MAC 表是空的',
    detail:
      '交换机刚启动时对谁连在哪个端口一无所知。它只知道自己的 MAC 地址和每个端口的物理状态。',
    from: 'sw',
    to: 'sw',
    label: 'MAC 表：空',
    hint: '交换机是「二层设备」：它不关心 IP 地址，只认 MAC 地址。',
    tone: 'blue'
  },
  {
    title: '② PC1 发送帧给 PC2',
    detail:
      'PC1 发出一个目标 MAC 为 PC2 的以太网帧。帧进入交换机时，交换机会记录「源 MAC 来自哪个端口」——这就是自学习。',
    from: 'pc1',
    to: 'sw',
    label: '帧：PC1 → PC2',
    hint: '交换机只从帧的源地址学习。目的地址此时还不知道，所以会泛洪。',
    tone: 'amber'
  },
  {
    title: '③ 交换机学习到 PC1 的位置',
    detail:
      '交换机把 PC1 的 MAC 地址写进 MAC 地址表，并记录它连接的端口号 Gi0/1。',
    from: 'sw',
    to: 'pc1',
    label: '学习：PC1 → Gi0/1',
    answer: 'MAC 表新增 PC1',
    hint: 'MAC 表项有老化时间（默认 300 秒），超时自动删除。',
    tone: 'green'
  },
  {
    title: '④ 查表未命中，泛洪转发',
    detail:
      '交换机查表发现没有 PC2 的 MAC 记录（表是空的），于是把帧复制到除入端口外的所有端口。这就是未知单播泛洪。',
    from: 'sw',
    to: 'pc2',
    label: '泛洪（未知单播）',
    hint: '泛洪只发生在「目标未知」时。表里有记录后就会变成定向转发。',
    tone: 'amber'
  },
  {
    title: '⑤ PC2 回包，交换机学到 PC2',
    detail:
      'PC2 收到帧（因为它正是目标），回复一个帧给 PC1。这次交换机从源地址学到了 PC2 的位置。',
    from: 'pc2',
    to: 'sw',
    label: '帧：PC2 → PC1',
    hint: '现在 MAC 表里有 PC1 和 PC2 两条记录。',
    tone: 'green'
  },
  {
    title: '⑥ 再次访问：定向转发，不再泛洪',
    detail:
      'PC1 再次发帧给 PC2。这次交换机查表命中，直接从 Gi0/2 转发出去，不再打扰其它端口。这就是「学习 + 过滤 + 转发」。',
    from: 'sw',
    to: 'pc2',
    label: '定向转发',
    answer: '查表命中 → 单播',
    hint: '这三点就是交换机的全部工作。理解它，就理解了二层网络。',
    tone: 'purple'
  },
  {
    title: '⑦ 交换机自己也要转发',
    detail:
      '如果目标 MAC 是交换机自己的（管理地址），或者目标是广播/未知单播，帧就会被送到三层，由交换机的 VLANIF 接口处理。',
    from: 'sw',
    to: 'gw',
    label: '上送三层',
    hint: '跨 VLAN 通信必须经过三层，因为不同 VLAN 是不同的广播域。',
    tone: 'purple'
  }
]

export default function SwitchLearning() {
  const machine = useStepMachine<BaseStep>(steps)
  const step = machine.current

  const macTable = [
    { mac: '00-0c-29-aa-11-01', port: 'Gi0/1', learned: machine.index >= 2 },
    { mac: '00-0c-29-aa-11-02', port: 'Gi0/2', learned: machine.index >= 4 }
  ]

  const nodes: LabNode[] = [
    { id: 'pc1', label: 'PC1', sub: 'MAC ...01', x: 100, y: 110, kind: 'host', icon: <Monitor size={20} /> },
    { id: 'pc2', label: 'PC2', sub: 'MAC ...02', x: 100, y: 260, kind: 'host', icon: <Monitor size={20} /> },
    { id: 'sw', label: '交换机', sub: 'SW1', x: 400, y: 185, kind: 'switch', icon: <Server size={20} /> },
    { id: 'pc3', label: 'PC3', sub: 'MAC ...03', x: 680, y: 110, kind: 'host', icon: <Monitor size={20} /> },
    { id: 'gw', label: '三层接口', sub: 'Vlanif 10', x: 680, y: 260, kind: 'router', icon: <Router size={20} /> }
  ]

  const edges: LabEdge[] = [
    { id: 'e1', from: 'pc1', to: 'sw', label: 'Gi0/1' },
    { id: 'e2', from: 'pc2', to: 'sw', label: 'Gi0/2' },
    { id: 'e3', from: 'sw', to: 'pc3', label: 'Gi0/3' },
    { id: 'e4', from: 'sw', to: 'gw', label: 'Gi0/4' }
  ]

  const isFlood = machine.index === 3

  return (
    <LabLayout
      lessonId="b-anim-switch"
      level="beginner"
      title="动画实验：交换机如何学习 MAC 地址"
      subtitle="交换机的全部工作就是三件事：学习、过滤、转发。这一课让你亲眼看到 MAC 表是怎么自己长出来的。"
      oneLiner="交换机记下「谁的 MAC 在哪个口」，下次直接送过去；查不到才广播问一圈。"
      objectives={[
        '理解交换机自学习的机制',
        '分清定向转发与未知单播泛洪',
        '知道 MAC 表的老化时间与作用'
      ]}
      quiz={[
        {
          q: '交换机学习 MAC 地址时，看的是帧的哪个字段？',
          options: ['目的 MAC', '源 MAC', 'IP 头', '端口号'],
          answer: 1,
          explain: '从源地址学习：帧从哪个口进来，就把源 MAC 记到那个口。'
        },
        {
          q: 'MAC 表为空时，交换机收到未知单播帧会怎么做？',
          options: ['丢弃', '泛洪到所有其它端口', '交给路由模块', '回送发送方'],
          answer: 1,
          explain: '目标未知就泛洪，等目标回包时就能学到它的位置。'
        },
        {
          q: 'MAC 表项默认多久老化？',
          options: ['30 秒', '300 秒', '1800 秒', '永不过期'],
          answer: 1,
          explain: '通常默认 300 秒。老化机制让表能自动适应拓扑变化（设备被移走）。'
        },
        {
          q: '交换机转发一帧时，以下哪个不是它的工作？',
          options: ['学习源 MAC', '查表过滤', '修改 IP 头', '转发到目标端口'],
          answer: 2,
          explain: '修改 IP 头是三层路由器的活。交换机只在二层做 MAC 替换。'
        }
      ]}
      tips={[
        { title: '泛洪风暴', body: '如果 MAC 表一直学不到（比如环路），广播帧会不停泛洪占满带宽。STP 和风暴抑制就是为此而生。' },
        { title: 'MAC 地址漂移', body: '一个 MAC 同时出现在多个端口上，通常是环路或双网卡故障的信号。' },
        { title: 'VLAN 与 MAC 表', body: '每个 VLAN 都有独立的 MAC 表。所以跨 VLAN 通信必须上三层。' }
      ]}
    >
      <section className="lab-card">
        <h3 className="lab-card-title">MAC 地址自学习过程</h3>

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
            dashed: isFlood && e.id !== 'e1'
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
              color={isFlood ? '#f59e0b' : '#3b82f6'}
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
                    <span>结果：</span>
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
              <h4>MAC 地址表</h4>
              <table className="lab-table" style={{ marginTop: '0.5rem' }}>
                <thead>
                  <tr>
                    <th>MAC 地址</th>
                    <th>端口</th>
                    <th>状态</th>
                  </tr>
                </thead>
                <tbody>
                  {macTable.map((m) => (
                    <tr key={m.mac} className={m.learned ? 'lab-hl on' : 'lab-hl dim'}>
                      <td>
                        <code>{m.mac}</code>
                      </td>
                      <td>{m.learned ? m.port : '—'}</td>
                      <td>{m.learned ? '动态' : '未学习'}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div className="lab-mini-card" style={{ marginTop: '0.75rem' }}>
              <h4>交换机的三件事</h4>
              <ul style={{ fontSize: '0.85rem', color: 'var(--text-light)', paddingLeft: '1.1rem', marginTop: '0.4rem', lineHeight: '1.9' }}>
                <li>
                  <b>学习</b>：从源 MAC 学到端口
                </li>
                <li>
                  <b>过滤</b>：目标不在本地就丢弃
                </li>
                <li>
                  <b>转发</b>：按表送到目标端口
                </li>
              </ul>
            </div>
          </div>
        </div>
      </section>
    </LabLayout>
  )
}
