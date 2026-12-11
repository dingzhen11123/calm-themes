// 生成全部背景场景的 SVG，写成 scenes.ts：护眼五套画在本文件，吉祥物画在 mascot-scenes.mjs，环球旅行画在 travel-scenes.mjs。
// 用法：node tools/gen-scenes.mjs   （在 calm-themes 目录里运行，直接覆盖 hooks/scenes.ts）
// 画布 1600×1000，xMidYMid slice 铺满窗口。版面约定：
//   左侧 0–300 是会话栏（毛玻璃会糊掉细节，只放色块）；中间 380–1220 是正文，只放渐变；
//   右侧 1220–1600、顶部和底部是画面主体。
// 每个 SVG 用 prefers-color-scheme 切换明暗两套颜色，用 prefers-reduced-motion 关闭全部动画：
// CSS 动画直接停；SMIL（animateMotion）不受这条媒体查询控制，所以放在 .smil 组里隐藏，另画一份静止的 .rm 版本。
import { writeFileSync } from 'node:fs'

import { H, W, r1, rng, shell, stop } from './scene-lib.mjs'
import { mascotScenes } from './mascot-scenes.mjs'
import { travelScenes } from './travel-scenes.mjs'

function smooth(pts) {
  let d = `M${r1(pts[0][0])} ${r1(pts[0][1])}`
  for (let i = 0; i < pts.length - 1; i++) {
    const p0 = pts[i - 1] ?? pts[i]
    const p1 = pts[i]
    const p2 = pts[i + 1]
    const p3 = pts[i + 2] ?? p2
    d += `C${r1(p1[0] + (p2[0] - p0[0]) / 6)} ${r1(p1[1] + (p2[1] - p0[1]) / 6)} ${r1(p2[0] - (p3[0] - p1[0]) / 6)} ${r1(p2[1] - (p3[1] - p1[1]) / 6)} ${r1(p2[0])} ${r1(p2[1])}`
  }
  return d
}

// 山脊：height(x) 给出基础轮廓（0–1），再叠加噪声
function ridgePts(seed, { x0 = -60, x1 = W + 60, step = 22, base, amp, shape, rough = 1 }) {
  const rand = rng(seed)
  const waves = Array.from({ length: 5 }, (_, i) => ({
    f: (0.7 + rand() * 0.6) * (i + 1) * 0.006,
    p: rand() * Math.PI * 2,
    a: 0.5 / (i + 1),
  }))
  const pts = []
  for (let x = x0; x <= x1 + 0.1; x += step) {
    let n = 0
    for (const w of waves) n += Math.sin(x * w.f + w.p) * w.a
    const s = shape ? shape(x) : 0.5
    pts.push([x, base - amp * Math.max(0.02, s + n * 0.35 * rough)])
  }
  return pts
}
const closeDown = pts => `${smooth(pts)}L${pts.at(-1)[0]} ${H + 20}L${pts[0][0]} ${H + 20}Z`
const bump = (c, w) => x => Math.exp(-(((x - c) / w) ** 2))

// 飞鸟：毛笔两笔
const bird = (s, delay = 0) => `<path class="fb flap" style="animation-delay:${delay}s" d="M${-16 * s} 0Q${-8 * s} ${-7 * s} 0 0Q${8 * s} ${-7 * s} ${16 * s} 0" fill="none" stroke-width="${r1(2.2 * s)}" stroke-linecap="round"/>`

// ═════════════════ 1. 宣纸 · 山水 ═════════════════
function xuan() {
  const rand = rng(7)
  // 纸纹：很淡的短纤维
  let fibers = ''
  for (let i = 0; i < 220; i++) {
    const x = rand() * W
    const y = rand() * H
    const l = 6 + rand() * 18
    const a = rand() * Math.PI
    fibers += `M${r1(x)} ${r1(y)}q${r1(Math.cos(a) * l * 0.5 + 3)} ${r1(Math.sin(a) * l * 0.5 - 2)} ${r1(Math.cos(a) * l)} ${r1(Math.sin(a) * l)}`
  }
  // 五层山：两侧高、中间低，像长卷
  const frame = x => 0.14 + 0.86 * Math.max(bump(1450, 260)(x), bump(80, 260)(x) * 0.8)
  const layers = [
    { seed: 3, base: 760, amp: 430, shape: x => frame(x) * 0.9 + bump(1250, 120)(x) * 0.15, op: 0.35 },
    { seed: 5, base: 800, amp: 330, shape: x => frame(x) * 0.85 + bump(300, 160)(x) * 0.2, op: 0.5 },
    { seed: 9, base: 860, amp: 250, shape: x => frame(x) * 0.8, op: 0.66 },
    { seed: 13, base: 930, amp: 170, shape: x => 0.35 + bump(1380, 300)(x) * 0.6 + bump(150, 200)(x) * 0.4, op: 0.82 },
    { seed: 17, base: 1000, amp: 110, shape: x => 0.3 + bump(1520, 220)(x) * 0.7, op: 1 },
  ]
  let mountains = ''
  layers.forEach((l, i) => {
    mountains += `<path d="${closeDown(ridgePts(l.seed, { base: l.base, amp: l.amp, shape: l.shape }))}" fill="url(#xm${i % 2})" style="opacity:calc(var(--ink-a) * ${l.op})"/>`
    if (i < 4) mountains += `<ellipse class="a drift" cx="${[500, 1100, 700, 300][i]}" cy="${l.base - 10}" rx="620" ry="34" fill="url(#xmist)" style="animation-duration:${[150, 180, 130, 160][i]}s;animation-delay:${-i * 40}s"/>`
  })
  // 竹子：右前景
  let bamboo = ''
  const stalks = [
    { x: 1525, len: 980, ang: 95, w: 13, sway: 19, delay: 0 },
    { x: 1440, len: 820, ang: 92, w: 10, sway: 23, delay: -6 },
    { x: 1590, len: 760, ang: 99, w: 9, sway: 17, delay: -11 },
    { x: 1365, len: 560, ang: 88, w: 7, sway: 21, delay: -3 },
  ]
  for (const s of stalks) {
    let x = s.x
    let y = -30
    let ang = (s.ang * Math.PI) / 180
    let segs = ''
    let leaves = ''
    let walked = 0
    let node = 0
    while (walked < s.len) {
      const segLen = 100 + rand() * 30
      const w = s.w * (1 - (walked / s.len) * 0.3)
      ang += (rand() - 0.5) * 0.02
      const nx = x + Math.cos(ang) * segLen
      const ny = y + Math.sin(ang) * segLen
      const px = -Math.sin(ang) * (w / 2)
      const py = Math.cos(ang) * (w / 2)
      const gx = Math.cos(ang) * 3
      const gy = Math.sin(ang) * 3
      segs += `M${r1(x + px + gx)} ${r1(y + py + gy)}L${r1(nx + px - gx)} ${r1(ny + py - gy)}L${r1(nx - px - gx)} ${r1(ny - py - gy)}L${r1(x - px + gx)} ${r1(y - py + gy)}Z`
      node++
      if (node >= 1 && node <= 5 && rand() < 0.75) {
        const side = rand() < 0.5 ? -1 : 1
        const ta = ang + side * (1 + rand() * 0.4)
        const tl = 50 + rand() * 60
        const tx = nx + Math.cos(ta) * tl
        const ty = ny + Math.sin(ta) * tl
        segs += `M${r1(nx)} ${r1(ny)}L${r1(tx)} ${r1(ty)}L${r1(tx + 2)} ${r1(ty + 2)}L${r1(nx + 2)} ${r1(ny + 2)}Z`
        const count = 4 + Math.floor(rand() * 3)
        let cluster = ''
        for (let k = 0; k < count; k++) {
          const la = (ta * 180) / Math.PI + 40 * side + (k - count / 2) * (15 + rand() * 8)
          const L = 85 + rand() * 55
          const Wd = 11 + rand() * 5
          cluster += `<path d="M0 0C${r1(L * 0.22)} ${r1(-Wd)} ${r1(L * 0.68)} ${r1(-Wd * 0.7)} ${r1(L)} 0C${r1(L * 0.66)} ${r1(Wd * 0.45)} ${r1(L * 0.24)} ${r1(Wd * 0.8)} 0 0Z" transform="rotate(${r1(la)})"/>`
        }
        leaves += `<g transform="translate(${r1(tx)} ${r1(ty)})"><g class="fb flutter" style="animation-duration:${r1(9 + rand() * 5)}s;animation-delay:${r1(-rand() * 10)}s;transform-origin:0 0">${cluster}</g></g>`
      }
      x = nx
      y = ny
      walked += segLen
    }
    bamboo += `<g class="a sway" style="transform-origin:${s.x}px -30px;animation-duration:${s.sway}s;animation-delay:${s.delay}s"><path d="${segs}"/>${leaves}</g>`
  }
  // 飞鸟
  let birds = ''
  ;[
    [0, 0, 1],
    [38, -14, 0.8],
    [70, 6, 0.9],
    [104, -6, 0.7],
  ].forEach(([dx, dy, s], i) => {
    birds += `<g transform="translate(${dx} ${dy})">${bird(s, -i * 0.4)}</g>`
  })
  // 孤舟
  const boat =
    `<g class="a bob" style="transform-origin:880px 905px"><path d="M800 905Q880 925 965 902L955 912Q880 930 812 914Z"/>` +
    `<path d="M870 903L874 868L880 903Z"/><path d="M866 870q8 -14 16 0z"/><path d="M895 902L955 846" style="fill:none;stroke-width:1.5"/></g>`
  const body =
    `<defs><linearGradient id="xs" x1="0" y1="0" x2="0" y2="1">${stop(0, 'sky1')}${stop(0.7, 'sky2')}${stop(1, 'sky3')}</linearGradient>` +
    `<linearGradient id="xm0" x1="0" y1="0" x2="0" y2="1">${stop(0, 'ink')}${stop(0.55, 'ink', 0.55)}${stop(1, 'ink', 0)}</linearGradient>` +
    `<linearGradient id="xm1" x1="0" y1="0" x2="0" y2="1">${stop(0, 'ink2')}${stop(0.6, 'ink2', 0.5)}${stop(1, 'ink2', 0)}</linearGradient>` +
    `<radialGradient id="xmist">${stop(0, 'mist', 0.9)}${stop(1, 'mist', 0)}</radialGradient>` +
    `<radialGradient id="xsun">${stop(0, 'sun')}${stop(0.62, 'sun')}${stop(0.7, 'sun', 0.35)}${stop(1, 'sun', 0)}</radialGradient></defs>` +
    `<rect width="${W}" height="${H}" fill="url(#xs)"/>` +
    `<path d="${fibers}" style="fill:none;stroke:var(--fiber);stroke-width:.8;opacity:var(--fiber-a)"/>` +
    `<circle cx="1290" cy="190" r="110" fill="url(#xsun)" style="opacity:var(--sun-a)"/>` +
    mountains +
    `<g style="fill:var(--ink);stroke:var(--ink);opacity:var(--boat-a)">${boat}</g>` +
    `<g class="a fly" style="stroke:var(--ink);opacity:var(--bird-a)">${birds}</g>` +
    `<g style="fill:var(--bamboo);opacity:var(--bamboo-a)">${bamboo}</g>` +
    `<g style="opacity:var(--seal-a)" transform="translate(318 640)"><rect width="34" height="40" rx="3" style="fill:var(--seal)"/>` +
    `<path d="M8 8h18v3H8zM16 11h3v10h-3zM8 21h18v3H8zM10 27h4v6h-4zM20 27h4v6h-4z" style="fill:var(--sky2)"/></g>`
  return {
    alt: '水墨山水长卷：两侧层叠远山、山间薄雾、右侧竹林轻摇、飞鸟、江上孤舟和一轮朱红落日；深色模式是月夜',
    source: shell({
      light: {
        veil: '#ece2cc', 'veil-a': '.55', sky1: '#efe4cc', sky2: '#e8dcc4', sky3: '#ddcfb3', ink: '#3d3428', ink2: '#5b5040', 'ink-a': '.55', mist: '#f3ead8',
        sun: '#c9553a', 'sun-a': '.72', fiber: '#8a7a60', 'fiber-a': '.12', bamboo: '#2f3a2c', 'bamboo-a': '.42',
        'bird-a': '.6', 'boat-a': '.7', seal: '#b8402c', 'seal-a': '.8',
      },
      dark: {
        veil: '#1c1915', 'veil-a': '.5', sky1: '#141210', sky2: '#1c1915', sky3: '#221e19', ink: '#c9bda6', ink2: '#9e927d', 'ink-a': '.2', mist: '#3a342c',
        sun: '#efe3c8', 'sun-a': '.5', fiber: '#cdbfa5', 'fiber-a': '.05', bamboo: '#cfc3ab', 'bamboo-a': '.13',
        'bird-a': '.35', 'boat-a': '.35', seal: '#a8483a', 'seal-a': '.5',
      },
      css:
        `@keyframes sway{0%,100%{transform:rotate(-.6deg)}50%{transform:rotate(1deg)}}.sway{animation:sway 20s ease-in-out infinite}` +
        `@keyframes flutter{0%,100%{transform:rotate(-2deg)}50%{transform:rotate(2.5deg)}}.flutter{animation:flutter 10s ease-in-out infinite}` +
        `@keyframes drift{from{transform:translateX(-140px)}to{transform:translateX(140px)}}.drift{animation:drift 150s ease-in-out infinite alternate}` +
        `@keyframes fly{0%{transform:translate(1700px,170px)}100%{transform:translate(1050px,90px)}}.fly{transform:translate(1330px,120px);animation:fly 70s linear infinite}` +
        `@keyframes flap{0%,100%{transform:scaleY(1)}50%{transform:scaleY(.45)}}.flap{transform-origin:center;animation:flap 1.6s ease-in-out infinite}` +
        `@keyframes bob{0%,100%{transform:translateY(0) rotate(-.6deg)}50%{transform:translateY(3px) rotate(.6deg)}}.bob{animation:bob 9s ease-in-out infinite}`,
      body,
    }),
  }
}

// ═════════════════ 2. 青瓷 · 锦鲤 ═════════════════
function celadon() {
  const rand = rng(31)
  // 冰裂纹（Voronoi 网格，只在四角）
  const sites = []
  for (const [cx, cy, R, n] of [
    [0, 0, 700, 80],
    [W, H, 760, 85],
    [W, 0, 420, 30],
  ]) {
    for (let i = 0; i < n; i++) {
      const d = R * Math.sqrt(rand()) ** 1.3
      const a = rand() * Math.PI * 2
      const x = cx + Math.cos(a) * d
      const y = cy + Math.sin(a) * d
      if (x >= -20 && x <= W + 20 && y >= -20 && y <= H + 20) sites.push([x, y])
    }
  }
  for (let i = 0; i < 12; i++) sites.push([rand() * W, rand() * H])
  const clip = (poly, a, b, c) => {
    const out = []
    for (let i = 0; i < poly.length; i++) {
      const p = poly[i]
      const q = poly[(i + 1) % poly.length]
      const fp = a * p[0] + b * p[1] - c
      const fq = a * q[0] + b * q[1] - c
      if (fp <= 0) out.push(p)
      if ((fp < 0 && fq > 0) || (fp > 0 && fq < 0)) {
        const t = fp / (fp - fq)
        out.push([p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t])
      }
    }
    return out
  }
  const edges = new Map()
  for (let i = 0; i < sites.length; i++) {
    let poly = [
      [-40, -40],
      [W + 40, -40],
      [W + 40, H + 40],
      [-40, H + 40],
    ]
    const [sx, sy] = sites[i]
    for (let j = 0; j < sites.length && poly.length; j++) {
      if (i === j) continue
      const [tx, ty] = sites[j]
      poly = clip(poly, tx - sx, ty - sy, (tx * tx + ty * ty - sx * sx - sy * sy) / 2)
    }
    for (let k = 0; k < poly.length; k++) {
      const p = poly[k]
      const q = poly[(k + 1) % poly.length]
      if (Math.hypot(q[0] - p[0], q[1] - p[1]) < 2) continue
      const A = `${Math.round(p[0])},${Math.round(p[1])}`
      const B = `${Math.round(q[0])},${Math.round(q[1])}`
      edges.set(A < B ? A + '|' + B : B + '|' + A, A < B ? [p, q] : [q, p])
    }
  }
  let crack = ''
  for (const [id, [p, q]] of edges) {
    const er = rng([...id].reduce((h, ch) => (h * 31 + ch.charCodeAt(0)) >>> 0, 7))
    const len = Math.hypot(q[0] - p[0], q[1] - p[1])
    const n = Math.max(1, Math.round(len / 40))
    const nx = -(q[1] - p[1]) / len
    const ny = (q[0] - p[0]) / len
    crack += `M${r1(p[0])} ${r1(p[1])}`
    for (let s = 1; s < n; s++) {
      const t = s / n
      const j = (er() - 0.5) * Math.min(7, len * 0.08)
      crack += `L${r1(p[0] + (q[0] - p[0]) * t + nx * j)} ${r1(p[1] + (q[1] - p[1]) * t + ny * j)}`
    }
    crack += `L${r1(q[0])} ${r1(q[1])}`
  }
  // 锦鲤：头朝 +x，长约 120
  const koi = (id, base, spots, spotColor, s) =>
    `<g transform="scale(${s})"><clipPath id="kc${id}"><path d="M60 0C54 -15 22 -20 -12 -14C-32 -10 -46 -5 -56 0C-46 5 -32 10 -12 14C22 20 54 15 60 0Z"/></clipPath>` +
    `<g class="fb wag" style="transform-origin:right center"><path d="M-52 0C-66 -10 -82 -22 -94 -20C-86 -8 -86 8 -94 20C-82 22 -66 10 -52 0Z" style="fill:${base};opacity:.8"/></g>` +
    `<path d="M14 -13C6 -30 -8 -34 -14 -30C-8 -24 -2 -18 6 -12Z M14 13C6 30 -8 34 -14 30C-8 24 -2 18 6 12Z" style="fill:${base};opacity:.75"/>` +
    `<path d="M60 0C54 -15 22 -20 -12 -14C-32 -10 -46 -5 -56 0C-46 5 -32 10 -12 14C22 20 54 15 60 0Z" style="fill:${base}"/>` +
    `<g clip-path="url(#kc${id})" style="fill:${spotColor}">${spots}</g>` +
    `<path d="M-30 0Q0 -3 40 0" style="fill:none;stroke:#000;stroke-opacity:.08;stroke-width:3"/></g>`
  const koiPaths = [
    { d: 'M1470 170C1290 250 1290 520 1420 650C1550 780 1720 640 1650 430C1600 270 1640 110 1470 170Z', dur: 95, k: koi(1, 'var(--k1)', '<ellipse cx="34" cy="-4" rx="18" ry="12"/><ellipse cx="-8" cy="5" rx="22" ry="11"/>', 'var(--k1s)', 1.25) },
    { d: 'M-200 880C150 800 480 960 820 900C1160 840 1400 950 1800 870L1800 1200L-200 1200Z', dur: 120, k: koi(2, 'var(--k2)', '<ellipse cx="20" cy="-6" rx="26" ry="10"/><ellipse cx="-30" cy="4" rx="14" ry="9"/>', 'var(--k2s)', 1.1) },
    { d: 'M1560 960C1380 900 1220 760 1300 640C1380 520 1560 600 1640 720C1720 840 1700 1020 1560 960Z', dur: 80, k: koi(3, 'var(--k3)', '<ellipse cx="30" cy="0" rx="20" ry="16"/>', 'var(--k3s)', 0.95) },
    { d: 'M120 -150C300 120 60 320 200 520C340 720 120 860 -200 760L-200 -150Z', dur: 110, k: koi(4, 'var(--k2)', '<ellipse cx="10" cy="-4" rx="30" ry="12"/>', 'var(--k1s)', 1) },
  ]
  let fish = ''
  koiPaths.forEach((p, i) => {
    fish += `<g><animateMotion dur="${p.dur}s" repeatCount="indefinite" rotate="auto" begin="${-i * 23}s" path="${p.d}"/>${p.k}</g>`
  })
  // 减少动态效果时显示的静止锦鲤（clipPath 改名，避免和动态版本重复）
  const koiStill = [
    [1430, 600, 70],
    [900, 895, -5],
    [1330, 700, -60],
    [170, 420, 100],
  ]
  let fishStill = ''
  let shadowStill = ''
  koiPaths.forEach((p, i) => {
    const [x, y, a] = koiStill[i]
    fishStill += `<g transform="translate(${x} ${y}) rotate(${a})">${p.k.replace(/kc(\d)/g, 'kcs$1')}</g>`
    shadowStill += `<g transform="translate(${x + 14} ${y + 22}) rotate(${a})"><ellipse cx="0" cy="0" rx="${70 * [1.25, 1.1, 0.95, 1][i]}" ry="${14 * [1.25, 1.1, 0.95, 1][i]}"/></g>`
  })
  // 鱼影（水下投影）
  let shadows = ''
  koiPaths.forEach((p, i) => {
    shadows += `<g transform="translate(14 22)"><g><animateMotion dur="${p.dur}s" repeatCount="indefinite" rotate="auto" begin="${-i * 23}s" path="${p.d}"/><ellipse cx="0" cy="0" rx="${70 * [1.25, 1.1, 0.95, 1][i]}" ry="${14 * [1.25, 1.1, 0.95, 1][i]}"/></g></g>`
  })
  // 浮萍和睡莲叶
  let pads = ''
  for (const [x, y, r] of [
    [1330, 90, 62],
    [1420, 140, 44],
    [1250, 60, 30],
    [80, 930, 70],
    [190, 975, 46],
    [1520, 560, 40],
  ]) {
    pads += `<g transform="translate(${x} ${y})"><path d="M0 0L${r1(r * Math.cos(0.15))} ${r1(-r * Math.sin(0.15))}A${r} ${r} 0 1 1 ${r1(r * Math.cos(0.15))} ${r1(r * Math.sin(0.15))}Z" transform="rotate(${Math.round(rand() * 360)})" style="fill:var(--pad)"/></g>`
  }
  let duck = ''
  for (let i = 0; i < 70; i++) {
    const cx = rand() < 0.5 ? 1200 + rand() * 360 : 40 + rand() * 300
    const cy = rand() < 0.5 ? 40 + rand() * 200 : 820 + rand() * 170
    duck += `<circle cx="${r1(cx)}" cy="${r1(cy)}" r="${r1(2 + rand() * 4)}"/>`
  }
  const body =
    `<defs><radialGradient id="cw" cx="50%" cy="45%" r="75%">${stop(0, 'w1')}${stop(0.6, 'w2')}${stop(1, 'w3')}</radialGradient>` +
    `<radialGradient id="cc1" cx="0" cy="0" r="1" gradientUnits="userSpaceOnUse" gradientTransform="scale(760)"><stop offset="0" stop-color="#fff"/><stop offset=".6" stop-color="#fff" stop-opacity=".5"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></radialGradient>` +
    `<radialGradient id="cc2" cx="0" cy="0" r="1" gradientUnits="userSpaceOnUse" gradientTransform="translate(${W} ${H}) scale(820)"><stop offset="0" stop-color="#fff"/><stop offset=".6" stop-color="#fff" stop-opacity=".5"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></radialGradient>` +
    `<radialGradient id="cc3" cx="0" cy="0" r="1" gradientUnits="userSpaceOnUse" gradientTransform="translate(${W} 0) scale(460)"><stop offset="0" stop-color="#fff"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></radialGradient>` +
    `<mask id="cm"><rect width="${W}" height="${H}"/><rect width="${W}" height="${H}" fill="url(#cc1)"/><rect width="${W}" height="${H}" fill="url(#cc2)"/><rect width="${W}" height="${H}" fill="url(#cc3)"/></mask>` +
    `<radialGradient id="cl">${stop(0, 'light', 0.9)}${stop(1, 'light', 0)}</radialGradient></defs>` +
    `<rect width="${W}" height="${H}" fill="url(#cw)"/>` +
    `<ellipse class="a shim" cx="1380" cy="380" rx="300" ry="160" fill="url(#cl)"/>` +
    `<ellipse class="a shim" cx="260" cy="760" rx="260" ry="140" fill="url(#cl)" style="animation-delay:-11s"/>` +
    `<g mask="url(#cm)"><path d="${crack}" style="fill:none;stroke:var(--crack);stroke-width:1.4;stroke-linejoin:round;opacity:var(--crack-a)"/></g>` +
    `<g class="smil" style="fill:var(--shadow);opacity:var(--shadow-a)">${shadows}</g>` +
    `<g class="rm" style="fill:var(--shadow);opacity:var(--shadow-a)">${shadowStill}</g>` +
    `<g class="smil" style="opacity:var(--koi-a)">${fish}</g>` +
    `<g class="rm" style="opacity:var(--koi-a)">${fishStill}</g>` +
    `<g style="fill:var(--pad);opacity:var(--duck-a)">${duck}</g>` +
    `<g style="opacity:var(--pad-a)">${pads}</g>`
  return {
    alt: '青瓷玉色水面，四角有冰裂纹，几尾红白、金色锦鲤在两侧慢慢游动，水面漂着睡莲叶和浮萍',
    source: shell({
      light: {
        veil: '#d6e6db', 'veil-a': '.35', w1: '#dceae0', w2: '#cfe0d5', w3: '#b9d0c3', crack: '#3c6150', 'crack-a': '.32', light: '#f4fbf6',
        k1: '#f6f1e8', k1s: '#e2683c', k2: '#ef9a45', k2s: '#f8f2e6', k3: '#f4efe6', k3s: '#2c3330',
        'koi-a': '.92', shadow: '#2f5444', 'shadow-a': '.14', pad: '#5f8f62', 'pad-a': '.6', 'duck-a': '.35',
      },
      dark: {
        veil: '#12221b', 'veil-a': '.35', w1: '#173026', w2: '#11201a', w3: '#0b1712', crack: '#9fd0b5', 'crack-a': '.12', light: '#2c5544',
        k1: '#d9d2c4', k1s: '#c4552e', k2: '#c97a32', k2s: '#d9d2c4', k3: '#d6d0c4', k3s: '#121816',
        'koi-a': '.55', shadow: '#000000', 'shadow-a': '.35', pad: '#3d6b4c', 'pad-a': '.55', 'duck-a': '.35',
      },
      css:
        `@keyframes wag{0%,100%{transform:rotate(-9deg)}50%{transform:rotate(9deg)}}.wag{animation:wag 2.4s ease-in-out infinite}` +
        `@keyframes shim{0%,100%{opacity:.55;transform:translate(0,0) scale(1)}50%{opacity:1;transform:translate(-30px,14px) scale(1.08)}}.shim{transform-origin:center;transform-box:fill-box;animation:shim 22s ease-in-out infinite}`,
      body,
    }),
  }
}

// ═════════════════ 3. 远山 · 云海 ═════════════════
function mist() {
  const rand = rng(77)
  const layers = [
    { seed: 3, base: 640, amp: 300, shape: x => 0.35 + bump(1350, 260)(x) * 0.6 + bump(250, 220)(x) * 0.4, c: 'm1' },
    { seed: 5, base: 720, amp: 240, shape: x => 0.3 + bump(1150, 220)(x) * 0.5 + bump(80, 260)(x) * 0.6, c: 'm2' },
    { seed: 9, base: 810, amp: 200, shape: x => 0.3 + bump(1500, 240)(x) * 0.7 + bump(420, 200)(x) * 0.3, c: 'm3' },
    { seed: 13, base: 900, amp: 150, shape: x => 0.35 + bump(200, 280)(x) * 0.6 + bump(1300, 240)(x) * 0.4, c: 'm4' },
    { seed: 21, base: 1000, amp: 110, shape: x => 0.3 + bump(1550, 200)(x) * 0.8, c: 'm5' },
  ]
  let ridges = ''
  const clouds = [
    { y: 640, dur: 160, x: 500, rx: 760 },
    { y: 725, dur: 200, x: 1150, rx: 680 },
    { y: 815, dur: 140, x: 300, rx: 820 },
    { y: 900, dur: 180, x: 1000, rx: 760 },
  ]
  layers.forEach((l, i) => {
    ridges += `<path class="${l.c}" d="${closeDown(ridgePts(l.seed, { base: l.base, amp: l.amp, shape: l.shape, step: 26 }))}"/>`
    const c = clouds[i]
    if (c) {
      ridges += `<g class="a drift" style="animation-duration:${c.dur}s;animation-delay:${-i * 37}s">`
      for (let k = 0; k < 4; k++) {
        ridges += `<ellipse cx="${r1(c.x + (k - 1.5) * c.rx * 0.45)}" cy="${r1(c.y + (rand() - 0.5) * 24)}" rx="${r1(c.rx * (0.35 + rand() * 0.2))}" ry="${r1(30 + rand() * 26)}" fill="url(#mc)"/>`
      }
      ridges += `</g>`
    }
  })
  let stars = ''
  for (let i = 0; i < 90; i++) {
    const x = rand() * W
    const y = rand() * 520
    if (x > 380 && x < 1220 && y > 90) continue
    stars += `<circle class="tw" cx="${r1(x)}" cy="${r1(y)}" r="${r1(0.6 + rand() * 1.3)}" style="animation-duration:${r1(5 + rand() * 9)}s;animation-delay:${r1(-rand() * 12)}s"/>`
  }
  // 极光（深色）
  const aurora = (y, amp, ph) => {
    const pts = []
    for (let x = -100; x <= W + 100; x += 80) pts.push([x, y + Math.sin(x * 0.004 + ph) * amp + Math.sin(x * 0.011 + ph * 2) * amp * 0.3])
    return smooth(pts)
  }
  // 极光不用模糊滤镜（动画时每帧重算很耗电），改成几层宽窄不同的半透明描边叠出柔边
  const band = (d, grad, w, extra) =>
    `<g class="a aur" style="${extra}">` +
    [[1, 0.18], [0.65, 0.28], [0.35, 0.4], [0.12, 0.55]].map(([k, o]) => `<path d="${d}" style="stroke:url(#${grad});stroke-width:${r1(w * k)};stroke-opacity:${o};stroke-linecap:round"/>`).join('') +
    `</g>`
  const auroras = band(aurora(115, 55, 0), 'ma', 140, '') + band(aurora(185, 40, 2), 'ma2', 90, 'animation-delay:-13s;animation-duration:31s')
  let geese = ''
  const V = [
    [0, 0],
    [-26, -16],
    [-26, 16],
    [-52, -32],
    [-52, 32],
    [-78, -46],
  ]
  V.forEach(([dx, dy], i) => {
    geese += `<g transform="translate(${dx} ${dy})">${bird(0.7, -i * 0.3)}</g>`
  })
  const body =
    `<defs><linearGradient id="msk" x1="0" y1="0" x2="0" y2="1">${stop(0, 's1')}${stop(0.45, 's2')}${stop(0.75, 's3')}${stop(1, 's4')}</linearGradient>` +
    `<radialGradient id="mc">${stop(0, 'cloud', 0.95)}${stop(0.6, 'cloud', 0.5)}${stop(1, 'cloud', 0)}</radialGradient>` +
    `<radialGradient id="mo">${stop(0, 'orb')}${stop(0.18, 'orb')}${stop(0.25, 'orb', 0.45)}${stop(1, 'orb', 0)}</radialGradient>` +
    `<linearGradient id="ma" x1="0" y1="0" x2="1" y2="0">${stop(0, 'au1', 0)}${stop(0.25, 'au1')}${stop(0.6, 'au2')}${stop(1, 'au2', 0)}</linearGradient>` +
    `<linearGradient id="ma2" x1="0" y1="0" x2="1" y2="0">${stop(0, 'au2', 0)}${stop(0.45, 'au1')}${stop(0.85, 'au3')}${stop(1, 'au3', 0)}</linearGradient>` +
    `</defs>` +
    `<rect width="${W}" height="${H}" fill="url(#msk)"/>` +
    `<g style="fill:var(--star);opacity:var(--star-a)">${stars}</g>` +
    `<g style="fill:none;opacity:var(--au-a)">${auroras}</g>` +
    `<circle cx="1340" cy="${'250'}" r="330" fill="url(#mo)" style="opacity:var(--orb-a)"/>` +
    `<g class="a geese" style="stroke:var(--bird);opacity:var(--bird-a)">${geese}</g>` +
    ridges
  return {
    alt: '晨曦天空下五层群山，云海在山间缓慢流动，一行大雁飞过；深色模式下是星空、月亮和缓缓摆动的极光',
    source: shell({
      light: {
        veil: '#dbe3ee', 'veil-a': '.5', s1: '#a9bfd8', s2: '#cdd8e6', s3: '#e7e2e2', s4: '#f0dccd', orb: '#fff6e6', 'orb-a': '.85', star: '#fff', 'star-a': '0',
        au1: '#7fe0c0', au2: '#8a7ff0', au3: '#e07fc0', 'au-a': '0', cloud: '#ffffff',
        m1: '#b9c6d8', m2: '#9fb0c7', m3: '#8799b3', m4: '#6f839f', m5: '#5a6d89', bird: '#3b4658', 'bird-a': '.55',
      },
      dark: {
        veil: '#111926', 'veil-a': '.4', s1: '#070c16', s2: '#0d1524', s3: '#15203a', s4: '#1d2a44', orb: '#efe9d8', 'orb-a': '.55', star: '#e6edf7', 'star-a': '.8',
        au1: '#4fd1a5', au2: '#6d6ad8', au3: '#c45aa6', 'au-a': '.5', cloud: '#5d6e8c',
        m1: '#18233a', m2: '#141e32', m3: '#111a2b', m4: '#0e1624', m5: '#0b111d', bird: '#aab6c8', 'bird-a': '.3',
      },
      css:
        `.m1{fill:var(--m1)}.m2{fill:var(--m2)}.m3{fill:var(--m3)}.m4{fill:var(--m4)}.m5{fill:var(--m5)}` +
        `@media (prefers-color-scheme: dark){.drift{opacity:.28}}` +
        `@keyframes drift{from{transform:translateX(-180px)}to{transform:translateX(180px)}}.drift{animation:drift 160s ease-in-out infinite alternate}` +
        `@keyframes tw{0%,100%{opacity:.25}50%{opacity:1}}.tw{animation:tw 9s ease-in-out infinite}` +
        `@keyframes aur{0%,100%{transform:translateX(-40px) scaleY(1)}50%{transform:translateX(40px) scaleY(1.25)}}.aur{transform-origin:center;transform-box:fill-box;animation:aur 26s ease-in-out infinite}` +
        `@keyframes geese{0%{transform:translate(1750px,330px)}100%{transform:translate(-200px,120px)}}.geese{transform:translate(1420px,250px);animation:geese 95s linear infinite}` +
        `@keyframes flap{0%,100%{transform:scaleY(1)}50%{transform:scaleY(.45)}}.flap{transform-origin:center;animation:flap 1.5s ease-in-out infinite}`,
      body,
    }),
  }
}

// ═════════════════ 4. 藕荷 · 荷塘 ═════════════════
function lotus() {
  const rand = rng(41)
  const floatLeaf = (cx, cy, r, rot) => {
    const notch = 0.24
    const a0 = (rot * Math.PI) / 180
    let d = `M${cx} ${cy}`
    for (let i = 0; i <= 44; i++) {
      const a = a0 + notch / 2 + ((Math.PI * 2 - notch) * i) / 44
      const rr = r * (0.97 + rand() * 0.05)
      d += `L${r1(cx + Math.cos(a) * rr)} ${r1(cy + Math.sin(a) * rr)}`
    }
    let veins = ''
    for (let i = 0; i < 12; i++) {
      const a = a0 + notch / 2 + ((Math.PI * 2 - notch) * (i + 0.5)) / 12
      veins += `M${cx} ${cy}L${r1(cx + Math.cos(a) * r * 0.92)} ${r1(cy + Math.sin(a) * r * 0.92)}`
    }
    return `<g transform="translate(${cx} ${cy}) scale(1 .4) translate(${-cx} ${-cy})"><path class="leaf" d="${d}Z"/><path class="vein" d="${veins}"/></g>`
  }
  // 立叶：侧面看像一只浅碗
  const standLeaf = (x, y, h, w, tilt, delay) =>
    `<g class="a sway" style="transform-origin:${x}px ${y}px;animation-delay:${delay}s"><path class="stem" d="M${x} ${y}Q${x + tilt * 0.3} ${y - h * 0.5} ${x + tilt} ${y - h}"/>` +
    `<g transform="translate(${x + tilt} ${y - h}) rotate(${tilt * 0.12})"><path class="leaf2" d="M${-w} -6Q0 ${w * 0.55} ${w} -6Q${w * 0.5} ${-w * 0.16} 0 ${-w * 0.12}Q${-w * 0.5} ${-w * 0.16} ${-w} -6Z"/>` +
    `<path class="vein" d="M0 ${r1(w * 0.18)}L${-w * 0.7} -4M0 ${r1(w * 0.18)}L${w * 0.7} -4M0 ${r1(w * 0.18)}L${-w * 0.3} ${-w * 0.08}M0 ${r1(w * 0.18)}L${w * 0.3} ${-w * 0.08}"/></g></g>`
  const petal = (len, wd, ang, cls = 'petal') =>
    `<path class="${cls}" transform="rotate(${ang})" d="M0 0C${r1(-wd)} ${r1(-len * 0.35)} ${r1(-wd * 0.6)} ${r1(-len * 0.85)} 0 ${-len}C${r1(wd * 0.6)} ${r1(-len * 0.85)} ${r1(wd)} ${r1(-len * 0.35)} 0 0Z"/>`
  const flower = (x, y, h, s, open, delay) => {
    let p = ''
    if (open >= 2) p += [-80, 80].map(a => petal(70, 30, a, 'petal3')).join('')
    if (open >= 1) p += [-52, -26, 26, 52].map(a => petal(84, 30, a, 'petal2')).join('')
    p += [-12, 12].map(a => petal(92, 28, a)).join('') + petal(98, 24, 0)
    if (open >= 2) p += `<ellipse cx="0" cy="-22" rx="16" ry="7" class="pod"/>`
    return (
      `<g class="a sway" style="transform-origin:${x}px ${y}px;animation-duration:${18 + delay}s;animation-delay:${-delay}s">` +
      `<path class="stem" d="M${x} ${y}Q${x - 8} ${y - h * 0.5} ${x + 6} ${y - h}"/>` +
      `<g transform="translate(${x + 6} ${y - h}) scale(${s})">${p}</g></g>`
    )
  }
  const ripple = (cx, cy, rx, delay) =>
    `<ellipse class="a rip" cx="${cx}" cy="${cy}" rx="${rx}" ry="${r1(rx * 0.3)}" style="transform-origin:${cx}px ${cy}px;animation-delay:${delay}s"/>`
  let falling = ''
  for (let i = 0; i < 6; i++) {
    const x = 1150 + rand() * 420
    falling += `<g transform="translate(${r1(x)} -40)"><g class="fall" style="animation-duration:${r1(26 + rand() * 14)}s;animation-delay:${r1(-rand() * 40)}s">${petal(22, 9, 0, 'petal2')}</g></g>`
  }
  let fireflies = ''
  for (let i = 0; i < 18; i++) {
    const left = i % 3 === 0
    const x = left ? 60 + rand() * 300 : 1150 + rand() * 420
    const y = 380 + rand() * 480
    fireflies += `<circle class="ff" cx="${r1(x)}" cy="${r1(y)}" r="${r1(2 + rand() * 2)}" style="animation-duration:${r1(14 + rand() * 12)}s;animation-delay:${r1(-rand() * 20)}s"/>`
  }
  const dfBody =
    `<g class="df"><path d="M-30 0L22 0" style="stroke:var(--df);stroke-width:3.2;stroke-linecap:round"/><circle cx="24" cy="0" r="4.5" style="fill:var(--df)"/>` +
    `<g class="wing"><ellipse cx="10" cy="-15" rx="5" ry="16" transform="rotate(-18 10 0)"/><ellipse cx="10" cy="15" rx="5" ry="16" transform="rotate(18 10 0)"/>` +
    `<ellipse cx="0" cy="-14" rx="4.5" ry="14" transform="rotate(14 0 0)"/><ellipse cx="0" cy="14" rx="4.5" ry="14" transform="rotate(-14 0 0)"/></g></g>`
  const dragonfly =
    `<g class="smil"><animateMotion dur="48s" repeatCount="indefinite" rotate="auto" keyPoints="0;.18;.22;.5;.55;.82;.86;1" keyTimes="0;.15;.3;.45;.6;.75;.9;1" calcMode="linear" path="M1290 470C1380 380 1500 420 1470 520C1440 620 1300 600 1260 520C1220 440 1180 380 1290 470Z"/>${dfBody}</g>` +
    `<g class="rm" transform="translate(1300 470) rotate(-20)">${dfBody}</g>`
  const body =
    `<defs><linearGradient id="lw" x1="0" y1="0" x2="0" y2="1">${stop(0, 'w1')}${stop(0.55, 'w2')}${stop(1, 'w3')}</linearGradient>` +
    `<radialGradient id="lmoon">${stop(0, 'moon')}${stop(0.2, 'moon')}${stop(0.28, 'moon', 0.4)}${stop(1, 'moon', 0)}</radialGradient>` +
    `<linearGradient id="lp" x1="0" y1="1" x2="0" y2="0">${stop(0, 'p1')}${stop(1, 'p2')}</linearGradient></defs>` +
    `<rect width="${W}" height="${H}" fill="url(#lw)"/>` +
    `<circle cx="1260" cy="190" r="260" fill="url(#lmoon)" style="opacity:var(--moon-a)"/>` +
    `<g style="opacity:var(--rip-a)">${[0, -6, -12].map(d => ripple(620, 930, 260, d)).join('')}${[-3, -9, -15].map(d => ripple(1180, 860, 200, d)).join('')}${[-2, -10].map(d => ripple(240, 880, 160, d)).join('')}</g>` +
    `<g style="opacity:var(--leaf-a)">` +
    floatLeaf(1400, 960, 190, 20) + floatLeaf(1560, 860, 120, 210) + floatLeaf(1220, 1000, 120, 130) + floatLeaf(980, 1010, 90, 300) +
    floatLeaf(120, 980, 170, 250) + floatLeaf(330, 1000, 110, 40) + floatLeaf(60, 820, 90, 160) +
    standLeaf(1510, 900, 360, 105, -30, -2) + standLeaf(1330, 940, 250, 80, 20, -7) + standLeaf(180, 930, 300, 95, 25, -4) + standLeaf(1590, 960, 520, 90, -40, -9) +
    `</g>` +
    `<g style="opacity:var(--flower-a)">` +
    flower(1420, 930, 380, 1.15, 2, 3) + flower(1250, 960, 300, 0.85, 1, 7) + flower(1560, 980, 230, 0.6, 0, 11) + flower(280, 960, 320, 0.9, 2, 5) + flower(110, 990, 210, 0.55, 0, 9) +
    `</g>` +
    `<g style="opacity:var(--fall-a)">${falling}</g>` +
    `<g style="fill:var(--ff);opacity:var(--ff-a)">${fireflies}</g>` +
    `<g style="fill:var(--wing);opacity:var(--df-a)">${dragonfly}</g>`
  return {
    alt: '藕荷色荷塘：两侧满是荷叶和盛开的荷花，花瓣缓缓飘落，一只蜻蜓在右侧盘旋，水面涟漪扩散；深色模式是月下荷塘和萤火',
    source: shell({
      light: {
        veil: '#efe3e8', 'veil-a': '.4', w1: '#f2e6ec', w2: '#ecdce3', w3: '#dcc6d1', moon: '#fff8f2', 'moon-a': '.8', 'rip-a': '.5', rip: '#9a6f84',
        leaf: '#5f8f6e', leaf2: '#6f9c78', vein: '#e9f1e8', stem: '#6c8f72', 'leaf-a': '.85',
        p1: '#f6dfe8', p2: '#e58fb0', petal: 'url(#lp)', petal2: '#ec9fbd', petal3: '#f2bcd0', pod: '#e8c35a', 'flower-a': '.95',
        'fall-a': '.75', ff: '#fff3b0', 'ff-a': '0', df: '#3e5a7a', wing: '#9fc3dc', 'df-a': '.8',
      },
      dark: {
        veil: '#1e151b', 'veil-a': '.35', w1: '#241a21', w2: '#1e151b', w3: '#160f14', moon: '#f3e6ea', 'moon-a': '.45', 'rip-a': '.35', rip: '#c7a9b8',
        leaf: '#2e4a3a', leaf2: '#365643', vein: '#1e151b', stem: '#3d5a48', 'leaf-a': '.8',
        p1: '#4a2a3a', p2: '#b4688a', petal: 'url(#lp)', petal2: '#9a5677', petal3: '#7a4560', pod: '#a8893c', 'flower-a': '.75',
        'fall-a': '.5', ff: '#f6e27a', 'ff-a': '.75', df: '#7f9cbc', wing: '#5d7c99', 'df-a': '.5',
      },
      css:
        `.leaf{fill:var(--leaf)}.leaf2{fill:var(--leaf2)}.vein{fill:none;stroke:var(--vein);stroke-width:2;opacity:.45}` +
        `.petal{fill:var(--petal)}.petal2{fill:var(--petal2)}.petal3{fill:var(--petal3)}.pod{fill:var(--pod)}` +
        `.stem{fill:none;stroke:var(--stem);stroke-width:4.5;stroke-linecap:round}` +
        `.rip{fill:none;stroke:var(--rip);stroke-width:1.6;opacity:0;animation:rip 18s ease-out infinite}` +
        `@keyframes rip{0%{transform:scale(.05);opacity:0}12%{opacity:1}100%{transform:scale(1);opacity:0}}` +
        `@keyframes sway{0%,100%{transform:rotate(-1deg)}50%{transform:rotate(1.1deg)}}.sway{animation:sway 20s ease-in-out infinite}` +
        `@keyframes fall{0%{transform:translate(0,0) rotate(0);opacity:0}8%{opacity:1}100%{transform:translate(-160px,1080px) rotate(540deg);opacity:0}}.fall{animation:fall 30s linear infinite}` +
        `@keyframes ff{0%,100%{opacity:0;transform:translate(0,0)}30%{opacity:1}60%{opacity:.4;transform:translate(18px,-30px)}80%{opacity:1}}.ff{transform-box:fill-box;animation:ff 18s ease-in-out infinite}` +
        `.wing{opacity:.75}@keyframes wing{0%,100%{opacity:.85}50%{opacity:.45}}.wing{animation:wing .9s ease-in-out infinite}`,
      body,
    }),
  }
}

// ═════════════════ 5. 琥珀 · 夜读 ═════════════════
function amber() {
  const rand = rng(101)
  const cx = 1405
  const cy = 300
  const R = 200
  // 窗外：梅枝
  let branch = ''
  let blossoms = ''
  const grow = (x, y, ang, len, w, depth) => {
    let px = x
    let py = y
    let a = ang
    const steps = 5
    let d = `M${r1(x)} ${r1(y)}`
    for (let i = 0; i < steps; i++) {
      a += (rand() - 0.5) * 0.7
      px += Math.cos(a) * (len / steps)
      py += Math.sin(a) * (len / steps)
      d += `L${r1(px)} ${r1(py)}`
      if (depth > 0 && rand() < 0.35) grow(px, py, a + (rand() < 0.5 ? -1 : 1) * (0.6 + rand() * 0.5), len * 0.55, w * 0.6, depth - 1)
      if (rand() < 0.55) {
        const bx = px + (rand() - 0.5) * 16
        const by = py + (rand() - 0.5) * 16
        const s = 0.7 + rand() * 0.6
        let f = ''
        for (let k = 0; k < 5; k++) f += `<circle cx="${r1(Math.cos((k * 2 * Math.PI) / 5) * 5 * s)}" cy="${r1(Math.sin((k * 2 * Math.PI) / 5) * 5 * s)}" r="${r1(4.6 * s)}"/>`
        blossoms += `<g transform="translate(${r1(bx)} ${r1(by)})">${f}<circle r="${r1(2.2 * s)}" class="stamen"/></g>`
      }
    }
    branch += `<path d="${d}" style="stroke-width:${r1(w)}"/>`
  }
  grow(cx + R + 40, cy - 50, Math.PI + 0.35, 280, 12, 2)
  grow(cx + R + 20, cy + 100, Math.PI - 0.25, 200, 8, 2)
  // 窗棂：冰裂格
  let lattice = ''
  for (let i = -6; i <= 6; i++) {
    lattice += `M${cx + i * 72} ${cy - R}L${cx + i * 72} ${cy + R}M${cx - R} ${cy + i * 72}L${cx + R} ${cy + i * 72}`
  }
  let motes = ''
  for (let i = 0; i < 30; i++) {
    const left = i % 2 === 0
    const x = left ? 30 + rand() * 360 : 1100 + rand() * 460
    const y = 560 + rand() * 420
    motes += `<circle class="mote m${1 + (i % 3)}" cx="${r1(x)}" cy="${r1(y)}" r="${r1(1.4 + rand() * 2.4)}" style="animation-duration:${r1(20 + rand() * 18)}s;animation-delay:${r1(-rand() * 38)}s"/>`
  }
  // 香炉和轻烟（右下）
  const smoke = (dx, delay, dur) =>
    `<path class="smoke" d="M1500 792C${1492 + dx} 740 ${1522 - dx} 700 ${1500 + dx} 650C${1482 - dx} 600 ${1522 + dx} 560 ${1492 + dx * 2} 500C${1472} 450 ${1512 + dx} 410 ${1502 - dx} 360" style="animation-delay:${delay}s;animation-duration:${dur}s"/>`
  const censer =
    `<g style="fill:var(--wood)"><path d="M1442 860Q1500 905 1558 860L1550 838L1450 838Z"/><rect x="1438" y="828" width="124" height="12" rx="5"/>` +
    `<path d="M1454 880L1446 900L1458 900ZM1546 880L1554 900L1542 900Z"/><rect x="1410" y="900" width="180" height="16" rx="4"/></g>` +
    `<path d="M1500 828L1500 792" style="stroke:var(--wood);stroke-width:2"/><circle cx="1500" cy="792" r="3" class="ember"/>`
  // 一摞书（左下，在会话栏外侧）
  const books =
    `<g style="opacity:var(--book-a)" transform="translate(1235 868)"><rect x="0" y="62" width="150" height="24" rx="4" style="fill:var(--b1)"/><rect x="10" y="38" width="130" height="24" rx="4" style="fill:var(--b2)"/>` +
    `<rect x="4" y="15" width="140" height="23" rx="4" style="fill:var(--b3)"/><path d="M10 74h130M22 50h110M14 26h120" style="stroke:var(--sky2);stroke-width:2;opacity:.45"/></g>`
  const body =
    `<defs><radialGradient id="ag" cx="0" cy="0" r="1" gradientUnits="userSpaceOnUse" gradientTransform="translate(150 120) scale(1000 820)">${stop(0, 'glow')}${stop(0.45, 'glow', 0.4)}${stop(1, 'glow', 0)}</radialGradient>` +
    `<linearGradient id="abg" x1="0" y1="0" x2="0" y2="1">${stop(0, 'bg1')}${stop(1, 'bg2')}</linearGradient>` +
    `<linearGradient id="asky" x1="0" y1="0" x2="0" y2="1">${stop(0, 'sky1')}${stop(1, 'sky2')}</linearGradient>` +
    `<radialGradient id="amoon">${stop(0, 'moon')}${stop(0.3, 'moon')}${stop(0.38, 'moon', 0.4)}${stop(1, 'moon', 0)}</radialGradient>` +
    `<radialGradient id="amg">${stop(0, 'mote')}${stop(0.4, 'mote', 0.55)}${stop(1, 'mote', 0)}</radialGradient>` +
    `<clipPath id="aw"><circle cx="${cx}" cy="${cy}" r="${R}"/></clipPath>` +
    `<linearGradient id="abeam" x1="0" y1="0" x2="1" y2="1">${stop(0, 'beam')}${stop(1, 'beam', 0)}</linearGradient></defs>` +
    `<rect width="${W}" height="${H}" fill="url(#abg)"/>` +
    `<rect class="breathe" width="${W}" height="${H}" fill="url(#ag)"/>` +
    `<path d="M${cx - 200} ${cy + 120}L${cx + 140} ${cy + 220}L${cx - 520} ${H + 40}L${cx - 1100} ${H + 40}Z" fill="url(#abeam)" style="opacity:var(--beam-a)"/>` +
    `<g clip-path="url(#aw)"><rect x="${cx - R}" y="${cy - R}" width="${2 * R}" height="${2 * R}" fill="url(#asky)"/>` +
    `<circle cx="${cx + 70}" cy="${cy - 70}" r="190" fill="url(#amoon)" style="opacity:var(--moon-a)"/>` +
    `<g class="a branchsway" style="transform-origin:${cx + R}px ${cy}px"><g style="fill:none;stroke:var(--branch);stroke-linecap:round">${branch}</g><g style="fill:var(--blossom)">${blossoms}</g></g>` +
    `<path d="${lattice}" style="fill:none;stroke:var(--wood);stroke-width:5;opacity:var(--lattice-a)"/></g>` +
    `<circle cx="${cx}" cy="${cy}" r="${R + 14}" style="fill:none;stroke:var(--wood);stroke-width:28"/>` +
    `<circle cx="${cx}" cy="${cy}" r="${R + 32}" style="fill:none;stroke:var(--wood2);stroke-width:8"/>` +
    books +
    censer +
    `<g style="fill:none;stroke:var(--smoke);stroke-width:3;stroke-linecap:round;opacity:var(--smoke-a)">${smoke(14, 0, 14)}${smoke(-10, -5, 17)}${smoke(20, -10, 15)}</g>` +
    `<g fill="url(#amg)" style="opacity:var(--mote-a)">${motes}</g>`
  return {
    alt: '书房一角：左上角暖黄灯光，右上一扇月洞窗，窗外明月和梅枝，右下香炉升起轻烟，左下一摞书，空中微尘缓缓浮动',
    source: shell({
      light: {
        veil: '#ecdbbd', 'veil-a': '.45', bg1: '#efdfc2', bg2: '#e2cca6', glow: '#fff1d2', sky1: '#cfe0ea', sky2: '#f3e3c8', moon: '#fffaf0', 'moon-a': '.9',
        branch: '#5a3f2b', blossom: '#e6909e', wood: '#7a5636', wood2: '#a07a52', 'lattice-a': '.35', beam: '#fff6e2', 'beam-a': '.5',
        smoke: '#8d7a66', 'smoke-a': '.45', mote: '#a7772f', 'mote-a': '.4', b1: '#8c4a3a', b2: '#3f5a6b', b3: '#b48a4a', 'book-a': '.75',
      },
      dark: {
        veil: '#1b140c', 'veil-a': '.4', bg1: '#1b140c', bg2: '#140e08', glow: '#d98f3a', sky1: '#0b1222', sky2: '#1c2338', moon: '#f6ecd2', 'moon-a': '.85',
        branch: '#0c0906', blossom: '#d7a3b0', wood: '#3a2816', wood2: '#4a3520', 'lattice-a': '.6', beam: '#f2d9a6', 'beam-a': '.07',
        smoke: '#c9b99e', 'smoke-a': '.22', mote: '#f2bb63', 'mote-a': '.7', b1: '#4a241b', b2: '#1f2e38', b3: '#5a4320', 'book-a': '.8',
      },
      css:
        `.stamen{fill:#e8c35a}.ember{fill:#ff8a3d;animation:ember 3s ease-in-out infinite}@keyframes ember{0%,100%{opacity:.6}50%{opacity:1}}` +
        `.breathe{opacity:.9;animation:breathe 18s ease-in-out infinite}@keyframes breathe{0%,100%{opacity:.82}50%{opacity:1}}` +
        `@media (prefers-color-scheme: dark){.breathe{opacity:.19;animation-name:breathe-d}}@keyframes breathe-d{0%,100%{opacity:.16}50%{opacity:.22}}` +
        `@keyframes bs{0%,100%{transform:rotate(-.8deg)}50%{transform:rotate(.8deg)}}.branchsway{animation:bs 16s ease-in-out infinite}` +
        `.smoke{stroke-dasharray:70 520;stroke-dashoffset:590;animation:smoke 14s linear infinite}@keyframes smoke{0%{stroke-dashoffset:590;opacity:0}15%{opacity:1}85%{opacity:.6}100%{stroke-dashoffset:0;opacity:0}}` +
        `.mote{transform-box:fill-box;opacity:0;animation:m1 26s linear infinite}` +
        `@keyframes m1{0%{transform:translate(0,0);opacity:0}15%{opacity:1}85%{opacity:.8}100%{transform:translate(26px,-180px);opacity:0}}` +
        `.m2{animation-name:m2}@keyframes m2{0%{transform:translate(0,0);opacity:0}20%{opacity:.9}80%{opacity:.7}100%{transform:translate(-30px,-150px);opacity:0}}` +
        `.m3{animation-name:m3}@keyframes m3{0%{transform:translate(0,0);opacity:0}25%{opacity:1}50%{transform:translate(14px,-80px)}75%{opacity:.6}100%{transform:translate(-8px,-170px);opacity:0}}`,
      body,
    }),
  }
}

const scenes = { xuan: xuan(), celadon: celadon(), mist: mist(), lotus: lotus(), amber: amber(), ...mascotScenes(), ...travelScenes() }
let out =
  '// 由 tools/gen-scenes.mjs 生成：全部背景场景的 SVG。要改画面请改生成脚本（护眼在 gen-scenes.mjs，吉祥物在 mascot-scenes.mjs，环球在 travel-scenes.mjs）后重新生成，不要手改这里。\n' +
  '// 每个 SVG 用 prefers-color-scheme 跟随明暗模式，用 prefers-reduced-motion 关闭动画。\n\n' +
  'export type Scene = { alt: string; source: string }\n\n' +
  'export const SCENES: Record<string, Scene> = {\n'
for (const [id, s] of Object.entries(scenes)) {
  out += `  ${id}: {\n    alt: ${JSON.stringify(s.alt)},\n    source: ${JSON.stringify(s.source)},\n  },\n`
  console.log(id, s.source.length, 'chars')
  if (s.source.length > 131072) throw new Error(id + ' too large')
}
out += '}\n'
writeFileSync(process.argv[2] ?? new URL('../hooks/scenes.ts', import.meta.url), out)
