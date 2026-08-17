// dsh-Zpaper client half —— 纯 CSS 注入。
//
// 背景：壁纸背景的玻璃效果只作用于输入框
// [data-composer-card] 与消息气泡 [class*="_bubble"]；而 v0.3.x 壳的
// 主题令牌在 body[data-ds-dark-theme] 上与覆盖规则同特异性，侧边栏/
// Explorer 等面板仍然解析为实体深色。本插件在壁纸激活
// (body[data-we-wallpaper]) 时，把全部面板强制为毛玻璃。
//
// 三条腿：1) 令牌层覆盖（catch-all，处理未枚举表面）；2) 区域级
// backdrop-filter（左右侧栏 / 右侧面板 / 底部面板）；3) 区域内部表面
// 置透明（避免嵌套双重模糊，让区域玻璃透出）。
//
// 生效条件：壁纸已激活（body[data-we-wallpaper] 存在）。未激活壁纸时
// 本插件零影响。
window.__ModuleLoader__.load({
  id: "dsh-Zpaper",
  factory: (require) => {
    var module = { exports: {} };
    var exports = module.exports;
    Object.defineProperty(exports, Symbol.toStringTag, { value: "Module" });

    const CSS = `
      /* ── 1) 令牌层：背景令牌强制半透明白（壁纸激活时） ── */
      body[data-we-wallpaper] {
        --dsw-specific-sidebar-fill: rgba(255, 255, 255, 0.06) !important;
        --dsw-alias-bg-base: rgba(255, 255, 255, 0.05) !important;
        --dsw-alias-bg-layer-1: rgba(255, 255, 255, 0.05) !important;
        --dsw-alias-bg-layer-2: rgba(255, 255, 255, 0.05) !important;
        --dsw-alias-bg-layer-3: rgba(255, 255, 255, 0.05) !important;
        --dsw-alias-bg-overlay: rgba(255, 255, 255, 0.10) !important;
        --dsw-specific-menu: rgba(255, 255, 255, 0.10) !important;
        --dsw-alias-button-elevated-fill: rgba(255, 255, 255, 0.12) !important;
        --dsw-alias-button-floating-fill: rgba(255, 255, 255, 0.12) !important;
        --dsw-alias-button-floating-hover: rgba(255, 255, 255, 0.16) !important;
        --dsw-specific-sidebar-nav-item-active: rgba(255, 255, 255, 0.14) !important;
        --dsw-specific-sidebar-nav-item-hover: rgba(255, 255, 255, 0.08) !important;
        --dsw-alias-markdown-code-block: rgba(255, 255, 255, 0.12) !important;
        --dsw-alias-markdown-code-block-banner: rgba(255, 255, 255, 0.08) !important;
      }

      /* ── 2) 区域级毛玻璃：左侧栏列 / 右侧详情列 / 右侧面板 / 底部面板 ──
         重要：backdrop-filter 绝不能直接加在这些容器上——它会创建包含块，
         把区域内 position:fixed 的弹层（设置对话框等）困在容器内导致布局
         错乱。因此模糊效果改由 ::before 伪元素承载：伪元素自身的
         backdrop-filter 只约束它自己的（空的）后代，不影响区域子元素。 */
      body[data-we-wallpaper] [class*="_sidebarCol"],
      body[data-we-wallpaper] [class*="_detailsCol"] {
        background: rgba(255, 255, 255, 0.06) !important;
        position: relative;
      }
      body[data-we-wallpaper] .dxPSYW_panel,
      body[data-we-wallpaper] .dxPSYW_bottomPanel {
        background: rgba(255, 255, 255, 0.06) !important;
      }
      body[data-we-wallpaper] [class*="_sidebarCol"]::before,
      body[data-we-wallpaper] [class*="_detailsCol"]::before,
      body[data-we-wallpaper] .dxPSYW_panel::before,
      body[data-we-wallpaper] .dxPSYW_bottomPanel::before {
        content: "";
        position: absolute;
        inset: 0;
        z-index: -1;
        pointer-events: none;
        background: rgba(255, 255, 255, 0.06);
        -webkit-backdrop-filter: blur(var(--we-blur, 24px)) saturate(1.8) brightness(1.08);
        backdrop-filter: blur(var(--we-blur, 24px)) saturate(1.8) brightness(1.08);
      }

      /* ── 3) 区域内表面去实体背景：让区域玻璃透出（避免双重模糊） ── */
      body[data-we-wallpaper] [class*="_sidebarCol"] [class*="_root"],
      body[data-we-wallpaper] .dxPSYW_pane,
      body[data-we-wallpaper] .dxPSYW_tabBar,
      body[data-we-wallpaper] .dxPSYW_paneCard {
        background: transparent !important;
      }

      /* ── 4) 按钮：新会话按钮 / 输入区按钮 / 设置选择器 / 主题块 /
             壁纸行按钮 / 加载更早 / 记忆按钮
             （只做半透明底，不加 backdrop-filter：小按钮的模糊收益
             可忽略，且避免困住按钮自身弹出的下拉菜单） ── */
      body[data-we-wallpaper] [class*="_newSession"],
      body[data-we-wallpaper] [data-composer-card] button,
      body[data-we-wallpaper] [class*="_selector"],
      body[data-we-wallpaper] [class*="_themeCube"],
      body[data-we-wallpaper] .we-picker__btn,
      body[data-we-wallpaper] [class*="_older"],
      body[data-we-wallpaper] #mem-open {
        background: rgba(255, 255, 255, 0.10) !important;
      }

      /* ── 5) 浮层：设置对话框等（伪元素承载模糊，同样避免困住框内弹层） ── */
      body[data-we-wallpaper] [role="dialog"] {
        background: rgba(255, 255, 255, 0.08) !important;
      }
      body[data-we-wallpaper] [role="dialog"]::before {
        content: "";
        position: absolute;
        inset: 0;
        z-index: -1;
        pointer-events: none;
        background: rgba(255, 255, 255, 0.08);
        -webkit-backdrop-filter: blur(var(--we-blur, 24px)) saturate(1.6) brightness(1.05);
        backdrop-filter: blur(var(--we-blur, 24px)) saturate(1.6) brightness(1.05);
      }

      /* ── 5b) 消息内代码块（pre/code，稍高不透明度保可读性；叶子元素无弹层） ── */
      body[data-we-wallpaper] pre,
      body[data-we-wallpaper] code {
        background: rgba(255, 255, 255, 0.12) !important;
        -webkit-backdrop-filter: blur(var(--we-blur, 24px)) saturate(1.6) brightness(1.05) !important;
        backdrop-filter: blur(var(--we-blur, 24px)) saturate(1.6) brightness(1.05) !important;
      }

      /* ── 5c) CodeBlock 组件（md-code-block 容器 + banner 头 + 高亮 pre）：
             原生高亮 pre 规则特异性更高（.shiki 等），需用更高特异性强制玻璃化 ── */
      body[data-we-wallpaper] .md-code-block,
      body[data-we-wallpaper] .md-code-block pre,
      body[data-we-wallpaper] .md-code-block [class*="bannerWrap"],
      body[data-we-wallpaper] pre[class*="shiki"],
      body[data-we-wallpaper] pre[class*="language-"] {
        background: rgba(255, 255, 255, 0.12) !important;
        -webkit-backdrop-filter: blur(var(--we-blur, 24px)) saturate(1.6) brightness(1.05) !important;
        backdrop-filter: blur(var(--we-blur, 24px)) saturate(1.6) brightness(1.05) !important;
      }

      /* ── 6) 壁纸选择器原生 select（实体灰底 → 半透明；不加模糊避免困住原生弹层） ── */
      body[data-we-wallpaper] .we-picker__select {
        background: rgba(255, 255, 255, 0.12) !important;
      }
    `;

    if (typeof document !== "undefined") {
      const tag = document.createElement("style");
      tag.dataset.plugin = "dsh-Zpaper";
      tag.dataset.pluginCss = "dsh-Zpaper/styles";
      tag.textContent = CSS;
      document.head.appendChild(tag);
    }

    const inject = [];
    function apply(ctx) {
      // 纯 CSS：加载即注入；无需 React / 槽位。
    }
    exports.apply = apply;
    exports.inject = inject;
    return module.exports;
  },
});
