// 场景生成脚本共用的画布尺寸、随机数和 SVG 外壳；gen-scenes.mjs（护眼）和 mascot-scenes.mjs（吉祥物）都从这里取。

export const W = 1600
export const H = 1000
export const r1 = n => Math.round(n * 10) / 10

export function rng(seed) {
  let a = seed >>> 0
  return () => {
    a = (a + 0x6d2b79f5) >>> 0
    let t = a
    t = Math.imul(t ^ (t >>> 15), t | 1)
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61)
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

// veilAt：阅读纱从哪里开始淡入、到哪里完全淡出，按画布宽度的比例
export function shell({ light, dark, css, body, veilAt: [v0, v1, v2, v3] = ['.18', '.32', '.7', '.84'] }) {
  // 阅读纱：画面最上层、正文所在的中间一条，盖一层淡淡的底色，两侧画面保持浓郁
  const veil =
    `<defs><linearGradient id="veil" x1="0" y1="0" x2="1" y2="0">` +
    `<stop offset="${v0}" style="stop-color:var(--veil);stop-opacity:0"/><stop offset="${v1}" style="stop-color:var(--veil);stop-opacity:1"/>` +
    `<stop offset="${v2}" style="stop-color:var(--veil);stop-opacity:1"/><stop offset="${v3}" style="stop-color:var(--veil);stop-opacity:0"/></linearGradient></defs>` +
    `<rect width="${W}" height="${H}" fill="url(#veil)" style="opacity:var(--veil-a)"/>`
  const vars = o => Object.entries(o).map(([k, v]) => `--${k}:${v}`).join(';')
  return (
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" preserveAspectRatio="xMidYMid slice">` +
    `<style>svg{${vars(light)}}@media (prefers-color-scheme: dark){svg{${vars(dark)}}}` +
    `.a{transform-box:view-box}.fb{transform-box:fill-box}` +
    css +
    `.rm{display:none}@media (prefers-reduced-motion: reduce){*{animation:none!important}.smil{display:none}.rm{display:inline}}</style>` +
    body +
    veil +
    `</svg>`
  )
}

// stop 写法：颜色取 CSS 变量
export const stop = (o, v, a = 1) => `<stop offset="${o}" style="stop-color:var(--${v});stop-opacity:${a}"/>`
