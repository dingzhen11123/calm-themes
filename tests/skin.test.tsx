import { expect, mock, test } from 'claude-code/testing'
import type { CommandRunInput, On, ThemeSetArgs } from 'claude-code'

import { THEMES } from '../hooks/palettes'

// 引擎一侧的替身：记录每次 theme.set / clear
function engine(on: On) {
  const sets: ThemeSetArgs[] = []
  const counts = { clears: 0 }
  on('command.register', (_, e) => ({ value: { command: e.name } }))
  on('theme.set', (_, e) => {
    sets.push(e)
    return { value: { isDrawn: true, requestId: 'r' } }
  })
  on('theme.clear', () => {
    counts.clears++
    return { value: { isDrawn: false, reason: 'cleared' } }
  })
  on('session.start', (_, e) => ({ cwd: e.cwd }))
  const scene = (i: number) => {
    const b = sets[i]?.backdrop
    return b !== undefined && 'scene' in b ? b.scene : undefined
  }
  return { sets, counts, scene }
}

// $.command.run 要完整的输入：来源和展示方式按“用户在输入框里敲命令”给
const run = ($: { command: { run: (i: CommandRunInput) => Promise<{ text?: string }> } }, args: string) =>
  $.command.run({ command: 'skin', args, origin: { kind: 'composer' }, presentation: { isFullscreen: false, columns: 100 } })

const BAND = {
  plugin: 'calm-themes',
  component: 'AbovePrompt',
  requestId: 'calm-themes',
  props: {
    hasSurvey: false,
    isCollapsed: false,
    isWorking: false,
    maxRows: 10,
    bodyColumns: 100,
    scroll: { offset: 0, bodyRows: 10 },
    view: {},
  },
} as const

test('/skin 切换主题并记住选择', async ($, on) => {
  mock.store(on, { choice: { id: 'mist', still: false } })
  const { sets, counts, scene } = engine(on)

  await $.session.start({ cwd: '/', surface: 'desktop', isInteractive: true })
  expect(scene(0)).toBe('mist')
  expect(sets[0]?.colors?.label).toBe('远山 · 云海')

  let out = await run($, '2')
  expect(out.text).toContain('青瓷')
  expect(scene(1)).toBe('celadon')

  await run($, 'next')
  expect(scene(2)).toBe('mist')

  await run($, '荷塘')
  expect(scene(3)).toBe('lotus')

  out = await run($, 'still')
  expect(scene(4)).toContain('-still')
  expect(out.text).toContain('静态背景')

  out = await run($, '')
  expect(out.text).toContain('▸ ④ 藕荷')

  out = await run($, '不存在')
  expect(out.text).toContain('没有叫「不存在」')

  out = await run($, 'off')
  expect(counts.clears).toBe(1)
  expect(out.text).toContain('默认外观')

  // 默认外观时：next 到第一套，prev 到最后一套，still 开一套静态的
  await run($, 'next')
  expect(sets[5]?.colors?.label).toBe('宣纸 · 山水')
  await run($, 'OFF') // 大小写都认
  expect(counts.clears).toBe(2)
  await run($, 'prev')
  expect(sets[6]?.colors?.label).toBe('美国 · 纽约')
  await run($, 'off')
  await run($, 'still')
  expect(scene(7)).toContain('-still')

  // 名字匹配不会被单个字或分隔符误中，但完整名字认得
  out = await run($, '·')
  expect(out.text).toContain('没有叫「·」')
  await run($, '远山 · 云海')
  expect(sets[8]?.colors?.label).toBe('远山 · 云海')
})

test('读得懂 0.1.0 存的旧键', async ($, on) => {
  mock.store(on, { theme: 'amber', still: true })
  const { scene, sets } = engine(on)
  await $.session.start({ cwd: '/', surface: 'desktop', isInteractive: true })
  expect(scene(0)).toContain('-still')
  expect(sets[0]?.colors?.label).toBe('琥珀 · 夜读')
})

test('按钮条：点开后点「青瓷」就切换', async ($, on) => {
  mock.store(on, {})
  const { scene } = engine(on)
  await $.session.start({ cwd: '/', surface: 'desktop', isInteractive: true })
  expect(scene(0)).toBe('xuan')

  const ui = await $.ui.mount({ ...BAND, surface: 'desktop' })
  expect((await ui.find({ key: 'open' }))?.text).toContain('宣纸 · 山水')
  await ui.press({ key: 'open' })
  await ui.press({ key: 'theme-celadon' })
  expect(scene(1)).toBe('celadon')
  await ui.press({ key: 'still' })
  expect(scene(2)).toContain('-still')
  await ui.press({ key: 'close' })
  expect((await ui.find({ key: 'open' }))?.text).toContain('青瓷 · 锦鲤')
  await ui.unmount()
})

test('终端里不放按钮条', async ($, on) => {
  mock.store(on, {})
  engine(on)
  await $.session.start({ cwd: '/', surface: 'terminal', isInteractive: true })
  const ui = await $.ui.mount({ ...BAND, surface: 'terminal' })
  expect(await ui.find({ key: 'open' })).toBeUndefined()
  await ui.unmount()
})

test('另一个会话改了选择：本会话下一轮开始时跟上，没变就不重复套用', async ($, on) => {
  // 自己管一份存储，测试里直接改它，相当于别的会话写了存储
  const mem: Record<string, unknown> = {}
  on('store.get', (_, e) => ({ value: mem[e.key] }))
  on('store.set', (_, e) => {
    mem[e.key] = e.value
    return { value: undefined }
  })
  const { sets, scene } = engine(on)
  on('turn.start', (_, e) => e)
  await $.session.start({ cwd: '/', surface: 'desktop', isInteractive: true })
  expect(scene(0)).toBe('xuan')

  mem.choice = { id: 'lotus', still: false }
  await $.turn.start({ text: '你好', turnId: 't1' })
  expect(scene(1)).toBe('lotus')

  await $.turn.start({ text: '再来', turnId: 't2' })
  expect(sets.length).toBe(2)
})

test('吉祥物分类：按编号、名字、分类名都能切换，列表分两类显示', async ($, on) => {
  mock.store(on, { choice: { id: 'amber', still: false } })
  const { scene } = engine(on)
  await $.session.start({ cwd: '/', surface: 'desktop', isInteractive: true })

  await run($, 'next') // 护眼最后一套的下一套是吉祥物第一套
  expect(scene(1)).toBe('desk')
  await run($, '7')
  expect(scene(2)).toBe('sky')
  await run($, '星际')
  expect(scene(3)).toBe('space')
  await run($, '护眼')
  expect(scene(4)).toBe('xuan')
  await run($, '吉祥物')
  expect(scene(5)).toBe('desk')

  const out = await run($, '')
  expect(out.text).toContain('【护眼】')
  expect(out.text).toContain('【吉祥物】')
  expect(out.text).toContain('▸ ⑥ 敲码')
  expect(out.text).toContain('⑩ 漫游')
})

test('按钮条：点主分类只翻看不切换，点主题才切换；重新展开时回到当前主题所在分类', async ($, on) => {
  mock.store(on, {})
  const { scene, sets } = engine(on)
  await $.session.start({ cwd: '/', surface: 'desktop', isInteractive: true })
  const ui = await $.ui.mount({ ...BAND, surface: 'desktop' })
  await ui.press({ key: 'open' })
  expect(await ui.find({ key: 'theme-xuan' })).toBeDefined()
  expect(await ui.find({ key: 'theme-sky' })).toBeUndefined()

  expect((await ui.find({ key: 'group-calm' }))?.text).toContain('✓')
  await ui.press({ key: 'group-clawd' })
  expect((await ui.find({ key: 'group-clawd' }))?.text).toContain('✓')
  expect((await ui.find({ key: 'group-calm' }))?.text).not.toContain('✓')
  expect(sets.length).toBe(1)
  expect(await ui.find({ key: 'theme-xuan' })).toBeUndefined()
  await ui.press({ key: 'theme-sky' })
  expect(scene(1)).toBe('sky')

  await ui.press({ key: 'group-calm' })
  await ui.press({ key: 'close' })
  expect((await ui.find({ key: 'open' }))?.text).toContain('跳伞 · 晴空')
  await ui.press({ key: 'open' })
  expect(await ui.find({ key: 'theme-sky' })).toBeDefined()
  await ui.unmount()
})

test('每套主题都有对应的背景画面，引擎也肯画', async ($, on) => {
  mock.store(on, {})
  engine(on)
  await $.session.start({ cwd: '/', surface: 'desktop', isInteractive: true })
  for (const t of THEMES) {
    for (const scene of [t.id, `${t.id}-still`]) {
      const ui = await $.ui.mount({
        plugin: 'calm-themes',
        component: 'Backdrop',
        requestId: scene,
        surface: 'desktop',
        props: { scene, plugin: 'calm-themes', glass: false },
      })
      const svg = await ui.find({ type: 'Svg' })
      expect(svg).toBeDefined()
      // 静态版是同一张画、动画全停，不是换成纯色
      const source = String((svg as { props?: { source?: string } }).props?.source)
      expect(source.includes('*{animation:none!important}.smil{display:none}.rm{display:inline}</style>')).toBe(scene !== t.id)
      await ui.unmount()
    }
  }
})

test('明暗：只有白天、黑夜两个按钮，换主题和背景时保留，命令也能切', async ($, on) => {
  // 0.4.0 存过的 'auto'（跟随）按白天处理
  mock.store(on, { choice: { id: 'sky', still: false, mode: 'auto' } })
  const { sets } = engine(on)
  await $.session.start({ cwd: '/', surface: 'desktop', isInteractive: true })
  expect(sets[0]?.overrideColorScheme).toBe('light')

  const ui = await $.ui.mount({ ...BAND, surface: 'desktop' })
  await ui.press({ key: 'open' })
  expect((await ui.find({ key: 'mode-light' }))?.text).toContain('✓')
  await ui.press({ key: 'mode-dark' })
  expect(sets[1]?.overrideColorScheme).toBe('dark')
  expect((await ui.find({ key: 'mode-dark' }))?.text).toContain('✓ 🌙 黑夜')
  expect((await ui.find({ key: 'mode-light' }))?.text).not.toContain('✓')
  await ui.press({ key: 'theme-beach' })
  expect(sets[2]?.overrideColorScheme).toBe('dark')
  await ui.press({ key: 'still' })
  expect(sets[3]?.overrideColorScheme).toBe('dark')
  await ui.press({ key: 'mode-light' })
  expect(sets[4]?.overrideColorScheme).toBe('light')
  await ui.unmount()

  const out = await run($, '黑夜')
  expect(sets[5]?.overrideColorScheme).toBe('dark')
  expect(out.text).toContain('黑夜')
  expect((await run($, '跟随')).text).toContain('没有叫「跟随」')
})

test('环球分类：名字、分类名能切，按钮条能翻到', async ($, on) => {
  mock.store(on, { choice: { id: 'beach', still: true, mode: 'dark' } })
  const { scene, sets } = engine(on)
  await $.session.start({ cwd: '/', surface: 'desktop', isInteractive: true })
  expect(scene(0)).toBe('beach-still')
  expect(sets[0]?.overrideColorScheme).toBe('dark')
  await run($, '环球')
  expect(scene(1)).toBe('china-still')
  await run($, '巴黎')
  expect(scene(2)).toBe('france-still')
  expect((await run($, '')).text).toContain('▸ ⑬ 法国')
  expect((await run($, '科隆大教堂')).text).toContain('科隆 · 大教堂')
  expect((await run($, '冰岛')).text).toContain('冰岛 · 极光')

  const ui = await $.ui.mount({ ...BAND, surface: 'desktop' })
  await ui.press({ key: 'open' })
  expect(await ui.find({ key: 'theme-usa' })).toBeDefined()
  await ui.press({ key: 'theme-egypt' })
  expect(scene(5)).toBe('egypt-still')
  await ui.press({ key: 'still' })
  expect(scene(6)).toBe('egypt')
  await ui.unmount()
})

test('没有窗口连着时不挂提示；真画不了才提示', async ($, on) => {
  mock.store(on, {})
  const shown: unknown[] = []
  let result: { isDrawn: false; reason: string; requestId?: string } = { isDrawn: false, reason: 'no attached desktop', requestId: 'r' }
  on('command.register', (_, e) => ({ value: { command: e.name } }))
  on('theme.set', () => ({ value: result }))
  on('ui.status', (_, e) => {
    shown.push(e.text)
    return { value: undefined }
  })
  on('session.start', (_, e) => ({ cwd: e.cwd }))
  await $.session.start({ cwd: '/', surface: 'desktop', isInteractive: true })
  expect(shown.at(-1)).toBeUndefined()
  result = { isDrawn: false, reason: '画不了' }
  await $.session.start({ cwd: '/', surface: 'desktop', isInteractive: true })
  expect(shown.at(-1)).toContain('画不了')
})
