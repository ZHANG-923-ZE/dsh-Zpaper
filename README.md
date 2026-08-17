# dsh-Zpaper

让 DeepSeek Harness **全部 UI** 继承动态壁纸的 **iOS 液态玻璃** 效果。

壁纸背景只让输入框与消息气泡毛玻璃化；侧边栏、右侧面板、底部面板、按钮、对话框、代码块、壁纸选择器等仍是实体深色底。**dsh-Zpaper** 在壁纸激活（`body[data-we-wallpaper]`）时，把所有 UI 表面统一为半透明毛玻璃，让壁纸透出整个界面。

未激活壁纸时本插件零影响（CSS 全部挂在 `body[data-we-wallpaper]` 选择器下）。

## 特性

- 左侧会话栏、右侧面板、底部面板 → 毛玻璃
- 新会话按钮、输入区按钮、设置选择器、主题块、记忆按钮 → 半透明
- 代码块（`md-code-block`，含 banner 头与高亮 pre）→ 毛玻璃
- 设置对话框、壁纸选择器 → 毛玻璃/半透明
- 壁纸选择器接管为**自定义玻璃下拉**：原生 select 弹层由浏览器 UA 渲染、CSS 无法加毛玻璃，壁纸激活时替换为玻璃面板（条目完整、选中高亮、`[不可播放]` 灰显、悬停过渡）
- 壁纸面板按钮 / 滑块 → 圆角、悬停提亮、按下反馈、玻璃滑块
- 纯 CSS 注入 + 轻量 DOM 接管：无 React、无运行时依赖、无 host 行为

## 前置条件

| 依赖 | 说明 |
|---|---|
| [DSH Desktop](https://github.com/myYangyunfan/dsh_desktop)（DeepSeek Harness） | 任意已部署版本，需支持 web profile bundle |
| 动态壁纸背景 | 已启用壁纸（设置中选中一个可播放壁纸） |

## 安装

### 方式 A：dsh CLI 从 GitHub 安装（推荐）

```sh
dsh plugin --profile web add github:ZHANG-923-ZE/dsh-Zpaper
```

重启桌面端即可。CLI 会自动把包加入 profile 的 `dsh.profile.bundles`。

### 方式 B：git clone + link 手动注册

```sh
# 1. 克隆源码（任意位置）
git clone https://github.com/ZHANG-923-ZE/dsh-Zpaper.git D:\dev\dsh-Zpaper

# 2. 用 pnpm link 安装到 web profile
cd ~/.dsh/profiles/web
corepack pnpm add link:D:\dev\dsh-Zpaper
```

然后编辑 `~/.dsh/profiles/web/package.json`，在 `dsh.profile.bundles` 数组中加入：

```json
"dsh-Zpaper"
```

重启桌面端。

### 方式 C：本地目录直接 link（二次开发用）

```sh
cd ~/.dsh/profiles/web
corepack pnpm add link:C:/Users/<你>/.dsh/local-plugins/dsh-Zpaper
```

同样在 `package.json` 的 `dsh.profile.bundles` 中注册 `"dsh-Zpaper"` 后重启。

> 注意：`corepack pnpm` 是 web profile 唯一合法的包管理器，**不要混用 npm install**。

## 使用

1. 打开 DSH 桌面端。
2. 设置 → 通用设置 → **壁纸**，选择一个可播放壁纸。
3. 全部界面面板即变为毛玻璃；未选壁纸时恢复默认主题。

## 验证

- 左侧栏、右侧面板、底部面板、代码块、壁纸选择器均出现毛玻璃（壁纸透出）。
- 打开设置对话框：全宽、说明文本横向排版。
- 壁纸选择玻璃下拉：面板透出壁纸、条目完整（名称 / `[不可播放]` / 选中高亮 / 特殊符号）、滚动与高亮交互正常。
- 壁纸面板按钮有悬停/按下反馈，滑块为玻璃滑块且拖动即时生效。
- 检查 web profile 启动日志无 `[fatal]`。

## 卸载

```sh
# 方式 A：dsh plugin 移除
dsh plugin --profile web remove dsh-Zpaper

# 方式 B/C：pnpm 移除
cd ~/.dsh/profiles/web
corepack pnpm remove dsh-Zpaper
```

再从 `package.json` 的 `dsh.profile.bundles` 删除 `"dsh-Zpaper"` 条目，重启桌面端。

## 工作原理

- **host 半边**（`lib/index.mjs`）：空 `apply`，仅满足 cordis loader 的入口要求。
- **client 半边**（`lib/client.js`）：`window.__ModuleLoader__.load` 注册，页面加载即注入一个 `<style>`，规则全部以 `body[data-we-wallpaper]` 为前缀：
  1. **令牌层**：把 `--dsw-specific-sidebar-fill`、`--dsw-alias-bg-*`、`--dsw-alias-markdown-code-block*`、按钮填充等背景令牌强制为半透明白（`!important`，对抗同特异性的深色主题令牌）。
  2. **区域级毛玻璃**：左侧栏列 / 右侧详情列 / 右侧面板（`.dxPSYW_panel`）/ 底部面板（`.dxPSYW_bottomPanel`）。
  3. **区域内表面置透明**：pane / tabBar / sidebar root 去实体背景，避免嵌套双重模糊。
  4. **代码块**：`md-code-block` 容器、banner 头、高亮 pre（`.shiki`/`.language-*`）以更高特异性强制玻璃化。
  5. **按钮与浮层**：新会话、输入区、设置选择器、主题块、记忆按钮（`#mem-open`）、设置对话框、壁纸选择器 select。
  6. **壁纸选择器接管**：原生 `<select>` 展开列表由浏览器 UA 渲染、CSS 无法加 `backdrop-filter`——壁纸激活时用 `MutationObserver` 把 `.we-picker__select` 替换为自定义玻璃下拉（原 select 保留驱动状态，选择时回写 `value` 并派发 `change` 事件）；关闭壁纸或插件卸载后自动还原。

### 关键技术决策

1. **模糊用 `::before` 伪元素承载**：区域容器（侧栏/面板/对话框）上的 `backdrop-filter` 会创建包含块（containing block），把容器内 `position: fixed` 的弹层（设置对话框、下拉菜单）困在容器尺寸内。因此区域/对话框的模糊效果由 `::before` 伪元素承载，按钮等小表面只做半透明底。
2. **令牌覆盖 + 高特异性元素规则双保险**：代码块等表面同时靠令牌覆盖（改变量值）与高特异性选择器（`body[data-we-wallpaper] pre[class*="shiki"]` 等）压过壳内更高特异性的样式。
3. **玻璃下拉用 `position: absolute` 普通元素**：面板自身直接挂 `backdrop-filter` 不困住任何弹层（面板内只有列表项，无固定定位后代）。

## 版本历史

- **v0.1.2**（2026-08-17）：壁纸选择器接管为自定义玻璃下拉（原生 select 弹层无法 CSS 毛玻璃）；壁纸面板按钮/滑块交互微调（圆角、悬停、按下反馈、玻璃滑块）。
- **v0.1.1**（2026-08-17）：代码块（`md-code-block`/banner/高亮 pre）与壁纸选择器 select 玻璃化。
- **v0.1.0**（2026-08-17）：首个发布版。由 `dsh-wallpaper-glass-fix` 更名封装；修复 `backdrop-filter` 包含块导致设置对话框被压窄的 BUG。

## License

MIT © 2026 ZHANG-923-ZE
