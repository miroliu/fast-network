import { useMemo, useState } from 'react'
import { Activity, Network, Zap, CircuitBoard, Info, Sparkles, ToggleLeft, ToggleRight } from 'lucide-react'
import './SdnIntro.css'

const planes = [
  { id: 'app', name: '应用层', desc: '业务/策略（如流量工程、ACL、负载均衡）' },
  { id: 'control', name: '控制层', desc: '集中控制器（SDN Controller），负责下发流表' },
  { id: 'data', name: '转发层', desc: '交换机/路由器，只关心“怎么转发”' }
]

const controllerFlows = [
  { id: 'newflow', title: '新流量进入', detail: '交换机不知道怎么走 → 报文转发给控制器' },
  { id: 'decision', title: '控制器做决策', detail: '根据策略/拓扑计算路径，生成 Flow Entry' },
  { id: 'program', title: '下发流表', detail: '控制器通过 OpenFlow/gRPC 等协议下发规则' },
  { id: 'fastpath', title: '交换机线速转发', detail: '后续流量直接匹配流表，不再上报控制器' }
]

const sdnBenefits = [
  { label: '集中编排', detail: '一处改策略，网络全体同步' },
  { label: '可编程', detail: 'API/自动化创造新业务' },
  { label: '可视化', detail: '控制器掌握全网拓扑与实时状态' }
]

const sdnUseCases = [
  { title: '数据中心', detail: '自动创建/撤销租户网络，配合云平台裸金属/虚拟机' },
  { title: '校园/园区', detail: '统一 NAC + ACL，下发一套策略到所有接入交换机' },
  { title: 'WAN / SD-WAN', detail: '根据应用/链路质量动态选路' }
]

const analogies = [
  { title: '传统：出租车司机自己找路', detail: '每台设备独立运行协议与策略，容易出现路径不一致、收敛慢。' },
  { title: 'SDN：导航平台统一指挥', detail: '控制器像“地图大脑”，实时掌握全网，告诉交换机怎么走。' }
]

const southProtocols = [
  { name: 'OpenFlow', desc: '下发流表 + 获取统计，是经典的南向协议。' },
  { name: 'NETCONF/RESTCONF', desc: '基于 XML/HTTP，适合配置模型（YANG）。' },
  { name: 'gRPC / gNMI', desc: '现代接口，配合 protobuf，实现高效遥测与配置。' }
]

export default function SdnIntro() {
  const [activePlane, setActivePlane] = useState(planes[0])
  const [activeStep, setActiveStep] = useState(controllerFlows[0])
  const [automationLevel, setAutomationLevel] = useState(60)
  const [isLegacy, setIsLegacy] = useState(true)
  const [protocolIndex, setProtocolIndex] = useState(0)

  const automationTip = useMemo(() => {
    if (automationLevel < 40) return '更多依赖人工配置，变更慢但较可控。'
    if (automationLevel < 80) return '半自动 + 审批模式，适合大多数企业。'
    return '高度自动化，全自动编排，但需要完善的回滚与监控。'
  }, [automationLevel])

  const legacyTip = isLegacy
    ? '传统网络：每台交换机独立运行 OSPF/BGP，变更需逐台 SSH，策略易失控。'
    : 'SDN 网络：控制器集中下发，交换机只需执行流表，像导航系统统一调度。'

  return (
    <div className="sdn-page">
      <header className="page-hero">
        <h1>软件定义网络（SDN）</h1>
        <p>把控制权集中到“网络大脑”，交换机负责执行，控制器负责思考，让网络像自动驾驶一样可编程。</p>
      </header>

      <section className="plane-section">
        <div className="section-header">
          <Network size={18} />
          <h2>三层架构</h2>
        </div>
        <div className="plane-grid">
          {planes.map(plane => (
            <button
              key={plane.id}
              className={`plane-card ${activePlane.id === plane.id ? 'active' : ''}`}
              onClick={() => setActivePlane(plane)}
            >
              <h3>{plane.name}</h3>
              <p>{plane.desc}</p>
            </button>
          ))}
        </div>
      </section>

      <section className="comparison-section">
        <div className="section-header">
          <Zap size={18} />
          <h2>传统 vs SDN</h2>
        </div>
        <button className="legacy-toggle" onClick={() => setIsLegacy(prev => !prev)}>
          {isLegacy ? <ToggleLeft size={18} /> : <ToggleRight size={18} />}
          <span>{isLegacy ? '传统网络视角' : 'SDN视角'}</span>
        </button>
        <p className="legacy-tip">{legacyTip}</p>
      </section>

      <section className="flow-section">
        <div className="section-header">
          <Activity size={18} />
          <h2>控制器如何下发流表？</h2>
        </div>
        <div className="flow-grid">
          {controllerFlows.map(step => (
            <button
              key={step.id}
              className={`flow-card ${activeStep.id === step.id ? 'active' : ''}`}
              onClick={() => setActiveStep(step)}
            >
              <div>
                <h4>{step.title}</h4>
                <p>{step.detail}</p>
              </div>
            </button>
          ))}
        </div>
        <div className="switch-animation">
          <p>{activeStep.title}：{activeStep.detail}</p>
        </div>
      </section>

      <section className="benefit-section">
        <div className="section-header">
          <Sparkles size={18} />
          <h2>好处速览</h2>
        </div>
        <div className="benefit-grid">
          {sdnBenefits.map(benefit => (
            <div key={benefit.label} className="benefit-card">
              <h4>{benefit.label}</h4>
              <p>{benefit.detail}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="protocol-section">
        <div className="section-header">
          <CircuitBoard size={18} />
          <h2>控制器怎么“发号施令”</h2>
        </div>
        <div className="protocol-grid">
          {southProtocols.map((proto, idx) => (
            <button
              key={proto.name}
              className={`protocol-card ${protocolIndex === idx ? 'active' : ''}`}
              onClick={() => setProtocolIndex(idx)}
            >
              <h4>{proto.name}</h4>
              <p>{proto.desc}</p>
            </button>
          ))}
        </div>
      </section>

      <section className="automation-section">
        <div className="section-header">
          <CircuitBoard size={18} />
          <h2>自动化程度滑杆</h2>
        </div>
        <label className="slider-field">
          <span>自动化比例</span>
          <input
            type="range"
            min={0}
            max={100}
            value={automationLevel}
            onChange={e => setAutomationLevel(Number(e.target.value))}
          />
          <strong>{automationLevel}%</strong>
        </label>
        <p className="automation-tip">{automationTip}</p>
      </section>

      <section className="usecase-section">
        <div className="section-header">
          <Info size={18} />
          <h2>常见落地场景</h2>
        </div>
        <div className="usecase-grid">
          {sdnUseCases.map(use => (
            <div key={use.title} className="usecase-card">
              <h4>{use.title}</h4>
              <p>{use.detail}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="analogy-section">
        <div className="section-header">
          <Info size={18} />
          <h2>生活化比喻</h2>
        </div>
        <div className="analogy-grid">
          {analogies.map(item => (
            <div key={item.title} className="analogy-card">
              <h4>{item.title}</h4>
              <p>{item.detail}</p>
            </div>
          ))}
        </div>
      </section>
    </div>
  )
}


