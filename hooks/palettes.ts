import type { ThemeColors } from 'claude-code'

import { makeColors } from './make-colors.js'

// 全部主题的配色，分三个主分类：护眼（calm）、吉祥物（clawd）、环球（travel）。都守同样的护眼原则：
// - 浅色底不用纯白（亮度压到纸张、釉面的程度），深色底不用纯黑；
// - 正文 text-primary 对各层底色 ≥ 7:1，次要文字 ≥ 4.5:1，但不追求 21:1 的刺眼黑白；
// - 每套的灰色都带主题色相，卡片和底色只差几个百分点的亮度。
// 改完颜色运行 `node tools/check-colors.mjs`，确认没有以 "Desktop won't paint" 开头的行
// （有这一行桌面端会整套不画）。

/** 主分类，按钮条第一行就是这几个。id 和顺序都从这里来 */
export const GROUPS = [
  { id: 'calm', icon: '🌿', name: '护眼', aliases: ['eye', '护眼主题'] },
  { id: 'clawd', icon: '👾', name: '吉祥物', aliases: ['mascot', '小克', '吉祥物主题'] },
  { id: 'travel', icon: '🌍', name: '环球', aliases: ['旅行', '环球旅行', 'world'] },
] as const
export type GroupId = (typeof GROUPS)[number]['id']

export type CalmTheme = {
  /** 属于哪个主分类 */
  group: GroupId
  /** 存进 $.store 和场景名用的 id */
  id: string
  /** 列表里显示的名字 */
  name: string
  /** /skin 后面能认的别名 */
  aliases: string[]
  /** 一句话介绍 */
  blurb: string
  colors: ThemeColors
  /** makeColors 报的对比度提醒，只在开发时看 */
  problems: string[]
}

// git 差异色：设计系统默认值按白底调的，放在偏暗的纸色上偏淡，这里按模式单独给深一档 / 浅一档
const GIT_LIGHT = { added: '#155c2b', removed: '#8f1d16', modified: '#7a5200', merged: '#5b3a8c', closed: '#8f1d16', conflicting: '#8a4a00', draft: '#555555' }
const GIT_DARK = { added: '#a3e0b1', removed: '#f7b8b0', modified: '#ecc77e', merged: '#cbb7f0', closed: '#f7b8b0', conflicting: '#f5bb85', draft: '#c4c4c4' }

type Anchors = {
  'surface-0': string
  'surface-1': string
  'surface-2': string
  'surface-3'?: string
  'text-primary': string
  'text-secondary': string
  'text-muted': string
}

function define(
  group: GroupId,
  id: string,
  name: string,
  aliases: string[],
  blurb: string,
  roles: { accent: string; danger: string; success: string; warning: string; pro: string },
  light: Anchors,
  dark: Anchors,
): CalmTheme {
  const { theme, problems } = makeColors({
    label: name,
    id: `calm-${id}`,
    roles,
    light: { gray: { anchors: light }, git: GIT_LIGHT },
    dark: { gray: { anchors: dark }, git: GIT_DARK },
  })
  return { group, id, name, aliases, blurb, colors: theme, problems }
}

export const THEMES: CalmTheme[] = [
  define(
    'calm',
    'xuan',
    '宣纸 · 山水',
    ['宣纸', '山水', 'paper'],
    '暖米纸 + 墨色字；水墨远山、竹林、朱红落日（深色为月夜）',
    { accent: '#2f5687', danger: '#b8402c', success: '#4d7a45', warning: '#a8761c', pro: '#7d4d6c' },
    { 'surface-0': '#e8dcc4', 'surface-1': '#efe5d1', 'surface-2': '#f5eee0', 'text-primary': '#2a241c', 'text-secondary': '#4e4538', 'text-muted': '#665b4b' },
    { 'surface-0': '#1c1915', 'surface-1': '#24201b', 'surface-2': '#2c2721', 'surface-3': '#332d26', 'text-primary': '#ebe2d0', 'text-secondary': '#c9bea9', 'text-muted': '#a39783' },
  ),
  define(
    'calm',
    'celadon',
    '青瓷 · 锦鲤',
    ['青瓷', '锦鲤', 'jade'],
    '玉色釉面 + 冰裂纹；几尾锦鲤在两侧慢游（深色为夜池）',
    { accent: '#24708a', danger: '#b5492f', success: '#3f7f45', warning: '#a5741a', pro: '#7a4e92' },
    { 'surface-0': '#cfe0d5', 'surface-1': '#d9e8de', 'surface-2': '#e4efe8', 'text-primary': '#1a2a22', 'text-secondary': '#36493f', 'text-muted': '#4f6559' },
    { 'surface-0': '#11201a', 'surface-1': '#172921', 'surface-2': '#1d3128', 'surface-3': '#23392f', 'text-primary': '#dcebe2', 'text-secondary': '#b3c8bb', 'text-muted': '#8aa596' },
  ),
  define(
    'calm',
    'mist',
    '远山 · 云海',
    ['远山', '云海', 'mountain'],
    '雾蓝灰；晨曦群山、云海流动、雁阵（深色为星空极光）',
    { accent: '#3d63a8', danger: '#b8484a', success: '#3f8460', warning: '#ad7a26', pro: '#7a5cb0' },
    { 'surface-0': '#d3dde9', 'surface-1': '#dbe4ee', 'surface-2': '#e4ebf3', 'text-primary': '#1a2433', 'text-secondary': '#374457', 'text-muted': '#516075' },
    { 'surface-0': '#111926', 'surface-1': '#16202f', 'surface-2': '#1c2737', 'surface-3': '#222e40', 'text-primary': '#dbe4f0', 'text-secondary': '#b1bdcd', 'text-muted': '#8795a9' },
  ),
  define(
    'calm',
    'lotus',
    '藕荷 · 荷塘',
    ['藕荷', '荷塘', 'lotus'],
    '藕粉紫；满塘荷花、蜻蜓、落花、涟漪（深色为月下荷塘和萤火）',
    { accent: '#9c3f6b', danger: '#b8403a', success: '#3f7d58', warning: '#a6701c', pro: '#5558a8' },
    { 'surface-0': '#ecdce3', 'surface-1': '#f1e5ea', 'surface-2': '#f6eef1', 'text-primary': '#2c1f27', 'text-secondary': '#503e49', 'text-muted': '#6b5864' },
    { 'surface-0': '#1e151b', 'surface-1': '#271c23', 'surface-2': '#2f232b', 'surface-3': '#372a33', 'text-primary': '#eee0e7', 'text-secondary': '#cbb9c3', 'text-muted': '#a6929d' },
  ),
  define(
    'calm',
    'amber',
    '琥珀 · 夜读',
    ['琥珀', '夜读', 'night'],
    '暖棕低蓝光；月洞窗、梅枝、灯光、香炉轻烟（最适合夜里用深色）',
    { accent: '#a5601f', danger: '#b5432c', success: '#5a7d34', warning: '#a98718', pro: '#7f5590' },
    { 'surface-0': '#e9d6b4', 'surface-1': '#efe0c4', 'surface-2': '#f4e9d4', 'text-primary': '#2d2114', 'text-secondary': '#51402b', 'text-muted': '#6b5840' },
    { 'surface-0': '#1b140c', 'surface-1': '#231a10', 'surface-2': '#2b2116', 'surface-3': '#32281c', 'text-primary': '#efe0c4', 'text-secondary': '#d0bc98', 'text-muted': '#a99574' },
  ),
  define(
    'clawd',
    'desk',
    '敲码 · 小屋',
    ['敲码', '小屋', 'code'],
    '陶土暖色；躲在电脑后面敲代码，坐垫上还有一只打盹（深色为台灯夜景）',
    { accent: '#b5532f', danger: '#b32f45', success: '#55803f', warning: '#a8781c', pro: '#7d5590' },
    { 'surface-0': '#eaddd2', 'surface-1': '#f0e6dd', 'surface-2': '#f6eee7', 'text-primary': '#2c211c', 'text-secondary': '#523f36', 'text-muted': '#6d5649' },
    { 'surface-0': '#1e1916', 'surface-1': '#27201c', 'surface-2': '#2f2723', 'surface-3': '#362d28', 'text-primary': '#eee1d8', 'text-secondary': '#cfbcb0', 'text-muted': '#a89385' },
  ),
  define(
    'clawd',
    'sky',
    '跳伞 · 晴空',
    ['跳伞', '晴空', 'parachute'],
    '晴空蓝 + 珊瑚橙；撑着条纹降落伞慢慢飘（深色为月夜）',
    { accent: '#b04a2b', danger: '#b02f4a', success: '#37805a', warning: '#a3761e', pro: '#6f58a8' },
    { 'surface-0': '#cde1e8', 'surface-1': '#d8e8ed', 'surface-2': '#e3eff2', 'text-primary': '#17272e', 'text-secondary': '#344952', 'text-muted': '#4d646e' },
    { 'surface-0': '#131b2b', 'surface-1': '#192235', 'surface-2': '#1f293e', 'surface-3': '#253046', 'text-primary': '#dce5f2', 'text-secondary': '#b3c0d3', 'text-muted': '#8a98af' },
  ),
  define(
    'clawd',
    'beach',
    '赶海 · 沙滩',
    ['赶海', '沙滩', 'beach'],
    '沙黄 + 海水青；戴墨镜晒太阳、堆沙堡、开小船（深色为月下海边）',
    { accent: '#1f7079', danger: '#b5432f', success: '#4a7d3c', warning: '#a8741a', pro: '#855088' },
    { 'surface-0': '#efe0bd', 'surface-1': '#f3e8cc', 'surface-2': '#f8f0dc', 'text-primary': '#2a2415', 'text-secondary': '#4f4530', 'text-muted': '#695d44' },
    { 'surface-0': '#0f2127', 'surface-1': '#152a31', 'surface-2': '#1b323a', 'surface-3': '#213a42', 'text-primary': '#dcebea', 'text-secondary': '#b2c8c8', 'text-muted': '#8ca6a8' },
  ),
  define(
    'clawd',
    'camp',
    '露营 · 松林',
    ['露营', '松林', 'camp'],
    '松针绿 + 帐篷橙；篝火边烤棉花糖，帐篷里探头（深色有萤火虫）',
    { accent: '#a34f1c', danger: '#b03038', success: '#3d7a44', warning: '#96761a', pro: '#74578f' },
    { 'surface-0': '#d9e2ca', 'surface-1': '#e2ead6', 'surface-2': '#ebf1e2', 'text-primary': '#1d2617', 'text-secondary': '#3b4832', 'text-muted': '#55634a' },
    { 'surface-0': '#151c15', 'surface-1': '#1c251c', 'surface-2': '#232d23', 'surface-3': '#29342a', 'text-primary': '#e0e9d9', 'text-secondary': '#b9c6b0', 'text-muted': '#92a188' },
  ),
  define(
    'clawd',
    'space',
    '漫游 · 星际',
    ['漫游', '星际', 'space'],
    '星云紫；戴玻璃头盔太空漫步，飞碟和月球上也各有一只（深色为星空）',
    { accent: '#6148ad', danger: '#b23a50', success: '#3f7d5c', warning: '#a3701f', pro: '#9a3f86' },
    { 'surface-0': '#dfdaee', 'surface-1': '#e7e3f3', 'surface-2': '#efecf8', 'text-primary': '#221c33', 'text-secondary': '#453c5c', 'text-muted': '#5f5577' },
    { 'surface-0': '#14111f', 'surface-1': '#1b1729', 'surface-2': '#221d32', 'surface-3': '#28233a', 'text-primary': '#e4def2', 'text-secondary': '#bfb6d3', 'text-muted': '#988eb0' },
  ),
  define(
    'travel',
    'china',
    '中国 · 长城',
    ['中国', '长城'],
    '青山黛瓦；戴草帽举糖葫芦，放沙燕风筝，挂红灯笼（深色为灯笼夜）',
    { accent: '#a83a2a', danger: '#b02d48', success: '#3d7a48', warning: '#97741a', pro: '#74558f' },
    { 'surface-0': '#e0e3cf', 'surface-1': '#e8ebda', 'surface-2': '#f0f2e5', 'text-primary': '#22261a', 'text-secondary': '#404735', 'text-muted': '#5b634d' },
    { 'surface-0': '#17191a', 'surface-1': '#1f2121', 'surface-2': '#262928', 'surface-3': '#2d302f', 'text-primary': '#e5e5da', 'text-secondary': '#c0c1b3', 'text-muted': '#999b8c' },
  ),
  define(
    'travel',
    'japan',
    '日本 · 富士',
    ['日本', '富士', '富士山'],
    '樱花粉；鸟居下吃三色团子，鲤鱼旗迎风（深色为夜樱）',
    { accent: '#9c3a58', danger: '#b03a2c', success: '#3f7d58', warning: '#a3701f', pro: '#5f58a0' },
    { 'surface-0': '#f0dfe2', 'surface-1': '#f4e8ea', 'surface-2': '#f8f0f1', 'text-primary': '#2b1f24', 'text-secondary': '#4f3e45', 'text-muted': '#6b5860' },
    { 'surface-0': '#1d161b', 'surface-1': '#261e24', 'surface-2': '#2e252c', 'surface-3': '#362c34', 'text-primary': '#eee0e6', 'text-secondary': '#cab9c1', 'text-muted': '#a5929b' },
  ),
  define(
    'travel',
    'france',
    '法国 · 巴黎',
    ['法国', '巴黎', '铁塔'],
    '黄昏淡紫；戴贝雷帽抱长棍面包，坐热气球看铁塔（深色为亮灯铁塔）',
    { accent: '#3f4f9c', danger: '#b0384a', success: '#3f7d5c', warning: '#a3701f', pro: '#86508f' },
    { 'surface-0': '#e2dce8', 'surface-1': '#eae5ee', 'surface-2': '#f1edf4', 'text-primary': '#231f2d', 'text-secondary': '#443d52', 'text-muted': '#5f586d' },
    { 'surface-0': '#1a1721', 'surface-1': '#231f2b', 'surface-2': '#2b2634', 'surface-3': '#332d3d', 'text-primary': '#e6e0ef', 'text-secondary': '#c0b8cc', 'text-muted': '#9a91a8' },
  ),
  define(
    'travel',
    'germany',
    '德国 · 古堡',
    ['德国', '古堡', '城堡'],
    '阿尔卑斯绿；戴羽毛帽端啤酒，蓝顶城堡和木筋房（深色为亮窗古堡）',
    { accent: '#2f6479', danger: '#b0402f', success: '#437a3a', warning: '#9c741c', pro: '#75568c' },
    { 'surface-0': '#d5e3da', 'surface-1': '#dfeae2', 'surface-2': '#e9f1eb', 'text-primary': '#1b2822', 'text-secondary': '#38483f', 'text-muted': '#53645a' },
    { 'surface-0': '#141d1c', 'surface-1': '#1b2625', 'surface-2': '#222e2d', 'surface-3': '#283635', 'text-primary': '#dde9e5', 'text-secondary': '#b5c5bf', 'text-muted': '#8ea099' },
  ),
  define(
    'travel',
    'cologne',
    '科隆 · 大教堂',
    ['科隆', '大教堂', '科隆大教堂'],
    '莱茵河石灰；戴小丑帽端细长杯啤酒，双尖塔大教堂和钢拱桥（深色为亮灯大教堂）',
    { accent: '#2c6a5a', danger: '#b03a36', success: '#4a7a34', warning: '#9c701c', pro: '#7a568c' },
    { 'surface-0': '#e2dbd5', 'surface-1': '#ebe5e0', 'surface-2': '#f3eeea', 'text-primary': '#28211f', 'text-secondary': '#4a403c', 'text-muted': '#645751' },
    { 'surface-0': '#1a1817', 'surface-1': '#232020', 'surface-2': '#2c2827', 'surface-3': '#343030', 'text-primary': '#e9e2dd', 'text-secondary': '#c6bbb4', 'text-muted': '#a0938c' },
  ),
  define(
    'travel',
    'iceland',
    '冰岛 · 极光',
    ['冰岛', '极光', '温泉'],
    '冰川蓝；头顶毛巾泡温泉，海鹦、间歇泉、草皮屋（深色为满天极光）',
    { accent: '#1f6678', danger: '#b03f3a', success: '#3c7c58', warning: '#9c701c', pro: '#6d5aa0' },
    { 'surface-0': '#d6e4e9', 'surface-1': '#e0ebef', 'surface-2': '#ebf3f5', 'text-primary': '#17262c', 'text-secondary': '#34474f', 'text-muted': '#4d6068' },
    { 'surface-0': '#111a20', 'surface-1': '#18222a', 'surface-2': '#1f2a33', 'surface-3': '#26323c', 'text-primary': '#dbe8ec', 'text-secondary': '#b1c3cb', 'text-muted': '#8a9da6' },
  ),
  define(
    'travel',
    'egypt',
    '埃及 · 金字塔',
    ['埃及', '金字塔'],
    '大漠金；骑骆驼看金字塔，狮身人面像也是小克（深色为沙漠星空）',
    { accent: '#2b5f8c', danger: '#b0402a', success: '#5a7a2f', warning: '#a1701a', pro: '#80507f' },
    { 'surface-0': '#eedab0', 'surface-1': '#f2e3c3', 'surface-2': '#f6ecd5', 'text-primary': '#2c2212', 'text-secondary': '#50412a', 'text-muted': '#6a583d' },
    { 'surface-0': '#191713', 'surface-1': '#221f1a', 'surface-2': '#2a2721', 'surface-3': '#312d27', 'text-primary': '#ebe2d0', 'text-secondary': '#c6bba4', 'text-muted': '#9f937c' },
  ),
  define(
    'travel',
    'usa',
    '美国 · 纽约',
    ['美国', '纽约'],
    '海港蓝灰；小克自由女神举火炬，吃热狗、坐出租车（深色为灯火天际线）',
    { accent: '#2d5488', danger: '#b23a34', success: '#3d7d55', warning: '#a3701f', pro: '#75569c' },
    { 'surface-0': '#d6dfe6', 'surface-1': '#e0e7ec', 'surface-2': '#eaeff2', 'text-primary': '#1b242d', 'text-secondary': '#38444f', 'text-muted': '#53606c' },
    { 'surface-0': '#151b24', 'surface-1': '#1c232e', 'surface-2': '#232b37', 'surface-3': '#2a3340', 'text-primary': '#dde5ee', 'text-secondary': '#b6c1cd', 'text-muted': '#8f9baa' },
  ),
]
