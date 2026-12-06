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
    title: '① Access 端口：帧不带标签',
    detail:
      'PC 接入交换机的端口是 Access 口。帧进入时是「裸」的以太网帧，交换机根据配置直接把 VLAN 剥掉。',
    from: 'pc1',
    to: 'sw1',
    label: '裸帧',
    hint: 'Access 口属于且只属于一个 VLAN。PC 永远不知道自己处在 VLAN 里。',
    tone: 'blue'
  },
  {
    title: '② Trunk 端口：出方向加标签',
    detail:
      '交换机之间的互联是 Trunk 口。帧从 Trunk 口出去时，会被加上 802.1Q 标签，里面装着 VLAN ID 和 PCP 优先级。',
    from: 'sw1',
    to: 'sw2',
    label: '802.1Q Tag',
    answer: 'Tag: TPID 0x8100 | VID 10 | PCP 3',
    hint: '802.1Q 帧头在原以太网帧的 MAC 地址之后插入 4 个字节：TPID(2) + TCI(2)。',
    tone: 'purple'
  },
  {
    title: '③ Trunk 允许多个 VLAN 通过',
    detail:
      '一个 Trunk 端口可以承载多个 VLAN。交换机维护一张「允许 VLAN 列表」，只有列表里的 VLAN 才被放行。',
    from: 'sw1',
    to: 'sw2',
    label: 'VLAN 10,20,30',
    hint: '这就是 VLAN 修剪（Pruning）的思路：把不用的 VLAN 从 Trunk 上摘掉，减少广播流量。',
    tone: 'amber'
  },
  {
    title: '④ Native VLAN：唯一不打标签的 VLAN',
    detail:
      'Trunk 上有一个特殊 VLAN（Native VLAN，默认 VLAN 1），它的帧出 Trunk 时不��� 802.1Q 标签。接收方收到没标签的帧时，就认为它属于 Native VLAN。',
    from: 'sw2',
    to: 'sw1',
    label: '无标签帧',
    answer: 'Native VLAN = 1（默认）',
    hint: '两端交换机的 Native VLAN 必须一致，否则会出现 VLAN 跳跃安全问题——攻击者可用错标签帧绕过 ACL。',
    tone: 'red'
  },
  {
    title: '⑤ 帧抵达目标 VLAN 的 Access 口',
    detail:
      '交换机收到带 VLAN 20 标签的帧，查表发现目标 MAC 在 VLAN 20 的某个 Access 口上，于是剥掉标签从该口发出。',
    from: 'sw2',
    to: 'pc2',
    label: '剥标签 → Access 口',
    hint: '剥标签发生在出方向。标签只在 Trunk 链路上存在，是「传输途中临时加的」。',
    tone: 'green'
  },
  {
    title: '⑥ 跨 VLAN 必须上三层',
    detail:
      '如果 VLAN 10 的 PC 想访问 VLAN 20 的 PC，因为两个 VLAN 是不同的广播域，交换机不能直接转发，必须把帧送到网关的三层接口重新路由。',
    from: 'sw2',
    to: 'gw',
    label: '路由',
    hint: '这也是为什么每个 VLAN 都配一个 VLANIF 接口——它是这个 VLAN 在三层世界的代表。',
    tone: 'purple'
  }
]

export default function VlanTrunk() {
  const machine = useStepMachine<BaseStep>(steps)
  const step = machine.current

  const nodes: LabNode[] = [
    { id: 'pc1', label: 'PC1', sub: 'VLAN 10', x: 100, y: 100, kind: 'host', icon: <Monitor size={20} /> },
    { id: 'sw1', label: 'SW1', sub: 'Access + Trunk', x: 350, y: 100, kind: 'switch', icon: <Server size={20} /> },
    { id: 'sw2', label: 'SW2', sub: 'Trunk + Access', x: 600, y: 100, kind: 'switch', icon: <Server size={20} /> },
    { id: 'pc2', label: 'PC2', sub: 'VLAN 20', x: 850, y: 100, kind: 'host', icon: <Monitor size={20} /> },
    { id: 'gw', label: '网关', sub: 'Vlanif 10/20', x: 600, y: 260, kind: 'router', icon: <Router size={20} /> }
  ]

  const edges: LabEdge[] = [
    { id: 'e1', from: 'pc1', to: 'sw1', label: 'Access' },
    { id: 'e2', from: 'sw1', to: 'sw2', label: 'Trunk' },
    { id: 'e3', from: 'sw2', to: 'pc2', label: 'Access' },
    { id: 'e4', from: 'sw2', to: 'gw' }
  ]

  return (
    <LabLayout
      lessonId="e-anim-vlan"
      level="advanced"
      title="动画实验：Trunk 链路上的 802.1Q 标签"
      subtitle="VLAN 是企业网络的基础设施。这一课把 802.1Q 标签的加与剥完整走一遍，看清标签在什么位置出现、什么位置消失。"
      oneLiner="Access 口进出的帧是裸的，Trunk 上才打标签——标签只在链路上临时存在。"
      objectives={[
        '理解 Access / Trunk 的行为差异',
        '知道 802.1Q 标签的结构与作用范围',
        '理解 Native VLAN 及其安全风险'
      ]}
      quiz={[
        {
          q: '802.1Q 标签通常出现在帧的哪个位置？',
          options: [
            'MAC 地址之前',
            '源 MAC 之后、目的 MAC 之后（即以太网帧类型字段位置）',
            'IP 头之后',
            'FCS 之后'
          ],
          answer: 1,
          explain: '标签插入在原以太网帧的 TPID 字段位置，长度 4 字节。原帧被拆成两段并重新计算 FCS。'
        },
        {
          q: 'Native VLAN 的作用是？',
          options: ['默认网关所在 VLAN', 'Trunk 上唯一不打标签的 VLAN', '管理 VLAN', '路由 VLAN'],
          answer: 1,
          explain: 'Native VLAN 的帧出 Trunk 时不带标签，接收方默认归属该 VLAN。'
        },
        {
          q: 'Native VLAN 不一致会导致什么问题？',
          options: ['丢包', 'VLAN 跳跃，绕过访问控制', '路由环路', 'DHCP 失败'],
          answer: 1,
          explain: '攻击者可用错标签帧欺骗交换机，绕过基于 VLAN 的 ACL。'
        },
        {
          q: '跨 VLAN 通信时帧要怎么走？',
          options: ['直接二层转发', '送到三层网关重新路由', '广播到所有 VLAN', '被丢弃'],
          answer: 1,
          explain: '不同 VLAN 是不同广播域，必须经三层接口路由。'
        }
      ]}
      tips={[
        { title: '抓包看标签', body: 'Wireshark 过滤 vlan，能直接看到 TPID=0x8100 和 VLAN ID。' },
        { title: 'Hybrid 端口', body: '华为/思科的 Hybrid 口可以同时打标签和不打标签，比 Trunk 更灵活但配置更复杂。' },
        { title: '配置要点', body: '生产环境记得统一两端 Native VLAN，并考虑用 VLAN pruning 收缩广播域。' }
      ]}
    >
      <section className="lab-card">
        <h3 className="lab-card-title">802.1Q 标签的加与剥</h3>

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
          steps={steps.map((s) => ({ title: s.title, desc: s.label ?? '' }))}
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
          width={900}
          height={340}
        >
          {step.from !== step.to && (
            <FlyingPacket
              key={machine.index}
              from={nodes.find((n) => n.id === step.from)!}
              to={nodes.find((n) => n.id === step.to)!}
              label={step.label ?? ''}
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
                    <span>要点：</span>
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
              <h4>802.1Q 标签结构（4 字节）</h4>
              <table className="lab-table" style={{ marginTop: '0.5rem' }}>
                <thead>
                  <tr>
                    <th>字段</th>
                    <th>长度</th>
                    <th>说明</th>
                  </tr>
                </thead>
                <tbody>
                  {[
                    ['TPID', '2 字节', '0x8100，标识这是 802.1Q 帧'],
                    ['PCP', '3 bit', '优先级 0-7，映射到 802.1p 队列'],
                    ['DEI', '1 bit', '丢弃标志（Congestion Notified）'],
                    ['VID', '12 bit', 'VLAN ID，范围 1-4094']
                  ].map((r) => (
                    <tr key={r[0]}>
                      <td>
                        <b>{r[0]}</b>
                      </td>
                      <td>{r[1]}</td>
                      <td>{r[2]}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div className="lab-mini-card" style={{ marginTop: '0.75rem' }}>
              <h4>端口类型对照</h4>
              <table className="lab-table" style={{ marginTop: '0.5rem' }}>
                <thead>
                  <tr>
                    <th>类型</th>
                    <th>打标签</th>
                    <th>承载 VLAN</th>
                    <th>用途</th>
                  </tr>
                </thead>
                <tbody>
                  {[
                    ['Access', '否', '1 个', '接终端'],
                    ['Trunk', '是（Native 除外）', '多个', '交换机互联'],
                    ['Hybrid', '可配置', '多个', '混合场景']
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
          </div>
        </div>
      </section>
    </LabLayout>
  )
}
