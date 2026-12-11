/** 用户选的主题：id 是主题 id（见 hooks/palettes.ts 的 THEMES）或 'off'；still 为 true 时用静态背景；
 * status 为 false 时藏起状态栏（小玩偶那一行）；
 * mode 是明暗：light 白天，dark 黑夜（不跟随 App 的外观设置） */
export type Mode = 'light' | 'dark'
export type Choice = { id: string; still: boolean; mode: Mode; status: boolean }

export type Change = { path: string; tool: string; at: number }

export type PetPhase =
  | 'greet'
  | 'idle'
  | 'sleepy'
  | 'peeking'
  | 'thinking'
  | 'working'
  | 'asking'
  | 'done'
  | 'stopped'
  | 'error'

// 干活时手上拿的道具：看文件、翻代码、改文件、跑命令、查资料、派小助手、列计划、其他工具
export type PetAction = 'none' | 'read' | 'search' | 'edit' | 'run' | 'web' | 'agent' | 'plan' | 'tool'

// 小玩偶：状态、道具、正在做的事、这次说的台词、进入状态的时间、这一轮开始的时间、是不是大工程
export type Pet = {
  phase: PetPhase
  action: PetAction
  label: string
  line: string
  since: number
  turnSince: number
  isBig: boolean
}

// 输入框上方那行信息。cost 为 null：拿不到花费；isSubscription 为 null：还看不出登录方式
export type Info = {
  model: string
  cost: number | null
  percent: number | null
  isSubscription: boolean | null
  // 订阅额度各个窗口已用的百分比；没有读数时是空数组
  limits: { kind: string; percent: number }[]
}

declare module 'claude-code' {
  interface PluginState {
    'calm-themes': {
      /** 本会话当前的选择，按钮条读它来高亮；null 表示还没读到 */
      choice: Choice | null
      /** 按钮条是否展开 */
      isOpen: boolean
      /** 按钮条展开时正在看哪个主分类；null 表示跟着当前主题走 */
      group: 'calm' | 'clawd' | 'travel' | null

      // 以下是状态栏（hooks/status.tsx）的
      changes: Change[]
      budget: number | null
      spent: number
      isBandHidden: boolean
      // 预算已提醒到哪一档：0 未提醒，1 到了 80%，2 超出预算
      warned: number
      pet: Pet
      // 命令行字符画的动画帧；桌面版的 SVG 自己会动，不读它
      frame: number
      info: Info | null
    }
  }
}
