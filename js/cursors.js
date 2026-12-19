/* 鼠标指针方案：顶层沿用 XP 原素材，同源子文档补齐不继承的默认指针。
   其他方案只替换普通、链接和文本指针，不接管画布、拖动和调整大小。 */
(function () {
    const schemes = {
        xp: { name: "Windows XP（默认）", fill: null, stroke: null, size: 32 },
        classic: { name: "Windows 经典", fill: "#ffffff", stroke: "#000000", size: 24 },
        black: { name: "黑色", fill: "#000000", stroke: "#ffffff", size: 32 },
        white: { name: "白色（大）", fill: "#ffffff", stroke: "#000000", size: 40 },
        blacklarge: { name: "黑色（大）", fill: "#000000", stroke: "#ffffff", size: 40 }
    };

    function svgCursor(kind, scheme) {
        const s = schemes[scheme] || schemes.xp;
        if (!s.fill) return null;
        const size = s.size;
        let body = "";
        if (kind === "link") {
            body = `<path d="M12 2c.8 0 1.5.7 1.5 1.5V11l4.2-1.6c.9-.3 1.8.5 1.5 1.4l-2.3 6.2C16.2 19.6 14.6 21 12.6 21h-2c-1.9 0-3.6-1-4.6-2.6L3 13.6c-.4-.7-.2-1.6.5-2 .6-.4 1.4-.3 1.9.3L7 13.7V4.5C7 3.7 7.7 3 8.5 3S10 3.7 10 4.5V11h.5V3.5C10.5 2.7 11.2 2 12 2z" fill="${s.fill}" stroke="${s.stroke}" stroke-width="1.4" stroke-linejoin="round"/>`;
        } else if (kind === "beam") {
            body = `<path d="M8 3h8M12 3v18M8 21h8" fill="none" stroke="${s.stroke}" stroke-width="3.4" stroke-linecap="square"/><path d="M8 3h8M12 3v18M8 21h8" fill="none" stroke="${s.fill}" stroke-width="1.6" stroke-linecap="square"/>`;
        } else {
            body = `<path d="M4 2 L4 19 L8.6 14.8 L11.4 21.4 L14.2 20.2 L11.5 13.8 L17.4 13.8 Z" fill="${s.fill}" stroke="${s.stroke}" stroke-width="1.4" stroke-linejoin="round"/>`;
        }
        // 任务栏贴近视口边缘，去掉箭头外的透明留白，并把大号指针限制在 32px 内。
        const compact = kind === "taskbar";
        const height = compact ? Math.min(32, Math.round(size * 22 / 24)) : size;
        const width = compact ? Math.ceil(height * 16 / 22) : size;
        const viewBox = compact ? "3 1 16 22" : "0 0 24 24";
        const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="${viewBox}" preserveAspectRatio="xMinYMin">${body}</svg>`;
        return `url("data:image/svg+xml,${encodeURIComponent(svg)}")`;
    }

    // 菜单常被复制到桌面或弹在 iframe 内，不依赖原父元素的 cursor。
    // 使用裁掉透明留白的 XP 原图，热点不变；自定义方案仍走用户设置。
    const menus = "contextmenu, startmenu, .appmenus, .submenu, xp-popup, .desk-options, .desk-combo, :where(#tray-volume-popup, #menubar), .menus, .menu-popup, .tox-menu, .tox-collection, [role=menu], [role=menubar], [role=listbox]";
    // macOS 弹出菜单及任务栏贴边时，即使计算样式正确也可能回退系统箭头。
    // 只在已定位、无滚动裁切的弹层内复用原图兜底，不改变命中测试。
    const popups = "contextmenu.visible, .appmenus .submenu, startmenu .submenu, xp-popup";
    const taskbarArrow = new Image();
    taskbarArrow.src = `/res/ui/cursors/taskbar.png?v=${window.CURRENT_APP_VERSION}`;
    let arrowHost = null;
    function clearEdgeArrow() {
        if (!arrowHost) return;
        arrowHost.removeAttribute("data-xp-edge-arrow");
        arrowHost.style.removeProperty("--xp-edge-position");
        arrowHost = null;
    }
    function updateEdgeArrow(event) {
        const { naturalWidth: width, naturalHeight: height } = taskbarArrow;
        if (current !== "xp" || event.pointerType !== "mouse" || !width) return clearEdgeArrow();
        const edge = event.clientX + width > innerWidth || event.clientY + height > innerHeight;
        const host = event.target.closest?.(edge ? popups + ", scene_shell > taskbar" : popups);
        if (host !== arrowHost) clearEdgeArrow();
        if (!host) return;
        const rect = host.getBoundingClientRect();
        if (!rect.width || !rect.height) return clearEdgeArrow();
        // 按弹层局部坐标定位；桌面缩放时，图片大小仍与原生光标一致。
        // WebKit 的菜单宽度可能带小数，offsetWidth 取整误差不能当作缩放。
        const sx = Math.round(rect.width) === host.offsetWidth ? 1 : host.offsetWidth / rect.width;
        const sy = Math.round(rect.height) === host.offsetHeight ? 1 : host.offsetHeight / rect.height;
        const x = (event.clientX - rect.left) * sx - host.clientLeft;
        const y = (event.clientY - rect.top) * sy - host.clientTop;
        host.style.setProperty("--xp-edge-position", `translate(${x}px, ${y}px) scale(${sx}, ${sy})`);
        if (!arrowHost) {
            arrowHost = host;
            host.setAttribute("data-xp-edge-arrow", "");
        }
    }
    if (/^mac/i.test(navigator.userAgentData?.platform || "") || /^mac/i.test(navigator.platform)) {
        document.addEventListener("pointermove", updateEdgeArrow, true);
        document.addEventListener("pointerover", updateEdgeArrow, true);
        document.addEventListener("pointerout", event => {
            if (arrowHost && !arrowHost.contains(event.relatedTarget)) clearEdgeArrow();
        }, true);
        for (const name of ["pointercancel", "dragstart", "contextmenu", "visibilitychange"]) {
            document.addEventListener(name, clearEdgeArrow, true);
        }
        window.addEventListener("blur", clearEdgeArrow);
        window.addEventListener("resize", clearEdgeArrow);
    }

    function cssForScheme(scheme, embedded = false) {
        if (!Object.hasOwn(schemes, scheme)) scheme = "xp";
        const scale = schemes[scheme].size / 24;
        // Blob、about:blank 等子页面没有可用的相对基址，必须使用桌面资源的绝对地址。
        const base = new URL("/res/ui/cursors/", window.location.href).href;
        function cursor(name, fallback, x, y, svgX, svgY) {
            if (scheme === "xp") return `url("${base}${name}.png") ${x} ${y}, url("${base}${name}.cur"), ${fallback}`;
            return `${svgCursor(name, scheme)} ${Math.round(svgX * scale)} ${Math.round(svgY * scale)}, ${fallback}`;
        }
        let vars = `:root {
            --xp-cursor-default: ${cursor("default", "default", 0, 0, 4, 2)};
            --xp-cursor-pointer: ${cursor("link", "pointer", 4, 0, 12, 2)};
            --xp-cursor-text: ${cursor("beam", "text", 4, 9, 12, 12)};
        }`;
        const arrow = scheme === "xp"
            ? `url("${taskbarArrow.src}") 0 0`
            : `${svgCursor("taskbar", scheme)} 1 1`;
        vars += `
:is(${menus}), :is(${menus}) :not(input, textarea, [contenteditable=true]) {
    cursor: ${arrow}, var(--xp-cursor-default) !important;
}`;
        if (!embedded) {
            vars += `
scene_shell > taskbar, scene_shell > taskbar * { cursor: ${arrow}, var(--xp-cursor-default) !important; }`;
            if (scheme === "xp") return vars + `
@media not (forced-colors: active) {
    :is(scene_shell > taskbar, ${popups})[data-xp-edge-arrow]:hover,
    :is(scene_shell > taskbar, ${popups})[data-xp-edge-arrow]:hover * { cursor: none !important; }
    :is(scene_shell > taskbar, ${popups})[data-xp-edge-arrow]:hover::after {
        content: url("${taskbarArrow.src}"); position: absolute; left: 0; top: 0;
        transform: var(--xp-edge-position); transform-origin: 0 0; line-height: 0;
        pointer-events: none; z-index: 2147483647;
    }
}`;
        }

        // 默认方案使用低优先级规则，保留应用自己的绘图光标、拖动光标和 cursor:none。
        function rule(selector, kind) {
            if (scheme === "xp") return `:where(${selector}) { cursor: var(--xp-cursor-${kind}); }`;
            // 画图等应用在拖动时临时设置内联光标，切换方案后仍应生效。
            if (embedded) selector = `:where(:is(${selector}):not([style*="cursor:" i]))`;
            return `${selector} { cursor: var(--xp-cursor-${kind}) !important; }`;
        }
        return [
            vars,
            rule("html, body, select, input[type=checkbox], input[type=radio]", "default"),
            rule("a, a *, button, button *, winbutton, winbutton *, softbutton, softbutton *, input[type=button], input[type=submit], input[type=reset], [role=button]", "pointer"),
            rule("#inputmezo, .cmd-main, [contenteditable=true], input:not([type]), input[type=number], input[type=password], input[type=text], input[type=search], input[type=email], input[type=url], inputfield, textarea", "text"),
            "#screensaver-active-container, #screensaver-active-container * { cursor: none !important; }"
        ].join("\n");
    }

    let current = "xp";

    function applyFrame(frame) {
        if (frame.closest("#screensaver-active-container, #screensaverpreview")) return;
        // 不透明的沙箱已明确禁用同源访问，避免 WebKit 记录跨域读取错误。
        if (frame.hasAttribute("sandbox") && !frame.sandbox.contains("allow-same-origin")) return;
        // 跨域子文档不可访问，交给原网页自行处理。
        const doc = frame.contentDocument;
        if (doc?.head) injectInto(doc);
    }

    function onLoad(event) {
        if (event.target.localName === "iframe") applyFrame(event.target);
    }

    function injectInto(doc) {
        let style = doc.head.querySelector("style#cursor-scheme-style");
        if (!style) {
            style = doc.createElement("style");
            style.id = "cursor-scheme-style";
            doc.head.appendChild(style);
        }
        style.textContent = cssForScheme(current, doc !== document);
        // load 不冒泡；捕获同一 iframe 的后续导航，也兼顾写字板等嵌套编辑器。
        doc.addEventListener("load", onLoad, true);
        doc.querySelectorAll("iframe").forEach(applyFrame);
    }

    window.cursorhandler = {
        schemes,
        cssForScheme,
        getScheme: function (user) {
            const u = user || (window.shell && shell._currentUser) || "default";
            const v = localStorage.getItem(`user_${u}.cursorScheme`);
            return Object.hasOwn(schemes, v) ? v : "xp";
        },
        applyScheme: function (scheme, user) {
            if (!Object.hasOwn(schemes, scheme)) scheme = "xp";
            clearEdgeArrow();
            current = scheme;
            const u = user || (window.shell && shell._currentUser);
            if (u) localStorage.setItem(`user_${u}.cursorScheme`, scheme);
            injectInto(document);
            return scheme;
        },
        applyForUser: function (user) {
            return this.applyScheme(this.getScheme(user), user);
        }
    };
})();
