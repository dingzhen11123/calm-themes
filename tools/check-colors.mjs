// 检查全部配色：有 "Desktop won't paint" 的行就失败（桌面端会整套不画）。
// 用法：在 calm-themes 目录里运行 node tools/check-colors.mjs （需要 Node 23.6+，能直接读 .ts）
import { THEMES } from '../hooks/palettes.ts'

let failed = false
for (const t of THEMES) {
  const blocking = t.problems.filter(p => p.startsWith("Desktop won't paint"))
  const text = t.problems.filter(p => /^text-(primary|secondary|muted) on surface/.test(p))
  console.log(`${t.id.padEnd(8)} 提醒 ${String(t.problems.length).padStart(3)} 条 · 阻止绘制 ${blocking.length} 条 · 正文对比度 ${text.length} 条`)
  for (const line of [...blocking, ...text]) console.log('   ' + line)
  if (blocking.length) failed = true
}
process.exit(failed ? 1 : 0)
