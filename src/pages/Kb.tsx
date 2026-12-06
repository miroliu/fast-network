import { Link, useParams, Navigate } from 'react-router-dom'
import { motion } from 'framer-motion'
import { ArrowLeft, ArrowRight, BookOpen, Lightbulb, Table2, Code2, AlertTriangle } from 'lucide-react'
import { kbByPath, kbTopics, type KbSection } from '../data/kb'
import LabLayout from '../components/common/LabLayout'
import { InfoPanel, StepTimeline, FlyingPacket } from '../components/common/AnimationKit'
import NetworkCanvas, { type LabEdge, type LabNode } from '../components/common/NetworkCanvas'
import { useStepMachine } from '../components/common/PlayControls'
import type { BaseStep } from '../components/common/lab-steps'
import '../components/common/common.css'
import '../components/common/lab-layout.css'
import '../pages/lab/lab-shared.css'

/** 高亮 **粗体**、`代码` 与 <b>HTML 粗体</b> */
function RichText({ text }: { text: string }) {
  const parts = text.split(/(\*\*[^*]+\*\*|`[^`]+`|<b>.*?<\/b>)/g)
  return (
    <>
      {parts.map((p, i) => {
        if (p.startsWith('**') && p.endsWith('**')) {
          return <b key={i}>{p.slice(2, -2)}</b>
        }
        if (p.startsWith('`') && p.endsWith('`')) {
          return <code key={i}>{p.slice(1, -1)}</code>
        }
        if (p.startsWith('<b>') && p.endsWith('</b>')) {
          return <b key={i}>{p.slice(3, -4)}</b>
        }
        return <span key={i}>{p}</span>
      })}
    </>
  )
}

/** 知识页里的内嵌动画实验 */
function KbAnim({ sec }: { sec: NonNullable<KbSection['anim']> }) {
  const machine = useStepMachine<BaseStep>(sec.steps)
  const step = machine.current
  const nodes: LabNode[] = sec.nodes.map((n) => ({
    id: n.id,
    label: n.label,
    sub: n.sub,
    x: n.x,
    y: n.y,
    kind: (n.kind || 'host') as LabNode['kind']
  }))
  const edges: LabEdge[] = sec.edges.map((e) => ({ id: e.id, from: e.from, to: e.to, label: e.label }))

  return (
    <div className="kb-anim">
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
        steps={sec.steps.map((s) => ({ title: s.title, desc: s.label }))}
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
            (e.from === step.to && e.to === step.from)
        }))}
        width={760}
        height={340}
      >
        {step.from !== step.to && (
          <FlyingPacket
            key={machine.index}
            from={nodes.find((n) => n.id === step.from)!}
            to={nodes.find((n) => n.id === step.to)!}
            label={step.label}
            duration={1.1}
          />
        )}
      </NetworkCanvas>

      <div className="kb-anim-explain">
        <h4>{step.title}</h4>
        <p>{step.detail}</p>
        <InfoPanel title="为什么重要" tone="blue">
          {step.hint}
        </InfoPanel>
      </div>
    </div>
  )
}

export default function KbPage() {
  const { slug } = useParams()
  const path = `/lab/${slug}`
  const topic = kbByPath.get(path)

  if (!topic) return <Navigate to="/learn" replace />

  const idx = kbTopics.findIndex((t) => t.path === path)
  const prev = idx > 0 ? kbTopics[idx - 1] : null
  const next = idx >= 0 && idx < kbTopics.length - 1 ? kbTopics[idx + 1] : null

  return (
    <LabLayout
      lessonId={topic.lessonId}
      level="advanced"
      title={topic.title}
      subtitle={topic.summary}
      oneLiner={topic.sections[0]?.body?.slice(0, 60) || topic.summary}
      objectives={topic.objectives}
      tips={topic.pitfalls?.map((p) => ({ title: p.q, body: p.a }))}
    >
      <div className="kb-badge-row">
        <span className="kb-badge" style={{ background: `${topic.badgeColor}1f`, color: topic.badgeColor }}>
          {topic.badge}
        </span>
        <span className="kb-badge kb-badge-plain">
          <BookOpen size={13} /> 知识点详解
        </span>
      </div>

      {topic.sections.map((sec, i) => (
        <motion.section
          key={i}
          className="lab-card"
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: i * 0.05 }}
        >
          <h3 className="lab-card-title">
            <span className="kb-sec-index">{i + 1}</span>
            {sec.title}
          </h3>

          {sec.body && (
            <p className="kb-body">
              <RichText text={sec.body} />
            </p>
          )}

          {sec.bullets && (
            <ul className="kb-bullets">
              {sec.bullets.map((b, j) => (
                <li key={j}>
                  <RichText text={b} />
                </li>
              ))}
            </ul>
          )}

          {sec.table && (
            <div className="kb-table-wrap">
              {sec.table.title && (
                <h4 className="kb-table-title">
                  <Table2 size={14} /> {sec.table.title}
                </h4>
              )}
              <table className="lab-table">
                <thead>
                  <tr>
                    {sec.table.headers.map((h) => (
                      <th key={h}>{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {sec.table.rows.map((row, j) => (
                    <tr key={j}>
                      {row.map((cell, k) => (
                        <td key={k}>
                          {typeof cell === 'string' ? (
                            <RichText text={cell} />
                          ) : (
                            <span className={`lab-chip ${cell.tone || ''}`}>{cell.text}</span>
                          )}
                        </td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          {sec.code && (
            <div className="kb-code-wrap">
              <h4 className="kb-table-title">
                <Code2 size={14} /> {sec.code.title}
              </h4>
              <pre className="lab-code">{sec.code.code}</pre>
            </div>
          )}

          {sec.compare && (
            <div className="kb-compare-wrap">
              <h4 className="kb-table-title">{sec.compare.title}</h4>
              <div className="lab-compare">
                <div className="lab-compare-col a">
                  <div className="lab-compare-head">{sec.compare.a.title}</div>
                  <div className="lab-compare-body">
                    <ul>
                      {sec.compare.a.items.map((it, j) => (
                        <li key={j}>
                          <RichText text={it} />
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>
                <div className="lab-compare-col b">
                  <div className="lab-compare-head">{sec.compare.b.title}</div>
                  <div className="lab-compare-body">
                    <ul>
                      {sec.compare.b.items.map((it, j) => (
                        <li key={j}>
                          <RichText text={it} />
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>
              </div>
            </div>
          )}

          {sec.anim && <KbAnim sec={sec.anim} />}

          {sec.note && (
            <div className={`lab-note ${sec.note.tone || ''}`}>
              <Lightbulb size={14} /> <RichText text={sec.note.text} />
            </div>
          )}
        </motion.section>
      ))}

      {topic.pitfalls && topic.pitfalls.length > 0 && (
        <section className="lab-card">
          <h3 className="lab-card-title">
            <AlertTriangle size={18} />
            常见误区
          </h3>
          {topic.pitfalls.map((p, i) => (
            <div key={i} className="kb-pitfall">
              <div className="kb-pitfall-q">Q: {p.q}</div>
              <div className="kb-pitfall-a">A: {p.a}</div>
            </div>
          ))}
        </section>
      )}

      <div className="kb-nav">
        {prev ? (
          <Link to={prev.path} className="kb-nav-btn">
            <ArrowLeft size={16} />
            <span>
              <b>上一节</b>
              {prev.title}
            </span>
          </Link>
        ) : (
          <span />
        )}
        {next ? (
          <Link to={next.path} className="kb-nav-btn kb-nav-btn-next">
            <span>
              <b>下一节</b>
              {next.title}
            </span>
            <ArrowRight size={16} />
          </Link>
        ) : (
          <span />
        )}
      </div>
    </LabLayout>
  )
}
