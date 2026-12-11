# calm-themes 开发说明

改代码前读这份；安装和使用看 [README](../README.md)。

## 设计规则（改的时候不要破坏）

| 规则 | 为什么 |
|---|---|
| 浅色底不用纯白、深色底不用纯黑；正文对底色 ≥ 7:1，次要文字 ≥ 4.5:1 | 护眼：亮度和对比都够看清，又不刺眼 |
| 画面主体放在右侧、顶部、底部；正文所在的中间一条（画布 x≈380–1220）盖一层“阅读纱”（`--veil` / `--veil-a`）；吉祥物、环球场景的纱收窄到 x≈480–1280（`veilAt`），小家伙只站在 x≈260–560 和 x≥1240 | 背景丰富但不干扰读字 |
| 动画周期都在十几秒以上，飞鸟、锦鲤、蜻蜓只在两侧移动 | 余光里的快速运动最分散注意力 |
| 吉祥物、环球场景的零件用整数网格画，关键帧只在原位附近动，静止时就在正确位置 | 像素风要对齐格子才整齐；系统开启“减少动态效果”时画面仍然完整 |
| 场景里不对正在动的东西用模糊滤镜（`feGaussianBlur`） | 动画时每帧重算模糊，很耗 CPU；极光改用多层半透明描边做柔边 |
| 每个场景 SVG 不超过 131,072 个字符 | 引擎对 `Svg` 的上限，超了画不出来 |
| `makeColors` 的结果不能有以 `Desktop won't paint` 开头的行 | 有这一行桌面端整套配色都不画，而且不报错 |
| 只用 `$.theme.clear()` 响应用户的“默认外观”，且只在本会话主题归本 mod（`owner === 'ours'`）时清；归属由 `theme.set` / `theme.clear` 钩子按宿主填的 `next.origin.plugin` 和调用先后记录 | 清主题会把别的 mod 设的主题一起清掉；模块里的标志在并发时分不清来源 |
| `turn.start` 只在存储里的选择变了时才重新套用，不按“当前画的是什么”比较 | 不和别的 mod 抢主题，也不每轮重复设置 |
| 启动套用、跨会话同步、按钮/命令切换都走 `serial` 队列按顺序执行；`seen` 在主题和按钮状态都更新完才记，失败留下 `pending` | 连点两下时旧请求不会覆盖新状态；失败时下一轮自动重试 |
| 静态背景的场景名是主题 id 加 `-still`，画的时候在样式末尾加 `FREEZE`（`register.tsx`），效果和系统“减少动态效果”一样；场景源码里只能有一个 `</style>` | 静态时画面必须还在，只是不动；不用为静态另存一份画 |
| SMIL 动画（`animateMotion`）放在 `.smil` 组里，另画 `.rm` 静止版本；靠 `@keyframes` 定位的东西要有静止时的默认 `transform` | `prefers-reduced-motion` 只能停 CSS 动画，停不了 SMIL；动画停掉后元素会退回默认位置 |
| 深色模式下只靠关键帧压暗的元素，也要写静止时的 `opacity` | 动画停掉后会退回浅色模式的不透明度 |

## 状态栏的规则

| 规则 | 为什么 |
|---|---|
| 同一个事件一个 mod 只能挂一个不带条件的钩子，所以 `session.start`、`turn.start`、`AbovePrompt` 都只在 `register.tsx` 挂，再调用 `status.tsx` 导出的 `startStatus` / `startStatusTurn` / `statusBand` | 重复挂会让整个 mod 加载失败 |
| `$` 只能传给本文件顶层的函数，或从本 mod 文件导入的函数，不能传给参数里收到的回调 | 引擎会静态检查，不符合就不加载 |
| 状态栏和主题按钮各自兜错，一块出错另一块照常画 | 小玩偶坏了也能换主题 |
| 额度来自 `$.session.usage().rateLimits`，没有读数就不显示，不猜 | API Key 登录、刚开会话还没收到回复时都没有读数 |
| 壁纸联动只在 `~/.claude/wallpaper-bridge` 文件夹存在时启用 | 别人装了不能往任何地方发东西 |

## 文件

| 路径 | 内容 |
|---|---|
| `.claude-plugin/plugin.json` | mod 清单 |
| `hooks/hooks.json` | 指向 `register.tsx` |
| `hooks/register.tsx` | 入口。输入框上方的总画面（`AbovePrompt`：状态栏 + 「🎨 主题」按钮条）、`/skin` 命令、启动时套用、`turn.start` 跨会话同步、`Backdrop` 场景绘制 |
| `hooks/status.tsx` | 状态栏：小玩偶的状态、模型 / 花费 / 上下文 / 额度、`/budget`、`/changes` 面板、完成提醒、壁纸联动的收发 |
| `hooks/pet.ts` | 小玩偶的画法（桌面版 SVG、终端方块字符）和台词 |
| `hooks/wallpaper.ts` | 壁纸联动的纯函数和常量 |
| `types/index.d.ts` | `$.state` 合同：`choice`（当前选择，按钮条高亮用）、`isOpen`（按钮条是否展开）、`group`（正在翻看哪个主分类，`null` 表示跟着当前主题）；其余是状态栏用的 |
| `hooks/palettes.ts` | 主分类 `GROUPS` 和全部配色 `THEMES`（所属分类、锚点颜色、强调色、git 差异色），用 `makeColors` 生成完整调色板 |
| `hooks/scenes.ts` | 全部背景场景的 SVG 字符串，**由脚本生成，不要手改** |
| `hooks/make-colors.js`、`hooks/make-colors.d.ts` | 从 plugin-authoring skill 复制的配色生成器，原样保留；Claude Code 升级后重新复制，再跑一遍 `check-colors.mjs`（最近一次：2026-12-12，Claude Code 2.1.345） |
| `tools/gen-scenes.mjs` | 场景生成脚本的入口，也是护眼五个场景的画法 |
| `tools/mascot-kit.mjs` | 像素零件库：`clawd()` 画小克（表情、手势、走路），还有云、星星、日月、地平线和 `finish()` 场景外壳；吉祥物、环球共用 |
| `tools/travel-scenes.mjs` | 环球八个场景的画法，以及帽子、行李、小飞机。由 `gen-scenes.mjs` 调用，不单独运行 |
| `tools/mascot-scenes.mjs` | 吉祥物五个场景的画法：`desk` / `skyScene` / `beach` / `camp` / `space` 各画一个场景。由 `gen-scenes.mjs` 调用，不单独运行 |
| `tools/scene-lib.mjs` | 几个脚本共用的画布尺寸、随机数、SVG 外壳和阅读纱 |
| `tools/check-colors.mjs` | 检查全部配色有没有“桌面端不画”的问题 |
| `tests/skin.test.tsx` | `/skin` 各种参数、两级按钮条、每套主题的背景画面、旧存储兼容、跨会话同步的测试 |
| `tests/status.test.ts` | 状态栏、预算、改动面板、通知、壁纸联动的测试 |

存储：`$.store` 的 `choice` 键，值是 `{ id, still, mode, status }`：`id` 为 `xuan` / `celadon` / `mist` / `lotus` / `amber` / `desk` / `sky` / `beach` / `camp` / `space` / `china` / `japan` / `france` / `germany` / `cologne` / `iceland` / `egypt` / `usa` / `off`，`still` 为是否静态背景，`mode` 为 `light` / `dark`，套用时传给 `overrideColorScheme`（0.4.0 加；0.5.0 去掉 `auto`，旧数据是 `auto` 或没有这个字段时按 `light`）。几个字段放一个键里一次读写，避免两个会话同时切换时写乱。`status` 为是否显示状态栏，1.0.0 加，旧数据没有时按显示处理。`budget` 键是 `/budget` 设的金额；`titles` 键只在壁纸联动启用时写，存会话标题。0.1.0 用过两个单独的键 `theme`、`still`，现在只在没有 `choice` 时读取作兼容。

已知取舍：模块热重载会清空“本会话套的是不是自己的主题”这个记录；若此时存储恰好是 `off`，重载后不会去清残留主题（分不清是不是本 mod 的，宁可不清也不误清别人的）。插件卸载时它设的主题本来就会一起去掉，所以实际很少碰到。

## 加一套主题要改哪里

| 步骤 | 文件 |
|---|---|
| 加一条配色，第一个参数写所属分类 | `hooks/palettes.ts` 的 `THEMES`（同一分类的排在一起，编号按这里的顺序） |
| 画同名场景（场景名和主题 id 相同） | 护眼放 `tools/gen-scenes.mjs`，吉祥物放 `tools/mascot-scenes.mjs`，环球放 `tools/travel-scenes.mjs` |
| 加一个新的主分类 | `hooks/palettes.ts` 的 `GROUPS`，再把 id 加进 `types/index.d.ts` 的 `group` |
| 超过二十套时补序号 | `hooks/register.tsx` 的 `circled` |

## 改完怎么验证

在仓库根目录依次运行，全部通过再提交：

```bash
node tools/gen-scenes.mjs
```

```bash
node tools/check-colors.mjs
```

```bash
claude plugin validate .
```

```bash
claude plugin test .
```

然后开一个新的本地会话，用 `/skin` 逐个切换，在白天和黑夜下各看一遍，带一段长代码块看清不清楚。

发新版本：改 `.claude-plugin/plugin.json` 的 `version`，提交并推送 `main`。用户运行 README「更新」一节的命令就能拿到。
