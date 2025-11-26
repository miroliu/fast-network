import { useMemo, useState } from 'react'
import { Calculator, Clock, Copy, Info, MapPin, Search, Server, TerminalSquare, Layers3, ActivitySquare, Check } from 'lucide-react'
import './NetworkTools.css'
import { copyText } from '../utils/copyText'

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
  const [pingTarget, setPingTarget] = useState('8.8.8.8')
  const [pingCount, setPingCount] = useState(5)
  const [pingSize, setPingSize] = useState(64)
  const [pingInterval, setPingInterval] = useState(1)
  const [vlanPrefix, setVlanPrefix] = useState('VLAN')
  const [vlanStart, setVlanStart] = useState(10)
  const [vlanCount, setVlanCount] = useState(5)
  const [bandwidthValue, setBandwidthValue] = useState(1)
  const [bandwidthUnit, setBandwidthUnit] = useState<'Gbps' | 'Mbps' | 'MB/s'>('Gbps')
  const [copiedKey, setCopiedKey] = useState<string | null>(null)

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

  const copyToClipboard = async (text: string, key: string) => {
    const success = await copyText(text)
    if (success) {
      setCopiedKey(key)
      setTimeout(() => setCopiedKey(null), 2000)
    }
  }

  const pingCommands = useMemo(() => {
    const win = `ping ${pingTarget} -n ${pingCount} -l ${pingSize}`
    const linux = `ping ${pingTarget} -c ${pingCount} -s ${pingSize} -i ${pingInterval}`
    return { win, linux }
  }, [pingTarget, pingCount, pingSize, pingInterval])

  const vlanPlan = useMemo(() => {
    return Array.from({ length: Math.max(0, vlanCount) }).map((_, idx) => {
      const vlanId = vlanStart + idx
      return {
        vlanId,
        name: `${vlanPrefix}-${vlanId}`,
        subnet: `192.168.${vlanId}.0/24`
      }
    })
  }, [vlanPrefix, vlanStart, vlanCount])

  const bandwidthResult = useMemo(() => {
    const bitsPerSec =
      bandwidthUnit === 'Gbps'
        ? bandwidthValue * 1_000_000_000
        : bandwidthUnit === 'Mbps'
          ? bandwidthValue * 1_000_000
          : bandwidthValue * 8_000_000
    return {
      Gbps: (bitsPerSec / 1_000_000_000).toFixed(3),
      Mbps: (bitsPerSec / 1_000_000).toFixed(1),
      'MB/s': (bitsPerSec / 8_000_000).toFixed(1),
      'Bytes/s': (bitsPerSec / 8).toLocaleString()
    }
  }, [bandwidthValue, bandwidthUnit])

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
              <button onClick={() => copyToClipboard(cidrResult.network, 'cidr-network')}>
                {copiedKey === 'cidr-network' ? <Check size={14} /> : <Copy size={14} />}复制
              </button>
            </div>
            <div>
              <span>广播地址</span>
              <strong>{cidrResult.broadcast}</strong>
              <button onClick={() => copyToClipboard(cidrResult.broadcast, 'cidr-broadcast')}>
                {copiedKey === 'cidr-broadcast' ? <Check size={14} /> : <Copy size={14} />}复制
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
          <TerminalSquare size={18} />
          <h2>Ping/连通性命令生成</h2>
        </div>
        <div className="ping-grid">
          <label>
            <span>目标 IP / 域名</span>
            <input value={pingTarget} onChange={e => setPingTarget(e.target.value)} />
          </label>
          <label>
            <span>次数</span>
            <input type="number" min={1} value={pingCount} onChange={e => setPingCount(Number(e.target.value))} />
          </label>
          <label>
            <span>包长 (bytes)</span>
            <input type="number" min={32} value={pingSize} onChange={e => setPingSize(Number(e.target.value))} />
          </label>
          <label>
            <span>间隔 (s)</span>
            <input type="number" min={1} value={pingInterval} onChange={e => setPingInterval(Number(e.target.value))} />
          </label>
        </div>
        <div className="command-cards">
          <div>
            <h4>Windows</h4>
            <code>{pingCommands.win}</code>
            <button onClick={() => copyToClipboard(pingCommands.win, 'ping-win')}>
              {copiedKey === 'ping-win' ? <Check size={14} /> : <Copy size={14} />}复制
            </button>
          </div>
          <div>
            <h4>Linux / macOS</h4>
            <code>{pingCommands.linux}</code>
            <button onClick={() => copyToClipboard(pingCommands.linux, 'ping-linux')}>
              {copiedKey === 'ping-linux' ? <Check size={14} /> : <Copy size={14} />}复制
            </button>
          </div>
        </div>
      </section>

      <section className="tool-section">
        <div className="section-header">
          <Layers3 size={18} />
          <h2>VLAN 规划速览</h2>
        </div>
        <div className="vlan-grid">
          <label>
            <span>命名前缀</span>
            <input value={vlanPrefix} onChange={e => setVlanPrefix(e.target.value)} />
          </label>
          <label>
            <span>起始 VLAN</span>
            <input type="number" min={1} max={4094} value={vlanStart} onChange={e => setVlanStart(Number(e.target.value))} />
          </label>
          <label>
            <span>数量</span>
            <input type="number" min={1} max={50} value={vlanCount} onChange={e => setVlanCount(Number(e.target.value))} />
          </label>
        </div>
        <div className="vlan-table">
          <div className="vlan-header">
            <span>VLAN ID</span>
            <span>名称</span>
            <span>建议子网</span>
          </div>
          {vlanPlan.map(item => (
            <div key={item.vlanId} className="vlan-row">
              <span>{item.vlanId}</span>
              <span>{item.name}</span>
              <span>{item.subnet}</span>
            </div>
          ))}
        </div>
      </section>

      <section className="tool-section">
        <div className="section-header">
          <ActivitySquare size={18} />
          <h2>带宽/吞吐换算</h2>
        </div>
        <div className="bandwidth-grid">
          <label>
            <span>数值</span>
            <input type="number" min={0} value={bandwidthValue} onChange={e => setBandwidthValue(Number(e.target.value))} />
          </label>
          <label>
            <span>单位</span>
            <select value={bandwidthUnit} onChange={e => setBandwidthUnit(e.target.value as typeof bandwidthUnit)}>
              <option value="Gbps">Gbps</option>
              <option value="Mbps">Mbps</option>
              <option value="MB/s">MB/s</option>
            </select>
          </label>
        </div>
        <div className="bandwidth-result">
          <div><span>Gbps</span><strong>{bandwidthResult.Gbps}</strong></div>
          <div><span>Mbps</span><strong>{bandwidthResult.Mbps}</strong></div>
          <div><span>MB/s</span><strong>{bandwidthResult['MB/s']}</strong></div>
          <div><span>Bytes/s</span><strong>{bandwidthResult['Bytes/s']}</strong></div>
        </div>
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


