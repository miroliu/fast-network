import { useState } from 'react'
import type { LucideIcon } from 'lucide-react'
import { Network, Shield, Server, Wifi, Cpu } from 'lucide-react'
import './NetworkDevices.css'

interface DeviceType {
  id: 'router' | 'switch' | 'firewall' | 'wireless' | 'server'
  name: string
  icon: LucideIcon
  color: string
  description: string
  highlights: string[]
  bestFor: string
}

const deviceTypes: DeviceType[] = [
  {
    id: 'router',
    name: '路由器',
    icon: Network,
    color: '#2563eb',
    description: '连接不同网络并执行最优路径选择，是企业边界与广域网互联的核心。',
    highlights: ['多协议路由选择', '策略路由与NAT转换', '冗余与高可用设计'],
    bestFor: '广域网互联、分支访问、SD-WAN场景'
  },
  {
    id: 'switch',
    name: '交换机',
    icon: Cpu,
    color: '#10b981',
    description: '在二层/三层转发帧与数据包，构建高带宽的园区或数据中心网络。',
    highlights: ['VLAN/Trunk划分', 'ACL与QoS', '堆叠与虚拟化'],
    bestFor: '园区汇聚、数据中心接入、服务器成组连接'
  },
  {
    id: 'firewall',
    name: '防火墙',
    icon: Shield,
    color: '#f97316',
    description: '基于安全策略过滤流量，可扩展至入侵防御与零信任能力。',
    highlights: ['状态检测与应用识别', '入侵防御/杀毒', 'VPN与分区隔离'],
    bestFor: '南北向/东西向安全控制、合规隔离'
  },
  {
    id: 'wireless',
    name: '无线控制器',
    icon: Wifi,
    color: '#ec4899',
    description: '集中管理AP，实现无线射频调优、漫游与安全认证。',
    highlights: ['射频自动调优', '漫游与切换优化', '访客与企业双域认证'],
    bestFor: '大面积无线覆盖、办公/校园漫游'
  },
  {
    id: 'server',
    name: '网络服务器',
    icon: Server,
    color: '#8b5cf6',
    description: '提供DHCP、DNS、AAA等基础服务，是网络平稳运行的支撑。',
    highlights: ['冗余服务池', '日志与可观测性', '自动化与API管理'],
    bestFor: '网络基础服务、身份认证、配置编排'
  }
]

const layerProfiles = [
  {
    name: '接入层',
    focus: '终端接入与安全防护',
    checklist: ['PoE/多速率端口', '端口隔离与802.1X', '有线无线统一接入']
  },
  {
    name: '汇聚层',
    focus: '策略控制与冗余汇总',
    checklist: ['链路聚合/堆叠', '策略路由与ACL', '双上联冗余设计']
  },
  {
    name: '核心层',
    focus: '高可靠、低时延转发',
    checklist: ['全冗余架构', '快速收敛协议', '独立的安全隔离域']
  }
]

const deploymentTips = [
  { title: '容量规划', detail: '按峰值×1.3 规划端口与吞吐冗余，避免早期瓶颈。' },
  { title: '可观测性', detail: '启用NetFlow/Telemetry，结合Syslog与NTP保持时间同步。' },
  { title: '自动化', detail: '使用Ansible/NETCONF推送配置，结合Git记录变更。' },
  { title: '安全基线', detail: '关闭未使用的服务与端口，最小权限的管理账号。' }
]

export default function NetworkDevices() {
  const [selectedDevice, setSelectedDevice] = useState<DeviceType>(deviceTypes[0])

  return (
    <div className="network-devices-page">
      <div className="page-hero">
        <h1>网络设备选型与部署</h1>
        <p>
          梳理核心网络设备的职责、能力差异与部署要点，帮助你快速搭建稳定、安全、可扩展的网络架构。
        </p>
      </div>

      <section className="device-selector">
        <div className="section-header">
          <h2>核心设备类型</h2>
          <p>点击卡片查看每类设备的职责与最佳实践。</p>
        </div>
        <div className="device-card-grid">
          {deviceTypes.map(device => {
            const Icon = device.icon
            const isActive = selectedDevice.id === device.id
            return (
              <button
                key={device.id}
                className={`device-card ${isActive ? 'active' : ''}`}
                onClick={() => setSelectedDevice(device)}
              >
                <span className="device-icon" style={{ color: device.color, backgroundColor: `${device.color}10` }}>
                  <Icon size={28} />
                </span>
                <div>
                  <h3>{device.name}</h3>
                  <p>{device.description}</p>
                </div>
              </button>
            )
          })}
        </div>

        <div className="device-detail">
          <div className="detail-header">
            <span>推荐场景</span>
            <p>{selectedDevice.bestFor}</p>
          </div>
          <ul>
            {selectedDevice.highlights.map(item => (
              <li key={item}>{item}</li>
            ))}
          </ul>
        </div>
      </section>

      <section className="layer-design">
        <div className="section-header">
          <h2>三层架构设计要点</h2>
          <p>按接入层、汇聚层、核心层拆解能力，快速复用在园区或中型企业网络。</p>
        </div>
        <div className="layer-grid">
          {layerProfiles.map(layer => (
            <div key={layer.name} className="layer-card">
              <h3>{layer.name}</h3>
              <p className="layer-focus">{layer.focus}</p>
              <ul>
                {layer.checklist.map(item => (
                  <li key={item}>{item}</li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </section>

      <section className="deployment-tips">
        <div className="section-header">
          <h2>部署与运维建议</h2>
          <p>从容量、可观测性、自动化与安全四个方面建立可持续的网络运维体系。</p>
        </div>
        <div className="tips-grid">
          {deploymentTips.map(tip => (
            <div key={tip.title} className="tip-card">
              <h3>{tip.title}</h3>
              <p>{tip.detail}</p>
            </div>
          ))}
        </div>
      </section>
    </div>
  )
}


