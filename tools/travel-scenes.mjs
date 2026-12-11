// 「环球」分类的八个背景场景：小克去各国旅行，一个国家一张。由 gen-scenes.mjs 调用，不单独运行。
// 每张都有：右侧的地标和换上当地打扮的小克、左下带行李的小克、天上一架慢慢飞的小飞机（把八张串成一趟旅行）。
// 零件在 mascot-kit.mjs；版面约定和 mascot-scenes.mjs 相同（右侧 x≈1240–1600，左下 x≈250–590，y 100–900）。
import { FULL, MOON, at, anim, clawd, cloud, defs, finish, g, paint, pix, raster, rect, ridge, shift, sky2, stars } from './mascot-kit.mjs'
import { H, W, r1, rng, stop } from './scene-lib.mjs'

// ───────────── 旅行共用的颜色和零件 ─────────────

const LIGHT = {
  sun: '#f6c667', sun2: '#eab54f', cloud: '#fdfcf8', cloud2: '#e3e9ea', star: '#ffffff', halo: '#fff4d6',
  w: '#fbf6ec', red: '#d4553f', red2: '#b4412f', gold: '#e7b04b', gold2: '#cf9536', blue: '#4f86a6', blue2: '#3d6c8a', green: '#6f9f6c', green2: '#578556',
  wood: '#a87c58', wood2: '#875f42', metal: '#8d8a94', metal2: '#6c6a75', bag: '#5d8a8f', bag2: '#48706f', case: '#c98a4e', case2: '#a86d39', glass: '#a9d5e2',
}
const DARK = {
  sun: '#efe6cb', sun2: '#d0c6a6', cloud: '#2d3547', cloud2: '#252c3d', star: '#e4e8f4', halo: '#8f9cc4',
  w: '#bdb6a8', red: '#a8432f', red2: '#873424', gold: '#b98a35', gold2: '#966f2a', blue: '#33627d', blue2: '#274d64', green: '#3c5f41', green2: '#2f4c34',
  wood: '#5e4534', wood2: '#463226', metal: '#5a5864', metal2: '#43414c', bag: '#36585c', bag2: '#2a4648', case: '#8a5c31', case2: '#6d4724', glass: '#f3cf7c',
}
const scene = (alt, light, dark, css, body) => finish(alt, { ...LIGHT, ...light }, { ...DARK, ...dark }, CSS + css, body)

const CSS =
  `@keyframes plane{0%,100%{transform:translate(0,0)}50%{transform:translate(-150px,16px)}}.plane{animation:plane 90s ease-in-out infinite}` +
  `@keyframes swing{0%,100%{transform:rotate(-3deg)}50%{transform:rotate(3deg)}}.swing{transform-origin:50% 0%;animation:swing 11s ease-in-out infinite}` +
  `.lit{display:none}@media (prefers-color-scheme: dark){.lit{display:inline}}`

/** 小飞机，机头朝左；原点在左上角 */
const plane = (x, y, s = 4) =>
  `<g class="a plane">${at(x, y, s, pix([
    '................aa',
    '...............aaa',
    '..............aaaa',
    '...wwwwwwwwwwwwwww',
    '.wggwgwgwgwgwgwgww',
    'wwwwwwwwwwwwwwwwww',
    '.mmmmmmaaaammmmmm.',
    '.......aaaa.......',
    '........aaaa......',
  ], { a: 'red', w: 'w', g: 'glass', m: 'metal' }))}</g>`

const suitcase = pix(['..kkk..', '..k.k..', 'aaaaaaa', 'abaaaba', 'abacaba', 'abaaaba', 'aaaaaaa', '.k...k.'], { k: 'metal2', a: 'case', b: 'case2', c: 'w' })
/** 背包，画在小克身后（传给 clawd 的 back） */
const pack = rect(-10, -10, 4, 7, 'bag') + rect(-10, -7, 4, 1, 'bag2') + rect(-9, -11, 2, 1, 'bag2')
/** 挂在胸前的相机（传给 front） */
const camera = rect(-2, -5, 5, 3, 'metal2') + rect(0, -4, 1, 1, 'glass') + rect(-1, -6, 2, 1, 'metal2')

// 帽子和头饰，都画在头顶（传给 front）
const HAT = {
  beret: shift(-7, -13, pix(['.....a......', '.aaaaaaaaa..', 'aaaaaaaaaaaa', '.bbbbbbbbbb.'], { a: 'red', b: 'red2' })),
  headband: rect(-6, -10, 12, 1.4, 'w') + rect(-1, -10, 2, 1.4, 'red') + rect(6, -10, 2, 1, 'w') + rect(7, -9, 1, 2, 'w'),
  tirol: shift(-7, -14, pix(['.........r....', '...aaaaaar....', '...aaaaaar....', '...bbbbbbb....', 'aaaaaaaaaaaaaa'], { a: 'green', b: 'gold', r: 'red' })),
  explorer: shift(-8, -14, pix(['....aaaaaaaa....', '...aaaaaaaaaa...', '...bbbbbbbbbb...', 'aaaaaaaaaaaaaaaa'], { a: 'sandhat', b: 'wood' })),
  straw: shift(-9, -14, pix(['.......aaaa.......', '.....aaaaaaaa.....', '...aaabaaaabaaa...', 'aaaaaaaaaaaaaaaaaa'], { a: 'gold', b: 'gold2' })),
  cap: shift(-7, -12, pix(['..aaaaaaaaaa..', '..aaaawwaaaa..', 'bbbbbaaaaaaa..'], { a: 'blue', b: 'blue2', w: 'w' })),
}

/** 左下的背包客：小克 + 背包 + 相机 + 行李箱。extra 是当地的小东西 */
const traveler = (x, y, { hat = '', face = 'open', look = 1 } = {}) =>
  at(x, y, 8, clawd({ face, look, l: 'none', r: 'wave', back: pack, front: hat + camera, blink: 3 })) + at(x + 84, y - 48, 6, suitcase)

// ═════════════════ 中国 · 长城 ═════════════════
function china() {
  // 城墙沿山势起伏：top(x) 是墙顶，按格子取整；墙垛每 4 格一个
  const wall = (x0, x1, s, top, thick, main, side) => {
    let face = ''
    let teeth = ''
    let dark = ''
    let bricks = ''
    for (let x = x0, i = 0; x < x1; x += s, i++) {
      const y = Math.round(top(x) / s) * s
      face += `M${x} ${y}h${s}v${thick}h${-s}z`
      dark += `M${x} ${y + thick}h${s}v${s}h${-s}z`
      if (i % 4 < 2) teeth += `M${x} ${y - s}h${s}v${s}h${-s}z`
      if (i % 5 === 1) bricks += `M${x} ${y + s * (1 + (i % 3))}h${s * 2}v${s / 4}h${-s * 2}z`
    }
    return `<path d="${face}${teeth}" ${paint(main)}/><path d="${dark}${bricks}" ${paint(side)}/>`
  }
  const tower = pix([
    'a.aa.aa.aa.a', 'aaaaaaaaaaaa', 'aaaaaaaaaaaa', 'aibaaibaaiba', 'aibaaibaaiba', 'aaaaaaaaaaaa', 'abbaaaaaabba', 'aaaaaaaaaaaa', 'aaaaiiiaaaaa', 'aaaaiiiaabba', 'aaaaiiiaaaaa', 'bbaaiiiaaaab', 'bbbbbbbbbbbb',
  ], { a: 'wall', b: 'wall2', i: 'door' })
  const farTop = x => 640 - 60 * Math.sin((x - 180) / 120) - (x - 240) * 0.05
  const nearTop = x => 790 - 190 * (Math.max(0, x - 1170) / 430) ** 1.3 - 24 * Math.sin((x - 1170) / 55)
  // 灯笼，原点在绳子顶端
  const lantern = `<g class="fb swing">${rect(-0.3, 0, 0.6, 6, 'wood2')}${shift(-5, 6, pix(['...gggg...', '.rrsrrsrr.', 'rrsrrrrsrr', 'rrsrrrrsrr', 'rrsrrrrsrr', '.rrsrrsrr.', '...gggg...', '....gg....', '....gg....'], { r: 'red', s: 'red2', g: 'gold' }))}</g>`
  // 沙燕风筝
  const kite = pix([
    '......rrr......', '.....rwrwr.....', 'bb...rrrrr...bb', 'bbbbbbrrrbbbbbb', '.bgbbbrrrbbbgb.', '...bbbrrrbbb...', '......rrr......', '.....rrrrr.....', '....bb...bb....', '...bb.....bb...', '..bb.......bb..',
  ], { r: 'red', b: 'blue', g: 'gold', w: 'w' })
  // 糖葫芦
  const haws = rect(8, -15, 0.7, 13, 'gold2') + [-16, -13.6, -11.2, -8.8].map((y, i) => rect(7.2, y, 2.3, 2.1, i % 2 ? 'red2' : 'red')).join('') + rect(7.5, -15.6, 0.7, 0.7, 'w')
  const pine = pix(['....aaaaa....', '..aaaaaaaaa..', '.bbbbaaabbbb.', '......t......', '..aaaaatt....', 'aaaaaaaaaaaa.', '.bbbbbtbbbbb.', '......t..aaaa', '......ttaaaaa', '......t.bbbb.', '......t......', '......tt.....'], { a: 'green', b: 'green2', t: 'wood2' })
  const body =
    defs() + stars(101, 80, r => [r() * W, r() * 520]) + sky2(1330, 215, 7) +
    cloud(250, 130, 8, 1, 110, -30) + cloud(1440, 300, 8, 0, 120, -60) + plane(1020, 96) +
    ridge(17, 600, 190, 20, 'm1', 0.0052) + ridge(44, 690, 150, 20, 'm2', 0.0064) +
    g(wall(200, 660, 8, farTop, 24, 'wallf', 'wallf2') + at(402, farTop(426) - 44, 4, tower), 'opacity:.8') +
    ridge(71, 780, 110, 10, 'm3', 0.0058) +
    wall(1160, 1620, 10, nearTop, 70, 'wall', 'wall2') + at(1448, nearTop(1500) - 88, 9, tower) +
    `<path d="M1150 1020V900H1230V870H1330V850H1620V1020z" ${paint('m4')}/>` + ridge(93, 900, 34, 10, 'm4', 0.006) +
    at(1206, 800, 7, pine) +
    at(1502, 70, 7, lantern) + at(1564, 70, 5.6, lantern) + `<g class="lit"><circle cx="1545" cy="150" r="130" fill="url(#halo)"/></g>` +
    at(1386, 892, 9, clawd({ face: 'happy', r: 'side', l: 'side', front: HAT.straw + haws })) +
    `<path d="M352 800Q330 620 432 420" style="fill:none;stroke:var(--wood2);stroke-width:2" shape-rendering="auto"/><g class="a bob" style="animation-duration:18s">${at(376, 330, 7, kite)}</g>` +
    traveler(400, 896, { look: 0 })
  return scene(
    '中国长城：城墙沿着青山起伏，戴草帽的橙色像素小家伙举着糖葫芦，旁边挂红灯笼，左边背包客小家伙在放沙燕风筝',
    {
      veil: '#e9ead6', 'veil-a': '.6', g1: '#d3e4e0', g2: '#ebecd8', g3: '#e6e2c4', m1: '#c6d8cb', m2: '#adc7b0', m3: '#93b394', m4: '#83a67f',
      wall: '#cdb897', wall2: '#a89070', wallf: '#cdbf9f', wallf2: '#b3a383', door: '#6b5644', sandhat: '#e2c894',
    },
    {
      veil: '#17191a', 'veil-a': '.45', g1: '#0f1420', g2: '#191d26', g3: '#25251f', halo: '#c98a55', m1: '#1d2730', m2: '#1a2429', m3: '#172021', m4: '#1b261e',
      wall: '#6a5d4b', wall2: '#4d4337', wallf: '#463f38', wallf2: '#37322d', door: '#e8b25a', red: '#c24a33', sandhat: '#8f7c57',
    },
    '',
    body,
  )
}

// ═════════════════ 日本 · 富士山 ═════════════════
function japan() {
  // 富士山：两侧内凹的斜坡，雪线参差
  const fuji = pix(raster(76, 34, (x, y) => {
    const dx = x - 37.5
    const wd = 5 + 33 * (y / 33) ** 1.35
    if (Math.abs(dx) > wd) return ''
    const snow = 11 + [0, 3, 1, 4, 0, 2, 5, 1][(x >> 1) % 8]
    return y < snow ? (dx > wd * 0.25 ? 't' : 's') : dx > wd * 0.25 ? 'b' : 'a'
  }), { s: 'snow', t: 'snow2', a: 'fuji', b: 'fuji2' })
  const torii = pix([
    'rr....................rr', 'rrrrrrrrrrrrrrrrrrrrrrrr', '.kkkkkkkkkkkkkkkkkkkkkk.', '....rr.....gg.....rr....', '....rr.....gg.....rr....', '..rrrrrrrrrrrrrrrrrrrr..', '..dddddddddddddddddddd..',
    ...Array(13).fill('....rd............rd....'), '...kkkk..........kkkk...', '...kkkk..........kkkk...',
  ], { r: 'red', d: 'red2', k: 'metal2', g: 'gold' })
  // 樱花枝：从右上角伸进来的树枝，花是一团团小方块
  const rand = rng(88)
  let bloom = ''
  let bloom2 = ''
  for (const [cx, cy, n, R] of [[1590, 110, 46, 90], [1500, 96, 34, 66], [1420, 130, 24, 50], [1560, 220, 26, 52], [1345, 108, 12, 30]]) {
    for (let i = 0; i < n; i++) {
      const a = rand() * 6.283
      const d = R * Math.sqrt(rand())
      const box = `M${Math.round((cx + Math.cos(a) * d) / 8) * 8} ${Math.round((cy + Math.sin(a) * d * 0.7) / 8) * 8}h16v16h-16z`
      if (i % 3) bloom += box
      else bloom2 += box
    }
  }
  const branch = `<path d="M1620 120H1560V112H1500V120H1430V128H1370V136H1340V128H1370V116H1430V108H1500V100H1560V96H1620zM1620 190H1590V206H1560V230H1548V200H1580V180H1620z" ${paint('wood2')}/>`
  let petals = ''
  for (let i = 0; i < 20; i++) {
    const x = i % 4 ? 1250 + rand() * 340 : 260 + rand() * 330
    petals += `<path class="petal" style="animation-duration:${r1(18 + rand() * 12)}s;animation-delay:${r1(-rand() * 30)}s" d="M${Math.round(x)} ${Math.round(280 + rand() * 520)}h8v4h-4v4h-4z"/>`
  }
  // 鲤鱼旗，原点在旗杆顶
  const carp = (c, c2) => pix([`.${c}${c}${c}${c}${c}${c}${c}${c}${c}...${c}`, `${c}ww${c}${c2}${c}${c2}${c}${c2}${c}${c}.${c}${c}`, `${c}wk${c}${c}${c2}${c}${c2}${c}${c2}${c}${c}${c}.`, `.${c}${c}${c}${c}${c}${c}${c}${c}${c}..${c}${c}`], { r: 'red', s: 'red2', b: 'blue', c: 'blue2', g: 'green', h: 'green2', w: 'w', k: 'eye' })
  const koi = rect(-1, -2, 2, 2, 'gold') + rect(-0.5, 0, 1, 62, 'wood') + [['b', 'c', 2], ['r', 's', 8], ['g', 'h', 14]].map(([a, b, y], i) => shift(1, y, `<g class="fb flutter" style="animation-delay:${-i * 2}s">${carp(a, b)}</g>`)).join('')
  const dango = rect(9.8, -14, 0.7, 12, 'gold2') + rect(8, -6, 2.5, 2, 'c1') + rect(9, -15, 2.3, 2.2, 'pink') + rect(9, -12.6, 2.3, 2.2, 'w') + rect(9, -10.2, 2.3, 2.2, 'green')
  const lamp = pix(['...kk...', '.kkkkkk.', 'kkkkkkkk', '..kllk..', '..kllk..', '.kkkkkk.', '...kk...', '...kk...', '...kk...', '.kkkkkk.'], { k: 'stone', l: 'lampl' })
  const body =
    defs() + stars(131, 80, r => [r() * W, r() * 480]) + sky2(1330, 236, 6.4) +
    cloud(270, 170, 8, 2, 110, -30) + plane(1010, 110) +
    at(1024, 432, 10, fuji) + cloud(1130, 610, 9, 2, 130, -40) + cloud(1450, 640, 8, 0, 120, -80) +
    ridge(57, 772, 44, 10, 'm1', 0.005) + `<path d="M0 800h1600v90h-1600z" ${paint('lake')}/>` +
    `<path d="M300 822h120v5h-120zM520 846h90v5h-90zM1180 826h70v5h-70zM1330 850h150v5h-150zM1530 820h60v5h-60zM860 840h120v5h-120z" ${paint('w')} opacity=".4"/>` +
    ridge(39, 900, 34, 10, 'm2', 0.0065) +
    at(1346, 690, 9, torii) + at(1256, 830, 6, lamp) + at(1552, 826, 6, lamp) +
    `<g class="lit"><circle cx="1280" cy="850" r="90" fill="url(#warm)"/><circle cx="1576" cy="846" r="90" fill="url(#warm)"/></g>` +
    branch + `<path d="${bloom}" ${paint('pink')}/><path d="${bloom2}" ${paint('pink2')}/>` + g(petals, 'fill:var(--pink)') +
    at(1452, 898, 9, clawd({ face: 'happy', front: HAT.headband + dango })) +
    at(290, 470, 7, koi) + traveler(430, 898)
  return scene(
    '日本富士山：雪顶的富士山前立着红色鸟居，扎头巾的橙色像素小家伙拿着三色团子，樱花花瓣慢慢飘落，左边有鲤鱼旗和背包客小家伙',
    {
      veil: '#f5e8ea', 'veil-a': '.62', g1: '#d7e2ee', g2: '#f3e4e8', g3: '#f6e6e2', m1: '#c3cfc9', m2: '#a9c09c', lake: '#b9d3dd', fuji: '#8ea3bf', fuji2: '#7a8fac', snow: '#fdfbfa', snow2: '#e3e7ef',
      pink: '#f2aebf', pink2: '#e58da5', stone: '#a5a29f', lampl: '#f3e3b4', warm: '#ffd98a',
    },
    {
      veil: '#1d161b', 'veil-a': '.45', g1: '#12121f', g2: '#211a29', g3: '#2e2230', m1: '#231f2c', m2: '#1c241f', lake: '#1c2636', fuji: '#39435f', fuji2: '#2e3750', snow: '#a9aebf', snow2: '#7f869c',
      pink: '#b0667c', pink2: '#8d4e64', stone: '#4f4d52', lampl: '#ffd98a', warm: '#f0a850', red: '#b4452f',
    },
    `@keyframes petal{0%{transform:translate(40px,-120px);opacity:0}15%{opacity:1}80%{opacity:.9}100%{transform:translate(-60px,170px);opacity:0}}.petal{opacity:.9;animation:petal 24s linear infinite}` +
      `@keyframes flutter{0%,100%{transform:skewY(0)}50%{transform:skewY(5deg)}}.flutter{transform-origin:0% 50%;animation:flutter 6s ease-in-out infinite}`,
    body.replace('</defs>', `<radialGradient id="warm">${stop(0, 'warm', 0.75)}${stop(1, 'warm', 0)}</radialGradient></defs>`),
  )
}

// ═════════════════ 法国 · 巴黎 ═════════════════
function france() {
  // 铁塔：轮廓越往下越张开，内部镂空成格子
  const TH = 66
  const eiffel = raster(34, TH, (x, y) => {
    const dx = Math.abs(x - 16.5)
    if (y < 7) return dx < 1 ? 'a' : ''
    const t = y / TH
    const wd = 1.2 + 14.8 * t ** 2.6
    const deck = y === 24 || y === 25 || y === 42 || y === 43
    if (deck) return dx < wd + 1.6 ? 'b' : ''
    if (dx > wd) return ''
    if (y > 52 && dx < Math.sqrt(Math.max(0, 1 - ((TH - y) / 14) ** 2)) * 8.5) return '' // 底部拱门
    if (y > 43 && y <= 52 && dx < 2 + (y - 43) * 0.3) return ''
    const edge = dx > wd - 1.3
    return edge || (x + y) % 3 === 0 || (x - y + 99) % 3 === 0 ? (x > 16 ? 'b' : 'a') : ''
  })
  // 夜里塔上的灯，一组组慢慢明暗
  const rand = rng(64)
  const glints = [0, 1, 2].map(k => {
    let d = ''
    for (let y = 8 + k; y < TH; y += 3) {
      const row = eiffel[y]
      const xs = [...row].flatMap((c, x) => (c === '.' ? [] : [x]))
      if (xs.length) d += `M${xs[Math.floor(rand() * xs.length)]} ${y}h1v1h-1z`
    }
    return `<path class="tw" d="${d}" ${paint('lampl', `animation-delay:${-k * 3}s`)}/>`
  }).join('')
  // 奥斯曼式楼房：蓝灰孟莎屋顶 + 一排排窗
  const house = (w, floors) => {
    const rows = raster(w, floors * 4 + 6, (x, y) => {
      if (y < 1) return x === 3 || x === w - 4 ? 'c' : ''
      if (y < 5) return x < (y === 1 ? 2 : 1) || x >= w - (y === 1 ? 2 : 1) ? '' : y > 1 && y < 4 && x % 4 === 2 ? 'l' : 'r'
      const f = (y - 5) % 4
      if (f === 0) return 'k'
      return f < 3 && x % 4 > 0 && x % 4 < 3 && x < w - 1 ? 'l' : 'h'
    })
    return pix(rows, { r: 'roof', h: 'house', k: 'house2', l: 'win', c: 'case2' })
  }
  const balloon =
    pix(raster(20, 22, (x, y) => {
      const dx = x - 9.5
      const wd = y < 13 ? Math.sqrt(Math.max(0, 100 - (y - 9.5) ** 2)) : 9.4 - (y - 12) * 0.72
      return Math.abs(dx) > wd ? '' : y === 9 || y === 10 ? 'g' : Math.floor(((dx / Math.max(wd, 1) + 1) / 2) * 4.999) % 2 ? 'w' : Math.abs(dx) < wd * 0.2 ? 'r' : 'b'
    }), { r: 'red', w: 'w', b: 'blue', g: 'gold' }) +
    `<path d="M6 22L7 29M14 22L13 29" style="stroke:var(--wood2);stroke-width:.4"/>` + `<g transform="translate(10 32) scale(.5)">${clawd({ legs: 'none', l: 'none', r: 'wave', blink: 5 })}</g>` + shift(5, 30, pix(['aaaaaaaaaa', 'ababababab', 'bababababa', '.aaaaaaaa.'], { a: 'case', b: 'case2' }))
  const baguette = `<g transform="translate(5 -4) rotate(-38)">${pix(['.aaaaaaaaaaaa.', 'aabaabaabaabaa', '.cccccccccccc.'], { a: 'gold', b: 'w', c: 'gold2' })}</g>`
  const lamp = pix(['...k...', '..kkk..', '.klllk.', '.klllk.', '.klllk.', '..kkk..', ...Array(18).fill('...k...'), '..kkk..', '.kkkkk.'], { k: 'metal2', l: 'lampl' })
  const table = pix(['...m......g....', '..mmm....ggg...', '..mmm....ggg...', 'ttttttttttttttt', '.......k.......', '.......k.......', '.......k.......', '.......k.......', '.....kkkkk.....'], { m: 'w', g: 'red', t: 'w', k: 'metal2' })
  const tree = pix(['..aaaa..', '.aaaaaa.', 'aaaaaaab', 'aaaaaabb', '.aaabbb.', '...t....', '...t....', '...t....'], { a: 'green', b: 'green2', t: 'wood2' })
  const body =
    defs(`<radialGradient id="warm">${stop(0, 'warm', 0.7)}${stop(1, 'warm', 0)}</radialGradient>`) +
    stars(151, 80, r => [r() * W, r() * 520]) + sky2(1310, 190, 6.4, MOON) + cloud(1262, 330, 7, 1, 110, -20) + cloud(250, 520, 8, 0, 120, -50) + plane(1000, 100) +
    at(1180, 720, 5, house(20, 4)) + at(1290, 740, 5, house(16, 3)) + at(1560, 710, 5, house(20, 4)) + at(180, 700, 6, house(20, 4)) + at(306, 724, 6, house(16, 3)) + at(408, 712, 6, house(20, 4)) +
    at(534, 736, 6, house(16, 3)) + g(at(660, 752, 5, house(24, 3)) + at(790, 732, 5, house(20, 4)) + at(900, 752, 5, house(28, 3)) + at(1050, 752, 5, house(22, 3)), 'opacity:.45') +
    `<g class="lit"><circle cx="1460" cy="640" r="300" fill="url(#warm)" opacity=".6"/></g>` +
    at(1324, 336, 8, pix(eiffel, { a: 'iron', b: 'iron2' }) + `<g class="lit">${glints}</g>`) +
    ridge(28, 870, 24, 10, 'm1', 0.006) + [1215, 1270, 1580].map(x => at(x, 806, 7, tree)).join('') + ridge(66, 900, 20, 10, 'm2', 0.007) +
    `<g class="lit"><circle cx="1573" cy="756" r="110" fill="url(#warm)"/></g>` + at(1552, 728, 6, lamp) +
    at(1372, 894, 9, clawd({ face: 'happy', l: 'side', r: 'none', front: HAT.beret + baguette + rect(5, -6, 3, 2, 'c1') })) +
    `<g class="a bob" style="animation-duration:26s">${at(330, 190, 6.5, balloon)}</g>` +
    at(506, 846, 5.6, table) + traveler(368, 898)
  return scene(
    '法国巴黎：埃菲尔铁塔下，戴红色贝雷帽的橙色像素小家伙抱着长棍面包，天上热气球里也坐着一只，街边是楼房、路灯和咖啡桌',
    {
      veil: '#e9e3ec', 'veil-a': '.6', g1: '#cfd8ec', g2: '#eae2ec', g3: '#f4e5de', m1: '#b7cbaa', m2: '#d9cdbb', iron: '#a58672', iron2: '#8a6c5a', house: '#f2e8d8', house2: '#d9cbb6', roof: '#8d9ab0', win: '#a9bccb',
      lampl: '#fbe7ae', warm: '#ffd98a',
    },
    {
      veil: '#1a1721', 'veil-a': '.45', g1: '#12142a', g2: '#1f1b33', g3: '#33263a', m1: '#1c2a22', m2: '#2a2529', iron: '#b5803c', iron2: '#8f622d', house: '#3a3442', house2: '#2d2835', roof: '#272c40', win: '#d9a650',
      lampl: '#ffe6a3', warm: '#f2ad55',
    },
    '',
    body,
  )
}

// ═════════════════ 德国 · 古堡 ═════════════════
function germany() {
  // 阿尔卑斯：尖山带雪顶
  const alp = (w, h) => pix(raster(w, h, (x, y) => {
    const dx = x - (w - 1) / 2
    const wd = (y / h) * (w / 2) + 0.6
    if (Math.abs(dx) > wd) return ''
    const snow = h * 0.3 + [0, 2, 1, 3, 0, 2][x % 6]
    return y < snow ? (dx > 0 ? 't' : 's') : dx > 0 ? 'b' : 'a'
  }), { s: 'snow', t: 'snow2', a: 'alp', b: 'alp2' })
  // 城堡照新天鹅堡的样子简化。塔楼：蓝色尖顶 + 白墙；w 宽、h 墙高、rh 顶高
  const tower = (w, h, rh, flag) => {
    const rows = raster(w + 2, rh + h, (x, y) => {
      const dx = x - (w + 1) / 2
      if (y < rh) return Math.abs(dx) <= ((y + 1) / rh) * ((w + 2) / 2) - 0.1 ? (dx > 0 ? 'q' : 'r') : ''
      if (x === 0 || x === w + 1) return ''
      const c = Math.abs(dx) < 1 && (y - rh) % 6 > 1 && (y - rh) % 6 < 4 ? 'l' : dx > w * 0.2 ? 'k' : 'h'
      return c
    })
    return pix(rows, { r: 'roof', q: 'roof2', h: 'stone', k: 'stone2', l: 'win' }) + (flag ? rect((w + 1) / 2, -4, 0.6, 5, 'metal2') + `<g class="fb flag">${['#2b2523', 'red', 'gold'].map((c, i) => rect((w + 1) / 2 + 0.6, -4 + i * 0.9, 4, 0.9, c)).join('')}</g>` : '')
  }
  const hall = (w, h) => pix(raster(w, h + 6, (x, y) => {
    if (y < 6) return x >= 5 - y && x < w - 5 + y ? 'r' : ''
    return (y - 6) % 5 > 1 && (y - 6) % 5 < 4 && x % 4 === 2 ? 'l' : x > w * 0.75 ? 'k' : 'h'
  }), { r: 'roof', h: 'stone', k: 'stone2', l: 'win' })
  const castle =
    shift(22, 4, tower(5, 40, 12, true)) + shift(0, 22, tower(5, 26, 9)) + shift(4, 26, hall(26, 18)) + shift(27, 20, tower(6, 30, 10, true)) + shift(13, 14, tower(4, 26, 9)) +
    shift(1, 44, pix(['aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa', 'aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaabbb', 'aaaaaaaaaaaadddaaaaaaaaaaaaaaaabbb', 'aaaaaaaaaaadddddaaaaaaaaaaaaaaabbb', 'aaaaaaaaaaadddddaaaaaaaaaaaaaaabbb', 'aaaaaaaaaaadddddaaaaaaaaaaaaaaabbb'], { a: 'stone', b: 'stone2', d: 'wood2' }))
  // 木筋房
  const house = pix([
    '.........rr.........', '.......rrrrrr.......', '.....rrrrrrrrrr.....', '...rrrrrrrrrrrrrr...', '.rrrrrrrrrrrrrrrrrr.', 'rrrrrrrrrrrrrrrrrrrr', '..thhhhhthhthhhhht..', '..tthllhthhthllhtt..', '..thtllhthhthllhht..', '..thhhhhthhthhhhht..', '..tttttttttttttttt..', '..thhhhhthhthhhhht..', '..thllhhtddthhllht..', '..thllhhtddthhllht..', '..tgggghtddthggggt..', '..thhhhhtddthhhhht..',
  ], { r: 'red2', t: 'wood2', h: 'cream', l: 'win', d: 'wood', g: 'green' })
  const p1 = pix(['....a....', '...aab...', '..aaabb..', '...aab...', '..aaabb..', '.aaaabbb.', '..aaabb..', '.aaaabbb.', 'aaaaabbbb', '....t....', '....t....'], { a: 'green', b: 'green2', t: 'wood2' })
  const mug = shift(7, -10, pix(['.wwwww..', 'wwwwwww.', 'gggggaaa', 'ghghg..a', 'ghghg..a', 'ghghgaaa', 'ggggg...'], { w: 'w', g: 'gold', h: 'gold2', a: 'glass2' }))
  const pretzel = pix(['..aaa..aaa..', '.a...aa...a.', 'a...a..a...a', 'a..a....a..a', '.aa......aa.', '..aa....aa..', '...aaaaaa...'], { a: 'case2' })
  const sign = rect(5.5, 0, 1, 14, 'wood2') + shift(0, 1, pix(['aaaaaaaaaaaaaa', 'aaaaaaaaaaaaaa', 'aaaaaaaaaaaaaa', 'aaaaaaaaaaaaaa', 'aaaaaaaaaaaaaa', 'aaaaaaaaaaaaaa', 'aaaaaaaaaaaaaa', 'aaaaaaaaaaaaaa', 'aaaaaaaaaaaaaa'], { a: 'cream' })) + shift(1, 2, pretzel)
  const body =
    defs(`<radialGradient id="warm">${stop(0, 'warm', 0.7)}${stop(1, 'warm', 0)}</radialGradient>`) +
    stars(171, 90, r => [r() * W, r() * 500]) + sky2(1300, 180, 6.4) + cloud(300, 150, 9, 0, 110, -20) + cloud(1262, 320, 6, 1, 120, -60) + plane(1010, 98) +
    at(130, 380, 10, alp(44, 36)) + at(430, 450, 10, alp(34, 30)) + g(at(720, 470, 10, alp(36, 28)) + at(960, 430, 10, alp(40, 32)), 'opacity:.6') + at(1210, 400, 10, alp(44, 36)) +
    ridge(33, 738, 90, 10, 'm1', 0.0056) +
    `<g class="lit"><circle cx="1450" cy="600" r="240" fill="url(#warm)" opacity=".5"/></g>` +
    at(1318, 376, 7, castle) +
    `<path d="M1200 1020V830H1230V800H1260V770H1290V744H1314V724H1592V744H1620V1020z" ${paint('m2')}/>` +
    [[1216, 776, 6], [1262, 756, 5], [1566, 740, 6], [1526, 760, 5]].map(([x, y, s]) => at(x, y, s, p1)).join('') +
    ridge(58, 880, 40, 10, 'm3', 0.006) + ridge(81, 915, 20, 10, 'm4', 0.007) +
    at(246, 764, 7.5, house) + `<g class="lit"><circle cx="322" cy="840" r="130" fill="url(#warm)" opacity=".7"/></g>` +
    at(1518, 818, 5.6, sign) +
    at(1366, 898, 9, clawd({ face: 'happy', front: HAT.tirol + mug })) + traveler(482, 900)
  return scene(
    '德国古堡：阿尔卑斯雪山下的蓝顶城堡，戴绿色羽毛帽的橙色像素小家伙端着大啤酒杯，旁边是碱水结招牌，左边有木筋房和背包客小家伙',
    {
      veil: '#e0eae2', 'veil-a': '.6', g1: '#c4dcea', g2: '#dfeae6', g3: '#e5ecd2', alp: '#a5b7c6', alp2: '#8fa3b5', snow: '#fcfdfd', snow2: '#dfe8ef', m1: '#a9c79e', m2: '#8db383', m3: '#9cc085', m4: '#83ab6e',
      roof: '#5f7fa3', roof2: '#4c698a', stone: '#f3ede2', stone2: '#d8cfc0', win: '#7d95a8', cream: '#f6ecd9', glass2: '#dcecf0', warm: '#ffd98a',
    },
    {
      veil: '#141d1c', 'veil-a': '.45', g1: '#0f1728', g2: '#17232c', g3: '#1d2c26', alp: '#33415a', alp2: '#29354b', snow: '#9aa5bb', snow2: '#727e97', m1: '#1b2c27', m2: '#182722', m3: '#1a2a1f', m4: '#152219',
      roof: '#2b3d5c', roof2: '#22314b', stone: '#6f6a72', stone2: '#55515b', win: '#ffd070', cream: '#8b8071', glass2: '#7d949b', warm: '#f2ad55',
    },
    `@keyframes flag{0%,100%{transform:skewY(0)}50%{transform:skewY(10deg)}}.flag{transform-origin:0% 50%;animation:flag 5s ease-in-out infinite}`,
    body,
  )
}

// ═════════════════ 德国 · 科隆大教堂 ═════════════════
function cologne() {
  // 西立面：双尖塔左右对称，中间是山墙、大花窗和正门。先算每格属于哪座塔（tx 是离塔中线几格），再决定画什么
  const DOM = raster(40, 88, (x, y) => {
    const dx = Math.abs(x - 19.5)
    const tx = Math.abs(dx - 12)
    const shade = x > 19 ? (dx > 12 ? 'b' : 'a') : dx < 12 ? 'b' : 'a' // 每座塔右半边暗一点
    if (y < 34) {
      // 尖顶：镂空石雕，边上每隔几行冒一个卷叶
      if (y < 4) return y === 1 ? (tx < 1.6 ? 'a' : '') : tx < 0.6 ? 'a' : ''
      const wd = 0.6 + ((y - 4) / 30) * 4.6
      if (tx > wd + (y % 4 === 0 ? 1 : 0)) return ''
      return tx > wd - 1 || y % 6 === 3 ? shade : (Math.floor(tx) + y) % 2 ? 'd' : shade
    }
    if (y < 48) {
      // 八角层：两边立着小尖塔
      if (tx > 5.6) return tx < 7 && y > 37 + (tx > 6.4 ? 2 : 0) ? shade : ''
      if (y === 34 || y === 47) return 'c'
      return tx < 1 ? shade : tx < 3 && y > 36 ? 'l' : tx > 4.4 ? 'd' : shade
    }
    if (tx <= 7.5) {
      if (y === 48 || y === 63 || y === 75) return 'c'
      if (tx > 6.4) return shade
      if (tx > 5.4) return 'd'
      if (y > 78) return tx < 2.6 - Math.max(0, 81 - y) ? 'p' : shade
      const top = y < 63 ? 50 : 65
      return tx > 1 && tx < 3.4 && y > top + (tx > 2.4 ? 1 : 0) && y < top + 11 ? 'l' : shade
    }
    // 中间：尖山墙 + 大花窗 + 正门
    if (y < 52 || dx > (y - 51) * 0.7) return ''
    if (y === 64 || y === 75) return 'c'
    if (y < 64) return dx < 2 && y > 57 ? 'l' : 'a'
    if (y < 75) return dx < 3.4 - Math.max(0, 67 - y) ? (dx < 1 ? 'a' : 'l') : 'b'
    return dx < 3.6 - Math.max(0, 80 - y) ? 'p' : 'c'
  })
  const dom = pix(DOM, { a: 'dom', b: 'dom2', c: 'dom3', d: 'dom4', l: 'win', p: 'door' })
  // 霍亨索伦桥：一跨钢拱，下面是桥面和桥墩
  const span = pix(raster(48, 22, (x, y) => {
    const dx = (x - 23.5) / 23.5
    const arch = 1 + 12 * dx * dx
    if (y > 15) return x < 3 || x > 44 ? 'p' : ''
    if (y > 12) return y === 13 ? 'b' : 'a'
    return y >= arch && y < arch + 2 ? 'a' : y > arch && x % 4 === 1 ? 'b' : ''
  }), { a: 'steel', b: 'steel2', p: 'dom2' })
  const train = pix(['.wwwwwwwwwwwwwwwwwwwwwwwwwwwwww', 'wgwggwggwggwggwggwggwggwggwggww', 'rrrrrrrrrrrrrrrrrrrrrrrrrrrrrrr', 'wwwwwwwwwwwwwwwwwwwwwwwwwwwwwww'], { w: 'w', g: 'metal2', r: 'red' })
  // 老城的窄房子：一排彩色的尖山墙
  const gable = c => pix(raster(11, 32, (x, y) => {
    const dx = Math.abs(x - 5)
    if (y < 9) return dx <= Math.floor(y * 0.6) + 0.5 ? (dx > Math.floor(y * 0.6) - 0.5 ? 'r' : y === 6 && dx < 1 ? 'l' : 'h') : ''
    if (y > 27 && dx < 1.5) return 'd'
    return (y - 9) % 6 > 1 && (y - 9) % 6 < 5 && (dx === 2 || dx === 3) ? 'l' : 'h'
  }), { h: c, r: 'wood2', l: 'win', d: 'wood2' })
  // 科隆啤酒：细长直筒杯；另一只手端着圆托盘
  const koelsch = (x, y) => shift(x, y, pix(['www', 'www', 'ggh', 'ggh', 'ggh', 'ggh'], { w: 'w', g: 'gold', h: 'gold2' }))
  const tray = koelsch(-15, -12) + koelsch(-11.5, -12) + rect(-16, -6, 9, 1, 'metal') + rect(-14, -5, 5, 0.6, 'metal2')
  // 狂欢节的红白小丑帽
  const jester = shift(-9, -15, pix(['..rr........ww....', '.rrrr......wwww...', 'grrrrr....wwwwwg..', '..rrrrr..wwwwww...', '...rrrrrrwwwwww...', '...ggggggggggggg..'], { r: 'red', w: 'w', g: 'gold' }))
  const body =
    defs(`<radialGradient id="warm">${stop(0, 'warm', 0.7)}${stop(1, 'warm', 0)}</radialGradient>`) +
    stars(261, 80, r => [r() * W, r() * 480]) + sky2(1318, 196, 6) + cloud(290, 190, 9, 2, 110, -30) + cloud(1400, 130, 7, 1, 120, -60) + plane(1004, 100) +
    ridge(27, 770, 30, 10, 'm1', 0.005) +
    `<path d="M0 786h1600v90h-1600z" ${paint('lake')}/><path d="M560 818h110v5h-110zM760 840h130v5h-130zM980 812h90v5h-90zM1110 846h120v5h-120z" ${paint('w')} opacity=".4"/>` +
    at(474, 646, 8, span) + at(858, 646, 8, span) + `<g class="a rail">${at(600, 726, 6, train)}</g>` +
    ['h1', 'h2', 'h3', 'h4', 'h1'].map((c, i) => at(176 + i * 64, 640 + [12, 0, 20, 6, 16][i], 6, gable(c))).join('') +
    `<path d="M0 840H500V850H520V860H540V1020H0zM1600 820H1300V830H1276V842H1256V1020H1600z" ${paint('m2')}/>` +
    `<g class="lit"><circle cx="1450" cy="590" r="270" fill="url(#warm)" opacity=".55"/></g>` +
    at(1330, 298, 6, dom) +
    ridge(73, 900, 24, 10, 'm3', 0.006) +
    at(1398, 896, 9, clawd({ face: 'happy', front: jester + tray + koelsch(8, -11) })) + traveler(392, 898)
  return scene(
    '德国科隆：莱茵河边的双尖塔大教堂，戴红白小丑帽的橙色像素小家伙端着一托盘细长杯啤酒，后面火车慢慢开过钢拱桥，左边是彩色尖顶老房子和背包客小家伙',
    {
      veil: '#ece6e1', 'veil-a': '.6', g1: '#cbdbe6', g2: '#ece6e1', g3: '#f3e2d2', m1: '#b9c8b4', m2: '#cfc4b6', m3: '#a9bf97', lake: '#a3c1cd',
      dom: '#a39b94', dom2: '#8b837d', dom3: '#bdb5ac', dom4: '#6f6863', door: '#5a4a40', win: '#5f7488', steel: '#7c9c8c', steel2: '#648273', h1: '#e8b98a', h2: '#a9c4c9', h3: '#e6cf93', h4: '#d99a86', warm: '#ffd98a',
    },
    {
      veil: '#1a1817', 'veil-a': '.45', g1: '#101425', g2: '#1d1d2b', g3: '#2c2426', m1: '#1c2523', m2: '#2a2625', m3: '#1c261c', lake: '#182636',
      dom: '#8a7a5c', dom2: '#6d6049', dom3: '#a08f6c', dom4: '#40382d', door: '#2a211a', win: '#ffcf73', steel: '#3f5c50', steel2: '#31493f', h1: '#6b5340', h2: '#42565c', h3: '#6c5f40', h4: '#664640', warm: '#f2ad55',
    },
    `@keyframes rail{0%,100%{transform:translateX(-60px)}50%{transform:translateX(260px)}}.rail{animation:rail 70s ease-in-out infinite}`,
    body,
  )
}

// ═════════════════ 冰岛 · 极光 ═════════════════
function iceland() {
  // 极光（只在夜晚）：一条条竖光带，底边沿波浪走，往上渐渐淡掉
  const curtain = (base, amp, f, p, h, id, delay) => {
    let d = ''
    for (let x = -20; x < 1620; x += 20) {
      const y = Math.round((base + amp * Math.sin(x * f + p) + amp * 0.4 * Math.sin(x * f * 2.6 + p)) / 10) * 10
      const tall = Math.round(h * (0.7 + 0.3 * Math.sin(x * 0.031 + p)) / 10) * 10
      d += `<rect x="${x}" y="${y - tall}" width="20" height="${tall}"/>`
    }
    return `<g class="aur" style="fill:url(#${id});animation-delay:${delay}s">${d}</g>`
  }
  const aurora = `<g class="night">${curtain(330, 50, 0.0052, 0.6, 250, 'au2', -6)}${curtain(440, 62, 0.0044, 2.2, 270, 'au1', 0)}</g>`
  const glacier = (w, h, k) => pix(raster(w, h, (x, y) => {
    const dx = x - (w - 1) / 2
    const wd = (y / h) ** 0.8 * (w / 2) + 2.6
    if (Math.abs(dx) > wd) return ''
    const snow = h * 0.62 + [0, 4, 1, 6, 2, 0, 5, 3][(x + k) % 8]
    return y < snow ? (dx > wd * 0.2 ? 't' : 's') : dx > wd * 0.2 ? 'b' : 'a'
  }), { s: 'snow', t: 'snow2', a: 'alp', b: 'alp2' })
  // 哈尔格林姆教堂：中间高塔，两翼像玄武岩石柱一级级往下
  const church = pix(raster(37, 52, (x, y) => {
    const dx = Math.abs(x - 18)
    if (y < 4) return dx < 0.5 || (y === 1 && dx < 1.5) ? 'd' : ''
    const top = dx < 4 ? 4 + dx * 1.6 : 19 + 27 * ((dx - 4) / 14) ** 0.55
    if (y < top) return ''
    if (dx < 2.5 && y > 43) return dx < 1.5 || y > 44 ? 'p' : 'd'
    if (dx < 1 && y > 20 && y < 38) return 'l'
    if (dx < 2.5 && y > 11 && y < 16) return 'l'
    return dx % 3 === 1 ? 'd' : x > 18 ? 'b' : 'a'
  }), { a: 'stone', b: 'stone2', d: 'stone3', l: 'win', p: 'wood2' })
  // 海鹦
  const puffin = pix(['..kkkk...', '.kkwwwk..', '.kkwewoy.', '.kkwwwor.', '.kkkkkk..', 'kkkwwww..', 'kkkwwww..', 'kkkwwww..', '.kkkwww..', '..kkww...', '...o.o...', '..oo.oo..'], { k: 'puff', w: 'w', e: 'eye', o: 'orange', y: 'gold', r: 'red' })
  // 草皮屋：草顶、白木墙、红门
  const turf = pix(raster(24, 17, (x, y) => {
    const dx = Math.abs(x - 11.5)
    if (y < 10) {
      if (dx > y * 1.25 + 1) return ''
      return dx > y * 1.25 - 2.2 || y < 2 ? ((x * 3 + y) % 5 === 0 ? 'h' : 'g') : 'w'
    }
    if (dx > 9.5) return 'h'
    return dx < 2 && y > 9 ? 'r' : dx > 4 && dx < 8 && y > 10 && y < 14 ? 'l' : x % 3 === 0 ? 'v' : 'w'
  }), { g: 'green', h: 'green2', w: 'w', v: 'snow2', r: 'red', l: 'lampl' })
  // 间歇泉：一股水柱，慢慢高一点、矮一点
  const puffs = [[8, 5, 4.6], [4, 9, 3.8], [12, 9, 4.2], [7, 13, 4.4], [10, 18, 3.4], [7, 23, 2.8], [8, 28, 2.2], [8, 33, 1.8]]
  const geyser = `<g class="fb gey">${pix(raster(18, 35, (x, y) => {
    const inside = (px, py) => puffs.some(([a, b, r]) => Math.hypot(px - a, py - b) < r)
    return !inside(x, y) ? '' : inside(x + 2, y + 1) ? 's' : 't'
  }), { s: 'steam', t: 'snow2' })}</g>`
  // 温泉：一圈黑石头围着乳蓝色的水
  const pool = raster(46, 15, (x, y) => {
    const r = ((x - 22.5) / 23) ** 2 + ((y - 7) / 7.6) ** 2
    if (r > 1) return ''
    if (r > 0.74) return (x * 7 + y * 5) % 9 < 3 ? 'j' : 'k'
    return (x + y * 7) % 19 < 3 && y % 3 === 0 ? 'w' : 'a'
  })
  const steam = (x, y, delay) => `<path class="rise" style="animation-duration:18s;animation-delay:${delay}s" d="M${x} ${y}h8v16h8v16h-8v16h-8v-16h8v-16h-8z"/>`
  const beanie = shift(-7, -14, pix(['......ww......', '.....wwww.....', '..rrrrrrrrrr..', '.rwrrwrrwrrwr.', '.bbbbbbbbbbbb.'], { r: 'red', w: 'w', b: 'blue' })) + rect(-6, -3.4, 12, 1.6, 'blue') + rect(3, -2, 2, 2, 'blue2')
  const towel = shift(-4, -12.4, pix(['.wwwwww.', 'wwwwwwww', 'bwbwbwbw'], { w: 'w', b: 'blue' }))
  const soak = clawd({ face: 'sleep', l: 'none', r: 'none', legs: 'none', front: towel })
  const body =
    defs(`<linearGradient id="au1" x1="0" y1="0" x2="0" y2="1">${stop(0, 'au1', 0)}${stop(0.75, 'au1', 0.5)}${stop(1, 'au1', 0.1)}</linearGradient><linearGradient id="au2" x1="0" y1="0" x2="0" y2="1">${stop(0, 'au2', 0)}${stop(0.75, 'au2', 0.42)}${stop(1, 'au2', 0.05)}</linearGradient><radialGradient id="warm">${stop(0, 'warm', 0.7)}${stop(1, 'warm', 0)}</radialGradient>`) +
    stars(301, 110, r => [r() * W, r() * 560]) + aurora + sky2(1316, 200, 6, MOON) + cloud(270, 150, 8, 0, 110, -20) + cloud(1450, 170, 7, 1, 120, -60) + plane(1004, 100) +
    at(150, 440, 10, glacier(50, 34, 1)) + at(540, 520, 10, glacier(44, 26, 3)) + g(at(900, 500, 10, glacier(52, 28, 5)), 'opacity:.8') + at(1220, 450, 10, glacier(46, 34, 2)) +
    ridge(35, 770, 40, 10, 'm1', 0.0052) +
    `<g class="lit"><circle cx="1480" cy="640" r="220" fill="url(#warm)" opacity=".5"/></g>` + at(1360, 470, 6.4, church) +
    ridge(62, 830, 36, 10, 'm2', 0.006) +
    at(244, 742, 6.5, turf) + `<g class="lit"><circle cx="328" cy="826" r="110" fill="url(#warm)" opacity=".7"/></g>` +
    at(506, 640, 6, geyser) + ridge(87, 900, 26, 10, 'm3', 0.0064) +
    at(1236, 806, 7.6, pix(pool, { a: 'pool', w: 'pool2', k: 'rock', j: 'rock2' })) +
    at(1404, 880, 8.4, `<g class="fb breath">${soak}</g>`) + `<path d="M1322 864h30v-6h104v6h30v22h-164z" ${paint('pool')}/><path d="M1336 872h26v5h-26zM1440 868h30v5h-30z" ${paint('pool2')}/>` +
    g(steam(1300, 800, -2) + steam(1372, 780, -9) + steam(1476, 790, -5) + steam(1530, 806, -14), 'fill:var(--steam);opacity:.75') +
    at(1534, 762, 6.4, puffin) + at(1262, 780, 5, puffin) +
    at(426, 898, 8, clawd({ look: 1, l: 'none', r: 'wave', back: pack, front: beanie, blink: 3 })) + at(510, 850, 6, suitcase)
  return scene(
    '冰岛：冰川和哈尔格林姆教堂前，橙色像素小家伙头顶毛巾泡在冒热气的蓝色温泉里，旁边站着海鹦，左边有草皮屋、间歇泉和戴毛线帽的背包客小家伙，夜晚满天极光',
    {
      veil: '#e2edf0', 'veil-a': '.6', g1: '#bcd9e6', g2: '#e0edf0', g3: '#f4e8dc', snow: '#fcfeff', snow2: '#b4ccd9', alp: '#7f95a4', alp2: '#6b8292', m1: '#b7c6b3', m2: '#a3b698', m3: '#8fa683',
      stone: '#e9e5df', stone2: '#d2cdc6', stone3: '#b9b4ae', win: '#7d95a8', pool: '#8fd0da', pool2: '#c3e8ec', rock: '#55565d', rock2: '#6c6d75', steam: '#ffffff', puff: '#2f3238', orange: '#e88a3c', lampl: '#a9bccb', warm: '#ffd98a', au1: '#6fe0a8', au2: '#8f8be0',
    },
    {
      veil: '#111a20', 'veil-a': '.58', g1: '#0b1222', g2: '#10202c', g3: '#16302f', snow: '#8fa5b8', snow2: '#667d92', alp: '#2c3b4a', alp2: '#23303d', m1: '#17262a', m2: '#162520', m3: '#13201b',
      stone: '#726d69', stone2: '#5b5754', stone3: '#454240', win: '#ffd070', pool: '#3a8793', pool2: '#62adb5', rock: '#24262c', rock2: '#32353c', steam: '#b9cdd6', puff: '#1b1d22', orange: '#b96a2c', lampl: '#ffd98a', warm: '#f2ad55', au1: '#4fe39c', au2: '#8d7df0',
    },
    `@keyframes aur{0%,100%{opacity:1}50%{opacity:.5}}.aur{animation:aur 24s ease-in-out infinite}` +
      `@keyframes gey{0%,100%{transform:scaleY(1)}50%{transform:scaleY(.72)}}.gey{transform-origin:50% 100%;animation:gey 14s ease-in-out infinite}`,
    body,
  )
}

// ═════════════════ 埃及 · 金字塔 ═════════════════
function egypt() {
  const pyramid = h => pix(raster(h * 2, h, (x, y) => {
    const dx = x - (h - 0.5)
    const split = y * 0.28
    if (Math.abs(dx) > y + 0.5) return ''
    const right = dx > split
    const line = y % 4 === 3
    const joint = (x * 3 + (y >> 2) * 5) % 11 === 0
    return right ? (line ? 'd' : 'c') : line || joint ? 'b' : 'a'
  }), { a: 'py1', b: 'py2', c: 'py3', d: 'py4' })
  // 小克狮身人面像：法老头巾 + 沙石色的小克 + 趴着的身子，正面朝左下
  const nemes = pix(raster(20, 12, (x, y) => {
    const dx = Math.abs(x - 9.5)
    return dx > Math.min(10, 7.5 + y * 0.5) ? '' : y % 2 ? 'b' : 'a'
  }), { a: 'gold', b: 'blue2' })
  const sphinx =
    shift(6, -9, pix(raster(26, 9, (x, y) => (y < 3 && x < 4 - y ? '' : x > 22 + (y > 2 ? 4 : y) ? '' : (x * 5 + y * 3) % 17 === 0 ? 'b' : y === 8 ? 'b' : 'a')), { a: 'stone', b: 'stone2' })) +
    shift(-10, -18, nemes) +
    `<g style="--c1:var(--stone);--c2:var(--stone2);--blush:var(--stone2)">${shift(0, -5, clawd({ l: 'none', r: 'none', legs: 'none', face: 'open', blink: 1 }))}</g>` +
    shift(-7, -16, pix(['gggggggggggggg', '......rr......'], { g: 'gold', r: 'red' })) +
    shift(-13, -5, pix(['.aaaaaaaa..aaaaaaaa.', 'aaaaaaaaaaaaaaaaaaaa', 'aaaaaaaaabaaaaaaaaaa', 'abababaaabaabababaaa', 'bbbbbbbbbbbbbbbbbbbb'], { a: 'stone', b: 'stone2' }))
  const camel = pix([
    '..............................', '.aaaa.........................', 'akaaaa..........aaaa..........', 'aaaaaa.........aaaaaa.........', '...aaa........aaaaaaaa........', '...aaa......aaaaaaaaaaaaa.....', '...aaaa...aaaaaaaaaaaaaaaaa...', '....aaaaaaaaaaaaaaaaaaaaaaaa..', '.....aaaaaaaaaaaaaaaaaaaaaa.a.', '......aaaaaaaaaaaaaaaaaaaaa.a.', '........aabaaaaaaaaaabaaaa..b.', '........aa.bb.......aa.bb.....', '........aa.bb.......aa.bb.....', '........aa.bb.......aa.bb.....', '........aa.bb.......aa.bb.....', '........bb.bb.......bb.bb.....',
  ], { a: 'camel', b: 'camel2', k: 'eye' })
  const saddle = pix(['rgrgrgrg', 'rrrrrrrr', 'grgrgrgr', 'rrrrrrrr', '.g.g.g.g'], { r: 'red', g: 'gold' })
  const palm = pix(['..aaa....aaa..', '.aaaaa..aaaaa.', 'aa..aaaaaa..aa', 'a..aaabbaaa..a', '..aaa.tt.aaa..', '..a...tt...a..', '......tt......', '.....tu.......', '.....tt.......', '.....tu.......', '.....tt.......', '.....tu.......', '.....tt.......', '.....tu.......', '....ttt.......'], { a: 'green', b: 'green2', t: 'wood', u: 'wood2' })
  const rider = at(1372, 896, 7, `<g transform="translate(-15 -16)">${camel}</g>`) + at(1389, 812, 7, shift(-4, 0, saddle)) + `<g class="a ride">${at(1389, 828, 6.6, clawd({ face: 'open', legs: 'none', l: 'side', r: 'wave', look: -1, blink: 2, front: HAT.explorer }))}</g>`
  const body =
    defs() + stars(191, 110, r => [r() * W, r() * 520]) + sky2(1340, 200, 8, MOON) + cloud(1420, 150, 7, 1, 120, -60) + plane(980, 104) +
    ridge(21, 690, 60, 10, 'm1', 0.004) +
    at(1204, 396, 10, pyramid(33)) + at(1110, 570, 8, pyramid(20)) + at(250, 530, 9, pyramid(21)) + at(150, 610, 8, pyramid(14)) +
    ridge(47, 760, 50, 10, 'm2', 0.0048) +
    at(1512, 786, 7.5, sphinx) +
    ridge(68, 850, 44, 10, 'm3', 0.0056) + at(540, 770, 6, palm) + ridge(90, 905, 30, 10, 'm4', 0.0064) +
    rider + traveler(402, 900, { hat: HAT.straw, face: 'shades' })
  return scene(
    '埃及金字塔：戴探险帽的橙色像素小家伙骑着骆驼，身后是三座金字塔和一尊长着小家伙脸的狮身人面像，左边戴墨镜的背包客小家伙拖着行李箱',
    {
      veil: '#f2e5c8', 'veil-a': '.6', g1: '#f0dcb0', g2: '#f5e7c8', g3: '#f0d9a8', sun: '#f3a84f', halo: '#fff0c8', py1: '#e3bd7d', py2: '#cfa466', py3: '#bd8e55', py4: '#a87b46', m1: '#ecd3a0', m2: '#e6c88f', m3: '#dfbd80', m4: '#d6b072',
      stone: '#d9b27a', stone2: '#b98d57', camel: '#b98a58', camel2: '#976c42', sandhat: '#f0e2c0',
    },
    {
      veil: '#191713', 'veil-a': '.45', g1: '#101528', g2: '#1e2033', g3: '#33291f', halo: '#8a93bd', py1: '#6b5840', py2: '#594935', py3: '#453828', py4: '#392e21', m1: '#2e2a2a', m2: '#312a22', m3: '#2d261c', m4: '#282117',
      stone: '#85694a', stone2: '#634d36', camel: '#6b5036', camel2: '#533d29', sandhat: '#a39677',
    },
    `@keyframes ride{0%,100%{transform:translateY(0)}50%{transform:translateY(4px)}}.ride{animation:ride 5s ease-in-out infinite}`,
    body,
  )
}

// ═════════════════ 美国 · 纽约 ═════════════════
function usa() {
  // 天际线：每栋楼一个矩形，窗户按随机亮灯
  const rand = rng(212)
  const skyline = (list, c, winOp) => {
    let b = ''
    let off = ''
    let on = ''
    for (const [x, w, h, top] of list) {
      const y = 830 - h
      b += `M${x} ${y}h${w}V860h${-w}z`
      if (top === 'spire') b += `M${x + w / 2 - 16} ${y - 24}h32v24h-32zM${x + w / 2 - 8} ${y - 48}h16v24h-16zM${x + w / 2 - 2} ${y - 100}h4v52h-4z`
      if (top === 'step') b += `M${x + 12} ${y - 16}h${w - 24}v16h${-(w - 24)}z`
      if (top === 'tank') b += `M${x + 10} ${y - 24}h20v16h-20zM${x + 12} ${y - 8}h3v8h-3zM${x + 25} ${y - 8}h3v8h-3z`
      for (let wy = y + 14; wy < 815; wy += 20) for (let wx = x + 8; wx < x + w - 10; wx += 16) {
        const box = `M${wx} ${wy}h7v9h-7z`
        if (rand() < 0.42) on += box
        else if (rand() < 0.7) off += box
      }
    }
    return `<path d="${b}" ${paint(c)}/><path d="${off}" ${paint('winoff', `opacity:${winOp}`)}/><path d="${on}" ${paint('win', `opacity:${winOp}`)}/>`
  }
  const far = skyline([[180, 70, 230], [262, 56, 300, 'step'], [330, 80, 200], [420, 60, 360, 'spire'], [490, 76, 240], [576, 60, 180, 'tank'], [1180, 66, 250, 'step'], [1256, 54, 330], [1500, 64, 380, 'spire'], [1570, 60, 260]], 'city1', 0.8)
  const mid = skyline([[650, 80, 160], [742, 60, 220], [815, 90, 140], [920, 64, 200, 'step'], [1000, 84, 150], [1096, 66, 190]], 'city1', 0.5)
  // 小克自由女神：铜绿色的小克站在基座上
  const crown = shift(-7, -14.4, pix(['......a......', '.a....a....a.', '..a...a...a..', 'a..a.aaa.a..a', '.aaaaaaaaaaa.', '.bbbbbbbbbbb.'], { a: 'cop', b: 'cop2' }))
  const torch = shift(6.4, -21, pix(['..f..', '.fff.', '.fgf.', '.fgf.', 'ccccc', '.ccc.', '..c..'], { f: 'flame', g: 'lampl', c: 'cop2' }))
  const robe = pix(raster(16, 12, (x, y) => (x < 2 - y * 0.2 || x > 13 + y * 0.2 ? '' : (x + (y >> 2)) % 4 === 1 ? 'b' : 'a')), { a: 'cop', b: 'cop2' })
  const tablet = shift(-10, -6, pix(['aaaa', 'abba', 'aaaa', 'abba', 'aaaa'], { a: 'cop2', b: 'cop' }))
  const pedestal = pix(raster(26, 22, (x, y) => {
    const m = y < 3 ? 2 : y < 15 ? 4 : y < 18 ? 2 : 0
    return x < m || x >= 26 - m ? '' : y === 2 || y === 14 || y === 17 ? 'b' : y > 5 && y < 13 && (x - 4) % 5 > 0 && (x - 4) % 5 < 4 && x > 7 && x < 19 && x % 5 === 2 ? 'b' : x > 17 ? 'b' : 'a'
  }), { a: 'ped', b: 'ped2' })
  const liberty =
    shift(-13, 10, pedestal) + shift(-8, -2, robe) +
    `<g style="--c1:var(--cop);--c2:var(--cop2);--blush:var(--cop2)">${clawd({ face: 'open', l: 'side', r: 'none', legs: 'none', blink: 4 })}${rect(6, -14, 2.6, 8, 'c1')}</g>` + crown + tablet + shift(-0.6, 0, torch)
  const taxi = (pax = '') => `<g transform="translate(10 1.6) scale(.5)">${pax}</g>` + pix([
    '......kkkkkkk.........', '....yyyyyyyyyyy.......', '...yy...yyy...yy......', '..yyy...yyy...yyy.....', 'yyyyyyyyyyyyyyyyyyyyy.', 'lyyyyyyyyyyyyyyyyyyyyr', 'yykykykykykykykykykyyy', 'yyy.kk.yyyyyyyy.kk.yyy', '...kmmk........kmmk...', '....kk..........kk....',
  ], { y: 'gold', k: 'metal2', m: 'w', l: 'lampl', r: 'red' })
  const hotdog = shift(7, -8, pix(['.rrrrrrr.', 'rgrgrgrgr', 'bbbbbbbbb', '.bbbbbbb.'], { r: 'red', g: 'gold', b: 'case' }))
  const body =
    defs(`<radialGradient id="warm">${stop(0, 'warm', 0.75)}${stop(1, 'warm', 0)}</radialGradient>`) +
    stars(231, 60, r => [r() * W, r() * 420]) + sky2(1316, 210, 6.4, FULL) + cloud(280, 170, 9, 2, 110, -30) + cloud(1440, 130, 7, 0, 120, -70) + plane(1000, 98) +
    far + g(mid, 'opacity:.5') +
    `<path d="M0 826h1600v60h-1600z" ${paint('lake')}/><path d="M260 842h90v5h-90zM480 858h120v5h-120zM1190 844h60v5h-60zM760 850h110v5h-110zM1540 846h50v5h-50z" ${paint('w')} opacity=".4"/>` +
    `<g class="lit"><circle cx="1478" cy="372" r="130" fill="url(#warm)"/></g>` +
    at(1412, 560, 8.6, liberty) +
    ridge(19, 880, 14, 10, 'm1', 0.006) + `<path d="M0 896h1600v130h-1600z" ${paint('road')}/><path d="M0 890h1600v8h-1600z" ${paint('curb')}/>` +
    at(1500, 893, 8, clawd({ face: 'happy', l: 'side', r: 'none', look: -1, front: HAT.cap + `<g transform="scale(-1 1)">${hotdog}</g>` })) +
    `<g class="a cab">${at(236, 822, 8.4, taxi(clawd({ legs: 'none', l: 'none', r: 'none' })))}</g>` + traveler(474, 894)
  return scene(
    '美国纽约：自由女神像是一只铜绿色的像素小家伙，举着火炬站在基座上，旁边戴棒球帽的小家伙拿着热狗，左边是黄色出租车和背包客小家伙，后面是高楼天际线',
    {
      veil: '#e4e9ed', 'veil-a': '.62', g1: '#c9dbe8', g2: '#e5eaee', g3: '#f1e6dc', city1: '#a9bacb', win: '#eaf1f5', winoff: '#8fa2b5', lake: '#9dc0cf', m1: '#a9c19a', road: '#b9bcc2', curb: '#d5d6d6',
      cop: '#86bba6', cop2: '#659c88', ped: '#d8cab2', ped2: '#b8a88d', flame: '#f0913e', lampl: '#fbe7ae', warm: '#ffd98a',
    },
    {
      veil: '#151b24', 'veil-a': '.45', g1: '#0f1526', g2: '#1a2236', g3: '#2f2a3c', city1: '#252f45', win: '#f1c468', winoff: '#1c2437', lake: '#182a3c', m1: '#1a281f', road: '#22252d', curb: '#383b44',
      cop: '#4f8674', cop2: '#3a6657', ped: '#6b604f', ped2: '#51483b', flame: '#f08a35', lampl: '#ffe6a3', warm: '#f2ad55',
    },
    `@keyframes cab{0%,70%,100%{transform:translateX(0)}82%,88%{transform:translateX(-18px)}}.cab{animation:cab 22s ease-in-out infinite}`,
    body,
  )
}

export const travelScenes = () => ({ china: china(), japan: japan(), france: france(), germany: germany(), cologne: cologne(), iceland: iceland(), egypt: egypt(), usa: usa() })
