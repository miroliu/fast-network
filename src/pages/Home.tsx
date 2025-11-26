import { Link } from 'react-router-dom'
import { BookOpen, BarChart3, Zap, Network, Layers, Calculator, Shield, Boxes, Server, Globe2, Share2, Wifi, Wrench, Activity, Command, Zap as Bolt, Sparkles } from 'lucide-react'
import './Home.css'

export default function Home() {
  const features = [
    {
      icon: Layers,
      title: 'OSI模型',
      description: '深入理解七层网络模型',
      path: '/osi-model',
      color: '#3b82f6'
    },
    {
      icon: Network,
      title: 'TCP/IP协议',
      description: '掌握互联网核心协议',
      path: '/tcp-ip',
      color: '#8b5cf6'
    },
    {
      icon: BarChart3,
      title: '网络拓扑',
      description: '可视化网络结构',
      path: '/topology',
      color: '#10b981'
    },
    {
      icon: Zap,
      title: '数据包流动',
      description: '动态演示数据包传输',
      path: '/packet-flow',
      color: '#f59e0b'
    },
    {
      icon: BookOpen,
      title: '网络协议',
      description: '学习各种网络协议',
      path: '/protocols',
      color: '#ef4444'
    },
    {
      icon: Calculator,
      title: '子网掩码',
      description: '轻松理解子网划分',
      path: '/subnet-mask',
      color: '#f59e0b'
    },
    {
      icon: Network,
      title: 'DHCP协议',
      description: '动态主机配置协议详解',
      path: '/dhcp',
      color: '#06b6d4'
    },
    {
      icon: Server,
      title: '网络设备',
      description: '路由器、交换机、防火墙部署指南',
      path: '/network-devices',
      color: '#ec4899'
    },
    {
      icon: Bolt,
      title: '光纤设备',
      description: 'OLT/ONU/DWDM 能力与排障工具',
      path: '/fiber-devices',
      color: '#22d3ee'
    },
    {
      icon: Sparkles,
      title: '光纤线区别',
      description: '单模/多模、UPC/APC 动画讲解',
      path: '/fiber-cables',
      color: '#f59e0b'
    },
    {
      icon: Command,
      title: '厂商命令',
      description: '华为/思科/华三常用命令速查',
      path: '/vendor-commands',
      color: '#0ea5e9'
    },
    {
      icon: Activity,
      title: 'MPLS VPN',
      description: 'PE/CE 配置流程与标签转发',
      path: '/mpls-vpn',
      color: '#22c55e'
    },
    {
      icon: Layers,
      title: 'MPLS基础',
      description: '标签栈与PE/P节点直观讲解',
      path: '/mpls-basics',
      color: '#9333ea'
    },
    {
      icon: Shield,
      title: 'AAA认证',
      description: 'RADIUS、TACACS+认证详解',
      path: '/aaa',
      color: '#10b981'
    },
    {
      icon: Wifi,
      title: 'WLAN基础架构',
      description: 'AC/AP角色与部署调优',
      path: '/wlan',
      color: '#0ea5e9'
    },
    {
      icon: Wrench,
      title: '网络工具箱',
      description: '子网/端口/时延速算工具',
      path: '/network-tools',
      color: '#f97316'
    },
    {
      icon: Share2,
      title: '路由/交换',
      description: '三层/二层交换机差异与部署',
      path: '/routing-switch',
      color: '#9333ea'
    },
    {
      icon: Globe2,
      title: '组网技术',
      description: 'VPN、IPSec、SD-WAN交互式指南',
      path: '/network-tech',
      color: '#3b82f6'
    },
    {
      icon: Boxes,
      title: 'VLAN配置',
      description: '虚拟局域网配置与管理',
      path: '/vlan',
      color: '#667eea'
    }
  ]

  return (
    <div className="home">
      <div className="hero">
        <h1>欢迎来到网络学习平台</h1>
        <p className="hero-description">
          通过可视化图表和互动演示，快速掌握网络知识，从基础概念到高级应用
        </p>
      </div>

      <div className="features-grid">
        {features.map((feature) => {
          const Icon = feature.icon
          return (
            <Link key={feature.path} to={feature.path} className="feature-card">
              <div className="feature-icon" style={{ background: `${feature.color}20`, color: feature.color }}>
                <Icon size={32} />
              </div>
              <h3>{feature.title}</h3>
              <p>{feature.description}</p>
            </Link>
          )
        })}
      </div>

      <div className="learning-path">
        <h2>学习路径</h2>
        <div className="path-steps">
          <div className="step">
            <div className="step-number">1</div>
            <h3>基础概念</h3>
            <p>了解OSI模型和TCP/IP协议栈</p>
          </div>
          <div className="step-arrow">→</div>
          <div className="step">
            <div className="step-number">2</div>
            <h3>网络结构</h3>
            <p>学习网络拓扑和数据包传输</p>
          </div>
          <div className="step-arrow">→</div>
          <div className="step">
            <div className="step-number">3</div>
            <h3>协议深入</h3>
            <p>掌握各种网络协议的工作原理</p>
          </div>
          <div className="step-arrow">→</div>
          <div className="step">
            <div className="step-number">4</div>
            <h3>网络设备</h3>
            <p>掌握核心设备选型与部署架构</p>
          </div>
          <div className="step-arrow">→</div>
          <div className="step">
            <div className="step-number">5</div>
            <h3>组网技术</h3>
            <p>理解VPN、IPSec、SD-WAN场景组合</p>
          </div>
        </div>
      </div>
    </div>
  )
}

