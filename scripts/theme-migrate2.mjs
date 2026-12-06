import fs from 'fs'
import path from 'path'

const root = path.resolve('src')

const pairs = [
  ['border: 1px solid #cbd5f5;', 'border: 1px solid var(--border-strong);'],
  ['border: 1px solid var(--border, #cbd5f5);', 'border: 1px solid var(--border-strong);'],
  ['border: 1px dashed #cbd5f5;', 'border: 1px dashed var(--border-strong);'],
  ['border: 1px dashed #e5e7eb;', 'border: 1px dashed var(--border-strong);'],
  ['border-left: 3px solid #cbd5f5;', 'border-left: 3px solid var(--border-strong);'],
  ['border: 1px solid #e0e7ff;', 'border: 1px solid var(--indigo-soft);'],
  ['border: 1px solid #c7d2fe;', 'border: 1px solid var(--primary-light);'],
  ['border: 2px solid #e5e7eb;', 'border: 2px solid var(--border);'],
  ['border-bottom: 2px solid #e5e7eb;', 'border-bottom: 2px solid var(--border);'],
  ['border-top: 2px solid #e5e7eb;', 'border-top: 2px solid var(--border);'],
  ['border: 1px solid #a7f3d0;', 'border: 1px solid var(--success);'],
  ['border: 1px solid #bbf7d0;', 'border: 1px solid var(--success);'],
  ['border: 1px solid #fed7aa;', 'border: 1px solid var(--warning);'],
  ['border: 1px solid #f5d0fe;', 'border: 1px solid var(--secondary);'],
  ['background: #bbf7d0;', 'background: var(--success-light);'],
  ['background: #fff0f7;', 'background: var(--secondary-light);'],
  ['background: #fdf4ff;', 'background: var(--secondary-light);'],
  ['background: linear-gradient(135deg, #eef2ff, #fdf4ff);', 'background: linear-gradient(135deg, var(--indigo-soft), var(--secondary-light));'],
  ['background: linear-gradient(135deg, #f5f7fa 0%, #c3cfe2 100%);', 'background: linear-gradient(135deg, var(--bg-panel) 0%, var(--border-strong) 100%);'],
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
  let css = fs.readFileSync(file, 'utf8')
  const orig = css
  for (const [k, v] of pairs) css = css.split(k).join(v)
  if (css !== orig) {
    fs.writeFileSync(file, css)
    console.log('updated', path.relative(process.cwd(), file))
  }
}
