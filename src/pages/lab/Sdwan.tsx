import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Router, Globe, Server } from 'lucide-react'
import LabLayout from '../../components/common/LabLayout'
import { InfoPanel, StepTimeline, FlyingPacket } from '../../components/common/AnimationKit'
import NetworkCanvas, { type LabEdge, type LabNode } from '../../components/common/NetworkCanvas'
import { useStepMachine } from '../../components/common/PlayControls'
import type { BaseStep } from '../../components/common/lab-steps'
import '../../components/common/common.css'
import '../../components/common/lab-layout.css'
import './lab-shared.css'

const steps: BaseStep[] = [
  {
    title: '① 传统 MPLS 的痛点',
    detail:
      '专线月租费高、开通周期 30 天+、配置复杂、链路质量无保障、应用无法识别。SD-WAN 就是冲着这四点来的。',
    from: 'branch',
    to: 'branch',
    label: '痛点',
    hint: 'SD-WAN 不是新技术，是「用软件定义广域网」的一组理念与产品形态。',
    tone: 'amber'
  },
  {
    title: '② Underlay：先有一条能通的底层链路',
    detail:
      '站点之间先通过互联网、4G/5G、甚至 MPLS 建立底层连通性。这层只负责「把包送到对端站点」，不关心业务。',
    from: 'branch1',
    to: 'hub',
    label: 'Underlay',
    hint: 'Underlay 决定「能不能到」，Overlay 决定「怎么走」。',
    tone: 'blue'
  },
  {
    title: '③ 控制器发现站点并建立 Overlay 隧道',
    detail:
      '站点上线后主动注册到控制器（零接触 ZTP）。控制器发现新站点后，下发配置让两个站点之间建立 Overlay 隧道（通常是 IPsec）。',
    from: 'ctrl',
    to: 'branch1',
    label: '下发 Overlay 配置',
    hint: '控制器集中管理站点配置，站点本地不存完整配置，故障域小。',
    tone: 'purple'
  },
  {
    title: '④ 隧道建立，双 CPE 冗余',
    detail:
      '每个站点通常有两条 CPE 和两条 Underlay 链路，隧道在两台设备间做冗余，任一条断开都不影响业务。',
    from: 'branch1',
    to: 'branch2',
    label: 'Overlay 隧道',
    hint: 'WAN Edge 冗余是 SD-WAN 的基本要求——链路数量本身就是资源。',
    tone: 'green'
  },
  {
    title: '⑤ 实时探测链路质量',
    detail:
      'SD-WAN 持续在多条 Underlay 链路上发送探测包，测量时延、抖动、丢包率。这就是「链路质量可感知」，传统 WAN 做不到。',
    from: 'branch1',
    to: 'hub',
    label: '质量探测',
    answer: 'MPLS: 20ms/0% | 宽带: 45ms/0.2%',
    hint: '抖动比平均时延更影响语音和视频体验。选路时通常要综合考虑。',
    tone: 'amber'
  },
  {
    title: '⑥ 深度包识别：识别应用',
    detail:
      '控制器/站点通过 DPI（深度包识别）识别出流量是「语音 / 视频 / 办公网页 / 备份」，而不是只看五元组。',
    from: 'branch1',
    to: 'ctrl',
    label: 'DPI 识别应用',
    hint: '能识别应用，就能按应用做策略——这是 SD-WAN 相对传统路由最大的差异化。',
    tone: 'purple'
  },
  {
    title: '⑦ 按应用选路并打标转发',
    detail:
      '根据策略：语音走低时延的 MPLS 链路，备份走低成本的宽带链路。数据包在隧道里被加上应用标签转发。',
    from: 'branch1',
    to: 'hub',
    label: '语音 → 低时延链路',
    hint: '同一个应用可以配多路径，也可以配主备。策略粒度到应用是 SD-WAN 的核心卖点。',
    tone: 'green'
  },
  {
    title: '⑧ 链路故障时的快速切换',
    detail:
      '探测到 MPLS 链路异常，控制器/站点立即把该应用切到宽带链路。因为策略是集中的，切换是自动的，不需要人工干预。',
    from: 'branch1',
    to: 'hub',
    label: '切换到宽带',
    answer: '语音链路切换：< 1 秒',
    hint: '这就是 SD-WAN 替代 MPLS 的核心原因：更灵活、更便宜、故障恢复更快。',
    tone: 'green'
  }
]

export default function Sdwan() {
  const machine = useStepMachine<BaseStep>(steps)
  const step = machine.current
  const [linkState, setLinkState] = useState<'ok' | 'failed'>('ok')

  const nodes: LabNode[] = [
    { id: 'branch1', label: '分支 A', sub: 'Branch-A', x: 120, y: 100, kind: 'router', icon: <Router size={20} /> },
    { id: 'branch2', label: '分支 B', sub: 'Branch-B', x: 120, y: 260, kind: 'router', icon: <Router size={20} /> },
    { id: 'ctrl', label: 'SD-WAN 控制器', sub: '集中管控', x: 390, y: 180, kind: 'server', icon: <Server size={20} /> },
    { id: 'hub', label: '中心/云', sub: 'Hub / Data Center', x: 650, y: 180, kind: 'cloud', icon: <Globe size={20} /> }
  ]

  const edges: LabEdge[] = [
    { id: 'e12', from: 'branch1', to: 'ctrl' },
    { id: 'e13', from: 'branch1', to: 'hub', label: 'MPLS' },
    { id: 'e14', from: 'branch1', to: 'hub', label: '宽带' },
    { id: 'e23', from: 'branch2', to: 'ctrl' }
  ]

  const failed = linkState === 'failed'

  return (
    <LabLayout
      lessonId="e-anim-sdwan"
      level="advanced"
      title="动画实验：SD-WAN Overlay 与 Underlay"
      subtitle="SD-WAN 正在快速替代传统 MPLS。这一课把「底层链路、隧道、应用选路、故障切换」四层关系理清楚。"
      oneLiner="Underlay 负责能不能到，Overlay 负责怎么走，控制器负责按应用决定走哪条。"
      objectives={[
        '分清 Underlay 与 Overlay 的职责',
        '理解 SD-WAN 控制器与站点端的关系',
        '掌握按应用选路与链路故障切换的原理'
      ]}
      quiz={[
        {
          q: 'SD-WAN 中 Overlay 建立在什么之上？',
          options: ['物理线路', 'Underlay（互联网/MPLS 等底层链路）', 'DNS 之上', 'MAC 地址之上'],
          answer: 1,
          explain: 'Underlay 提供基础连通性，Overlay 在其上建立逻辑隧道，把多个站点组成一张虚拟网络。'
        },
        {
          q: 'SD-WAN 相比传统 WAN 的核心差异是？',
          options: ['带宽更大', '能识别应用并按应用选路', '延迟更低', '不需要路由器'],
          answer: 1,
          explain: 'DPI 应用识别 + 集中策略，是 SD-WAN 的差异化能力。'
        },
        {
          q: 'ZTP（零接触部署）解决的问题是？',
          options: ['加快收敛', '新站点无需派人上门即可上线', '节省带宽', '加密隧道'],
          answer: 1,
          explain: '站点拿到序列号和引导信息后自动注册控制器并下载配置，大幅降低实施成本。'
        },
        {
          q: '选路时除了平均时延，还要重点看什么？',
          options: ['抖动和丢包率', '端口颜色', 'MAC 地址数量', 'VLAN 数量'],
          answer: 0,
          explain: '语音和视频对抖动极其敏感，平均时延低但抖动大的链路体验反而更差。'
        }
      ]}
      tips={[
        { title: '别被术语吓到', body: 'Overlay 就是隧道，Underlay 就是承载隧道的底层网络。抓住这一条就不会乱。' },
        { title: '厂商差异', body: '思科 vManage/vBond/vSmart、华为控制器 + 站点端，角色类似但命名不同。' },
        { title: '混合模式', body: '多数企业不是全替换，而是 SD-WAN + MPLS 混合，MPLS 承载关键业务。' }
      ]}
    >
      <section className="lab-card">
        <h3 className="lab-card-title">SD-WAN 工作流程</h3>

        <div className="lab-toolbar">
          <button
            className={`btn ${failed ? 'btn-primary' : ''}`}
            onClick={() => setLinkState(failed ? 'ok' : 'failed')}
          >
            {failed ? '✅ 恢复 MPLS 链路' : '⚠️ 模拟 MPLS 链路故障'}
          </button>
          {failed && <span className="lab-note danger">MPLS 链路已中断，流量自动切换到宽带</span>}
        </div>

        <div className="play-controls">
          <button className="btn btn-primary" onClick={() => machine.setPlaying(!machine.playing)}>
            {machine.playing ? '⏸ 暂停' : '▶ 播放'}
          </button>
          <button className="btn" onClick={machine.step} disabled={machine.playing}>
            ⏭ 单步
          </button>
          <button className="btn" onClick={machine.reset}>
            ↺ 重置
          </button>
          <label className="speed-picker">
            <span>速度</span>
            <input
              type="range"
              min={0.5}
              max={2}
              step={0.5}
              value={machine.speed}
              onChange={(e) => machine.setSpeed(parseFloat(e.target.value))}
            />
            <b>{machine.speed}x</b>
          </label>
          <span className="play-label">
            第 {machine.index + 1} / {machine.total} 步
          </span>
        </div>

        <StepTimeline
          steps={steps.map((s) => ({ title: s.title, desc: s.label }))}
          current={machine.index}
          onSelect={(i) => {
            machine.setIndex(i)
            machine.setPlaying(false)
          }}
        />

        <NetworkCanvas
          nodes={nodes.map((n) => ({
            ...n,
            state: n.id === step.from ? 'sending' : n.id === step.to ? 'receiving' : 'idle'
          }))}
          edges={edges.map((e) => ({
            ...e,
            active:
              (e.from === step.from && e.to === step.to) ||
              (e.from === step.to && e.to === step.from),
            dashed: e.label === '宽带'
          }))}
          width={760}
          height={340}
        >
          {step.from !== step.to && (
            <FlyingPacket
              key={machine.index}
              from={nodes.find((n) => n.id === step.from)!}
              to={nodes.find((n) => n.id === step.to)!}
              label={failed ? (step.label ?? '').replace('MPLS', '宽带') : (step.label ?? '')}
              color={failed ? '#ef4444' : '#3b82f6'}
              duration={1.1}
            />
          )}
        </NetworkCanvas>

        <div className="lab-2col" style={{ marginTop: '1rem' }}>
          <div>
            <AnimatePresence mode="wait">
              <motion.div
                key={machine.index}
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -12 }}
              >
                <h4 className="seq-step-title">{step.title}</h4>
                <p className="seq-step-detail">{step.detail}</p>
                {step.answer && (
                  <div className="seq-answer">
                    <span>探测结果：</span>
                    <b>{step.answer}</b>
                  </div>
                )}
                <InfoPanel title="为什么重要" tone={step.tone || 'blue'}>
                  {step.hint}
                </InfoPanel>
              </motion.div>
            </AnimatePresence>
          </div>

          <div>
            <div className="lab-mini-card">
              <h4>传统 WAN vs SD-WAN</h4>
              <div className="lab-compare" style={{ marginTop: '0.6rem' }}>
                <div className="lab-compare-col a">
                  <div className="lab-compare-head">传统 WAN / MPLS</div>
                  <div className="lab-compare-body">
                    <ul>
                      <li>专线月租费高</li>
                      <li>开通周期 30 天+</li>
                      <li>配置复杂，改动慢</li>
                      <li>链路质量靠人工判断</li>
                      <li>只能按 IP/端口策略</li>
                    </ul>
                  </div>
                </div>
                <div className="lab-compare-col b">
                  <div className="lab-compare-head">SD-WAN</div>
                  <div className="lab-compare-body">
                    <ul>
                      <li>互联网链路 + MPLS 混合</li>
                      <li>即插即用，小时级开通</li>
                      <li>控制器集中配置，零接触</li>
                      <li>实时监测链路质量</li>
                      <li>DPI 识别应用，按应用分流</li>
                    </ul>
                  </div>
                </div>
              </div>
            </div>

            <div className="lab-mini-card" style={{ marginTop: '0.75rem' }}>
              <h4>主流厂商</h4>
              <div className="lab-chips" style={{ marginTop: '0.5rem' }}>
                {['华为 CloudWAN', '思科 Viptela', 'VMware Velocloud', 'Fortinet FortiGate', '阿里云 CEN', '腾讯云 Edge'].map(
                  (v) => (
                    <span key={v} className="lab-chip">
                      {v}
                    </span>
                  )
                )}
              </div>
            </div>
          </div>
        </div>
      </section>
    </LabLayout>
  )
}
