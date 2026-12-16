/* 鼠标指针方案：默认 XP 方案不注入任何覆盖，完全沿用现有 PNG 光标+热点规则；
   其余方案以内联 SVG 光标覆盖默认/链接/文本三类指针，调整大小与后台忙碌指针保持原素材不变。 */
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
        const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}" viewBox="0 0 24 24">${body}</svg>`;
        return `url("data:image/svg+xml,${encodeURIComponent(svg)}")`;
    }

    function cssForScheme(scheme) {
        if (!schemes[scheme] || scheme === "xp") return "";
        const def = svgCursor("default", scheme);
        const link = svgCursor("link", scheme);
        const beam = svgCursor("beam", scheme);
        const scale = schemes[scheme].size / 24;
        const hx = Math.round(4 * scale), hy = Math.round(2 * scale);
        const lx = Math.round(12 * scale), ly = Math.round(2 * scale);
        const bx = Math.round(12 * scale), by = Math.round(12 * scale);
        return [
            `html, body, select, input[type=checkbox], input[type=radio] { cursor: ${def} ${hx} ${hy}, default !important; }`,
            `a, a *, button, button *, winbutton, winbutton *, softbutton, softbutton *, input[type=button], input[type=submit], input[type=reset], [role=button] { cursor: ${link} ${lx} ${ly}, pointer !important; }`,
            `#inputmezo, .cmd-main, [contenteditable=true], input[type=number], input[type=password], input[type=text], inputfield, textarea { cursor: ${beam} ${bx} ${by}, text !important; }`,
            /* 屏保运行时保持隐藏指针，不被方案覆盖 */
            `#screensaver-active-container, #screensaver-active-container * { cursor: none !important; }`
        ].join("\n");
    }

    let current = "xp";
    let observer = null;

    function injectInto(doc) {
        try {
            if (!doc || !doc.head) return;
            let el = doc.getElementById("cursor-scheme-style");
            const css = cssForScheme(current);
            if (!css) { el && el.remove(); return; }
            if (!el) {
                el = doc.createElement("style");
                el.id = "cursor-scheme-style";
                doc.head.appendChild(el);
            }
            el.textContent = css;
        } catch (e) { /* 跨域 iframe 静默跳过 */ }
    }

    function injectAllIframes() {
        document.querySelectorAll("iframe").forEach(frame => {
            try { injectInto(frame.contentDocument); } catch (e) {}
        });
    }

    function watchIframes() {
        if (observer || typeof MutationObserver === "undefined") return;
        observer = new MutationObserver(mutations => {
            for (const m of mutations) {
                m.addedNodes.forEach(node => {
                    if (node.nodeType !== 1) return;
                    const frames = node.tagName === "IFRAME" ? [node] : node.querySelectorAll ? node.querySelectorAll("iframe") : [];
                    frames.forEach(frame => {
                        frame.addEventListener("load", () => { try { injectInto(frame.contentDocument); } catch (e) {} });
                        try { injectInto(frame.contentDocument); } catch (e) {}
                    });
                });
            }
        });
        observer.observe(document.documentElement, { childList: true, subtree: true });
    }

    window.cursorhandler = {
        schemes,
        cssForScheme,
        getScheme: function (user) {
            const u = user || (window.shell && shell._currentUser) || "default";
            const v = localStorage.getItem(`user_${u}.cursorScheme`);
            return schemes[v] ? v : "xp";
        },
        applyScheme: function (scheme, user) {
            if (!schemes[scheme]) scheme = "xp";
            current = scheme;
            const u = user || (window.shell && shell._currentUser);
            if (u) localStorage.setItem(`user_${u}.cursorScheme`, scheme);
            injectInto(document);
            injectAllIframes();
            watchIframes();
            return scheme;
        },
        applyForUser: function (user) {
            return this.applyScheme(this.getScheme(user), user);
        }
    };
})();
