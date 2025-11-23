import { Link, useLocation } from 'react-router-dom'
import { Network, BookOpen, Brain, BarChart3, Calculator } from 'lucide-react'
import './Layout.css'

interface LayoutProps {
  children: React.ReactNode
}

export default function Layout({ children }: LayoutProps) {
  const location = useLocation()

  const navItems = [
    { path: '/', label: '首页', icon: Network },
    { path: '/osi-model', label: 'OSI模型', icon: BookOpen },
    { path: '/tcp-ip', label: 'TCP/IP', icon: BookOpen },
    { path: '/topology', label: '网络拓扑', icon: BarChart3 },
    { path: '/packet-flow', label: '数据包流动', icon: BarChart3 },
    { path: '/protocols', label: '网络协议', icon: BookOpen },
    { path: '/subnet-mask', label: '子网掩码', icon: Calculator },
    { path: '/quiz', label: '知识测验', icon: Brain },
  ]

  return (
    <div className="layout">
      <header className="header">
        <div className="header-content">
          <div className="logo">
            <Network size={28} />
            <h1>网络学习平台</h1>
          </div>
          <p className="subtitle">从入门到精通</p>
        </div>
      </header>

      <nav className="navbar">
        {navItems.map((item) => {
          const Icon = item.icon
          const isActive = location.pathname === item.path
          return (
            <Link
              key={item.path}
              to={item.path}
              className={`nav-item ${isActive ? 'active' : ''}`}
            >
              <Icon size={18} />
              <span>{item.label}</span>
            </Link>
          )
        })}
      </nav>

      <main className="main-content">{children}</main>

      <footer className="footer">
        <p>© 2024 网络学习平台 - 让网络知识学习变得简单有趣</p>
      </footer>
    </div>
  )
}

