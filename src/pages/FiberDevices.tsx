import { useMemo, useState } from 'react'
import { Zap, ActivitySquare, ShieldCheck, Search, Info, Cable } from 'lucide-react'
import './FiberDevices.css'

const deviceTypes = [
  {
    id: 'olt',
    name: 'OLT（光线路终端）',
    description: '机房“光交换机”，把一束光拆分成很多支路，服务多个用户。',
    highlights: ['PON 口密度', '保护/倒换', '多业务板卡（语音/视频）'],
    notes: '常见 GPON / XG(S)-PON，需关注电源冗余和热插拔板卡。',
    checklist: ['确认 PON 接口类型与许可', '规划分光比（1:32 / 1:64）', '配置 DBA / QoS 策略']
  },
  {
    id: 'onu',
    name: 'ONU/ONT（用户侧光猫）',
    description: '用户端的小盒子，把光信号“翻译”成网线/Wi-Fi/语音。',
    highlights: ['桥模式/路由模式', 'FXS 语音口', 'Wi-Fi 6 / 多 GE 端口'],
    notes: '需检查 SN/LOID、光功率在 -27~-8 dBm 之间。',
    checklist: ['绑定 SN/LOID 与 VLAN', '测量 ONU 光功率', '设置 Wi-Fi / 语音参数']
  },
  {
    id: 'dwdm',
    name: 'DWDM/CWDM 传输设备',
    description: '把多束不同颜色的光叠在一根光纤里，实现超大带宽传输。',
    highlights: ['波分复用/解复用', 'EDFA 光放大', 'ROADM 动态调度'],
    notes: '部署前要算好光功率预算，必要时加放大器。',
    checklist: ['规划波长与网元', '配置保护/倒换', '开启光层 OTDR 监控']
  }
]

const fiberFaq = [
  { q: '光功率预算怎么算？', a: '总衰耗 = 光缆距离 × 单位衰耗 + 连接器/熔纤损耗，总衰耗 < 发光功率 - 接收灵敏度即可。' },
  { q: 'PON 分光比怎么选？', a: '越大的分光比覆盖越多用户，但单用户带宽越低，需结合业务类型选择 1:32 或 1:64。' },
  { q: 'DWDM 里 EDFA 有什么作用？', a: 'EDFA 是光放大器，可补偿长距离传输的衰耗，常在80km以上链路部署。' }
]

const diagCommands = [
  { vendor: '华为', cmd: 'display ont info summary', note: '列出 OLT 上所有 ONU 的在线/离线状态' },
  { vendor: '华为', cmd: 'display optical-module', note: '查询光模块速率、温度与光功率' },
  { vendor: '思科', cmd: 'show interface transceiver detail', note: '输出 SFP/SFP+ 实时光功率与告警' },
  { vendor: '华三', cmd: 'display ont auto-find', note: '列出未注册 ONU，方便批量开局' },
  { vendor: '华为', cmd: 'display pon power attenuation', note: '查看各用户光衰耗，定位故障' }
]

const scenarioTips = [
  { label: '园区/楼宇', detail: '建议分光比 1:32，终端密集时保留冗余 PON 口，并启用 5G/6G 混合覆盖。' },
  { label: '小区/住宅', detail: '合路广播/语音等业务可共用 OLT，需关注备用电源与雷击防护。' },
  { label: '数据中心互联', detail: 'DWDM + 40/80 波长复用，配合 ROADM 可按需切换路径。' }
]

export default function FiberDevices() {
  const [selectedDevice, setSelectedDevice] = useState(deviceTypes[0])
  const [faqFilter, setFaqFilter] = useState('')
  const [powerBudget, setPowerBudget] = useState({ tx: -3, rx: -25, distance: 10, connectorLoss: 1.5 })

  const filteredFaq = fiberFaq.filter(item =>
    item.q.toLowerCase().includes(faqFilter.toLowerCase()) ||
    item.a.toLowerCase().includes(faqFilter.toLowerCase())
  )

  const lossEstimate = useMemo(() => {
    const fiberLoss = powerBudget.distance * 0.35 // dB/km for single-mode
    const totalLoss = fiberLoss + powerBudget.connectorLoss
    const margin = powerBudget.tx - powerBudget.rx - totalLoss
    return {
      fiberLoss: fiberLoss.toFixed(2),
      totalLoss: totalLoss.toFixed(2),
      margin: margin.toFixed(2)
    }
  }, [powerBudget])

  return (
    <div className="fiber-page">
      <header className="page-hero">
        <h1>光纤接入与传输设备</h1>
        <p>从 OLT、ONU 到 DWDM，掌握常见光纤设备的能力、部署要点与排障技巧。</p>
      </header>

      <section className="device-section">
        <div className="section-header">
          <Zap size={18} />
          <h2>设备角色一览</h2>
        </div>
        <div className="device-grid">
          {deviceTypes.map(device => (
            <button
              key={device.id}
              className={`device-card ${selectedDevice.id === device.id ? 'active' : ''}`}
              onClick={() => setSelectedDevice(device)}
            >
              <h3>{device.name}</h3>
              <p>{device.description}</p>
            </button>
          ))}
        </div>
        <div className="device-detail">
          <h3>{selectedDevice.name}</h3>
          <p>{selectedDevice.notes}</p>
          <div className="scenario-list">
            {scenarioTips.map(tip => (
              <div key={tip.label}>
                <strong><Cable size={14} /> {tip.label}</strong>
                <p>{tip.detail}</p>
              </div>
            ))}
          </div>
          <div className="detail-grid">
            <div>
              <strong>能力亮点</strong>
              <ul>
                {selectedDevice.highlights.map(item => <li key={item}>{item}</li>)}
              </ul>
            </div>
            <div>
              <strong>部署核对</strong>
              <ul>
                {selectedDevice.checklist.map(item => <li key={item}>{item}</li>)}
              </ul>
            </div>
          </div>
        </div>
      </section>

      <section className="faq-section">
        <div className="section-header">
          <ActivitySquare size={18} />
          <h2>FAQ / 经验小贴士</h2>
        </div>
        <label className="search-field">
          <Search size={16} />
          <input
            value={faqFilter}
            onChange={e => setFaqFilter(e.target.value)}
            placeholder="搜索光功率、分光比等关键词"
          />
        </label>
        <div className="faq-grid">
          {filteredFaq.map(item => (
            <div key={item.q} className="faq-card">
              <strong>{item.q}</strong>
              <p>{item.a}</p>
            </div>
          ))}
          {filteredFaq.length === 0 && <p className="hint">没有匹配的条目，可换个关键词。</p>}
        </div>
      </section>

      <section className="diag-section">
        <div className="section-header">
          <ShieldCheck size={18} />
          <h2>常用排障命令</h2>
        </div>
        <div className="diag-grid">
          {diagCommands.map(item => (
            <div key={item.cmd} className="diag-card">
              <h4>{item.vendor}</h4>
              <p>{item.cmd}</p>
              <small>{item.note}</small>
            </div>
          ))}
        </div>
      </section>

      <section className="budget-section">
        <div className="section-header">
          <Info size={18} />
          <h2>光功率预算小工具</h2>
        </div>
        <div className="budget-grid">
          <label>
            <span>发射功率 (dBm)</span>
            <input
              type="number"
              value={powerBudget.tx}
              onChange={e => setPowerBudget(prev => ({ ...prev, tx: Number(e.target.value) }))}
            />
          </label>
          <label>
            <span>接收灵敏度 (dBm)</span>
            <input
              type="number"
              value={powerBudget.rx}
              onChange={e => setPowerBudget(prev => ({ ...prev, rx: Number(e.target.value) }))}
            />
          </label>
          <label>
            <span>光缆距离 (km)</span>
            <input
              type="number"
              min={0}
              value={powerBudget.distance}
              onChange={e => setPowerBudget(prev => ({ ...prev, distance: Number(e.target.value) }))}
            />
          </label>
          <label>
            <span>连接器/熔纤损耗 (dB)</span>
            <input
              type="number"
              min={0}
              value={powerBudget.connectorLoss}
              onChange={e => setPowerBudget(prev => ({ ...prev, connectorLoss: Number(e.target.value) }))}
            />
          </label>
        </div>
        <div className="budget-result">
          <div>
            <span>光缆损耗</span>
            <strong>{lossEstimate.fiberLoss} dB</strong>
          </div>
          <div>
            <span>总衰耗</span>
            <strong>{lossEstimate.totalLoss} dB</strong>
          </div>
          <div>
            <span>余量</span>
            <strong>{lossEstimate.margin} dB</strong>
          </div>
        </div>
        <p className="hint">余量 &gt; 3 dB 较健康，若为负数需要调整分光比或增加光放大器。</p>
      </section>
    </div>
  )
}


