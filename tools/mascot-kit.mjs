// 像素画零件库：像素工具、小克（橙色小家伙）、云、星星、日月、地平线、整张场景的外壳。
// mascot-scenes.mjs（吉祥物）和 travel-scenes.mjs（环球旅行）共用。
//
// 像素画的做法：每个零件用整数网格描述（字符图或 raster 函数），合并成少量矩形路径，再整体放大。
// 动画都写成“静止时就在正确位置”，关键帧只在原位附近动，这样系统开启“减少动态效果”时画面仍然完整。
import { H, W, r1, rng, shell, stop } from './scene-lib.mjs'

// ───────────── 像素工具 ─────────────

// 颜色：写变量名（如 'c1'）取 CSS 变量，写 #rrggbb 就是固定色
export const paint = (c, more = '') => `style="fill:${c.startsWith('#') ? c : `var(--${c})`}${more && ';' + more}"`

/** 字符图 → 每种颜色一条路径；'.' 和空格是透明。横向连续、上下相同的格子合并成一个矩形 */
export function pix(rows, colors) {
  const d = {}
  const open = new Map()
  rows.forEach((row, y) => {
    const now = new Map()
    for (let x = 0; x < row.length; ) {
      const ch = row[x]
      let e = x + 1
      while (e < row.length && row[e] === ch) e++
      if (ch !== '.' && ch !== ' ') {
        const key = `${ch}|${x}|${e - x}`
        const from = open.get(key)
        now.set(key, from ?? y)
      }
      x = e
    }
    for (const [key, from] of open) if (!now.has(key)) flush(key, from, y)
    open.clear()
    for (const [k, v] of now) open.set(k, v)
  })
  for (const [key, from] of open) flush(key, from, rows.length)
  function flush(key, from, to) {
    const [ch, x, w] = key.split('|')
    d[ch] = (d[ch] ?? '') + `M${x} ${from}h${w}v${to - from}h-${w}z`
  }
  return Object.entries(d)
    .map(([ch, path]) => `<path d="${path}" ${paint(colors[ch])}/>`)
    .join('')
}

/** 用函数画字符图：fn(x, y) 返回字符，空值为透明 */
export const raster = (w, h, fn) =>
  Array.from({ length: h }, (_, y) => Array.from({ length: w }, (_, x) => fn(x, y) || '.').join(''))

export const rect = (x, y, w, h, c) => `<path d="M${x} ${y}h${w}v${h}h${-w}z" ${paint(c)}/>`

/** 把零件放到画布上：(x, y) 是零件原点落在画布的位置，s 是一格的大小 */
export const at = (x, y, s, inner, rot = 0) =>
  `<g transform="translate(${r1(x)} ${r1(y)})${rot ? ` rotate(${rot})` : ''} scale(${s})">${inner}</g>`

/** 包一层动画；d 是周期，delay 用负数错开起点 */
export const anim = (cls, inner, d, delay = 0) =>
  `<g class="${cls}" style="animation-duration:${d}s${delay ? `;animation-delay:${delay}s` : ''}">${inner}</g>`

/** 挪动零件，单位是格 */
export const shift = (x, y, inner) => `<g transform="translate(${x} ${y})">${inner}</g>`

/** 圆盘字符图 */
export const disc = (r, fn) =>
  raster(2 * r, 2 * r, (x, y) => {
    const dx = x + 0.5 - r
    const dy = y + 0.5 - r
    return dx * dx + dy * dy <= r * r - r * 0.35 ? fn(dx, dy) : ''
  })

// ───────────── 小克 ─────────────
// 原点在两脚之间的地面上，宽 16 格（含手），高 10 格。朝右看时眼睛整体右移一格。
export function clawd({ face = 'open', l = 'side', r = 'side', look = 0, legs = 'stand', blink = 0, front = '', back = '' } = {}) {
  const arm = (side, pose) => {
    const x = side < 0 ? -8 : 6
    if (pose === 'none') return ''
    if (pose === 'up') return rect(x, -12, 2, 6, 'c1')
    if (pose === 'wave') return `<g class="fb wave" style="transform-origin:${side < 0 ? '100%' : '0%'} 100%">${rect(x, -12, 2, 6, 'c1')}</g>`
    if (pose === 'down') return rect(x, -5, 2, 3, 'c1')
    return rect(x, -6, 2, 2, 'c1')
  }
  const leg = (x, i) =>
    legs === 'none' ? '' : `<g${legs === 'walk' ? ` class="leg" style="animation-delay:${i % 2 ? -0.8 : 0}s"` : ''}>${rect(x, -2, 1, 2, 'c2')}</g>`
  const e = look
  const eyes = {
    open: `<path d="M${-4 + e} -8h1v2h-1zM${3 + e} -8h1v2h-1z" ${paint('eye')}/>`,
    happy: `<path d="M${-5 + e} -7h1v1h-1zM${-4 + e} -8h1v1h-1zM${-3 + e} -7h1v1h-1zM${2 + e} -7h1v1h-1zM${3 + e} -8h1v1h-1zM${4 + e} -7h1v1h-1z" ${paint('eye')}/>`,
    sleep: `<path d="M-5 -6h3v.8h-3zM2 -6h3v.8h-3z" ${paint('eye')}/>`,
    shades: `<path d="M-6 -8.5h12v1h-1v2h-4v-2h-2v2h-4v-2h-1z" ${paint('eye')}/><path d="M-4 -7.5h1v1h-1zM2 -7.5h1v1h-1z" fill="#ffffff" fill-opacity=".55"/>`,
  }[face]
  const eyeBox = face === 'open' ? `<g class="fb blink" style="animation-delay:${-blink}s">${eyes}</g>` : eyes
  return (
    back +
    [-5, -3, 2, 4].map(leg).join('') +
    arm(-1, l) +
    arm(1, r) +
    rect(-6, -10, 12, 8, 'c1') +
    rect(-6, -3, 12, 1, 'c2') +
    `<path d="M-6 -5h1v1h-1zM5 -5h1v1h-1z" ${paint('blush')}/>` +
    eyeBox +
    front
  )
}
const COAT_LIGHT = { c1: '#d97757', c2: '#bf5f41', eye: '#2b1b15', blush: '#f0a088' }
const COAT_DARK = { c1: '#cc6f50', c2: '#a5533a', eye: '#1d120e', blush: '#e08f76' }

// 所有场景共用的动画
const CSS =
  `@keyframes blink{0%,94%,100%{transform:scaleY(1)}96%,97%{transform:scaleY(.1)}}.blink{transform-origin:50% 60%;animation:blink 7s linear infinite}` +
  `@keyframes wave{0%,60%,100%{transform:rotate(0)}70%,90%{transform:rotate(16deg)}80%{transform:rotate(-8deg)}}.wave{animation:wave 9s ease-in-out infinite}` +
  `@keyframes leg{0%,100%{transform:translateY(0)}50%{transform:translateY(-.7px)}}.leg{animation:leg 1.6s ease-in-out infinite}` +
  `@keyframes bob{0%,100%{transform:translateY(0)}50%{transform:translateY(-14px)}}.bob{animation:bob 20s ease-in-out infinite}` +
  `@keyframes breath{0%,100%{transform:scaleY(1)}50%{transform:scaleY(.955)}}.breath{transform-origin:50% 100%;animation:breath 5s ease-in-out infinite}` +
  `@keyframes drift{0%,100%{transform:translateX(-4px)}50%{transform:translateX(4px)}}.drift{animation:drift 80s ease-in-out infinite}` +
  `@keyframes tw{0%,100%{opacity:1}50%{opacity:.35}}.tw{animation:tw 9s ease-in-out infinite}` +
  `@keyframes rise{0%{transform:translateY(60px);opacity:0}20%{opacity:1}75%{opacity:.8}100%{transform:translateY(-110px);opacity:0}}.rise{animation:rise 20s linear infinite}` +
  `.day{display:inline}.night{display:none}@media (prefers-color-scheme: dark){.day{display:none}.night{display:inline}}`

// ───────────── 通用小零件 ─────────────

export const CLOUDS = [
  ['.....ooooo......', '...ooooooooo....', '.oooooooooooooo.', 'oooooooooooooooo', '.ssssssssssssss.'],
  ['...oooo.....', '.ooooooooo..', 'oooooooooooo', '.ssssssssss.'],
  ['......oooo........', '....oooooooo.ooo..', '..oooooooooooooooo', 'oooooooooooooooooo', 'oooooooooooooooooo', '..ssssssssssssss..'],
]
export const cloud = (x, y, s, k, d, delay) => at(x, y, s, anim('drift', pix(CLOUDS[k], { o: 'cloud', s: 'cloud2' }), d, delay))

/** 像素星星；big 是十字形 */
export function stars(seed, n, inArea, cls = 'night') {
  const rand = rng(seed)
  let small = ''
  let big = ''
  for (let i = 0; i < n; i++) {
    const [x, y] = inArea(rand).map(v => Math.round(v / 4) * 4)
    if (i % 9 === 0) big += `<path class="tw" style="animation-delay:${r1(-rand() * 9)}s" d="M${x} ${y}h4v4h-4zM${x - 4} ${y + 4}h12v4h-12zM${x} ${y + 8}h4v4h-4z"/>`
    else small += `M${x} ${y}h4v4h-4z`
  }
  return `<g class="${cls}" style="fill:var(--star)"><path d="${small}" opacity=".7"/>${big}</g>`
}

/** 阶梯状的地平线，一直填到画布底 */
export function ridge(seed, base, amp, step, c, f = 0.005) {
  const rand = rng(seed)
  const p = [rand() * 6, rand() * 6]
  let d = `M-20 ${H + 20}`
  let last = null
  for (let x = -20; x < W + 20; x += step) {
    const y = Math.round((base - amp * (0.5 + 0.35 * Math.sin(x * f + p[0]) + 0.15 * Math.sin(x * f * 2.7 + p[1]))) / step) * step
    d += last === null ? `V${y}H${x + step}` : y === last ? `H${x + step}` : `V${y}H${x + step}`
    last = y
  }
  return `<path d="${d}V${H + 20}z" ${paint(c)}/>`
}

export const SUN = disc(8, () => 'a')
export const MOON = disc(8, (dx, dy) => ((dx - 4) ** 2 + (dy + 2.5) ** 2 < 40 ? '' : 'a'))
export const FULL = disc(8, (dx, dy) => ([[-3, -2], [2, 2], [3, -4], [-1, 4]].some(([a, b]) => Math.hypot(dx - a, dy - b) < 1.4) ? 'b' : 'a'))

/** 日（浅色）月（深色）和周围的光 */
export const sky2 = (x, y, s, moon = FULL) =>
  `<circle cx="${x}" cy="${y}" r="${s * 26}" fill="url(#halo)"/>` +
  `<g class="day">${at(x - 8 * s, y - 8 * s, s, pix(SUN, { a: 'sun' }))}</g>` +
  `<g class="night">${at(x - 8 * s, y - 8 * s, s, pix(moon, { a: 'sun', b: 'sun2' }))}</g>`

export const defs = (extra = '') =>
  `<defs><linearGradient id="bg" x1="0" y1="0" x2="0" y2="1">${stop(0, 'g1')}${stop(0.6, 'g2')}${stop(1, 'g3')}</linearGradient>` +
  `<radialGradient id="halo">${stop(0, 'halo', 0.7)}${stop(0.35, 'halo', 0.3)}${stop(1, 'halo', 0)}</radialGradient>${extra}</defs>` +
  `<rect width="${W}" height="${H}" fill="url(#bg)"/>`

export const g = (inner, style) => `<g style="${style}">${inner}</g>`

export const finish = (alt, light, dark, css, body) => ({
  alt,
  source: shell({
    light: { ...COAT_LIGHT, ...light },
    dark: { ...COAT_DARK, ...dark },
    css: CSS + css,
    // 小家伙站在左右两侧，阅读纱收窄到正文那一条，免得把它们洗淡
    veilAt: ['.3', '.39', '.765', '.8'],
    body: `<g shape-rendering="crispEdges">${body}</g>`,
  }),
})
