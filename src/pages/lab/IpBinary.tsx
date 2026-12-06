import { useMemo, useState } from 'react'
import { motion } from 'framer-motion'
import { Binary, RotateCcw } from 'lucide-react'
import LabLayout from '../../components/common/LabLayout'
import { InfoPanel } from '../../components/common/AnimationKit'
import '../../components/common/common.css'
import '../../components/common/lab-layout.css'
import './IpBinary.css'

const PRESETS = [
  { ip: '192.168.1.1', note: '家庭/办公常见网关' },
  { ip: '10.0.0.1', note: '企业内网常见' },
  { ip: '8.8.8.8', note: 'Google 公共 DNS' },
  { ip: '172.16.0.5', note: '172.16~31 为私有地址' },
  { ip: '255.255.255.255', note: '广播地址（32 位全 1）' }
]

export default function IpBinary() {
  const [ip, setIp] = useState('192.168.1.1')
  const [highlightByte, setHighlightByte] = useState<number | null>(null)

  const octets = useMemo(() => {
    const parts = ip.split('.')
    if (parts.length !== 4) return null
    const nums = parts.map((p) => Number(p))
    if (nums.some((n) => !Number.isInteger(n) || n < 0 || n > 255)) return null
    return nums
  }, [ip])

  const bits = useMemo(() => {
    if (!octets) return []
    return octets.flatMap((o) => o.toString(2).padStart(8, '0').split('').map(Number))
  }, [octets])

  const valid = octets !== null

  return (
    <LabLayout
      lessonId="b-anim-ip"
      level="beginner"
      title="动画实验：IP 地址的二进制真相"
      subtitle="为什么 IP 地址是 32 位？为什么 /24 网段有 256 个地址？这一课用动画把十进制和二进制之间的转换彻底讲清。"
      oneLiner="IP 地址本质上是 32 个开关（0/1），看懂它，你就看懂了子网、路由和 CIDR。"
      objectives={[
        '掌握 IP 地址与二进制互转',
        '理解「一个字节 = 8 位 = 0~255」',
        '为学 CIDR / 子网划分打下直觉'
      ]}
      quiz={[
        {
          q: '一个 IPv4 地址一共有多少位？',
          options: ['16 位', '32 位', '64 位', '128 位'],
          answer: 1,
          explain: 'IPv4 = 32 位，分成 4 个字节，每字节 8 位，范围 0~255。'
        },
        {
          q: '十进制 192 转成二进制是？',
          options: ['10100000', '11000000', '11010000', '10110000'],
          answer: 1,
          explain: '192 = 128+64 = 11000000。记忆法：128/64/32/16/8/4/2/1 依次拆分。'
        },
        {
          q: '255.255.255.255 是什么地址？',
          options: ['网络地址', '广播地址', '私有地址', '环回地址'],
          answer: 1,
          explain: '32 位全 1，用作本网络的广播地址。'
        },
        {
          q: '127.0.0.1 代表什么？',
          options: ['默认网关', '本机回环（自己）', '广播地址', 'DNS 服务器'],
          answer: 1,
          explain: '127.0.0.0/8 是环回地址段，永远指向本机，用来测试协议栈。'
        }
      ]}
      tips={[
        { title: '别死记十进制', body: '记住「每段 0~255，4 段共 32 位」就够了。二进制只在划子网时才需要手算。' },
        { title: '私有地址范围', body: '10.0.0.0/8、172.16.0.0/12、192.168.0.0/16 这三段是私有地址，路由器不会在公网转发它们。' },
        { title: '为什么是 4 段', body: '纯粹是历史原因（点分十进制）。现在还有 IPv6，用冒号分十六进制，128 位。' }
      ]}
    >
      <section className="section">
        <h3 className="section-title">
          <Binary size={18} />
          十进制 ⇄ 二进制实时对照
        </h3>

        <div className="ipb-input-row">
          <input
            className="ipb-input"
            value={ip}
            onChange={(e) => setIp(e.target.value)}
            placeholder="输入 IP，如 192.168.1.1"
          />
          <button className="btn" onClick={() => setIp('192.168.1.1')}>
            <RotateCcw size={14} />
            重置
          </button>
          {!valid && <span className="ipb-error">格式不正确，请输入 4 段 0~255 的数字</span>}
        </div>

        <div className="ipb-presets">
          {PRESETS.map((p) => (
            <button
              key={p.ip}
              className={`ipb-preset ${ip === p.ip ? 'active' : ''}`}
              onClick={() => setIp(p.ip)}
            >
              <b>{p.ip}</b>
              <span>{p.note}</span>
            </button>
          ))}
        </div>

        {valid && (
          <>
            <div className="ipb-bytes">
              {octets!.map((o, i) => (
                <motion.div
                  key={i}
                  className={`ipb-byte ${highlightByte === i ? 'active' : ''}`}
                  onMouseEnter={() => setHighlightByte(i)}
                  onMouseLeave={() => setHighlightByte(null)}
                  animate={highlightByte === i ? { scale: 1.06 } : { scale: 1 }}
                >
                  <div className="ipb-byte-dec">{o}</div>
                  <div className="ipb-byte-bits">
                    {o.toString(2).padStart(8, '0').split('').map((b, j) => (
                      <motion.span
                        key={j}
                        className={`ipb-bit ${b === '1' ? 'on' : 'off'}`}
                        initial={{ opacity: 0, y: 6 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: i * 0.08 + j * 0.02 }}
                      >
                        {b}
                      </motion.span>
                    ))}
                  </div>
                  <div className="ipb-byte-weight">
                    {o.toString(2).padStart(8, '0').split('').map((b, j) => (
                      <span key={j} className={b === '1' ? 'w-on' : 'w-off'}>
                        {128 >> j}
                      </span>
                    ))}
                  </div>
                </motion.div>
              ))}
            </div>

            <div className="ipb-bitstrip">
              <div className="ipb-strip-label">全部 32 位：</div>
              <div className="ipb-strip-bits">
                {bits.map((b, i) => (
                  <motion.span
                    key={i}
                    className={`ipb-sbit ${b === 1 ? 'on' : 'off'} ${i < 8 || (i >= 24 && i < 32) ? 'edge' : ''}`}
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ delay: i * 0.008 }}
                    title={`第 ${i + 1} 位 = ${b}`}
                  >
                    {b}
                  </motion.span>
                ))}
              </div>
            </div>

            <div className="ipb-explain">
              <InfoPanel title="看懂这个数字" tone="blue">
                <p>
                  第 1 段 <code>{octets![0]}</code> 的权重是 128/64/32/16/8/4/2/1，
                  把它拆开加总就是 {octets![0]}。
                  整个 IP 就是 4 行这样的加法，共 32 个 0/1。
                </p>
                <p style={{ marginTop: '0.5rem' }}>
                  一个字节 8 位最多表示 <b>256</b> 个值（0~255），
                  所以每个「.」之间的数字只能是 0~255 —— 这就是为什么不能写 256。
                </p>
              </InfoPanel>

              <InfoPanel title="记住这三类地址" tone="green">
                <ul style={{ paddingLeft: '1.1rem' }}>
                  <li><b>全 0 的网络部分</b>：网络地址，不能配在主机上</li>
                  <li><b>全 1 的主机部分</b>：广播地址，用来喊话</li>
                  <li><b>127.0.0.1</b>：环回地址，本机自己</li>
                </ul>
              </InfoPanel>
            </div>
          </>
        )}
      </section>
    </LabLayout>
  )
}
