import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { CheckCircle, XCircle, RotateCcw } from 'lucide-react'
import './Quiz.css'

interface Question {
  id: number
  question: string
  options: string[]
  correct: number
  explanation: string
}

const questions: Question[] = [
  {
    id: 1,
    question: 'OSI模型中，哪一层负责路由选择和数据包转发？',
    options: ['应用层', '传输层', '网络层', '数据链路层'],
    correct: 2,
    explanation: '网络层（第3层）负责路由选择和数据包转发，实现不同网络间的通信。'
  },
  {
    id: 2,
    question: 'TCP和UDP的主要区别是什么？',
    options: [
      'TCP是无连接的，UDP是面向连接的',
      'TCP是可靠的，UDP是不可靠的',
      'TCP只用于Web，UDP只用于游戏',
      'TCP速度更快，UDP更慢'
    ],
    correct: 1,
    explanation: 'TCP是面向连接的可靠传输协议，而UDP是无连接的不可靠传输协议。'
  },
  {
    id: 3,
    question: 'HTTP默认使用的端口号是？',
    options: ['21', '25', '80', '443'],
    correct: 2,
    explanation: 'HTTP默认使用端口80，HTTPS使用端口443。'
  },
  {
    id: 4,
    question: 'TCP/IP协议栈中，应用层对应OSI模型的哪几层？',
    options: [
      '仅应用层',
      '应用层和表示层',
      '应用层、表示层和会话层',
      '应用层、表示层、会话层和传输层'
    ],
    correct: 2,
    explanation: 'TCP/IP的应用层对应OSI模型的应用层、表示层和会话层三层。'
  },
  {
    id: 5,
    question: 'DNS的主要功能是什么？',
    options: [
      '文件传输',
      '域名解析',
      '邮件发送',
      '网页浏览'
    ],
    correct: 1,
    explanation: 'DNS（域名系统）的主要功能是将域名转换为IP地址。'
  },
  {
    id: 6,
    question: '在星型拓扑中，如果中心节点故障，会发生什么？',
    options: [
      '只有部分节点受影响',
      '整个网络无法通信',
      '网络自动切换到备用路径',
      '没有任何影响'
    ],
    correct: 1,
    explanation: '在星型拓扑中，所有设备都连接到中心节点，中心节点故障会导致整个网络无法通信。'
  },
  {
    id: 7,
    question: '数据包在传输过程中，从应用层到物理层的过程称为？',
    options: ['解封装', '封装', '路由', '转发'],
    correct: 1,
    explanation: '数据从应用层向下传输时，每层都会添加头部信息，这个过程称为封装。'
  },
  {
    id: 8,
    question: 'IPv4地址有多少位？',
    options: ['16位', '32位', '64位', '128位'],
    correct: 1,
    explanation: 'IPv4地址是32位的，通常用点分十进制表示，如192.168.1.1。'
  },
  {
    id: 9,
    question: 'HTTPS相比HTTP的主要优势是？',
    options: [
      '速度更快',
      '数据加密传输',
      '支持更多协议',
      '占用更少带宽'
    ],
    correct: 1,
    explanation: 'HTTPS使用TLS/SSL加密，确保数据传输的安全性。'
  },
  {
    id: 10,
    question: 'UDP协议适用于以下哪种场景？',
    options: [
      '文件传输',
      '实时视频流',
      '网页浏览',
      '邮件发送'
    ],
    correct: 1,
    explanation: 'UDP的低延迟特性使其适合实时应用，如视频流和在线游戏。'
  }
]

export default function Quiz() {
  const [currentQuestion, setCurrentQuestion] = useState(0)
  const [selectedAnswer, setSelectedAnswer] = useState<number | null>(null)
  const [showResult, setShowResult] = useState(false)
  const [score, setScore] = useState(0)
  const [answered, setAnswered] = useState<boolean[]>(new Array(questions.length).fill(false))
  const [userAnswers, setUserAnswers] = useState<number[]>(new Array(questions.length).fill(-1))

  const handleAnswer = (index: number) => {
    if (showResult) return
    setSelectedAnswer(index)
  }

  const submitAnswer = () => {
    if (selectedAnswer === null) return

    const isCorrect = selectedAnswer === questions[currentQuestion].correct
    if (isCorrect) {
      setScore(score + 1)
    }

    const newAnswered = [...answered]
    newAnswered[currentQuestion] = true
    setAnswered(newAnswered)

    const newUserAnswers = [...userAnswers]
    newUserAnswers[currentQuestion] = selectedAnswer
    setUserAnswers(newUserAnswers)

    setShowResult(true)
  }

  const nextQuestion = () => {
    if (currentQuestion < questions.length - 1) {
      setCurrentQuestion(currentQuestion + 1)
      setSelectedAnswer(null)
      setShowResult(false)
    }
  }

  const resetQuiz = () => {
    setCurrentQuestion(0)
    setSelectedAnswer(null)
    setShowResult(false)
    setScore(0)
    setAnswered(new Array(questions.length).fill(false))
    setUserAnswers(new Array(questions.length).fill(-1))
  }

  const goToQuestion = (index: number) => {
    setCurrentQuestion(index)
    setSelectedAnswer(userAnswers[index] >= 0 ? userAnswers[index] : null)
    setShowResult(answered[index])
  }

  const currentQ = questions[currentQuestion]
  const progress = ((currentQuestion + 1) / questions.length) * 100
  const isLastQuestion = currentQuestion === questions.length - 1

  return (
    <div className="quiz-page">
      <div className="page-header">
        <h1>网络知识测验</h1>
        <p>测试你对网络知识的掌握程度</p>
      </div>

      <div className="quiz-container">
        <div className="quiz-progress">
          <div className="progress-bar">
            <div className="progress-fill" style={{ width: `${progress}%` }}></div>
          </div>
          <div className="progress-text">
            题目 {currentQuestion + 1} / {questions.length}
          </div>
        </div>

        <div className="question-card">
          <div className="question-number">问题 {currentQuestion + 1}</div>
          <h2 className="question-text">{currentQ.question}</h2>

          <div className="options">
            {currentQ.options.map((option, index) => {
              const isSelected = selectedAnswer === index
              const isCorrect = index === currentQ.correct
              const showCorrect = showResult && isCorrect
              const showWrong = showResult && isSelected && !isCorrect

              return (
                <motion.button
                  key={index}
                  className={`option ${isSelected ? 'selected' : ''} ${showCorrect ? 'correct' : ''} ${showWrong ? 'wrong' : ''}`}
                  onClick={() => handleAnswer(index)}
                  disabled={showResult}
                  whileHover={!showResult ? { scale: 1.02 } : {}}
                  whileTap={!showResult ? { scale: 0.98 } : {}}
                >
                  <span className="option-letter">{String.fromCharCode(65 + index)}</span>
                  <span className="option-text">{option}</span>
                  {showCorrect && <CheckCircle className="option-icon" />}
                  {showWrong && <XCircle className="option-icon" />}
                </motion.button>
              )
            })}
          </div>

          <AnimatePresence>
            {showResult && (
              <motion.div
                className="explanation-box"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: 10 }}
              >
                <h4>解析</h4>
                <p>{currentQ.explanation}</p>
              </motion.div>
            )}
          </AnimatePresence>

          <div className="quiz-actions">
            {!showResult ? (
              <button
                className="submit-btn"
                onClick={submitAnswer}
                disabled={selectedAnswer === null}
              >
                提交答案
              </button>
            ) : (
              <button className="next-btn" onClick={isLastQuestion ? resetQuiz : nextQuestion}>
                {isLastQuestion ? (
                  <>
                    <RotateCcw size={18} />
                    重新开始
                  </>
                ) : (
                  '下一题'
                )}
              </button>
            )}
          </div>
        </div>

        <div className="question-nav">
          <h3>题目导航</h3>
          <div className="nav-buttons">
            {questions.map((_, index) => (
              <button
                key={index}
                className={`nav-btn ${index === currentQuestion ? 'active' : ''} ${answered[index] ? 'answered' : ''}`}
                onClick={() => goToQuestion(index)}
              >
                {index + 1}
              </button>
            ))}
          </div>
        </div>

        {answered.every(a => a) && (
          <motion.div
            className="score-card"
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
          >
            <h2>测验完成！</h2>
            <div className="score-circle">
              <div className="score-number">{score}</div>
              <div className="score-total">/ {questions.length}</div>
            </div>
            <div className="score-percentage">
              {Math.round((score / questions.length) * 100)}%
            </div>
            <p className="score-message">
              {score === questions.length
                ? '太棒了！你完全掌握了网络知识！'
                : score >= questions.length * 0.7
                ? '很好！你对网络知识有很好的理解！'
                : '继续努力，多学习网络知识！'}
            </p>
            <button className="reset-btn" onClick={resetQuiz}>
              <RotateCcw size={18} />
              重新测验
            </button>
          </motion.div>
        )}
      </div>
    </div>
  )
}

