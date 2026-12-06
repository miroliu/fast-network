import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Monitor, Server, ArrowRight, Clock } from 'lucide-react'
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
    title: '客户端发起连接：SYN',
    detail:
      '客户端想访问服务器，先发一个 SYN 报文。它携带自己的初始序列号 ISN，相当于说「我要连你，我的第一个包编号是 x」。此时连接还没建立，只是提出了请求。',
    from: 'client',
    to: 'server',
    label: 'SYN',
    flags: ['SYN'],
    seq: 'x = 1000',
    ack: '—',
    hint: 'SYN 是「我要建立连接并同步序列号」的标志。为什么要三次而不是两次？因为双方必须都确认对方的初始序列号正确。',
    tone: 'blue'
  },
  {
    title: '服务器回应：SYN + ACK',
    detail:
      '服务器收到 SYN 后回复 SYN+ACK：既确认收到了客户端的序列号（ACK = x+1），又带上自己的初始序列号 y。意思是「我知道你从 1001 开始，同时我从 y 开始给你发」。',
    from: 'server',
    to: 'client',
    label: 'SYN+ACK',
    flags: ['SYN', 'ACK'],
    seq: 'y = 5000',
    ack: '1001',
    hint: '这一步同时做了两件事：确认客户端 + 同步服务器自己的序列号，所以才需要第三次握手。',
    tone: 'purple'
  },
  {
    title: '客户端确认：ACK',
    detail:
      '客户端回复 ACK，确认服务器的序列号（ACK = y+1）。至此双方都知道对方的起始序号，连接正式建立，可以开始传数据了。',
    from: 'client',
    to: 'server',
    label: 'ACK',
    flags: ['ACK'],
    seq: '1001',
    ack: '5001',
    hint: '第三次握手不可省略。省略的话，服务器无法确认客户端是否收到了自己的 SYN+ACK，也就无法确认客户端的起始序号。',
    tone: 'green'
  },
  {
    title: '连接建立，开始传输数据',
    detail:
      '握手完成后进入 Established 状态，客户端发送数据。序列号会随着每个字节递增，接收方按序号重组。',
    from: 'client',
    to: 'server',
    label: 'DATA',
    flags: ['ACK', 'PSH'],
    seq: '1001, 1002...',
    ack: '5001',
    hint: '序列号是按字节计数的，不是按包计数。每传 1 字节，seq 加 1。'
  },
  {
    title: '挥手第一段：客户端发 FIN',
    detail:
      '客户端数据发完了，发一个 FIN 表示「我没有更多数据要发了」。这是单向的关闭信号——客户端还可以收，但不再发。',
    from: 'client',
    to: 'server',
    label: 'FIN',
    flags: ['FIN', 'ACK'],
    seq: 'u',
    ack: '5001',
    hint: 'TCP 是全双工的，所以关闭需要两个方向各发一次 FIN。'
  },
  {
    title: '挥手第二段：服务器回 ACK',
    detail:
      '服务器回复 ACK，告知客户端「我知道你要关闭了」。但服务器可能还有数据没发完，所以此时连接是半关闭状态。',
    from: 'server',
    to: 'client',
    label: 'ACK',
    flags: ['ACK'],
    seq: 'v',
    ack: 'u + 1',
    hint: '这就是为什么挥手需要四次而不是三次：服务器收到 FIN 时可能还有数据要发，没法立刻发自己的 FIN。'
  },
  {
    title: '挥手第三段：服务器发 FIN',
    detail:
      '服务器把剩下的数据发完后，发自己的 FIN，告诉客户端「我也发完了，可以关了」。',
    from: 'server',
    to: 'client',
    label: 'FIN',
    flags: ['FIN', 'ACK'],
    seq: 'v',
    ack: 'u + 1',
    hint: '如果服务器的数据早就发完了，FIN 和 ACK 可以合并成一个包，这就是偶尔看到「三次挥手」的原因。'
  },
  {
    title: '挥手第四段：客户端回 ACK',
    detail:
      '客户端回复最后一个 ACK，然后进入 TIME_WAIT 状态，等待 2MSL 后才真正关闭连接。',
    from: 'client',
    to: 'server',
    label: 'ACK',
    flags: ['ACK'],
    seq: 'u + 1',
    ack: 'v + 1',
    hint: '为什么等 2MSL？为了确保最后一个 ACK 能到达服务器（否则服务器会重发 FIN），同时让本次连接的旧报文在网络中消失，避免影响新的同四元组连接。',
    tone: 'amber'
  }
]

export default function TcpHandshake() {
  const machine = useStepMachine<BaseStep>(steps)
  const [showFlags, setShowFlags] = useState(true)
  const step = machine.current

  const nodes: LabNode[] = [
    { id: 'client', label: '客户端', sub: '浏览器', x: 120, y: 180, kind: 'host', icon: <Monitor size={20} /> },
    { id: 'server', label: '服务器', sub: 'Web Server', x: 640, y: 180, kind: 'server', icon: <Server size={20} /> }
  ]

  const edges: LabEdge[] = [{ id: 'e1', from: 'client', to: 'server' }]

  const isFin = step.flags?.includes('FIN')
  const isSyn = step.flags?.includes('SYN')

  return (
    <LabLayout
      lessonId="e-anim-tcp"
      level="advanced"
      title="动画实验：TCP 三次握手与四次挥手"
      subtitle="TCP 是企业网络面试出现频率最高的话题。这一课把每个报文、每个标志位、每个序列号都摊开给你看。"
      oneLiner="三次握手是双方确认彼此的起始序号，四次挥手是两个方向分别关闭，最后等 2MSL 收尾。"
      objectives={[
        '记住 SYN / SYN+ACK / ACK 三个报文的内容',
        '理解序列号与确认号的计算规则',
        '解释为什么是三次握手、四次挥手，以及 TIME_WAIT 的意义'
      ]}
      quiz={[
        {
          q: '三次握手中，第二个报文包含哪些标志位？',
          options: ['ACK', 'SYN', 'SYN + ACK', 'FIN + ACK'],
          answer: 2,
          explain: '服务器回复 SYN+ACK，既确认客户端序列号，又同步自己的初始序列号。'
        },
        {
          q: '客户端发出 SYN，序列号 x=1000。服务器的确认号应该是？',
          options: ['1000', '1001', '999', '5000'],
          answer: 1,
          explain: '确认号 = 收到的序列号 + 1，表示「我下一个期望收到 1001」。'
        },
        {
          q: '为什么挥手通常是四次而不是三次？',
          options: ['网络延迟', 'TCP 是全双工，两个方向要分别关闭', '为了防止丢包', '协议规定必须四次'],
          answer: 1,
          explain: '服务器收到 FIN 时可能还有数据要发，需要先把数据发完再发自己的 FIN，于是 ACK 和 FIN 分开。'
        },
        {
          q: '客户端发出最后一个 ACK 后为什么要等 2MSL？',
          options: ['为了发送剩余数据', '确保 ACK 到达且旧报文消失', '为了让服务器发 FIN', '没有原因，历史遗留'],
          answer: 1,
          explain: '两个目的：防止 ACK 丢失导致服务器重发 FIN；防止旧连接的延迟报文干扰新连接。'
        },
        {
          q: 'TCP 的序列号是按什么单位递增的？',
          options: ['按报文个数', '按字节数', '按应用层消息数', '按确认号'],
          answer: 1,
          explain: '序列号按字节计数，每传输 1 字节就加 1，这是 TCP 能正确重组乱序数据的基础。'
        }
      ]}
      tips={[
        { title: '亲手抓一次包', body: '用 Wireshark 抓一次 TCP 连接，对照这里的每个字段看一遍，理解会深得多。' },
        { title: '背 SYN Flood', body: '半连接队列堆积是因为 SYN+ACK 发出去没人回 ACK。防御靠 SYN Cookie 和限速。' },
        { title: '为什么是 2MSL', body: 'MSL 是报文最大生存时间。2 倍是为了覆盖「ACK 丢失 → 服务器重发 FIN → 客户端再回 ACK」这一整个来回。' }
      ]}
    >
      <section className="lab-card">
        <div className="lab-card-title">
          <ArrowRight size={18} />
          报文时序
        </div>

        <div className="lab-toolbar">
          <button
            className={`btn ${showFlags ? 'btn-primary' : ''}`}
            onClick={() => setShowFlags(!showFlags)}
          >
            {showFlags ? '隐藏' : '显示'}报文头部
          </button>
          <span className="lab-note" style={{ flex: 1 }}>
            提示：点击下方时间轴可以跳到任意一步
          </span>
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
            state: n.id === step.from ? 'sending' : n.id === step.to ? 'receiving' : 'idle'
          }))}
          edges={edges.map((e) => ({ ...e, active: true }))}
          width={760}
          height={340}
        >
          <FlyingPacket
            key={machine.index}
            from={nodes.find((n) => n.id === step.from)!}
            to={nodes.find((n) => n.id === step.to)!}
            label={step.label}
            color={isFin ? '#f59e0b' : isSyn ? '#3b82f6' : '#10b981'}
            duration={1.2}
          />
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
            {showFlags && (
              <div className="lab-mini-card">
                <h4>报文头部字段</h4>
                <table className="lab-table" style={{ marginTop: '0.5rem' }}>
                  <tbody>
                    <tr>
                      <th>标志位</th>
                      <td>
                        <div className="lab-chips">
                          {(step.flags ?? []).map((f) => (
                            <span key={f} className="lab-chip on">
                              {f}
                            </span>
                          ))}
                        </div>
                      </td>
                    </tr>
                    <tr>
                      <th>序列号 Seq</th>
                      <td>
                        <code>{step.seq}</code>
                      </td>
                    </tr>
                    <tr>
                      <th>确认号 Ack</th>
                      <td>
                        <code>{step.ack}</code>
                      </td>
                    </tr>
                    <tr>
                      <th>方向</th>
                      <td>{step.from === 'client' ? '客户端 → 服务器' : '服务器 → 客户端'}</td>
                    </tr>
                  </tbody>
                </table>
              </div>
            )}

            <div className="lab-mini-card" style={{ marginTop: '0.75rem' }}>
              <h4>
                <Clock size={14} /> 状态变化
              </h4>
              <div className="lab-dotrow" style={{ marginTop: '0.5rem' }}>
                {machine.index <= 2 ? (
                  <>
                    <span className="lab-dot current">1</span>
                    <span className="lab-dot-label">客户端 SYN_SENT</span>
                    <span className="lab-dot done">2</span>
                    <span className="lab-dot-label">服务器 SYN_RCVD</span>
                    <span className="lab-dot current">3</span>
                    <span className="lab-dot-label">ESTABLISHED</span>
                  </>
                ) : (
                  <>
                    <span className="lab-dot done">✓</span>
                    <span className="lab-dot-label">ESTABLISHED</span>
                    <span className={`lab-dot ${machine.index >= 4 ? 'done' : 'current'}`}>4</span>
                    <span className="lab-dot-label">FIN_WAIT_1</span>
                    <span className={`lab-dot ${machine.index >= 5 ? 'done' : 'current'}`}>5</span>
                    <span className="lab-dot-label">FIN_WAIT_2</span>
                    <span className={`lab-dot ${machine.index >= 7 ? 'done' : 'current'}`}>6</span>
                    <span className="lab-dot-label">TIME_WAIT</span>
                  </>
                )}
              </div>
            </div>
          </div>
        </div>
      </section>
    </LabLayout>
  )
}
