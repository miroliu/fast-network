import type { Lesson } from './curriculum'

export type TrackId = 'enterprise'

export interface EnterpriseChapter {
  id: string
  title: string
  icon: string
  desc: string
  /** 该章在实战层的定位 */
  tier: 'base' | 'practice' | 'emerging'
  lessons: Lesson[]
}

export interface EnterpriseTrack {
  id: TrackId
  title: string
  subtitle: string
  goal: string
  color: string
  chapters: EnterpriseChapter[]
}

/**
 * 企业级网络技术知识点
 * 来源：2026 企业网络学习路线（基础层 / 实战层 / 新兴层）
 * 每一条都尽量落到「能动手」的实验上，而不是纯概念罗列。
 */
export const enterpriseTrack: EnterpriseTrack = {
  id: 'enterprise',
  title: '企业级',
  subtitle: '面向生产环境：自动化、云网络、安全与新兴方向',
  goal: '把基础知识变成能交付的项目能力：会批量配置、会设计云网络、会做安全准入、会落地 SD-WAN。',
  color: '#0ea5e9',
  chapters: [
    {
      id: 'e-tcpip',
      title: '基础层 · TCP/IP 深度',
      icon: '📚',
      desc: '协议栈是不接受妥协的基本功',
      tier: 'base',
      lessons: [
        {
          id: 'e-anim-tcp',
          title: '动画实验：TCP 三次握手与四次挥手',
          summary: 'SYN / SYN-ACK / ACK 报文逐个飞过去，含 TIME_WAIT 的意义',
          path: '/lab/tcp-handshake',
          lab: true,
          minutes: 25
        },
        {
          id: 'e-anim-window',
          title: '动画实验：滑动窗口与流量控制',
          summary: '发送窗口随接收方 ACK 动态滑动，形象理解「管道」',
          path: '/lab/tcp-window',
          lab: true,
          minutes: 25
        },
        {
          id: 'e-anim-congestion',
          title: '动画实验：拥塞控制四阶段',
          summary: '慢启动 → 拥塞避免 → 快重传 → 快恢复，看 cwnd 曲线变化',
          path: '/lab/tcp-congestion',
          lab: true,
          minutes: 30
        },
        {
          id: 'e-tls',
          title: 'HTTPS 的 TLS 握手',
          summary: '非对称加密握手 + 对称加密传输数据',
          path: '/lab/tls',
          lab: true,
          minutes: 20
        },
        {
          id: 'e-anim-http',
          title: '动画实验：HTTP/1.1 → HTTP/2 → HTTP/3',
          summary: '队头阻塞如何被逐代解决，QUIC 为什么基于 UDP',
          path: '/lab/http-versions',
          lab: true,
          minutes: 20
        }
      ]
    },
    {
      id: 'e-switching',
      title: '基础层 · 交换技术',
      icon: '🔀',
      desc: 'VLAN / 生成树 / 链路聚合',
      tier: 'base',
      lessons: [
        {
          id: 'e-anim-vlan',
          title: '动画实验：Trunk 链路上的 802.1Q 标签',
          summary: '看 VLAN ID 如何被塞进帧头，Native VLAN 的作用',
          path: '/lab/vlan-trunk',
          lab: true,
          minutes: 20
        },
        {
          id: 'e-anim-lacp',
          title: '动画实验：LACP 链路聚合与负载分担',
          summary: '两条物理链路合成一条逻辑链路，流量如何哈希分担',
          path: '/lab/lacp',
          lab: true,
          minutes: 20
        },
        {
          id: 'e-mstp',
          title: 'MSTP 多实例与根桥规划',
          summary: '域/修订级别、CIST、边缘端口的正确规划',
          path: '/stp',
          minutes: 25
        },
        {
          id: 'e-stp-guard',
          title: 'STP 防护：Root Guard / BPDU Guard / Loop Guard',
          summary: '企业网络防环路的三道防线',
          path: '/lab/stp-guard',
          lab: true,
          minutes: 20
        },
        {
          id: 'e-portsec',
          title: '端口安全与 Sticky MAC',
          summary: '限制接入端口的 MAC 数量，防私接与 MAC 泛洪',
          path: '/lab/port-security',
          lab: true,
          minutes: 15
        }
      ]
    },
    {
      id: 'e-routing',
      title: '基础层 · 路由技术',
      icon: '🗺️',
      desc: '内网 OSPF，边界 BGP',
      tier: 'base',
      lessons: [
        {
          id: 'e-anim-ospf',
          title: '动画实验：OSPF 邻居与 LSDB 同步',
          summary: 'Hello → 邻接 → 数据库同步 → SPF 计算全流程',
          path: '/lab/ospf',
          lab: true,
          minutes: 30
        },
        {
          id: 'e-ospf-area',
          title: 'OSPF 区域设计与特殊区域',
          summary: 'Area 0 连续性、Stub / Totally Stub / NSSA 选型依据',
          path: '/lab/ospf-area',
          lab: true,
          minutes: 25
        },
        {
          id: 'e-anim-bgp',
          title: '动画实验：BGP 选路与路由黑洞',
          summary: '看 AS-Path、Local Preference 如何决定最优路径',
          path: '/lab/bgp',
          lab: true,
          minutes: 30
        },
        {
          id: 'e-anim-redist',
          title: '动画实验：BGP 与 IGP 双向重分发',
          summary: '重分发为什么容易产生环路，路由过滤怎么救',
          path: '/lab/redistribution',
          lab: true,
          minutes: 25
        },
        {
          id: 'e-anim-ecmp',
          title: '动画实验：ECMP 等价多路径',
          summary: '一条流如何被拆分到多条等价路径',
          path: '/lab/ecmp',
          lab: true,
          minutes: 15
        }
      ]
    },
    {
      id: 'e-automation',
      title: '实战层 · 网络自动化',
      icon: '🤖',
      desc: '2026 年最值得投资的方向',
      tier: 'practice',
      lessons: [
        {
          id: 'e-ansible',
          title: 'Ansible 批量配置交换机',
          summary: 'inventory、playbook、network_cli 连接方式完整走一遍',
          path: '/lab/automation',
          lab: true,
          minutes: 30
        },
        {
          id: 'e-python',
          title: 'Python + NAPALM / Netmiko 巡检脚本',
          summary: '批量抓取设备状态并生成巡检报告',
          path: '/lab/automation-python',
          lab: true,
          minutes: 30
        },
        {
          id: 'e-netconf',
          title: 'NETCONF / YANG 标准接口',
          summary: '用结构化模型替代 CLI，SDN 时代的配置方式',
          path: '/lab/netconf',
          lab: true,
          minutes: 25
        },
        {
          id: 'e-anim-idempotent',
          title: '动画实验：幂等性与闭环校验',
          summary: '为什么自动化脚本必须幂等，配置漂移如何被发现',
          path: '/lab/idempotency',
          lab: true,
          minutes: 20
        }
      ]
    },
    {
      id: 'e-ha',
      title: '实战层 · 高可用与收敛',
      icon: '🛡️',
      desc: '业务不中断是生产环境的底线',
      tier: 'practice',
      lessons: [
        {
          id: 'a-anim-vrrp',
          title: '动画实验：VRRP 网关冗余切换',
          summary: 'Master 挂掉后 Backup 秒变 Master，VIP 与虚拟 MAC 全程不变',
          path: '/lab/vrrp',
          lab: true,
          minutes: 25
        },
        {
          id: 'a-anim-bfd',
          title: '动画实验：BFD 毫秒级故障检测',
          summary: '把收敛时间的检测环节从 40 秒压到 300 毫秒',
          path: '/lab/bfd',
          lab: true,
          minutes: 20
        },
        {
          id: 'a-anim-convergence',
          title: '动画实验：链路故障后的路由收敛',
          summary: '检测 → 撤销 → SPF 重算，三阶段时间线',
          path: '/lab/convergence',
          lab: true,
          minutes: 25
        },
        {
          id: 'a-anim-pbr',
          title: '动画实验：策略路由与流量引流',
          summary: '按源地址、应用把流量导向不同出口',
          path: '/lab/pbr',
          lab: true,
          minutes: 20
        }
      ]
    },
    {
      id: 'e-sec-ops',
      title: '实战层 · 准入与运维',
      icon: '🛡️',
      desc: 'ACL、准入控制与可观测性',
      tier: 'practice',
      lessons: [
        {
          id: 'a-anim-acl',
          title: '动画实验：ACL 逐条匹配与放行',
          summary: '报文如何被规则一条条筛过，「命中即停」是关键',
          path: '/lab/acl',
          lab: true,
          minutes: 20
        }
      ]
    },
    {
      id: 'e-cloud',
      title: '实战层 · 云网络',
      icon: '☁️',
      desc: '绕不开的核心能力',
      tier: 'practice',
      lessons: [
        {
          id: 'e-anim-vpc',
          title: '动画实验：VPC 与子网的设计',
          summary: 'CIDR 怎么规划，公有子网和私有子网差在哪',
          path: '/lab/vpc',
          lab: true,
          minutes: 25
        },
        {
          id: 'e-security-group',
          title: '安全组 vs 网络 ACL',
          summary: '有状态 / 无状态的差异决定了使用顺序',
          path: '/lab/security-group',
          lab: true,
          minutes: 20
        },
        {
          id: 'e-anim-peering',
          title: '动画实验：VPC 对等连接 vs Transit Gateway',
          summary: '多 VPC 互联该怎么选，路由如何传播',
          path: '/lab/vpc-connect',
          lab: true,
          minutes: 25
        },
        {
          id: 'e-anim-hybrid',
          title: '动画实验：混合云专线互联',
          summary: '本地 IDC 通过专线连到云上 VPC 的完整路径',
          path: '/lab/hybrid-cloud',
          lab: true,
          minutes: 30
        }
      ]
    },
    {
      id: 'e-security',
      title: '实战层 · 网络安全',
      icon: '🔐',
      desc: '防火墙 + 准入 + 加密',
      tier: 'practice',
      lessons: [
        {
          id: 'e-anim-ngfw',
          title: '动画实验：NGFW 安全区域与策略匹配',
          summary: '报文按顺序匹配策略，默认拒绝怎么生效',
          path: '/lab/ngfw',
          lab: true,
          minutes: 25
        },
        {
          id: 'e-dot1x',
          title: '802.1X + RADIUS 有线无线准入',
          summary: 'EAP 认证流程与交换机上的配置要点',
          path: '/aaa',
          minutes: 25
        },
        {
          id: 'e-ztna',
          title: '零信任网络访问 ZTNA',
          summary: '与传统 VPN 的差异对比，逐应用授权模型',
          path: '/lab/ztna',
          lab: true,
          minutes: 20
        },
        {
          id: 'e-snooping',
          title: 'DHCP Snooping 与 ARP 防欺骗',
          summary: '接入层安全基线的两项必配',
          path: '/lab/snooping',
          lab: true,
          minutes: 20
        }
      ]
    },
    {
      id: 'e-sdwan',
      title: '新兴层 · SD-WAN',
      icon: '🌐',
      desc: '正在快速替代传统 MPLS',
      tier: 'emerging',
      lessons: [
        {
          id: 'e-anim-sdwan',
          title: '动画实验：SD-WAN Overlay 与 Underlay',
          summary: '控制器下发策略，站点端按应用选路',
          path: '/lab/sdwan',
          lab: true,
          minutes: 30
        },
        {
          id: 'e-ztp',
          title: '零接触部署 ZTP 与双 CPE 冗余',
          summary: '新站点不派人上门如何上线',
          path: '/lab/sdwan-ztp',
          lab: true,
          minutes: 20
        }
      ]
    },
    {
      id: 'e-wifi7',
      title: '新兴层 · Wi-Fi 7 与无线体验',
      icon: '📶',
      desc: '企业无线的新标准',
      tier: 'emerging',
      lessons: [
        {
          id: 'e-anim-wifi7',
          title: '动画实验：Wi-Fi 7 的 MLO 多链路',
          summary: '终端同时在 2.4G / 5G / 6G 收发，可靠性如何提升',
          path: '/lab/wifi7',
          lab: true,
          minutes: 25
        },
        {
          id: 'e-wlan-plan',
          title: '企业无线信道规划与体验指标',
          summary: 'RSSI / SNR / Phy Rate 阈值怎么定',
          path: '/wlan',
          minutes: 25
        }
      ]
    },
    {
      id: 'e-observability',
      title: '新兴层 · 可观测性与 AIOps',
      icon: '📈',
      desc: '运维智能化',
      tier: 'emerging',
      lessons: [
        {
          id: 'e-anim-metrics',
          title: '动画实验：Metrics / Logs / Traces 三大支柱',
          summary: '同一故障在三种数据视角下长什么样',
          path: '/lab/observability',
          lab: true,
          minutes: 25
        },
        {
          id: 'e-prometheus',
          title: 'Prometheus + Grafana 告警设计',
          summary: '什么样的指标最能反映用户体验',
          path: '/lab/prometheus',
          lab: true,
          minutes: 25
        }
      ]
    },
      {
        id: 'e-sr',
        title: '新兴层 · Segment Routing 与 SDN',
        icon: '🧭',
        desc: '大型网络的新路由范式',
        tier: 'emerging',
        lessons: [
          {
            id: 'e-anim-sr',
            title: '动画实验：SR 段列表与 SRv6',
            summary: '源节点编程路径，中间节点只按指令转发，含三类 SID 与 SRGB 规划',
            path: '/lab/segment-routing',
            lab: true,
            minutes: 30
          },
          {
            id: 'a-anim-sdn',
            title: '动画实验：SDN 控制-转发分离',
            summary: '控制器下发流表，交换机按表转发',
            path: '/lab/sdn',
            lab: true,
            minutes: 25
          }
        ]
      }
  ]
}

/** 企业级课程 + 三级课程合并后的总课时 */
export const enterpriseLessons: Lesson[] = enterpriseTrack.chapters.flatMap((c) => c.lessons)

export const tierMeta: Record<'base' | 'practice' | 'emerging', { title: string; color: string; desc: string }> = {
  base: { title: '基础层', color: '#10b981', desc: '无论行业怎么变，这些永远是核心' },
  practice: { title: '实战层', color: '#f59e0b', desc: '2026 年企业真正在大量使用的技术' },
  emerging: { title: '新兴层', color: '#8b5cf6', desc: '值得提前布局的方向' }
}
