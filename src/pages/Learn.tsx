import { Link } from 'react-router-dom'
import { motion } from 'framer-motion'
import { useState } from 'react'
import {
  GraduationCap, Flame, CheckCircle2, Circle, Play, Trophy, Target, Sparkles
} from 'lucide-react'
import { curriculum, levelMeta, allLessons, totalUniqueLessons } from '../data/curriculum'
import { enterpriseTrack, tierMeta } from '../data/enterprise'
import { useProgress } from '../hooks/useProgress'
import { useReveal } from '../hooks/useReveal'
import './Learn.css'

export default function Learn() {
  const { state, toggleDone, isDone } = useProgress()
  const [activeLevel, setActiveLevel] = useState<string>('all')
  const { ref, visible } = useReveal()

  const showBase = activeLevel === 'all' || activeLevel === 'beginner' || activeLevel === 'intermediate' || activeLevel === 'advanced'
  const showEnterprise = activeLevel === 'all' || activeLevel === 'enterprise'
  const filtered = curriculum.filter((l) => activeLevel === 'all' || l.id === activeLevel)
  const percent = Math.round((state.completed.length / totalUniqueLessons) * 100)

  /**
   * 企业级课程里有一部分内容与中/高级课程共用同一页面。
   * 渲染时过滤掉已在前面出现过的，避免学习路径里出现重复条目。
   */
  const basePaths = new Set(
    curriculum
      .flatMap((l) => l.chapters.flatMap((c) => c.lessons.map((ls) => ls.path)))
  )
  const enterpriseChapters = enterpriseTrack.chapters.map((c) => ({
    ...c,
    lessons: c.lessons.filter((ls) => !basePaths.has(ls.path))
  }))

  return (
    <div className="learn-page">
      <section className="learn-hero">
        <div className="learn-hero-text">
          <span className="badge badge-blue">
            <GraduationCap size={14} /> 完整学习路径
          </span>
          <h1>从零到精通的三级网络课</h1>
          <p>
            把零散的知识串成一条线：<b>初级</b>建立直觉 → <b>中级</b>会配会排障 → <b>高级</b>面向生产。
            每一课都配了<b>可交互的动画实验</b>，不用背命令，先看动画就懂。
          </p>
          <div className="learn-hero-stats">
            <div className="lstat">
              <b>{allLessons.length}</b>
              <span>课时</span>
            </div>
            <div className="lstat">
              <b>{allLessons.filter((l) => l.lab).length}</b>
              <span>动画实验</span>
            </div>
            <div className="lstat">
              <b>{state.completed.length}</b>
              <span>已完成</span>
            </div>
            <div className="lstat">
              <b>{percent}%</b>
              <span>总进度</span>
            </div>
          </div>
        </div>
        <div className="learn-ring-wrap">
          <svg viewBox="0 0 120 120" className="learn-ring">
            <circle cx="60" cy="60" r="52" fill="none" stroke="var(--border)" strokeWidth="10" />
            <motion.circle
              cx="60"
              cy="60"
              r="52"
              fill="none"
              stroke="url(#learnGrad)"
              strokeWidth="10"
              strokeLinecap="round"
              transform="rotate(-90 60 60)"
              strokeDasharray={2 * Math.PI * 52}
              initial={{ strokeDashoffset: 2 * Math.PI * 52 }}
              animate={{ strokeDashoffset: 2 * Math.PI * 52 * (1 - percent / 100) }}
              transition={{ duration: 1, ease: 'easeOut' }}
            />
            <defs>
              <linearGradient id="learnGrad" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor="#10b981" />
                <stop offset="50%" stopColor="#3b82f6" />
                <stop offset="100%" stopColor="#ef4444" />
              </linearGradient>
            </defs>
            <text x="60" y="58" textAnchor="middle" className="learn-ring-num">
              {percent}%
            </text>
            <text x="60" y="76" textAnchor="middle" className="learn-ring-label">
              学习进度
            </text>
          </svg>
        </div>
      </section>

      {state.lastVisited && (
        <div className="learn-continue">
          <Play size={16} />
          <span>上次学到：</span>
          <b>
            {allLessons.find((l) => l.id === state.lastVisited)?.title || '未知'}
          </b>
          <Link
            to={allLessons.find((l) => l.id === state.lastVisited)?.path || '/'}
            className="btn btn-sm btn-primary"
          >
            继续学习
          </Link>
        </div>
      )}

      <div className="learn-filter">
        <button className={`btn ${activeLevel === 'all' ? 'btn-primary' : ''}`} onClick={() => setActiveLevel('all')}>
          全部
        </button>
        {curriculum.map((l) => (
          <button
            key={l.id}
            className={`btn ${activeLevel === l.id ? 'btn-primary' : ''}`}
            onClick={() => setActiveLevel(l.id)}
            style={
              activeLevel === l.id
                ? { background: l.color, borderColor: l.color }
                : { color: l.color, borderColor: `${l.color}55` }
            }
          >
            {levelMeta[l.id].icon} {l.title}
          </button>
        ))}
        <button
          className={`btn ${activeLevel === 'enterprise' ? 'btn-primary' : ''}`}
          onClick={() => setActiveLevel('enterprise')}
          style={
            activeLevel === 'enterprise'
              ? { background: enterpriseTrack.color, borderColor: enterpriseTrack.color }
              : { color: enterpriseTrack.color, borderColor: `${enterpriseTrack.color}55` }
          }
        >
          🏢 企业级
        </button>
      </div>

      <div ref={ref} className={`learn-body reveal ${visible ? 'visible' : ''}`}>
        {showBase &&
          filtered.map((level) => {
          const levelLessons = level.chapters.flatMap((c) => c.lessons)
          const doneCount = levelLessons.filter((l) => isDone(l.path)).length
          const levelPercent = Math.round((doneCount / levelLessons.length) * 100)
          return (
            <section key={level.id} className="learn-level">
              <header className="learn-level-head" style={{ borderColor: level.color }}>
                <div className="lll-icon" style={{ background: `${level.color}1f`, color: level.color }}>
                  {levelMeta[level.id].icon}
                </div>
                <div className="lll-main">
                  <h2 style={{ color: level.color }}>{level.title}</h2>
                  <p className="lll-sub">{level.subtitle}</p>
                  <p className="lll-goal">
                    <Target size={14} /> {level.goal}
                  </p>
                </div>
                <div className="lll-progress">
                  <div className="lll-bar">
                    <motion.div
                      className="lll-bar-fill"
                      style={{ background: level.color }}
                      initial={{ width: 0 }}
                      animate={{ width: `${levelPercent}%` }}
                      transition={{ duration: 0.8 }}
                    />
                  </div>
                  <span>
                    {doneCount} / {levelLessons.length}
                  </span>
                </div>
              </header>

              {level.chapters.map((chapter) => (
                <div key={chapter.id} className="learn-chapter">
                  <div className="learn-chapter-title">
                    <span className="lct-icon">{chapter.icon}</span>
                    <h3>{chapter.title}</h3>
                    <span className="lct-desc">{chapter.desc}</span>
                  </div>
                  <div className="learn-lesson-grid">
                    {chapter.lessons.map((lesson, i) => {
                      const done = isDone(lesson.path)
                      return (
                        <motion.div
                          key={lesson.id}
                          className={`learn-lesson ${done ? 'done' : ''} ${lesson.lab ? 'is-lab' : ''}`}
                          initial={{ opacity: 0, y: 14 }}
                          animate={{ opacity: 1, y: 0 }}
                          transition={{ delay: i * 0.04 }}
                        >
                          <button
                            className="ll-check"
                            onClick={() => toggleDone(lesson.path)}
                            title={done ? '取消完成' : '标记完成'}
                          >
                            {done ? <CheckCircle2 size={20} color="var(--success)" /> : <Circle size={20} color="var(--border-strong)" />}
                          </button>
                          <Link to={lesson.path} className="ll-body">
                            <div className="ll-title-row">
                              <h4>{lesson.title}</h4>
                              {lesson.lab && (
                                <span className="badge badge-purple">
                                  <Sparkles size={12} /> 动画实验
                                </span>
                              )}
                            </div>
                            <p>{lesson.summary}</p>
                            <div className="ll-meta">
                              {lesson.minutes && <span>⏱ {lesson.minutes} 分钟</span>}
                              {lesson.lab && <span className="ll-lab">动手操作</span>}
                            </div>
                          </Link>
                        </motion.div>
                      )
                    })}
                  </div>
                </div>
              ))}
            </section>
          )
          })}

        {showEnterprise && (
          <section className="learn-level">
            <header className="learn-level-head" style={{ borderColor: enterpriseTrack.color }}>
              <div className="lll-icon" style={{ background: `${enterpriseTrack.color}1f`, color: enterpriseTrack.color }}>
                🏢
              </div>
              <div className="lll-main">
                <h2 style={{ color: enterpriseTrack.color }}>🏢 {enterpriseTrack.title}技术知识点</h2>
                <p className="lll-sub">{enterpriseTrack.subtitle}</p>
                <p className="lll-goal">
                  <Target size={14} /> {enterpriseTrack.goal}
                </p>
              </div>
              <div className="lll-progress">
                <div className="lll-bar">
                  <motion.div
                    className="lll-bar-fill"
                    style={{ background: enterpriseTrack.color }}
                    initial={{ width: 0 }}
                    animate={{
                      width: `${Math.round(
                        (enterpriseChapters
                          .flatMap((c) => c.lessons)
                          .filter((l) => isDone(l.path)).length /
                          enterpriseChapters.flatMap((c) => c.lessons).length) *
                          100
                      )}%`
                    }}
                    transition={{ duration: 0.8 }}
                  />
                </div>
                <span>
                  {enterpriseChapters.flatMap((c) => c.lessons).filter((l) => isDone(l.path)).length} /{' '}
                  {enterpriseChapters.flatMap((c) => c.lessons).length}
                </span>
              </div>
            </header>

            {(['base', 'practice', 'emerging'] as const).map((tier) => {
              const chapters = enterpriseChapters.filter((c) => c.tier === tier)
              if (!chapters.length) return null
              const meta = tierMeta[tier]
              return (
                <div key={tier} className="learn-tier">
                  <div className="learn-tier-head" style={{ borderColor: meta.color }}>
                    <span className="lct-icon" style={{ background: `${meta.color}1f`, color: meta.color }}>
                      {tier === 'base' ? '🧱' : tier === 'practice' ? '⚙️' : '🚀'}
                    </span>
                    <h3 style={{ color: meta.color }}>{meta.title}</h3>
                    <span className="lct-desc">{meta.desc}</span>
                  </div>

                  {chapters.map((chapter) => (
                    <div key={chapter.id} className="learn-chapter">
                      <div className="learn-chapter-title">
                        <span className="lct-icon">{chapter.icon}</span>
                        <h3>{chapter.title}</h3>
                        <span className="lct-desc">{chapter.desc}</span>
                      </div>
                      <div className="learn-lesson-grid">
                        {chapter.lessons.map((lesson, i) => {
                          const done = isDone(lesson.path)
                          return (
                            <motion.div
                              key={lesson.id}
                              className={`learn-lesson ${done ? 'done' : ''} ${lesson.lab ? 'is-lab' : ''}`}
                              initial={{ opacity: 0, y: 14 }}
                              animate={{ opacity: 1, y: 0 }}
                              transition={{ delay: i * 0.04 }}
                            >
                              <button
                                className="ll-check"
                                onClick={() => toggleDone(lesson.path)}
                                title={done ? '取消完成' : '标记完成'}
                              >
                                {done ? (
                                  <CheckCircle2 size={20} color="var(--success)" />
                                ) : (
                                  <Circle size={20} color="var(--border-strong)" />
                                )}
                              </button>
                              <Link to={lesson.path} className="ll-body">
                                <div className="ll-title-row">
                                  <h4>{lesson.title}</h4>
                                  {lesson.lab && (
                                    <span className="badge badge-purple">
                                      <Sparkles size={12} /> 动画实验
                                    </span>
                                  )}
                                </div>
                                <p>{lesson.summary}</p>
                                <div className="ll-meta">
                                  {lesson.minutes && <span>⏱ {lesson.minutes} 分钟</span>}
                                  {lesson.lab && <span className="ll-lab">动手操作</span>}
                                </div>
                              </Link>
                            </motion.div>
                          )
                        })}
                      </div>
                    </div>
                  ))}
                </div>
              )
            })}
          </section>
        )}
      </div>

      <section className="learn-cta">
        <Flame size={22} />
        <div>
          <h3>学习建议</h3>
          <p>
            动画实验课建议动手点一遍再看文字页；遇到不懂的名词先跳过去，做完实验回来再看会轻松很多。
            每课底部的「随堂自测」能帮你确认真的懂了。
          </p>
        </div>
        <Trophy size={22} className="learn-cta-icon2" />
      </section>
    </div>
  )
}
