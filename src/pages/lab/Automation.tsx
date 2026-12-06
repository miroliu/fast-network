import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Server, Terminal, CheckCircle2, XCircle } from 'lucide-react'
import LabLayout from '../../components/common/LabLayout'
import { InfoPanel, StepTimeline } from '../../components/common/AnimationKit'
import { useStepMachine } from '../../components/common/PlayControls'

import '../../components/common/common.css'
import '../../components/common/lab-layout.css'
import './lab-shared.css'

interface Step {
  title: string
  detail: string
  code?: string
  result?: { ok: boolean; text: string }
  hint: string
  tone?: 'blue' | 'green' | 'amber' | 'red' | 'purple'
}

const steps: Step[] = [
  {
    title: '① 为什么需要自动化',
    detail:
      '10 台设备靠手工，100 台靠脚本，1000 台必须靠自动化。手工配置的问题不只是慢，而是「不可重复、不可审计、易出错」。',
    hint: '自动化的核心价值是「幂等」：跑一次和跑一百次的结果一样。',
    tone: 'blue'
  },
  {
    title: '② Ansible 是什么',
    detail:
      'Ansible 是无 Agent 的自动化工具：通过 SSH 连接设备执行命令或推送配置。设备上不需要装任何东西，这是它被广泛采用的原因。',
    hint: '无 Agent 是 Ansible 相比 Python 脚本最大的优势——不用管设备上装没装客户端。',
    tone: 'purple'
  },
  {
    title: '③ 定义清单 inventory',
    detail:
      'inventory 描述「有哪些设备、它们是什么组」。Playbook 里的 hosts 就直接引用这些组名，不用写死 IP。',
    code: `[switches]
core-sw-01   ansible_host=192.168.10.1
core-sw-02   ansible_host=192.168.10.2
access-sw-01 ansible_host=192.168.10.11

[switches:vars]
ansible_network_os=huawei.vrp
ansible_user=admin
ansible_ssh_pass=***`,
    result: { ok: true, text: 'inventory 解析成功：3 台设备归入 switches 组' },
    hint: '凭据建议放在 ansible-vault 或环境变量里，不要明文提交到仓库。',
    tone: 'amber'
  },
  {
    title: '④ 写 Playbook 批量下配置',
    detail:
      'Playbook 是 YAML 描述的「做什么」，任务用模块化的方式下发。比如用 huawei.vrp.vrp_config 模块批量创建 VLAN。',
    code: `---
- name: 批量配置 VLAN
  hosts: switches
  gather_facts: no
  connection: network_cli
  tasks:
    - name: 创建 VLAN 10 和 20
      huawei.vrp.vrp_config:
        lines:
          - vlan 10
          - vlan 20
        parents: []

    - name: 保存配置
      huawei.vrp.vrp_command:
        commands: save`,
    result: { ok: true, text: 'changed: [core-sw-01, core-sw-02, access-sw-01]' },
    hint: 'gather_facts: no 能显著提速——网络设备取 facts 很慢，通常不需要。',
    tone: 'green'
  },
  {
    title: '⑤ 幂等性：重复执行不会重复下发',
    detail:
      '如果 VLAN 10 已经存在，模块会返回 ok 而不是 changed。这就是幂等——脚本可以安全地反复运行。',
    result: { ok: true, text: 'ok: [core-sw-01, core-sw-02, access-sw-01]  （无变更，不下发）' },
    hint: '幂等是自动化的生命线。非幂等的脚本一旦中途失败重跑，就会造成配置不一致。',
    tone: 'green'
  },
  {
    title: '⑥ 校验与闭环',
    detail:
      '配置下发后不是就完事了。自动化框架应该：执行 → 采集实际状态 → 对比期望状态 → 不一致则告警或修正。这是「闭环」。',
    result: { ok: false, text: '检测到配置漂移：access-sw-02 的 VLAN 20 描述与期望不符' },
    hint: '「配置了」不等于「生效了」。验证是自动化和手工配置最大的差距。',
    tone: 'red'
  },
  {
    title: '⑦ 三层工具栈怎么选',
    detail:
      'Ansible 适合标准化的批量配置；Python + NAPALM/Netmiko 适合需要复杂逻辑、生成报表的场景；NETCONF/YANG 是 SDN 时代的结构化标准接口。',
    hint: '现实项目里三者常常混用：Ansible 做日常变更，Python 做专项分析，NETCONF 做新平台对接。',
    tone: 'purple'
  }
]

export default function Automation() {
  const machine = useStepMachine<Step>(steps)
  const step = machine.current
  const [expanded, setExpanded] = useState(true)

  const hosts = [
    { name: 'core-sw-01', ip: '192.168.10.1', role: '核心' },
    { name: 'core-sw-02', ip: '192.168.10.2', role: '核心' },
    { name: 'access-sw-01', ip: '192.168.10.11', role: '接入' }
  ]

  return (
    <LabLayout
      lessonId="e-ansible"
      level="advanced"
      title="动画实验：Ansible 批量配置交换机"
      subtitle="网络自动化是 2026 年最值得投资的方向。这一课用真实 playbook 走完整个批量配置流程。"
      oneLiner="把「登录设备敲命令」变成「描述你要什么，系统保证结果」，这才是规模化的正确姿势。"
      objectives={[
        '理解 Ansible 无 Agent 的工作方式',
        '掌握 inventory 与 playbook 的结构',
        '理解幂等性与闭环校验的价值'
      ]}
      quiz={[
        {
          q: 'Ansible 相比 Python 脚本的最大优势是？',
          options: ['执行速度更快', '无需在设备上安装 Agent', '支持更多语言', '免费'],
          answer: 1,
          explain: '通过 SSH 直接操作，不需要在每台设备上部署客户端，维护成本低得多。'
        },
        {
          q: '什么叫幂等？',
          options: ['执行速度一致', '重复执行多次的结果和执行一次相同', '只能执行一次', '并发执行'],
          answer: 1,
          explain: '幂等让自动化可以安全重试，这是自动化框架可靠性的基石。'
        },
        {
          q: 'gather_facts: no 的作用是？',
          options: ['禁用认证', '跳过采集设备信息，加速执行', '禁止收集日志', '关闭并行'],
          answer: 1,
          explain: '网络设备取 facts（版本、接口列表等）很慢且通常用不到，关掉能显著提速。'
        },
        {
          q: '「配置漂移」指的是？',
          options: ['带宽波动', '实际配置与期望配置不一致', '路由震荡', '链路抖动'],
          answer: 1,
          explain: '可能来自手工改动、其它工具改写或部分下发失败。需要闭环校验来发现和修正。'
        }
      ]}
      tips={[
        { title: '先读再写', body: '自动化脚本务必先采集现状再决策（gather facts 或 get facts），不要盲目下发。' },
        { title: '凭据管理', body: '用 ansible-vault 加密，或从环境变量读取。密码写进代码是最常见的翻车点。' },
        { title: '分批灰度', body: '一次改 100 台设备风险太大。先 1 台验证，再 10 台，再全量。' }
      ]}
    >
      <section className="lab-card">
        <h3 className="lab-card-title">
          <Terminal size={18} />
          批量配置流程演示
        </h3>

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
          steps={steps.map((s) => ({ title: s.title, desc: s.detail.slice(0, 14) + '…' }))}
          current={machine.index}
          onSelect={(i) => {
            machine.setIndex(i)
            machine.setPlaying(false)
          }}
        />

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
                <InfoPanel title="为什么重要" tone={step.tone || 'blue'}>
                  {step.hint}
                </InfoPanel>
              </motion.div>
            </AnimatePresence>

            {step.result && (
              <div className={`lab-note ${step.result.ok ? 'ok' : 'danger'}`} style={{ marginTop: '0.75rem' }}>
                {step.result.ok ? <CheckCircle2 size={14} /> : <XCircle size={14} />} {step.result.text}
              </div>
            )}
          </div>

          <div>
            <div className="lab-mini-card">
              <h4>目标设备组</h4>
              <table className="lab-table" style={{ marginTop: '0.5rem' }}>
                <thead>
                  <tr>
                    <th>主机名</th>
                    <th>管理 IP</th>
                    <th>角色</th>
                    <th>状态</th>
                  </tr>
                </thead>
                <tbody>
                  {hosts.map((h) => (
                    <tr
                      key={h.name}
                      className={machine.index >= 3 ? 'lab-hl on' : 'lab-hl dim'}
                    >
                      <td>
                        <code>{h.name}</code>
                      </td>
                      <td>
                        <code>{h.ip}</code>
                      </td>
                      <td>{h.role}</td>
                      <td>
                        {machine.index >= 3 ? (
                          <span className="lab-chip good">
                            {machine.index >= 5 ? 'ok' : 'changed'}
                          </span>
                        ) : (
                          <span className="lab-chip">pending</span>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {step.code && expanded && (
              <div className="lab-mini-card" style={{ marginTop: '0.75rem' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <h4>配置文件</h4>
                  <button className="btn btn-sm" onClick={() => setExpanded(!expanded)}>
                    {expanded ? '收起' : '展开'}
                  </button>
                </div>
                <pre className="lab-code" style={{ marginTop: '0.5rem' }}>
                  {step.code}
                </pre>
              </div>
            )}
          </div>
        </div>
      </section>

      <section className="lab-card">
        <h3 className="lab-card-title">
          <Server size={18} />
          三层工具栈对比
        </h3>
        <table className="lab-table">
          <thead>
            <tr>
              <th>工具</th>
              <th>特点</th>
              <th>适用场景</th>
              <th>学习成本</th>
            </tr>
          </thead>
          <tbody>
            {[
              ['Ansible', '无 Agent，YAML 声明式，幂等', '日常批量配置、巡检（普及度最高）', '低'],
              ['Python + NAPALM/Netmiko', '可编程，能生成复杂报表', '需要自定义逻辑、批量取数分析', '中'],
              ['NETCONF / YANG', '结构化模型，厂商原生支持', 'SDN / 意图网络、新平台对接', '高']
            ].map((r) => (
              <tr key={r[0]}>
                <td>
                  <b>{r[0]}</b>
                </td>
                <td>{r[1]}</td>
                <td>{r[2]}</td>
                <td>
                  <span className={`lab-chip ${r[3] === '低' ? 'good' : r[3] === '中' ? 'on' : 'bad'}`}>
                    {r[3]}
                  </span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </section>
    </LabLayout>
  )
}
