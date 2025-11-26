import { useEffect, useMemo, useState } from 'react'
import { Activity, ListTree, Map, Radio, RefreshCcw, Settings2, ShieldCheck, Wifi, Lightbulb } from 'lucide-react'
import './DynamicRouting.css'

type ProtocolId = 'rip' | 'ospf' | 'eigrp' | 'bgp'

interface ProtocolCard {
  id: ProtocolId
  name: string
  description: string
  metric: string
  bestFor: string
  color: string
}

interface InterfaceInfo {
  id: string
  network: string
  neighbor: string
  bandwidth: number
  delay: number
  enabled: boolean
}

interface RouteEntry {
  destination: string
  nextHop: string
  metric: string
  outgoing: string
  preference: string
}

const protocolCards: ProtocolCard[] = [
  {
    id: 'rip',
    name: 'RIP',
    description: '基于距离矢量的内部网关协议，配置简单，适合小型网络。',
    metric: '跳数（最大15）',
    bestFor: '中小型园区',
    color: '#f97316'
  },
  {
    id: 'ospf',
    name: 'OSPF',
    description: '链路状态协议，使用SPF算法，支持多区域和VLSM/CIDR。',
    metric: 'Cost = 参考带宽 / 接口带宽',
    bestFor: '大型企业网',
    color: '#3b82f6'
  },
  {
    id: 'eigrp',
    name: 'EIGRP',
    description: 'Cisco增强距离矢量协议，DUAL算法，快速收敛。',
    metric: '综合度量（带宽、延迟、可靠性等）',
    bestFor: 'Cisco混合网络',
    color: '#10b981'
  },
  {
    id: 'bgp',
    name: 'BGP',
    description: '路径向量协议，互联网骨干标准，支持复杂策略控制。',
    metric: '路径属性（LocalPref、AS-Path等）',
    bestFor: '跨AS/ISP互联',
    color: '#ef4444'
  }
]

const defaultConfigs = {
  rip: {
    version: 'RIPv2',
    updateTimer: 30,
    invalidTimer: 180,
    splitHorizon: true,
    poisonReverse: true
  },
  ospf: {
    area: '0.0.0.0',
    referenceBandwidth: 100,
    helloTimer: 10,
    deadTimer: 40,
    authentication: 'None'
  },
  eigrp: {
    asn: 100,
    k1: 1,
    k3: 1,
    k2: 0,
    k4: 0,
    k5: 0,
    helloTimer: 5,
    holdTimer: 15
  },
  bgp: {
    asn: 65001,
    routerId: '1.1.1.1',
    keepalive: 30,
    holdTimer: 90,
    routeReflector: false,
    localPreference: 100
  }
}

const defaultInterfaces: InterfaceInfo[] = [
  {
    id: 'Gig0/0',
    network: '10.1.0.0/24',
    neighbor: 'R2',
    bandwidth: 100,
    delay: 10,
    enabled: true
  },
  {
    id: 'Gig0/1',
    network: '10.2.0.0/24',
    neighbor: 'R3',
    bandwidth: 1000,
    delay: 5,
    enabled: true
  },
  {
    id: 'Gig0/2',
    network: '172.16.10.0/24',
    neighbor: 'R4',
    bandwidth: 100,
    delay: 20,
    enabled: true
  },
  {
    id: 'WAN0/0',
    network: '203.0.113.0/30',
    neighbor: 'ISP1',
    bandwidth: 100,
    delay: 50,
    enabled: false
  }
]

const metricLabel: Record<ProtocolId, string> = {
  rip: '跳数',
  ospf: 'Cost',
  eigrp: '综合度量',
  bgp: 'LocalPref'
}

const quickGuide = [
  {
    title: '1. 先选协议',
    detail: '根据网络规模选择 RIP/OSPF/EIGRP/BGP，卡片上有最佳场景提示。',
    icon: Settings2
  },
  {
    title: '2. 填关键参数',
    detail: '定时器、区域号、K值等必须与邻居一致，可直接在左侧表单调整。',
    icon: Activity
  },
  {
    title: '3. 看邻居与同步',
    detail: '右侧进度条展示“发现 → 同步 → 计算 → 安装”的过程，点自动演示即可循环播放。',
    icon: RefreshCcw
  },
  {
    title: '4. 校验接口与路由',
    detail: '底部接口表与路由表实时反映度量结果，关闭接口可立刻看到收敛变化。',
    icon: Wifi
  }
]

export default function DynamicRouting() {
  const [protocol, setProtocol] = useState<ProtocolId>('rip')
  const [protocolConfigs, setProtocolConfigs] = useState(defaultConfigs)
  const [interfaces, setInterfaces] = useState(defaultInterfaces)
  const [activeStep, setActiveStep] = useState(0)
  const [autoPlay, setAutoPlay] = useState(false)
  const [stepLogs, setStepLogs] = useState<string[]>([])
  const [highlightedRoute, setHighlightedRoute] = useState<string | null>(null)
  const [highlightedInterface, setHighlightedInterface] = useState<string | null>(null)
  const [topologyState, setTopologyState] = useState({ from: 'R1', to: 'R2', label: '准备邻居探测' })

  const enabledInterfaces = useMemo(
    () => interfaces.filter(intf => intf.enabled),
    [interfaces]
  )

  useEffect(() => {
    setActiveStep(0)
  }, [protocol, protocolConfigs, interfaces])
  useEffect(() => {
    setInterfaces(prev =>
      prev.map(intf => {
        if (protocol === 'bgp') {
          if (intf.id === 'WAN0/0') return { ...intf, enabled: true }
          return { ...intf, enabled: false }
        }
        if (intf.id === 'WAN0/0') return { ...intf, enabled: false }
        return { ...intf, enabled: true }
      })
    )
    setStepLogs([])
    setHighlightedInterface(null)
    setHighlightedRoute(null)
  }, [protocol])

  const handleConfigChange = (key: string, value: string | number | boolean) => {
    setProtocolConfigs(prev => ({
      ...prev,
      [protocol]: {
        ...prev[protocol],
        [key]: value
      }
    }))
  }

  const toggleInterface = (id: string) => {
    setInterfaces(prev =>
      prev.map(intf =>
        intf.id === id ? { ...intf, enabled: !intf.enabled } : intf
      )
    )
  }

  const updateInterfaceValue = (
    id: string,
    key: 'bandwidth' | 'delay',
    value: number
  ) => {
    setInterfaces(prev =>
      prev.map(intf =>
        intf.id === id ? { ...intf, [key]: value } : intf
      )
    )
  }

  const calcMetric = (intf: InterfaceInfo): string => {
    switch (protocol) {
      case 'rip':
        return `${Math.min(15, Math.ceil(intf.delay / 5))} hop`
      case 'ospf': {
        const ref = protocolConfigs.ospf.referenceBandwidth || 100
        const cost = Math.max(1, Math.floor(ref * 1000 / intf.bandwidth))
        return cost.toString()
      }
      case 'eigrp': {
        const bw = 10_000_000 / intf.bandwidth
        const delay = intf.delay * 10
        const metric = Math.floor(((bw + delay) / 256))
        return metric.toString()
      }
      case 'bgp':
        return protocolConfigs.bgp.localPreference.toString()
      default:
        return '—'
    }
  }

  const routeTable: RouteEntry[] = useMemo(() => {
    return enabledInterfaces.map(intf => ({
      destination: intf.network,
      nextHop: intf.neighbor,
      metric: calcMetric(intf),
      outgoing: intf.id,
      preference: protocol === 'bgp'
        ? (intf.neighbor === 'ISP1' ? 'External' : 'Internal')
        : 'Internal'
    }))
  }, [enabledInterfaces, protocol, protocolConfigs])

  const propagationSteps = useMemo(() => {
    const base = [
      {
        title: '邻居发现',
        detail:
          protocol === 'bgp'
            ? `通过TCP 179建立会话，交换OPEN报文。`
            : `接口发送Hello包，探测与${enabledInterfaces.length}个邻居的连通性。`
      },
      {
        title: '表同步',
        detail:
          protocol === 'rip'
            ? `周期性发送完整路由表（每${protocolConfigs.rip.updateTimer}s）。`
            : protocol === 'ospf'
              ? '通过LSA泛洪同步链路状态数据库。'
              : protocol === 'eigrp'
                ? 'DUAL计算可行后继，生成拓扑表。'
                : '交换路由更新，比较策略与路径属性。'
      },
      {
        title: '度量计算',
        detail: `根据${metricLabel[protocol]}和接口参数计算最优路径。`
      },
      {
        title: '路由安装',
        detail: `将${routeTable.length}条有效路由写入RIB/路由表。`
      }
    ]
    return base
  }, [protocol, protocolConfigs, enabledInterfaces.length, routeTable.length])

  useEffect(() => {
    if (!autoPlay || propagationSteps.length === 0) return
    const timer = setTimeout(() => {
      setActiveStep(prev => (prev + 1) % propagationSteps.length)
    }, 1400)
    return () => clearTimeout(timer)
  }, [autoPlay, propagationSteps.length, activeStep])

  useEffect(() => {
    if (!autoPlay) return
    setActiveStep(0)
    setStepLogs([])
  }, [autoPlay, propagationSteps.length])
  useEffect(() => {
    const step = propagationSteps[activeStep]
    if (!step) return
    const timestamp = new Date().toLocaleTimeString('zh-CN', { minute: '2-digit', second: '2-digit' })
    setStepLogs(prev => {
      const next = [`[${timestamp}] ${step.title} · ${step.detail}`, ...prev]
      return next.slice(0, 5)
    })

    if (step.title.includes('邻居') && enabledInterfaces[0]) {
      setHighlightedInterface(enabledInterfaces[0].id)
      setTopologyState({ from: 'R1', to: enabledInterfaces[0].neighbor, label: 'Hello / Keepalive' })
    } else if (step.title.includes('表同步') && enabledInterfaces[1]) {
      setHighlightedInterface(enabledInterfaces[1].id)
      setTopologyState({ from: 'R1', to: enabledInterfaces[1].neighbor, label: '同步 LSDB / 路由表' })
    } else {
      setHighlightedInterface(null)
      setTopologyState({ from: 'R1', to: '全网', label: '度量计算/安装' })
    }

    if (routeTable.length > 0) {
      if (step.title.includes('度量')) {
        setHighlightedRoute(routeTable[0].destination)
      } else if (step.title.includes('路由安装')) {
        setHighlightedRoute(routeTable[routeTable.length - 1].destination)
      } else {
        setHighlightedRoute(null)
      }
    }
  }, [activeStep, propagationSteps, enabledInterfaces, routeTable])

  useEffect(() => {
    if (!highlightedRoute) return
    const timer = setTimeout(() => setHighlightedRoute(null), 1500)
    return () => clearTimeout(timer)
  }, [highlightedRoute])

  useEffect(() => {
    if (!highlightedInterface) return
    const timer = setTimeout(() => setHighlightedInterface(null), 1500)
    return () => clearTimeout(timer)
  }, [highlightedInterface])

  useEffect(() => {
    if (activeStep >= propagationSteps.length) {
      setActiveStep(0)
    }
  }, [propagationSteps.length, activeStep])

  const helloTimerText = () => {
    if (protocol === 'rip') return `${protocolConfigs.rip.updateTimer}s`
    if (protocol === 'ospf') return `${protocolConfigs.ospf.helloTimer}s`
    if (protocol === 'eigrp') return `${protocolConfigs.eigrp.helloTimer}s`
    return '—'
  }

  const renderProtocolForm = () => {
    switch (protocol) {
      case 'rip':
        return (
          <div className="form-grid">
            <label>
              <span>RIP版本</span>
              <select
                value={protocolConfigs.rip.version}
                onChange={e => handleConfigChange('version', e.target.value)}
              >
                <option value="RIPv1">RIPv1</option>
                <option value="RIPv2">RIPv2</option>
              </select>
            </label>
            <label>
              <span>更新计时器 (s)</span>
              <input
                type="number"
                min={10}
                value={protocolConfigs.rip.updateTimer}
                onChange={e => handleConfigChange('updateTimer', Number(e.target.value))}
              />
            </label>
            <label>
              <span>失效计时器 (s)</span>
              <input
                type="number"
                min={30}
                value={protocolConfigs.rip.invalidTimer}
                onChange={e => handleConfigChange('invalidTimer', Number(e.target.value))}
              />
            </label>
            <label className="checkbox-field">
              <input
                type="checkbox"
                checked={protocolConfigs.rip.splitHorizon}
                onChange={e => handleConfigChange('splitHorizon', e.target.checked)}
              />
              <span>启用Split Horizon</span>
            </label>
            <label className="checkbox-field">
              <input
                type="checkbox"
                checked={protocolConfigs.rip.poisonReverse}
                onChange={e => handleConfigChange('poisonReverse', e.target.checked)}
              />
              <span>Poison Reverse</span>
            </label>
          </div>
        )
      case 'ospf':
        return (
          <div className="form-grid">
            <label>
              <span>Area ID</span>
              <input
                type="text"
                value={protocolConfigs.ospf.area}
                onChange={e => handleConfigChange('area', e.target.value)}
              />
            </label>
            <label>
              <span>参考带宽 (Mbps)</span>
              <input
                type="number"
                min={1}
                value={protocolConfigs.ospf.referenceBandwidth}
                onChange={e =>
                  handleConfigChange('referenceBandwidth', Number(e.target.value))
                }
              />
            </label>
            <label>
              <span>Hello Timer (s)</span>
              <input
                type="number"
                min={1}
                value={protocolConfigs.ospf.helloTimer}
                onChange={e => handleConfigChange('helloTimer', Number(e.target.value))}
              />
            </label>
            <label>
              <span>Dead Timer (s)</span>
              <input
                type="number"
                min={4}
                value={protocolConfigs.ospf.deadTimer}
                onChange={e => handleConfigChange('deadTimer', Number(e.target.value))}
              />
            </label>
            <label>
              <span>认证方式</span>
              <select
                value={protocolConfigs.ospf.authentication}
                onChange={e => handleConfigChange('authentication', e.target.value)}
              >
                <option value="None">无</option>
                <option value="Simple">明文密码</option>
                <option value="MD5">MD5</option>
              </select>
            </label>
          </div>
        )
      case 'eigrp':
        return (
          <div className="form-grid">
            <label>
              <span>AS Number</span>
              <input
                type="number"
                min={1}
                value={protocolConfigs.eigrp.asn}
                onChange={e => handleConfigChange('asn', Number(e.target.value))}
              />
            </label>
            <label>
              <span>Hello Timer (s)</span>
              <input
                type="number"
                min={1}
                value={protocolConfigs.eigrp.helloTimer}
                onChange={e => handleConfigChange('helloTimer', Number(e.target.value))}
              />
            </label>
            <label>
              <span>Hold Timer (s)</span>
              <input
                type="number"
                min={3}
                value={protocolConfigs.eigrp.holdTimer}
                onChange={e => handleConfigChange('holdTimer', Number(e.target.value))}
              />
            </label>
            <div className="k-value-group">
              {(['k1', 'k2', 'k3', 'k4', 'k5'] as const).map(k => (
                <label key={k}>
                  <span>{k.toUpperCase()}</span>
                  <input
                    type="number"
                    min={0}
                    max={1}
                    value={protocolConfigs.eigrp[k]}
                    onChange={e => handleConfigChange(k, Number(e.target.value))}
                  />
                </label>
              ))}
            </div>
          </div>
        )
      case 'bgp':
        return (
          <div className="form-grid">
            <label>
              <span>本地AS号</span>
              <input
                type="number"
                min={1}
                value={protocolConfigs.bgp.asn}
                onChange={e => handleConfigChange('asn', Number(e.target.value))}
              />
            </label>
            <label>
              <span>Router ID</span>
              <input
                type="text"
                value={protocolConfigs.bgp.routerId}
                onChange={e => handleConfigChange('routerId', e.target.value)}
              />
            </label>
            <label>
              <span>Keepalive (s)</span>
              <input
                type="number"
                min={10}
                value={protocolConfigs.bgp.keepalive}
                onChange={e => handleConfigChange('keepalive', Number(e.target.value))}
              />
            </label>
            <label>
              <span>Hold Timer (s)</span>
              <input
                type="number"
                min={30}
                value={protocolConfigs.bgp.holdTimer}
                onChange={e => handleConfigChange('holdTimer', Number(e.target.value))}
              />
            </label>
            <label>
              <span>Local Preference</span>
              <input
                type="number"
                min={0}
                value={protocolConfigs.bgp.localPreference}
                onChange={e =>
                  handleConfigChange('localPreference', Number(e.target.value))
                }
              />
            </label>
            <label className="checkbox-field">
              <input
                type="checkbox"
                checked={protocolConfigs.bgp.routeReflector}
                onChange={e => handleConfigChange('routeReflector', e.target.checked)}
              />
              <span>启用Route Reflector</span>
            </label>
          </div>
        )
      default:
        return null
    }
  }

  return (
    <div className="dynamic-routing-page">
      <header className="page-header">
        <div>
          <h1>动态路由协议配置中心</h1>
          <p>交互式配置RIP、OSPF、EIGRP、BGP，实时观察邻居建立、度量计算与路由安装过程。</p>
        </div>
        <div className="header-actions">
          <button className={`play-btn ${autoPlay ? 'active' : ''}`} onClick={() => setAutoPlay(prev => !prev)}>
            <RefreshCcw size={16} className={autoPlay ? 'spin' : ''} />
            {autoPlay ? '暂停演示' : '自动演示'}
          </button>
        </div>
      </header>

      <section className="plain-guide">
        <div className="guide-heading">
          <Lightbulb size={18} />
          <span>四步理解/操作提示</span>
        </div>
        <div className="guide-grid">
          {quickGuide.map(item => {
            const Icon = item.icon
            return (
              <div key={item.title} className="guide-card">
                <Icon size={18} />
                <div>
                  <strong>{item.title}</strong>
                  <p>{item.detail}</p>
                </div>
              </div>
            )
          })}
        </div>
      </section>

      <section className="topology-section">
        <div className="section-header inline">
          <Map size={18} />
          <h2>拓扑演示</h2>
          <span className="topology-caption">随着步骤或自动演示，连线会跟着亮起来</span>
        </div>
        <div className="topology-board">
          <div className="node core">R1<br /><small>正在模拟</small></div>
          <div className={`link ${autoPlay ? 'animate' : ''}`}>
            <span>{topologyState.label}</span>
          </div>
          <div className="node remote">R2/R3/R4<br /><small>{topologyState.to}</small></div>
        </div>
      </section>

      <section className="protocol-selector">
        {protocolCards.map(card => (
          <div
            key={card.id}
            className={`protocol-card ${protocol === card.id ? 'active' : ''}`}
            style={{ borderColor: card.color }}
            onClick={() => setProtocol(card.id)}
          >
            <div className="card-header">
              <div className="card-icon" style={{ backgroundColor: `${card.color}15`, color: card.color }}>
                <Radio size={18} />
              </div>
              <div>
                <h3>{card.name}</h3>
                <p>{card.bestFor}</p>
              </div>
            </div>
            <p className="card-description">{card.description}</p>
            <div className="card-meta">
              <span>{card.metric}</span>
            </div>
          </div>
        ))}
      </section>

      <div className="routing-content">
        <section className="config-panel">
          <div className="panel-header">
            <Settings2 size={18} />
            <h2>{protocolCards.find(c => c.id === protocol)?.name} 配置</h2>
          </div>
          {renderProtocolForm()}
        </section>

        <section className="telemetry-panel">
          <div className="panel-header">
            <Activity size={18} />
            <h2>邻居与同步状态</h2>
          </div>
          <div className="telemetry-body">
            <div className="telemetry-card">
              <span className="label">邻居数量</span>
              <strong>{enabledInterfaces.length}</strong>
            </div>
            <div className="telemetry-card">
              <span className="label">度量类型</span>
              <strong>{metricLabel[protocol]}</strong>
            </div>
            <div className="telemetry-card">
              <span className="label">跟踪接口</span>
              <strong>{interfaces.length}</strong>
            </div>
          </div>
          <div className="steps-header">
            <ListTree size={16} />
            <span>同步流程</span>
          </div>
          <div className="steps-control">
            <input
              type="range"
              min={0}
              max={Math.max(0, propagationSteps.length - 1)}
              value={activeStep}
              onChange={e => setActiveStep(Number(e.target.value))}
              disabled={autoPlay}
            />
            <span>{activeStep + 1}/{propagationSteps.length}</span>
          </div>
          <div className="steps-status">
            {autoPlay ? '自动演示进行中，稍等片刻即可看到下一步。' : '可拖动上方滑块查看每个阶段。'}
          </div>
          <ul className="steps-list">
            {propagationSteps.map((step, idx) => (
              <li key={step.title} className={idx < activeStep ? 'completed' : idx === activeStep ? 'current' : ''}>
                <div className="step-title">{step.title}</div>
                <p>{step.detail}</p>
              </li>
            ))}
          </ul>
          <div className="steps-log">
            <h3>实时日志</h3>
            {stepLogs.length === 0 ? (
              <p className="log-empty">等待操作，以生成日志。</p>
            ) : (
              <ul>
                {stepLogs.map((log, idx) => (
                  <li key={`${log}-${idx}`}>{log}</li>
                ))}
              </ul>
            )}
          </div>
        </section>
      </div>

      <section className="interfaces-section">
        <div className="section-header">
          <Wifi size={18} />
          <h2>参与路由的接口</h2>
        </div>
        <div className="interfaces-table">
          <div className="table-header">
            <span>接口</span>
            <span>网络</span>
            <span>邻居</span>
            <span>带宽 (Mbps)</span>
            <span>延迟 (µs)</span>
            <span>状态</span>
          </div>
          {interfaces.map(intf => (
            <div
              key={intf.id}
              className={`table-row ${intf.enabled ? '' : 'disabled'} ${highlightedInterface === intf.id ? 'flash' : ''}`}
            >
              <span>{intf.id}</span>
              <span>{intf.network}</span>
              <span>{intf.neighbor}</span>
              <span>
                <input
                  type="number"
                  min={10}
                  value={intf.bandwidth}
                  onChange={e => updateInterfaceValue(intf.id, 'bandwidth', Number(e.target.value))}
                />
              </span>
              <span>
                <input
                  type="number"
                  min={1}
                  value={intf.delay}
                  onChange={e => updateInterfaceValue(intf.id, 'delay', Number(e.target.value))}
                />
              </span>
              <span>
                <label className="toggle">
                  <input
                    type="checkbox"
                    checked={intf.enabled}
                    onChange={() => toggleInterface(intf.id)}
                  />
                  <span />
                </label>
              </span>
            </div>
          ))}
        </div>
      </section>

      <section className="routes-section">
        <div className="section-header">
          <Map size={18} />
          <h2>实时路由表</h2>
        </div>
        <div className="routes-table">
          <div className="table-header">
            <span>目的网络</span>
            <span>下一跳</span>
            <span>{metricLabel[protocol]}</span>
            <span>出口接口</span>
            <span>类型</span>
          </div>
          {routeTable.length === 0 ? (
            <div className="empty-state">
              <p>未启用任何接口，无法生成路由。</p>
            </div>
          ) : (
            routeTable.map(route => (
              <div key={route.destination} className={`table-row ${highlightedRoute === route.destination ? 'flash' : ''}`}>
                <span>{route.destination}</span>
                <span>{route.nextHop}</span>
                <span>{route.metric}</span>
                <span>{route.outgoing}</span>
                <span>{route.preference}</span>
              </div>
            ))
          )}
        </div>
      </section>

      <section className="compliance-section">
        <div className="section-header">
          <ShieldCheck size={18} />
          <h2>配置检查</h2>
        </div>
        <div className="checks-grid">
          <div className="check-card">
            <h3>一致性</h3>
            <p>{enabledInterfaces.length >= 2 ? '具备冗余链路，可实现快速收敛。' : '建议至少启用2个邻居以保证冗余。'}</p>
          </div>
          <div className="check-card">
            <h3>计时器匹配</h3>
            <p>
              {protocol === 'bgp'
                ? `Keepalive:${protocolConfigs.bgp.keepalive}s / Hold:${protocolConfigs.bgp.holdTimer}s`
                : `Hello:${helloTimerText()}`}
            </p>
          </div>
          <div className="check-card">
            <h3>策略建议</h3>
            <p>
              {protocol === 'rip'
                ? '已启用Split Horizon，避免路由环路。'
                : protocol === 'ospf'
                  ? '确保邻居位于同一区域并匹配认证。'
                  : protocol === 'eigrp'
                    ? 'K值需在邻居间保持一致。'
                    : 'External路由建议设置更低LocalPref。'}
            </p>
          </div>
        </div>
      </section>
    </div>
  )
}


