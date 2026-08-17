# dsh-Zpaper

让 DeepSeek Harness **全部 UI** 继承 Wallpaper Engine 壁纸的 **iOS 液态玻璃** 效果。

`dsh-plugin-wallpaper-engine` 只把毛玻璃作用在输入框与消息气泡上；侧边栏、右侧 Explorer、底部面板、按钮、对话框、代码块等仍是实体深色底。**dsh-Zpaper** 是它的 companion 插件：壁纸激活（`body[data-we-wallpaper]`）时，把所有面板统一为半透明毛玻璃，让壁纸在整个界面透出。

未激活壁纸时本插件零影响（CSS 全部挂在 `body[data-we-wallpaper]` 选择器下）。

## 特性

- 左侧会话栏、右侧 Explorer/工作区面板、底部面板 → 毛玻璃
- 新会话按钮、输入区按钮、设置选择器、主题块、壁纸行按钮、记忆按钮 → 半透明
- 设置对话框、代码块 → 毛玻璃（略高不透明度保可读性）
- 纯 CSS 注入：无 React、无运行时依赖、无 host 行为
- 与壁纸引擎插件解耦：壁纸层由 `dsh-plugin-wallpaper-engine` 提供，Zpaper 只负责玻璃化

## 前置条件

| 依赖 | 说明 |
|---|---|
| [DSH Desktop](https://github.com/myYangyunfan/dsh_desktop)（DeepSeek Harness） | 任意已部署版本，需支持 web profile bundle |
| [dsh-plugin-wallpaper-engine](https://github.com/elysia395/dsh-wallpaper-engine) | 提供壁纸层、遮罩与设置项（`dsh plugin --profile web add dsh-plugin-wallpaper-engine`） |
| Wallpaper Engine（Steam app 431960） | 本机已安装并至少有一个 Video/Web 类型壁纸 |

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

> 注意：`corepack pnpm` 是 web profile 唯一合法的包管理器（见 AGENTS.md 约束），**不要混用 npm install**。

## 使用

1. 打开 DSH 桌面端。
2. 设置 → 通用设置 → **Wallpaper Engine**，从下拉选择一个可播放壁纸（Video/Web 类型，Scene 类型不可播放）。
3. 全部界面面板即变为毛玻璃；未选壁纸时恢复默认主题。

## 验证

- 左侧栏、右侧 Explorer、底部面板出现毛玻璃（壁纸透出）。
- 打开设置对话框：全宽 800px、说明文本横向排版、下拉菜单正常弹出。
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
  1. **令牌层**：把 `--dsw-specific-sidebar-fill`、`--dsw-alias-bg-*`、按钮填充等背景令牌强制为半透明白（`!important`，对抗同特异性的深色主题令牌）。
  2. **区域级毛玻璃**：左侧栏列 / 右侧详情列 / 右侧面板（`.dxPSYW_panel`）/ 底部面板（`.dxPSYW_bottomPanel`）。
  3. **区域内表面置透明**：pane / tabBar / sidebar root 去实体背景，避免嵌套双重模糊。
  4. **按钮与浮层**：新会话、输入区、设置选择器、主题块、记忆按钮（`#mem-open`）、设置对话框、代码块等。

### 关键技术决策：模糊用 `::before` 伪元素承载

区域容器（侧栏/面板/对话框）上的 `backdrop-filter` **会创建包含块（containing block）**，把容器内 `position: fixed` 的弹层（设置对话框、下拉菜单）困在容器尺寸内——曾导致设置对话框被压到侧栏宽度、说明文字逐字换行呈「竖排」。因此：

- 区域/对话框的模糊效果全部由 `::before` 伪元素承载（伪元素自身无后代，不产生包含块副作用）；
- 按钮等小表面只做半透明底，不加重模糊。

## 版本历史

- **v0.1.0**（2026-08-17）：首个发布版。由 `dsh-wallpaper-glass-fix` 更名封装；修复 `backdrop-filter` 包含块导致设置对话框被压窄的 BUG。

## License

MIT © 2026 ZHANG-923-ZE
