import type { ReactNode } from 'react'
import { useEffect, useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { motion, AnimatePresence } from 'framer-motion'
import { ArrowLeft, ArrowRight, CheckCircle2, Circle, Lightbulb, Target, XCircle, RotateCcw } from 'lucide-react'
import { allLessons, type Level } from '../../data/curriculum'
import { useProgress } from '../../hooks/useProgress'
import { useReveal } from '../../hooks/useReveal'

interface LabLayoutProps {
  lessonId: string
  level: Level
  title: string
  subtitle: string
  /** 小白先看：一句话说清这节课讲什么 */
  oneLiner: string
  objectives?: string[]
  children: ReactNode
  /** 随讲随练的题目 */
  quiz?: {
    q: string
    options: string[]
    answer: number
    explain: string
  }[]
  tips?: { title: string; body: string }[]
}

/**
 * 动画实验页通用外壳：
 * - 顶部标注难度层级与学习目标
 * - 底部提供上一课/下一课、掌握本课、自测题
 */
export default function LabLayout({
  lessonId,
  level,
  title,
  subtitle,
  oneLiner,
  objectives = [],
  children,
  quiz = [],
  tips = []
}: LabLayoutProps) {
  const location = useLocation()
  const navigate = useNavigate()
  const { markDone, markVisited, recordQuiz, isDone, state } = useProgress()
  const { ref, visible } = useReveal()

  // 进度按「页面路径」记录，同一个页面在多层课程里出现时共享进度
  const progressKey = location.pathname
  const index = allLessons.findIndex((l) => l.path === progressKey)
  const prev = index > 0 ? allLessons[index - 1] : null
  const next = index >= 0 && index < allLessons.length - 1 ? allLessons[index + 1] : null
  const done = isDone(progressKey)

  useEffect(() => {
    markVisited(progressKey)
  }, [progressKey, markVisited])

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }, [location.pathname])

  const levelColor =
    level === 'beginner' ? 'var(--level-beginner)' : level === 'intermediate' ? 'var(--level-intermediate)' : 'var(--level-advanced)'
  const levelName = level === 'beginner' ? '初级' : level === 'intermediate' ? '中级' : '高级'

  return (
    <div className="lab-page">
      <header className="lab-head">
        <div className="lab-head-top">
          <span className="badge" style={{ background: `${levelColor}1f`, color: levelColor }}>
            {levelName} · 动画实验
          </span>
          {done && (
            <span className="badge badge-green">
              <CheckCircle2 size={13} /> 已掌握
            </span>
          )}
          <span className="lab-head-progress">
            总进度 {state.completed.length} / {allLessons.length}
          </span>
        </div>
        <h1>{title}</h1>
        <p className="lab-sub">{subtitle}</p>
        <div className="lab-oneliner">
          <Lightbulb size={18} />
          <div>
            <b>一句话理解：</b>
            {oneLiner}
          </div>
        </div>
        {objectives.length > 0 && (
          <ul className="lab-objectives">
            {objectives.map((o) => (
              <li key={o}>
                <CheckCircle2 size={14} />
                {o}
              </li>
            ))}
          </ul>
        )}
      </header>

      <div ref={ref} className={`lab-body reveal ${visible ? 'visible' : ''}`}>
        {children}
      </div>

      {tips.length > 0 && (
        <section className="section lab-tips">
          <h3 className="section-title">💡 小白提示</h3>
          <div className="card-grid">
            {tips.map((t) => (
              <div className="tip-card" key={t.title}>
                <h4>{t.title}</h4>
                <p>{t.body}</p>
              </div>
            ))}
          </div>
        </section>
      )}

      {quiz.length > 0 && (
        <QuizSection quiz={quiz} onAnswer={(ok) => recordQuiz(lessonId, ok)} />
      )}

      <section className="section lab-footer-nav">
        <div className="lab-nav-row">
          {prev ? (
            <Link to={prev.path} className="lab-nav-btn prev">
              <ArrowLeft size={16} />
              <span>
                <small>上一课</small>
                {prev.title}
              </span>
            </Link>
          ) : (
            <span />
          )}
          <button
            className={`btn ${done ? '' : 'btn-primary'} lab-done-btn`}
            onClick={() => markDone(progressKey)}
          >            {done ? <CheckCircle2 size={16} /> : <Circle size={16} />}
            {done ? '已掌握（点击取消）' : '我学会了'}
          </button>
          {next ? (
            <Link to={next.path} className="lab-nav-btn next">
              <span>
                <small>下一课</small>
                {next.title}
              </span>
              <ArrowRight size={16} />
            </Link>
          ) : (
            <span />
          )}
        </div>
        <button className="btn btn-sm lab-back-all" onClick={() => navigate('/learn')}>
          <RotateCcw size={14} />
          返回学习路径
        </button>
      </section>
    </div>
  )
}

function QuizSection({
  quiz,
  onAnswer
}: {
  quiz: { q: string; options: string[]; answer: number; explain: string }[]
  onAnswer: (ok: boolean) => void
}) {
  const [current, setCurrent] = useState(0)
  const [picked, setPicked] = useState<number | null>(null)

  const q = quiz[current]
  const answered = picked !== null

  const pick = (i: number) => {
    if (answered) return
    setPicked(i)
    onAnswer(i === q.answer)
  }

  const next = () => {
    setPicked(null)
    setCurrent((c: number) => (c + 1) % quiz.length)
  }

  return (
    <section className="section lab-quiz">
      <h3 className="section-title">
        <Target size={18} />
        随堂自测（{current + 1}/{quiz.length}）
      </h3>
      <AnimatePresence mode="wait">
        <motion.div
          key={current}
          initial={{ opacity: 0, x: 24 }}
          animate={{ opacity: 1, x: 0 }}
          exit={{ opacity: 0, x: -24 }}
          transition={{ duration: 0.25 }}
        >
          <p className="quiz-q">{q.q}</p>
          <div className="quiz-options">
            {q.options.map((opt, i) => {
              const isRight = i === q.answer
              const isPicked = picked === i
              let cls = 'quiz-option'
              if (answered && isRight) cls += ' right'
              if (answered && isPicked && !isRight) cls += ' wrong'
              return (
                <button key={opt} className={cls} onClick={() => pick(i)}>
                  {answered && isRight && <CheckCircle2 size={16} />}
                  {answered && isPicked && !isRight && <XCircle size={16} />}
                  <span>{opt}</span>
                </button>
              )
            })}
          </div>
          {answered && (
            <motion.div
              className={`quiz-explain ${picked === q.answer ? 'ok' : 'no'}`}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
            >
              {picked === q.answer ? '✅ 答对了！' : '❌ 再想想～'} {q.explain}
            </motion.div>
          )}
          <button className="btn btn-sm quiz-next" onClick={next}>
            {current === quiz.length - 1 ? '重新开始' : '下一题'}
            <ArrowRight size={14} />
          </button>
        </motion.div>
      </AnimatePresence>
    </section>
  )
}
