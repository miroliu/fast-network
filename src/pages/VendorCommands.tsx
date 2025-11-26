import { useState } from 'react'
import { Copy, Search, Command, Info, Check } from 'lucide-react'
import './VendorCommands.css'
import { copyText } from '../utils/copyText'

type Vendor = 'huawei' | 'cisco' | 'h3c'
type Category = 'interface' | 'routing' | 'diagnostic'

const vendorNames: Record<Vendor, string> = {
  huawei: '华为',
  cisco: '思科',
  h3c: '华三'
}

const categoryNames: Record<Category, string> = {
  interface: '接口 / VLAN',
  routing: '路由 / VRF',
  diagnostic: '排障 / 诊断'
}

const commandLibrary: Record<Vendor, Record<Category, Array<{ title: string, cmd: string, note: string }>>> = {
  huawei: {
    interface: [
      {
        title: '创建 VLAN + 接口加入',
        cmd: `system-view
vlan 10
interface GigabitEthernet0/0/1
 port link-type access
 port default vlan 10`,
        note: '华为接口配置在 system-view 下完成，注意保存。'
      },
      {
        title: '三层子接口（Dot1Q）',
        cmd: `interface GigabitEthernet0/0/0.10
 vlan-type dot1q 10
 ip address 10.10.10.1 255.255.255.0`,
        note: '记得在主接口上执行 undo shutdown。'
      }
    ],
    // etc ...
    routing: [
      {
        title: 'OSPF 基础配置',
        cmd: `ospf 1 router-id 1.1.1.1
area 0
 network 10.10.10.0 0.0.0.255`,
        note: '华为 OSPF 默认使用 wildcard mask。'
      },
      {
        title: '路由策略匹配前缀',
        cmd: `ip ip-prefix VPN permit 10.0.0.0 16
route-policy IMPORT permit node 10
 if-match ip-prefix VPN
 apply cost 50`,
        note: '常与 BGP import/export-policy 配合。'
      }
    ],
    diagnostic: [
      {
        title: '查看接口/光模块',
        cmd: `display interface GigabitEthernet0/0/1
display transceiver verbose GigabitEthernet0/0/1`,
        note: '输出含接口状态、错误计数、光功率等信息。'
      },
      {
        title: '标签/MPLS 排障',
        cmd: `display mpls lsp
display bgp vpnv4 all routing-table`,
        note: '检查标签分发与 VPNv4 路由。'
      }
    ]
  },
  cisco: {
    interface: [
      {
        title: 'Interface + VLAN',
        cmd: `configure terminal
vlan 10
interface GigabitEthernet0/0
 switchport mode access
 switchport access vlan 10`,
        note: 'Cisco 需 exit 逐层返回；记得 write memory。'
      },
      {
        title: '子接口 Dot1Q',
        cmd: `interface GigabitEthernet0/0.10
 encapsulation dot1Q 10
 ip address 10.10.10.1 255.255.255.0`,
        note: '主接口需 no shutdown。'
      }
    ],
    routing: [
      {
        title: 'OSPF',
        cmd: `router ospf 1
 router-id 1.1.1.1
 network 10.10.10.0 0.0.0.255 area 0`,
        note: 'Cisco 也使用 wildcard mask。'
      },
      {
        title: 'VRF + BGP',
        cmd: `ip vrf CUST_A
 rd 65000:10
 route-target export 65000:10
 route-target import 65000:10
!
router bgp 65000
 address-family ipv4 vrf CUST_A
  neighbor 10.1.1.2 remote-as 65010`,
        note: 'VRF 下的 BGP 在 address-family 中配置。'
      }
    ],
    diagnostic: [
      {
        title: '查看 BGP 邻居',
        cmd: `show ip bgp summary
show ip bgp vpnv4 all`,
        note: '加 detail 追踪路径属性。'
      },
      {
        title: '接口/错误',
        cmd: `show interface GigabitEthernet0/0
show controllers`,
        note: '重点关注 input/output errors。'
      }
    ]
  },
  h3c: {
    interface: [
      {
        title: 'VLAN + 接口',
        cmd: `system-view
vlan 10
interface GigabitEthernet1/0/1
 port link-type access
 port access vlan 10`,
        note: 'H3C 操作风格与华为相近。'
      },
      {
        title: 'Trunk 封装',
        cmd: `interface Ten-GigabitEthernet1/0/24
 port link-type trunk
 port trunk permit vlan 10 20 30`,
        note: '默认 trunk 允许所有 VLAN，建议显式指定。'
      }
    ],
    routing: [
      {
        title: 'ISIS / OSPF',
        cmd: `isis 1
 network-entity 49.0001.0000.0000.0001.00
interface GigabitEthernet1/0/1
 isis enable 1`,
        note: 'H3C/华为上 ISIS 常用，配置方式类似。'
      },
      {
        title: 'BGP 简例',
        cmd: `bgp 65000
 router-id 2.2.2.2
 peer 10.1.1.2 as-number 65010`,
        note: '使用 peer group 减少重复配置。'
      }
    ],
    diagnostic: [
      {
        title: 'Display 命令',
        cmd: `display current-configuration
display ip routing-table`,
        note: '输出可 pipe include 关键字。'
      },
      {
        title: 'MPLS/VPN',
        cmd: `display mpls ldp peer
display vpn-instance`,
        note: '检查标签会话与 VRF 状态。'
      }
    ]
  }
}

export default function VendorCommands() {
  const [vendor, setVendor] = useState<Vendor>('huawei')
  const [category, setCategory] = useState<Category>('interface')
  const [keyword, setKeyword] = useState('')
  const [copiedKey, setCopiedKey] = useState<string | null>(null)

  const handleCopy = async (text: string, key: string) => {
    const success = await copyText(text)
    if (success) {
      setCopiedKey(key)
      setTimeout(() => setCopiedKey(null), 2000)
    }
  }

  const commands = commandLibrary[vendor][category].filter(item =>
    item.title.toLowerCase().includes(keyword.toLowerCase()) ||
    item.cmd.toLowerCase().includes(keyword.toLowerCase())
  )

  return (
    <div className="vendor-page">
      <header className="page-hero">
        <h1>厂商常用基础命令速查</h1>
        <p>覆盖华为、思科、华三，按场景分类，支持关键词搜索与一键复制。</p>
      </header>

      <section className="selector-panel">
        <div className="toggle-group">
          {(['huawei', 'cisco', 'h3c'] as const).map(item => (
            <button
              key={item}
              className={vendor === item ? 'active' : ''}
              onClick={() => setVendor(item)}
            >
              {vendorNames[item]}
            </button>
          ))}
        </div>
        <div className="toggle-group">
          {(['interface', 'routing', 'diagnostic'] as const).map(item => (
            <button
              key={item}
              className={category === item ? 'active' : ''}
              onClick={() => setCategory(item)}
            >
              {categoryNames[item]}
            </button>
          ))}
        </div>
        <label className="search-field">
          <Search size={16} />
          <input
            value={keyword}
            onChange={e => setKeyword(e.target.value)}
            placeholder="搜索关键字，例如 bgp / interface"
          />
        </label>
      </section>

      <section className="command-section">
        {commands.length === 0 ? (
          <p className="hint">暂无匹配的命令，请尝试其他关键词。</p>
        ) : (
          <div className="command-grid">
            {commands.map((item, idx) => (
              <div key={`${item.title}-${idx}`} className="command-card">
                <div className="command-title">
                  <Command size={16} />
                  <strong>{item.title}</strong>
                </div>
                <pre>{item.cmd}</pre>
                <div className="command-footer">
                  <button onClick={() => handleCopy(item.cmd, `${item.title}-${idx}`)}>
                    {copiedKey === `${item.title}-${idx}` ? <Check size={14} /> : <Copy size={14} />}复制
                  </button>
                  <span><Info size={12} />{item.note}</span>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  )
}


