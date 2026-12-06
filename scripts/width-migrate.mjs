import fs from 'fs'
import path from 'path'

const root = path.resolve('src')

// 页面根容器宽度 -> 变量（comfortable 保持原值，full 由 [data-width='full'] 覆盖）
const pageRoots = [
  ['.lab-page {', '1080px'],
  ['.learn-page {', '1180px'],
  ['.fiber-page {', '1100px'],
  ['.dhcp-page {', '1600px'],
  ['.fiber-cables-page {', '1100px'],
  ['.mpls-basics-page {', '1100px'],
  ['.mpls-page {', '1100px'],
  ['.network-devices-page {', '1100px'],
  ['.network-tech-page {', '1100px'],
  ['.network-tools-page {', '1100px'],
  ['.routing-switch-page {', '1100px'],
  ['.sdn-page {', '1100px'],
  ['.subnet-mask-page {', '1600px'],
  ['.vendor-page {', '1100px'],
  ['.wlan-page {', '1100px'],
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
  for (const [sel, w] of pageRoots) {
    const re = new RegExp(`(${sel.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')})([^}]*)max-width:\\s*${w};`)
    css = css.replace(re, `$1$2max-width: var(--page-max, ${w});`)
  }
  if (css !== orig) {
    fs.writeFileSync(file, css)
    console.log('updated', path.relative(process.cwd(), file))
  }
}
