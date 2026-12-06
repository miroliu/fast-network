import fs from 'fs'
import path from 'path'

const root = path.resolve('src')

// 语义化替换：文本色 / 边框色 / 强调色 -> 主题变量
const rules = [
  // 靛蓝强调（VLAN/STP 主色）
  ['color: #667eea;', 'color: var(--accent-indigo);'],
  ['color: #5568d3;', 'color: var(--accent-indigo-strong);'],
  ['border-color: #667eea;', 'border-color: var(--accent-indigo);'],
  ['border-color: #5568d3;', 'border-color: var(--accent-indigo-strong);'],
  ['color: #6366f1;', 'color: var(--accent-indigo);'],
  ['border-color: #6366f1;', 'border-color: var(--accent-indigo);'],
  ['border-color: #a5b4fc;', 'border-color: var(--accent-indigo-soft);'],
  ['border-color: #c7d2fe;', 'border-color: var(--accent-indigo-soft);'],
  ['background: #6366f1;', 'background: var(--accent-indigo);'],
  ['accent-color: #6366f1;', 'accent-color: var(--accent-indigo);'],

  // 深色文字（浅底上的高对比文本）-> 深色主题需提亮
  ['color: #1e1b4b;', 'color: var(--text-deep);'],
  ['color: #831843;', 'color: var(--text-pink-deep);'],
  ['color: #be185d;', 'color: var(--text-rose-deep);'],
  ['color: #9d174d;', 'color: var(--text-rose-deep);'],
  ['color: #be123c;', 'color: var(--text-rose-deep);'],
  ['color: #86198f;', 'color: var(--text-fuchsia-deep);'],

  // 强调文本
  ['color: #22d3ee;', 'color: var(--accent-cyan);'],
  ['border-color: #22d3ee;', 'border-color: var(--accent-cyan);'],
  ['border-color: #0ea5e9;', 'border-color: var(--accent-cyan);'],
  ['color: #0ea5e9;', 'color: var(--accent-cyan);'],
  ['border-color: #f97316;', 'border-color: var(--accent-orange);'],
  ['border-color: #22c55e;', 'border-color: var(--accent-green);'],
  ['border-color: #fb7185;', 'border-color: var(--accent-rose);'],
  ['border-color: #ec4899;', 'border-color: var(--accent-pink);'],
  ['border-color: #facc15;', 'border-color: var(--accent-amber);'],
  ['border-color: #bef264;', 'border-color: var(--accent-lime);'],

  // 徽标 / 图例色
  ['border-color: #3b82f6;', 'border-color: var(--primary);'],
  ['border-color: #10b981;', 'border-color: var(--success);'],
  ['border-color: #f59e0b;', 'border-color: var(--warning);'],
  ['border-color: #8b5cf6;', 'border-color: var(--secondary);'],
  ['border-color: #ef4444;', 'border-color: var(--danger);'],
  ['border-color: #6ee7b7;', 'border-color: var(--success);'],
  ['border-color: #f97316;', 'border-color: var(--accent-orange);'],
  ['color: #3b82f6;', 'color: var(--primary);'],
  ['color: #10b981;', 'color: var(--success);'],
  ['color: #f59e0b;', 'color: var(--warning);'],
  ['color: #8b5cf6;', 'color: var(--secondary);'],
  ['color: #ef4444;', 'color: var(--danger);'],
  ['color: #fbbf24;', 'color: var(--accent-amber);'],

  // 状态点 / 徽章底色
  ['background: #3b82f6;', 'background: var(--primary);'],
  ['background: #10b981;', 'background: var(--success);'],
  ['background: #f59e0b;', 'background: var(--warning);'],
  ['background: #2563eb;', 'background: var(--primary-dark);'],
  ['background: #667eea;', 'background: var(--accent-indigo);'],
  ['background: #5568d3;', 'background: var(--accent-indigo-strong);'],
  ['background: #ecfccb;', 'background: var(--accent-lime-soft);'],
]

function walk(dir, out = []) {
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    const p = path.join(dir, e.name)
    if (e.isDirectory()) walk(p, out)
    else if (e.name.endsWith('.css')) out.push(p)
  }
  return out
}

for (const file of walk(root)) {
  if (file.endsWith(path.join('src', 'index.css'))) continue
  let css = fs.readFileSync(file, 'utf8')
  const orig = css
  for (const [k, v] of rules) css = css.split(k).join(v)
  if (css !== orig) {
    fs.writeFileSync(file, css)
    console.log('updated', path.relative(process.cwd(), file))
  }
}
