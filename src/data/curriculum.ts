import { enterpriseLessons } from './enterprise'

export type Level = 'beginner' | 'intermediate' | 'advanced'

export interface Lesson {
  id: string
  title: string
  summary: string
  path: string
  /** 是否为新增的动画实验课 */
  lab?: boolean
  minutes?: number
}

export interface Chapter {
  id: string
  title: string
  icon: string
  desc: string
  lessons: Lesson[]
}

export interface LevelPlan {
  id: Level
  title: string
  subtitle: string
  goal: string
  color: string
  chapters: Chapter[]
}

export const curriculum: LevelPlan[] = [
  {
    id: 'beginner',
    title: '初级',
    subtitle: '看懂网络：从"网线两端"到"一个包怎么走"',
    goal: '不背命令，先建立网络直觉：分层、数据包生命周期、地址与掩码、三大协议。',
    color: '#10b981',
    chapters: [
      {
        id: 'b1',
        title: '第一章 · 网络是什么',
        icon: '🌍',
        desc: '搞懂互联网、设备、协议三件套',
        lessons: [
          {
            id: 'b-osi',
            title: 'OSI 七层模型',
            summary: '七层各管什么，PDU 名称与端口号速记',
            path: '/osi-model',
            minutes: 15
          },
          {
            id: 'b-tcpip',
            title: 'TCP/IP 四层协议栈',
            summary: '现实中真正跑的四层，与 OSI 的映射关系',
            path: '/tcp-ip',
            minutes: 15
          },
          {
            id: 'b-anim-layers',
            title: '动画实验：数据是怎么被"层层包裹"的',
            summary: '亲手点击封装与解封装，看到头部一个个长出来又被剥掉',
            path: '/lab/encapsulation',
            lab: true,
            minutes: 20
          },
          {
            id: 'b-topology',
            title: '网络拓扑',
            summary: '星型、环型、网状，物理结构与逻辑结构',
            path: '/topology',
            minutes: 10
          },
          {
            id: 'b-packet',
            title: '数据包完整旅程',
            summary: '一个包从主机出发到服务器应答的全过程',
            path: '/packet-flow',
            minutes: 12
          }
        ]
      },
      {
        id: 'b2',
        title: '第二章 · 地址与寻址',
        icon: '🔢',
        desc: 'IP 地址到底表示什么',
        lessons: [
          {
            id: 'b-anim-ip',
            title: '动画实验：IP 地址的二进制真相',
            summary: '拖动滑块，把 192.168.1.1 拆成 32 个比特',
            path: '/lab/ip-binary',
            lab: true,
            minutes: 15
          },
          {
            id: 'b-subnet',
            title: '子网掩码与网段',
            summary: '网络位/主机位，/24 到底划了多少地址',
            path: '/subnet-mask',
            minutes: 20
          },
          {
            id: 'b-anim-subnet',
            title: '动画实验：CIDR 划分与子网计算',
            summary: '输入网段，实时看到可用主机数与广播地址',
            path: '/lab/subnet-calc',
            lab: true,
            minutes: 20
          },
          {
            id: 'b-anim-arp',
            title: '动画实验：ARP 是怎么找到 MAC 的',
            summary: '广播问、单机答，ARP 缓存表实时更新',
            path: '/lab/arp',
            lab: true,
            minutes: 15
          }
        ]
      },
      {
        id: 'b3',
        title: '第三章 · 三大基础协议',
        icon: '🤝',
        desc: 'DHCP / DNS / TCP 最核心的三件事',
        lessons: [
          {
            id: 'b-dhcp',
            title: 'DHCP 自动发地址',
            summary: 'DORA 四步走通，租约机制与中继',
            path: '/dhcp',
            minutes: 20
          },
          {
            id: 'b-anim-dns',
            title: '动画实验：DNS 解析全过程',
            summary: '从浏览器输入域名到拿到 IP 的递归查询链',
            path: '/lab/dns',
            lab: true,
            minutes: 20
          },
          {
            id: 'b-anim-tcp',
            title: '动画实验：TCP 三次握手与四次挥手',
            summary: 'SYN/SYN-ACK/ACK 报文一个个飞过去',
            path: '/lab/tcp-handshake',
            lab: true,
            minutes: 20
          },
          {
            id: 'b-protocols',
            title: '常见应用协议速查',
            summary: 'HTTP/HTTPS/DNS/SSH 的端口与用途',
            path: '/protocols',
            minutes: 15
          }
        ]
      },
      {
        id: 'b4',
        title: '第四章 · 设备与介质',
        icon: '🔌',
        desc: '交换机、路由器、光纤',
        lessons: [
          {
            id: 'b-devices',
            title: '网络设备角色',
            summary: '中继器/交换机/路由器/防火墙的边界',
            path: '/network-devices',
            minutes: 15
          },
          {
            id: 'b-anim-switch',
            title: '动画实验：交换机如何学习 MAC 地址',
            summary: 'MAC 表从空白到自动学习，看它如何转发帧',
            path: '/lab/switch-learning',
            lab: true,
            minutes: 20
          },
          {
            id: 'b-fiber-devices',
            title: '光纤设备 OLT/ONU',
            summary: '光猫背后的设备与能力边界',
            path: '/fiber-devices',
            minutes: 15
          },
          {
            id: 'b-fiber-cables',
            title: '单模/多模、UPC/APC',
            summary: '光纤接头的区别与选择',
            path: '/fiber-cables',
            minutes: 10
          }
        ]
      }
    ]
  },
  {
    id: 'intermediate',
    title: '中级',
    subtitle: '装得起来：三层转发、VLAN、动态路由、隧道',
    goal: '能独立完成一个小中型网络的规划、配置与排障。',
    color: '#f59e0b',
    chapters: [
      {
        id: 'i1',
        title: '第五章 · 三层转发',
        icon: '🧭',
        desc: '路由表与转发原理',
        lessons: [
          {
            id: 'i-anim-route',
            title: '动画实验：路由表查表与最长前缀匹配',
            summary: '输入目标 IP，逐跳看转发路径是怎么选出来的',
            path: '/lab/routing-table',
            lab: true,
            minutes: 25
          },
          {
            id: 'i-routing-switch',
            title: '路由器 vs 交换机',
            summary: '二三层设备的本质差异与常见误区',
            path: '/routing-switch',
            minutes: 15
          },
          {
            id: 'i-static',
            title: '静态路由与默认路由',
            summary: '路由表从哪来、默认路由何时用',
            path: '/network-tech',
            minutes: 15
          },
          {
            id: 'i-anim-nat',
            title: '动画实验：NAT 地址转换全过程',
            summary: '内网私有地址如何变成公网地址回来',
            path: '/lab/nat',
            lab: true,
            minutes: 20
          }
        ]
      },
      {
        id: 'i2',
        title: '第六章 · 二层隔离',
        icon: '🌳',
        desc: 'VLAN 与生成树',
        lessons: [
          {
            id: 'i-vlan',
            title: 'VLAN 原理与配置',
            summary: 'Access/Trunk/Hybrid 与 802.1Q 标签',
            path: '/vlan',
            minutes: 20
          },
          {
            id: 'i-anim-vlan',
            title: '动画实验：跨交换机 VLAN 通信',
            summary: 'Tag 如何携带 VLAN ID 穿过 Trunk 链路',
            path: '/lab/vlan-trunk',
            lab: true,
            minutes: 20
          },
          {
            id: 'i-stp',
            title: 'STP / RSTP / MSTP',
            summary: '为什么会有环路，根桥如何选举',
            path: '/stp',
            minutes: 20
          },
          {
            id: 'i-anim-stp',
            title: '动画实验：生成树阻塞冗余链路',
            summary: '看 BPDU 交换与端口状态变化',
            path: '/lab/stp',
            lab: true,
            minutes: 20
          }
        ]
      },
      {
        id: 'i3',
        title: '第七章 · 路由协议',
        icon: '🗺️',
        desc: '静态不够用的时候',
        lessons: [
          {
            id: 'i-anim-ospf',
            title: '动画实验：OSPF 邻居与 LSDB 同步',
            summary: 'Hello → 邻接 → 数据库同步 → SPF 计算',
            path: '/lab/ospf',
            lab: true,
            minutes: 30
          },
          {
            id: 'i-dynamic',
            title: '动态路由协议对比',
            summary: 'RIP / OSPF / BGP 的距离向量与链路状态',
            path: '/dynamic-routing',
            minutes: 20
          },
          {
            id: 'i-anim-ecmp',
            title: '动画实验：等价多路径 ECMP 负载分担',
            summary: '一条流拆到多条等价路径上',
            path: '/lab/ecmp',
            lab: true,
            minutes: 15
          }
        ]
      },
      {
        id: 'i4',
        title: '第八章 · 广域与隧道',
        icon: '🌐',
        desc: '跨地域互联',
        lessons: [
          {
            id: 'i-mpls-basics',
            title: 'MPLS 标签交换基础',
            summary: '标签栈、PHP、LER/LSR 角色',
            path: '/mpls-basics',
            minutes: 20
          },
          {
            id: 'i-anim-mpls',
            title: '动画实验：MPLS VPN 标签栈变化',
            summary: '看 2 层标签如何叠加与交换',
            path: '/lab/mpls-vpn',
            lab: true,
            minutes: 25
          },
          {
            id: 'i-mpls-vpn',
            title: 'MPLS VPN 配置全景',
            summary: 'PE/CE 分工与 VRF 路由隔离',
            path: '/mpls-vpn',
            minutes: 25
          },
          {
            id: 'i-vxlan',
            title: 'VXLAN 与 SDN 基础',
            summary: 'Overlay 封装与控制器思想',
            path: '/sdn-intro',
            minutes: 20
          }
        ]
      },
      {
        id: 'i5',
        title: '第九章 · 无线与接入',
        icon: '📶',
        desc: 'WLAN 与用户接入',
        lessons: [
          {
            id: 'i-wlan',
            title: 'WLAN 基础架构',
            summary: 'AC/AP、PoE、漫游与信道规划',
            path: '/wlan',
            minutes: 20
          },
          {
            id: 'i-aaa',
            title: 'AAA 认证体系',
            summary: 'RADIUS / TACACS+ / 802.1X',
            path: '/aaa',
            minutes: 20
          }
        ]
      }
    ]
  },
  {
    id: 'advanced',
    title: '高级',
    subtitle: '扛得住：可靠性、安全性与自动化运维',
    goal: '面向生产环境：冗余设计、流量工程、安全加固与可观测性。',
    color: '#ef4444',
    chapters: [
      {
        id: 'a1',
        title: '第十章 · 高可用',
        icon: '🛡️',
        desc: '冗余与快速收敛',
        lessons: [
          {
            id: 'a-anim-vrrp',
            title: '动画实验：VRRP 网关冗余切换',
            summary: 'Master 挂掉后 Backup 秒变 Master 的过程',
            path: '/lab/vrrp',
            lab: true,
            minutes: 20
          },
          {
            id: 'a-anim-ecmp-fail',
            title: '动画实验：链路故障后的路由收敛',
            summary: '检测、撤销、重新收敛的时间线',
            path: '/lab/convergence',
            lab: true,
            minutes: 25
          },
          {
            id: 'a-anim-bfd',
            title: '动画实验：BFD 毫秒级故障检测',
            summary: 'Hello 间隔与检测时间的关系',
            path: '/lab/bfd',
            lab: true,
            minutes: 15
          }
        ]
      },
      {
        id: 'a2',
        title: '第十一章 · 流量工程与安全',
        icon: '🔐',
        desc: '带宽怎么用、数据怎么管',
        lessons: [
          {
            id: 'a-anim-policy',
            title: '动画实验：策略路由与流量引流',
            summary: '按源/目的/应用把流量导向不同出口',
            path: '/lab/pbr',
            lab: true,
            minutes: 20
          },
          {
            id: 'a-anim-acl',
            title: '动画实验：ACL 逐条匹配与放行',
            summary: '报文如何被规则一条条筛过',
            path: '/lab/acl',
            lab: true,
            minutes: 20
          },
          {
            id: 'a-qos',
            title: 'QoS 队列与整形',
            summary: 'DiffServ、队列、限速与优先级',
            path: '/network-tech',
            minutes: 20
          }
        ]
      },
      {
        id: 'a3',
        title: '第十二章 · 自动化运维',
        icon: '🤖',
        desc: '让网络自己跑起来',
        lessons: [
          {
            id: 'a-anim-sdn',
            title: '动画实验：SDN 控制-转发分离',
            summary: '控制器下发流表，交换机按表转发',
            path: '/lab/sdn',
            lab: true,
            minutes: 20
          },
          {
            id: 'a-automation',
            title: '配置自动化与意图网络',
            summary: '幂等、模板化、闭环校验',
            path: '/network-tech',
            minutes: 20
          },
          {
            id: 'a-commands',
            title: '厂商命令速查',
            summary: '华为/思科/华三常用命令对照',
            path: '/vendor-commands',
            minutes: 30
          },
          {
            id: 'a-tools',
            title: '网络工具箱',
            summary: '子网换算、端口速查、时延计算',
            path: '/network-tools',
            minutes: 10
          }
        ]
      }
    ]
  }
]

export const levelMeta: Record<Level, { title: string; color: string; icon: string }> = {
  beginner: { title: '初级', color: '#10b981', icon: '🌱' },
  intermediate: { title: '中级', color: '#f59e0b', icon: '⚙️' },
  advanced: { title: '高级', color: '#ef4444', icon: '🚀' }
}

/**
 * 企业级课程单独维护（见 data/enterprise.ts），但需要和三级课程合并，
 * 用于「上一课 / 下一课」导航与总进度统计。
 * 注意：enterprise.ts 对本文件只有 type-only 依赖，编译后不会产生运行时循环依赖。
 */
export const allLessons = (() => {
  const raw = [
    ...curriculum.flatMap((l) =>
      l.chapters.flatMap((c) => c.lessons.map((ls) => ({ ...ls, level: l.id, chapter: c.title })))
    ),
    ...enterpriseLessons.map((ls) => ({ ...ls, level: 'advanced' as Level, chapter: '企业级' })),
  ]
  // 同一页面可能被多个层级引用（例如「动画实验：Trunk 上的 802.1Q」在中级和企业级都出现），
  // 去重后只保留第一次出现，避免进度统计虚高。
  const seen = new Set<string>()
  return raw.filter((l) => {
    if (seen.has(l.path)) return false
    seen.add(l.path)
    return true
  })
})()

/** 全站唯一页面数（进度分母） */
export const totalUniqueLessons = new Set(allLessons.map((l) => l.path)).size

export function getLesson(id: string) {
  return allLessons.find((l) => l.id === id)
}
