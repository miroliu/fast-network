import { Link, useLocation } from 'react-router-dom'
import { Network, BookOpen, BarChart3, Calculator, ChevronDown, Shield, Boxes, GitBranch, Activity, Server, Globe2, Share2, Wifi, Wrench, Command, Layers, Zap, Sparkles, CircuitBoard } from 'lucide-react'
import { useState, useRef, useEffect } from 'react'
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
  const menuRefs = useRef<{ [key: string]: HTMLDivElement | null }>({})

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
    }
  ]

  const toggleGroup = (groupLabel: string) => {
    setExpandedGroups(prev => prev === groupLabel ? null : groupLabel)
  }

  const isGroupExpanded = (groupLabel: string) => {
    return expandedGroups === groupLabel
  }

  const isActive = (path: string) => {
    return location.pathname === path
  }

  const isAnyChildActive = (items: MenuItem[]) => {
    return items.some(item => isActive(item.path))
  }

  // 点击外部关闭下拉菜单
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

  return (
    <div className="layout">
      <nav className="navbar">
        <div className="nav-container">
          <Link
            to="/"
            className={`nav-item ${isActive('/') ? 'active' : ''}`}
          >
            <Network size={18} />
            <span>首页</span>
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

        </div>
      </nav>

      <main className="main-content">{children}</main>

      <footer className="footer">
        <p>© 2024 网络学习平台 - 让网络知识学习变得简单有趣</p>
      </footer>
    </div>
  )
}

