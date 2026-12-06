import { motion, AnimatePresence } from 'framer-motion'
import { Router, Globe, Monitor } from 'lucide-react'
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
    title: '① 内网主机想访问公网服务器',
    detail:
      'PC 的 IP 是 192.168.1.10（私有地址），目标是 93.184.216.34（公网地址）。私有地址在公网不可路由，所以必须转换。',
    from: 'pc',
    to: 'gw',
    label: '源 192.168.1.10',
    hint: '私有地址段：10.0.0.0/8、172.16.0.0/12、192.168.0.0/16。运营商不会转发它们。',
    tone: 'blue'
  },
  {
    title: '② 路由判断需要 NAT',
    detail:
      '路由器发现目标是公网地址、源是私有地址（地址不匹配），于是查 NAT 策略。配置了源 NAT 就转换，不配就丢弃。',
    from: 'gw',
    to: 'gw',
    label: '匹配 NAT 策略',
    hint: 'NAT 策略一般按「区域 + 源地址段 + 目的地址段」匹配。设计时要注意顺序。',
    tone: 'amber'
  },
  {
    title: '③ 源地址转换：换成公网地址',
    detail:
      '路由器的出接口有一个公网地址 203.0.113.5。NAT 把源地址换成它，并记录一条映射：192.168.1.10:50000 → 203.0.113.5:50000。',
    from: 'gw',
    to: 'internet',
    label: '源变为 203.0.113.5',
    answer: '192.168.1.10:50000 → 203.0.113.5:50000',
    hint: '端口号保持不变时叫「一对一 NAT」；端口被改写时叫 PAT（端口地址转换），家用路由器就是 PAT。',
    tone: 'green'
  },
  {
    title: '④ 服务器回包到公网地址',
    detail:
      '服务器不知道内网主机存在，它看到的来源是 203.0.113.5，于是把回应发回给这个公网地址。',
    from: 'internet',
    to: 'gw',
    label: '回包 → 203.0.113.5',
    hint: '公网侧的报文完全正常，内网地址从未出现在公网上。',
    tone: 'purple'
  },
  {
    title: '⑤ 路由器反查 NAT 表，还原内网地址',
    detail:
      '路由器查自己的 NAT 映射表，找到 203.0.113.5:50000 对应 192.168.1.10:50000，把目标地址改回来，转发给内网主机。',
    from: 'gw',
    to: 'pc',
    label: '还原目标为 192.168.1.10',
    hint: 'NAT 表是有状态的：它记录了双向的映射关系，所以能把回来的包「翻译」回去。',
    tone: 'green'
  },
  {
    title: '⑥ 内网主机收到原始数据',
    detail:
      'PC 收到目的地址是 192.168.1.10 的报文，检查源地址是 93.184.216.34，通信完成。对内网主机来说，NAT 完全透明。',
    from: 'pc',
    to: 'pc',
    label: '通信完成',
    hint: 'NAT 解决了 IPv4 地址枯竭问题，但也破坏了端到端透明性，防火墙和 IPS 难以检查内网流量。',
    tone: 'purple'
  }
]

export default function Nat() {
  const machine = useStepMachine<BaseStep>(steps)
  const step = machine.current

  const nodes: LabNode[] = [
    { id: 'pc', label: '内网主机', sub: '192.168.1.10', x: 110, y: 180, kind: 'host', icon: <Monitor size={20} /> },
    { id: 'gw', label: 'NAT 网关', sub: '内网 192.168.1.1\n外网 203.0.113.5', x: 380, y: 180, kind: 'router', icon: <Router size={20} /> },
    { id: 'internet', label: '互联网', sub: '公网服务器', x: 650, y: 180, kind: 'cloud', icon: <Globe size={20} /> }
  ]

  const edges: LabEdge[] = [
    { id: 'e1', from: 'pc', to: 'gw', label: '内网' },
    { id: 'e2', from: 'gw', to: 'internet', label: '公网' }
  ]

  const natTable = [
    {
      proto: 'TCP',
      inside: '192.168.1.10:50000',
      outside: '203.0.113.5:50000',
      active: machine.index >= 2
    },
    {
      proto: 'UDP',
      inside: '192.168.1.20:52000',
      outside: '203.0.113.5:52000',
      active: false
    }
  ]

  return (
    <LabLayout
      lessonId="i-anim-nat"
      level="intermediate"
      title="动画实验：NAT 地址转换全过程"
      subtitle="为什么家里用路由器就能上网？这一课把 NAT 的翻译与反翻译全过程演给你看。"
      oneLiner="NAT 就是给内网主机「借」一个公网身份出门，回来时再凭表把它还原回去。"
      objectives={[
        '理解 NAT 的转换与反转换过程',
        '分清源 NAT、目的 NAT 与 PAT',
        '知道 NAT 的优缺点'
      ]}
      quiz={[
        {
          q: 'NAT 转换发生在报文离开内网时，转换的是什么地址？',
          options: ['目的地址', '源地址', 'MAC 地址', '端口号（仅目的 NAT）'],
          answer: 1,
          explain: '源 NAT 把私有源地址换成公网地址；目的 NAT 则相反（Server Map）。'
        },
        {
          q: '家用路由器的 NAT 通常用的是什么方式？',
          options: ['一对一 NAT', 'PAT（端口地址转换）', '静态 NAT', '不转换'],
          answer: 1,
          explain: 'PAT 通过改写端口号，让成百上千的内网主机共用一个公网地址。'
        },
        {
          q: 'NAT 表项为什么要记录协议和端口号？',
          options: ['为了加密', '为了区分不同会话，能准确反查回内网主机', '为了统计流量', '没有意义'],
          answer: 1,
          explain: '多个内网主机可能用同一个端口连到同一台外部服务器，端口是区分会话的关键。'
        },
        {
          q: 'NAT 的主要缺点是？',
          options: ['速度慢', '破坏端到端透明性，防火墙难以检查内网流量', '不能节省地址', '无法穿越'],
          answer: 1,
          explain: '内网真实地址被隐藏，中间设备无法基于内网地址做安全检查。这也是零信任兴起的原因之一。'
        }
      ]}
      tips={[
        { title: 'NAT 不等于防火墙', body: 'NAT 只改地址不做安全判断。防火墙是独立功能，虽然很多设备把两者集成在一起。' },
        { title: '为什么有些网站打不开', body: '对称 NAT 会破坏 FTP 主动模式、P2P 和某些 VPN，因为外部无法主动回连内网端口。' },
        { title: 'CGNAT', body: '运营商给家用用户分配的也是私有地址，再做一层 NAT 叫 CGNAT，导致端口更紧张。' }
      ]}
    >
      <section className="lab-card">
        <h3 className="lab-card-title">NAT 转换过程</h3>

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
              color={machine.index >= 2 && machine.index <= 4 ? '#10b981' : '#3b82f6'}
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
                    <span>NAT 映射：</span>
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
              <h4>NAT 映射表</h4>
              <table className="lab-table" style={{ marginTop: '0.5rem' }}>
                <thead>
                  <tr>
                    <th>协议</th>
                    <th>内网地址</th>
                    <th>公网地址</th>
                  </tr>
                </thead>
                <tbody>
                  {natTable.map((n) => (
                    <tr key={n.proto} className={n.active ? 'lab-hl on' : 'lab-hl dim'}>
                      <td>{n.proto}</td>
                      <td>
                        <code>{n.inside}</code>
                      </td>
                      <td>
                        <code>{n.outside}</code>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div className="lab-mini-card" style={{ marginTop: '0.75rem' }}>
              <h4>三类 NAT</h4>
              <ul style={{ fontSize: '0.84rem', color: 'var(--text-light)', paddingLeft: '1.1rem', marginTop: '0.4rem', lineHeight: '1.9' }}>
                <li>
                  <b>静态 NAT</b>：一对一固定映射，给对外服务器用
                </li>
                <li>
                  <b>动态 NAT</b>：从地址池随机取一个公网地址
                </li>
                <li>
                  <b>PAT</b>：改写端口号，一对多（家用路由器）
                </li>
              </ul>
            </div>
          </div>
        </div>
      </section>
    </LabLayout>
  )
}
