import { motion, AnimatePresence } from 'framer-motion'
import { Globe, Server, Monitor, Search, ArrowRight } from 'lucide-react'
import LabLayout from '../../components/common/LabLayout'
import PlayControls, { useStepMachine } from '../../components/common/PlayControls'
import NetworkCanvas, { type LabEdge, type LabNode } from '../../components/common/NetworkCanvas'
import { FlyingPacket, InfoPanel, StepTimeline } from '../../components/common/AnimationKit'
import '../../components/common/common.css'
import '../../components/common/lab-layout.css'
import './Dns.css'

interface DnsStep {
  title: string
  detail: string
  from: string
  to: string
  query: string
  answer: string
  hint: string
}

const DOMAIN = 'www.example.com'

const steps: DnsStep[] = [
  {
    title: '① 浏览器要访问网站了',
    detail: '你在浏览器输入 www.example.com 并回车。浏览器不知道这个域名对应哪台服务器，于是需要先把域名翻译成 IP 地址。',
    from: 'client',
    to: 'client',
    query: '需要 DNS 解析',
    answer: '',
    hint: 'DNS = 域名系统 = 互联网的"电话簿"。'
  },
  {
    title: '② 查询本机 DNS 缓存',
    detail: '操作系统先查本地缓存（浏览器缓存 → OS 缓存 → hosts 文件）。命中就直接返回 IP，连网络都不用发。',
    from: 'client',
    to: 'client',
    query: '查缓存',
    answer: '未命中（首次访问）',
    hint: '第二次访问同一网站就会命中缓存，所以会明显更快。'
  },
  {
    title: '③ 向本地 DNS 服务器递归查询',
    detail: '客户端向配置的本地 DNS 服务器（通常是你的路由器或运营商的 114/8.8.8.8）发出查询。这个查询是"递归"的：要么给你最终答案，要么给你错误。',
    from: 'client',
    to: 'localdns',
    query: `A 记录 ${DOMAIN} ?`,
    answer: '',
    hint: '递归查询 = 我要最终答案，你别管怎么查。'
  },
  {
    title: '④ 本地 DNS 查自己的缓存',
    detail: '本地 DNS 服务器也先查自己的缓存。如果之前有人查过同一域名，缓存里有 TTL 剩余时间，直接返回。',
    from: 'localdns',
    to: 'localdns',
    query: '查缓存',
    answer: '未命中',
    hint: 'TTL 决定缓存能存多久。'
  },
  {
    title: '⑤ 向根域名服务器查询',
    detail: '缓存没有，就去问根服务器（.）："com 这个顶级域的权威服务器在哪？"这是"迭代查询"的开始——根服务器只会告诉你下一步该问谁。',
    from: 'localdns',
    to: 'root',
    query: `com 的 NS 记录？`,
    answer: '→ 问 a.gtld-servers.net',
    hint: '根服务器一共 13 个集群（a~m.root-servers.net），全球任何一台 DNS 都能找到它们。'
  },
  {
    title: '⑥ 向 .com 顶级域服务器查询',
    detail: '本地 DNS 拿到 .com 的权威服务器地址，继续问："example.com 的权威服务器在哪？"',
    from: 'localdns',
    to: 'tld',
    query: `example.com 的 NS 记录？`,
    answer: '→ 问 ns1.example.com',
    hint: '顶级域服务器管理 .com/.net/.org/.cn 等后缀，已知后缀的总数。'
  },
  {
    title: '⑦ 向权威域名服务器查询',
    detail: '本地 DNS 向 example.com 的权威服务器查询 A 记录。权威服务器是唯一能给出权威答案的服务器。',
    from: 'localdns',
    to: 'auth',
    query: `A 记录 ${DOMAIN} ?`,
    answer: '→ 93.184.216.34',
    hint: '权威服务器存着该域名所有的记录（A、CNAME、MX、TXT…）。'
  },
  {
    title: '⑧ 本地 DNS 缓存并返回给客户端',
    detail: '本地 DNS 把 IP 写入缓存（按 TTL 计时），然后把结果回复给客户端。',
    from: 'localdns',
    to: 'client',
    query: '答案：93.184.216.34',
    answer: '93.184.216.34',
    hint: '这一步之后，同网段的其他客户端查同一域名会更快。'
  },
  {
    title: '⑨ 客户端拿到 IP，开始连接',
    detail: '浏览器用这个 IP 去建立 TCP 连接、发送 HTTP 请求。DNS 只是"查到了门牌号"，真正的访问才开始。',
    from: 'client',
    to: 'web',
    query: 'TCP 连接 → HTTP 请求',
    answer: '',
    hint: 'DNS 负责"找地址"，TCP/HTTP 负责"真正通信"。'
  }
]

export default function Dns() {
  const machine = useStepMachine<DnsStep>(steps)
  const step = machine.current

  const nodes: LabNode[] = [
    { id: 'client', label: '你的电脑', sub: '浏览器', x: 90, y: 190, kind: 'host', icon: <Monitor size={20} /> },
    { id: 'localdns', label: '本地 DNS', sub: '114.114.114.114', x: 290, y: 190, kind: 'server', icon: <Server size={20} /> },
    { id: 'root', label: '根 DNS', sub: '.  13组', x: 480, y: 80, kind: 'cloud', icon: <Globe size={20} /> },
    { id: 'tld', label: '顶级域 DNS', sub: '.com', x: 640, y: 190, kind: 'cloud', icon: <Globe size={20} /> },
    { id: 'auth', label: '权威 DNS', sub: 'ns1.example.com', x: 480, y: 300, kind: 'server', icon: <Server size={20} /> },
    { id: 'web', label: '目标服务器', sub: '93.184.216.34', x: 90, y: 300, kind: 'server', icon: <Server size={20} /> }
  ]

  const edges: LabEdge[] = [
    { id: 'e1', from: 'client', to: 'localdns' },
    { id: 'e2', from: 'localdns', to: 'root' },
    { id: 'e3', from: 'localdns', to: 'tld' },
    { id: 'e4', from: 'localdns', to: 'auth' },
    { id: 'e5', from: 'client', to: 'web' }
  ]

  const activeEdge =
    step.from === step.to ? null :
    edges.find((e) => (e.from === step.from && e.to === step.to) ||
                       (e.from === step.to && e.to === step.from))

  const isFinal = machine.index === steps.length - 1

  return (
    <LabLayout
      lessonId="b-anim-dns"
      level="beginner"
      title="动画实验：DNS 解析全过程"
      subtitle="输入一个域名，背后发生了 5~6 次网络往返。这一课用动画把「电话簿」的查找过程一步步演给你看。"
      oneLiner="DNS 就是把域名翻译成 IP 的电话簿：客户端一路问下去，从根服务器问到权威服务器，最后拿到 IP。"
      objectives={[
        '理解递归查询与迭代查询的区别',
        '记住根 → 顶级域 → 权威 三级 DNS 层次',
        '知道 DNS 和 TCP/HTTP 各自负责什么'
      ]}
      quiz={[
        {
          q: '客户端向本地 DNS 服务器发起的查询属于哪种方式？',
          options: ['迭代查询', '递归查询', '广播查询', '反向查询'],
          answer: 1,
          explain: '客户端要"最终答案"，是递归查询；本地 DNS 向上一级问，是迭代查询。'
        },
        {
          q: 'DNS 的查询顺序是？',
          options: ['权威 → 顶级域 → 根', '根 → 顶级域 → 权威', '顶级域 → 根 → 权威', '根 → 权威 → 顶级域'],
          answer: 1,
          explain: '标准顺序：根(.知道.com在哪) → .com(知道example.com在哪) → 权威(给出最终IP)。'
        },
        {
          q: '谁能给出域名的"权威答案"？',
          options: ['根 DNS 服务器', '本地 DNS 服务器', '权威域名服务器', '你的路由器'],
          answer: 2,
          explain: '只有权威 DNS（nameserver）持有该域名的完整记录。根和顶级域只是"指路"的。'
        },
        {
          q: 'DNS 解析和 TCP 连接是一回事吗？',
          options: ['是，都是建立连接', '不是，DNS 只负责把域名翻译成 IP', 'DNS 就是 TCP 的应用层', 'TCP 就是 DNS'],
          answer: 1,
          explain: 'DNS 负责"找地址"，拿到 IP 后才由 TCP 建立连接、HTTP 传输内容。'
        }
      ]}
      tips={[
        { title: '为什么第一次慢、第二次快', body: '因为第一次要走完整条链路并让各级 DNS 缓存结果，第二次客户端本地就命中缓存了。' },
        { title: 'DNS 走什么协议', body: '传统 DNS 用 UDP 53 端口；报文太大时会回退到 TCP。DoH/DoT 则是用 HTTPS 加密查询。' },
        { title: '常见 DNS 记录类型', body: 'A（IPv4）、AAAA（IPv6）、CNAME（别名）、MX（邮件服务器）、TXT（验证与说明）、NS（权威服务器）。' }
      ]}
    >
      <section className="section">
        <h3 className="section-title">
          <Globe size={18} />
          解析 {DOMAIN} 的完整过程
        </h3>

        <div className="dns-target">
          <Search size={15} />
          <span className="dns-url">{DOMAIN}</span>
          <ArrowRight size={15} />
          <span className="dns-ip">93.184.216.34</span>
          <span className="dns-hint">我们要证明的转换</span>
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

        <StepTimeline
          steps={steps.map((s) => ({ title: s.title, desc: s.query }))}
          current={machine.index}
          onSelect={(i) => {
            machine.setIndex(i)
            machine.setPlaying(false)
          }}
        />

        <div className="dns-grid">
          <div className="dns-canvas-wrap">
            <NetworkCanvas nodes={nodes} edges={edges.map((e) => ({
              ...e,
              active: activeEdge?.id === e.id
            }))} width={760} height={340}>
              {step.from !== step.to && (
                <FlyingPacket
                  from={nodes.find((n) => n.id === step.from)!}
                  to={nodes.find((n) => n.id === step.to)!}
                  label={step.query}
                  color={isFinal ? '#10b981' : '#3b82f6'}
                  key={machine.index}
                  duration={1.1}
                />
              )}
            </NetworkCanvas>
          </div>

          <div className="dns-explain">
            <AnimatePresence mode="wait">
              <motion.div
                key={machine.index}
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -12 }}
              >
                <h4 className="dns-step-title">{step.title}</h4>
                <p className="dns-step-detail">{step.detail}</p>

                {step.answer && (
                  <div className="dns-answer">
                    <span>回应：</span>
                    <b>{step.answer}</b>
                  </div>
                )}

                <InfoPanel title="关键点" tone={step.hint.includes('递归') ? 'purple' : 'blue'}>
                  {step.hint}
                </InfoPanel>
              </motion.div>
            </AnimatePresence>

            <div className="dns-legend">
              <h5>两类查询的区别</h5>
              <div className="dns-legend-row">
                <span className="dns-tag rec">递归</span>
                <p>我只要最终结果，中间怎么查你决定。客户端 → 本地 DNS 用的就是这种。</p>
              </div>
              <div className="dns-legend-row">
                <span className="dns-tag ite">迭代</span>
                <p>你告诉我下一步该问谁。本地 DNS → 根 → 顶级域 → 权威 用的是这种。</p>
              </div>
            </div>
          </div>
        </div>
      </section>
    </LabLayout>
  )
}
