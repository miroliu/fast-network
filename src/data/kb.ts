/**
 * 企业级知识页内容库。
 *
 * 每个主题包含：核心概念、要点表格、命令示例、对比表、常见误区。
 * 渲染器 KnowledgePage.tsx 统一呈现，保证所有知识页视觉与结构一致。
 */

export interface KbTable {
  title?: string
  headers: string[]
  rows: (string | { code?: string; text: string; tone?: 'good' | 'bad' | 'warn' })[][]
}

export interface KbCode {
  title: string
  lang?: 'text' | 'yaml' | 'shell'
  code: string
}

export interface KbCompare {
  title: string
  a: { title: string; items: string[] }
  b: { title: string; items: string[] }
}

export interface KbSection {
  /** 小节标题 */
  title: string
  /** 段落说明 */
  body?: string
  /** 要点列表 */
  bullets?: string[]
  /** 表格 */
  table?: KbTable
  /** 代码示例 */
  code?: KbCode
  /** 对比 */
  compare?: KbCompare
  /** 提示条 */
  note?: { text: string; tone?: 'ok' | 'warn' | 'danger' }
  /** 动画实验（可选）：渲染成一个可交互的拓扑 */
  anim?: {
    nodes: { id: string; label: string; sub?: string; x: number; y: number; kind?: string }[]
    edges: { id: string; from: string; to: string; label?: string }[]
    steps: { title: string; detail: string; from: string; to: string; label: string; hint: string }[]
  }
}

export interface KbTopic {
  /** 路由路径 */
  path: string
  /** 课时 id（用于进度统计） */
  lessonId: string
  /** 标题 */
  title: string
  /** 一句话说明 */
  summary: string
  /** 层级标签 */
  badge: '基础层' | '实战层' | '新兴层'
  badgeColor: string
  /** 学习目标 */
  objectives: string[]
  /** 正文分节 */
  sections: KbSection[]
  /** 常见误区 */
  pitfalls?: { q: string; a: string }[]
}

export const kbTopics: KbTopic[] = [
  /* ==================== 基础层 · TCP/IP ==================== */
  {
    path: '/lab/tcp-window',
    lessonId: 'e-anim-window',
    title: 'TCP 滑动窗口与流量控制',
    summary: '发送窗口决定「能发多少」，接收窗口决定「对方还能收多少」',
    badge: '基础层',
    badgeColor: '#10b981',
    objectives: [
      '分清发送窗口与接收窗口',
      '理解零窗口与窗口探测',
      '理解滑动窗口「管道」模型'
    ],
    sections: [
      {
        title: '两个窗口，两个方向',
        body:
          'TCP 是全双工的，每一方都同时扮演发送方和接收方。所以每一侧各维护两个窗口：',
        bullets: [
          '<b>发送窗口（sndwnd）</b>：我最多能发出去多少数据，由对方的接收能力决定',
          '<b>接收窗口（rcvwnd）</b>：我还能接收多少数据，由我自己的缓冲区决定',
          '实际可发送量 = min(发送窗口, 未确认数据 + 应用可写数据)'
        ],
        note: {
          text: '窗口是「信用」机制：接收方告诉发送方「你还能发这么多」，发送方不能超发。这就是流量控制。',
          tone: 'ok'
        }
      },
      {
        title: '滑动窗口模型',
        body:
          '把发送缓冲区看成一个流水线窗口，窗口随 ACK 到达不断右移。已确认的部分被「滑出」，新的数据从后面补进来。',
        bullets: [
          '左边界 = 已确认序列号（ACK 号）',
          '右边界 = 已确认序列号 + 窗口大小',
          '收到 ACK 后窗口右移，露出新的可发送空间'
        ],
        code: {
          title: '抓包观察窗口值',
          code: `tcpdump -i any -n 'tcp port 443 and tcp[((tcp[12] & 0xf0) >> 2):4] = 0x47455420'

# 在 Wireshark 中：
#   TCP → Window Size          → 当前窗口（接收方通告）
#   TCP → Window Size Scaling  → 窗口缩放因子（高带宽时必需）
#   TCP → Bytes in flight      → 在途未确认字节数`
        }
      },
      {
        title: '零窗口与窗口探测',
        body:
          '如果接收方应用来不及读数据，缓冲区满了，它会通告「窗口 = 0」，告诉发送方「停一下」。',
        bullets: [
          '发送方收到零窗口后停止发送，并进入 Zero Window 状态',
          '发送方每隔一段时间发送一个<b>窗口探测报文</b>（1 字节）',
          '接收方应用读走数据后，回复新的窗口值，发送方恢复发送',
          '这个机制叫 <b>Persist Timer / 死锁避免</b>'
        ],
        note: {
          text: '零窗口死锁是真实故障：接收方缓冲区满 → 发零窗口 → 发送方探测 → 接收方还没读 → 持续零窗口。排查时看「ZeroWindowProbe」计数。',
          tone: 'warn'
        }
      },
      {
        title: '窗口缩放（Window Scale）',
        body:
          'TCP 头部里的窗口字段只有 16 位，最大 64 KB。在千兆网络链路上，64 KB 根本填不满带宽，时延积限制会导致发送方频繁停顿。',
        table: {
          headers: ['链路', '带宽', '典型 RTT', '所需窗口', '16 位够吗'],
          rows: [
            ['10 Mbps', '10 Mb/s', '50 ms', '62 KB', '勉强'],
            ['100 Mbps', '100 Mb/s', '20 ms', '250 KB', '不够'],
            ['1 Gbps', '1 Gb/s', '2 ms', '250 KB', '不够'],
            ['10 Gbps', '10 Gb/s', '1 ms', '1.25 MB', '远远不够']
          ]
        },
        bullets: [
          'Window Scale 选项（RFC 1323）在握手时协商缩放因子',
          '实际窗口 = 16 位值 × 2^缩放因子',
          'Linux 默认缩放因子 7，即最大 8 MB 窗口'
        ]
      }
    ],
    pitfalls: [
      { q: '发送窗口和接收窗口是同一个东西吗？', a: '不是。发送窗口由对方通告决定，接收窗口是自己决定的。每一侧各有一对。' },
      { q: '为什么带宽高就需要大窗口？', a: '因为发送速率不能超过 窗口/RTT。带宽×RTT 就是带宽时延积，窗口必须能容纳它，否则链路利用率上不去。' }
    ]
  },
  {
    path: '/lab/tcp-congestion',
    lessonId: 'e-anim-congestion',
    title: 'TCP 拥塞控制四阶段',
    summary: '慢启动 → 拥塞避免 → 快速重传 → 快速恢复',
    badge: '基础层',
    badgeColor: '#10b981',
    objectives: [
      '记住 cwnd 的四种增长方式',
      '分清「丢包」和「超时」两种信号',
      '理解 Reno 与 Tahoe 的区别'
    ],
    sections: [
      {
        title: '核心变量：cwnd',
        body:
          'TCP 用<b>拥塞窗口（cwnd）</b>限制发送速率。实际发送窗口 = min(rwnd, cwnd)。拥塞控制管的就是 cwnd 怎么变。',
        bullets: [
          '慢启动：cwnd 从 1 个 MSS 开始，每个 RTT 加倍（指数增长）',
          '拥塞避免：cwnd 达到 ssthresh 后，每个 RTT 只加 1 个 MSS（线性增长）',
          '快速重传：收到 3 个重复 ACK，立刻把 cwnd 砍半并重传',
          '快速恢复：快速重传后 cwnd 设为「减半值 + 3 个 MSS」，继续线性增长'
        ]
      },
      {
        title: '两个关键阈值',
        table: {
          headers: ['变量', '含义', '变化'],
          rows: [
            ['cwnd', '拥塞窗口', '被拥塞时减半'],
            ['ssthresh', '慢启动阈值', '拥塞时设为 cwnd/2']
          ]
        },
        bullets: [
          'cwnd < ssthresh → <b>慢启动</b>（指数增长）',
          'cwnd ≥ ssthresh → <b>拥塞避免</b>（线性增长）',
          '发生拥塞：ssthresh = cwnd/2，cwnd = 1 MSS（超时）或 cwnd/2（快重传）'
        ]
      },
      {
        title: '丢包 vs 超时：两种完全不同的信号',
        compare: {
          title: 'Reno vs Tahoe 的分歧点',
          a: {
            title: '收到 3 个重复 ACK（快速重传）',
            items: [
              'Reno：cwnd 减半，继续发送（进入快速恢复）',
              'Tahoe：cwnd 归 1，重新慢启动',
              'Reno 更激进，吞吐恢复更快'
            ]
          },
          b: {
            title: 'RTO 超时（严重拥塞）',
            items: [
              'Reno 与 Tahoe 一致',
              'cwnd 归 1，ssthresh = cwnd/2',
              '重新慢启动',
              '超时说明网络丢包严重，必须退让'
            ]
          }
        }
      },
      {
        title: '现代 TCP：不是只有 Reno',
        table: {
          headers: ['算法', '适用场景', '关键特性'],
          rows: [
            ['Tahoe', '教学/基线', '任何丢包都退到慢启动'],
            ['Reno', '经典', '快重传 + 快速恢复'],
            ['CUBIC', 'Linux 默认', '用三次函数探测带宽，比 Reno 更快爬升'],
            ['BBR', 'Google 自研', '基于「带宽×RTT」模型，不以丢包为信号', '新窗口'],
            ['QUIC 内的拥塞控制', 'HTTP/3', 'BBR 等算法直接跑在用户态']
          ]
        },
        note: {
          text: 'BBR 的思路变了：不把丢包当拥塞信号，而是测带宽和 RTT。这在高丢包的无线网络上优势明显。',
          tone: 'ok'
        }
      },
      {
        title: '实战观察',
        code: {
          title: '查看 Linux 的拥塞控制算法与实时 cwnd',
          code: `# 查看可用的拥塞控制算法
sysctl net.ipv4.tcp_available_congestion_control

# 查看当前使用的算法
sysctl net.ipv4.tcp_congestion_control

# 切换到 BBR
sudo sysctl -w net.ipv4.tcp_congestion_control=bbr

# 用 ss 观察实时拥塞窗口（cwnd）
ss -ti
# 输出示例： cubic wscale:7,7 rtt:23.4/12.8 cwnd:14 bytes_sent:28401 ...`
        }
      }
    ],
    pitfalls: [
      { q: '慢启动的「慢」是指什么？', a: '指起始值小（1 个 MSS），并不是增长慢。实际上是指数增长，一两个 RTT 就能翻很多倍。' },
      { q: '为什么超时比丢包更严重？', a: '超时说明连 ACK 都回不来，网络严重拥塞或路径断了。丢包（3 个重复 ACK）说明网络还能通，只是丢了一部分。' }
    ]
  },
  {
    path: '/lab/tls',
    lessonId: 'e-tls',
    title: 'HTTPS 的 TLS 握手',
    summary: '非对称加密协商密钥，对称加密传输数据',
    badge: '基础层',
    badgeColor: '#10b981',
    objectives: [
      '理解 TLS 握手的目标',
      '分清非对称与对称加密的分工',
      '知道证书链的作用'
    ],
    sections: [
      {
        title: '握手要解决三个问题',
        bullets: [
          '<b>身份认证</b>：服务器是谁？→ 数字证书 + CA 信任链',
          '<b>密钥协商</b>：双方用什么密钥加密？→ 密钥交换算法（ECDHE 等）',
          '<b>参数协商</b>：用哪套加密套件？→ cipher suite 列表'
        ]
      },
      {
        title: 'TLS 1.3 握手流程',
        table: {
          headers: ['步骤', '方向', '内容', '目的'],
          rows: [
            ['1', 'Client → Server', 'ClientHello（含支持的套件、密钥共享）', '发起协商，同时做密钥共享'],
            ['2', 'Server → Client', 'ServerHello + EncryptedExtensions + Certificate', '确认套件，出示证书'],
            ['3', 'Server → Client', 'CertificateVerify', '证明自己持有私钥'],
            ['4', 'Server → Client', 'Finished', '握手完整性校验'],
            ['5', 'Client → Server', 'Finished', '握手完整性校验'],
            ['6', '双方', '切换为对称加密传输应用数据', '性能拐点']
          ]
        },
        note: {
          text: 'TLS 1.3 把大部分握手往返压缩到 1-RTT，Session Resumption 甚至 0-RTT。TLS 1.2 通常需要 2-RTT。',
          tone: 'ok'
        }
      },
      {
        title: '两种加密各管什么',
        compare: {
          title: '非对称 vs 对称',
          a: {
            title: '非对称加密（RSA / ECDSA / ECDHE）',
            items: [
              '一对钥匙：公钥 + 私钥',
              '公钥加密 → 私钥解密（或私钥签名 → 公钥验签）',
              '速度慢，密钥大，不能用来加密大量数据',
              '用途：身份认证 + 协商出对称密钥'
            ]
          },
          b: {
            title: '对称加密（AES-128-GCM / ChaCha20）',
            items: [
              '一把钥匙加密解密',
              '速度快',
              '密钥分发是难点（所以要用非对称来协商）',
              '用途：加密实际的应用数据'
            ]
          }
        }
      },
      {
        title: '证书链',
        bullets: [
          '服务器出示「叶子证书」：包含自己的公钥、域名、有效期、CA 签名',
          '叶子证书由中间 CA（Intermediate）签名',
          '中间 CA 由根 CA（Root）签名',
          '浏览器内置根 CA 证书列表，逐级验签',
          '任何一级签名不对 → 整个信任链断裂 → 浏览器报警告'
        ],
        code: {
          title: '查看某个站点的证书链',
          code: `# openssl 查看证书链
openssl ssl -connect example.com:443 -servername example.com -showcerts

# 只看叶子证书详情
openssl ssl -connect example.com:443 -servername example.com \\
  </dev/null 2>/dev/null | openssl x509 -text -noout

# 验证证书链是否可信
openssl s_client -connect example.com:443 -servername example.com -verify_return_error`
        }
      },
      {
        title: '常见攻击与防护',
        table: {
          headers: ['攻击', '原理', '防护手段'],
          rows: [
            ['中间人 MITM', '拦截并转发握手', '证书链校验 + HSTS + 证书透明度'],
            ['降级攻击', '诱导协商到弱套件', 'TLS 1.3 禁用降级哨兵 + HSTS'],
            ['Heartbleed', 'Heartbeat 扩展长度校验缺失', '升级 OpenSSL 1.0.1g+'],
            ['POODLE', 'SSLv3 CBC padding oracle', '禁用 SSLv3'],
            ['Lucky 13', 'CBC 填充时序差异', '改用 AEAD（GCM/ChaCha20）']
          ]
        }
      }
    ],
    pitfalls: [
      { q: 'TLS 握手用非对称加密传数据吗？', a: '不传数据。只用它认证身份并协商出对称密钥，之后用对称加密传数据。' },
      { q: 'RSA 密钥交换为什么被淘汰了？', a: 'RSA 不提供前向保密，一旦服务端私钥泄露，历史流量可被解密。ECDHE 每次会话生成临时密钥，没有这个问题。' }
    ]
  },
  {
    path: '/lab/http-versions',
    lessonId: 'e-anim-http',
    title: 'HTTP/1.1 → HTTP/2 → HTTP/3',
    summary: '队头阻塞如何被逐代解决，QUIC 为什么基于 UDP',
    badge: '基础层',
    badgeColor: '#10b981',
    objectives: [
      '对比三代 HTTP 的核心差异',
      '理解 HTTP/2 的多路复用与 HPACK',
      '理解 QUIC 在 UDP 上重建 TCP 的原因'
    ],
    sections: [
      {
        title: '三代 HTTP 对比',
        table: {
          headers: ['特性', 'HTTP/1.1', 'HTTP/2', 'HTTP/3'],
          rows: [
            ['传输层', 'TCP', 'TCP', 'UDP + QUIC'],
            ['多路复用', '❌ 靠多连接', '✅ 单连接多流', '✅ 单连接多流'],
            ['队头阻塞', '应用层 + 传输层', '仅传输层（TCP）', '✅ 彻底消除'],
            ['头部压缩', '❌ 文本重复', '✅ HPACK', '✅ QPACK'],
            ['加密', '可选', '强制（h2c 例外）', '强制'],
            ['首包时间', '1-2 RTT + TLS', '1 RTT + TLS', '1 RTT（含 QUIC 握手）'],
            ['连接迁移', '❌', '❌', '✅ Connection ID']
          ]
        }
      },
      {
        title: 'HTTP/1.1 的队头阻塞',
        body:
          'HTTP/1.1 一个连接上只能有一个请求在传输。前一个请求没响应完，后面的请求只能排队——哪怕后者的资源已经就绪。',
        bullets: [
          '应用层 HOL：请求按序排队',
          '传输层 HOL：TCP 保证字节序，丢一个包后面全部等待',
          '浏览器缓解手段：域名分片、6 个并发连接、HTTP/1.1 pipelining（基本被弃用）'
        ]
      },
      {
        title: 'HTTP/2 的突破与遗留',
        bullets: [
          '<b>多路复用</b>：一个 TCP 连接上并行跑多个 Stream，帧带 Stream ID 区分',
          '<b>头部压缩</b>：HPACK 用静态表 + 动态表 + Huffman 编码',
          '<b>二进制分帧</b>：HTTP 报文拆成 HEADERS / DATA / SETTINGS 等帧',
          '<b>优先级</b>：可以给 Stream 标优先级（但实际很少被用）',
          '<b>遗留问题</b>：底层还是 TCP，一旦丢包，所有 Stream 一起等待重传'
        ],
        note: {
          text: 'HTTP/2 解决了「应用层」队头阻塞，但没解决「传输层」队头阻塞。HTTP/3 的核心贡献就在这里。',
          tone: 'warn'
        }
      },
      {
        title: 'QUIC：为什么基于 UDP',
        body:
          'QUIC 在用户态重新实现了一套可靠传输，绕开了 TCP 的队头阻塞，还顺便做进了 0-RTT、连接迁移、加密等特性。',
        bullets: [
          '<b>独立 Stream</b>：每个 Stream 独立做丢包重传，一个包丢只影响它自己的流',
          '<b>0-RTT / 1-RTT 握手</b>：把 TLS 1.3 握手融进 QUIC 握手',
          '<b>连接迁移</b>：用 Connection ID 而非四元组标识连接，手机从 Wi-Fi 切到 4G 不需要重连',
          '<b>拥塞控制可插拔</b>：在用户态实现，随时更换 BBR 等算法',
          '<b>加密到传输层</b>：中间设备看不到明文，也更难做 DPI 干扰'
        ],
        code: {
          title: '用 curl 验证 HTTP/3 是否生效',
          code: `# 需要 curl 编译时带 HTTP/3 支持（curl --version 看 HTTP3 特性）
curl -I --http3 https://example.com

# 查看 QUIC 协商细节
curl -v --http3 https://example.com 2>&1 | grep -iE "quic|h3|alt-svc"

# 服务端声明 Alt-Svc 头表示支持 h3
#   alt-svc: h3=":443"; ma=86400`
        }
      },
      {
        title: '各协议的默认端口',
        table: {
          headers: ['协议', '端口', '传输层', '说明'],
          rows: [
            ['HTTP', '80', 'TCP', '明文'],
            ['HTTPS', '443', 'TCP', 'TLS over TCP'],
            ['HTTP/2', '443', 'TCP', '与 HTTPS 共端口，靠 ALPN 协商'],
            ['HTTP/3', '443', 'UDP', '与 HTTPS 同端口，靠 QUIC magic 识别'],
            ['QUIC 调试', '4433', 'UDP', '常见调试端口']
          ]
        },
        note: {
          text: 'HTTP/2 和 HTTP/3 都用 443，这是 CDN 和防火墙需要特别注意的地方——放行 443/TCP 不代表放行了 443/UDP。',
          tone: 'danger'
        }
      }
    ],
    pitfalls: [
      { q: 'HTTP/2 一定比 HTTP/1.1 快吗？', a: '不一定。HTTP/2 的多路复用在多域场景下不一定优于 HTTP/1.1 的多连接，因为 TCP 拥塞控制在多连接上能跑得更快。实际要用 HTTP/2 还是 HTTP/3 要压测。' },
      { q: 'HTTP/2 是二进制协议，那浏览器怎么调试？', a: '用 DevTools 的 Network 面板看帧级信息，或用 Wireshark/nghttp2 工具解析。' }
    ]
  },

  /* ==================== 基础层 · 交换 ==================== */
  {
    path: '/lab/lacp',
    lessonId: 'e-anim-lacp',
    title: 'LACP 链路聚合与负载分担',
    summary: '多条物理链路合成一条逻辑链路',
    badge: '基础层',
    badgeColor: '#10b981',
    objectives: ['理解 LACP 的协商过程', '掌握负载分担的哈希算法', '知道配置时的关键约束'],
    sections: [
      {
        title: 'LACP 解决什么问题',
        body:
          '单条链路的带宽和可靠性都有上限。链路聚合把多条物理链路（成员链路）绑定成一条逻辑链路（聚合口），对外表现成一台设备的一个接口。',
        bullets: [
          '<b>带宽叠加</b>：4×10G 聚合口对下层设备来说就是一个 40G 接口',
          '<b>冗余</b>：一条成员链路故障，流量自动切到其它成员，业务不中断',
          '<b>简化配置</b>：STP 只需把聚合口当一条链路来计算，节省配置量'
        ]
      },
      {
        title: 'LACP 协商流程',
        table: {
          headers: ['阶段', '行为', '说明'],
          rows: [
            ['1', '系统优先级 + 系统 ID', '两端比较，选出主动端（active side）'],
            ['2', '聚合口优先级 + 聚合口 ID', '主动端决定哪个聚合口是主聚合口'],
            ['3', '成员链路优先级 + 端口 ID', '成员链路的编号顺序由此决定'],
            ['4', 'LACP ID 交换', '开始交换 LACPDU，建立聚合组']
          ]
        },
        bullets: [
          'LACPDU 默认每 30 秒发一次，快速模式 1 秒',
          '收到对端 LACPDU 且系统 ID 一致 → 两端都进「收集/分发」状态',
          '系统 ID 不同 → 一端 active、一端 passive（常见于跨厂商互联）'
        ]
      },
      {
        title: '负载分担的哈希算法',
        body:
          '流量要分散到不同成员链路上，就需要一个哈希函数决定「这条流走哪条」。关键是<b>同一条流的所有包必须走同一条链路</b>，否则会乱序。',
        bullets: [
          '常见输入组合：源 MAC、目的 MAC、源 IP、目的 IP、源端口、目的端口',
          '业界通用做法是「源+目的 IP+端口」三元组（华为/思科默认类似）',
          '只用源 IP 的方案最简单，但会因「服务器少、客户端多」而严重不均衡',
          '哈希冲突是常态，关键看分布是否足够均匀'
        ],
        note: {
          text: '聚合口的两端哈希配置必须一致，否则会出现「一边发链路 1、另一边收链路 2」的丢包。用配置检查命令确认。',
          tone: 'warn'
        }
      },
      {
        title: '配置示例',
        code: {
          title: '华为 Eth-Trunk 配置',
          code: `# 1. 创建聚合口并进入
interface Eth-Trunk 1
 mode lacp-static
 trunkport vlan 10 20

# 2. 把物理口加入聚合口（必须先退出聚合口视图）
interface GigabitEthernet 0/0/1
 eth-trunk 1
 quit
interface GigabitEthernet 0/0/2
 eth-trunk 1
 quit

# 3. 配置负载分担算法（基于源目的 IP+端口）
load-balance enhanced src-dst-ip-port

# 4. 查看状态
display eth-trunk 1
display lacp statistics`
        }
      },
      {
        title: '常见误区',
        table: {
          headers: ['误区', '真相'],
          rows: [
            ['聚合口带宽 = 成员数 × 单端口带宽（必然）', '只有哈希分布均匀时才成立，且单流永远只占一条链路'],
            ['所有流量都能均分', '取决于哈希输入的分布特性，源 MAC 方案常严重倾斜'],
            ['聚合后 STP 不会有问题', '聚合口仍参与 STP，配置不当（两端成员不一致）会形成环路'],
            ['LACP 和静态聚合等价', '静态聚合（手工指定成员）两端不同步，配置风险高，生产上推荐 LACP']
          ]
        }
      }
    ],
    pitfalls: [
      { q: '聚合口最多能绑几条链路？', a: '看设备型号。华为常见 S 系列单口最多 8 条成员，堆叠/框式设备更多。也有 2/4/8/16/32 的限制。' },
      { q: '为什么单条 TCP 流不会跑满整个聚合带宽？', a: '因为同一条流的所有包必须走同一条成员链路（否则乱序）。这是哈希聚合的固有限制。' }
    ]
  },
  {
    path: '/lab/stp-guard',
    lessonId: 'e-stp-guard',
    title: 'STP 防护三件套',
    summary: 'Root Guard / BPDU Guard / Loop Guard',
    badge: '基础层',
    badgeColor: '#10b981',
    objectives: ['分清三种防护的防护目标', '知道各自适用在哪个位置', '避免防护误配导致断网'],
    sections: [
      {
        title: 'STP 的三类风险',
        table: {
          headers: ['风险', '后果', '防护手段'],
          rows: [
            ['非法接入交换机抢占根桥', '拓扑震荡，全网重收敛', 'Root Guard'],
            ['终端私接交换机引入 BPDU', '端口进入阻塞，业务中断', 'BPDU Guard + Port Security'],
            ['单链路双端都放开造成环路', 'MAC 震荡，广播风暴', 'Loop Guard + BPDU 过滤']
          ]
        }
      },
      {
        title: 'Root Guard：保护根桥',
        body:
          '指定某个端口为 Root Guard 后，如果这个端口收到 BPDU，交换机会<b>把该端口置为阻塞状态</b>并且不再转发 BPDU。',
        bullets: [
          '通常用在<b>下联接入口交换机</b>的端口上',
          '作用：防止下级设备抢占根桥，导致全网拓扑改变',
          '注意：Root Guard 只在收到 BPDU 时才生效，且是「一旦触发就一直阻塞」直到手工恢复',
          '华为命令：<code>stp root-protection</code>'
        ],
        note: {
          text: 'Root Guard 配错位置（比如配在核心互联口上）会导致核心链路被阻塞从而断网。上线前务必确认拓扑角色。',
          tone: 'danger'
        }
      },
      {
        title: 'BPDU Guard：保护接入层',
        body:
          'BPDU Guard 配在<b>面向终端的 Access 端口</b>上。一旦收到 BPDU，直接把端口置为 err-disable（错误禁用）状态并关闭。',
        bullets: [
          '前提：该端口通常已配置 STP Edge Port（或边缘端口）',
          '收到 BPDU → 端口 Shutdown，需要手工或自动恢复',
          '配合 errdisable recovery 可以实现自动恢复（间隔 300 秒）',
          '华为命令：<code>stp bpdu-protection</code>'
        ],
        note: {
          text: 'BPDU Guard 的前提是端口已开启边缘端口特性。漏掉这一条，端口就不会触发保护。',
          tone: 'warn'
        }
      },
      {
        title: 'Loop Guard：防止单向链路',
        body:
          '当一条链路发生单向故障（只能收不能发）时，两端状态可能不一致，一端认为通、另一端认为断，形成环路。',
        bullets: [
          'Loop Guard 让「无 BPDU 收到」的端口在超时后转为阻塞',
          '必须配合 <b>BPDU Filter</b> 使用（在非 Edge 端口上过滤 BPDU）',
          '适用场景：核心与接入层之间的双上行链路'
        ]
      },
      {
        title: '配置速查',
        code: {
          title: '华为设备三层防护配置',
          code: `# ---- 接入层端口：BPDU Guard + 端口安全 ----
interface GigabitEthernet 0/0/1
 description 用户端口
 port link-type access
 port default vlan 10
 stp edged-port enable
 stp bpdu-protection
 port max-num 1
 mac-address static 00e0-fc12-3456

# ---- 下联汇聚交换机：Root Guard ----
interface GigabitEthernet 0/0/24
 description 下联汇聚
 stp root-protection

# ---- 核心互联：Loop Guard + BPDU Filter ----
interface GigabitEthernet 0/0/1
 stp loop-protection
 stp bpdu-filter

# ---- errdisable 自动恢复 ----
error-recovery auto recovery interval 300`
        }
      }
    ],
    pitfalls: [
      { q: 'BPDU Guard 和 BPDU Filter 有什么区别？', a: 'Guard 是「收到 BPDU 就关端口」（保护接入层）；Filter 是「静默丢弃 BPDU，不给对端任何反应」（配合 Loop Guard 用于核心互联）。' },
      { q: 'Root Guard 和 BPDU Guard 能同时用在一个端口上吗？', a: '不建议。Root Guard 用于有 BPDU 的场景（交换机互联），BPDU Guard 用于无 BPDU 的场景（终端接入）。混用容易造成意外阻塞。' }
    ]
  },
  {
    path: '/lab/port-security',
    lessonId: 'e-portsec',
    title: '端口安全与 Sticky MAC',
    summary: '限制接入端口的 MAC 数量，防私接与 MAC 泛洪',
    badge: '基础层',
    badgeColor: '#10b981',
    objectives: ['理解端口安全的三种保护动作', '知道 Sticky MAC 与动态安全的区别', '了解与其它安全特性的配合'],
    sections: [
      {
        title: '端口安全解决什么',
        body:
          '企业接入端口应该只接终端。如果有人私自接一台交换机或路由器，就可能引入环路、蹭网或做中间人。端口安全通过限制端口上允许出现的 MAC 数量来防止这类行为。',
        bullets: [
          '限制端口上能学习到的 MAC 地址数量',
          '超出限制时的动作：Protect / Restrict / Shutdown',
          '配合 Sticky MAC 可以把动态学习到的地址固化成静态配置'
        ]
      },
      {
        title: '三种保护动作',
        table: {
          headers: ['动作', '行为', '是否中断业务', '适用'],
          rows: [
            ['Protect', '丢弃超出限制的帧，但仍转发其它 MAC 的流量', '否', '只做告警，兼容性最好'],
            ['Restrict', '丢弃并计数、上报 SNMP Trap', '否', '需要监控的场景'],
            ['Shutdown', '直接关闭端口', '是', '高安全要求（配合 errdisable recovery）']
          ]
        },
        note: {
          text: 'Shutdown 动作最有效，但一旦误配（例如会议室临时插了个集线器）就会断网。生产环境常用 Protect 或 Shutdown + 自动恢复。',
          tone: 'warn'
        }
      },
      {
        title: 'Sticky MAC：让配置持久化',
        body:
          '普通端口安全是「动态」的：设备重启后 MAC 表清空，需要重新学习，粘性会丢失。Sticky MAC 让学到的地址自动转成静态配置并保存到设备配置文件。',
        bullets: [
          '<code>mac-address static</code> 是手工写死的（IP 电话、打印机等固定设备）',
          '<code>mac-address sticky</code> 是自动学习后固化的（员工电脑）',
          '固化的地址在重启后依然生效，避免大范围重新学习造成的泛洪',
          '安全提醒：固化的 MAC 意味着换人用同一端口不会自动更新，需要流程配合'
        ]
      },
      {
        title: '配套安全特性',
        table: {
          headers: ['特性', '作用', '层次'],
          rows: [
            ['DHCP Snooping', '防私接 DHCP 服务器，绑定 IP-MAC', '接入层'],
            ['ARP 防欺骗（DAI）', '校验 ARP 报文合法性', '接入层'],
            ['IP Source Guard', '结合 DHCP Snooping 校验源 IP', '接入层'],
            ['802.1X / NAC', '认证接入者身份', '接入层准入'],
            ['端口安全', '限制 MAC 数量', '接入层']
          ]
        },
        note: {
          text: '这些特性是一套组合拳，单用任何一个都不完整。华为设备上通常是一套配置模板一起下发。',
          tone: 'ok'
        }
      }
    ],
    pitfalls: [
      { q: '端口安全限制的是 MAC 数量还是 IP 数量？', a: 'MAC 数量。IP 数量是 DHCP Snooping + IP Source Guard 的事。' },
      { q: 'Sticky MAC 学到的地址会保存到哪里？', a: '保存到 running-config（可手动 copy 到 startup-config）。这是它的优势，也是要注意的运维点。' }
    ]
  },

  /* ==================== 基础层 · 路由 ==================== */
  {
    path: '/lab/ospf-area',
    lessonId: 'e-ospf-area',
    title: 'OSPF 区域设计与特殊区域',
    summary: 'Area 0 连续性、Stub / Totally Stub / NSSA 选型',
    badge: '基础层',
    badgeColor: '#10b981',
    objectives: ['掌握区域设计的硬性规则', '分清四种特殊区域', '会为真实拓扑选择区域类型'],
    sections: [
      {
        title: '为什么要有区域',
        body:
          '如果全网只有一台路由器，OSPF 每 10 秒就要对整个拓扑重算 SPF，CPU 压力大。区域（Area）的作用是把大拓扑切成小块：',
        bullets: [
          '区域内路由器只知道自己区域的完整拓扑',
          '区域边界路由器（ABR）负责把区域内的路由汇总后传给其它区域',
          '区域越多，SPF 计算范围越小，收敛越快'
        ]
      },
      {
        title: 'Area 0 必须连续：硬性规则',
        bullets: [
          '<b>Area 0（骨干区域）必须连续</b>，这是 OSPF 的硬性设计约束',
          '所有非骨干区域必须至少有一条链路连接到 Area 0',
          '如果两个区域之间只能通过非骨干区域相连，路由会成为「次优路径」（OSPF 会自动处理，但会产生额外跳数）',
          '原因：Area 0 承载全局路由，骨干断裂会导致路由环路风险'
        ],
        note: {
          text: '区域设计的第一原则：先画好物理拓扑，再确保 Area 0 的连通性，最后才划分其它区域。',
          tone: 'warn'
        }
      },
      {
        title: '四种特殊区域',
        table: {
          headers: ['区域类型', '接收外部路由', '接收 Type 3/4', '适用场景'],
          rows: [
            ['Normal', '是', '是', '默认，骨干或需要看到外部路由的区域'],
            ['Stub', '否', '部分（不含 Type 4/5）', '纯内网分支，不需要外部路由'],
            ['Totally Stub', '否', '仅默认路由', '最叶子分支区域'],
            ['NSSA', '是（Type 7）', '部分', '需要接收外部路由但不想成为 ASBR 的区域']
          ]
        },
        bullets: [
          '<b>Stub</b>：过滤掉 Type 5 外部 LSA，用 Type 3 默认路由代替外部明细',
          '<b>Totally Stub</b>：在 Stub 基础上再过滤掉 Type 3/4，只留一条默认路由',
          '<b>NSSA</b>：允许区域内存在 ASBR，外部路由以 Type 7 传播，由 ABR 转成 Type 5',
          '<b>NSSA Totally Stub</b>：NSSA + 过滤 Type 3/4（华为支持部分厂商）'
        ]
      },
      {
        title: '选型决策树',
        bullets: [
          '区域需要看到外部路由（如互联网）吗？不需要 → 考虑 Stub / Totally Stub',
          '区域里需要重分发外部路由吗？需要 → 只能 NSSA',
          '区域是网络末端吗？是 → Totally Stub（最省资源）',
          '区域是骨干或中间 transit 区域吗？→ Normal'
        ],
        note: {
          text: 'Totally Stub 的收益是实实在在的：单台设备从数百条 LSA 降到十几条，CPU 占用和收敛时间都显著下降。',
          tone: 'ok'
        }
      },
      {
        title: 'OSPF 认证',
        table: {
          headers: ['类型', '作用范围', '特点'],
          rows: [
            ['接口认证', '单个链路', '只影响直连邻居建立'],
            ['区域认证', '整个区域', '区域内所有路由器必须一致'],
            ['简单认证', '—', '明文密码，可被嗅探，不推荐'],
            ['MD5 认证', '—', '密码不传输，防嗅探'],
            ['Key Chain', '—', '可配置多个密钥轮换，支持滚动更新']
          ]
        },
        bullets: [
          '华为命令：<code>authentication-mode md5 1 cipher xxx</code>',
          '接口认证下，邻居必须同密码才能建立；区域认证下，区域内所有设备都要配置'
        ]
      },
      {
        title: '配置示例',
        code: {
          title: '华为 OSPF 区域与特殊区域配置',
          code: `ospf 1 router-id 1.1.1.1
 area 0.0.0.0
  network 10.1.1.0 0.0.0.255
 quit
 area 0.0.0.1
  network 10.1.2.0 0.0.0.255
 quit
 area 0.0.0.2
  network 10.1.3.0 0.0.0.255
 quit

# ABR 上把 Area 1 配成 Totally Stub
area 0.0.0.1
 stub no-summary
 quit

# NSSA 区域 + 区域内 ASBR
area 0.0.0.2
 nssa default-route-advertise
 quit

# 被动接口：只收不发 Hello
interface Vlanif 10
 ospf passive-interface enable

# 接口认证
interface GigabitEthernet 0/0/1
 ospf authentication-mode md5 1 cipher Huawei@123`
        }
      }
    ],
    pitfalls: [
      { q: 'Totally Stub 里的默认路由指向谁？', a: '指向 ABR，由 ABR 自动下发一条 Type 3 默认路由。' },
      { q: 'NSSA 区域里的外部路由怎么传到骨干？', a: '以 Type 7 在 NSSA 内传播，由 ABR 转成 Type 5 后扩散到全 AS。' },
      { q: 'Stub 区域能配 default-route-advertise 吗？', a: '可以，命令是 <code>stub default-route-advertise</code>，让 ABR 向 Stub 区域注入默认路由。' }
    ]
  },
  {
    path: '/lab/redistribution',
    lessonId: 'e-anim-redist',
    title: 'BGP 与 IGP 双向重分发',
    summary: '重分发为什么容易产生环路，路由过滤怎么救',
    badge: '基础层',
    badgeColor: '#10b981',
    objectives: ['理解重分发产生环路的机制', '掌握三种过滤手段', '知道 prefix-list 与 route-policy 的分工'],
    sections: [
      {
        title: '为什么要重分发',
        body:
          '一个企业可能同时跑 OSPF（内网）和 BGP（对接运营商或连接多个站点）。当两边路由需要互相引入时，就用重分发。',
        bullets: [
          '<b>IGP → BGP</b>：把 OSPF 学到的路由引入 BGP，发布给运营商',
          '<b>BGP → IGP</b>：把 BGP 学到的路由引入 OSPF，让内网能访问外部'
        ]
      },
      {
        title: '环路是怎么产生的',
        body:
          '这是重分发最经典也最危险的坑。以 OSPF → BGP → OSPF 为例：',
        bullets: [
          'R1 在 OSPF 里有一条外部路由 192.168.1.0/24（标记为 E1/E2）',
          'R1 把 OSPF 路由重分发进 BGP，AS 100 的对端收到后认为「AS 100 内部可达 192.168.1.0/24」',
          '对端 R2 又把这条 BGP 路由重分发回 OSPF，标记为 E2',
          'R2 收到后认为「外部路由 192.168.1.0/24，cost = 200」，并泛洪给 R1',
          'R1 收到这条 E2 路由，cost 比自己原来的更优 → <b>替换掉原来的路由</b>',
          'R1 又把它重分发进 BGP… <b>环路形成</b>'
        ],
        note: {
          text: '环路一旦形成，流量会在两个路由器之间来回弹跳，CPU 打满且业务完全中断。',
          tone: 'danger'
        }
      },
      {
        title: '三种解法',
        table: {
          headers: ['手段', '做法', '可靠性'],
          rows: [
            ['路由过滤', '重分发时用 prefix-list 只放行需要的路由', '最常用，但依赖规则写对'],
            ['路由标记', '打 Tag，接收侧只接受特定 Tag 的路由', '清晰，但需要两端配合'],
            ['关闭重分发', '在接收侧禁止外部路由被再次引入', '最彻底，牺牲灵活性']
          ]
        },
        bullets: [
          '华为：<code>import-route ospf 100 permit route-policy</code> + <code>route-policy</code>',
          '思科：<code>redistribute ospf 100 route-map BGP-IN</code>'
        ]
      },
      {
        title: 'prefix-list vs route-policy',
        compare: {
          title: '两种过滤工具的分工',
          a: {
            title: 'prefix-list：只管「匹配哪些前缀」',
            items: [
              '语法极简，只做前缀列表',
              '支持 ge / le 控制掩码长度范围',
              '快速易读，适合简单放行'
            ]
          },
          b: {
            title: 'route-policy：管「匹配后做什么」',
            items: [
              '支持 if-match / if-unmatch 组合 prefix-list',
              '可设置 set community、set metric、set preference',
              '可多条规则按序匹配，动作可为 permit 或 deny',
              '控制精细，企业环境首选'
            ]
          }
        }
      },
      {
        title: '安全的重分发配置',
        code: {
          title: '华为：只放行特定路由进 OSPF',
          code: `# 1. 定义要放行的前缀
ip ip-prefix BGP-TO-OSPF index 10 permit 192.168.1.0 24
ip ip-prefix BGP-TO-OSPF index 20 permit 172.16.0.0 16 greater-equal 24
ip ip-prefix BGP-TO-OSPF index 30 deny 0.0.0.0 0 greater-equal 32

# 2. 定义 route-policy，附加标记
route-policy BGP-IN permit node 10
 if-match ip-prefix BGP-TO-OSPF
 apply tag 100
 quit

# 3. 重分发时挂上 policy
ospf 1 router-id 1.1.1.1
 import-route bgp 65001 route-policy BGP-IN
 quit

# 4. OSPF 侧：只接受带指定 tag 的外部路由
ospf 1 router-id 1.1.1.1
 import-route direct tag 100
 quit`
        }
      },
      {
        title: '最佳实践清单',
        bullets: [
          '能用静态路由就不要用重分发',
          '必须重分发时，<b>单向重分发</b>优于双向',
          '一定双向时，必须在接收侧加过滤 + 打 Tag',
          '过滤规则要「默认拒绝，最后显式放行」',
          '改动后用 <code>display ospf lsdb</code> 核对实际 LSDB 内容'
        ]
      }
    ],
    pitfalls: [
      { q: '为什么路由过滤能防环？', a: '如果 R2 重分发回 OSPF 时过滤掉了这条路由，环路链就断了。过滤是切断环路的刀。' },
      { q: 'default route 需要重分发进 BGP 吗？', a: '通常不需要。运营商给你的是默认路由，你再把它重分发回 OSPF 才是危险的（会把默认路由到处传播）。' }
    ]
  },
  {
    path: '/lab/ecmp',
    lessonId: 'e-anim-ecmp',
    title: 'ECMP 等价多路径',
    summary: '一条流如何被拆分到多条等价路径',
    badge: '基础层',
    badgeColor: '#10b981',
    objectives: ['理解 ECMP 的等价判定条件', '知道哈希对单流的影响', '掌握负载分担的配置方式'],
    sections: [
      {
        title: 'ECMP 是什么',
        body:
          '当路由表里有多条<b>完全等价</b>的路径（相同协议、相同 preference、相同 cost）时，设备会把流量按哈希分散到不同路径上。',
        bullets: [
          '目的是利用多条链路/多个出口的带宽，而不是叠加单流速度',
          '等价判定很严格：协议相同、preference 相同、cost 相同',
          '任何一项不同就不是等价，只能选一条（这就是 BGP 只选一条的原因）'
        ]
      },
      {
        title: '哈希的影响',
        bullets: [
          '哈希基于五元组（源/目的 IP、源/目的端口、协议）',
          '<b>同一条流的所有包走同一条路径</b>——这是必须的，否则会乱序',
          '所以「一条 TCP 流最多跑满一条链路的带宽」',
          '要跑满聚合带宽需要足够多的并发流'
        ],
        note: {
          text: '这是很多人误解的地方：ECMP 不是「把一条流拆开跑两条路」。拆流会导致乱序，TCP 会重传。',
          tone: 'warn'
        }
      },
      {
        title: '配置与验证',
        code: {
          title: '华为 ECMP 配置',
          code: `# 1. 配置最大等价路由条数
ip load-balance enhanced max-ecmp-num 8

# 2. OSPF 场景：修改 cost 使多条路径等价
ospf 1 router-id 1.1.1.1
 area 0.0.0.0
  network 10.1.1.0 0.0.0.255
 quit

interface GigabitEthernet 0/0/1
 ospf cost 10
interface GigabitEthernet 0/0/2
 ospf cost 10

# 3. 验证
display ip routing-table 10.2.2.0 verbose
# 输出会显示多条等价下一跳

# 4. 静态路由也可以
ip route-static 10.2.2.0 255.255.255.0 192.168.1.2
ip route-static 10.2.2.0 255.255.255.0 192.168.2.2`
        }
      },
      {
        title: '与链路聚合的区别',
        compare: {
          title: 'ECMP vs 链路聚合（Eth-Trunk）',
          a: {
            title: '链路聚合',
            items: [
              '多条物理链路 → 一个逻辑接口',
              '对外呈现为一个接口、一个 IP',
              '底层是二层，交换机之间直连',
              '通常配合 LACP'
            ]
          },
          b: {
            title: 'ECMP',
            items: [
              '多条三层路由 → 同一个目标',
              '每一跳都是独立的下一跳',
              '可以跨设备、跨出口',
              '不改变二层拓扑'
            ]
          }
        }
      },
      {
        title: '排障要点',
        bullets: [
          '流量不均衡 → 先看哈希输入是否够分散（比如全是同一源 IP）',
          '等价路径没生效 → 检查两条路由的 preference 和 cost 是否真的一致',
          '需要按业务分流 → 用策略路由（Policy-based Routing）而不是 ECMP'
        ]
      }
    ],
    pitfalls: [
      { q: 'ECMP 会提升单条 TCP 流的带宽吗？', a: '不会。哈希保证同流走同路。单流带宽受限于一条路径。' },
      { q: '为什么 BGP 不支持 ECMP？', a: '因为 BGP 的选路规则是「选一条最优」，前面的属性比较往往无法产生完全等价的路径。' }
    ]
  },

  /* ==================== 实战层 · 自动化 ==================== */
  {
    path: '/lab/automation-python',
    lessonId: 'e-python',
    title: 'Python + NAPALM / Netmiko 巡检脚本',
    summary: '批量抓取设备状态并生成巡检报告',
    badge: '实战层',
    badgeColor: '#f59e0b',
    objectives: ['理解 NAPALM 的多厂商抽象层', '掌握 Netmiko 的直接操作方式', '能设计一个可落地的巡检脚本'],
    sections: [
      {
        title: '三个 Python 库的区别',
        table: {
          headers: ['库', '抽象层', '特点', '适用'],
          rows: [
            ['Netmiko', '无', '直接执行 CLI 命令并解析文本输出', '厂商命令不统一、需要自定义逻辑'],
            ['NAPALM', '有', '统一 API（get_facts/get_interfaces…）', '多厂商批量采集，做标准巡检'],
            ['Nornir', '有', '基于 NAPALM 的任务编排框架', '大规模自动化、并发执行']
          ]
        },
        bullets: [
          'NAPALM 抽象层的价值：同一段代码适配华为、思科、华三、Arista、Juniper',
          'Netmiko 的价值：NAPALM 不支持的命令你照样能跑'
        ]
      },
      {
        title: 'NAPALM 巡检示例',
        code: {
          title: '批量采集并生成巡检报告',
          code: `from napalm import get_network_driver
import json, csv
from datetime import datetime

devices = [
    {'hostname': 'core-sw-01', 'ip': '192.168.10.1', 'os': 'huawei_vrp'},
    {'hostname': 'core-sw-02', 'ip': '192.168.10.2', 'os': 'huawei_vrp'},
    {'hostname': 'acc-sw-01',  'ip': '192.168.10.11', 'os': 'huawei_vrp'},
]

report = []
for dev in devices:
    driver = get_network_driver(dev['os'])
    try:
        conn = driver(
            hostname=dev['ip'],
            username='admin',
            password='Huawei@123',
            timeout=60,
            optional_args={'port': 22, 'secret': 'Huawei@123'}
        )
        conn.open()

        facts   = conn.get_facts()
        lldp    = conn.get_lldp_neighbors()
        ospf    = conn.get_ospf_neighbors()
        ifaces  = conn.get_interfaces()

        # 找异常：down 的接口
        down_if = [k for k, v in ifaces.items() if v['is_up'] is False]

        report.append({
            'hostname': facts.get('hostname', dev['hostname']),
            'model':    facts.get('model', ''),
            'version':  facts.get('os_version', ''),
            'uptime':   facts.get('uptime', 0),
            'lldp_count': len(lldp),
            'ospf_neighbors': len(ospf.get('neighbors', {})),
            'down_interfaces': down_if,
            'checked_at': datetime.now().isoformat(timespec='seconds')
        })
    except Exception as e:
        report.append({'hostname': dev['hostname'], 'error': str(e)})
    finally:
        try:
            conn.close()
        except Exception:
            pass

# 输出 JSON（给其它系统消费）
print(json.dumps(report, indent=2, ensure_ascii=False))

# 输出 CSV（给人看）
with open('inspection_report.csv', 'w', newline='', encoding='utf-8-sig') as f:
    w = csv.DictWriter(f, fieldnames=[
        'hostname','model','version','uptime',
        'lldp_count','ospf_neighbors','down_interfaces','checked_at'
    ])
    w.writeheader()
    for r in report:
        w.writerow(r)`
        }
      },
      {
        title: 'Netmiko 示例',
        code: {
          title: '执行任意命令并解析',
          code: `from netmiko import ConnectHandler
import re

conn = ConnectHandler(
    device_type='huawei_vrp',
    host='192.168.10.1',
    username='admin',
    password='Huawei@123',
)

# 执行任意命令
output = conn.send_command('display current-configuration interface Vlanif 10')
print(output)

# 用 TextFSM 模板解析成结构化数据
parsed = conn.send_command('display vlan', use_textfsm=True)
# parsed 是 list of dict
for v in parsed:
    print(v.get('VLAN'), v.get('Name'), v.get('Ports'))

conn.disconnect()`
        }
      },
      {
        title: '工程化要点',
        bullets: [
          '<b>凭据外置</b>：用环境变量、Vault 或 .env 文件，绝不硬编码',
          '<b>并发</b>：设备多时用 ThreadPoolExecutor / Nornir 并发，不要串行等',
          '<b>超时与重试</b>：单台设备失败不能中断整个任务',
          '<b>结构化输出</b>：输出 JSON/CSV，方便对接监控或生成报告',
          '<b>只读优先</b>：巡检脚本只用 get_* 和 show 命令，绝不下发配置'
        ],
        code: {
          title: '并发版本',
          code: `from concurrent.futures import ThreadPoolExecutor, as_completed

def inspect(dev):
    driver = get_network_driver(dev['os'])
    conn = driver(hostname=dev['ip'], username=USER, password=PWD, timeout=60)
    try:
        conn.open()
        return {'hostname': dev['hostname'], 'facts': conn.get_facts()}
    finally:
        conn.close()

with ThreadPoolExecutor(max_workers=10) as pool:
    futures = {pool.submit(inspect, d): d for d in devices}
    for fut in as_completed(futures):
        dev = futures[fut]
        try:
            print(fut.result())
        except Exception as e:
            print(f'[FAIL] {dev["hostname"]}: {e}')`
        }
      }
    ],
    pitfalls: [
      { q: 'NAPALM 拿不到我需要的命令怎么办？', a: '用 Netmiko 直接跑。NAPALM 覆盖的是通用信息，厂商特有命令还得靠 Netmiko。' },
      { q: '为什么巡检脚本一定要设 timeout？', a: '设备无响应时 ConnectHandler 默认会等很久。几十台串行下来就卡死了。' }
    ]
  },
  {
    path: '/lab/netconf',
    lessonId: 'e-netconf',
    title: 'NETCONF / YANG 标准接口',
    summary: '用结构化模型替代 CLI，SDN 时代的配置方式',
    badge: '实战层',
    badgeColor: '#f59e0b',
    objectives: ['理解 NETCONF 的定位', '掌握 RPC 报文的基本结构', '知道 YANG 模型的工程价值'],
    sections: [
      {
        title: 'CLI 的问题',
        bullets: [
          '输出格式不统一，解析要靠正则，换版本就可能挂',
          '「读-改-写」模式有并发冲突风险',
          '无法做结构化校验',
          'NETCONF 就是为了解决这些而生的标准协议'
        ]
      },
      {
        title: 'NETCONF 的四个基本概念',
        table: {
          headers: ['概念', '说明'],
          rows: [
            ['Capability', '协商双方支持的特性（candidates、validate、xpath、nacm…）'],
            ['Session', 'NETCONF 会话，基于 SSH 或 TLS，端口 830'],
            ['Datastore', '配置存储：running（内存）、startup（启动）、candidate（候选配置）'],
            ['Content', '用 XML 或 JSON 编码的配置数据，由 YANG 模型定义结构']
          ]
        }
      },
      {
        title: '基本操作',
        table: {
          headers: ['操作', 'RPC', '说明'],
          rows: [
            ['读取配置', '<get-config>', '指定 source 和 filter 读取配置'],
            ['编辑配置', '<edit-config>', '增删改配置，目标 running 或 candidate'],
            ['提交', '<commit>', '把 candidate 提交为 running（需支持 candidate 特性）'],
            ['锁定', '<lock>', '独占编辑，避免并发冲突'],
            ['获取能力', '<get-capabilities>', '查询对端支持的 YANG 模型'],
            ['数据订阅', '<create-subscription>', '推送配置变更事件（通知机制）']
          ]
        },
        bullets: [
          '过滤用 XPath 或 subtree filter，精确到只取需要的节点',
          '校验用 <code>:validate</code>，先校验再提交，模拟 CLI 的 <code>commit check</code>'
        ]
      },
      {
        title: '报文示例',
        code: {
          title: 'NETCONF edit-config 示例（华为）',
          code: `<?xml version="1.0" encoding="UTF-8"?>
<rpc message-id="101" xmlns="urn:ietf:params:xml:ns:netconf:base:1.0">
  <edit-config>
    <target>
      <running/>
    </target>
    <default-operation>merge</default-operation>
    <config>
      <interfaces xmlns="urn:huawei:params:xml:ns:yang:huawei-interface">
        <interface>
          <name>Vlanif100</name>
          <description>GW-VLAN100</description>
          <ipv4 xmlns="urn:huawei:params:xml:ns:yang:huawei-ipv4">
            <address>
              <ip>192.168.100.1</ip>
              <mask-length>24</mask-length>
            </address>
          </ipv4>
        </interface>
      </interfaces>
    </config>
    <validate>test</validate>
    <error-option>rollback-on-error</error-option>
  </edit-config>
</rpc>`
        }
      },
      {
        title: 'YANG 模型：NETCONF 的灵魂',
        bullets: [
          'YANG 是描述配置和状态数据结构的建模语言（RFC 7950）',
          '每个厂商实现标准 YANG 模型（ietf-*）加私有扩展（huawei-*、cisco-*）',
          '模型本身可以通过 <code>get-capabilities</code> 发现',
          '有了模型，工具可以自动生成配置界面、做校验、做差异对比'
        ],
        note: {
          text: 'NETCONF 的真正价值不是「更快」，而是「可编程」：有了结构化模型，自动化工具才能可靠地读写任意厂商设备。',
          tone: 'ok'
        }
      },
      {
        title: '现成工具',
        table: {
          headers: ['工具', '说明'],
          rows: [
            ['ncclient', 'Python 的 NETCONF 客户端库'],
            ['pyang / yanglint', 'YANG 模型语法校验与工具生成'],
            ['OpenConfig', '厂商中立的公共模型，减少私有扩展依赖'],
            ['gNMI / Terraform Provider', '云原生时代的新一代方案']
          ]
        }
      }
    ],
    pitfalls: [
      { q: 'NETCONF 端口是多少？', a: '830（明文/SSH 传输）。但设备通常同时支持 22 端口上的 NETCONF over SSH。' },
      { q: '为什么厂商都在推 NETCONF 但 CLI 还在？', a: '存量运维习惯 + 排障时 CLI 更直观。两者长期共存是常态。' }
    ]
  },
  {
    path: '/lab/idempotency',
    lessonId: 'e-anim-idempotent',
    title: '幂等性与闭环校验',
    summary: '为什么自动化脚本必须幂等，配置漂移如何被发现',
    badge: '实战层',
    badgeColor: '#f59e0b',
    objectives: ['理解幂等的定义与价值', '掌握闭环校验的四个环节', '知道漂移的常见来源'],
    sections: [
      {
        title: '幂等：自动化的生命线',
        body:
          '<b>幂等</b>是指同一个操作执行一次和执行 N 次，结果完全相同。',
        bullets: [
          '非幂等的例子：脚本里写 <code>append vlan 10</code>，跑三次就有三个 VLAN 10',
          '幂等的例子：<code>set vlan 10</code>（声明式），已存在就不动',
          '价值一：可以安全重试。中途失败重跑不会把设备搞乱',
          '价值二：可以放心做「期望状态收敛」，而不是「增量补丁」',
          '价值三：CI/CD 里每次发布结果一致，可审计'
        ],
        note: {
          text: '判断幂等性的实用标准：连续跑两次，第二次的输出应该是「ok: [所有设备]」而不是「changed」。',
          tone: 'ok'
        }
      },
      {
        title: '闭环校验的四个环节',
        table: {
          headers: ['环节', '做什么', '工具'],
          rows: [
            ['期望状态', '声明「设备应该是什么样」', 'YAML / Jinja2 模板 / Terraform'],
            ['执行', '把期望状态推送给设备', 'Ansible / NAPALM / NETCONF'],
            ['采集实际', '读回设备的真实状态', 'NAPALM get_* / show 命令'],
            ['比对与修正', '实际 ≠ 期望 则告警或自动修正', 'diff + 变更单 / 自动修复']
          ]
        },
        note: {
          text: '很多团队只做了前两环。「下发完就算完」是自动化最大的风险——配置下发成功不等于生效。',
          tone: 'warn'
        }
      },
      {
        title: '配置漂移的常见来源',
        table: {
          headers: ['来源', '说明', '防御手段'],
          rows: [
            ['手工改动', '工程师为救急直接登录设备改配置', '权限管控 + 配置基线巡检'],
            ['多工具并行', 'Ansible、堡垒机脚本、厂商工具同时改', '单一变更入口'],
            ['部分失败', '批量下发中途断了，部分设备没改完', '事务性执行 + 回滚'],
            ['升级差异', '设备升级后配置被自动重写', '升级后强制基线对齐'],
            ['第三方系统', '监控/合规工具自动调整配置', '变更审计']
          ]
        },
        code: {
          title: '漂移检测：期望 vs 实际',
          code: `# 期望状态（版本控制）
expected:
  vlan 10:
    description: SALES-DEPT
    ports: [GE0/0/1, GE0/0/2]
  vlan 20:
    description: RD-DEPT
    ports: [GE0/0/3]

# 检测脚本伪代码
actual = device.get_vlans()
drift = []
for vlan_id, want in expected.items():
    got = actual.get(vlan_id)
    if not got:
        drift.append(f"VLAN {vlan_id} 缺失")
    elif got.description != want.description:
        drift.append(f"VLAN {vlan_id} 描述不符: 期望 {want.description}，实际 {got.description}")

if drift:
    send_alert(f"[配置漂移] {device.hostname}: {'; '.join(drift)}")`
        }
      },
      {
        title: '接入层准入闭环示例',
        bullets: [
          '准入系统：认证通过后下发授权 VLAN 和限速策略',
          '验收：检查终端实际获得的 VLAN 与策略是否与授权一致',
          '不一致 → 触发重新认证或人工介入',
          '会话结束后回收授权并核对是否有残留',
          '这一套是零信任网络访问（ZTNA）的实现基础'
        ]
      }
    ],
    pitfalls: [
      { q: '幂等和「不重复下发」是一回事吗？', a: '不完全一样。幂等强调「结果一致」，而不是「动作不重复」。但对自动化来说两者通常同时实现。' },
      { q: '为什么闭环校验不能只靠设备本地？', a: '设备本地无法判断「实际状态是否符合业务期望」。闭环需要在管理平台侧做期望-实际的语义比对。' }
    ]
  },

  /* ==================== 实战层 · 云网络 ==================== */
  {
    path: '/lab/security-group',
    lessonId: 'e-security-group',
    title: '安全组 vs 网络 ACL',
    summary: '有状态 / 无状态的差异决定了使用顺序',
    badge: '实战层',
    badgeColor: '#f59e0b',
    objectives: ['分清安全组与网络 ACL 的模型', '掌握两者的配置顺序', '知道什么时候用哪个'],
    sections: [
      {
        title: '两个模型',
        compare: {
          title: '安全组 vs 网络 ACL',
          a: {
            title: '安全组（Security Group）',
            items: [
              '<b>有状态</b>：出方向放行的流量，回程自动放行',
              '作用于<b>实例</b>（网卡级）',
              '只有 allow 规则，没有 deny（默认拒绝其它）',
              '修改立即生效，且不影响已有会话（部分云平台）',
              '适合：实例级别的精细控制'
            ]
          },
          b: {
            title: '网络 ACL（Network ACL / 子网 ACL）',
            items: [
              '<b>无状态</b>：每个方向都要显式写规则',
              '作用于<b>子网</b>（边界）',
              '有 allow 和 deny 规则，按优先级顺序匹配',
              '拒绝规则可以立即中断已有连接',
              '适合：子网级别的粗粒度隔离'
            ]
          }
        }
      },
      {
        title: '配置顺序：先网络 ACL，后安全组',
        body:
          '流量先经过子网边界的网络 ACL，再经过实例的安全组。所以：',
        bullets: [
          '网络 ACL 是「粗筛」，安全组是「细筛」',
          '如果网络 ACL 拒绝了，网络 ACL 拒绝生效，安全组再放行也没用',
          '排障时从外到内逐层测：公网 → ACL → 安全组 → 实例',
          '实践中：网络 ACL 做默认拒绝 + 少量白名单，安全组做精细放行'
        ],
        note: {
          text: '阿里云等平台的「安全组」既有入方向也有出方向规则，且默认拒绝。华为云/AWS 的模型基本一致。',
          tone: 'ok'
        }
      },
      {
        title: '规则设计原则',
        bullets: [
          '<b>最小权限</b>：只放行业务必需的端口，不图省事开 0.0.0.0/0',
          '<b>分层</b>：Web 层只对公网开 80/443，应用层只对 Web 层开，DB 层只对应用层开',
          '<b>按来源</b>：数据库端口只允许来自应用层安全组的流量',
          '<b>出方向也要管</b>：防止实例被入侵后外联 C2 或数据外泄',
          '<b>定期审计</b>：用配置巡检找出长期未使用却开放着的规则'
        ],
        code: {
          title: '典型三层架构的安全组规则',
          code: `层级        入方向允许              来源
─────────────────────────────────────────────
Web 层      443/tcp                 0.0.0.0/0 (公网)
            80/tcp                  0.0.0.0/0 (跳转 HTTPS)
            22/tcp                  办公网段 203.0.113.0/24

应用层      8080/tcp                Web 层安全组
            22/tcp                  办公网段 203.0.113.0/24

数据层      3306/tcp                应用层安全组
            5432/tcp                应用层安全组
            22/tcp                  办公网段 203.0.113.0/24

出方向      443/tcp                 0.0.0.0/0
            53/udp,53/tcp           VPC DNS`
        }
      },
      {
        title: '排障对照',
        table: {
          headers: ['现象', '可能原因', '排查动作'],
          rows: [
            ['连接超时', '网络 ACL 拒绝 / 安全组拒绝', '逐层看规则命中日志'],
            ['连接被重置 (RST)', '实例内服务没起来 / 端口没监听', '登录实例 netstat / ss'],
            ['能连但很慢', '带宽被限 / MTU 问题', '查限速策略与路径 MTU'],
            ['偶发不通', '安全组配额 / 状态残留', '看会话表与规则数量上限']
          ]
        }
      }
    ],
    pitfalls: [
      { q: '安全组为什么没有 deny 规则？', a: '因为它是有状态的模型。允许了出方向，回程自动放行；没在入方向明确允许的连接本来就连不上。' },
      { q: '改安全组规则会影响已有连接吗？', a: '取决于云平台。AWS 的安全组改动不影响已有连接；阿里云等部分平台会立即生效并中断已有连接。改规则前要评估。' }
    ]
  },
  {
    path: '/lab/vpc-connect',
    lessonId: 'e-anim-peering',
    title: 'VPC 对等连接 vs Transit Gateway',
    summary: '多 VPC 互联该怎么选，路由如何传播',
    badge: '实战层',
    badgeColor: '#f59e0b',
    objectives: ['掌握三种 VPC 互联方案的选型', '理解路由传播机制', '能设计多 VPC 的地址规划'],
    sections: [
      {
        title: '三种互联方案',
        table: {
          headers: ['方案', '拓扑', '最大连接数', '路由', '适用'],
          rows: [
            ['对等连接 Peering', '全网状', '单 VPC 有限制', '需双向手工配置', '少量 VPC（2-3个）、跨账号'],
            ['Transit Gateway', '星型/网状', '大规模', '自动传播', '多 VPC、多账号、大规模'],
            ['云企业网 CEN', '星型/网状', '大规模', '自动传播', '跨账号、跨地域、多云']
          ]
        },
        note: {
          text: '对等连接是「网状」拓扑：N 个 VPC 两两互联需要 N×(N-1)/2 条连接。5 个 VPC 就要 10 条，10 个 VPC 要 45 条——这正是中继网关存在的理由。',
          tone: 'ok'
        }
      },
      {
        title: '路由传播',
        body:
          'VPC 之间通了物理连接，还要有路由才知道「该往哪走」。',
        bullets: [
          '<b>对等连接</b>：需要双方各自在路由表里添加对端网段的下一跳（手工、静态）',
          '<b>Transit Gateway</b>：把 VPC 挂到网关上后，路由自动学习并传播',
          '<b>传播方向</b>：路由可以从网关联动传播到 VPC，也可以从 VPC 传播回网关',
          '<b>谨慎传播</b>：把 VPC 默认路由传播出去会导致所有流量绕道网关'
        ]
      },
      {
        title: '设计原则',
        bullets: [
          '<b>先规划地址</b>：所有 VPC / 子网的 CIDR 全局唯一，这是互联的前提',
          '<b>按业务分组</b>：生产 VPC、生产 VPC、办公 VPC、开发 VPC 分组',
          '<b>控制路由传播范围</b>：用路由表和传播控制限制可达性',
          '<b>避免 Transit Gateway 变成单点</b>：跨 AZ 部署网关实例',
          '<b>跨账号用 RAM</b>：先授权再挂载，别人的 VPC 由对方自己挂'
        ],
        code: {
          title: '阿里云 CEN 典型配置（思路）',
          code: `# 1. 创建 CEN 实例（全球/区域）
# 2. 添加成员 VPC
#    办公 VPC   172.16.0.0/16
#    生产 VPC   10.10.0.0/16
#    测试 VPC   10.20.0.0/16
# 3. 创建企业网路由表，选择「生产」实例
# 4. 添加「学习/发布」路由：
#    允许 10.10.0.0/16 与 10.20.0.0/16 互相学习
#    拒绝其它网段互通（生产与测试隔离）
# 5. 在 VPC 路由表添加指向 CEN 的下一跳`
        }
      },
      {
        title: '混合云扩展',
        bullets: [
          'Transit Gateway / CEN 可以同时挂载 VPN 网关和专线网关',
          '本地 IDC 通过专线接入后，自动参与同一张路由表',
          '这就是「云网一体」的落地方式'
        ]
      }
    ],
    pitfalls: [
      { q: '对等连接为什么必须双向配置？', a: '因为路由是单向的。A 要访问 B，A 侧要有指向 B 的路由，B 侧也要有指向 A 的路由，否则回程无路。' },
      { q: '路由传播会不会造成环路？', a: '同一 VPC 内的多个网关之间可能形成环路，所以要合理设计传播关系，避免 A↔B 互推同一网段。' }
    ]
  },
  {
    path: '/lab/hybrid-cloud',
    lessonId: 'e-anim-hybrid',
    title: '混合云专线互联',
    summary: '本地 IDC 通过专线连到云上 VPC 的完整路径',
    badge: '实战层',
    badgeColor: '#f59e0b',
    objectives: ['理解专线与 VPN 的差异', '掌握混合云的路由设计', '理解 BGP 在专线上的作用'],
    sections: [
      {
        title: '三种连接本地与云的方式',
        table: {
          headers: ['方式', '带宽', '时延', '成本', '适用'],
          rows: [
            ['公网 VPN', '较低', '较高且波动', '低', '测试、低频访问、备份'],
            ['专线（Direct Connect / ExpressRoute / 云专线）', '高且稳定', '低', '高', '生产核心系统'],
            ['专线 + VPN 备份', '高', '低', '高', '关键业务（推荐）']
          ]
        },
        bullets: [
          '专线是物理专线（光纤直连运营商），延迟稳定、不受公网拥塞影响',
          'VPN 走公网，加密但性能受公网质量影响',
          '生产环境的通行做法：专线做主、VPN 做备'
        ]
      },
      {
        title: '混合云的完整路径',
        table: {
          headers: ['步骤', '动作', '设备'],
          rows: [
            ['1', '本地 IDC 与云 VPC 建立二层/三层链路', '云专线 / VPN 网关'],
            ['2', '本地出口路由器与云侧建立 BGP 邻居', '云侧网关 ↔ 本地路由器'],
            ['3', '交换可达网段前缀', 'BGP Update'],
            ['4', '本地内网路由通过 IGP 学习到出口', 'OSPF/静态'],
            ['5', '云侧 VPC 路由表添加指向专线的下一跳', 'VPC 路由表']
          ]
        },
        note: {
          text: '专线本身只提供「连通性」。要让两边互相访问，双方必须交换路由——BGP 是最常用的方式。',
          tone: 'ok'
        }
      },
      {
        title: 'BGP 配置示例',
        code: {
          title: '华为 CE 侧：与云上 VPG 建立 EBGP',
          code: `# 1. 基础配置与 Loopback
interface LoopBack0
 ip address 10.255.0.1 32
quit
interface GigabitEthernet0/0/0
 description Cloud-DirectConnect
 ip address 192.168.100.2 30
quit

# 2. BGP 配置（AS 号不要与云侧或本地 IGP 冲突）
bgp 65010
 router-id 10.255.0.1
 peer 192.168.100.1 as-number 65020
 peer 192.168.100.1 connect-interface LoopBack0
 #
 ipv4-family unicast
  peer 192.168.100.1 enable
  network 192.168.10.0 255.255.255.0
  network 192.168.20.0 255.255.255.0
 quit

# 3. 把 BGP 学到的路由引入 OSPF（注意过滤）
ospf 1 router-id 1.1.1.1
 import-route bgp 65010 route-policy CLOUD-IN
 quit`
        }
      },
      {
        title: '路由设计的三个坑',
        bullets: [
          '<b>环路</b>：云侧和本地都用 BGP 引入对方路由，务必用 Tag + 过滤防止互相重分发',
          '<b>不对称</b>：出方向走专线、回方向走 VPN 会导致延迟抖动和会话异常，尽量对称',
          '<b>默认路由</b>：不要把云侧默认路由原样引入本地，本地应该用自己出口的默认路由'
        ],
        code: {
          title: '过滤：只接受需要的网段',
          code: `# 云侧只接受本地 IDC 的业务网段，不接受本地默认路由
ip ip-prefix CLOUD-IN index 10 permit 192.168.10.0 24
ip ip-prefix CLOUD-IN index 20 permit 192.168.20.0 24
ip ip-prefix CLOUD-IN index 30 deny 0.0.0.0 0 greater-equal 32

route-policy CLOUD-IN permit node 10
 if-match ip-prefix CLOUD-IN
 apply tag 200
 quit`
        }
      }
    ],
    pitfalls: [
      { q: '专线建好了但不通，先查什么？', a: '按顺序：物理链路/VPD 是否 up → BGP 邻居是否建立 → 两侧路由是否学到 → 本地 IGP 是否引入 → VPC 路由表是否有下一跳。' },
      { q: '专线和 VPN 能同时用吗？', a: '可以，而且推荐：专线主用、VPN 备份，做浮动路由或 BGP 多路径切换。' }
    ]
  },

  /* ==================== 实战层 · 安全 ==================== */
  {
    path: '/lab/ngfw',
    lessonId: 'e-anim-ngfw',
    title: 'NGFW 安全区域与策略匹配',
    summary: '报文按顺序匹配策略，默认拒绝怎么生效',
    badge: '实战层',
    badgeColor: '#f59e0b',
    objectives: ['理解安全区域模型', '掌握策略的匹配顺序与五元组', '知道默认拒绝与流量日志'],
    sections: [
      {
        title: '安全区域：信任的边界',
        body:
          'NGFW 用「区域（Zone）」划分信任边界。报文进入设备后先确定自己属于哪个区域，再决定用哪条安全策略。',
        table: {
          headers: ['区域', '典型归属', '信任度'],
          rows: [
            ['trust', '内网办公终端', '高'],
            ['untrust', '互联网', '低'],
            ['dmz', '对外服务器', '中'],
            ['local', '设备自身接口', '最高']
          ]
        },
        bullets: [
          '报文到达接口后被打上「入区域」标签',
          '出接口对应「出区域」',
          '策略在区域之间做放行/拒绝判断',
          'local 区域流量由设备自己处理（Ping、SSH 等），不受普通安全策略控制'
        ]
      },
      {
        title: '安全策略的五个要素',
        table: {
          headers: ['要素', '说明', '是否必填'],
          rows: [
            ['源区域 / 目的区域', '流量从哪来到哪去', '必填'],
            ['源地址 / 目的地址', '地址对象', '必填'],
            ['服务（应用/端口）', '五元组的服务部分', '必填'],
            ['动作', 'permit / deny', '必填'],
            ['其它条件', '时间段、用户、地理位置', '可选']
          ]
        },
        bullets: [
          '匹配顺序：<b>从上到下</b>，第一条完全匹配的策略生效，后面的不再看',
          '这是最容易出错的地方——把宽泛的放行规则放前面，会让后面的细规则失效',
          '最佳实践：<b>默认拒绝放最后</b>，细规则放前面'
        ],
        note: {
          text: '排障口诀：策略顺序从上往下读。放行规则越靠前越危险。改策略前先想清楚顺序。',
          tone: 'warn'
        }
      },
      {
        title: 'NAT 与安全策略的配合',
        bullets: [
          '源 NAT（SNAT）：内网 → 外网，把私有地址换成公网地址',
          '目的 NAT（DNAT / Server Map）：外网 → 内网服务器，把公网地址换成内网地址',
          '在 NGFW 上，NAT 通常是「区域 + 接口 + 地址」维度配置的策略对象',
          '常见坑：DNAT 配好了但安全策略没放行 → 端口不通',
          '另一个坑：安全策略放行了但 DNAT 没配 → 客户端拿到的是内网地址'
        ]
      },
      {
        title: '配置示例',
        code: {
          title: '华为 USG 安全策略',
          code: `# 1. 定义地址对象
ip address-set TRUST-NET type ip
 address 192.168.10.0 mask 255.255.255.0
ip address-set DMZ-SERVER type ip
 address 192.168.100.10 mask 255.255.255.0

# 2. 定义服务对象
ip service-set HTTPS protocol tcp
 port 443 destination-port

# 3. 安全策略：外网访问 DMZ 的 HTTPS
rule name allow-internet-to-dmz
  source-zone untrust
  destination-zone dmz
  source-address any
  destination-address address-set DMZ-SERVER
  service HTTPS
  action permit
  logging enable

# 4. 内网访问 DMZ（限制源）
rule name allow-trust-to-dmz
  source-zone trust
  destination-zone dmz
  source-address address-set TRUST-NET
  destination-address address-set DMZ-SERVER
  service HTTPS
  action permit

# 5. 拒绝其它所有东西（放最后）
rule name default-deny
  source-zone any
  destination-zone any
  action deny
  logging enable`
        }
      },
      {
        title: '排障清单',
        bullets: [
          '开日志：<code>logging enable</code> 是最有效的排障手段',
          '看会话表：确认连接是否建立了会话',
          '看策略命中计数：<code>display security-policy rule name xxx</code>，命中数为 0 说明规则没被匹配',
          '区分「被拒绝」和「没有路由」：前者看防火墙日志，后者看路由表',
          'NAT 转换前后地址用 <code>display nat session</code> 核对'
        ]
      }
    ],
    pitfalls: [
      { q: '为什么放行规则要放最后一条？', a: '策略是顺序匹配。如果第一条就写 any → any permit，后面的所有细规则都永远不会被匹配。' },
      { q: 'deny 规则需要放最前面吗？', a: '看目的。如果是防攻击的紧急阻断规则可以放前面，但要用「插入指定序号」的方式，别打乱整体顺序。' }
    ]
  },
  {
    path: '/lab/ztna',
    lessonId: 'e-ztna',
    title: '零信任网络访问 ZTNA',
    summary: '与传统 VPN 的差异对比，逐应用授权模型',
    badge: '实战层',
    badgeColor: '#f59e0b',
    objectives: ['理解零信任的核心原则', '掌握 ZTNA 与 VPN 的架构差异', '了解落地时的挑战'],
    sections: [
      {
        title: '零信任的三个原则',
        bullets: [
          '<b>永不信任，始终验证</b>：无论来自内网还是公网，每次访问都要认证',
          '<b>最小权限</b>：只授予完成当前任务所需的最小权限',
          '<b>假设已被攻破</b>：把网络当作不可信，持续验证并限制横向移动'
        ],
        note: {
          text: '零信任的核心不是「不用 VPN」，而是「不因为连上了网络就获得整个网络的信任」。',
          tone: 'ok'
        }
      },
      {
        title: 'ZTNA vs 传统 VPN',
        compare: {
          title: '架构差异',
          a: {
            title: '传统 VPN',
            items: [
              '接入整个内网，获得内网 IP',
              '登录一次，后续流量长期信任',
              '隧道内流量对安全设备不可见',
              '需要部署硬件 VPN 网关',
              '接入后横向移动风险极高'
            ]
          },
          b: {
            title: 'ZTNA',
            items: [
              '只授权访问特定应用，不给内网 IP',
              '每个应用单独认证与授权',
              '云端代理可见可审计',
              '客户端 + 云端服务，无需硬件',
              '杜绝横向移动'
            ]
          }
        }
      },
      {
        title: 'ZTNA 的两类流量',
        table: {
          headers: ['类型', '路径', '典型场景'],
          rows: [
            ['TCP（ZTNA 隧道）', '客户端 → ZTNA 网关 → 应用（TCP 重构）', 'Web 应用、客户端-服务器'],
            ['UDP / UDP-TCP 转换', '客户端 → ZTNA 网关 → 应用（UDP 封装）', '语音、视频、实时游戏']
          ]
        },
        bullets: [
          'ZTNA 网关工作在应用层（L7），能看到并控制每个应用会话',
          '客户端侧通常通过 IPsec 隧道连到 ZTNA 网关，但拿到的是「虚拟 IP 池」而非真实内网地址',
          '真实内网地址空间对客户端不可见，这正是安全的关键'
        ]
      },
      {
        title: '身份与策略',
        bullets: [
          '身份维度：用户、设备、位置、风险评分、行为',
          '认证集成：SAML / OIDC 接 AD、Okta、企业微信、钉钉',
          '策略示例：<code>if (用户属于财务部 AND 设备合规 AND 时间在工作时间) then 允许访问财务系统</code>',
          '持续评估：风险变化时自动降权或断开会话'
        ]
      },
      {
        title: '落地挑战',
        table: {
          headers: ['挑战', '说明', '应对'],
          rows: [
            ['TCP 应用改造', '需要 ZTNA 网关做 TCP 重构，对非标准协议支持有限', '选型时确认协议覆盖度'],
            ['UDP 性能', 'UDP over TCP 封装会引入延迟与队头阻塞', '使用支持 UDP 转换的产品'],
            ['内网应用互访', '东西向流量通常仍走传统网络', '东西向也逐步迁移'],
            ['用户习惯', '从「连上 VPN 就能访问所有」变成逐应用授权', '配套体验与培训'],
            ['排障复杂度', '路径比 VPN 长，链路更多', '统一的流日志与端到端观测']
          ]
        }
      }
    ],
    pitfalls: [
      { q: 'ZTNA 能完全替代 VPN 吗？', a: '短期内不能。全量替换需要所有应用支持、东西向也改造完。现实中是 ZTNA 覆盖新业务，VPN 逐步收缩。' },
      { q: 'ZTNA 需要客户端软件吗？', a: '通常需要。客户端负责建立加密隧道、做设备合规检查、把流量交给 ZTNA 网关。' }
    ]
  },
  {
    path: '/lab/snooping',
    lessonId: 'e-snooping',
    title: 'DHCP Snooping 与 ARP 防欺骗',
    summary: '接入层安全基线的两项必配',
    badge: '实战层',
    badgeColor: '#f59e0b',
    objectives: ['理解两个功能各自的防护目标', '知道 DHCP Snooping 与 ARP 防 spoof 的联动', '掌握配置要点'],
    sections: [
      {
        title: 'DHCP Snooping 防什么',
        body:
          'DHCP 协议本身没有认证。任何终端都能发 DHCP Offer 冒充服务器，导致终端拿到错误的 IP、网关和 DNS。',
        bullets: [
          '交换机把「可信端口」以外的 DHCP 报文丢弃',
          '通常只把连接 DHCP 服务器（或汇聚层）的端口设为可信',
          '同时记录「IP-MAC 绑定表」和「端口绑定表」',
          '非法 DHCP 服务器接不上，终端只能从合法服务器拿地址'
        ]
      },
      {
        title: 'ARP 防欺骗（DAI）防什么',
        body:
          'ARP 没有认证。攻击者可以伪造 ARP Reply，修改网关或其它主机的 ARP 表，实现中间人或 DOS。',
        bullets: [
          '动态 ARP 检测（DAI）检查 ARP 报文合法性',
          '校验源 MAC == 报文入端口绑定的 MAC',
          '校验源 IP 在 DHCP Snooping 绑定表里（或配置了静态绑定）',
          '不合法就丢弃'
        ],
        note: {
          text: '两个功能是联动的：DHCP Snooping 提供「IP-MAC-端口」绑定表，DAI 用这张表做校验。只配 ARP 防欺骗不配 DHCP Snooping 就没有校验依据。',
          tone: 'ok'
        }
      },
      {
        title: '配套的 IP Source Guard',
        bullets: [
          '基于 DHCP Snooping 绑定表校验源 IP',
          '未在绑定表中的 IP 源地址不允许从该端口发出',
          '防的是「IP 冒用」——攻击者用别人的 IP 发包'
        ]
      },
      {
        title: '配置示例',
        code: {
          title: '华为接入层安全配置',
          code: `# 1. 全局开启 DHCP Snooping
dhcp enable
dhcp snooping enable

# 2. 标记可信端口（连接 DHCP 服务器/汇聚层）
interface GigabitEthernet 0/0/24
 description To-DHCP-Server
 dhcp snooping trusted enable

# 3. 用户端口（默认不可信）
interface GigabitEthernet 0/0/1
 description User-PC
 undo dhcp snooping trusted enable

# 4. 开启 ARP 防欺骗
arp anti-spoof enable

# 5. 开启 IP Source Guard
ip source-check enable

# 6. 查看绑定表
display dhcp snooping binding table
display arp anti-spoof`
        }
      },
      {
        title: '常见坑',
        table: {
          headers: ['坑', '现象', '解决'],
          rows: [
            ['可信端口配错', '终端拿不到地址', '确认 DHCP 服务器所在端口设为可信'],
            ['终端自带软路由', '同时收到两个 Offer', '关闭终端的 DHCP 客户端'],
            ['ARP 防欺骗未开绑定', '主机间不通', '先配 DHCP Snooping 或静态绑定'],
            ['服务器用静态 IP', '无法通过校验', '为服务器配置静态 ARP 绑定']
          ]
        }
      }
    ],
    pitfalls: [
      { q: 'DHCP Snooping 会影响现有终端吗？', a: '开启瞬间可能有短暂影响。生产环境建议先在测试 VLAN 验证，或在维护窗口操作。' },
      { q: '为什么服务器常用静态 IP？', a: '因为服务器需要地址稳定（证书、ACL 白名单）。所以要单独给服务器配静态绑定或 ARP 静态映射。' }
    ]
  },

  /* ==================== 新兴层 ==================== */
  {
    path: '/lab/sdwan-ztp',
    lessonId: 'e-ztp',
    title: '零接触部署 ZTP 与双 CPE 冗余',
    summary: '新站点不派人上门如何上线',
    badge: '新兴层',
    badgeColor: '#8b5cf6',
    objectives: ['理解 ZTP 的完整流程', '掌握双 CPE 冗余的设计要点', '了解 ZTP 的安全风险'],
    sections: [
      {
        title: 'ZTP 解决了什么',
        body:
          '传统方式：新开一个分支，要派人带设备去现场，配置、测试、装箱、上架。ZTP（Zero Touch Provisioning）把这个流程压缩到「寄设备 + 填几个参数」。',
        bullets: [
          '设备上电后主动向控制器发起注册（而不是等控制器来连）',
          '控制器根据序列号/引导码匹配预置的站点配置',
          '设备自动下载配置、加入 Overlay、建立隧道',
          '整个过程通常是分钟级'
        ]
      },
      {
        title: 'ZTP 的五个步骤',
        table: {
          headers: ['步骤', '动作', '说明'],
          rows: [
            ['1', '设备获取引导信息', '序列号 + 引导码 / 预置 DNS'],
            ['2', '建立到控制器的连接', 'HTTPS / gRPC，走公网'],
            ['3', '认证与授权', '引导码 + 证书 / 白名单序列号'],
            ['4', '下发站点配置', '模板 + 变量（IP、站点参数）'],
            ['5', '建立 Overlay 隧道并注册', '与其它站点组网，进入转发状态']
          ]
        },
        note: {
          text: 'ZTP 是一把双刃剑：它极大降低了实施成本，但也意味着「拿到引导码的人就能把你的设备接入网络」。引导码必须像密码一样管理。',
          tone: 'warn'
        }
      },
      {
        title: '双 CPE 冗余',
        body:
          '高可靠分支通常部署两台 WAN Edge（CPE），各连不同的 Underlay 链路（甚至不同运营商）。',
        bullets: [
          '<b>设备冗余</b>：两台 CPE 之间做心跳，任一台故障另一台接管',
          '<b>链路冗余</b>：两条 Underlay 链路，Overlay 隧道在两条链路上都有副本',
          '<b>路径冗余</b>：即使两台 CPE 都正常，两条链路的质量也可能不同，靠选路策略分流',
          '<b>控制面冗余</b>：控制器通常部署多实例（Active/Standby），避免控制器故障导致全网失控'
        ],
        code: {
          title: '双 CPE 的关键设计检查表',
          code: `□ 两台 CPE 型号软件版本一致
□ 两台 CPE 分别接入不同的 Underlay 链路（最好不同运营商）
□ Overlay 隧道在两条链路上均已建立
□ 设备冗余协议已启用（心跳/HRP）
□ 策略在两台设备上同步（主备或双活模式明确）
□ 控制器有多实例部署，站点支持多控制器注册
□ 单链路故障时切换时间 < 1 秒（用 BFD 类机制）`
        }
      },
      {
        title: '上线检查清单',
        bullets: [
          '站点规划表：序列号、站点名、站点 IP、可用带宽、可用链路',
          '模板先行：把配置抽象成模板，站点只填变量',
          '灰度验证：先用一个试点站点跑通 ZTP，再批量',
          '回退方案：准备一台预配置设备做兜底'
        ]
      }
    ],
    pitfalls: [
      { q: 'ZTP 的引导码泄露有什么风险？', a: '攻击者可以用你的引导码注册设备到你的控制器，把设备接入网络。必须当作密钥保管并定期轮换。' },
      { q: '双 CPE 是双活还是主备？', a: '取决于厂商和业务。双活能利用两条链路带宽但要求策略同步；主备简单但浪费一条链路。核心业务通常主备，非关键可双活。' }
    ]
  },
  {
    path: '/lab/wifi7',
    lessonId: 'e-anim-wifi7',
    title: 'Wi-Fi 7 的 MLO 多链路',
    summary: '终端同时在 2.4G / 5G / 6G 收发',
    badge: '新兴层',
    badgeColor: '#8b5cf6',
    objectives: ['理解 MLO 的工作方式', '对比 Wi-Fi 6/7 的关键提升', '掌握 MLO 对业务的价值'],
    sections: [
      {
        title: 'Wi-Fi 7 相比 Wi-Fi 6 的提升',
        table: {
          headers: ['特性', 'Wi-Fi 6', 'Wi-Fi 7', '实际意义'],
          rows: [
            ['最大频宽', '160 MHz', '320 MHz', '单信道速率翻倍'],
            ['MIMO', '8×8 MU-MIMO', '16×16 MU-MIMO', '并发终端数翻倍'],
            ['调制', '1024-QAM', '4096-QAM', '频谱效率 +20%'],
            ['理论峰值', '6.9 Gbps', '46 Gbps', '理论值，实际受环境影响大'],
            ['MLO', '不支持', '支持', '可靠性与延迟的质变'],
            ['前导码穿孔', '不支持', '支持', '抗干扰能力提升']
          ]
        }
      },
      {
        title: 'MLO：最重要的变化',
        body:
          'MLO（Multi-Link Operation）让终端同时在多个频段上建立链路。',
        bullets: [
          '<b>STR（Simultaneous Transmit and Receive）</b>：终端同时在多个频段收发，吞吐量叠加',
          '<b>EMLSR / 非 STR</b>：终端在多个频段有连接，但同一时刻只用一个（切换更快）',
          '关键收益：一个频段被干扰时，流量可以自动切到另一个频段，<b>延迟抖动大幅降低</b>',
          '这对语音会议、无线工业控制、AR/VR 这类延迟敏感业务价值极大'
        ],
        note: {
          text: 'MLO 最大的价值不是「更快」，而是「更稳」——它让 Wi-Fi 在干扰环境下的体验接近有线。',
          tone: 'ok'
        }
      },
      {
        title: 'MLO 的四个模式',
        table: {
          headers: ['模式', '行为', '场景'],
          rows: [
            ['STR', '多个链路同时收发', '高带宽需求（需 AP 端支持）'],
            ['EMLSR', '多链路连接，单链路活跃', '快速切换，抗干扰'],
            ['EMLSR + 非 STR', '单链路活跃，可切到另一链路', '普通办公终端'],
            ['非 MLO', '只有一条链路', '兼容老终端']
          ]
        }
      },
      {
        title: '企业部署要点',
        bullets: [
          '<b>频段规划</b>：320MHz 在国内 6GHz 频段的可用情况需确认；5GHz 通常只有 160MHz',
          '<b>信道干扰计算</b>：关注 CCI（同频干扰）与 ACR（邻频干扰）',
          '<b>终端支持度</b>：MLO 价值依赖终端芯片，初期只有少数新机型支持',
          '<b>与 6GHz 频谱管理</b>：可能需要 AFC 或低功率室内模式',
          '<b>混合环境</b>：老终端走传统机制，不要强推'
        ]
      }
    ],
    pitfalls: [
      { q: '46 Gbps 的峰值速率能真实达到吗？', a: '不能。这是理想条件下的理论值。实际受终端数量、信号强度、环境、并发、回传链路限制。' },
      { q: 'MLO 对 AP 有要求吗？', a: '有。STR 模式需要 AP 支持多链路并发和足够的射频资源。不是所有 AP 都支持。' }
    ]
  },
  {
    path: '/lab/observability',
    lessonId: 'e-anim-metrics',
    title: 'Metrics / Logs / Traces 三大支柱',
    summary: '同一故障在三种数据视角下长什么样',
    badge: '新兴层',
    badgeColor: '#8b5cf6',
    objectives: ['区分三类可观测数据', '理解各自能回答什么问题', '掌握排障时的组合使用'],
    sections: [
      {
        title: '三类数据，三种视角',
        table: {
          headers: ['支柱', '数据形态', '回答什么问题', '典型工具'],
          rows: [
            ['Metrics', '时间序列数值', '现在有没有问题？趋势如何？', 'Prometheus + Exporter'],
            ['Logs', '离散事件记录', '具体发生了什么？', 'ELK / Loki / syslog'],
            ['Traces', '端到端时序', '慢在哪一段？', 'Jaeger / OpenTelemetry']
          ]
        }
      },
      {
        title: '同一个故障的三种视角',
        body:
          '假设用户抱怨「访问网站很慢」：',
        bullets: [
          '<b>Metrics 视角</b>：网关的 P99 延迟从 80ms 涨到 2s，错误率从 0.1% 涨到 15%。立刻知道「有东西坏了」，但不知道坏在哪。',
          '<b>Logs 视角</b>：后端日志里出现大量 <code>connection pool exhausted</code>。知道原因了，但不知道影响范围和开始时间。',
          '<b>Traces 视角</b>：链路追踪显示 2s 中有 1.8s 花在「等待数据库连接池」。精确定位到代码级。'
        ],
        note: {
          text: '排障的正确顺序：先用 Metrics 确认「有事发生」和「大概什么时候」，再用 Logs 找原因，必要时用 Traces 精确定位。',
          tone: 'ok'
        }
      },
      {
        title: '网络领域的指标设计',
        body:
          'AIOps 不是让你去写 AI 算法，而是让你知道「哪些指标最能反映用户体验」。',
        bullets: [
          '<b>体验指标</b>：应用响应时间、丢包率、抖动、重传率',
          '<b>设备健康</b>：CPU、内存、接口 up/down、错误包计数',
          '<b>容量指标</b>：带宽利用率、队列长度、连接数',
          '<b>拓扑指标</b>：邻居关系、路由条数、STP 拓扑变更次数',
          '<b>变更指标</b>：配置变更次数、拓扑震荡次数'
        ],
        table: {
          headers: ['故障类型', '最能说明问题的指标'],
          rows: [
            ['链路抖动', '接口错误包/丢弃包计数的变化速率'],
            ['拥塞', '队列深度 + 端口利用率 + 尾延迟'],
            ['路由震荡', '拓扑变更次数 + 路由表更新频率'],
            ['无线问题', 'RSSI/SNR 分布 + 重传率 + 信道利用率'],
            ['设备异常', 'CPU/内存 + 进程重启计数']
          ]
        }
      },
      {
        title: '可观测性三支柱在网络场景的落地',
        bullets: [
          '<b>Metrics</b>：SNMP / gNMI / Prometheus Exporter 采集，Telemetry 流（gRPC）效率更高',
          '<b>Logs</b>：syslog 集中收集、NetFlow/sFlow 流记录',
          '<b>Traces</b>：SPAN / 链路追踪，需要设备支持（如思科 ThousandEyes）',
          '<b>日志与流</b>：审计「谁做了什么」，是安全分析的基础'
        ]
      }
    ],
    pitfalls: [
      { q: '采集点越多越好吗？', a: '不是。采集点要围绕「能反映体验的关键路径」设计，否则成本爆炸且没人看。' },
      { q: '为什么网管平台喜欢用 AI？', a: '因为关联分析海量指标很耗人力。AI 帮工程师做「异常检测 + 根因排序」，而不是替代工程师做判断。' }
    ]
  },
  {
    path: '/lab/prometheus',
    lessonId: 'e-prometheus',
    title: 'Prometheus + Grafana 告警设计',
    summary: '什么样的指标最能反映用户体验',
    badge: '新兴层',
    badgeColor: '#8b5cf6',
    objectives: ['理解 Prometheus 的采集与告警机制', '学会设计有意义的告警', '避免告警疲劳'],
    sections: [
      {
        title: 'Prometheus 的工作方式',
        bullets: [
          '<b>拉取（Pull）</b>：Prometheus 主动去 Exporter 拉取指标',
          '<b>时间序列</b>：每条指标由 metric name + labels 唯一标识',
          '<b>PromQL</b>：类 SQL 的查询语言，做速率、比率、聚合',
          '<b>Alertmanager</b>：负责告警的分组、路由、静默与通知'
        ],
        code: {
          title: '网络设备 Exporter 采集',
          code: `# snmp_exporter 配置（抓交换机 SNMP）
modules:
  if_mib:
    walk: 1.3.6.1.2.1.2.2.1.10   # ifInOctets
    walk: 1.3.6.1.2.1.2.2.1.14   # ifInErrors

# Prometheus 抓取配置
scrape_configs:
  - job_name: 'network_snmp'
    static_configs:
      - targets: ['192.168.10.1', '192.168.10.2']
    metrics_path: /snmp
    params:
      module: [if_mib]
    relabel_configs:
      - source_labels: [__address__]
        target_label: __param_target`
        }
      },
      {
        title: '常用 PromQL',
        code: {
          title: '接口流量与错误率',
          code: `# 接口入方向带宽（bps）
rate(ifInOctets{job="network_snmp", ifName="GE0/0/1"}[5m]) * 8

# 接口错误包速率
rate(ifInErrors{job="network_snmp"}[5m])

# 接口利用率（假设接口速率 1Gbps）
rate(ifInOctets{job="network_snmp" ifName="GE0/0/1"}[5m]) * 8 / 1e9 * 100

# 设备 CPU 使用率
100 - (avg by(instance) (rate(node_cpu_seconds_total{mode="idle"}[5m])) * 100)

# 预测 4 小时后磁盘是否耗尽
predict_linear(node_filesystem_avail_bytes[6h], 4*3600) < 0

# P99 延迟（histogram_quantile）
histogram_quantile(0.99, sum by(le, job) (rate(http_request_duration_seconds_bucket[5m])))`
        }
      },
      {
        title: '告警设计的四条原则',
        table: {
          headers: ['原则', '说明', '反例'],
          rows: [
            ['对症状告警，不对原因告警', '「用户体验受损」而非「CPU 高」', 'CPU > 80% 就告警（但 CPU 高可能没影响）'],
            ['有明确的处置动作', '每条告警都要有 runbook 和责任人', '只发群消息没人处理'],
            ['基于持续时间', '避免瞬时抖动触发', 'CPU 瞬间 79% 也告警'],
            ['分级与静默', 'P1 立即电话，P3 邮件汇总', '所有告警都打电话']
          ]
        },
        bullets: [
          '症状型告警示例：<code>sum(rate(ifInErrors[5m])) by(instance) > 0</code>',
          '原因型告警示例：<code>node_cpu_usage > 90</code>（作为诊断信息，不单独告警）',
          '组合告警：用 <code>for: 5m</code> 抑制抖动',
          '告警分组：Alertmanager 的 <code>group_by</code> 和 <code>group_wait</code>'
        ],
        code: {
          title: '告警规则示例',
          code: `groups:
  - name: network
    rules:
      # 症状级：链路错误包持续 5 分钟
      - alert: LinkErrors
        expr: sum by(instance, ifName) (rate(ifInErrors[5m])) > 1
        for: 5m
        labels:
          severity: warning
        annotations:
          summary: "{{ $labels.instance }} {{ $labels.ifName }} 错误包速率过高"
          runbook: "https://wiki.internal/runbook/link-errors"

      # 症状级：设备失联
      - alert: DeviceDown
        expr: up{job="network_snmp"} == 0
        for: 2m
        labels:
          severity: critical
        annotations:
          summary: "{{ $labels.instance }} 失联"

      # 容量预警：提前 4 小时预测带宽耗尽
      - alert: BandwidthWillSaturate
        expr: predict_linear(node_network_receive_bytes_total[6h], 4*3600) > 1e10
        for: 30m
        labels:
          severity: warning`
        }
      },
      {
        title: '网络可观测性的成熟度阶梯',
        bullets: [
          '<b>L1 看设备</b>：SNMP 轮询接口状态，能发现「端口 down」',
          '<b>L2 看流量</b>：NetFlow/sFlow，能看到「谁在用带宽」',
          '<b>L3 看体验</b>：Telemetry + 主动探测，能看到「用户感受到什么」',
          '<b>L4 看路径</b>：链路追踪 + 路径视图，能看到「问题出在哪一段」',
          '<b>L5 预测</b>：容量预测 + 异常检测，能做到「故障前预警」'
        ],
        note: {
          text: '大多数企业停在 L1-L2。L3 以上才是真正能支撑「按用户体验维度」运维的层次。',
          tone: 'ok'
        }
      }
    ],
    pitfalls: [
      { q: 'Prometheus 拉不到 SNMP 设备怎么办？', a: '用 snmp_exporter 做中间层。Prometheus 拉 Exporter，Exporter 去轮询设备 SNMP。' },
      { q: '告警太多怎么办？', a: '先做告警审计：统计每条告警的触发频率和处理结果，长期无人处理的直接下线。告警质量比数量重要。' }
    ]
  },
  {
    path: '/lab/segment-routing',
    lessonId: 'e-anim-sr',
    title: 'SR 段列表与 SRv6',
    summary: '源节点编程路径，中间节点只按指令转发',
    badge: '新兴层',
    badgeColor: '#8b5cf6',
    objectives: ['理解 SR 与 MPLS 的本质差异', '掌握三类 SID 的含义', '理解 SRGB 规划'],
    sections: [
      {
        title: '从 MPLS 到 SR：范式转移',
        compare: {
          title: '转发决策的位置',
          a: {
            title: 'MPLS 传统模式',
            items: [
              '每台 LSR 独立计算',
              '基于 IGP 最短路径 + 策略',
              '路径改变需要逐台更新标签',
              '标签栈表达的是「转发动作」',
              '流量工程需要复杂扩展（RSVP-TE）'
            ]
          },
          b: {
            title: 'Segment Routing 模式',
            items: [
              '源节点（或控制器）编程完整路径',
              '中间节点只按指令转发，不做路径计算',
              '路径改变只需改源节点的指令列表',
              '段列表表达的是「经过哪些点」',
              '流量工程天然支持，无需额外协议'
            ]
          }
        },
        note: {
          text: '这是从「分布式计算」到「集中式编排」的转移。和 SDN 是同一个思路。',
          tone: 'ok'
        }
      },
      {
        title: '三类 SID',
        table: {
          headers: ['SID 类型', '代表什么', '示例'],
          rows: [
            ['Adjacency SID', '一条直连链路', '邻居 A 到 B 的这条链路'],
            ['Node SID', '一个节点（路由器）', '经过某台路由器'],
            ['Prefix SID', '一个前缀/网段', '去往某个网段（常用于引流）']
          ]
        },
        bullets: [
          'Node SID 由 IGP（OSPF/IS-IS）分配，路由器通过 SR 扩展通告',
          'Prefix SID 标识网段，可以把流量精确引到某条路径',
          'SID 是<b>相对</b>的：含义由 SRGB 决定，不是全局唯一编号'
        ]
      },
      {
        title: 'SRGB：SID 编码块',
        body:
          'SRGB（Segment Routing Global Block）是一个 SID 编号范围，由控制器/路由器约定。落在同一 SRGB 内的 SID 表示同一类对象。',
        bullets: [
          '典型配置：Node SID 用 16000-23999，Prefix SID 用 15000-15999',
          '华为和思科的默认 SRGB 不同（常见华为 16000-23999，思科 16000-23999 但可配置）',
          '两端 SRGB 不一致会导致 SID 语义错乱，路由不通',
          '这是 SR 部署时最常见的「低级错误」'
        ],
        code: {
          title: '华为 SRGB 与 Node SID 配置',
          code: `# 1. 全局 SRGB
segment-routing
 segment-routing global-block 16000 23999

# 2. 接口使能 SR
interface LoopBack0
 ospf 1 router-id 1.1.1.1
  segment-routing enable
 quit
interface GigabitEthernet 0/0/1
 ospf 1 router-id 1.1.1.1
  segment-routing enable
 quit

# 3. Node SID 分配（由控制器或自动分配）
segment-routing
 node sid 16001

# 4. 验证
display ospf lsdb | include Segment
display segment-routing segment-list`
        }
      },
      {
        title: 'SRv6',
        bullets: [
          'SRv6 是 SR 的 IPv6 版本，用 IPv6 地址作为 SID',
          '每个 SID 是一个 128 位 IPv6 地址，天然全球唯一',
          '相比 SR-MPLS：不需要 MPLS 标签栈，转发开销更小，硬件要求更低',
          '缺点：头部开销大（每个段 24 字节），MTU 规划更复杂',
          '国内三大运营商均已部署 SRv6'
        ]
      },
      {
        title: 'SR 能解决什么问题',
        table: {
          headers: ['传统痛点', 'SR 的解法'],
          rows: [
            ['流量工程需要 RSVP-TE 等额外协议', '段列表天然表达路径'],
            ['路径变更要逐台设备更新', '只改源节点的段列表'],
            ['跨域路径难以统一编排', 'SID 语义在跨域可协调'],
            ['控制器难做路径计算', '控制器只算段列表，下发简单']
          ]
        }
      }
    ],
    pitfalls: [
      { q: 'SR 中间节点还需要跑 SPF 吗？', a: '需要。中间节点仍然运行 IGP 来学习拓扑和 SID，但不再做逐流量的路径计算。这是 SR 的核心收益。' },
      { q: 'SRGB 不一致的后果是什么？', a: 'SID 语义错乱：接收方把收到的 SID 解释成另一个对象，导致流量被送到错误的地方。症状是「部分路由不通」，很难查。' }
    ]
  }
]

/* ==================== 中级 / 高级 补充知识点 ==================== */

const extraTopics: KbTopic[] = [
  {
    path: '/lab/vrrp',
    lessonId: 'a-anim-vrrp',
    title: 'VRRP 网关冗余切换',
    summary: 'Master 挂掉后 Backup 秒变 Master 的过程',
    badge: '实战层',
    badgeColor: '#f59e0b',
    objectives: ['理解 VRRP 的选举机制', '掌握抢占与抢占延时', '知道虚拟 IP 的作用'],
    sections: [
      {
        title: 'VRRP 解决什么问题',
        body:
          '默认网关如果只有一台，它挂掉整个网段就断网了。VRRP 让多台路由器「虚拟」成一台网关，对内网设备来说网关 IP 始终不变。',
        bullets: [
          'VRRP 组内选出一台 Master，承担转发；其余是 Backup',
          '对内网呈现一个虚拟 IP（VIP）和虚拟 MAC',
          'Backup 持续监听 Master 的通告（ adverts），收不到就接管',
          '切换时间通常是 3 秒以内（默认 advertise_interval 1 秒 × 优先级差）'
        ],
        anim: {
          nodes: [
            { id: 'pc', label: 'PC', sub: '192.168.100.10', x: 100, y: 170, kind: 'host' },
            { id: 'v1', label: 'VRRP 组 10', sub: 'R1 · Master', x: 380, y: 90, kind: 'router' },
            { id: 'v2', label: 'VRRP 组 10', sub: 'R2 · Backup', x: 380, y: 250, kind: 'router' },
            { id: 'isp', label: '上游', sub: 'Internet', x: 650, y: 170, kind: 'cloud' }
          ],
          edges: [
            { id: 'e1', from: 'pc', to: 'v1', label: 'VIP 转发' },
            { id: 'e2', from: 'pc', to: 'v2', label: '备用' },
            { id: 'e3', from: 'v1', to: 'isp' },
            { id: 'e4', from: 'v2', to: 'isp' }
          ],
          steps: [
            {
              title: '① 选举完成：R1 成为 Master',
              detail:
                'R1 优先级 120，R2 优先级 100。选举后 R1 成为 Master，开始周期发送 VRRP 通告；R2 作为 Backup 监听。',
              from: 'v1',
              to: 'v1',
              label: 'Master',
              hint: '通告默认每秒一次，包含 VIP 和优先级。'
            },
            {
              title: '② 内网流量都发往虚拟 IP',
              detail:
                'PC 的网关是虚拟 IP 192.168.100.254，ARP 解析出虚拟 MAC。PC 完全不知道有两台设备，只有 Master 处理转发。',
              from: 'pc',
              to: 'v1',
              label: '→ VIP',
              hint: '虚拟 MAC 保持不变是切换时不中断的关键。'
            },
            {
              title: '③ Master 故障，链路 down',
              detail:
                'R1 的上联链路故障。R1 检测到接口 down（或 track 联动）后立即停止通告，或者干脆直接失联。',
              from: 'v1',
              to: 'v1',
              label: '故障',
              hint: 'track 联动可以在上联故障时主动降低优先级，比等通告超时更快。'
            },
            {
              title: '④ Backup 收不到通告，接管',
              detail:
                'R2 在 3 倍 advertise_interval 内收不到 Master 通告，就把优先级提升到 255 并抢占成为 Master，开始发送通告。',
              from: 'v2',
              to: 'v2',
              label: '→ Master',
              hint: '抢占时发送的通告中优先级为 255，让原 Master 恢复后不再抢回。'
            },
            {
              title: '⑤ 流量切到 R2，业务恢复',
              detail:
                'R2 现在是 Master，承接虚拟 IP 的转发。VIP 和虚拟 MAC 都没变，内网主机不需要更新 ARP，业务几乎无感知。',
              from: 'pc',
              to: 'v2',
              label: '→ VIP',
              hint: '这就是 VRRP 的价值：切换对用户透明。'
            }
          ]
        }
      },
      {
        title: '选举规则',
        bullets: [
          '先比 <b>优先级</b>（priority），大者胜；默认 100',
          '优先级相同时比<b>接口 IP</b> 大者胜',
          '仍相同则比 <b>Router ID</b> 大者胜',
          '优先级为 0 的设备不参与选举，直接当 Backup（用于接口 down 时）',
          '抢占（Preempt）默认开启：优先级更高的设备恢复后会重新抢回 Master'
        ],
        note: {
          text: '抢占延时的意义：Master 恢复时不要立刻抢回，给网络留出稳定时间。默认抢占延时 0 秒（即立即抢占）。',
          tone: 'warn'
        }
      },
      {
        title: '配置示例',
        code: {
          title: '华为 VRRP 配置',
          code: `interface Vlanif 100
 ip address 192.168.100.254 24
 vrrp vrid 10 virtual-ip 192.168.100.254
 vrrp vrid 10 priority 120
 vrrp vrid 10 preempt-mode timer delay 10
 vrrp vrid 10 track interface GigabitEthernet 0/0/1 reduced 30
 quit

# 查看状态
display vrrp

# 常见问题排查
display vrrp interface Vlanif 100 verbose`
        }
      },
      {
        title: '常见坑',
        table: {
          headers: ['坑', '现象', '解决'],
          rows: [
            ['两台设备 VRID 不一致', '互相收不到通告，都当 Master，造成 MAC 冲突', '两边 VRID 必须一致'],
            ['VIP 与接口 IP 重复配置在两台', 'ARP 冲突', 'VIP 只配在逻辑配置里，接口 IP 各不相同'],
            ['上行链路故障但接口还 up', 'Master 不切换，流量黑洞', '配 track 联动降优先级'],
            ['抢占无延时', 'Master 恢复瞬间产生 MAC 漂移和丢包', '配 preempt-mode timer delay']
          ]
        }
      }
    ],
    pitfalls: [
      { q: 'VRRP 和 HSRP 有什么区别？', a: 'VRRP 是标准协议（RFC 5798），HSRP 是思科私有。VRRP 支持 IPv6 版本（VRRPv3），HSRP 不支持。' },
      { q: '为什么需要虚拟 MAC？', a: '因为内网设备把 ARP 缓存指向了虚拟 MAC。主备切换时如果 MAC 变了，所有主机都要更新 ARP，产生中断。虚拟 MAC 不变就无缝切换。' }
    ]
  },
  {
    path: '/lab/bfd',
    lessonId: 'a-anim-bfd',
    title: 'BFD 毫秒级故障检测',
    summary: 'Hello 间隔与检测时间的关系',
    badge: '实战层',
    badgeColor: '#f59e0b',
    objectives: ['理解 BFD 的检测机制', '掌握检测时间的计算', '知道 BFD 与其它协议的联动'],
    sections: [
      {
        title: '为什么需要 BFD',
        body:
          'OSPF 的 Hello 默认 10 秒，死机时间 40 秒；BGP 的 Keepalive 更久。链路故障后要几十秒才知道，这对高可用业务完全不可接受。',
        bullets: [
          'BFD（Bidirectional Forwarding Detection）专做「邻居还在不在」这一件事',
          '收发间隔可以是毫秒级，检测时间通常在 1 秒内',
          '它不负责传递路由信息，只负责快速宣告「我还活着 / 我挂了」',
          '其它协议（BGP/OSPF/静态路由）监听 BFD 的状态变化来快速撤路由'
        ]
      },
      {
        title: '检测时间怎么算',
        table: {
          headers: ['参数', '含义', '默认值'],
          rows: [
            ['tx-interval', '发送间隔', '1000 ms（可配 100-30000）'],
            ['rx-interval', '接收间隔', '1000 ms'],
            ['multiplier', '连续丢失多少个包才判定失败', '3'],
            ['检测时间', '= multiplier × 协商后的 rx-interval', '约 3000 ms']
          ]
        },
        bullets: [
          '协商规则：双方取<b>较大的</b> tx/rx-interval',
          '检测时间 = 协商后的 rx-interval × multiplier',
          '典型的「快速检测」配置：<code>min-rx-interval 100</code> + <code>multiplier 3</code> → 约 300 ms',
          '间隔越短越灵敏，但对 CPU 和网络的要求越高'
        ],
        note: {
          text:           'BFD 报文是单跳 TTL=255 的 UDP 报文，接收方必须校验 TTL，否则可能被跨跳误收。',
          tone: 'ok'
        },
        anim: {
          nodes: [
            { id: 'r1', label: 'R1', sub: 'BFD 会话', x: 120, y: 170, kind: 'router' },
            { id: 'r2', label: 'R2', sub: 'BFD 会话', x: 620, y: 170, kind: 'router' },
            { id: 'bgp', label: 'BGP/OSPF', sub: '联动监听', x: 370, y: 300, kind: 'server' }
          ],
          edges: [
            { id: 'e1', from: 'r1', to: 'r2', label: 'BFD 控制报文' },
            { id: 'e2', from: 'r1', to: 'bgp' },
            { id: 'e3', from: 'r2', to: 'bgp' }
          ],
          steps: [
            {
              title: '① 建立 BFD 会话',
              detail:
                '两端互相发送 BFD 控制报文（TTL=255 的 UDP），协商出 tx/rx interval 和 multiplier。',
              from: 'r1',
              to: 'r2',
              label: 'BFD 握手',
              hint: '协商规则：双方取较大的 interval。'
            },
            {
              title: '② 周期性发送心跳',
              detail:
                '每 100ms（快速检测配置）发送一次 BFD 报文，对端必须回 ACK。连续丢失 3 个判定失败。',
              from: 'r2',
              to: 'r1',
              label: 'Heartbeat',
              hint: '检测时间 = rx-interval × multiplier = 100ms × 3 = 300ms。'
            },
            {
              title: '③ 链路故障，检测超时',
              detail:
                '链路中断，BFD 报文收不到。300ms 后会话 Down，BFD 立即通知所有监听它的协议。',
              from: 'r1',
              to: 'r1',
              label: 'Session Down',
              hint: '这就是 BFD 的价值：把检测从几十秒压到几百毫秒。'
            },
            {
              title: '④ 联动撤销路由',
              detail:
                'BGP/OSPF 收到 BFD Down 通知，立刻撤销经过这条链路的路由，并把更新发给其它邻居。',
              from: 'bgp',
              to: 'bgp',
              label: '撤销路由',
              hint: '联动机制让路由协议不用等自己的 Hello 超时。'
            },
            {
              title: '⑤ 重新收敛',
              detail:
                '其它路由器收到更新后重新计算路径。整个收敛过程从几十秒缩短到 1 秒以内。',
              from: 'r2',
              to: 'bgp',
              label: '收敛完成',
              hint: '检测占收敛时间的 90%，所以优化检测最有效。'
            }
          ]
        }
      },
      {
        title: '与其它协议联动',
        code: {
          title: '华为 BFD + BGP / OSPF 联动',
          code: `# 1. 全局使能
bfd
 quit

# 2. 接口使能 BFD
interface GigabitEthernet 0/0/1
 bfd
 quit

# 3. BGP 联动
bgp 65001
 peer 192.168.1.2 bfd enable
 peer 192.168.1.2 bfd min-rx-interval 100 multiplier 3
 quit

# 4. OSPF 联动（接口下）
interface GigabitEthernet 0/0/1
 ospf bfd enable
 ospf bfd min-rx-interval 100 multiplier 3
 quit

# 5. 静态路由联动（联动 BFD 的静态路由有局限，不推荐）
ip route-static 10.1.1.0 255.255.255.0 192.168.1.2 track 1
# track 关联 bfd session

# 验证
display bfd session`
        }
      },
      {
        title: '工程注意事项',
        bullets: [
          'BFD 会占用 CPU 和带宽，间隔别配得太激进（100ms 需评估设备性能）',
          '不要在所有接口上都开 BFD，按重要性分级配置',
          'BFD 会话建立失败的原因：TTL 不对、单播被拦截、认证不匹配',
          '部分老设备对 BFD 报文格式支持有差异，跨厂商互联要实测'
        ]
      }
    ],
    pitfalls: [
      { q: 'BFD 会取代 OSPF 的 Hello 吗？', a: '不会。OSPF 仍然需要 Hello 维持邻居和 DR 选举。BFD 是额外的一条快速通道，只做故障检测。' },
      { q: '为什么用 UDP 而不是 TCP？', a: 'BFD 需要极低开销和低延迟，UDP 无连接、无重传、开销最小。而且 BFD 自己实现确认机制。' }
    ]
  },
  {
    path: '/lab/convergence',
    lessonId: 'a-anim-convergence',
    title: '链路故障后的路由收敛',
    summary: '检测、撤销、重新收敛的时间线',
    badge: '实战层',
    badgeColor: '#f59e0b',
    objectives: ['理解收敛的三个阶段', '掌握影响收敛时间的因素', '知道如何加速收敛'],
    sections: [
      {
        title: '收敛的三个阶段',
        table: {
          headers: ['阶段', '发生了什么', '耗时决定因素'],
          rows: [
            ['检测', '发现链路断了', 'BFD（毫秒）/ Hello（秒级）/ 物理链路（立即）'],
            ['撤销', '撤销失效路由、触发更新', '协议机制（holdtime、快速触发）'],
            ['重算', '重新计算新拓扑，泛洪新 LSA', 'SPF 算法复杂度、拓扑规模']
          ]
        },
        bullets: [
          '收敛时间 ≈ 检测时间 + 撤销时间 + SPF 计算与泛洪时间',
          '在大型网络里，<b>SPF 重算</b>往往才是瓶颈，而不是检测',
          '这正是 OSPF 分区域（Area）和 IS-IS Level 的意义'
        ]
      },
      {
        title: '影响收敛的关键参数',
        table: {
          headers: ['协议', '参数', '默认值', '可调范围'],
          rows: [
            ['OSPF', 'hello-interval', '10 s', '1-65535'],
            ['OSPF', 'dead-interval', '40 s', '2-65535'],
            ['OSPF', 'SPF 延迟', '无', '可配 SPF backoff'],
            ['BGP', 'keepalive', '60 s', '—'],
            ['BGP', 'holdtime', '180 s', '≥ 3 × keepalive'],
            ['BFD', 'rx-interval', '1000 ms', '100-30000 ms']
          ]
        },
        note: {
          text:           '收敛加速的优先级：物理链路 down（立即）> BFD（毫秒）> OSPF 快速触发（秒）> 等待 Hello 超时（40 秒）。',
          tone: 'ok'
        },
        anim: {
          nodes: [
            { id: 'r1', label: 'R1', sub: '故障点', x: 110, y: 170, kind: 'router' },
            { id: 'r2', label: 'R2', sub: '邻居', x: 330, y: 170, kind: 'router' },
            { id: 'r3', label: 'R3', sub: '邻居', x: 550, y: 170, kind: 'router' },
            { id: 'r4', label: 'R4', sub: '远端', x: 730, y: 170, kind: 'router' }
          ],
          edges: [
            { id: 'e12', from: 'r1', to: 'r2', label: 'Primary' },
            { id: 'e13', from: 'r1', to: 'r3', label: 'Backup' },
            { id: 'e23', from: 'r2', to: 'r3' },
            { id: 'e34', from: 'r3', to: 'r4' },
            { id: 'e24', from: 'r2', to: 'r4' }
          ],
          steps: [
            {
              title: '① 稳态：主链路承载流量',
              detail: 'R1 到 R4 的流量优先走 R1-R2-R4 这条主路径，备用路径处于待命状态。',
              from: 'r1',
              to: 'r2',
              label: '主路径',
              hint: '备份路径已经在转发平面就绪，只是不承载流量。'
            },
            {
              title: '② 检测阶段',
              detail:
                '链路 down。物理层检测是毫秒级；如果只有逻辑故障，就靠 BFD（毫秒）�� OSPF 快速触发（秒）发现。',
              from: 'r1',
              to: 'r1',
              label: '1. 检测',
              hint: '这是收敛时间的关键。BFD 能把它从 40 秒压到 0.3 秒。'
            },
            {
              title: '③ 撤销阶段',
              detail:
                'R2 撤销经过故障链路的路由，触发路由更新通告（Update / LSA），并把流量切到备用路径。',
              from: 'r2',
              to: 'r3',
              label: '2. 撤销',
              hint: '如果配了 FRR，备份路径会提前安装到转发表，切换是瞬时的。'
            },
            {
              title: '④ 重算阶段',
              detail:
                '每台路由器运行 SPF 算法重新计算拓扑，生成新的路由表并泛洪。',
              from: 'r3',
              to: 'r4',
              label: '3. SPF 重算',
              hint: '这是大型网络里最慢的一环，靠划分区域来减少计算量。'
            },
            {
              title: '⑤ 收敛完成',
              detail:
                '全网路由表恢复一致。R1 到 R4 的流量稳定走在新的路径上。',
              from: 'r1',
              to: 'r4',
              label: '收敛完成',
              hint: '总收敛时间 = 检测 + 撤销 + 重算。优化检测收益最大。'
            }
          ]
        }
      },
      {
        title: '加速收敛的手段',
        bullets: [
          '<b>BFD</b>：把检测时间压到毫秒级，最有效的手段',
          '<b>OSPF 快速触发（Fast Reroute）</b>：提前备份路径，故障时直接切换',
          '<b>Stub 区域</b>：缩小 LSDB，减少 SPF 计算量',
          '<b>SPF 定时器调优</b>：缩短 SPF delay 和 holdtime',
          '<b>前缀抑制</b>：抑制不稳定路由，减少泛洪',
          '<b>链路聚合 + ECMP</b>：多路径分担，单条故障影响面小'
        ]
      },
      {
        title: '配置示例',
        code: {
          title: '华为收敛加速配置',
          code: `# 1. 接口下调整 OSPF 定时器（注意两端要匹配）
interface GigabitEthernet 0/0/1
 ospf timer hello 5
 ospf timer dead 20
 ospf bfd enable
 ospf bfd min-rx-interval 100 multiplier 3
 quit

# 2. SPF 计算调优（减少重复计算）
ospf 1 router-id 1.1.1.1
 spf-schedule-interval millisecond 100
 quit

# 3. 开启快速重传（预留备份路径）
ospf 1 router-id 1.1.1.1
 fast-reroute
 quit

# 4. 前缀抑制，稳定路由不频繁泛洪
ospf 1 router-id 1.1.1.1
 prefix-suppression
 quit`
        }
      }
    ],
    pitfalls: [
      { q: '为什么 BFD 这么重要？', a: '因为它是唯一能把「检测」这一环从几十秒压到毫秒级的手段。收敛时间的大头往往是检测而不是计算。' },
      { q: '调小 OSPF 定时器有什么风险？', a: 'CPU 和带宽压力增大，链路抖动时可能形成频繁收敛风暴。要按链路重要性分级配置。' }
    ]
  },
  {
    path: '/lab/pbr',
    lessonId: 'a-anim-pbr',
    title: '策略路由与流量引流',
    summary: '按源/目的/应用把流量导向不同出口',
    badge: '实战层',
    badgeColor: '#f59e0b',
    objectives: ['理解策略路由与普通路由的区别', '掌握 Policy-based Routing 的配置', '知道应用识别与 PBR 的配合'],
    sections: [
      {
        title: '普通路由不够用时',
        body:
          '普通路由是基于<b>目的地址</b>选路的。但很多场景需要「同一个目的地址，按不同来源走不同出口」。',
        bullets: [
          '源地址不同走不同出口（如财务走专线、研发走宽带）',
          '按应用类型分流（语音走低延迟链路、备份走大带宽链路）',
          '多出口负载分担时需要更细的粒度',
          '临时排障：把某个网段临时引到另一条链路'
        ]
      },
      {
        title: 'PBR 的匹配维度',
        table: {
          headers: ['维度', '说明', '典型场景'],
          rows: [
            ['源地址', '按源网段分流', '部门/业务隔离'],
            ['目的地址', '按目标网段引流', '临时引流'],
            ['协议与端口', '按应用分流', '语音 vs 办公'],
            ['入接口', '从哪个口进来的', '接入侧策略'],
            ['报文大小', '按包长分流', '大包走低带宽链路']
          ]
        },
        note: {
          text: 'PBR 是「先匹配规则，再查路由表」。它不改变路由表本身，只是在转发前把流量重定向到指定下一跳。',
          tone: 'ok'
        }
      },
      {
        title: '与真实路由的优先级',
        bullets: [
          'PBR 在<b>路由查找之前</b>生效，命中就用 PBR 指定的下一跳',
          '未命中才走普通路由表',
          '本地产生的流量（路由器自己发出的）<b>不</b>受 PBR 影响',
          'PBR 引发的递归查找：下一跳要再查一次路由表，最多 16 跳'
        ]
      },
      {
        title: '配置示例',
        code: {
          title: '华为策略路由配置',
          code: `# 1. 定义 ACL 匹配流量
acl number 3001
 rule 5 permit ip source 192.168.10.0 0.0.0.255 destination 10.0.0.0 0.0.0.255

# 2. 定义策略路由节点
ip policy-route-route-map PBR-FINANCE permit node 10
 match acl 3001
 apply ip-address next-hop 192.168.1.2

# 3. 在接口上应用
interface GigabitEthernet 0/0/1
 ip policy-route PBR-FINANCE
 quit

# 验证
display ip policy-route
display ip policy-route statistics`
        }
      },
      {
        title: 'PBR vs 其它引流手段',
        table: {
          headers: ['手段', '粒度', '特点'],
          rows: [
            ['静态路由', '目的网段', '简单，但粒度粗'],
            ['PBR', '五元组/入接口/包长', '灵活，可本地生效'],
            ['策略路由 + VRF', '源地址 + 租户', '多租户隔离'],
            ['SD-WAN 策略', '应用（DPI）', '需要控制器'],
            ['ECMP', '等价路径哈希', '只能均分等价路径']
          ]
        }
      }
    ],
    pitfalls: [
      { q: 'PBR 和路由策略是一回事吗？', a: '不是。路由策略（route-policy）是用来过滤/标记路由的，影响的是路由表；PBR 影响的是报文转发。' },
      { q: 'PBR 会不会导致路由环路？', a: '会。如果 PBR 把流量指向一个下一跳，而这个下一跳又需要靠 PBR 才能到达，就成环了。设计时必须保证兜底路径。' }
    ]
  },
  {
    path: '/lab/acl',
    lessonId: 'a-anim-acl',
    title: 'ACL 逐条匹配与放行',
    summary: '报文如何被规则一条条筛过',
    badge: '实战层',
    badgeColor: '#f59e0b',
    objectives: ['掌握 ACL 的匹配顺序', '分清标准 ACL 与扩展 ACL', '知道通配符掩码的用法'],
    sections: [
      {
        title: 'ACL 的本质：有序的规则表',
        body:
          'ACL 是一串规则，设备把报文<b>从上到下</b>逐条比对，命中第一条就停止，后续规则不再看。',
        bullets: [
          '命中 permit → 放行；命中 deny → 丢弃',
          '所有规则都没命中 → 执行「未匹配动作」（通常隐式 deny）',
          '这个「第一条命中即停」的特性，是 ACL 排障的核心'
        ],
        note: {
          text: '排障口诀：ACL 出问题时，先看规则顺序。把宽泛的 deny 放前面，后面的 allow 就永远不生效。',
          tone: 'warn'
        },
        anim: {
          nodes: [
            { id: 'pc', label: '源主机', sub: '192.168.10.50', x: 100, y: 170, kind: 'host' },
            { id: 'fw', label: '设备 ACL', sub: '3001', x: 380, y: 170, kind: 'router' },
            { id: 'srv', label: '目标服务器', sub: '10.10.1.100', x: 660, y: 170, kind: 'server' },
            { id: 'drop', label: '丢弃', sub: '隐式 deny', x: 660, y: 300, kind: 'cloud' }
          ],
          edges: [
            { id: 'e1', from: 'pc', to: 'fw' },
            { id: 'e2', from: 'fw', to: 'srv', label: 'permit' },
            { id: 'e3', from: 'fw', to: 'drop', label: 'deny' }
          ],
          steps: [
            {
              title: '① 报文进入，逐条比对',
              detail: '报文到达后，设备从规则 5 开始逐条检查，直到命中为止。',
              from: 'pc',
              to: 'fw',
              label: '入方向',
              hint: '注意：未匹配任何规则的动作是隐式 deny。'
            },
            {
              title: '② 规则 5 不匹配',
              detail: '规则 5 限定了目的端口 443，而这条流量去的是 3389，不匹配，继续下一条。',
              from: 'fw',
              to: 'fw',
              label: 'rule 5 ✗',
              hint: '不匹配不等于放行，规则不匹配就继续往下看。'
            },
            {
              title: '③ 规则 10 命中：放行',
              detail:
                '规则 10 匹配源网段、目的主机和目的端口 3389，动作是 permit。命中即停，不再看后面的规则。',
              from: 'fw',
              to: 'srv',
              label: 'rule 10 ✓',
              hint: '「命中即停」是 ACL 的核心行为，决定了规则顺序的重要性。'
            },
            {
              title: '④ 没有命中任何规则的情况',
              detail:
                '如果所有规则都不匹配，设备执行隐式 deny，直接丢弃。这也是为什么必须在最后显式写 permit。',
              from: 'fw',
              to: 'drop',
              label: '隐式 deny',
              hint: '很多人以为「没写规则就是允许」，实际是拒绝。'
            }
          ]
        }
      },
      {
        title: '标准 ACL vs 扩展 ACL',
        table: {
          headers: ['特性', '标准 ACL', '扩展 ACL'],
          rows: [
            ['匹配维度', '仅源 IP', '源/目的 IP、端口、协议'],
            ['编号范围', '1-99, 1300-1999', '100-199, 2000-2699'],
            ['应用位置', '靠近目的', '靠近源'],
            ['性能', '更快（字段少）', '稍慢'],
            ['典型用途', '限制谁能访问某网段', '精细控制服务访问']
          ]
        },
        bullets: [
          '应用原则：<b>标准 ACL 靠近目的地，扩展 ACL 靠近源</b>',
          '原因：标准 ACL 丢弃的是「源地址不对的流量」，放得越靠近源越省带宽',
          '扩展 ACL 位置靠前，可以在入口就丢弃不需要的流量'
        ]
      },
      {
        title: '通配符掩码 vs 子网掩码',
        table: {
          headers: ['掩码类型', '0 的含义', '1 的含义', '例子'],
          rows: [
            ['子网掩码', '必须匹配', '不关心', '255.255.255.0 = /24'],
            ['ACL 通配符', '必须匹配', '不关心', '0.0.0.255 = /24']
          ]
        },
        bullets: [
          'ACL 用的是<b>通配符掩码</b>，与子网掩码的 0/1 含义相反',
          '要精确匹配一个地址：<code>permit ip 10.1.1.1 0.0.0.0</code>',
          '要匹配一个网段：<code>permit ip 10.1.1.0 0.0.0.255</code>',
          '要匹配「除某几个地址外的所有」：把排除项的对应位设为 0'
        ]
      },
      {
        title: '配置示例',
        code: {
          title: '华为 ACL 与应用',
          code: `# 1. 扩展 ACL：允许财务网段访问财务服务器的特定端口
acl number 3010
 rule 5 permit tcp source 192.168.10.0 0.0.0.255 destination 10.10.1.100 0 destination-port eq 443
 rule 10 permit tcp source 192.168.10.0 0.0.0.255 destination 10.10.1.100 0 destination-port eq 3389
 rule 15 deny ip source any destination any

# 2. 应用到接口（过滤进入的流量）
interface GigabitEthernet 0/0/1
 traffic-filter inbound acl 3010
 quit

# 3. 应用到 VTY（限制谁能登录）
user-interface vty 0 4
 acl 3010
 quit

# 4. 查看匹配计数（排障必用）
display acl 3010
# 输出中的 "(x times matched)" 说明该规则命中了多少次`
        }
      },
      {
        title: '常见问题',
        table: {
          headers: ['问题', '原因', '解决'],
          rows: [
            ['规则不生效', '规则顺序问题，上面的规则先命中了', '用 display acl 看匹配计数定位'],
            ['掩码写反', '把子网掩码当通配符用', '记住：0 匹配，1 不关心'],
            ['隐式 deny 挡了流量', '最后没写 permit 就以为「没写就是允许」', '显式写出最后一条'],
            ['应用方向搞错', '入方向用成了出方向', '确认 traffic-filter inbound/outbound']
          ]
        }
      }
    ],
    pitfalls: [
      { q: 'ACL 是白名单还是黑名单？', a: '都可以。写 permit 规则是白名单，写 deny 规则是黑名单。默认动作是隐式 deny。' },
      { q: '为什么 ACL 里能写端口？', a: '标准 ACL 不能（只匹配 IP），扩展 ACL 可以（还匹配 TCP/UDP 端口和协议号）。' }
    ]
  },
  {
    path: '/lab/sdn',
    lessonId: 'a-anim-sdn',
    title: 'SDN 控制-转发分离',
    summary: '控制器下发流表，交换机按表转发',
    badge: '新兴层',
    badgeColor: '#8b5cf6',
    objectives: ['理解 SDN 的三层架构', '掌握南向/北向接口', '对比传统网络与 SDN'],
    sections: [
      {
        title: 'SDN 的核心：控制与转发分离',
        body:
          '传统网络里，每台交换机自己算路由、自己转发，控制器只是「指挥」但数据平面不听它的。SDN 把决策权集中到控制器。',
        table: {
          headers: ['层次', '职责', '协议'],
          rows: [
            ['应用层', '业务逻辑：安全策略、QoS、流量工程', 'REST API / SDK'],
            ['控制层', '全局视图、路径计算、下发策略', 'OpenFlow / NETCONF / gNMI'],
            ['转发层', '按流表转发，不做路径决策', '流表（TCAM）']
          ]
        }
      },
      {
        title: '南向与北向',
        bullets: [
          '<b>南向接口</b>：控制器 → 交换机。OpenFlow 最经典，还有 NETCONF/gNMI/P-CEP',
          '<b>北向接口</b>：应用 → 控制器。REST API 为主，也有 SDK（如 ODL 的北向 API）',
          '控制器把全网拓扑收上来，算出最优路径，再把流表下发给每台设备',
          '设备变成「哑」的转发器，逻辑集中、策略统一'
        ],
        note: {
          text: 'SDN 的价值不只是「集中管理」，而是「全网视图」。只有拿到全局拓扑，才能做出比分布式协议更优的决策。',
          tone: 'ok'
        }
      },
      {
        title: '与传统网络的对比',
        compare: {
          title: '分布式 vs 集中式',
          a: {
            title: '传统网络',
            items: [
              '每台设备独立决策',
              '协议复杂（OSPF/BGP 等）',
              '链路状态泛洪开销大',
              '策略分散在各设备',
              '扩展性受限于协议设计'
            ]
          },
          b: {
            title: 'SDN 网络',
            items: [
              '控制器集中决策',
              '控制器与设备用简单协议通信',
              '设备不需要彼此泛洪拓扑',
              '策略集中统一下发',
              '新功能只需改控制器'
            ]
          }
        }
      },
      {
        title: 'OpenFlow 流表匹配',
        table: {
          headers: ['匹配字段', '示例', '说明'],
          rows: [
            ['eth.src / eth.dst', '00:0c:29:aa:bb:cc', '二层地址'],
            ['eth.type', '0x0800', '协议类型'],
            ['ip.src / ip.dst', '10.1.1.0/24', 'IP 地址'],
            ['ip.proto', '6 / 17', 'TCP / UDP'],
            ['tcp.dst_port', '443', '端口'],
            ['metadata', 'VLAN 100', 'VLAN、隧道 ID 等']
          ]
        },
        bullets: [
          '流表按<b>优先级</b>匹配，从上到下，命中即执行动作',
          '动作可以包括：转发到某端口、丢弃、修改字段、送入队列、交给控制器',
          '「表项缺失（table-miss）」动作通常是「送控制器」——这就是 OpenFlow 的核心工作模式',
          '每个流表条目通常有 <b>idle timeout</b>，长期无流量的自动删除'
        ]
      },
      {
        title: '主流 SDN 控制器',
        table: {
          headers: ['控制器', '归属', '特点'],
          rows: [
            ['OpenDaylight', 'Linux 基金会', '最开放的参考实现，Java/OSGi'],
            ['ONOS', 'Linux 基金会', '面向运营商，分布式'],
            ['Cisco ACI', '思科', '与 Nexus 生态深度绑定'],
            ['华为 iMaster NCE', '华为', '企业网全场景方案'],
            ['VMware NSX', 'VMware', '虚拟化与微分段']
          ]
        }
      }
    ],
    pitfalls: [
      { q: 'SDN 会取代 OSPF 吗？', a: '不会。SDN 控制器自己也需要底层路由协议来构建全网拓扑。SDN 替代的是「设备各自独立决策」的模式，不是协议本身。' },
      { q: 'SDN 的主要顾虑是什么？', a: '控制器单点风险（可用集群缓解）、南向协议碎片化、以及迁移期的兼容性。这也是 SD-WAN 厂商大量采用「控制器 + 隧道」而非纯 OpenFlow 的原因。' }
    ]
  },
  {
    path: '/lab/mpls-vpn',
    lessonId: 'i-anim-mpls-vpn',
    title: 'MPLS VPN 标签栈变化',
    summary: '看 2 层标签如何叠加与交换',
    badge: '基础层',
    badgeColor: '#10b981',
    objectives: ['理解 MPLS VPN 的双层标签', '掌握 PE/CE 的角色分工', '了解 VRF 如何实现路由隔离'],
    sections: [
      {
        title: '两层标签的分工',
        body:
          'MPLS VPN 的关键在于标签的「分层」：外层标签负责跨 MPLS 骨干转发，内层标签标识 VPN 内的具体 VPN 实例。',
        table: {
          headers: ['标签', '叫法', '作用范围', '含义'],
          rows: [
            ['外层', 'Transport Label / 传输标签', 'MPLS 骨干内部', '「到哪个 PE 出口」'],
            ['内层', 'VPN Label / 业务标签', 'PE 之间（VPN 内）', '「到哪个 VPN 的哪个 VRF」']
          ]
        },
        bullets: [
          '标签栈顺序：报文进入 MPLS 区域时，内层在栈底、外层在栈顶（最外）',
          '传输到最后一跳 PE 时弹出外层标签，内层标签被当作 IP 包的路由依据查 VPN 路由表'
        ],
        note: {
          text:           '记住一句话：<b>外层标签把你送到正确的 PE，内层标签把你送到正确的客户</b>。',
          tone: 'ok'
        },
        anim: {
          nodes: [
            { id: 'ce1', label: 'CE1', sub: '客户 A', x: 80, y: 90, kind: 'router' },
            { id: 'pe1', label: 'PE1', sub: 'VRF CUST_A', x: 280, y: 90, kind: 'router' },
            { id: 'p1', label: 'P 路由器', sub: 'MPLS 骨干', x: 480, y: 170, kind: 'switch' },
            { id: 'pe2', label: 'PE2', sub: 'VRF CUST_A', x: 660, y: 250, kind: 'router' },
            { id: 'ce2', label: 'CE2', sub: '客户 A', x: 860, y: 250, kind: 'router' }
          ],
          edges: [
            { id: 'e1', from: 'ce1', to: 'pe1', label: 'IP 报文' },
            { id: 'e2', from: 'pe1', to: 'p1', label: '双层标签' },
            { id: 'e3', from: 'p1', to: 'pe2', label: '双层标签' },
            { id: 'e4', from: 'pe2', to: 'ce2', label: 'IP 报文' }
          ],
          steps: [
            {
              title: '① 客户报文进入 PE',
              detail:
                'CE1 发出的普通 IP 报文到达 PE1。PE1 查 VRF CUST_A 的路由表，确定要送到 PE2。',
              from: 'ce1',
              to: 'pe1',
              label: 'IP 报文',
              hint: 'CE 完全不知道 MPLS 的存在，它只是普通 IP 转发。'
            },
            {
              title: '② 压入内层标签',
              detail:
                'PE1 压入 VPN 标签（内层），这个标签标识「CUST_A 这个 VRF」在内网中的转发路径。',
              from: 'pe1',
              to: 'pe1',
              label: '压 VPN Label',
              hint: '内层标签在 MPLS 区域里被当作 IP 包的路由依据。'
            },
            {
              title: '③ 压入外层传输标签',
              detail:
                '再压入传输标签（外层），它标识「到 PE2 的这条传输路径」。标签栈变成：外层在栈顶，内层在栈底。',
              from: 'pe1',
              to: 'p1',
              label: '[Transport][VPN]',
              hint: '外层负责「到哪个 PE」，内层负责「到哪个客户」。'
            },
            {
              title: '④ P 路由器只认外层标签',
              detail:
                '骨干中间的 P 路由器只查看最外层标签做转发，完全不需要理解 VRF，也不知道这是哪个客户的流量。',
              from: 'p1',
              to: 'pe2',
              label: '标签交换',
              hint: '这就是 P 路由器不需要 VRF 的原因，也是 MPLS 骨干能做得很大的关键。'
            },
            {
              title: '⑤ 出标签，还原成 IP 报文',
              detail:
                '到达 PE2 后弹出外层传输标签，内层 VPN 标签作为查 VPN 路由表的依据，找到 CE2 的出接口，剥掉内层标签，还原成纯 IP 报文发给 CE2。',
              from: 'pe2',
              to: 'ce2',
              label: '还原 IP',
              hint: '在最后一跳 PE 弹出标签，也叫 Penultimate Hop Popping 的变体。'
            }
          ]
        }
      },
      {
        title: 'PE / CE / P 角色',
        table: {
          headers: ['角色', '全称', '职责'],
          rows: [
            ['CE', 'Customer Edge', '客户自己的路由器，连接 PE，不知道 MPLS 存在'],
            ['PE', 'Provider Edge', '维护 VRF 和标签，是 VPN 的关键'],
            ['P', 'Provider（Core）', '骨干路由器，只转发标签包，不感知 VPN'],
            ['ASBR', '边界路由器', '与其它 AS 对接的 PE']
          ]
        },
        bullets: [
          'PE 之间建立 MPLS 标签交换通道（通过 IGP 或 RSVP-TE）',
          'P 路由器不需要理解 VRF，也不需要知道 VPN 路由——它只看标签',
          '这让 MPLS 骨干可以做得很大而保持简洁'
        ]
      },
      {
        title: 'VRF：路由隔离的实现',
        body:
          '每个客户在 PE 上对应一个 VRF（VPN 路由和转发实例），VRF 里维护独立的路由表。',
        bullets: [
          'PE 上通过 <code>ip vpn-instance</code>（华为）或 <code>vrf context</code>（思科）创建 VRF',
          'CE 邻居与 VRF 绑定：不同客户接在同一个物理接口也可以用子接口 + 不同 VRF 隔离',
          '不同 VRF 之间的路由互相看不见，天然实现客户隔离',
          'MP-BGP 的 VPNv4 地址族用来在 PE 之间交换 VPN 路由'
        ]
      },
      {
        title: '配置示例',
        code: {
          title: '华为 MPLS VPN 关键配置',
          code: `# ---- PE 设备 ----
ip vpn-instance CUST_A
 ipv4-family
  route-distinguisher 65000:100
  vpn-target 65000:100
 quit
quit

# 1. 骨干侧：MPLS + BGP
mpls lsr-id 1.1.1.1
mpls
 quit
interface LoopBack0
 ip address 1.1.1.1 32
 mpls
 quit
interface GigabitEthernet 0/0/1
 mpls
 quit

bgp 65000
 router-id 1.1.1.1
 peer 2.2.2.2 as-number 65000
 peer 2.2.2.2 connect-interface LoopBack0
 #
 ipv4-family vpn
  peer 2.2.2.2 enable
  vpn-target 65000:100 both
 quit

# 2. 客户侧接口绑定 VRF
interface GigabitEthernet 0/0/2
 vrf forwarding CUST_A
 ip address 192.168.1.1 255.255.255.0
 quit

# 3. 与 CE 建立 VPNv4 邻居
bgp 65000
 #
 ipv4-family vpn
  peer 192.168.1.2 as-number 65010
 quit

# 验证
display ip routing-table vpn-instance CUST_A
display mpls lsp verbose`
        }
      },
      {
        title: '常见问题',
        table: {
          headers: ['现象', '可能原因'],
          rows: [
            ['VPN 路由学不到', 'RT 不匹配 / RD 配置不一致 / CE 邻居未建立'],
            ['标签不通', 'MPLS 骨干 IGP 未通 / MPLS LDP 未建立'],
            ['学到路由但转发不通', 'VPN 标签未下发 / FIB 未下发 / 底层转发有问题'],
            ['跨 VRF 串流量', 'RT 规划有误 / 路由泄漏'],
            ['标签 popping 不正确', 'PHP（Penultimate Hop Popping）配置与邻居不一致']
          ]
        }
      }
    ],
    pitfalls: [
      { q: 'RD 和 RT 分别解决什么问题？', a: 'RD（路由区分符）用来让不同 VPN 的相同前缀在 BGP 里能共存；RT（路由目标）用来控制「谁的路由进来、我的路由发给谁」。' },
      { q: '为什么 P 路由器不需要 VRF？', a: '因为 P 只做标签转发，标签本身已经隐含了「送到哪个 PE」的信息。只有 PE 需要理解标签背后的 VPN 含义。' }
    ]
  },
  {
    path: '/lab/stp',
    lessonId: 'i-anim-stp',
    title: '生成树阻塞冗余链路',
    summary: '看 BPDU 交换与端口状态变化',
    badge: '基础层',
    badgeColor: '#10b981',
    objectives: ['理解 BPDU 交换与根桥选举', '掌握端口状态迁移', '知道 RSTP 与 MSTP 的改进'],
    sections: [
      {
        title: '为什么需要生成树',
        body:
          '以太网环路会造成<b>广播风暴</b>、<b>MAC 地址表震荡</b>、<b>重复帧</b>。生成树通过逻辑上阻塞冗余链路来消除环路，同时保留冗余。',
        bullets: [
          '物理上有冗余保证可靠性，逻辑上阻塞一条保证无环',
          '被阻塞的端口在主链路故障时会转为转发，实现秒级切换'
        ]
      },
      {
        title: '根桥选举：比什么',
        bullets: [
          '<b>桥 ID</b> = 优先级（默认 32768，占 16 位）+ 桥 MAC 地址',
          '先比优先级，小者胜；优先级相同再比 MAC，小者胜',
          '每台交换机发送 BPDU 声明「我应该当根」，最终收敛出唯一根桥',
          '根桥应该规划为<b>核心交换机</b>，不是随便让某台抢'
        ],
        note: {
          text:           '常见坑：根桥落在一台接入层交换机上。因为它的 MAC 最小，结果所有流量都绕远路，核心链路带宽浪费。',
          tone: 'danger'
        },
        anim: {
          nodes: [
            { id: 'core1', label: 'Core-SW1', sub: '根桥候选', x: 150, y: 90, kind: 'switch' },
            { id: 'core2', label: 'Core-SW2', sub: '备根', x: 150, y: 250, kind: 'switch' },
            { id: 'acc1', label: 'Acc-SW1', x: 430, y: 170, kind: 'switch' },
            { id: 'acc2', label: 'Acc-SW2', x: 700, y: 170, kind: 'switch' }
          ],
          edges: [
            { id: 'e12', from: 'core1', to: 'core2', label: '阻塞' },
            { id: 'e1a', from: 'core1', to: 'acc1' },
            { id: 'e2a', from: 'core2', to: 'acc1' },
            { id: 'e1b', from: 'core1', to: 'acc2' },
            { id: 'e2b', from: 'core2', to: 'acc2' }
          ],
          steps: [
            {
              title: '① 交换机互相发送 BPDU',
              detail:
                '交换机启动后都在发 BPDU 声明自己的桥 ID（优先级 + MAC），各自认为自己是根桥。',
              from: 'core1',
              to: 'acc1',
              label: 'BPDU',
              hint: '桥 ID 越小越优先。优先级默认 32768，相同时比 MAC。'
            },
            {
              title: '② 选举根桥',
              detail:
                'Core-SW1 的优先级被规划为 4096，桥 ID 最小，成为根桥。其它交换机把桥 ID 更大的它当作根。',
              from: 'core1',
              to: 'core1',
              label: 'Root Bridge',
              hint: '根桥必须规划在核心层，不能让接入层抢到。'
            },
            {
              title: '③ 确定根端口',
              detail:
                '每台非根桥选出到根桥路径最短的那条链路作为根端口（Root Port）。Acc-SW1 选的是到 Core-SW1 的那条。',
              from: 'acc1',
              to: 'core1',
              label: 'Root Port',
              hint: '根端口是「朝向根」的端口，每台非根交换机有且仅有一个。'
            },
            {
              title: '④ 选举指定端口',
              detail:
                '每个网段选出一个指定端口（Designated）。同网段里桥 ID 最小的成为指定端口，其余进入阻塞。',
              from: 'acc1',
              to: 'acc2',
              label: 'Designated',
              hint: '同一网段里，谁的桥 ID 小谁当指定端口。'
            },
            {
              title: '⑤ 阻塞冗余链路',
              detail:
                'Core-SW1 与 Core-SW2 之间的冗余链路被阻塞（Blocking）。物理链路还在，逻辑上被断开，形成无环拓扑。',
              from: 'core2',
              to: 'core1',
              label: 'Blocking',
              hint: '这就是生成树：物理冗余保留，逻辑阻塞保证无环。'
            },
            {
              title: '⑥ 主链路故障，阻塞端口转发',
              detail:
                '如果 Core-SW1 出故障，收不到 BPDU 的 Core-SW2 会在 hold time 后把阻塞端口转为转发，接替根桥角色，实现秒级切换。',
              from: 'core2',
              to: 'acc1',
              label: '切换',
              hint: 'RSTP 下这个过程少于 6 秒。这就是「冗余」的意义。'
            }
          ]
        }
      },
      {
        title: '端口角色与状态',
        table: {
          headers: ['角色', '说明', '状态（STP）'],
          rows: [
            ['Root Port', '朝向根桥的端口（每台非根桥有且仅有一个）', 'Forwarding'],
            ['Designated', '每个网段选出的指定端口', 'Forwarding'],
            ['Alternate', '备用路径，收 BPDU 但不发', 'Blocking / Discarding'],
            ['Backup', '同网段内的备用指定端口', 'Blocking / Discarding']
          ]
        },
        bullets: [
          'STP 端口状态迁移：Blocking → Listening → Learning → Forwarding',
          'RSTP 简化为 Discarding → Learning → Forwarding（省去 Listening）',
          '收敛时间：STP 约 30-50 秒，RSTP 约 6 秒（根桥故障时 < 6 秒）'
        ]
      },
      {
        title: 'RSTP 与 MSTP',
        table: {
          headers: ['特性', 'STP (802.1D)', 'RSTP (802.1w)', 'MSTP (802.1s)'],
          rows: [
            ['收敛时间', '30-50 s', '< 6 s', '< 6 s'],
            ['端口状态', '5 个', '3 个', '3 个'],
            ['多 VLAN 支持', '单棵树', '单棵树', '多实例（按 VLAN 组）'],
            ['边缘端口', '需 PortFast', '支持', '支持'],
            ['典型场景', '遗留', '中小网络', '中大型网络']
          ]
        },
        bullets: [
          'MSTP 把 VLAN 分组（instance），每组一棵生成树，节省 CPU',
          'MSTP 需要<b>域（domain）</b>和<b>修订级别（revision）</b>规划',
          '同一 MST 域内所有交换机的 domain 和 revision 必须一致，否则区域割裂',
          '每个 MST 域有 CIST（公共生成树）连接各实例'
        ]
      },
      {
        title: '根桥规划要点',
        bullets: [
          '核心层两台做<b>根桥备份</b>：主根优先级 4096，备根 8192',
          '边缘接入设备优先级设高（默认 32768 即可），永不抢根',
          '规划冗余链路的拓扑（每条链路两端连不同的核心交换机）',
          '配置 PortFast 加速终端端口，配置 BPDU Guard 防止私接',
          '划分 MST 域时按接入层分组，不要一台设备一个域'
        ]
      }
    ],
    pitfalls: [
      { q: '为什么不能让所有交换机都设成优先级 0？', a: '优先级 0 的设备不参与根桥选举（设计上用于强制让出）。华为/思科的优先级取值范围是 0-61440，步长 4096，0 是保留值。' },
      { q: '阻塞端口还会转发 BPDU 吗？', a: '会。阻塞端口仍然接收并处理 BPDU（这是它能感知主链路故障并切换的原因），但不转发用户数据。' }
    ]
  }
]

kbTopics.push(...extraTopics)

/** 按路径索引 */
export const kbByPath = new Map(kbTopics.map((t) => [t.path, t]))
