import { useMemo, useState } from 'react'
import { Calculator, Network } from 'lucide-react'
import LabLayout from '../../components/common/LabLayout'
import { InfoPanel } from '../../components/common/AnimationKit'
import '../../components/common/common.css'
import '../../components/common/lab-layout.css'
import './lab-shared.css'

interface SubnetResult {
  cidr: number
  network: string
  broadcast: string
  firstHost: string
  lastHost: string
  total: number
  usable: number
  netMask: string
  wildMask: string
}

function parseIp(ip: string): number[] | null {
  const parts = ip.split('.').map(Number)
  if (parts.length !== 4) return null
  if (parts.some((p) => !Number.isInteger(p) || p < 0 || p > 255)) return null
  return parts
}

function calc(cidr: number, ipParts: number[]): SubnetResult {
  const maskParts = [0, 1, 2, 3].map((i) => {
    const bits = Math.max(0, Math.min(8, cidr - i * 8))
    return bits === 0 ? 0 : (0xff << (8 - bits)) & 0xff
  })
  const hostBits = 32 - cidr
  const total = Math.pow(2, hostBits)
  const usable = total > 2 ? total - 2 : 0

  const netParts = ipParts.map((p, i) => p & maskParts[i])
  const bcastParts = ipParts.map((p, i) => p | (0xff ^ maskParts[i]))
  const firstHost = netParts.map((p, i) => (i === 3 ? p + 1 : p))
  const lastHost = bcastParts.map((p, i) => (i === 3 ? p - 1 : p))

  const wildParts = maskParts.map((m) => 0xff ^ m)

  return {
    cidr,
    network: netParts.join('.'),
    broadcast: bcastParts.join('.'),
    firstHost: firstHost.join('.'),
    lastHost: lastHost.join('.'),
    total,
    usable,
    netMask: maskParts.join('.'),
    wildMask: wildParts.join('.')
  }
}

const PRESETS = [
  { ip: '192.168.1.0', cidr: 24, label: '典型家用网段' },
  { ip: '10.0.0.0', cidr: 8, label: '大型企业内网' },
  { ip: '172.16.0.0', cidr: 12, label: '中等规模内网' },
  { ip: '192.168.0.0', cidr: 26, label: '细分到 62 台主机' },
  { ip: '10.1.1.0', cidr: 30, label: '点到点链路' }
]

export default function SubnetCalc() {
  const [ip, setIp] = useState('192.168.1.0')
  const [cidr, setCidr] = useState(24)

  const ipParts = parseIp(ip)
  const result = useMemo(() => (ipParts ? calc(cidr, ipParts) : null), [ip, cidr])

  // 主机位逐个点亮，展示网络部分与主机部分
  const binary = useMemo(() => {
    if (!ipParts) return ''
    return ipParts
      .flatMap((o) => o.toString(2).padStart(8, '0').split(''))
      .join('')
  }, [ip])

  const maskBinary = useMemo(() => {
    return Array.from({ length: 32 }, (_, i) => (i < cidr ? '1' : '0')).join('')
  }, [cidr])

  return (
    <LabLayout
      lessonId="b-anim-subnet"
      level="beginner"
      title="动画实验：CIDR 划分与子网计算"
      subtitle="子网划分是网络工程师最常算错的地方。用这个实验，拖一下滑块你就再也不会算错。"
      oneLiner="/24 就是 24 位网络号 + 8 位主机号，能装 254 台主机。改变滑块，所有结果实时算给你看。"
      objectives={[
        '掌握 CIDR 与子网掩码的换算',
        '分清网络地址、广播地址、可用主机地址',
        '理解为什么主机数要减 2'
      ]}
      quiz={[
        {
          q: '192.168.1.0/24 能容纳多少台可用主机？',
          options: ['256', '254', '255', '253'],
          answer: 1,
          explain: '2^8 = 256，减去网络地址和广播地址各 1 个，可用 254 台。'
        },
        {
          q: '子网掩码 255.255.252.0 对应哪个 CIDR？',
          options: ['/22', '/23', '/24', '/26'],
          answer: 0,
          explain: '255.255.252.0 = 11111111.11111111.11111100.00000000，1 的个数是 22，即 /22。'
        },
        {
          q: '为什么要减去 2 个地址？',
          options: ['预留给 DNS 和网关', '一个是网络地址，一个是广播地址', '为了兼容 IPv6', '没有原因'],
          answer: 1,
          explain: '网络地址标识网段本身，广播地址用于向网段内所有主机喊话，都不能分配给主机。'
        },
        {
          q: '/30 网段有多少个地址？',
          options: ['2', '4', '8', '16'],
          answer: 1,
          explain: '2^(32-30) = 4 个地址，其中 2 个可用，正好用于点到点链路的两端。'
        }
      ]}
      tips={[
        { title: '快速心算', body: '记住常见掩码：/8=255.0.0.0，/16=255.255.0.0，/24=255.255.255.0，/30=255.255.255.252。' },
        { title: '借位技巧', body: '从一个 /24 划成两个 /25：每个子网减 2 后是 126 台主机。两个 /25 合起来正好等于原来的 /24。' },
        { title: '点分十进制的坑', body: '子网掩码必须是连续的 1 后跟连续的 0，255.255.0.255 是无效掩码。' }
      ]}
    >
      <section className="lab-card">
        <h3 className="lab-card-title">
          <Calculator size={18} />
          实时子网计算器
        </h3>

        <div className="lab-2col">
          <div>
            <div className="lab-slider" style={{ marginBottom: '1rem' }}>
              <label>
                <span>网络地址</span>
                <b>
                  <input
                    className="lab-input"
                    value={ip}
                    onChange={(e) => setIp(e.target.value)}
                    style={{ maxWidth: '180px' }}
                  />
                </b>
              </label>
            </div>

            <div className="lab-slider">
              <label>
                <span>CIDR 前缀长度</span>
                <b>/{cidr}</b>
              </label>
              <input
                type="range"
                min={8}
                max={30}
                value={cidr}
                onChange={(e) => setCidr(Number(e.target.value))}
              />
            </div>

            <div className="lab-preset-row">
              {PRESETS.map((p) => (
                <button
                  key={p.label}
                  className={`btn btn-sm ${ip === p.ip && cidr === p.cidr ? 'btn-primary' : ''}`}
                  onClick={() => {
                    setIp(p.ip)
                    setCidr(p.cidr)
                  }}
                >
                  {p.ip}/{p.cidr}
                </button>
              ))}
            </div>

            {result && ipParts && (
              <>
                <div className="lab-binary">
                  <div className="lab-binary-row">
                    <span className="lab-binary-label">IP</span>
                    <div className="lab-binary-bits">
                      {binary.split('').map((b, i) => (
                        <span key={i} className={`lb-bit ${i < cidr ? 'net' : 'host'} ${b === '1' ? 'on' : 'off'}`}>
                          {b}
                        </span>
                      ))}
                    </div>
                  </div>
                  <div className="lab-binary-row">
                    <span className="lab-binary-label">掩码</span>
                    <div className="lab-binary-bits">
                      {maskBinary.split('').map((b, i) => (
                        <span key={i} className={`lb-bit ${i < cidr ? 'net' : 'host'} ${b === '1' ? 'on' : 'off'}`}>
                          {b}
                        </span>
                      ))}
                    </div>
                  </div>
                  <div className="lab-binary-legend">
                    <span className="lb-chip net">网络位 {cidr}</span>
                    <span className="lb-chip host">主机位 {32 - cidr}</span>
                  </div>
                </div>

                <div className="lab-kv" style={{ marginTop: '1rem' }}>
                  <div className="lab-kv-item">
                    <b>{result.netMask}</b>
                    <span>子网掩码</span>
                  </div>
                  <div className="lab-kv-item">
                    <b>{result.wildMask}</b>
                    <span>反掩码</span>
                  </div>
                  <div className="lab-kv-item">
                    <b>{result.total}</b>
                    <span>总地址数</span>
                  </div>
                  <div className="lab-kv-item">
                    <b>{result.usable}</b>
                    <span>可用主机数</span>
                  </div>
                </div>

                <table className="lab-table" style={{ marginTop: '1rem' }}>
                  <tbody>
                    <tr>
                      <th>网络地址</th>
                      <td>
                        <code>{result.network}</code>
                      </td>
                      <td>标识这个网段本身</td>
                    </tr>
                    <tr>
                      <th>第一个可用主机</th>
                      <td>
                        <code>{result.firstHost}</code>
                      </td>
                      <td>通常给网关用</td>
                    </tr>
                    <tr>
                      <th>最后一个可用主机</th>
                      <td>
                        <code>{result.lastHost}</code>
                      </td>
                      <td>广播地址的前一个</td>
                    </tr>
                    <tr>
                      <th>广播地址</th>
                      <td>
                        <code>{result.broadcast}</code>
                      </td>
                      <td>向网段内所有主机广播</td>
                    </tr>
                  </tbody>
                </table>
              </>
            )}
          </div>

          <div>
            <InfoPanel title="CIDR 是什么" tone="blue">
              CIDR（Classless Inter-Domain Routing，无类别域间路由）用斜杠表示法替代了老的 A/B/C 类划分。
              <br />
              <code>192.168.1.0/24</code> 读作「192.168.1 这个网段，前 24 位是网络号」。
              <br />
              老体系里只有 /8、/16、/24 三种可用掩码，CIDR 让你可以任意切分。
            </InfoPanel>

            <div className="lab-mini-card" style={{ marginTop: '0.85rem' }}>
              <h4>
                <Network size={14} /> 网段规模速查
              </h4>
              <table className="lab-table" style={{ marginTop: '0.5rem' }}>
                <thead>
                  <tr>
                    <th>CIDR</th>
                    <th>掩码</th>
                    <th>可用主机</th>
                  </tr>
                </thead>
                <tbody>
                  {[
                    ['/24', '255.255.255.0', '254'],
                    ['/25', '255.255.255.128', '126'],
                    ['/26', '255.255.255.192', '62'],
                    ['/27', '255.255.255.224', '30'],
                    ['/28', '255.255.255.240', '14'],
                    ['/29', '255.255.255.248', '6'],
                    ['/30', '255.255.255.252', '2']
                  ].map((r) => (
                    <tr key={r[0]}>
                      <td>
                        <code>{r[0]}</code>
                      </td>
                      <td>
                        <code>{r[1]}</code>
                      </td>
                      <td>{r[2]}</td>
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
