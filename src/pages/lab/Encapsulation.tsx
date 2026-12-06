import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Package, ArrowDown, ArrowUp, Layers, Binary } from 'lucide-react'
import LabLayout from '../../components/common/LabLayout'
import PlayControls from '../../components/common/PlayControls'
import { HeaderStack, InfoPanel } from '../../components/common/AnimationKit'
import { useStepMachine } from '../../components/common/PlayControls'
import '../../components/common/common.css'
import '../../components/common/lab-layout.css'
import './Encapsulation.css'

interface Step {
  title: string
  desc: string
  stage: 'encap' | 'decap'
  activeLayer: number
  nodeState: 'idle' | 'sending' | 'receiving'
  tip: string
}

const steps: Step[] = [
  {
    title: '应用层：数据诞生',
    desc: '你输入了一条消息「你好」，应用层（HTTP）把它变成「应用数据」。此刻它还没有任何网络信息。',
    stage: 'encap',
    activeLayer: 0,
    nodeState: 'idle',
    tip: '应用层只关心"内容是什么"，不关心怎么传。'
  },
  {
    title: '传输层：加上 TCP 头部',
    desc: 'TCP 头部写入源/目标端口号和序列号。这一层让数据知道"要送给哪个应用、并且保证不丢不乱"。',
    stage: 'encap',
    activeLayer: 1,
    nodeState: 'idle',
    tip: '端口号就是应用的门牌号：80 是 HTTP，443 是 HTTPS。'
  },
  {
    title: '网络层：加上 IP 头部',
    desc: 'IP 头部写入源/目的 IP 地址。这一层让数据具备"跨网段寻址"的能力，路由器全靠它转发。',
    stage: 'encap',
    activeLayer: 2,
    nodeState: 'idle',
    tip: 'IP 地址负责找到"哪台机器"，端口号负责找到"机器上的哪个程序"。'
  },
  {
    title: '数据链路层：加上帧头尾',
    desc: '链路层加上 MAC 地址和 FCS 校验位，并把数据补齐到最小帧长 64 字节。',
    stage: 'encap',
    activeLayer: 3,
    nodeState: 'idle',
    tip: 'MAC 只在当前这一跳有效，跨路由器就会换。'
  },
  {
    title: '物理层：变成比特流',
    desc: '最后变成 0 和 1，在线缆上以电信号/光信号传输。',
    stage: 'encap',
    activeLayer: 4,
    nodeState: 'sending',
    tip: '物理层不关心内容，只负责把比特送过去。'
  },
  {
    title: '发送完毕，开始传输',
    desc: '现在数据包带着完整的三层头部离开主机，进入网络。',
    stage: 'encap',
    activeLayer: 4,
    nodeState: 'sending',
    tip: '点击播放看看它怎么在设备之间跳。'
  },
  {
    title: '接收端：链路层解封装',
    desc: '交换机/网卡收到比特流，恢复成帧，剥掉帧头尾，交给网络层。',
    stage: 'decap',
    activeLayer: 3,
    nodeState: 'receiving',
    tip: '解封装是封装的逆过程，一层一层往回剥。'
  },
  {
    title: '网络层解封装',
    desc: '路由器读 IP 头部判断目的地，交回传输层。',
    stage: 'decap',
    activeLayer: 2,
    nodeState: 'receiving',
    tip: '每经过一台路由器，IP 头部的 TTL 就会减 1，减到 0 就被丢弃（防环路）。'
  },
  {
    title: '传输层解封装',
    desc: '根据端口号找到对应应用，剥掉 TCP 头部。',
    stage: 'decap',
    activeLayer: 1,
    nodeState: 'receiving',
    tip: '如果端口是 80，就交给 HTTP 进程。'
  },
  {
    title: '应用层：拿到原始数据',
    desc: '应用层终于拿到「你好」这三个字。封装与解封装完成一轮。',
    stage: 'decap',
    activeLayer: 0,
    nodeState: 'done' as any,
    tip: '每一层只跟相邻层打交道，这叫分层解耦。'
  }
]

const layerDefs = [
  { name: '应用层', header: 'HTTP 请求', desc: '原始内容：GET /index.html' },
  { name: '传输层', header: 'TCP 头 (20B+)', desc: '源端口 52000 → 目标端口 80，序列号' },
  { name: '网络层', header: 'IP 头 (20B)', desc: '源 192.168.1.10 → 目标 93.184.216.34' },
  { name: '数据链路层', header: 'Ethernet 头 (14B) + FCS', desc: '源 MAC → 目标 MAC' },
  { name: '物理层', header: '比特流', desc: '01010110 00101100 ...' }
]

export default function Encapsulation() {
  const [direction, setDirection] = useState<'encap' | 'decap'>('encap')
  const machine = useStepMachine<Step>(steps)

  const step = machine.current
  const isDecap = step.stage === 'decap'

  // 解封装时，头部从高层往低层被剥掉
  const stackLayers = layerDefs.map((l, i) => ({
    ...l,
    added: isDecap ? i <= step.activeLayer : i <= step.activeLayer
  }))

  return (
    <LabLayout
      lessonId="b-anim-layers"
      level="beginner"
      title="动画实验：数据是怎么被层层包裹的"
      subtitle="网络的一切都从「一层一层加头部」开始。这一课让你亲眼看到头部如何一个个长出来，又被一个个剥掉。"
      oneLiner="发送时每层给数据加一个「包装纸」，接收时按相反顺序拆掉，最后还原成最初的内容。"
      objectives={[
        '理解封装（Encapsulation）的逐层过程',
        '记住每层加了什么头部',
        '理解为什么 IP 地址和端口号缺一不可'
      ]}
      quiz={[
        {
          q: '负责写目标 IP 地址的是哪一层？',
          options: ['传输层', '网络层', '数据链路层', '物理层'],
          answer: 1,
          explain: '网络层（IP）负责跨网段寻址，它写源/目的 IP 地址。'
        },
        {
          q: 'HTTP 的目标端口号 80 是由哪一层写入的？',
          options: ['应用层', '传输层', '网络层', '数据链路层'],
          answer: 1,
          explain: '端口号属于传输层（TCP/UDP）。应用层只是"内容"，端口号由传输层写入头部。'
        },
        {
          q: '数据在物理层上传输时是什么形态？',
          options: ['带有 IP 头的帧', '纯比特流 0/1', 'TCP 报文段', 'JSON 文本'],
          answer: 1,
          explain: '物理层只负责比特流的传输，不再有结构化的头部概念。'
        },
        {
          q: '接收端解封装的顺序是怎样的？',
          options: ['从上到下（应用→物理）', '从下到上（物理→应用）', '任意顺序', '与应用层顺序一致'],
          answer: 1,
          explain: '封装是自上而下，解封装必须自下而上，因为每层只能交给相邻上层。'
        }
      ]}
      tips={[
        { title: '把"头部"想成快递面单', body: '面单上写的信息越来越多（收件人、电话、重量、体积），每经过一个环节就多贴一张。' },
        { title: 'MTU 为什么要存在', body: '因为每个头部都占字节，加上头部后总长度不能超过链路允许的最大值（MTU），否则要分片。' },
        { title: 'PDU 名称速记', body: '数据(Data)→段(Segment)→包(Packet)→帧(Frame)→比特(Bits)，从上到下依次记。' }
      ]}
    >
      <section className="section">
        <h3 className="section-title">
          <Layers size={18} />
          封装 / 解封装 演示
        </h3>

        <div className="encap-mode-switch">
          <button
            className={`btn ${direction === 'encap' ? 'btn-primary' : ''}`}
            onClick={() => {
              setDirection('encap')
              machine.setIndex(0)
              machine.setPlaying(false)
            }}
          >
            <ArrowDown size={15} />
            封装（发送端）
          </button>
          <button
            className={`btn ${direction === 'decap' ? 'btn-primary' : ''}`}
            onClick={() => {
              setDirection('decap')
              machine.setIndex(6)
              machine.setPlaying(false)
            }}
          >
            <ArrowUp size={15} />
            解封装（接收端）
          </button>
        </div>

        <PlayControls
          playing={machine.playing}
          onPlay={() => machine.setPlaying(true)}
          onPause={() => machine.setPlaying(false)}
          onReset={machine.reset}
          onStep={machine.step}
          speed={machine.speed}
          onSpeedChange={machine.setSpeed}
          label={`第 ${machine.index + 1} / ${machine.total} 步`}
        />

        <div className="encap-grid">
          <div className="encap-visual">
            <div className="encap-host-row">
              <motion.div
                className={`encap-host ${step.nodeState}`}
                animate={
                  step.nodeState === 'sending'
                    ? { scale: [1, 1.05, 1] }
                    : step.nodeState === 'receiving'
                    ? { scale: [1, 1.04, 1] }
                    : { scale: 1 }
                }
                transition={{ duration: 1, repeat: Infinity }}
              >
                <Package size={28} />
                <span>{step.stage === 'encap' ? '发送主机' : '接收主机'}</span>
              </motion.div>
            </div>

            <div className="encap-cable">
              <motion.div
                className="encap-signal"
                animate={{ x: isDecap ? ['-100%', '200%'] : ['-100%', '200%'] }}
                transition={{ duration: 1.6, repeat: Infinity, ease: 'linear' }}
              />
              <span className="encap-cable-label">
                {step.stage === 'encap' ? '数据正在被封装…' : '数据正在被解封装…'}
              </span>
            </div>

            <div className="encap-visual-stack">
              <HeaderStack layers={stackLayers} activeIndex={step.activeLayer} />
            </div>
          </div>

          <div className="encap-explain">
            <AnimatePresence mode="wait">
              <motion.div
                key={machine.index}
                initial={{ opacity: 0, y: 14 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -14 }}
                transition={{ duration: 0.28 }}
              >
                <div className="encap-step-title">
                  <span className="encap-step-no">{machine.index + 1}</span>
                  {step.title}
                </div>
                <p className="encap-step-desc">{step.desc}</p>
                <InfoPanel
                  title="为什么重要"
                  tone={step.stage === 'encap' ? 'blue' : 'purple'}
                >
                  {step.tip}
                </InfoPanel>
              </motion.div>
            </AnimatePresence>

            <div className="encap-byte-table">
              <h4>
                <Binary size={14} /> 每层头部大小参考
              </h4>
              <table>
                <thead>
                  <tr>
                    <th>层</th>
                    <th>头部</th>
                    <th>典型长度</th>
                  </tr>
                </thead>
                <tbody>
                  <tr>
                    <td>传输层</td>
                    <td>TCP</td>
                    <td>20–60 字节</td>
                  </tr>
                  <tr>
                    <td>网络层</td>
                    <td>IPv4</td>
                    <td>20–60 字节</td>
                  </tr>
                  <tr>
                    <td>数据链路层</td>
                    <td>Ethernet</td>
                    <td>18 字节 + 填充</td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </section>
    </LabLayout>
  )
}
