import { Link, useLocation } from 'react-router-dom'
import {
  Network, BookOpen, BarChart3, Calculator, ChevronDown, Shield, Boxes, GitBranch,
  Activity, Server, Globe2, Share2, Wifi, Wrench, Command, Layers, Zap, Sparkles,
  CircuitBoard, GraduationCap, FlaskConical, Workflow, Cloud, Lock, Sun, Moon,
  Maximize2, Minimize2, Menu, X
} from 'lucide-react'
import { useState, useRef, useEffect } from 'react'
import { useTheme } from '../hooks/useTheme'
import './Layout.css'

interface LayoutProps {
  children: React.ReactNode
}

interface MenuItem {
  path: string
  label: string
  icon: any
}

interface MenuGroup {
  label: string
  items: MenuItem[]
}

export default function Layout({ children }: LayoutProps) {
  const location = useLocation()
  const [expandedGroups, setExpandedGroups] = useState<string | null>(null)
  const [mobileNavOpen, setMobileNavOpen] = useState(false)
  const menuRefs = useRef<{ [key: string]: HTMLDivElement | null }>({})
  const { theme, width, toggleTheme, toggleWidth } = useTheme()

  const menuGroups: MenuGroup[] = [
    {
      label: '基础',
      items: [
        { path: '/osi-model', label: 'OSI模型', icon: BookOpen },
        { path: '/tcp-ip', label: 'TCP/IP', icon: BookOpen },
        { path: '/topology', label: '网络拓扑', icon: BarChart3 },
        { path: '/packet-flow', label: '数据包流动', icon: BarChart3 },
      ]
    },
    {
      label: '中级',
      items: [
        { path: '/protocols', label: '网络协议', icon: BookOpen },
        { path: '/subnet-mask', label: '子网掩码', icon: Calculator },
        { path: '/dhcp', label: 'DHCP协议', icon: Network },
        { path: '/network-devices', label: '网络设备', icon: Server },
        { path: '/fiber-devices', label: '光纤设备', icon: Zap },
        { path: '/fiber-cables', label: '光纤线区别', icon: Sparkles },
        { path: '/mpls-vpn', label: 'MPLS VPN', icon: Activity },
        { path: '/mpls-basics', label: 'MPLS 基础', icon: Layers },
        { path: '/vendor-commands', label: '厂商命令', icon: Command },
      ]
    },
    {
      label: '高级',
      items: [
        { path: '/dynamic-routing', label: '动态路由配置', icon: Activity },
        { path: '/network-tech', label: '组网技术', icon: Globe2 },
        { path: '/routing-switch', label: '路由器 vs 交换机', icon: Share2 },
        { path: '/wlan', label: 'WLAN基础架构', icon: Wifi },
        { path: '/aaa', label: 'AAA认证', icon: Shield },
        { path: '/vlan', label: 'VLAN配置', icon: Boxes },
        { path: '/stp', label: 'STP/RSTP/MSTP', icon: GitBranch },
        { path: '/sdn-intro', label: 'SDN基础', icon: CircuitBoard },
      ]
    },
    {
      label: '企业级',
      items: [
        { path: '/lab/automation', label: '网络自动化', icon: Workflow },
        { path: '/lab/vpc', label: '云网络 VPC', icon: Cloud },
        { path: '/lab/sdwan', label: 'SD-WAN', icon: Globe2 },
        { path: '/lab/ngfw', label: 'NGFW 安全策略', icon: Shield },
        { path: '/lab/ztna', label: '零信任 ZTNA', icon: Lock },
        { path: '/lab/observability', label: '可观测性', icon: Activity },
      ]
    },
    {
      label: '动画实验',
      items: [
        { path: '/lab/encapsulation', label: '封装与解封装', icon: FlaskConical },
        { path: '/lab/tcp-handshake', label: 'TCP 三次握手', icon: FlaskConical },
        { path: '/lab/ospf', label: 'OSPF 收敛', icon: FlaskConical },
        { path: '/lab/vlan-trunk', label: '802.1Q 标签', icon: FlaskConical },
        { path: '/learn', label: '全部实验课', icon: GraduationCap },
      ]
    }
  ]

  const toggleGroup = (groupLabel: string) => {
    setExpandedGroups(prev => prev === groupLabel ? null : groupLabel)
  }

  const isGroupExpanded = (groupLabel: string) => expandedGroups === groupLabel

  const isActive = (path: string) => location.pathname === path

  const isAnyChildActive = (items: MenuItem[]) => {
    return items.some(item => isActive(item.path))
  }

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (expandedGroups) {
        const menuElement = menuRefs.current[expandedGroups]
        if (menuElement && !menuElement.contains(event.target as Node)) {
          setExpandedGroups(null)
        }
      }
    }

    document.addEventListener('mousedown', handleClickOutside)
    return () => {
      document.removeEventListener('mousedown', handleClickOutside)
    }
  }, [expandedGroups])

  // 路由变化时收起移动端抽屉
  useEffect(() => {
    setMobileNavOpen(false)
    setExpandedGroups(null)
  }, [location.pathname])

  // 抽屉打开时锁定背景滚动
  useEffect(() => {
    if (!mobileNavOpen) return
    const prev = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    return () => {
      document.body.style.overflow = prev
    }
  }, [mobileNavOpen])

  return (
    <div className="layout">
      <nav className="navbar">
        <div className="nav-container">
          {/* 移动端：抽屉开关 */}
          <button
            className="nav-toggle icon-btn"
            onClick={() => setMobileNavOpen(v => !v)}
            aria-label={mobileNavOpen ? '关闭菜单' : '打开菜单'}
            aria-expanded={mobileNavOpen}
          >
            {mobileNavOpen ? <X size={18} /> : <Menu size={18} />}
            <span className="icon-btn-text">菜单</span>
          </button>

          {mobileNavOpen && (
            <div
              className="nav-backdrop"
              onClick={() => setMobileNavOpen(false)}
              aria-hidden="true"
            />
          )}

          <div className={`nav-menu ${mobileNavOpen ? 'is-open' : ''}`}>
          <Link
            to="/"
            className={`nav-item ${isActive('/') ? 'active' : ''}`}
          >
            <Network size={18} />
            <span>首页</span>
          </Link>

          <Link
            to="/learn"
            className={`nav-item nav-item-learn ${isActive('/learn') ? 'active' : ''}`}
          >
            <GraduationCap size={18} />
            <span>学习路径</span>
          </Link>

          {menuGroups.map((group) => {
            const hasActiveChild = isAnyChildActive(group.items)
            const isExpanded = isGroupExpanded(group.label)

            return (
              <div
                key={group.label}
                className="menu-group"
                ref={el => menuRefs.current[group.label] = el}
              >
                <button
                  className={`menu-group-header ${hasActiveChild ? 'has-active' : ''} ${isExpanded ? 'expanded' : ''}`}
                  onClick={() => toggleGroup(group.label)}
                  onMouseEnter={() => setExpandedGroups(group.label)}
                >
                  <span>{group.label}</span>
                  <ChevronDown size={16} className={`chevron ${isExpanded ? 'open' : ''}`} />
                </button>

                {isExpanded && (
                  <div className="menu-group-items">
                    {group.items.map((item) => {
                      const Icon = item.icon
                      return (
                        <Link
                          key={item.path}
                          to={item.path}
                          className={`nav-item sub-item ${isActive(item.path) ? 'active' : ''}`}
                          onClick={() => setExpandedGroups(null)}
                        >
                          <Icon size={16} />
                          <span>{item.label}</span>
                        </Link>
                      )
                    })}
                  </div>
                )}
              </div>
            )
          })}

          <Link
            to="/network-tools"
            className={`nav-item ${isActive('/network-tools') ? 'active' : ''}`}
          >
            <Wrench size={18} />
            <span>网络工具箱</span>
          </Link>
          <Link
            to="/vendor-commands"
            className={`nav-item ${isActive('/vendor-commands') ? 'active' : ''}`}
          >
            <Command size={18} />
            <span>厂商命令</span>
          </Link>

          <div className="nav-tools">
            <button
              className="icon-btn"
              onClick={toggleWidth}
              title={width === 'full' ? '切换为舒适宽度' : '宽屏最大化'}
              aria-label={width === 'full' ? '切换为舒适宽度' : '宽屏最大化'}
            >
              {width === 'full' ? <Minimize2 size={16} /> : <Maximize2 size={16} />}
              <span className="icon-btn-text">{width === 'full' ? '舒适' : '最大化'}</span>
            </button>
            <button
              className="icon-btn"
              onClick={toggleTheme}
              title={theme === 'dark' ? '切换为浅色模式' : '切换为深色模式'}
              aria-label={theme === 'dark' ? '切换为浅色模式' : '切换为深色模式'}
            >
              {theme === 'dark' ? <Sun size={16} /> : <Moon size={16} />}
              <span className="icon-btn-text">{theme === 'dark' ? '浅色' : '深色'}</span>
            </button>
          </div>
          </div>
        </div>
      </nav>

      <main className="main-content">{children}</main>

      <footer className="footer">
        <p>© 2024 网络学习平台 - 让网络知识学习变得简单有趣</p>
      </footer>
    </div>
  )
}
