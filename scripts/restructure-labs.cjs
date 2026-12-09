// 把实验页的「画布 + lab-2col」结构统一改为「lab-stage（画布 | 说明侧栏）」
const fs = require('fs')
const path = require('path')

const dir = path.join(__dirname, '../src/pages/lab')

// 匹配任意 <div ...> 开标签
const DIV_OPEN = /<div\b[^>]*>/g
const DIV_CLOSE = /<\/div>/g

/** 从 idx 开始，找到与该 <div> 匹配的 </div> 结束位置 */
function matchDiv(src, idx) {
  DIV_OPEN.lastIndex = idx
  DIV_CLOSE.lastIndex = idx
  let depth = 0
  let i = idx
  while (i < src.length) {
    DIV_OPEN.lastIndex = i
    DIV_CLOSE.lastIndex = i
    const o = DIV_OPEN.exec(src)
    const c = DIV_CLOSE.exec(src)
    if (!c) return -1
    if (o && o.index < c.index) {
      depth++
      i = o.index + o[0].length
    } else {
      depth--
      i = c.index + c[0].length
      if (depth === 0) return i
    }
  }
  return -1
}

function indentOf(src, idx) {
  const lineStart = src.lastIndexOf('\n', idx) + 1
  const m = src.slice(lineStart).match(/^\s*/)
  return m ? m[0] : ''
}

/** 把 block 重新缩进到指定前缀（相对最小缩进计算） */
function reindent(block, prefix) {
  const lines = block.split('\n')
  let common = null
  for (const l of lines) {
    if (!l.trim()) continue
    const ind = l.match(/^\s*/)[0].length
    if (common === null || ind < common) common = ind
  }
  if (common === null) common = 0
  return lines
    .map((l) => (l.trim() ? ' '.repeat(prefix.length + l.match(/^\s*/)[0].length - common) + l.trim() : l))
    .join('\n')
}

const files = fs.readdirSync(dir).filter((f) => f.endsWith('.tsx'))

for (const f of files) {
  const fp = path.join(dir, f)
  let src = fs.readFileSync(fp, 'utf8')
  const original = src

  const canvasIdx = src.indexOf('<NetworkCanvas')
  if (canvasIdx < 0) {
    console.log(`skip (no canvas): ${f}`)
    continue
  }

  // 找 canvas 之后最近的 <div className="lab-2col" ...>
  const colRe = /<div className="lab-2col"[^>]*>/g
  colRe.lastIndex = canvasIdx
  const m = colRe.exec(src)
  if (!m) {
    console.log(`skip (no lab-2col after canvas): ${f}`)
    continue
  }

  const colStart = m.index
  const colEnd = matchDiv(src, colStart)
  if (colEnd < 0) {
    console.log(`skip (unbalanced): ${f}`)
    continue
  }

  const baseIndent = indentOf(src, canvasIdx)
  const canvasEnd = matchDiv(src, canvasIdx)
  const canvasBlock = src.slice(canvasIdx, canvasEnd)

  const colInner = src.slice(colStart + m[0].length, colEnd - '</div>'.length)

  // 第一列：colInner 中第一个 <div ...> 块
  const firstOpenRe = /<div\b[^>]*>/g
  firstOpenRe.lastIndex = 0
  const firstMatch = firstOpenRe.exec(colInner)
  if (!firstMatch) {
    console.log(`skip (no col1): ${f}`)
    continue
  }
  const firstDivIdx = firstMatch.index
  const firstDivEnd = matchDiv(colInner, firstDivIdx)
  const col1 = colInner.slice(firstDivIdx, firstDivEnd)

  const rest = colInner.slice(firstDivEnd)
  const secondOpenRe = /<div\b[^>]*>/g
  secondOpenRe.lastIndex = 0
  const secondMatch = secondOpenRe.exec(rest)
  if (!secondMatch) {
    console.log(`skip (no col2): ${f}`)
    continue
  }
  const secondDivIdx = secondMatch.index
  const secondDivEnd = matchDiv(rest, secondDivIdx)
  const col2 = rest.slice(secondDivIdx, secondDivEnd)

  const sidePrefix = baseIndent + '    '

  const newBlock =
    `${baseIndent}<div className="lab-stage">\n` +
    `${baseIndent}  <div className="lab-stage-canvas">\n` +
    reindent(canvasBlock, baseIndent + '    ') +
    `\n${baseIndent}  </div>\n\n` +
    `${baseIndent}  <div className="lab-stage-side">\n` +
    reindent(col1, sidePrefix) +
    `\n\n` +
    reindent(col2, sidePrefix) +
    `\n${baseIndent}  </div>\n` +
    `${baseIndent}</div>`

  src = src.slice(0, canvasIdx) + newBlock + src.slice(colEnd)

  if (src !== original) {
    fs.writeFileSync(fp, src, 'utf8')
    console.log(`updated: ${f}`)
  }
}
