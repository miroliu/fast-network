import fs from 'fs'
import path from 'path'

const root = path.resolve('src')

// 半透明白底（叠在渐变页面上） -> 主题变量
const rules = [
  ['background: rgba(255, 255, 255, 0.96);', 'background: var(--overlay-96);'],
  ['background: rgba(255, 255, 255, 0.95);', 'background: var(--overlay-95);'],
  ['background: rgba(255, 255, 255, 0.9);', 'background: var(--overlay-90);'],
  ['background: rgba(255, 255, 255, 0.8);', 'background: var(--overlay-80);'],
  ['background: rgba(255, 255, 255, 0.5);', 'background: var(--overlay-50);'],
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
