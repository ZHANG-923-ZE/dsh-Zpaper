// dsh-Zpaper client half —— 壁纸玻璃化（CSS 注入 + 壁纸选择器接管）。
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

      /* ── 6b) 壁纸面板按钮 / 滑块交互微调 ── */
      body[data-we-wallpaper] .we-picker__btn {
        border-radius: 8px;
        padding: 4px 12px;
        background: rgba(255, 255, 255, 0.10) !important;
        border: 1px solid rgba(255, 255, 255, 0.14);
        color: inherit;
        cursor: pointer;
        transition: background 0.15s ease, transform 0.08s ease;
      }
      body[data-we-wallpaper] .we-picker__btn:hover:not(:disabled) {
        background: rgba(255, 255, 255, 0.18) !important;
      }
      body[data-we-wallpaper] .we-picker__btn:active:not(:disabled) {
        transform: scale(0.96);
      }
      body[data-we-wallpaper] .we-picker__btn:disabled {
        opacity: 0.4;
        cursor: default;
      }
      body[data-we-wallpaper] .we-picker__slider {
        -webkit-appearance: none;
        appearance: none;
        height: 4px;
        border-radius: 2px;
        background: rgba(255, 255, 255, 0.16);
        outline: none;
      }
      body[data-we-wallpaper] .we-picker__slider::-webkit-slider-thumb {
        -webkit-appearance: none;
        appearance: none;
        width: 14px;
        height: 14px;
        border-radius: 50%;
        background: rgba(255, 255, 255, 0.9);
        border: 1px solid rgba(255, 255, 255, 0.4);
        box-shadow: 0 1px 4px rgba(0, 0, 0, 0.3);
        cursor: pointer;
        transition: transform 0.1s ease, background 0.15s ease;
      }
      body[data-we-wallpaper] .we-picker__slider::-webkit-slider-thumb:hover {
        transform: scale(1.15);
        background: #ffffff;
      }
      body[data-we-wallpaper] .we-picker__slider:active::-webkit-slider-thumb {
        transform: scale(1.25);
      }

      /* ── 7) 壁纸选择自定义玻璃下拉（接管原生 select 弹层，毛玻璃）：
             原生 <select> 的展开列表由浏览器 UA 渲染，CSS 无法加
             backdrop-filter，故壁纸激活时替换为自定义下拉面板。 ── */
      body[data-we-wallpaper] .zp-dropdown {
        position: relative;
      }
      body[data-we-wallpaper] .zp-dropdown__btn {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 8px;
        width: 100%;
        padding: 6px 10px;
        border-radius: 8px;
        background: rgba(255, 255, 255, 0.12);
        border: 1px solid rgba(255, 255, 255, 0.16);
        color: inherit;
        font: inherit;
        text-align: left;
        cursor: pointer;
        transition: background 0.15s ease, transform 0.08s ease;
      }
      body[data-we-wallpaper] .zp-dropdown__btn:hover {
        background: rgba(255, 255, 255, 0.20);
      }
      body[data-we-wallpaper] .zp-dropdown__btn:active {
        transform: scale(0.99);
      }
      body[data-we-wallpaper] .zp-dropdown__btn::after {
        content: "▾";
        opacity: 0.6;
        font-size: 0.8em;
        transition: transform 0.15s ease;
      }
      body[data-we-wallpaper] .zp-dropdown__btn.is-open::after {
        transform: rotate(180deg);
      }
      body[data-we-wallpaper] .zp-dropdown__list {
        position: absolute;
        top: calc(100% + 4px);
        left: 0;
        right: 0;
        z-index: 50;
        max-height: 300px;
        overflow: auto;
        padding: 4px;
        border-radius: 10px;
        background: rgba(255, 255, 255, 0.12);
        border: 1px solid rgba(255, 255, 255, 0.18);
        -webkit-backdrop-filter: blur(var(--we-blur, 24px)) saturate(1.6) brightness(1.05);
        backdrop-filter: blur(var(--we-blur, 24px)) saturate(1.6) brightness(1.05);
        box-shadow: 0 8px 32px rgba(0, 0, 0, 0.25);
      }
      body[data-we-wallpaper] .zp-dropdown__item {
        padding: 6px 8px;
        border-radius: 6px;
        cursor: pointer;
        white-space: nowrap;
        overflow: hidden;
        text-overflow: ellipsis;
        transition: background 0.1s ease;
      }
      body[data-we-wallpaper] .zp-dropdown__item:hover:not(.is-disabled) {
        background: rgba(255, 255, 255, 0.16);
      }
      body[data-we-wallpaper] .zp-dropdown__item.is-selected {
        background: rgba(255, 255, 255, 0.22);
        font-weight: 600;
      }
      body[data-we-wallpaper] .zp-dropdown__item.is-disabled {
        opacity: 0.45;
        cursor: default;
      }
      body[data-we-wallpaper] .zp-dropdown__list::-webkit-scrollbar {
        width: 8px;
      }
      body[data-we-wallpaper] .zp-dropdown__list::-webkit-scrollbar-thumb {
        background: rgba(255, 255, 255, 0.25);
        border-radius: 4px;
      }
    `;

    if (typeof document !== "undefined") {
      const tag = document.createElement("style");
      tag.dataset.plugin = "dsh-Zpaper";
      tag.dataset.pluginCss = "dsh-Zpaper/styles";
      tag.textContent = CSS;
      document.head.appendChild(tag);
      initZpPicker();
    }

    // ── 壁纸选择器接管：原生 select 弹层是 UA 渲染无法玻璃化；
    //    壁纸激活时替换为自定义玻璃下拉，原 select 保留以驱动 React 受控状态。 ──
    function initZpPicker() {
      if (typeof MutationObserver === "undefined") return;
      const tracked = new Set();

      function syncButton(select) {
        const st = select.__zp;
        if (!st) return;
        const opt = select.selectedOptions && select.selectedOptions[0];
        st.btn.textContent = opt ? opt.textContent : "";
      }

      function renderOptions(select) {
        const st = select.__zp;
        st.list.textContent = "";
        Array.from(select.options || []).forEach((opt) => {
          const item = document.createElement("div");
          item.className = "zp-dropdown__item";
          item.textContent = opt.textContent;
          if (opt.disabled) item.classList.add("is-disabled");
          if (opt.value === select.value) item.classList.add("is-selected");
          item.addEventListener("click", () => {
            if (opt.disabled) return;
            select.value = opt.value;
            select.dispatchEvent(new Event("change", { bubbles: true }));
            st.close();
          });
          st.list.appendChild(item);
        });
      }

      function build(select) {
        if (select.__zp) return;
        const wrap = document.createElement("div");
        wrap.className = "zp-dropdown";
        const btn = document.createElement("button");
        btn.type = "button";
        btn.className = "zp-dropdown__btn";
        const list = document.createElement("div");
        list.className = "zp-dropdown__list";
        list.hidden = true;
        const st = {
          wrap, btn, list,
          close() {
            list.hidden = true;
            btn.classList.remove("is-open");
          },
        };
        btn.addEventListener("click", (e) => {
          e.stopPropagation();
          syncButton(select);
          renderOptions(select);
          if (list.hidden) {
            list.hidden = false;
            btn.classList.add("is-open");
          } else {
            st.close();
          }
        });
        wrap.appendChild(btn);
        wrap.appendChild(list);
        select.style.display = "none";
        select.parentNode.insertBefore(wrap, select);
        select.__zp = st;
        tracked.add(select);
        syncButton(select);
      }

      function teardown(select) {
        const st = select.__zp;
        if (!st) return;
        st.wrap.remove();
        select.style.display = "";
        delete select.__zp;
        tracked.delete(select);
      }

      // 共享的全局关闭：多实例共用，只绑定一次。
      if (!document.__zpBound) {
        document.__zpBound = true;
        document.addEventListener("click", (e) => {
          document.querySelectorAll(".zp-dropdown").forEach((wrap) => {
            if (!wrap.contains(e.target)) {
              const list = wrap.querySelector(".zp-dropdown__list");
              if (list) list.hidden = true;
              const btn = wrap.querySelector(".zp-dropdown__btn");
              if (btn) btn.classList.remove("is-open");
            }
          });
        });
        document.addEventListener("keydown", (e) => {
          if (e.key !== "Escape") return;
          document.querySelectorAll(".zp-dropdown__list").forEach((l) => { l.hidden = true; });
          document.querySelectorAll(".zp-dropdown__btn.is-open").forEach((b) => b.classList.remove("is-open"));
        });
      }

      function scan() {
        const active = document.body.hasAttribute("data-we-wallpaper");
        // 接管当前存在的选择器
        document.querySelectorAll(".we-picker__select").forEach((sel) => {
          if (active) build(sel);
          else if (sel.__zp) teardown(sel);
        });
        // 清理已被 React 卸载但仍留在 tracked 里的接管
        Array.from(tracked).forEach((sel) => {
          if (!document.contains(sel)) teardown(sel);
        });
      }

      scan();
      new MutationObserver(scan).observe(document.body, {
        childList: true,
        subtree: true,
        attributes: true,
        attributeFilter: ["data-we-wallpaper"],
      });
    }

    const inject = [];
    function apply(ctx) {
      // 纯 CSS + 选择器接管：加载即注入；无需 React / 槽位。
    }
    exports.apply = apply;
    exports.inject = inject;
    return module.exports;
  },
});
