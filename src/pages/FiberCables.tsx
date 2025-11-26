import { useMemo, useState } from 'react'
import { Activity, Sparkles, Scissors, Zap } from 'lucide-react'
import './FiberCables.css'

const cableTypes = [
  {
    id: 'sm',
    name: '单模光纤 (Single-mode)',
    color: '#22c55e',
    description: '用“黄色快递车”运单一束光，适合几十到上百公里的骨干/数据中心互联。',
    core: '纤芯直径 8~10μm',
    distance: '最远可达 80km+',
    highlights: ['低衰耗、带宽高', '激光器成本高'],
    bestFor: '城域网/骨干/长距离传输'
  },
  {
    id: 'mm',
    name: '多模光纤 (Multi-mode)',
    color: '#f97316',
    description: '“橙色快递车”运多束光，适合楼宇内短距离互联（≤500m）。',
    core: '纤芯直径 50/62.5μm',
    distance: '常见 100~500m',
    highlights: ['模块成本低', '距离短易色散'],
    bestFor: '楼宇/机房内部连接'
  },
  {
    id: 'apc',
    name: '单模 + APC 圆珠研磨',
    color: '#0ea5e9',
    description: '尾纤采用 8°斜磨角，反射更低，常见于 FTTH/视频监控。',
    core: '单模纤芯 + APC 接头',
    distance: '同单模',
    highlights: ['回波损耗低', '需区分 APC/UPC'],
    bestFor: '接入层、ONU/摄像头等'
  }
]

const connectorPairs = [
  { type: 'UPC', face: '平面-蓝色', detail: '用于常规数据传输，回波损耗约 -50dB。' },
  { type: 'APC', face: '8°斜面-绿色', detail: '专为视频/语音设计，回波损耗可达 -60dB。' }
]

const quickFacts = [
  { label: 'SC', detail: '方形卡扣接口，“插拔方便”；常见于 ODF/配线架。' },
  { label: 'LC', detail: '小型接口，数据中心常用，可在 SFP 模块上看到。' },
  { label: 'FC', detail: '旋钮式连接，机械强度高，多用于老旧设备。' }
]

export default function FiberCables() {
  const [selectedCable, setSelectedCable] = useState(cableTypes[0])
  const [distance, setDistance] = useState(5)
  const [lightSpeed, setLightSpeed] = useState(0.67) // 比光速慢多少

  const delayEstimate = useMemo(() => {
    const speed = 300 * lightSpeed // km/ms
    return ((distance / speed) * 1000).toFixed(2)
  }, [distance, lightSpeed])

  return (
    <div className="fiber-cables-page">
      <header className="page-hero">
        <h1>光纤线怎么挑？</h1>
        <p>用颜色、图例、动画带你了解单模 vs 多模、UPC vs APC、常用接口的差异。</p>
      </header>

      <section className="cable-selector">
        <div className="section-header">
          <Zap size={18} />
          <h2>光纤类型卡片</h2>
        </div>
        <div className="cable-grid">
          {cableTypes.map(cable => (
            <button
              key={cable.id}
              className={`cable-card ${selectedCable.id === cable.id ? 'active' : ''}`}
              onClick={() => setSelectedCable(cable)}
            >
              <span className="cable-dot" style={{ background: cable.color }} />
              <h3>{cable.name}</h3>
              <p>{cable.description}</p>
            </button>
          ))}
        </div>
        <div className="cable-detail">
          <div>
            <strong>纤芯/传输距离</strong>
            <p>{selectedCable.core} · {selectedCable.distance}</p>
          </div>
          <div>
            <strong>亮点 / 注意</strong>
            <ul>
              {selectedCable.highlights.map(item => <li key={item}>{item}</li>)}
            </ul>
          </div>
          <div>
            <strong>推荐场景</strong>
            <p>{selectedCable.bestFor}</p>
          </div>
        </div>
      </section>

      <section className="connector-section">
        <div className="section-header">
          <Scissors size={18} />
          <h2>UPC vs APC 小动画</h2>
        </div>
        <div className="connector-grid">
          {connectorPairs.map(conn => (
            <div key={conn.type} className="connector-card">
              <h4>{conn.type}</h4>
              <div className={`connector-face ${conn.type.toLowerCase()}`}>
                <div className="fiber-line" />
                <div className="reflection" />
              </div>
              <p>{conn.face}</p>
              <small>{conn.detail}</small>
            </div>
          ))}
        </div>
      </section>

      <section className="delay-section">
        <div className="section-header">
          <Activity size={18} />
          <h2>光速 vs 距离滑杆</h2>
        </div>
        <div className="delay-grid">
          <label>
            <span>距离 (km)</span>
            <input type="range" min={1} max={50} value={distance} onChange={e => setDistance(Number(e.target.value))} />
            <strong>{distance} km</strong>
          </label>
          <label>
            <span>材料折射率 (越小越接近光速)</span>
            <input type="range" min={0.6} max={0.7} step={0.01} value={lightSpeed} onChange={e => setLightSpeed(Number(e.target.value))} />
            <strong>{lightSpeed.toFixed(2)} × c</strong>
          </label>
        </div>
        <p className="delay-result">单程延迟 ≈ {delayEstimate} μs</p>
      </section>

      <section className="quick-facts">
        <div className="section-header">
          <Sparkles size={18} />
          <h2>接口速记卡片</h2>
        </div>
        <div className="facts-grid">
          {quickFacts.map(item => (
            <div key={item.label} className="fact-card">
              <strong>{item.label}</strong>
              <p>{item.detail}</p>
            </div>
          ))}
        </div>
      </section>
    </div>
  )
}


