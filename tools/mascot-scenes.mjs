// 「吉祥物」分类的五个背景场景：像素画风的橙色小家伙（下文叫“小克”）在不同地方过日子。
// 由 gen-scenes.mjs 调用，不单独运行。零件在 mascot-kit.mjs，画布约定见 gen-scenes.mjs 开头：主体放右侧 x≈1240–1600，
// 左下 x≈260–580 放一个小配角，中间正文区只放渐变和很淡的东西。宽屏窗口会裁掉上下各约 70，重要内容放在 y 100–900。
import { CLOUDS, MOON, SUN, anim, at, clawd, cloud, defs, disc, finish, g, paint, pix, raster, rect, ridge, shift, sky2, stars } from './mascot-kit.mjs'
import { H, W, r1, rng, stop } from './scene-lib.mjs'

// ═════════════════ 1. 敲码 · 小屋 ═════════════════
function desk() {
  // 墙纸：稀疏的小加号
  let paper = ''
  for (let y = 60, k = 0; y < 840; y += 80, k++) for (let x = k % 2 ? 60 : 110; x < W; x += 100) paper += `M${x} ${y}h4v4h-4zM${x - 4} ${y + 4}h12v4h-12zM${x} ${y + 8}h4v4h-4z`

  // 窗：外框 30×28 格，窗外是天
  const win =
    rect(-1, -1, 32, 30, 'wood2') + rect(0, 0, 30, 28, 'pane') +
    `<g class="day">${at(17, 4, 0.8, pix(SUN, { a: 'sun' }))}${at(1, 6, 0.8, pix(CLOUDS[1], { o: 'cloud', s: 'cloud2' }))}</g>` +
    `<g class="night">${at(17, 4, 0.8, pix(MOON, { a: 'sun' }))}<path d="M4 4h1v1h-1zM9 9h1v1h-1zM5 17h1v1h-1zM12 4h1v1h-1zM25 19h1v1h-1zM12 20h1v1h-1z" ${paint('star')}/></g>` +
    `<path d="M0 28v-5h4v-2h5v2h4v2h6v-3h5v2h6v6z" ${paint('hill')}/>` +
    rect(14, 0, 2, 28, 'wood2') + rect(0, 13, 30, 2, 'wood2') + rect(-3, 28, 36, 2, 'wood')
  const cactus = pix(['...g....', '...gg...', 'g..gg..g', 'g..gg..g', 'ggggg..g', '...ggggg', '...gg...', '...gg...', '.pppppp.', '.pppppp.', '..pppp..'], { g: 'leaf', p: 'pot' })

  // 书架
  const books = pix(
    ['..aa..........ee......', '..aabb....ddd.ee......', 'ccaabb....ddd.ee..ff..', 'ccaabb.gg.ddd.ee.ff...', 'ccaabb.gg.ddd.eeff....', 'ccaabb.gg.ddd.eff.....'],
    { a: 'b1', b: 'b2', c: 'b3', d: 'b2', e: 'b1', f: 'b3', g: 'b4' },
  )
  const shelf = at(1312, 514, 10, books) + `<path d="M1290 574h280v14h-280zM1320 588h14v22h-14zM1526 588h14v22h-14z" ${paint('wood')}/>`

  // 桌子、电脑、杯子、台灯
  const table = `<path d="M1216 800h420v20h-420z" ${paint('wood')}/><path d="M1216 820h420v10h-420zM1240 830h24v180h-24zM1440 830h180v180h-180z" ${paint('wood2')}/><path d="M1456 850h150v54h-150zM1456 918h150v54h-150z" ${paint('wood')}/><path d="M1522 872h20v8h-20zM1522 940h20v8h-20z" ${paint('wood2')}/>`
  const laptop = pix(
    ['kkkkkkkkkkkkkkkk', 'kllllllllllllllk', 'kllllllllllllllk', 'kllllhhlhhlllllk', 'kllllhhhhhlllllk', 'klllllhhhllllllk', 'kllllllhlllllllk', 'kllllllllllllllk', 'mmmmmmmmmmmmmmmm'],
    { k: 'lap2', l: 'lap', h: 'c1', m: 'lap2' },
  )
  const mug = pix(['mmmmmm..', 'mmmmmmmm', 'mmhhmm.m', 'mmhhmmmm', 'mmmmmm..', 'nnnnnn..'], { m: 'mug', n: 'mug2', h: 'c1' })
  const steam = (x, delay) => `<path class="rise" style="animation-duration:12s;animation-delay:${delay}s" d="M${x} 720h6v12h6v12h-6v12h-6v-12h6v-12h-6z"/>`
  const lamp = pix(['...aaaa...', '..aaaaaa..', '.aaaaaaaa.', 'aaaaaaaaaa', '...llll...', '....k.....', '....k.....', '....k.....', '....k.....', '....k.....', '....k.....', '....k.....', '....k.....', '....k.....', '..kkkkk...'], { a: 'shade', l: 'lite', k: 'lap2' })
  // 小克踮着脚在电脑后面敲字，两只手搭在键盘两侧轻轻动
  const coder =
    `<g class="a peek">${at(1412, 776, 11, clawd({ l: 'none', r: 'none', legs: 'none', blink: 2 }))}</g>`
  const hands = at(1412, 800, 11, `<g class="type">${rect(-9, -4, 2, 3, 'c1')}</g><g class="type" style="animation-delay:-1.4s">${rect(7, -4, 2, 3, 'c1')}</g>`)

  // 从电脑里飘出来的代码符号
  const GLYPH = {
    lt: ['...a', '..a.', '.a..', '..a.', '...a'],
    gt: ['a...', '.a..', '..a.', '.a..', 'a...'],
    lb: ['.aa', '.a.', 'a..', '.a.', '.aa'],
    rb: ['aa.', '.a.', '..a', '.a.', 'aa.'],
    sl: ['...a', '..a.', '..a.', '.a..', 'a...'],
    st: ['a.a', '.a.', 'a.a'],
    he: ['a.a', 'aaa', '.a.'],
  }
  const code = [['lt', 1252, 650], ['sl', 1306, 676], ['gt', 1492, 660], ['lb', 1262, 540], ['rb', 1580, 500], ['he', 1556, 636], ['st', 1252, 430]]
    .map(([k, x, y], i) => at(x, y, 5, `<g class="rise2" style="animation-delay:${-i * 4}s">${pix(GLYPH[k], { a: i % 3 ? 'code' : 'c1' })}</g>`))
    .join('')

  // 左下：坐垫上打盹的小克和毛线球
  const nap =
    at(420, 912, 8, shift(-12, -5, pix(['....pppppppppppppppp....', '..pppppppppppppppppppp..', 'pppppppppppppppppppppppp', 'qqqqqqqqqqqqqqqqqqqqqqqq', '..qqqqqqqqqqqqqqqqqqqq..'], { p: 'rug', q: 'rug2' }))) +
    at(420, 890, 8, `<g class="fb breath">${clawd({ face: 'sleep', l: 'down', r: 'down', legs: 'none' })}</g>`) +
    `<g style="opacity:var(--soft)">${[[498, 790, 4, 0], [524, 760, 5, -6], [556, 722, 6, -12]].map(([x, y, s, d]) => at(x, y, s, `<g class="zz" style="animation-delay:${d}s">${pix(['aaaa', '..a.', '.a..', 'aaaa'], { a: 'code' })}</g>`)).join('')}</g>`

  const body =
    defs() +
    `<path d="${paper}" style="fill:var(--paper);opacity:var(--paper-a)"/>` +
    `<circle cx="1545" cy="640" r="340" fill="url(#halo)"/>` +
    `<path d="M0 880h1600v120h-1600z" ${paint('floor')}/><path d="M0 868h1600v12h-1600z" ${paint('wood2')} opacity=".5"/>` +
    at(1310, 130, 8, win) + at(1330, 266, 8, cactus) + shelf + coder + table + at(1332, 710, 10, laptop) + hands +
    at(1232, 752, 8, mug) + `<g style="fill:var(--steam);opacity:var(--soft)">${steam(1244, 0)}${steam(1262, -6)}</g>` +
    at(1514, 680, 8, lamp) + `<g style="opacity:var(--code-a)">${code}</g>` + nap
  return finish(
    '温暖的小屋：橙色像素小家伙躲在电脑后面敲代码，桌上有冒热气的杯子和台灯，墙上有窗户和书架，左下角另一只在坐垫上打盹',
    {
      veil: '#efe2d8', 'veil-a': '.5', g1: '#f1e6dd', g2: '#ecdfd4', g3: '#e4d3c6', halo: '#fff3dc', paper: '#c79c85', 'paper-a': '.22', floor: '#d9c0ae',
      wood: '#b98a6a', wood2: '#9d7054', pane: '#cfe5ea', sun: '#f6c667', sun2: '#eab54f', cloud: '#fdfaf5', cloud2: '#e3ecec', star: '#ffffff', hill: '#a9c49a',
      leaf: '#6f9a68', pot: '#c96f4e', b1: '#c96a4c', b2: '#6c8ea0', b3: '#d9a854', b4: '#86a07a', lap: '#8d8a94', lap2: '#6d6a75',
      mug: '#f8f1e8', mug2: '#ddd0c3', steam: '#b79c8c', shade: '#e0a24c', lite: '#fff1c4', code: '#8a6a5a', 'code-a': '.5', rug: '#8fa9b0', rug2: '#748f97', soft: '.6',
    },
    {
      veil: '#211b18', 'veil-a': '.45', g1: '#241d1a', g2: '#1f1916', g3: '#181310', halo: '#e8a85a', paper: '#8a6655', 'paper-a': '.16', floor: '#2a1f1a',
      wood: '#5c4234', wood2: '#432f25', pane: '#141c30', sun: '#f0e2bd', sun2: '#d5c49a', cloud: '#39435c', cloud2: '#2c354b', star: '#dfe4f2', hill: '#1d2a2c',
      leaf: '#4f7350', pot: '#8c4c36', b1: '#8c4834', b2: '#4a6472', b3: '#93713a', b4: '#59704f', lap: '#4b4954', lap2: '#36343e',
      mug: '#b8aa9c', mug2: '#8f8276', steam: '#cdb9aa', shade: '#d18f3c', lite: '#ffe2a0', code: '#c9a48f', 'code-a': '.45', rug: '#44595f', rug2: '#34464b', soft: '.5',
    },
    `@keyframes peek{0%,70%,100%{transform:translateY(0)}80%,90%{transform:translateY(-12px)}}.peek{animation:peek 17s ease-in-out infinite}` +
      `@keyframes type{0%,60%,100%{transform:translateY(0)}30%{transform:translateY(-.6px)}}.type{animation:type 2.8s ease-in-out infinite}` +
      `@keyframes rise2{0%{transform:translateY(6px);opacity:0}20%{opacity:1}75%{opacity:.8}100%{transform:translateY(-12px);opacity:0}}.rise2{animation:rise2 28s linear infinite}` +
      `@keyframes zz{0%{transform:translate(-3px,5px);opacity:0}30%,70%{opacity:1}100%{transform:translate(3px,-6px);opacity:0}}.zz{animation:zz 18s linear infinite}`,
    body,
  )
}

// ═════════════════ 2. 跳伞 · 晴空 ═════════════════
// 降落伞：伞面 26 格宽，原点在小克脚下
function chute(a, b, face, blink) {
  const half = [5, 8, 10, 11, 12, 13, 13]
  const canopy = raster(26, 8, (x, y) => {
    const dx = x - 12.5
    if (y === 7) return Math.abs(dx) < 13 && [2, 3, 7, 8, 12, 13, 17, 18, 22, 23].includes(x) ? '' : Math.floor((x + 0.01) / 5.2) % 2 ? 'b' : 'a'
    if (Math.abs(dx) > half[y]) return ''
    // 条纹越往上越窄
    const k = Math.floor(((dx / half[y] + 1) / 2) * 4.999)
    return y === 1 && x > 8 && x < 12 ? 'h' : k % 2 ? 'b' : 'a'
  })
  return (
    `<path d="M-12.5 -25L-7 -12M-7.5 -25L-7 -12M12.5 -25L7 -12M7.5 -25L7 -12" style="fill:none;stroke:var(--rope);stroke-width:.35" shape-rendering="auto"/>` +
    `<g transform="translate(-13 -33)">${pix(canopy, { a, b, h: 'shine' })}</g>` +
    clawd({ face, l: 'up', r: 'up', blink })
  )
}
function skyScene() {
  const tree = pix(['..aa..', '.aaaa.', 'aaaaaa', 'aaaaaa', '.abba.', '..tt..', '..tt..'], { a: 'tree', b: 'tree2', t: 'trunk' })
  const trees = [[30, 838], [110, 846], [300, 850], [640, 872], [980, 862], [1196, 842], [1566, 852]].map(([x, y], i) => at(x, y - 42, 6, tree)).join('')
  const mill =
    pix(['...rr...', '..rrrr..', '.rrrrrr.', '.wwwwww.', '.wwwwww.', '.wwddww.', '.wwwwww.', 'wwwwwwww', 'wwwwwwww', 'wwwddwww', 'wwwddwww'], { r: 'roof', w: 'wall', d: 'trunk' }) +
    `<g transform="translate(4 3.5)"><g class="spin">${['0', '90', '180', '270'].map(a => `<path transform="rotate(${a})" d="M-.3 0h.6v-6h1.4v4.6h-1.4z" ${paint('sail')}/>`).join('')}</g></g>`
  const sway = (x, y, s, inner, d, delay) => at(x, y, s, `<g class="sway" style="animation-duration:${d}s;animation-delay:${delay}s">${inner}</g>`)
  const float = (inner, d, delay) => anim('float', inner, d, delay)
  // 已经落地的一只：伞摊在身后，朝同伴挥手
  const landed =
    at(1322, 890, 7, `<g transform="translate(4 -5)">${pix(['.....aaabbb.....', '..aaaaabbbbaaa..', 'aaaaaabbbbbaaaab', 'aaaaabbbbbaaaabb', '.aaabbbb.aaabbb.'], { a: 'p3', b: 'p0' })}</g>` + clawd({ face: 'happy', l: 'wave', look: 0 }))
  const body =
    defs() + stars(7, 90, r => [r() * W, r() * 620]) + sky2(1490, 168, 7) +
    cloud(1210, 92, 9, 0, 90, 0) + cloud(1400, 330, 9, 1, 110, -30) + cloud(290, 600, 10, 2, 120, -60) + cloud(60, 420, 9, 0, 100, -20) + cloud(760, 90, 7, 1, 95, -50) + cloud(1500, 590, 10, 2, 105, -70) +
    float(sway(410, 420, 5.6, chute('p2', 'p0', 'open', 3), 13, -4), 36, -12) +
    float(sway(1308, 262, 3.2, chute('p3', 'p0', 'open', 5), 11, -2), 30, -20) +
    ridge(11, 830, 90, 10, 'h1') + ridge(29, 870, 70, 10, 'h2', 0.004) + trees + at(1480, 752, 9, mill) + ridge(5, 925, 44, 10, 'h3', 0.006) +
    landed +
    float(sway(1440, 640, 9, chute('p1', 'p0', 'open', 0), 15, 0), 42, 0)
  return finish(
    '晴朗的天空：三只橙色像素小家伙撑着条纹降落伞慢慢飘，一只已经落在草坡上朝同伴挥手，远处有云、小树和风车',
    {
      veil: '#d6e8ed', 'veil-a': '.5', g1: '#bfdde8', g2: '#d6e9ed', g3: '#eaf0e4', halo: '#fff6d8', sun: '#f7cf6b', sun2: '#eab54f', cloud: '#fbfdfc', cloud2: '#dbe9ee', star: '#ffffff',
      h1: '#b5d3c0', h2: '#9cc3a4', h3: '#84b08a', tree: '#6f9f78', tree2: '#5d8c68', trunk: '#8d6a52', roof: '#c9694a', wall: '#f6efe3', sail: '#a9856c',
      p0: '#fbf3e6', p1: '#df6f4d', p2: '#4f9aa6', p3: '#e7b04b', shine: '#ffffff', rope: '#7c6a62',
    },
    {
      veil: '#151d2d', 'veil-a': '.45', g1: '#0f1626', g2: '#182338', g3: '#263148', halo: '#8fa6d6', sun: '#efe6cc', sun2: '#d2c7a8', cloud: '#2b3852', cloud2: '#223049', star: '#e6ebf8',
      h1: '#1c2b3a', h2: '#172532', h3: '#111d27', tree: '#1f3638', tree2: '#182c2e', trunk: '#3a2f2b', roof: '#6d3c2e', wall: '#5d6270', sail: '#4b4f5d',
      p0: '#c9c1b4', p1: '#a94f36', p2: '#33707c', p3: '#a67c33', shine: '#e8e0d2', rope: '#8d93a5',
    },
    `@keyframes sway{0%,100%{transform:rotate(-3.2deg)}50%{transform:rotate(3.2deg)}}.sway{transform-origin:0 -30px;animation:sway 14s ease-in-out infinite}` +
      `@keyframes float{0%,100%{transform:translate(0,-26px)}50%{transform:translate(-14px,30px)}}.float{animation:float 40s ease-in-out infinite}` +
      `@keyframes spin{to{transform:rotate(360deg)}}.spin{animation:spin 48s linear infinite}`,
    body,
  )
}

// ═════════════════ 3. 赶海 · 沙滩 ═════════════════
function beach() {
  // 海浪：一排排短横线，左右慢慢错动
  const rand = rng(77)
  let waves = ''
  for (let i = 0; i < 7; i++) {
    const y = 596 + i * 20
    let d = ''
    for (let x = -60 + rand() * 60; x < W + 60; x += 70 + rand() * 120) {
      const w = (3 + Math.floor(rand() * (3 + i))) * 8
      d += `M${Math.round(x / 4) * 4} ${y}h${w}v5h-${w}z`
    }
    waves += `<path class="tide" style="animation-duration:${18 + i * 2}s;animation-delay:${-i * 3}s" d="${d}"/>`
  }
  const foam = (y, seed, c, amp) => {
    const r = rng(seed)
    let d = `M-60 ${H + 20}`
    for (let x = -60; x < W + 60; x += 40) d += `V${y + Math.round((r() * amp) / 8) * 8}H${x + 40}`
    return `<path d="${d}V${H + 20}z" ${paint(c)}/>`
  }
  // 椰树：树干是一节节往左弯的方块
  let trunk = ''
  for (let i = 0; i < 17; i++) trunk += rect(Math.round(-((i / 16) ** 2) * 7), -2 * i - 2, i < 3 ? 4 : 3, 2, i % 2 ? 'wood' : 'wood2')
  const leafL = ['......aaaaaa..', '...aaaaaaaaaa.', '.aaaab.bbaaaaa', 'aaab......baaa', 'aa..........aa', 'a.............']
  const leafT = ['aa......', '.aaa....', '..aaaa..', '...aaaaa', '....bbaa', '......ba']
  const flip = rows => rows.map(r => [...r].reverse().join(''))
  const L = { a: 'leaf', b: 'leaf2' }
  const palm =
    trunk +
    `<g class="a palmsway" style="transform-origin:-6px -34px"><g transform="translate(-19 -38)">${pix(leafL, L)}</g><g transform="translate(-6 -38)">${pix(flip(leafL), L)}</g>` +
    `<g transform="translate(-13 -41)">${pix(leafT, L)}</g><g transform="translate(-6 -41)">${pix(flip(leafT), L)}</g>${rect(-8, -34, 2, 2, 'wood2')}${rect(-5, -33, 2, 2, 'wood2')}</g>`
  // 遮阳伞
  const half = [3, 6, 9, 11, 12, 13, 14]
  const umbrella =
    rect(-0.5, -26, 1, 26, 'pole') +
    `<g transform="translate(-14 -33)">${pix(raster(28, 7, (x, y) => { const dx = x - 13.5; return Math.abs(dx) > half[y] ? '' : Math.floor(((dx / half[y] + 1) / 2) * 6.999) % 2 ? 'b' : 'a' }), { a: 'p1', b: 'p0' })}</g>${rect(-1, -34, 2, 1, 'p1')}`
  const towel = pix(['aabbaabbaabbaabbaabbaa', 'aabbaabbaabbaabbaabbaa'], { a: 'p2', b: 'p0' })
  const boat =
    pix(['.....a......', '.....aw.....', '.....aww....', '.....awww...', '.....awwww..', '.....awwwww.', '.....a......', 'kkkkkkkkkkkk', '.kkkkkkkkkk.', '..kkkkkkkk..'], { a: 'wood2', w: 'p0', k: 'hull' })
  const castle = pix(['.f.......f..', '.ff......ff.', '.a.......a..', 'a.a.a.a.a.a.', 'aaaaaaaaaaa.', 'aabaaaaabaa.', 'aaaaabaaaaa.', 'aaaabbbaaaa.', 'aaaabbbaaaa.'], { a: 'sandc', b: 'sandd', f: 'p1' })
  const bucket = pix(['.hhhhh.', 'h.....h', 'bbbbbbb', 'bbbbbbb', '.ccccc.', '.bbbbb.', '.bbbbb.'], { h: 'pole', b: 'p2', c: 'p3' })
  const starfish = pix(['..a..', 'aaaaa', '.aaa.', '.a.a.'], { a: 'p1' })
  const shell1 = pix(['.aa.', 'abab', '.aa.'], { a: 'p0', b: 'blush' })
  const gull = (x, y, s) => at(x, y, s, pix(['aa...aa', '..a.a..', '...a...'], { a: 'gull' }))
  // 铲子握在右手里
  const spade = `<path d="M7 -9h1v7h-1z" ${paint('pole')}/><path d="M6 -2h3v3h-3z" ${paint('p3')}/>`
  const body =
    defs() + stars(19, 70, r => [r() * W, r() * 480]) + sky2(1330, 250, 8) +
    cloud(1440, 130, 9, 0, 110, -20) + cloud(240, 190, 10, 2, 120, -60) + cloud(880, 130, 7, 1, 100, -40) +
    `<g class="a bob" style="animation-duration:30s">${gull(1470, 330, 5)}${gull(1520, 356, 4)}${gull(420, 330, 5)}</g>` +
    `<path d="M0 570h1600v300h-1600z" ${paint('sea1')}/><path d="M0 640h1600v230h-1600z" ${paint('sea2')}/>` +
    g(waves, 'fill:var(--foam);opacity:var(--wave-a)') +
    `<g class="a sail">${at(1300, 506, 7, `<g transform="translate(2.2 8) scale(.42)">${clawd({ legs: 'none', r: 'none', l: 'wave' })}</g>` + boat)}</g>` +
    `<g class="a tide2">${foam(744, 3, 'foam', 22)}</g><g class="a tide2" style="animation-delay:-1s">${foam(758, 3, 'wet', 22)}</g>` +
    foam(784, 9, 'sand', 20) +
    `<path d="M1180 900h8v8h-8zM1250 838h8v8h-8zM300 846h8v8h-8zM700 880h8v8h-8zM560 930h8v8h-8zM1010 850h8v8h-8zM870 918h8v8h-8zM1120 830h8v8h-8zM210 900h8v8h-8z" ${paint('sandd')} opacity=".5"/>` +
    at(1590, 872, 9, palm) +
    at(1430, 872, 8, umbrella) + at(1286, 872, 8, towel) +
    at(1372, 888, 9, clawd({ face: 'shades', l: 'down', r: 'down', legs: 'none' })) +
    at(1230, 880, 5, starfish) + at(1500, 890, 5, shell1) +
    at(312, 838, 7, castle) + at(468, 898, 8, clawd({ face: 'happy', l: 'side', r: 'down', look: -1, front: spade })) + at(552, 866, 5.5, bucket)
  return finish(
    '海边沙滩：戴墨镜的橙色像素小家伙在遮阳伞下晒太阳，另一只拿着铲子堆沙堡，海上有小帆船，旁边是椰子树',
    {
      veil: '#f3e6c8', 'veil-a': '.62', g1: '#cfe6e4', g2: '#f6ead0', g3: '#f3dfb8', halo: '#fff3cf', sun: '#f5b95a', sun2: '#eab54f', cloud: '#fffdf7', cloud2: '#e8ede4', star: '#ffffff',
      sea1: '#9fd2cf', sea2: '#83c2c2', foam: '#f6fbf4', 'wave-a': '.6', wet: '#dcc193', sand: '#efd9ab', sandc: '#e2be80', sandd: '#c79f60',
      wood: '#ab7f58', wood2: '#8c6343', leaf: '#6fa06a', leaf2: '#568555', pole: '#a98a6f', hull: '#b5654a', gull: '#6f8488',
      p0: '#fdf6e8', p1: '#e0704e', p2: '#3f929b', p3: '#e7b04b',
    },
    {
      veil: '#10242a', 'veil-a': '.5', g1: '#0a1a24', g2: '#10282f', g3: '#17343a', halo: '#8fc0c8', sun: '#eee6cb', sun2: '#cfc5a4', cloud: '#1f3b45', cloud2: '#18323b', star: '#dcecf0',
      sea1: '#123741', sea2: '#0f2f39', foam: '#5fa9ac', 'wave-a': '.35', wet: '#2b3835', sand: '#37403a', sandc: '#5d5843', sandd: '#4a4736',
      wood: '#4f3d30', wood2: '#3c2e25', leaf: '#2f5644', leaf2: '#244537', pole: '#6d5e50', hull: '#6b3d2e', gull: '#57747b',
      p0: '#b9b3a3', p1: '#9d4a34', p2: '#2a6770', p3: '#9c7530',
    },
    `@keyframes tide{0%,100%{transform:translateX(-18px)}50%{transform:translateX(18px)}}.tide{animation:tide 20s ease-in-out infinite}` +
      `@keyframes tide2{0%,100%{transform:translateY(0)}50%{transform:translateY(12px)}}.tide2{animation:tide2 14s ease-in-out infinite}` +
      `@keyframes sail{0%,100%{transform:translate(-50px,0)}25%,75%{transform:translate(0,4px)}50%{transform:translate(50px,0)}}.sail{animation:sail 90s ease-in-out infinite}` +
      `@keyframes ps{0%,100%{transform:rotate(-1.5deg)}50%{transform:rotate(1.5deg)}}.palmsway{animation:ps 13s ease-in-out infinite}`,
    body,
  )
}

// ═════════════════ 4. 露营 · 松林 ═════════════════
function camp() {
  // 松树：三层三角形，树干在下
  const pine = (h, a, b) => {
    const w = 15
    return pix(
      raster(w, h + 3, (x, y) => {
        const dx = Math.abs(x - 7)
        if (y >= h) return dx <= 1 ? 't' : ''
        const third = h / 3
        const k = Math.min(2, Math.floor(y / third))
        const wd = ((y - k * third) / third) * (3 + k * 1.6) + 0.6 + k * 1.4
        return dx <= wd ? (x > 7 + wd * 0.2 ? 'b' : 'a') : ''
      }),
      { a, b, t: 'trunk' },
    )
  }
  const p1 = pine(21, 'pa', 'pb')
  const p2 = pine(18, 'pc', 'pd')
  const row = (list, tree, h, s) => list.map(([x, y, k = 1]) => at(x - 7.5 * s * k, y - (h + 3) * s * k, s * k, tree)).join('')
  const back = row([[-10, 800], [90, 812, 0.9], [185, 800, 1.1], [300, 806, 0.85], [400, 800], [505, 812, 0.8], [1100, 808, 0.8], [1190, 800], [1290, 806, 1.1], [1385, 800, 0.9], [1480, 806, 1.15], [1580, 800]], p2, 18, 10)
  const near = row([[40, 890], [236, 880, 0.85], [1590, 880, 1.1]], p1, 21, 13)
  // 帐篷：28 格宽三角形，中间开口，里面探出一只
  const tent = pix(
    raster(30, 16, (x, y) => {
      const dx = x - 14.5
      const wd = 1 + (y / 15) * 13.5
      if (Math.abs(dx) > wd) return y < 2 && Math.abs(dx) < 1.5 ? 'k' : ''
      if (y > 4 && Math.abs(dx) < (y - 4) * 0.55) return 'i'
      return Math.abs(dx) > wd - 1.2 ? 'k' : dx > 0 ? 'b' : 'a'
    }),
    { a: 'tent', b: 'tent2', i: 'inside', k: 'tent3' },
  )
  const fire =
    pix(['t...........t', '.ttt.....ttt.', '...ttttttt...', '.ttt.....ttt.'], { t: 'trunk' })
  const flame = pix(['....a....', '...aa....', '...aaa.a.', '.a.aaaaa.', '.aaabbaa.', '.aabbbbaa', 'aaabccbaa', 'aabbccbba', '.abbccba.'], { a: 'f1', b: 'f2', c: 'f3' })
  // 烤棉花糖：右手握着伸向火堆的棍子
  const stick = `<path d="M-15 -8h8v1h-8z" ${paint('trunk')}/><path d="M-17 -9h3v3h-3z" ${paint('mallow')}/>`
  const log = pix(['.aaaaaaaaaaaaaaaaaaa.', 'bccaaaaaaaaaaaaaaaaab', 'bcbaaadaaaaaadaaaaaab', 'bccaaaaaaaaaaaaaaaaab', '.ddddddddddddddddddd.'], { a: 'log', b: 'trunk', c: 'ring', d: 'trunk' })
  const mush = pix(['.rrrr.', 'rrwrrr', 'rrrrwr', '..ss..', '..ss..'], { r: 'p1', w: 'mallow', s: 'mallow' })
  const tuft = pix(['a...a', 'a.a.a', '.aaa.'], { a: 'tuft' })
  // 串灯：从松树挂到帐篷顶
  let bulbs = ''
  let wire = 'M1240 560'
  for (let i = 1; i <= 12; i++) {
    const x = 1240 + i * 30
    const y = 560 + Math.sin((i / 12) * Math.PI) * 46 + i * 1.5
    wire += `L${x} ${r1(y)}`
    if (i < 12) bulbs += `<path class="tw" d="M${x - 5} ${r1(y)}h10v12h-10z" ${paint(['p1', 'f2', 'p2'][i % 3], `animation-delay:${r1(-(i % 4) * 2.2)}s`)}/>`
  }
  // 夜里是萤火虫，白天是蝴蝶
  const rand = rng(41)
  let flies = ''
  for (let i = 0; i < 22; i++) {
    const x = i % 3 === 0 ? 260 + rand() * 340 : 1190 + rand() * 390
    flies += `<path class="fly f${1 + (i % 3)}" style="animation-duration:${r1(16 + rand() * 12)}s;animation-delay:${r1(-rand() * 28)}s" d="M${Math.round(x)} ${Math.round(620 + rand() * 260)}h5v5h-5z"/>`
  }
  const butterfly = (x, y, s, c, d) => at(x, y, s, `<g class="fly2" style="animation-delay:${d}s">${pix(['aa.aa', 'aabaa', '.aba.', '.a.a.'], { a: c, b: 'trunk' })}</g>`)
  const body =
    defs(`<radialGradient id="fg">${stop(0, 'f2', 0.75)}${stop(0.4, 'f1', 0.28)}${stop(1, 'f1', 0)}</radialGradient>`) +
    stars(53, 110, r => [r() * W, r() * 560]) + sky2(1450, 190, 7, MOON) +
    `<g class="day">${cloud(1250, 130, 8, 0, 110, -20)}${cloud(330, 210, 10, 1, 120, -50)}</g>` +
    ridge(61, 640, 220, 20, 'm1', 0.0046) + ridge(83, 720, 150, 20, 'm2', 0.006) +
    back + ridge(23, 850, 40, 10, 'gr1', 0.005) + near + ridge(37, 905, 24, 10, 'gr2', 0.007) +
    `<path d="${wire}" style="fill:none;stroke:var(--trunk);stroke-width:3"/>${bulbs}` +
    at(1370, 734, 8, tent) +
    at(1490, 862, 5.6, clawd({ face: 'happy', legs: 'none', l: 'none', r: 'none' })) +
    `<circle class="fb glow" cx="1290" cy="850" r="210" fill="url(#fg)"/>` +
    at(1258, 868, 5, fire) + at(1266, 822, 5.6, `<g class="fb flame">${flame}</g>`) +
    at(1398, 896, 8, clawd({ look: -1, l: 'side', r: 'side', front: stick, blink: 4 })) +
    at(1520, 876, 6, mush) + at(1200, 900, 6, tuft) + at(1580, 900, 6, tuft) + at(590, 900, 6, tuft) + at(250, 905, 6, tuft) +
    at(330, 862, 8, log) + at(418, 880, 7.5, clawd({ legs: 'none', l: 'down', r: 'wave', look: 1, blink: 1 })) +
    `<g class="night" style="fill:var(--fly)">${flies}</g>` +
    `<g class="day">${butterfly(520, 720, 5, 'p3', 0)}${butterfly(1230, 690, 5, 'p1', -8)}${butterfly(1560, 640, 4, 'p2', -14)}</g>`
  return finish(
    '松林营地：橙色像素小家伙举着棉花糖在篝火边烤，帐篷里探出一只，左边一只坐在木头上挥手，白天有蝴蝶，夜里有萤火虫和月亮',
    {
      veil: '#e2e9d2', 'veil-a': '.6', g1: '#dcebe4', g2: '#e8eed8', g3: '#dfe6c8', halo: '#fff6d6', sun: '#f4cc6a', sun2: '#eab54f', cloud: '#fbfdf7', cloud2: '#dfe9de', star: '#ffffff',
      m1: '#cfdecb', m2: '#bcd1b6', pa: '#7aa27a', pb: '#648d68', pc: '#9cbd98', pd: '#8aae89', gr1: '#b4cb9c', gr2: '#9dba85', tuft: '#7ba06b', trunk: '#7d5c45',
      tent: '#e39a52', tent2: '#cf8340', tent3: '#b26c30', inside: '#6d4a35', log: '#a9805f', ring: '#d9b78f', mallow: '#fff8ee', p1: '#d9674a', p2: '#4f97a0', p3: '#e7b04b',
      f1: '#ee8a3e', f2: '#f7bd4f', f3: '#fff0b8', fly: '#e7c54b', 'glow-a': '.5',
    },
    {
      veil: '#161e17', 'veil-a': '.45', g1: '#0d1518', g2: '#142019', g3: '#1a2a1c', halo: '#9db79a', sun: '#efe8cd', sun2: '#cfc7a6', cloud: '#26362e', cloud2: '#1f2d27', star: '#e2ebdf',
      m1: '#17241f', m2: '#14201a', pa: '#1d3324', pb: '#16291d', pc: '#1b2e22', pd: '#16271d', gr1: '#18271a', gr2: '#131f15', tuft: '#2c4429', trunk: '#4a3628',
      tent: '#b06a30', tent2: '#8f5426', tent3: '#6f401d', inside: '#f0b45c', log: '#5e4532', ring: '#8d6c4b', mallow: '#e9ddca', p1: '#b5543b', p2: '#4b8d95', p3: '#b98b39',
      f1: '#e57a30', f2: '#f5b148', f3: '#ffe9a6', fly: '#e9dd7a', 'glow-a': '1',
    },
    `@keyframes flame{0%,100%{transform:scaleY(1)}30%{transform:scaleY(.9)}65%{transform:scaleY(1.07)}}.flame{transform-origin:50% 100%;animation:flame 3.6s ease-in-out infinite}` +
      `.glow{opacity:var(--glow-a);transform-origin:50% 50%;animation:glow 9s ease-in-out infinite}@keyframes glow{0%,100%{transform:scale(1)}50%{transform:scale(1.1)}}` +
      `.fly{animation:fly1 20s ease-in-out infinite}@keyframes fly1{0%,100%{transform:translate(0,0);opacity:.25}50%{transform:translate(34px,-50px);opacity:1}}` +
      `.f2{animation-name:fly2}@keyframes fly2{0%,100%{transform:translate(0,0);opacity:1}50%{transform:translate(-40px,-34px);opacity:.2}}` +
      `.f3{animation-name:fly3}@keyframes fly3{0%,100%{transform:translate(0,0);opacity:.6}40%{transform:translate(22px,30px);opacity:1}70%{transform:translate(-18px,-24px);opacity:.15}}` +
      `.fly2{animation:bf 26s ease-in-out infinite}@keyframes bf{0%,100%{transform:translate(0,0)}25%{transform:translate(7px,-6px)}50%{transform:translate(12px,3px)}75%{transform:translate(3px,7px)}}`,
    body,
  )
}

// ═════════════════ 5. 漫游 · 星际 ═════════════════
function space() {
  // 带环的行星
  const R = 13
  const ring = front =>
    raster(44, 14, (x, y) => {
      const dx = (x - 21.5) / 21.5
      const dy = (y - 6.5) / 6.2
      const q = dx * dx + dy * dy
      return q <= 1 && q > 0.56 && (front ? y >= 6 : y < 6) ? (q > 0.8 ? 'a' : 'b') : ''
    })
  const planet =
    `<g transform="translate(-22 -7)">${pix(ring(false), { a: 'r1', b: 'r2' })}</g>` +
    `<g transform="translate(${-R} ${-R})">${pix(disc(R, (dx, dy) => (dx + dy > R * 0.75 ? 's' : (dy > -8 && dy < -5) || (dy > 2 && dy < 4) ? 'b' : 'a')), { a: 'pl1', b: 'pl2', s: 'pl3' })}</g>` +
    `<g transform="translate(-22 -7)">${pix(ring(true), { a: 'r1', b: 'r2' })}</g>`
  const rocket = pix(
    ['.....rr.....', '....rrrr....', '....wwww....', '...wwwwwv...', '...wwwwwv...', '..wwkkkwwv..', '..wkiiikwv..', '..wkiiikwv..', '..wwkkkwwv..', '..wwwwwwwv..', '..wwwwwwwv..', '.rwwwwwwwvr.', 'rrwwwwwwwvrr', 'rr.wwwwwv.rr', 'r..kkkkkk..r'],
    { r: 'p1', w: 'hull1', v: 'hull2', k: 'metal', i: 'glass' },
  )
  const jet = pix(['.aaaa.', '.abba.', '..bb..', '..b...'], { a: 'f1', b: 'f2' })
  // 宇航员：头盔罩住身体，背后有氧气包
  const helmet =
    `<path d="M-7 -13h14v1h1v10h-1v1h-14v-1h-1v-10h1z" style="fill:var(--bubble);fill-opacity:.14"/>` +
    `<path d="M-7 -13h14v1h-14zM-7 -1h14v1h-14zM-8 -12h1v11h-1zM7 -12h1v11h-1z" ${paint('metal')}/><path d="M-6 -11h3v1h-2v2h-1z" fill="#ffffff" fill-opacity=".75"/>`
  const astro =
    rect(-10, -9, 3, 7, 'metal') + rect(7, -9, 3, 7, 'metal') +
    `<g class="fb wave" style="transform-origin:0% 100%">${rect(8, -10, 3, 3, 'c1')}</g>` + rect(-11, -5, 3, 2, 'c1') +
    clawd({ l: 'none', r: 'none', blink: 2 }) + helmet +
    rect(-1, -15, 1, 2, 'metal') + `<path class="tw" d="M-2 -17h3v2h-3z" ${paint('p1', 'animation-duration:6s')}/>`
  // 月面：右下角一大块圆弧
  const moonTop = []
  const step = 10
  let moonD = `M1120 ${H + 20}`
  for (let x = 1120; x < W + 20; x += step) {
    const dx = x + 5 - 1450
    const y = Math.round((1240 - Math.sqrt(Math.max(0, 400 * 400 - dx * dx))) / step) * step
    moonTop.push([x, y])
    moonD += `V${Math.min(H + 20, y)}H${x + step}`
  }
  moonD += `V${H + 20}z`
  const crater = (x, y, s) => at(x, y, s, pix(['.aaaaa.', 'abbbbba', '.bbbbb.'], { a: 'mo2', b: 'mo3' }))
  const flag = rect(0, -14, 1, 14, 'metal') + shift(1, -14, pix(['aaaaaaa', 'ahhahha', 'ahhhhha', 'aahhhaa', 'aaahaaa', 'aaaaaaa'], { a: 'p0', h: 'c1' }))
  // 飞碟：玻璃罩里坐着一只
  const ufo =
    `<g transform="translate(0 -4) scale(.5)">${clawd({ legs: 'none', l: 'none', r: 'none', blink: 5 })}</g>` +
    `<path d="M-4 -11h8v1h1v1h1v5h-12v-5h1v-1h1z" style="fill:var(--bubble);fill-opacity:.2"/>` +
    `<g transform="translate(-12 -4)">${pix(['....aaaaaaaaaaaaaaaa....', '..aaaaaaaaaaaaaaaaaaaa..', 'bblbbblbbblbbblbbblbbblb', '..bbbbbbbbbbbbbbbbbbbb..', '......cccccccccccc......'], { a: 'hull1', b: 'hull2', c: 'metal', l: 'f2' })}</g>`
  const comet = pix(['......aa', '....bbaa', '..bb....', 'bb......'], { a: 'star', b: 'r2' })
  const body =
    defs() +
    `<circle cx="1330" cy="330" r="420" fill="url(#halo)"/><circle cx="330" cy="760" r="360" fill="url(#halo)" opacity=".6"/>` +
    stars(91, 170, r => [r() * W, r() * H], 'all') +
    at(1452, 215, 7, `<g class="a tilt">${planet}</g>`, -14) +
    at(700, 130, 5, `<g class="comet">${comet}</g>`) +
    `<path d="${moonD}" ${paint('mo1')}/>` + crater(1270, 910, 8) + crater(1490, 900, 10) + crater(1395, 946, 7) +
    at(1524, 856, 7, flag) + at(1440, 848, 6.5, clawd({ face: 'happy', l: 'up', r: 'up' })) +
    `<g class="a drifter"><path class="cord" d="M1292 552C1296 600 1330 590 1326 630S1330 668 1352 654" style="fill:none;stroke:var(--metal);stroke-width:4" shape-rendering="auto"/>` +
    at(1272, 440, 8, `<g transform="translate(-6 0)">${rocket}<g transform="translate(3 15)"><g class="fb flame">${jet}</g></g></g>`, 16) +
    at(1440, 690, 9, astro, -8) + `</g>` +
    anim('bob', at(400, 470, 7, ufo), 24, -6) +
    at(300, 800, 5, pix(disc(9, (dx, dy) => (dx + dy > 6 ? 's' : Math.hypot(dx + 3, dy - 1) < 2.2 || Math.hypot(dx - 2, dy + 4) < 1.6 ? 'b' : 'a')), { a: 'p2', b: 'pb2', s: 'pb3' }))
  return finish(
    '星际漫游：戴玻璃头盔的橙色像素小家伙系着绳子飘在火箭旁边，另一只在月面上插了旗子，左边飞碟里也坐着一只，远处是带环的行星',
    {
      veil: '#e4e0f0', 'veil-a': '.55', g1: '#d9d5ee', g2: '#e6e0f1', g3: '#f1e2e6', halo: '#fbf3fb', star: '#a493cf',
      pl1: '#eeb58e', pl2: '#e39e76', pl3: '#cf8763', r1: '#a993d6', r2: '#c6b6e6', mo1: '#cfc8e2', mo2: '#e0daee', mo3: '#b3aace',
      hull1: '#fbf8fc', hull2: '#d8d1e6', metal: '#8c83a8', glass: '#a9d8e2', bubble: '#a9d6e4', p0: '#fbf6ee', p1: '#dd6b4c', p2: '#8fc0c4', pb2: '#74a9ae', pb3: '#6699a0', f1: '#f0924a', f2: '#f8cf66',
    },
    {
      veil: '#15121f', 'veil-a': '.4', g1: '#100d1a', g2: '#17132a', g3: '#221a34', halo: '#5b4796', star: '#e3dcf5',
      pl1: '#b9744f', pl2: '#9d5e3f', pl3: '#7c4831', r1: '#6f5da3', r2: '#54457f', mo1: '#39324f', mo2: '#4a4264', mo3: '#2a243d',
      hull1: '#b5afc2', hull2: '#857e98', metal: '#6b6385', glass: '#4f97a6', bubble: '#a6d5e0', p0: '#bfb7aa', p1: '#a94f37', p2: '#3d6e76', pb2: '#2f5a62', pb3: '#24474f', f1: '#d9722f', f2: '#eeb450',
    },
    `.all{opacity:.9}` +
      `@keyframes flame{0%,100%{transform:scaleY(1)}50%{transform:scaleY(.78)}}.flame{transform-origin:50% 0%;animation:flame 3.2s ease-in-out infinite}` +
      `@keyframes drifter{0%,100%{transform:translate(0,-10px)}50%{transform:translate(-12px,16px)}}.drifter{animation:drifter 34s ease-in-out infinite}` +
      `@keyframes comet{0%{transform:translate(90px,-60px);opacity:0}6%{opacity:.8}16%,100%{transform:translate(-60px,40px);opacity:0}}.comet{opacity:.5;animation:comet 60s linear infinite}`,
    body,
  )
}

export const mascotScenes = () => ({ desk: desk(), sky: skyScene(), beach: beach(), camp: camp(), space: space() })
