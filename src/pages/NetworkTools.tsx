import { useMemo, useState } from 'react'
import { Calculator, Clock, Copy, Info, MapPin, Search, Server } from 'lucide-react'
import './NetworkTools.css'

const portReferences = [
  { port: 22, name: 'SSH', desc: '安全远程登录/文件传输' },
  { port: 80, name: 'HTTP', desc: 'Web流量（明文）' },
  { port: 443, name: 'HTTPS', desc: 'TLS加密Web' },
  { port: 161, name: 'SNMP', desc: '网络监控/管理' },
  { port: 179, name: 'BGP', desc: '动态路由' },
  { port: 500, name: 'IKE', desc: 'IPSec协商' },
  { port: 1812, name: 'RADIUS Auth', desc: 'AAA认证' },
  { port: 3389, name: 'RDP', desc: 'Windows远程桌面' }
]

const distancePresets = [
  { label: '跨楼层 (100m)', value: 0.1 },
  { label: '跨城市 (500km)', value: 500 },
  { label: '跨洲 (8000km)', value: 8000 }
]

export default function NetworkTools() {
  const [ipInput, setIpInput] = useState('192.168.10.10/24')
  const [portSearch, setPortSearch] = useState('')
  const [distanceKm, setDistanceKm] = useState(500)
  const [mtu, setMtu] = useState(1500)

  const cidrResult = useMemo(() => {
    try {
      const [ipStr, prefixStr] = ipInput.split('/')
      const prefix = Number(prefixStr)
      if (prefix < 0 || prefix > 32) return null
      const octets = ipStr.split('.').map(Number)
      if (octets.length !== 4 || octets.some(o => o < 0 || o > 255)) return null
      const ipNum = octets.reduce((acc, oct) => (acc << 8) + oct, 0)
      const mask = prefix === 0 ? 0 : (~0 << (32 - prefix)) >>> 0
      const network = ipNum & mask
      const broadcast = network | (~mask >>> 0)
      const hostCount = prefix === 32 ? 1 : Math.max(0, 2 ** (32 - prefix) - 2)
      const format = (num: number) =>
        [24, 16, 8, 0].map(shift => ((num >>> shift) & 255)).join('.')
      return {
        network: format(network),
        broadcast: format(broadcast),
        usable: hostCount,
        mask: format(mask >>> 0)
      }
    } catch {
      return null
    }
  }, [ipInput])

  const filteredPorts = useMemo(() => {
    return portReferences.filter(item =>
      item.port.toString().includes(portSearch) ||
      item.name.toLowerCase().includes(portSearch.toLowerCase())
    )
  }, [portSearch])

  const latencyEstimate = useMemo(() => {
    const speedOfLightKmPerMs = 300
    const fiberFactor = 1.5
    const base = (distanceKm / speedOfLightKmPerMs) * fiberFactor
    const serialization = mtu / (1000 * 1.25) // assume 1.25Gbps link
    return {
      rtt: (base * 2 + serialization).toFixed(2),
      oneWay: (base + serialization / 2).toFixed(2)
    }
  }, [distanceKm, mtu])

  const copyToClipboard = (text: string) => {
    navigator.clipboard?.writeText(text).catch(() => {})
  }

  return (
    <div className="network-tools-page">
      <header className="page-hero">
        <h1>网络工程师工具箱</h1>
        <p>常用计算与查询集中在一页，方便现场排障与规划。</p>
      </header>

      <section className="tool-section">
        <div className="section-header">
          <Calculator size={18} />
          <h2>子网 / 掩码计算</h2>
        </div>
        <label className="input-inline">
          <span>IP / CIDR</span>
          <input
            value={ipInput}
            onChange={e => setIpInput(e.target.value)}
            placeholder="e.g. 10.10.10.1/24"
          />
        </label>
        {cidrResult ? (
          <div className="cidr-grid">
            <div>
              <span>网络地址</span>
              <strong>{cidrResult.network}</strong>
              <button onClick={() => copyToClipboard(cidrResult.network)}>
                <Copy size={14} />复制
              </button>
            </div>
            <div>
              <span>广播地址</span>
              <strong>{cidrResult.broadcast}</strong>
              <button onClick={() => copyToClipboard(cidrResult.broadcast)}>
                <Copy size={14} />复制
              </button>
            </div>
            <div>
              <span>子网掩码</span>
              <strong>{cidrResult.mask}</strong>
            </div>
            <div>
              <span>可用主机数</span>
              <strong>{cidrResult.usable}</strong>
            </div>
          </div>
        ) : (
          <p className="hint">请输入合法的 IPv4/CIDR 表达式。</p>
        )}
      </section>

      <section className="tool-section">
        <div className="section-header">
          <Clock size={18} />
          <h2>链路时延估算</h2>
        </div>
        <div className="range-group">
          <label>
            <span>距离 (km)</span>
            <input
              type="number"
              min={0}
              value={distanceKm}
              onChange={e => setDistanceKm(Number(e.target.value))}
            />
          </label>
          <label>
            <span>MTU (bytes)</span>
            <input
              type="number"
              min={64}
              value={mtu}
              onChange={e => setMtu(Number(e.target.value))}
            />
          </label>
        </div>
        <div className="distance-presets">
          {distancePresets.map(preset => (
            <button key={preset.label} onClick={() => setDistanceKm(preset.value)}>
              {preset.label}
            </button>
          ))}
        </div>
        <div className="latency-card">
          <div>
            <span>单程延迟</span>
            <strong>{latencyEstimate.oneWay} ms</strong>
          </div>
          <div>
            <span>往返 RTT</span>
            <strong>{latencyEstimate.rtt} ms</strong>
          </div>
          <p>假设光纤折射率 1.5 / 1.25Gbps 链路，可快速评估语音/应用体验。</p>
        </div>
      </section>

      <section className="tool-section">
        <div className="section-header">
          <Server size={18} />
          <h2>常用端口速查</h2>
        </div>
        <label className="input-inline">
          <span><Search size={14} />端口/协议</span>
          <input
            value={portSearch}
            onChange={e => setPortSearch(e.target.value)}
            placeholder="输入 443 或 https"
          />
        </label>
        <div className="port-grid">
          {filteredPorts.map(item => (
            <div key={item.port} className="port-card">
              <strong>{item.port}</strong>
              <h4>{item.name}</h4>
              <p>{item.desc}</p>
            </div>
          ))}
          {filteredPorts.length === 0 && (
            <p className="hint">未找到匹配的端口。</p>
          )}
        </div>
      </section>

      <section className="tool-section">
        <div className="section-header">
          <Info size={18} />
          <h2>快速校验清单</h2>
        </div>
        <div className="checklist">
          <div>
            <MapPin size={16} />
            <div>
              <strong>Traceroute 分析</strong>
              <p>首跳延迟高 → 检查本地出口；中间跳突然增加 → 可能跨运营商。</p>
            </div>
          </div>
          <div>
            <Calculator size={16} />
            <div>
              <strong>带宽速算</strong>
              <p>吞吐 (Mbps) ≈ MSS / RTT × 并发窗口，延迟越高越要关注TCP窗口。</p>
            </div>
          </div>
          <div>
            <Clock size={16} />
            <div>
              <strong>抖动判断</strong>
              <p>实时业务抖动 &gt; 30ms 建议部署 QoS / WAN 加速。</p>
            </div>
          </div>
        </div>
      </section>
    </div>
  )
}


