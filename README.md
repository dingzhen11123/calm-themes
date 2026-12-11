# calm-themes · Claude Code 主题包 + 小玩偶状态栏

给 **Claude Code 桌面版**（Code 标签页）换上会动的背景和护眼配色，再养一只像素小玩偶，帮你看着花费、上下文和订阅额度。

- 🎨 **18 套主题**，分「护眼」「吉祥物」「环球」三类，每套都有白天、黑夜两版，动态、静态随时切
- 👾 **小玩偶状态栏**：它会跟着 Claude 思考、读文件、改代码、打瞌睡；旁边写着模型、花费、上下文用量、5 小时和本周额度用了多少
- 🖱️ 点按钮就能换，不用记命令；选一次，所有对话都跟着换

## 预览

每套左边是白天，右边是黑夜。

**👾 吉祥物**

![吉祥物主题预览](docs/preview-clawd.jpg)

**🌍 环球**

![环球主题预览](docs/preview-travel.jpg)

**🌿 护眼**

![护眼主题预览](docs/preview-calm.jpg)

## 安装

需要 Claude Code 2.1.275 或更新的版本。在 Windows 的 2.1.330 和 2.1.346 上测过，macOS 和 Linux 没有测过。

### 最省事：让你的 Claude 装

把下面这句话发给你的 Claude Code：

```text
请读 https://github.com/dingzhen11123/calm-themes 的 README，按「给 Claude 的安装步骤」帮我装好这个插件。
```

### 自己装：桌面版

1. 点输入框旁边的「+」，选「Plugins」（插件）。
2. 选「Add marketplace」（添加市场），填 `dingzhen11123/calm-themes`。
3. 再选「Add plugin」（添加插件），装 `calm-themes`。
4. 新开一个对话。

### 自己装：终端

```bash
claude plugin install calm-themes --marketplace dingzhen11123/calm-themes
```

## 给 Claude 的安装步骤

> 这一节写给替用户安装的 Claude。用户说了要装这个插件，再按下面做；用用户的语言跟他说明进度。插件的代码会在 Claude Code 里运行，用户想先看代码时，入口是 `hooks/register.tsx`。

**1. 看有没有装过**

```bash
claude plugin list
```

- 已经有 `calm-themes`：不要重复安装，告诉用户已装，需要新版就按「更新」一节做。
- 提示找不到 `claude` 命令（只装了桌面版时会这样）：跳到第 3 步。

**2. 安装（首选）**

```bash
claude plugin install calm-themes --marketplace dingzhen11123/calm-themes --scope user
```

如果提示不认识 `--marketplace`，说明版本旧，先请用户更新 Claude Code。成功后跳到第 4 步。

**3. 后备办法：没有 `claude` 命令时**

把仓库放进用户的 skills 文件夹，Claude Code 启动时会自动加载。只在第 2 步用不了时用，**两种办法不要同时用**，否则会装成两份。目标文件夹已经存在时先停下来问用户，不要覆盖。

macOS、Linux、Git Bash：

```bash
git clone https://github.com/dingzhen11123/calm-themes.git ~/.claude/skills/calm-themes
```

Windows PowerShell：

```powershell
git clone https://github.com/dingzhen11123/calm-themes.git "$env:USERPROFILE\.claude\skills\calm-themes"
```

没有 git：请用户在仓库页面点「Code → Download ZIP」，解压后把里面的文件夹改名为 `calm-themes`，放到 `.claude/skills/` 下，保证 `.claude/skills/calm-themes/.claude-plugin/plugin.json` 这个文件存在。

**4. 核对**

- 第 2 步装的：再运行 `claude plugin list`，应该看到 `calm-themes@calm-themes`，状态是启用。
- 第 3 步装的：确认上面那个 `plugin.json` 存在。

**5. 告诉用户**

- 新开一个对话就能看到；当前对话想马上用，请用户自己输入 `/reload-plugins`。还看不到，就完全退出 Claude 桌面版再打开。
- 输入框上方有「🎨 主题」按钮，点开选分类、主题、白天黑夜。
- 终端版只有小玩偶状态栏，没有背景和主题按钮，这是正常的。

不需要改 `settings.json`，不需要管理员权限，也不需要任何密钥。

## 用法

点输入框上方的「🎨 主题：…」，展开成三行：

| 行 | 能做什么 |
|---|---|
| 分类 | 🌿 护眼 / 👾 吉祥物 / 🌍 环球，只是翻看，不会马上切换 |
| 主题 | 点哪套换哪套 |
| 外观 | ☀️ 白天 / 🌙 黑夜、背景动态 / 静态、状态栏显示 / 隐藏、恢复默认外观、收起 |

也可以用命令：

| 命令 | 作用 |
|---|---|
| `/skin` | 列出全部主题 |
| `/skin 8`、`/skin 沙滩` | 按编号或名字切换 |
| `/skin 吉祥物` | 换到这个分类的第一套 |
| `/skin next`、`/skin prev` | 下一套、上一套 |
| `/skin 白天`、`/skin 黑夜` | 换明暗 |
| `/skin 静`、`/skin 动` | 背景静止、背景会动 |
| `/skin 状态栏` | 显示或隐藏小玩偶那一行 |
| `/skin off` | 恢复默认外观 |
| `/budget 5` | 给每个对话设 5 美元的花费提醒，到 80% 和超出时各提醒一次；`/budget off` 取消 |
| `/changes` | 打开面板，列出这个对话改过的文件 |

状态栏的数字：

- **约合 API $x**：你用订阅登录时，这些用量按 API 价格算大概值多少钱，**不会另外扣费**。用 API Key 登录时显示「本次 $x」，是这个对话花掉的估算金额。
- **额度已用 5小时 x% 本周 x%**：订阅额度用掉的比例。刚打开、还没收到第一次回复时可能不显示。
- 任务跑了 30 秒以上，完成时会提醒一声。

系统开了「减少动态效果」时，背景动画会自动停。

## 更新和卸载

用「安装」里的命令或桌面版界面装的：

```bash
claude plugin marketplace update calm-themes
claude plugin update calm-themes@calm-themes
```

```bash
claude plugin uninstall calm-themes@calm-themes
```

用后备办法放进 skills 文件夹的：在 `~/.claude/skills/calm-themes` 里运行 `git pull` 更新，删掉这个文件夹就是卸载。

更新或卸载后新开一个对话生效。

## 隐私

- 插件不收集、不上传任何东西。你选的主题和预算存在自己电脑上。
- 小玩偶会「偷看」输入框：只在本机判断草稿有多长、是不是问句，用来挑一句台词，不保存。
- 桌面壁纸联动默认关闭。它是作者自用的功能，只有电脑上存在 `~/.claude/wallpaper-bridge` 这个文件夹才启用；启用后会把小玩偶状态、项目文件夹路径、正在处理的文件名、对话标题、模型、额度和花费发给**本机**的 `127.0.0.1:47321`。没有这个文件夹时一条请求都不发。

## 说明

- 这是个人做的非官方插件，和 Anthropic 没有关系。画面里的橙色小家伙是照着 Claude 的吉祥物自己重画的，不是官方素材。
- `hooks/make-colors.js` 是 Claude Code 自带的插件制作工具生成的配色代码，原样使用。
- 想改主题、加新场景：看 [开发说明](docs/development.md)。

## 许可证

[MIT](LICENSE)：可以随便用、改、转发，保留版权声明就行。`hooks/make-colors.js` 和 `hooks/make-colors.d.ts` 来自 Claude Code 自带的工具，不是作者写的，不在这份许可范围内。
