import { atom, read, update } from 'claude-code'
import type { EngineInterface, Register, RenderInput, ThemeSetArgs } from 'claude-code'

import type { Choice, Mode } from '../types'
import { GROUPS, THEMES, type CalmTheme, type GroupId } from './palettes'
import { SCENES } from './scenes'
import { registerStatus, startStatus, startStatusTurn, statusBand } from './status'

// 三个主分类（护眼、吉祥物、环球），每类五六套主题。切换方式：输入框上方的「🎨 主题」按钮条，或 /skin 命令。
// - 选择存在 $.store 的 'choice' 键（跨会话、所有会话共用一份），每个会话启动时套用；
// - 其他已打开的会话在下一轮对话开始时（turn.start）发现选择变了，就跟着换；
// - 静态背景：同一张画，动画全部停掉（省电、不分心）。0.4.0 及以前是换成底色渐变，夜晚看着就是一片黑，所以改掉。

const KEY_CHOICE = 'choice' // { id, still, mode, status }，一次读写，避免几个字段被不同会话写乱；1.0.0 以前没有 status，按显示处理；0.3.1 及以前没有 mode，0.4.0 还有过 'auto'，都按白天处理
const LEGACY_THEME = 'theme' // 0.1.0 的旧键，只读
const LEGACY_STILL = 'still'

// 毛玻璃：会话栏、输入框等面板盖在背景上的程度。不透明度低一点能透出画面，高一点更利于阅读。
const GLASS = { blur: 22, opacity: 0.6 }

// 静态背景的场景名 = 主题 id + 这个后缀；画的时候往样式末尾加一条停掉全部动画
const STILL = '-still'
const FREEZE = '*{animation:none!important}.smil{display:none}.rm{display:inline}</style>'

// 按钮条读的状态（$.state：重载后还在，写入会让按钮条重画）
const choiceState = atom({ plugin: 'calm-themes', key: 'choice' } as const, null)
const openState = atom({ plugin: 'calm-themes', key: 'isOpen' } as const, false)
const groupState = atom({ plugin: 'calm-themes', key: 'group' } as const, null)

// 本会话当前主题归谁：'ours' 本 mod 设的；'foreign' 别的 mod 设的；'none' 没有主题。
// 由下面的 theme.set / theme.clear 钩子按调用发出的先后记录（来源看宿主填的 next.origin.plugin，
// 不靠模块里的标志猜），只有 'ours' 时“默认外观”才会去清，免得误清别的 mod 的主题。
// 模块重载后归零为 'none'，由 session.start 重新套用（插件卸载时它设的主题本来就会一起去掉）。
// 已知取舍：若宿主在重载时保留了旧主题、而存储恰好已是 off，重载后不会去清它——
// 此时分不清那是不是本 mod 的主题，宁可不清，也不误清别人的。
let owner: 'ours' | 'foreign' | 'none' = 'none'
let counter = 0 // 每次主题调用发出时 +1
let ownerSeq = 0 // owner 对应的是第几次调用；晚发出的调用才能改写归属

// 本会话最后一次成功套用并显示到按钮上的选择；turn.start 只在存储变了、或上次没做完时才动手，
// 不和别的 mod 抢主题，也不每轮重复设置
let seen: string | undefined
let pending = false // 上一次套用中途失败，下一轮要重试
// 主题已经设好、只是眼下没有窗口连着（后台会话热重载时常见）：窗口连上会自己画出来，不算出错
let isWaiting = false

// 本会话所有“读存储 → 套主题 → 更新按钮”的流程排成一队按顺序执行，
// 免得连点两下时，先发出的旧请求最后返回、把按钮状态改回旧的
let queue: Promise<unknown> = Promise.resolve()
function serial<T>(task: () => Promise<T>): Promise<T> {
  const run = queue.then(task, task)
  queue = run.catch(() => undefined)
  return run
}

const sigOf = (c: Choice) => `${c.id}|${c.still}|${c.mode}|${c.status}`

const MODES: { id: Mode; icon: string; name: string }[] = [
  { id: 'light', icon: '☀️', name: '白天' },
  { id: 'dark', icon: '🌙', name: '黑夜' },
]
const modeName = (mode: Mode) => (mode === 'dark' ? '黑夜' : '白天')

function normalize(id: unknown, still: unknown, mode?: unknown, status?: unknown): Choice {
  const known = typeof id === 'string' && (id === 'off' || THEMES.some(t => t.id === id))
  return { id: known ? (id as string) : THEMES[0]!.id, still: still === true, mode: mode === 'dark' ? 'dark' : 'light', status: status !== false }
}

async function readChoice($: EngineInterface): Promise<Choice> {
  const raw = await $.store.get(KEY_CHOICE)
  if (raw !== null && typeof raw === 'object') {
    const r = raw as { id?: unknown; still?: unknown; mode?: unknown; status?: unknown }
    return normalize(r.id, r.still, r.mode, r.status)
  }
  return normalize(await $.store.get(LEGACY_THEME), await $.store.get(LEGACY_STILL))
}

function lookOf(t: CalmTheme, { still, mode }: Choice): ThemeSetArgs {
  return {
    colors: t.colors,
    // 场景里的 prefers-color-scheme 也跟着这个走，不用另画
    overrideColorScheme: mode,
    backdrop: { scene: still ? t.id + STILL : t.id, glass: GLASS },
  }
}

/** theme.set / theme.clear 钩子和 apply 共用：按调用发出的先后记录主题归属 */
function recordOwner(seq: number, who: typeof owner) {
  if (seq > ownerSeq) {
    ownerSeq = seq
    owner = who
  }
}

/**
 * 把 choice 套到本会话，只能在 serial 队列里调用。
 * 全部做完（主题 + 按钮状态）才记 seen；中途失败抛出、留下 pending，下一轮 turn.start 会重试。
 * 返回桌面端没画出来的原因（画出来了返回 undefined）。
 */
async function apply($: EngineInterface, choice: Choice): Promise<string | undefined> {
  pending = true
  let reason: string | undefined
  if (choice.id === 'off') {
    // 只清本 mod 设的主题；被别的 mod 换掉了就不动
    if (owner === 'ours') {
      const seq = ++counter
      await $.theme.clear()
      recordOwner(seq, 'none') // 钩子没看到这次调用时的兜底；看到了则这里不会覆盖更晚的记录
    }
  } else {
    const t = THEMES.find(x => x.id === choice.id) ?? THEMES[0]!
    const seq = ++counter
    const res = await $.theme.set(lookOf(t, choice))
    recordOwner(seq, 'ours')
    reason = res.isDrawn ? undefined : res.reason
    isWaiting = !res.isDrawn && res.requestId !== undefined
  }
  await update($, choiceState, () => choice)
  seen = sigOf(choice)
  pending = false
  return reason
}

/** 读存储里的选择并套用：启动时 force；之后只在存储变了或上次没做完时才套 */
function sync($: EngineInterface, force: boolean): Promise<string | undefined> {
  return serial(async () => {
    const choice = await readChoice($)
    if (force || pending || sigOf(choice) !== seen) return apply($, choice)
    return undefined
  })
}

/** 用户主动换主题（按钮或命令）：先存，再套用 */
function choose($: EngineInterface, choice: Choice): Promise<string | undefined> {
  return serial(async () => {
    await $.store.set(KEY_CHOICE, choice)
    return apply($, choice)
  })
}

const nameOf = (id: string) => (id === 'off' ? '默认外观' : THEMES.find(t => t.id === id)?.name ?? id)
const shortOf = (t: CalmTheme) => t.name.split(' · ')[0] ?? t.name
const circled = ['①', '②', '③', '④', '⑤', '⑥', '⑦', '⑧', '⑨', '⑩', '⑪', '⑫', '⑬', '⑭', '⑮', '⑯', '⑰', '⑱', '⑲', '⑳']
const groupOf = (id: string): GroupId => THEMES.find(t => t.id === id)?.group ?? GROUPS[0].id

function listText(choice: Choice): string {
  const lines = GROUPS.flatMap(g => [
    `【${g.name}】`,
    ...THEMES.flatMap((t, i) => (t.group === g.id ? [`${t.id === choice.id ? '▸' : '　'} ${circled[i]} ${t.name}　${t.blurb}`] : [])),
  ])
  const now = choice.id === 'off' ? '默认外观' : `${nameOf(choice.id)}（${choice.still ? '静态背景' : '动态背景'}，${modeName(choice.mode)}）`
  return [
    `主题 · 当前：${now}`,
    ...lines,
    '也可以点输入框上方的「🎨 主题」按钮切换。',
    '命令：/skin 3 或 /skin 远山 切换 · /skin 吉祥物 换到这一类的第一套 · /skin next 轮换下一套 · /skin still 动态/静态背景 · /skin 白天、/skin 黑夜 换明暗 · /skin 状态栏 显示/隐藏小玩偶那一行 · /skin off 恢复默认',
  ].join('\n')
}

/** 按编号、主分类名、id、别名、完整名字精确匹配；都不中时才按名字包含（至少两个字，且不含分隔符「·」） */
function findTheme(arg: string): CalmTheme | undefined {
  const n = Number(arg)
  if (Number.isInteger(n) && n >= 1 && n <= THEMES.length) return THEMES[n - 1]
  const a = arg.toLowerCase()
  const bare = (x: string) => x.replace(/\s/g, '')
  // 主分类的名字：换到这一类的第一套
  const group = GROUPS.find(g => g.name === arg || g.id === a || g.aliases.some(x => x === a))
  if (group !== undefined) return THEMES.find(t => t.group === group.id)
  const exact = THEMES.find(
    t => t.id === a || t.aliases.some(x => x.toLowerCase() === a) || bare(t.name) === bare(arg),
  )
  if (exact !== undefined || arg.length < 2 || arg.includes('·')) return exact
  return THEMES.find(t => t.name.includes(arg))
}

const MODE_WORDS: Record<string, Mode | undefined> = {
  dark: 'dark', 黑夜: 'dark', 夜晚: 'dark', 夜: 'dark', 深色: 'dark',
  light: 'light', 白天: 'light', 浅色: 'light',
}

/** 把 /skin 的参数换算成目标选择；不认识返回 undefined */
function targetOf(arg: string, current: Choice): Choice | undefined {
  const cmd = arg.toLowerCase()
  const isOff = current.id === 'off'
  if (cmd === 'off' || cmd === '关' || cmd === '默认') return { ...current, id: 'off' }
  if (cmd === 'still' || cmd === '静' || cmd === '动') {
    // 默认外观下说 still，意思是“开一套静态的”，不沿用关掉之前残留的设置
    const still = cmd === 'still' ? (isOff ? true : !current.still) : cmd === '静'
    return { ...current, id: isOff ? THEMES[0]!.id : current.id, still }
  }
  if (cmd === 'status' || cmd === '状态栏') return { ...current, status: !current.status }
  const mode = MODE_WORDS[cmd]
  if (mode !== undefined) return { ...current, id: isOff ? THEMES[0]!.id : current.id, mode }
  if (cmd === 'next' || cmd === 'prev' || cmd === '下一个' || cmd === '上一个') {
    const step = cmd === 'prev' || cmd === '上一个' ? -1 : 1
    const at = THEMES.findIndex(t => t.id === current.id)
    // 当前是默认外观：next 到第一套，prev 到最后一套
    const idx = at < 0 ? (step > 0 ? 0 : THEMES.length - 1) : (at + step + THEMES.length) % THEMES.length
    return { ...current, id: THEMES[idx]!.id }
  }
  const t = findTheme(arg)
  return t === undefined ? undefined : { ...current, id: t.id }
}

// 主题按钮条：收起时只有一个「🎨 主题：xx」按钮，点开固定分三行：
// “分类：”选主分类，“主题：”是这一类的主题，“外观：”是明暗等开关。每行都写 rowGap，窗口窄到要换行时两行才不会叠在一起。点主分类只是翻看，点到具体主题才切换
async function themeBand($: EngineInterface, e: RenderInput<'AbovePrompt'>, choice: Choice) {
  const isOpen = await read($, openState)
  const viewing = (await read($, groupState)) ?? groupOf(choice.id)
  const { Box, Button, Text } = $.ui.resolve(e)

  const pick = (target: Choice) => async () => {
    try {
      const reason = await choose($, target)
      if (reason !== undefined) $.ui.toast(`这个界面画不出主题：${reason}`)
    } catch (err) {
      $.ui.toast(`主题没切换成功：${String(err)}`)
    }
  }
  const setOpen = (value: boolean) => async () => {
    await update($, groupState, () => null) // 每次展开都先显示当前主题所在的分类
    await update($, openState, () => value)
  }
  const view = (id: GroupId) => () => update($, groupState, () => id)

  if (!isOpen) {
    return (
      <Box>
        <Button key="open" plain dimColor label={`🎨 主题：${nameOf(choice.id)}`} onPress={setOpen(true)} />
      </Box>
    )
  }

  const themeId = choice.id === 'off' ? THEMES[0]!.id : choice.id
  return (
    <Box flexDirection="column" rowGap="sm">
      <Box flexDirection="row" flexWrap="wrap" alignItems="center" columnGap="sm" rowGap="sm">
        <Text dimColor>分类：</Text>
        {GROUPS.map(g =>
          // 正在看的分类带底色和对勾，其余只有文字，像标签页；黑色高亮只留给当前主题，免得两行看着一样
          viewing === g.id ? (
            <Button key={`group-${g.id}`} label={`✓ ${g.icon} ${g.name}`} variant="secondary" onPress={view(g.id)} />
          ) : (
            <Button key={`group-${g.id}`} plain dimColor label={`${g.icon} ${g.name}`} onPress={view(g.id)} />
          ),
        )}
      </Box>
      <Box flexDirection="row" flexWrap="wrap" alignItems="center" columnGap="sm" rowGap="sm">
        <Text dimColor>主题：</Text>
        {THEMES.filter(t => t.group === viewing).map(t => (
          <Button
            key={`theme-${t.id}`}
            label={shortOf(t)}
            variant={choice.id === t.id ? 'primary' : 'secondary'}
            onPress={pick({ ...choice, id: t.id })}
          />
        ))}
      </Box>
      <Box flexDirection="row" flexWrap="wrap" alignItems="center" columnGap="sm" rowGap="sm">
        <Text dimColor>外观：</Text>
        {MODES.map(m =>
          // 和分类一样：选中的带底色和对勾
          choice.mode === m.id ? (
            <Button key={`mode-${m.id}`} label={`✓ ${m.icon} ${m.name}`} variant="secondary" onPress={pick({ ...choice, id: themeId, mode: m.id })} />
          ) : (
            <Button key={`mode-${m.id}`} plain dimColor label={`${m.icon} ${m.name}`} onPress={pick({ ...choice, id: themeId, mode: m.id })} />
          ),
        )}
        <Button
          key="still"
          plain
          dimColor
          label={choice.still ? '背景：静态' : '背景：动态'}
          onPress={pick({ ...choice, id: themeId, still: !choice.still })}
        />
        <Button
          key="status"
          plain
          dimColor
          label={choice.status ? '状态栏：显示' : '状态栏：隐藏'}
          onPress={pick({ ...choice, status: !choice.status })}
        />
        <Button key="off" plain dimColor label="默认外观" onPress={pick({ ...choice, id: 'off' })} />
        <Button key="close" plain dimColor label="收起" onPress={setOpen(false)} />
      </Box>
    </Box>
  )
}

const DEFAULT: Choice = { id: THEMES[0]!.id, still: false, mode: 'light', status: true }

export const register: Register = (on, options) => {
  registerStatus(on, options)

  on('session.start', async ($, e, next) => {
    try {
      await $.command.register({
        name: 'skin',
        description: '切换主题（护眼、吉祥物、环球三类）：/skin 看列表，/skin 2 或 /skin 青瓷 切换，/skin next 轮换',
        argumentHint: '[编号|名字|next|白天|黑夜|still|状态栏|off]',
        immediate: true,
      })
      const reason = await sync($, true)
      // 没问题时也写一次 undefined，撤掉以前留下的提示
      $.ui.status(reason !== undefined && !isWaiting ? `calm-themes：${reason}` : undefined)
    } catch (err) {
      // 读存储或设主题失败：不挡住会话启动，下一轮 turn.start 会重试
      $.ui.status(`calm-themes：主题没套上（${String(err)}），下一轮重试`)
    }
    const ran = await next(e)
    await startStatus($).catch(() => undefined) // 状态栏出错不影响会话启动
    return ran
  })

  // 别的会话里换了主题，或上次套用失败：本会话下一轮开始时跟上
  on('turn.start', async ($, e, next) => {
    if (e.agentId === undefined) {
      try {
        await sync($, false)
      } catch {
        // 读不到存储就保持现状，不影响这一轮
      }
      await startStatusTurn($, e.text).catch(() => undefined)
    }
    return next(e)
  })

  // 记下本会话主题归谁：调用来源看宿主填的 next.origin.plugin，按发出先后记录，然后原样透传
  on('theme.set', ($, e, next) => {
    recordOwner(++counter, next.origin.plugin === $.plugin.name ? 'ours' : 'foreign')
    return next(e)
  })
  on('theme.clear', ($, e, next) => {
    recordOwner(++counter, 'none')
    return next(e)
  })

  on('command.run', { command: 'skin' }, async ($, e) => {
    try {
      const arg = e.args.trim()
      const current = await readChoice($)
      if (arg === '' || arg.toLowerCase() === 'list' || arg === '列表') return { text: listText(current) }

      const target = targetOf(arg, current)
      if (target === undefined) return { text: `没有叫「${arg}」的主题。\n${listText(current)}` }

      const reason = await choose($, target)
      if (target.id === 'off') return { text: '已恢复默认外观。其他打开的会话会在下一轮对话时跟着恢复。' }
      const mode = `${target.still ? '静态背景' : '动态背景'}，${modeName(target.mode)}`
      const tail = reason === undefined ? '其他打开的会话会在下一轮对话时跟着换。' : `（这个界面画不出主题：${reason}）`
      return { text: `已切换到「${nameOf(target.id)}」（${mode}）。${tail}` }
    } catch (err) {
      return { text: `主题没切换成功：${String(err)}` }
    }
  })

  // 输入框上方：上面是状态栏（小玩偶、花费、上下文、额度），下面是主题按钮条。
  // 两块分开兜错，一块画不出来不影响另一块；终端不画主题，只有状态栏
  on('ui.render', { component: 'AbovePrompt' }, async ($, e, next) => {
    if (e.plugin !== undefined && e.plugin !== $.plugin.name) return next(e)
    if (e.props.hasSurvey) return next(e)
    const choice = (await read($, choiceState)) ?? DEFAULT
    const status = choice.status ? await statusBand($, e).catch(() => null) : null
    const themes = e.surface === 'desktop' || e.surface === 'mobile' ? await themeBand($, e, choice).catch(() => null) : null
    if (status === null && themes === null) return next(e)
    const { Box } = $.ui.resolve(e)
    return (
      <Box flexDirection="column" rowGap="sm">
        {status}
        {themes}
      </Box>
    )
  })

  on('ui.render', { component: 'Backdrop' }, ($, e, next) => {
    if (e.props.plugin !== $.plugin.name) return next(e)
    if (e.surface !== 'desktop' && e.surface !== 'mobile') return next(e)
    const still = e.props.scene.endsWith(STILL)
    const scene = SCENES[still ? e.props.scene.slice(0, -STILL.length) : e.props.scene]
    if (scene === undefined) return next(e)
    const { Svg } = $.ui.resolve(e)
    return <Svg source={still ? scene.source.replace('</style>', FREEZE) : scene.source} alt={scene.alt} isInteractive />
  })
}
