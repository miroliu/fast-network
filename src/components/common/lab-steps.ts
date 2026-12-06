/**
 * 动画实验的通用步骤类型。
 *
 * 每个实验课都由一组「步骤」驱动：每一步包含标题、说明、提示，
 * 以及可选的报文标签、参与者节点、结果与配色。
 */
export type LabTone = 'blue' | 'green' | 'amber' | 'red' | 'purple'

export interface BaseStep {
  /** 这一步的标题 */
  title: string
  /** 这一步发生了什么 */
  detail: string
  /** 「为什么重要」提示 */
  hint: string
  /** 参与本步的两个节点 id；相同表示「本机内部动作」 */
  from: string
  /** 参与本步的两个节点 id */
  to: string
  /** 飞行标签，例如 SYN / LSU / Hello */
  label?: string
  /** 协议标志位列表（TCP 等场景使用） */
  flags?: string[]
  /** 序列号（TCP 场景使用） */
  seq?: string
  /** 确认号（TCP 场景使用） */
  ack?: string
  /** 本步产生的结果，例如「ARP 缓存新增一条」 */
  answer?: string
  /** 配色 */
  tone?: LabTone
}
