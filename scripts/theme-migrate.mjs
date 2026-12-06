import fs from 'fs'
import path from 'path'

const root = path.resolve('src')

// 背景 / 边框 / 文本 颜色映射到主题变量
const map = {
  // 卡片表面
  'background: #fff;': 'background: var(--card-bg);',
  'background: #ffffff;': 'background: var(--card-bg);',
  'background: white;': 'background: var(--card-bg);',
  'background: #f8fafc;': 'background: var(--bg-panel);',
  'background: #f9fafb;': 'background: var(--bg-panel);',
  'background: #f5f7fa;': 'background: var(--bg-panel);',
  'background: #f1f5f9;': 'background: var(--bg-soft);',
  'background: #f3f4f6;': 'background: var(--bg-soft);',
  'background: #f5f5f5;': 'background: var(--bg-soft);',
  'background: #e2e8f0;': 'background: var(--border-strong);',
  'background: #e5e7eb;': 'background: var(--border-strong);',
  'background: #cbd5e1;': 'background: var(--border-strong);',
  'background: #475569;': 'background: var(--text-strong);',

  // 边框
  'border: 1px solid #e2e8f0;': 'border: 1px solid var(--border);',
  'border: 1px solid #e5e7eb;': 'border: 1px solid var(--border);',
  'border: 1px solid #cbd5e1;': 'border: 1px solid var(--border-strong);',
  'border-top: 1px solid #e2e8f0;': 'border-top: 1px solid var(--border);',
  'border-bottom: 1px solid #e2e8f0;': 'border-bottom: 1px solid var(--border);',
  'border-bottom: 2px solid #e2e8f0;': 'border-bottom: 2px solid var(--border);',
  'border-right: 1px solid #e2e8f0;': 'border-right: 1px solid var(--border);',
  'border-left: 1px solid #e2e8f0;': 'border-left: 1px solid var(--border);',
  'border: 2px solid #e2e8f0;': 'border: 2px solid var(--border);',
  'border: 1px solid #d1d5db;': 'border: 1px solid var(--border);',

  // 文本
  'color: #1f2937;': 'color: var(--text);',
  'color: #1e293b;': 'color: var(--text);',
  'color: #475569;': 'color: var(--text-strong);',
  'color: #334155;': 'color: var(--text-strong);',
  'color: #64748b;': 'color: var(--text-light);',
  'color: #6b7280;': 'color: var(--text-light);',
  'color: #94a3b8;': 'color: var(--text-lighter);',
  'color: #333;': 'color: var(--text);',
  'color: #666;': 'color: var(--text-light);',
  'color: #555;': 'color: var(--text-light);',
  'color: #888;': 'color: var(--text-lighter);',
  'color: #999;': 'color: var(--text-lighter);',
  'color: #ccc;': 'color: var(--border-strong);',
  'color: #1d4ed8;': 'color: var(--primary-text);',
  'color: #2563eb;': 'color: var(--primary-text);',
  'color: #4338ca;': 'color: var(--indigo-text);',
  'color: #3730a3;': 'color: var(--indigo-text);',
  'color: #4f46e5;': 'color: var(--indigo-text);',
  'color: #312e81;': 'color: var(--indigo-text);',
  'color: #6d28d9;': 'color: var(--secondary-text);',
  'color: #7c3aed;': 'color: var(--secondary-text);',
  'color: #047857;': 'color: var(--success-text);',
  'color: #065f46;': 'color: var(--success-text-strong);',
  'color: #059669;': 'color: var(--success-text);',
  'color: #b91c1c;': 'color: var(--danger-text);',
  'color: #991b1b;': 'color: var(--danger-text-strong);',
  'color: #dc2626;': 'color: var(--danger-text);',
  'color: #92400e;': 'color: var(--warning-text);',
  'color: #b45309;': 'color: var(--warning-text);',
  'color: #9a3412;': 'color: var(--warning-text);',
  'color: #0f766e;': 'color: var(--info-text);',
  'color: #0f172a;': 'color: var(--text);',
}

// 浅色语义背景 -> 主题变量
const softMap = {
  'background: #eef2ff;': 'background: var(--indigo-soft);',
  'background: #e0e7ff;': 'background: var(--indigo-soft);',
  'background: #e2e7ff;': 'background: var(--indigo-soft);',
  'background: #f0f4ff;': 'background: var(--indigo-soft);',
  'background: #f0f9ff;': 'background: var(--info-soft);',
  'background: #ecfdf5;': 'background: var(--success-light);',
  'background: #f0fdf4;': 'background: var(--success-light);',
  'background: #d1fae5;': 'background: var(--success-light);',
  'background: #a7f3d0;': 'background: var(--success-light);',
  'background: #d1fae5;': 'background: var(--success-light);',
  'background: #fee2e2;': 'background: var(--danger-light);',
  'background: #fef3c7;': 'background: var(--warning-light);',
  'background: #fff7ed;': 'background: var(--warning-light);',
  'background: #fed7aa;': 'background: var(--warning-soft);',
  'background: #dbeafe;': 'background: var(--primary-light);',
  'background: #bfdbfe;': 'background: var(--primary-light);',
  'background: #c7d2fe;': 'background: var(--primary-light);',
  'background: #ede9fe;': 'background: var(--secondary-light);',
  'background: #e5e7eb;': 'background: var(--bg-soft);',
  'background: #f4f4f5;': 'background: var(--bg-soft);',
  'background: #fafafa;': 'background: var(--bg-panel);',
  'background: #cbd5f5;': 'background: var(--primary-light);',
}

function walk(dir, out = []) {
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    const p = path.join(dir, e.name)
    if (e.isDirectory()) walk(p, out)
    else if (e.name.endsWith('.css')) out.push(p)
  }
  return out
}

let changed = 0
for (const file of walk(root)) {
  let css = fs.readFileSync(file, 'utf8')
  const orig = css
  for (const [k, v] of Object.entries({ ...map, ...softMap })) {
    css = css.split(k).join(v)
  }
  if (css !== orig) {
    fs.writeFileSync(file, css)
    changed++
    console.log('updated', path.relative(process.cwd(), file))
  }
}
console.log('done, files changed:', changed)
