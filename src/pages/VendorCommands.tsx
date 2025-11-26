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
      },
      {
        title: 'Trunk 接口允许多 VLAN',
        cmd: `interface GigabitEthernet0/0/2
 port link-type trunk
 port trunk allow-pass vlan 10 20 30`,
        note: '华为默认 trunk 只允许 VLAN 1，务必显式放通业务 VLAN。'
      },
      {
        title: 'Eth-Trunk 聚合',
        cmd: `interface Eth-Trunk1
 mode lacp
 max active-linknumber 2
interface GigabitEthernet0/0/3
 eth-trunk 1
interface GigabitEthernet0/0/4
 eth-trunk 1`,
        note: '聚合口与成员口速率/双工需一致，且成员接口清空配置。'
      },
      {
        title: '端口安全 + Sticky MAC',
        cmd: `interface GigabitEthernet0/0/5
 port link-type access
 port default vlan 20
 port-security enable
 port-security mac-address sticky`,
        note: 'Sticky MAC 会学习首个源 MAC 并写入配置。'
      },
      {
        title: '开启 PoE 端口供电',
        cmd: `interface GigabitEthernet0/0/10
 poe enable
 poe power maximum 30000`,
        note: '高功率 AP 需调整 power 值（单位 mW）。'
      },
      {
        title: 'QinQ 透传',
        cmd: `interface GigabitEthernet0/0/11
 port link-type dot1q-tunnel
 port default vlan 2000
 qinq stacking`,
        note: '外层 VLAN 由运营商统一规划，内层客户 VLAN 保留。'
      },
      {
        title: 'SVI 三层网关 + VRRP',
        cmd: `interface Vlanif10
 ip address 10.10.10.1 255.255.255.0
 vrrp vrid 10 virtual-ip 10.10.10.254
 vrrp vrid 10 priority 120`,
        note: 'VRRP 虚 IP 需与网段匹配，主备优先级区分。'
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
      },
      {
        title: '静态缺省路由 + 引入',
        cmd: `ip route-static 0.0.0.0 0.0.0.0 10.1.1.1
ospf 1
 import-route static`,
        note: 'PE-CE 常用，把静态路由注入 IGP。'
      },
      {
        title: 'BGP 基础邻居',
        cmd: `bgp 65000
 router-id 1.1.1.1
 peer 2.2.2.2 as-number 65010
 peer 2.2.2.2 enable`,
        note: 'Huawei BGP 默认非 AFI/SAFI，需要进入 ipv4-family。'
      },
      {
        title: 'BGP 地址族 + 出口策略',
        cmd: `bgp 65000
 ipv4-family unicast
  peer 2.2.2.2 enable
  peer 2.2.2.2 route-policy EXPORT export
route-policy EXPORT permit node 10
 apply local-preference 200`,
        note: 'route-policy 可多节点匹配前缀/社区。'
      },
      {
        title: 'ISIS 简单配置',
        cmd: `isis 1
 network-entity 49.0001.0000.0000.0001.00
interface GigabitEthernet0/0/0
 isis enable 1`,
        note: 'NE ID 必须唯一；注意 level 设定。'
      },
      {
        title: 'MPLS + LDP 开启',
        cmd: `mpls lsr-id 1.1.1.1
mpls
 mpls ldp
interface GigabitEthernet0/0/0
 mpls enable
 mpls ldp enable`,
        note: 'LDP 与 MPLS 需在口上同时启用。'
      },
      {
        title: 'Segment Routing 开启',
        cmd: `isis 1
 segment-routing ipv4
  global-block 16000 23999
interface LoopBack0
 ipv4 address 10.10.10.10 32
 isis enable 1
 segment-routing ip 16010`,
        note: 'SRGB 需在网内统一规划。'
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
      },
      {
        title: '查看 VLAN/接口统计',
        cmd: `display vlan 10
display mac-address vlan 10`,
        note: '检查是否学习到终端 MAC。'
      },
      {
        title: 'CPU 利用率排障',
        cmd: `display cpu-usage
display cpu-defend statistics`,
        note: '高 CPU 可能是攻击或协商风暴。'
      },
      {
        title: 'BFD/链路状态',
        cmd: `display bfd session all
display interface brief`,
        note: 'BFD down 会触发路由收敛。'
      },
      {
        title: 'VRRP 状态',
        cmd: `display vrrp brief
display vrrp statistics`,
        note: '关注 Master/Backup 状态与抢占次数。'
      },
      {
        title: 'ACL 匹配计数',
        cmd: `display acl 3000
display traffic-policy statistics`,
        note: '观察命中数判断过滤策略效果。'
      },
      {
        title: '日志与告警',
        cmd: `display logbuffer
display alarm active`,
        note: '排障先看 log 与告警，聚焦时间点。'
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
      },
      {
        title: 'Trunk 口允许列表',
        cmd: `interface GigabitEthernet0/1
 switchport trunk encapsulation dot1q
 switchport mode trunk
 switchport trunk allowed vlan 10,20,30`,
        note: '部分平台须先指定 trunk encapsulation。'
      },
      {
        title: 'Port-Channel LACP',
        cmd: `interface Port-channel1
 switchport mode trunk
interface GigabitEthernet0/2
 channel-group 1 mode active
interface GigabitEthernet0/3
 channel-group 1 mode active`,
        note: '成员接口配置应置于 channel-group 之前。'
      },
      {
        title: 'Port Security',
        cmd: `interface GigabitEthernet0/4
 switchport mode access
 switchport port-security
 switchport port-security maximum 2
 switchport port-security mac-address sticky`,
        note: '违例动作默认 shutdown，可改 restrict/protect。'
      },
      {
        title: 'SPAN 端口镜像',
        cmd: `monitor session 1 source interface Gi0/1
monitor session 1 destination interface Gi0/10`,
        note: '目的接口被占用，仅用于抓包。'
      },
      {
        title: 'SVI + HSRP',
        cmd: `interface Vlan20
 ip address 10.20.20.1 255.255.255.0
 standby 20 ip 10.20.20.254
 standby 20 priority 120`,
        note: 'HSRP 版本 2 支持更大组号。'
      },
      {
        title: 'QinQ Tunneling',
        cmd: `interface GigabitEthernet0/5
 switchport mode dot1q-tunnel
 switchport access vlan 3000
 l2protocol-tunnel cdp stp vtp`,
        note: 'enterprise-to-enterprise 透传常需协议隧道。'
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
      },
      {
        title: 'OSPF 认证',
        cmd: `interface GigabitEthernet0/0
 ip ospf authentication message-digest
 ip ospf message-digest-key 1 md5 Cisco123`,
        note: '与对端 key/ID 必须一致。'
      },
      {
        title: '静态缺省 + 追踪',
        cmd: `ip sla 10
 icmp-echo 8.8.8.8 source-interface Loopback0
ip sla schedule 10 life forever start-time now
track 10 ip sla 10 reachability
ip route 0.0.0.0 0.0.0.0 1.1.1.1 track 10`,
        note: '与 HSRP/对象跟踪联动。'
      },
      {
        title: 'BGP 前缀列表控制',
        cmd: `ip prefix-list BLOCK seq 5 deny 10.0.0.0/8 le 32
ip prefix-list BLOCK seq 10 permit 0.0.0.0/0 le 32
route-map OUT deny 5
 match ip address prefix-list BLOCK
route-map OUT permit 10
router bgp 65000
 neighbor 2.2.2.2 route-map OUT out`,
        note: '用 prefix-list 精确管控导出前缀。'
      },
      {
        title: 'ISIS 基础',
        cmd: `router isis CORE
 net 49.0001.0000.0000.0001.00
interface GigabitEthernet0/0
 ip router isis CORE`,
        note: '若需 level-2-only，添加 is-type level-2。'
      },
      {
        title: 'MPLS LDP + OSPF 抑制',
        cmd: `mpls label protocol ldp
interface GigabitEthernet0/0
 mpls ip
router ospf 1
 mpls ldp autoconfig area 0`,
        note: '自动在 area 口上启用 LDP。'
      },
      {
        title: 'Policy-Based Routing',
        cmd: `route-map PBR permit 10
 match ip address 100
 set ip next-hop 192.168.1.1
interface GigabitEthernet0/1
 ip policy route-map PBR`,
        note: 'ACL 100 匹配流量后重定向。'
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
      },
      {
        title: '查看 PoE 状态',
        cmd: `show power inline
show power inline detail`,
        note: '确认供电预算与端口功率。'
      },
      {
        title: 'HSRP 监控',
        cmd: `show standby brief
show standby gigabitEthernet0/0`,
        note: '检查 Active/Standby、抢占次数。'
      },
      {
        title: 'LACP 状态',
        cmd: `show etherchannel summary
show lacp neighbor`,
        note: 'Flags SU 表示 LACP up。'
      },
      {
        title: 'BGP 路由排查',
        cmd: `show bgp vpnv4 unicast all summary
show bgp ipv4 unicast neighbors 2.2.2.2 received-routes`,
        note: '需启用 soft-reconfiguration inbound。'
      },
      {
        title: 'MPLS 转发表',
        cmd: `show mpls forwarding-table
show mpls ldp neighbor detail`,
        note: '核对标签分配与邻居状态。'
      },
      {
        title: 'NetFlow 导出',
        cmd: `show ip cache flow
show flow exporter`,
        note: '确认采样/出口配置。'
      },
      {
        title: '日志缓冲/时间',
        cmd: `show logging | last 50
show clock detail`,
        note: '排障前确认时间同步。'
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
      },
      {
        title: 'QinQ 叠加',
        cmd: `interface GigabitEthernet1/0/5
 port link-type dot1q-tunnel
 port default vlan 3000
 qinq stacking`,
        note: 'H3C QinQ 与华为类似，用于运营商透传。'
      },
      {
        title: 'IRF 成员绑定',
        cmd: `irf member 1 priority 32
irf port 1/1
 port group interface Ten-GigabitEthernet1/0/49
irf-port 1/1 enable`,
        note: '组网前需规划 member 与 IRF 端口。'
      },
      {
        title: '静态 LACP 聚合',
        cmd: `bridge-aggregation 1
 link-aggregation mode static
interface Ten-GigabitEthernet1/0/1
 port link-aggregation group 1`,
        note: 'static 适合对端不支持 LACP 的场景。'
      },
      {
        title: '端口限速 + Storm 控制',
        cmd: `interface GigabitEthernet1/0/10
 qos lr in 10000
 port storm-constrain broadcast 2000`,
        note: 'lr 单位 kbps，storm 阈值可配 percent。'
      },
      {
        title: 'PoE 使能/功率',
        cmd: `interface GigabitEthernet1/0/15
 poe enable
 poe power-limit 30000`,
        note: '注意总功率预算，避免过载。'
      },
      {
        title: 'VXLAN 接口（VTEP）',
        cmd: `overlay 1
 vxlan 1010
  vni 1010
interface Vxlan 1010
 source 10.10.10.1
 binding vpn-instance DC`,
        note: '配合 BGP EVPN 使用。'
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
      },
      {
        title: 'OSPF 认证 + 优先级',
        cmd: `ospf 1
 area 0.0.0.0
interface Vlan-interface10
 ospf authentication-mode md5 1 cipher <pwd>
 ospf priority 120`,
        note: 'cipher 密码使用加密串。'
      },
      {
        title: '静态缺省 + Track',
        cmd: `ip route-static 0.0.0.0 0 1.1.1.1
ip route-static 0.0.0.0 0 2.2.2.2 preference 80 track 1
track 1 interface GigabitEthernet1/0/1 line-protocol`,
        note: 'track down 时自动切换备份路由。'
      },
      {
        title: 'ISIS Multi-Topology',
        cmd: `isis 1
 ipv6 enable
interface Vlan-interface20
 isis ipv6 enable`,
        note: 'H3C 支持 IPv4/IPv6 双栈扩展。'
      },
      {
        title: 'MPLS L2VPN 伪线',
        cmd: `mpls l2vpn
 vsi CUST_A
  pwsignal ldp
  peer 2.2.2.2
interface GigabitEthernet1/0/2
 xconnect vsi CUST_A`,
        note: 'VSI 与 peer 定义伪线。'
      },
      {
        title: 'BGP EVPN',
        cmd: `bgp 65000
 address-family l2vpn evpn
  peer 2.2.2.2 enable
  route-target import/export 65000:1010`,
        note: '用于 VXLAN 控制面。'
      },
      {
        title: 'Policy-Based Routing',
        cmd: `acl number 3000
 rule 5 permit ip source 10.10.10.0 0.0.0.255
traffic classifier PBR operator or
 if-match acl 3000
traffic behavior PBR
 redirect next-hop 192.168.1.1
qos policy PBR
 classifier PBR behavior PBR
interface GigabitEthernet1/0/20
 qos apply policy PBR inbound`,
        note: 'H3C PBR 需 classifier/behavior/policy。'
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
      },
      {
        title: 'CPU/内存',
        cmd: `display cpu
display memory`,
        note: '关注长期高位占用。'
      },
      {
        title: 'LLDP/CDP 信息',
        cmd: `display lldp neighbor-information
display cdp neighbor`,
        note: '定位物理链路。'
      },
      {
        title: 'IRF 状态',
        cmd: `display irf
display irf topology`,
        note: '检查主备成员、MAD 状态。'
      },
      {
        title: 'EVPN/VXLAN 排障',
        cmd: `display bgp evpn peer
display vxlan tunnel brief`,
        note: '确认 VTEP、VNI 状态。'
      },
      {
        title: 'DHCP Snooping 绑定',
        cmd: `display dhcp snooping binding
display user-interface`,
        note: '防止伪 DHCP，绑定表可下发静态条目。'
      },
      {
        title: 'ACL 命中统计',
        cmd: `display acl 3000 statistics
display traffic-policy applied record`,
        note: '核对安全策略是否生效。'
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


