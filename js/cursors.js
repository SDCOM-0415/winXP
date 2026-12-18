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

    // 绝不翻转箭头。macOS 视口边缘放不下原生光标时，在任务栏上按原热点
    // 显示同一张图片，溢出部分由视口裁去；其他位置和指针方案仍用原生 cursor。
    const taskbarArrow = new Image();
    taskbarArrow.src = "/res/ui/cursors/taskbar.png?v=3.2.49";
    let edgeBar = null;
    function clearEdgeArrow() {
        if (!edgeBar) return;
        edgeBar.removeAttribute("data-xp-edge-arrow");
        edgeBar.style.removeProperty("--xp-edge-position");
        edgeBar = null;
    }
    function updateEdgeArrow(event) {
        const { naturalWidth: width, naturalHeight: height } = taskbarArrow;
        if (current !== "xp" || event.pointerType !== "mouse" || !width
            || event.clientX + width <= innerWidth && event.clientY + height <= innerHeight) return clearEdgeArrow();
        const bar = event.target.closest?.("scene_shell > taskbar");
        if (bar !== edgeBar) clearEdgeArrow();
        if (!bar) return;
        const rect = bar.getBoundingClientRect();
        if (!rect.width || !rect.height) return clearEdgeArrow();
        // 桌面可缩放，按任务栏局部坐标定位，图片大小仍与原生光标一致。
        const sx = bar.offsetWidth / rect.width, sy = bar.offsetHeight / rect.height;
        const x = (event.clientX - rect.left) * sx - bar.clientLeft;
        const y = (event.clientY - rect.top) * sy - bar.clientTop;
        bar.style.setProperty("--xp-edge-position", `translate(${x}px, ${y}px) scale(${sx}, ${sy})`);
        if (!edgeBar) {
            edgeBar = bar;
            bar.setAttribute("data-xp-edge-arrow", "");
        }
    }
    if (/^mac/i.test(navigator.userAgentData?.platform || "") || /^mac/i.test(navigator.platform)) {
        document.addEventListener("pointermove", updateEdgeArrow, true);
        document.addEventListener("pointerover", updateEdgeArrow, true);
        document.addEventListener("pointerout", event => {
            if (edgeBar && !edgeBar.contains(event.relatedTarget)) clearEdgeArrow();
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
        if (!embedded) {
            // XP 原图仅裁去右、下透明边，热点仍为 (0, 0)；矢量箭头尖端相对裁剪框为 (1, 1)。
            const arrow = scheme === "xp"
                ? `url("${taskbarArrow.src}") 0 0`
                : `${svgCursor("taskbar", scheme)} 1 1`;
            vars += `
scene_shell > taskbar, scene_shell > taskbar * { cursor: ${arrow}, var(--xp-cursor-default) !important; }`;
            if (scheme === "xp") return vars + `
@media not (forced-colors: active) {
    scene_shell > taskbar[data-xp-edge-arrow]:hover,
    scene_shell > taskbar[data-xp-edge-arrow]:hover * { cursor: none !important; }
    scene_shell > taskbar[data-xp-edge-arrow]:hover::after {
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
        // 跨域和不透明来源的子文档不可访问，交给原网页自行处理。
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
