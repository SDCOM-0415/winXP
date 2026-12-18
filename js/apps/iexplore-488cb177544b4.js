import { openAppOptions } from "../appOptions.js?v=3.2.49";

export default (function() {
    const searchEndpoint = "https://so.qq.com/isearch?query=",
        n = /^([a-zA-Z0-9-]+\.)+[a-zA-Z]{2,}(:\d+)?(\/.*)?$/;
    const defaultHome = "https://www.qooqle.com";
    function validHomepage(value) {
        const address = (value || "").trim();
        if (/^about:blank$/i.test(address)) return "about:blank";
        if (/^about:home$/i.test(address)) return defaultHome;
        try {
            const url = new URL(address);
            if (/^https?:$/.test(url.protocol) && !url.username && !url.password && url.origin !== location.origin) {
                return url.href;
            }
        } catch {}
        return null;
    }
    // 只有本地构造的元宝搜索拥有真实来源；用单独的文档策略限制其重定向，
    // 避免给普通网页、虚拟磁盘或跳回本站的内容同时开放脚本和同源能力。
    function searchHost(url) {
        const frame = document.createElement("iframe");
        frame.title = "元宝搜索";
        frame.referrerPolicy = "no-referrer";
        frame.setAttribute("sandbox", "allow-forms allow-scripts allow-same-origin");
        frame.src = url;
        return `<!doctype html><html lang="zh-CN"><head>
            <meta http-equiv="Content-Security-Policy" content="default-src 'none'; frame-src https://so.qq.com; base-uri 'none'; style-src 'unsafe-inline'; img-src 'self' data:">
            <style>html,body,iframe{border:0;margin:0;width:100%;height:100%;display:block;overflow:hidden}</style>
            </head><body>${frame.outerHTML}</body></html>`;
    }
    // 仅允许随项目发布的 XP 之旅页面使用宿主来源。用户文件不能选择信任级别。
    const tourPages = new Set([
        "default.htm", "best_road.htm", "best_robust.htm", "best_secure.htm",
        "connected_data.htm", "connected_multiple.htm", "connected_networks.htm", "connected_wizard.htm",
        "safe_better.htm", "safe_easier.htm", "safe_faster.htm", "start_control.htm",
        "start_desktop.htm", "start_ending.htm", "start_files.htm", "start_icons.htm",
        "start_menu.htm", "start_taskbar.htm", "start_windows.htm", "unlock_built.htm", "unlock_optimized.htm"
    ]);
    return {
        _template: null,
        async setup() {
            this._template = document.createElement("template"), this._template.innerHTML = '\n        <appcontentholder class="iexplore">\n            <appnavigation class="rich">\n                <ul class="appmenus">\n                    <li>文件(F)\n                        <ul class="submenu">\n                            <li data-action="new-window">新建窗口(N)</li>\n                            <li class="divider"></li>\n                            <li data-action="exit">关闭(C)</li>\n                        </ul>\n                    </li>\n                    <li class="disabled" aria-disabled="true">编辑(E)</li>\n                    <li class="disabled" aria-disabled="true">查看(V)</li>\n                    <li class="disabled" aria-disabled="true">收藏(A)</li>\n                    <li>工具(T)\n                        <ul class="submenu">\n                            <li class="disabled" aria-disabled="true">邮件和新闻(M)</li>\n                            <li class="disabled" aria-disabled="true">弹出窗口阻止程序(P)</li>\n                            <li class="disabled" aria-disabled="true">管理加载项(A)...</li>\n                            <li class="divider"></li>\n                            <li class="disabled" aria-disabled="true">同步(S)...</li>\n                            <li class="disabled" aria-disabled="true">Windows Update(U)</li>\n                            <li class="divider"></li>\n                            <li class="disabled" aria-disabled="true">Windows Messenger(W)</li>\n                            <li class="divider"></li>\n                            <li data-action="internet-options">Internet 选项(O)...</li>\n                        </ul>\n                    </li>\n                    <li>帮助(H)\n                        <ul class="submenu">\n                            <li data-action="contents">内容和索引(H)</li>\n                            <li data-action="tip">每日提示(T)</li>\n                            <li data-action="netscape">适用于 Netscape 用户(N)</li>\n                            <li class="divider"></li>\n                            <li data-action="support">联机支持(S)</li>\n                            <li data-action="feedback">发送反馈(F)</li>\n                            <li class="divider"></li>\n                            <li data-action="about">关于 Internet Explorer(A)</li>\n                        </ul>\n                    </li>\n                </ul>\n                <navflag></navflag>\n                <ul class="navbuttons">\n                    <li name="go-previous" title="后退" disabled><img src="res/ui/nav/back.png">后退 <pointer>▼</pointer></li>\n                    <li name="go-next" title="前进" disabled><img src="res/ui/nav/forward.png"> <pointer>▼</pointer></li>\n                    <li name="stopload" title="停止" disabled><img src="res/ui/nav/stop.png"></li>\n                    <li name="reload" title="刷新"><img src="res/ui/nav/refresh.png"></li>\n                    <li name="home" title="主页"><img src="res/ui/nav/home.png"></li>\n                    <li class="divider"></li>\n                    <li title="搜索"><img src="res/ui/nav/search.png">搜索</li>\n                    <li title="收藏夹" disabled aria-disabled="true"><img src="res/ui/nav/favorites.png">收藏夹</li>\n                    <li name="history" title="历史记录" disabled aria-disabled="true"><img src="res/ui/nav/up.png"></li>\n                </ul>\n                <ul class="addressbar">\n                    <li>地址(D)</li>\n                    <li><img src="res/icons/tray/webpage.png"><input type="text" id="addressBar" name="addressBar" placeholder="搜索或输入网址" style="width: calc(100% - 128px);"></li>\n                    <li name="go-button" title="转到" style="cursor: url(\'/res/ui/cursors/link.png\') 4 0, url(\'/res/ui/cursors/link.cur\'), pointer;"><img src="res/ui/nav/go.png">转到</li>\n                </ul>\n            </appnavigation>\n            <div id="webview-container" style="width: 100%; height: 100%; position: relative; border-top: 1px solid var(--border-dark); border-left: 1px solid var(--border-dark); box-shadow: inset 1px 1px var(--border-light);">\n            </div>\n            <statusbar id="ie-statusbar">\n                <div class="statusbar-panel status-icon"><img src="res/icons/tray/webpage.png"></div>\n                <div class="statusbar-panel status-text">完成</div>\n                <div class="statusbar-panel status-progress-container" style="display: none; padding: 2px 5px; flex-grow: 1; align-items: center;">\n                    <progress value="0" max="100"></progress>\n                </div>\n                <div class="statusbar-panel status-zone">\n                    <img src="res/icons/tray/world.png">\n                    <span>Internet</span>\n                </div>\n                <div class="grabber"></div>\n            </statusbar>\n        </appcontentholder>\n    '
        },
        async start({
            filePath: t = null,
            contents: o = null,
            windowSettings: i = {}
        } = {}) {
            const r = this._template.content.firstElementChild.cloneNode(!0),
                a = wm.createNewWindow("iexplore", r),
                s = wm._windows[a],
                l = `<!DOCTYPE html>\n<html lang="zh-CN">\n<head>\n<meta charset="UTF-8">\n<meta name="viewport" content="width=device-width, initial-scale=1.0">\n<title>Qooqle 搜索</title>\n<style>\n    body { display: flex; flex-direction: column; min-height: 100vh; margin: 0; background-color: #fff; font-family: "MS Gothic", SimSun, monospace; }\n    .main-content { flex-grow: 1; display: flex; flex-direction: column; justify-content: center; align-items: center; padding: 20px 10px; }\n    .content-wrapper { text-align: center; width: 100%; }\n    #search-form { display: flex; flex-direction: column; align-items: center; margin-top: 1rem; padding: 10px; border-top: 1px solid #c0c0c0; }\n    #search-form div { display: flex; gap: 10px; margin-top: 1rem; flex-wrap: wrap; justify-content: center; }\n    .info-footer { display: flex; flex-direction: row; justify-content: center; }\n    .info-footer p { margin: 15px; font-size: 10px; }\n    form input[type="text"] { width: 400px; height: 22px; border: 2px solid; border-top-color: #808080; border-left-color: #808080; border-right-color: #d0d0d0; border-bottom-color: #d0d0d0; box-shadow: inset 1px 1px #404040, inset -1px -1px #ffffff; background-color: #ffffff; padding: 2px 5px; font-family: "MS Gothic", SimSun, monospace; font-size: 12px; }\n    form input[type="submit"], form button { background-color: #c0c0c0; border: 2px solid; border-top-color: #ffffff; border-left-color: #ffffff; border-right-color: #808080; border-bottom-color: #808080; padding: 2px 10px; margin: 5px; font-family: "MS Gothic", SimSun, monospace; font-size: 12px; color: #000000; cursor: var(--xp-cursor-pointer, pointer); text-align: center; height: 28px; }\n    form input[type="submit"]:hover, form button:hover { border-top-color: #808080; border-left-color: #808080; border-right-color: #ffffff; border-bottom-color: #ffffff; box-shadow: inset 1px 1px #404040, inset -1px -1px #ffffff; }\n    .footer-container { flex-shrink: 0; padding: 10px; width: 100%; box-sizing: border-box; }\n    @media (max-width: 600px) {\n        .content-wrapper img { width: 150px; }\n        #search-form input[type="text"] { width: 90%; max-width: 380px; }\n        .info-footer { flex-direction: column; align-items: center; margin-top: 1rem; }\n        .info-footer p { margin: 2px; }\n    }\n</style>\n</head>\n<body>\n    <div class="main-content">\n        <div class="content-wrapper">\n            <img src="${window.location.origin}/res/sites/iexplore/logo.png" alt="Qooqle" width="200px">\n            <form id="search-form">\n                <input required maxlength="256" name="q" placeholder="搜索" type="text">\n                <div>\n                    <input type="submit" value="Qooqle 搜索">\n                    <button type="button" id="lucky-button">手气不错</button>\n                </div>\n            </form>\n            <div class="info-footer"><p>©2002 Qooqle</p><p>搜索 6,767,676,767 个网页</p></div>\n        </div>\n    </div>\n    <div class="footer-container"></div>\n    <script>\n        document.getElementById('search-form').addEventListener('submit', (e) => {\n            e.preventDefault();\n            const q = document.querySelector('input[name="q"]').value.trim();\n            if (!q) return;\n            if (window.self !== window.parent) {\n                window.parent.postMessage({ action: 'search', query: q }, window.location.origin);\n            } else {\n                window.location.href = '${searchEndpoint}' + encodeURIComponent(q);\n            }\n        });\n        document.getElementById('lucky-button').addEventListener('click', () => {\n            if (window.self !== window.parent) {\n                window.parent.postMessage({ action: 'lucky' }, window.location.origin);\n            } else {\n                window.location.href = 'https://quenq.com';\n            }\n        });\n        if (!window.frameElement?.closest('app.inactive')) document.querySelector('input[name="q"]').focus();\n    <\/script>\n</body>\n</html>`,
                // 仅将固定的内置主页建为同源 Blob，外部地址仍由浏览器按原来源加载。
                d = URL.createObjectURL(new Blob([l], { type: "text/html;charset=utf-8" })),
                p = s.querySelector("appnavigation"),
                c = s.querySelector("#webview-container"),
                m = s.querySelector("#ie-statusbar"),
                u = s.querySelector(".status-text"),
                f = s.querySelector("#addressBar"),
                h = s.querySelector(".status-progress-container"),
                b = s.querySelector("progress"),
                g = s.querySelector('[name="go-previous"]'),
                w = s.querySelector('[name="go-next"]'),
                x = s.querySelector('[name="home"]'),
                v = s.querySelector('[name="reload"]'),
                y = s.querySelector('[name="stopload"]'),
                q = s.querySelector('[name="go-button"]'),
                k = s.querySelector("ul.navbuttons li:nth-child(7)");
            // 搜索页可能需要验证或不允许内嵌；只为元宝搜索提供用户主动打开的备用入口。
            const externalSearch = document.createElement("a");
            externalSearch.target = "_blank";
            externalSearch.rel = "noopener noreferrer";
            externalSearch.textContent = "在新标签页打开元宝搜索";
            externalSearch.hidden = true;
            m.querySelector(".status-zone").before(externalSearch);
            let $ = [],
                z = -1,
                E = null,
                R = null;
            let navigation = 0;
            const documentUrls = new Set();
            const U = () => {
                if (!s || !c.isConnected) return;
                const e = p.offsetHeight,
                    n = m.offsetHeight,
                    t = s.querySelector("appcontents").clientHeight;
                c.style.height = t - e - n + "px"
            };
            setTimeout(U, 50);
            const C = new ResizeObserver(U);
            C.observe(s.querySelector("appcontents"));
            const F = entry => {
                    f.value = entry.displayUrl;
                    const file = entry.kind === "document" && entry.displayUrl.match(/\/vfs\/([a-zA-Z]:\/.*)/);
                    if (file) {
                        try { f.value = decodeURIComponent(file[1]); } catch {}
                    }
                    externalSearch.hidden = entry.kind !== "yuanbao";
                    if (externalSearch.hidden) externalSearch.removeAttribute("href");
                    else externalSearch.href = entry.url;
                },
                A = () => {
                    z > 0 ? g.removeAttribute("disabled") : g.setAttribute("disabled", "true"), z < $.length - 1 ? w.removeAttribute("disabled") : w.setAttribute("disabled", "true")
                },
                T = e => {
                    e ? (g.setAttribute("disabled", "true"), w.setAttribute("disabled", "true"), x.setAttribute("disabled", "true"), v.setAttribute("disabled", "true"), q.setAttribute("disabled", "true"), k && k.setAttribute("disabled", "true"), y.removeAttribute("disabled")) : (x.removeAttribute("disabled"), v.removeAttribute("disabled"), q.removeAttribute("disabled"), k && k.removeAttribute("disabled"), y.setAttribute("disabled", "true"), A())
                },
                D = () => {
                    T(!0), E && clearInterval(E), u.textContent = "正在打开网页...", h.style.display = "flex", b.value = 0;
                    let e = 0;
                    E = setInterval(() => {
                        e += 8 * Math.random(), e > 95 && (e = 95), b.value = e
                    }, 150)
                },
                M = () => {
                    T(!1), E && clearInterval(E), E = null, u.textContent = "完成", b.value = 100, setTimeout(() => {
                        h.style.display = "none", b.value = 0
                    }, 500)
                },
                show = entry => {
                    D();
                    const frame = document.createElement("iframe");
                    frame.name = `webview-${a}`;
                    frame.id = `iexploreframe-${a}`;
                    frame.style.cssText = "width: 100%; height: 100%; border: none; background:white;";
                    if (!["home", "tour", "blank", "yuanbao"].includes(entry.kind)) {
                        // 新建 iframe 并在加载前隔离，避免从历史或刷新复用旧权限。
                        frame.setAttribute("sandbox", entry.kind === "web" ? "allow-forms allow-scripts" : "");
                        frame.referrerPolicy = "no-referrer";
                    }
                    frame.addEventListener("load", () => {
                        if (frame === R) M();
                    });
                    if (entry.kind === "yuanbao") frame.srcdoc = searchHost(entry.url);
                    else frame.src = entry.url;
                    R = frame;
                    c.replaceChildren(frame);
                    F(entry);
                },
                P = (url, displayUrl, kind = "document") => {
                    if (z < $.length - 1) {
                        for (const entry of $.splice(z + 1)) {
                            if (documentUrls.delete(entry.url)) URL.revokeObjectURL(entry.url);
                        }
                    }
                    const entry = { url, displayUrl, kind };
                    $.push(entry);
                    z++;
                    show(entry);
                },
                search = query => {
                    const term = query.trim();
                    if (!term) return;
                    const url = searchEndpoint + encodeURIComponent(term);
                    return P(url, url, "yuanbao");
                },
                B = async (value, searchOnly = false) => {
                    const request = ++navigation;
                    const address = String(value || "").trim();
                    // 主页输入永远按搜索词处理；旧的 Qooqle 搜索链接也不再经过 AOL 代理。
                    if (searchOnly) return search(address);
                    const legacy = address.match(/^(?:https?:\/\/)?(?:www\.)?qooqle\.com\/search(?:\?([^#]*))?(?:#.*)?$/i);
                    if (legacy) return search(new URLSearchParams(legacy[1]).get("q") || "");
                    if (address.startsWith(searchEndpoint)) {
                        return search(new URL(address).searchParams.get("query") || "");
                    }
                    if (/^about:blank(?:[?#].*)?$/i.test(address)) {
                        const blank = "about:blank" + address.slice("about:blank".length);
                        return P(blank, blank, "blank");
                    }
                    if (/^(https?:\/\/)?(www\.)?qooqle\.com\/?$/i.test(address) || /^about:home$/i.test(address)) {
                        return P(d, "https://www.qooqle.com", "home");
                    }
                    if (/^[A-Za-z]:[\/\\]/.test(address)) {
                        const diskPath = address.replaceAll("\\", "/");
                        const tour = diskPath.match(/^C:\/WINDOWS\/Help\/Tours\/htmlTour\/([a-z_]+\.htm)$/i)?.[1].toLowerCase();
                        if (tourPages.has(tour)) return P(`/res/sites/htmlTour/${tour}`, address, "tour");

                        let content;
                        try {
                            content = (await dm.open(diskPath))?.content;
                        } catch {}
                        if (request !== navigation) return;
                        // VFS 字符串只是文件内容，即使看起来像站内资源路径也不授予导航权限。
                        if (content instanceof Blob || typeof content === "string") {
                            const url = URL.createObjectURL(content instanceof Blob ? content : new Blob([content], {
                                type: /\.html?$/i.test(diskPath) ? "text/html;charset=utf-8" : "text/plain;charset=utf-8"
                            }));
                            documentUrls.add(url);
                            return P(url, address);
                        }
                        return P(dm.getVfsUrl(diskPath), address);
                    }
                    if (address.startsWith("data:")) return P(address, address);
                    if (/^\/?(?:res|vfs)\//.test(address)) return P(address, address);
                    const webAddress = /^https?:\/\//i.test(address) ? address
                        : n.test(address) && !address.includes(" ") ? "http://" + address
                        : null;
                    if (!webAddress) return search(address);
                    let url;
                    try {
                        url = new URL(webAddress);
                    } catch {
                        return P("about:blank", "about:blank", "blank");
                    }
                    if (url.origin === location.origin) return P(url.href, address);
                    return P(url.href, address, "web");
                };
            const homeKey = `user_${shell._currentUser}.ieHome`;
            const homepage = () => validHomepage(localStorage.getItem(homeKey)) || defaultHome;
            s.querySelector('[data-action="internet-options"]').onclick = () => openAppOptions(a, {
                title: "Internet 选项",
                unavailableTabs: ["安全", "隐私", "内容", "连接", "程序", "高级"],
                content: `
                    <grouper>
                        <grouperHeading>主页</grouperHeading>
                        <div>可以更改用作主页的网页。</div>
                        <label class="home-address">地址(R): <input type="text" name="homepage"></label>
                        <div role="alert" hidden>请使用 http://、https:// 网址或 about:blank。</div>
                        <div style="text-align:right">
                            <winbutton data-page="current"><btnopt>使用当前页(C)</btnopt></winbutton>
                            <winbutton data-page="default"><btnopt>使用默认页(D)</btnopt></winbutton>
                            <winbutton data-page="blank"><btnopt>使用空白页(B)</btnopt></winbutton>
                        </div>
                    </grouper>
                    <grouper>
                        <grouperHeading>浏览</grouperHeading>
                        <form><ul><li><label><input type="checkbox" name="showNotice"><span>启动时显示网页兼容性提示</span></label></li></ul></form>
                    </grouper>`,
                init(holder, change) {
                    const home = holder.querySelector('[name="homepage"]');
                    home.value = homepage();
                    home.oninput = () => holder.querySelector('[role="alert"]').hidden = true;
                    holder.querySelector('[name="showNotice"]').checked = localStorage.getItem("hideXFrameNotice") !== "true";
                    const pages = { current: validHomepage($[z]?.displayUrl), default: defaultHome, blank: "about:blank" };
                    for (const button of holder.querySelectorAll("[data-page]")) {
                        const url = pages[button.dataset.page];
                        if (!url) {
                            button.classList.add("disabled");
                            button.tabIndex = -1;
                            button.setAttribute("aria-disabled", "true");
                            continue;
                        }
                        button.onclick = () => {
                            home.value = url;
                            home.oninput();
                            change();
                        };
                    }
                },
                save(holder) {
                    const home = holder.querySelector('[name="homepage"]');
                    const url = validHomepage(home.value);
                    if (!url) {
                        holder.querySelector('[role="alert"]').hidden = false;
                        home.focus();
                        home.select();
                        return false;
                    }
                    localStorage.setItem(homeKey, url);
                    localStorage.setItem("hideXFrameNotice", String(!holder.querySelector('[name="showNotice"]').checked));
                    return true;
                }
            });
            wm.setIcon(a, "iexplore.png"), wm.setCaption(a, "Internet Explorer"), wm.setSize(a, i.windowWidth || 800, i.windowHeight || 600), wm.setIFrameApp(a), q.onclick = () => B(f.value), f.onkeydown = e => {
                if (e.key === "Enter" && !e.isComposing) {
                    e.preventDefault();
                    B(f.value);
                }
            }, x.onclick = () => B(homepage()), k.onclick = () => B("about:home");
            const L = event => {
                if ($[z]?.kind !== "home" || event.origin !== location.origin || event.source !== R?.contentWindow) return;
                if (event.data?.action === "search" && typeof event.data.query === "string") {
                    B(event.data.query.slice(0, 256), true);
                } else if (event.data?.action === "lucky") {
                    B("https://quenq.com");
                }
            };
            return window.addEventListener("message", L), g.onclick = () => {
                    if (z > 0) {
                        navigation++;
                        show($[--z]);
                    }
                }, w.onclick = () => {
                    if (z < $.length - 1) {
                        navigation++;
                        show($[++z]);
                    }
                }, v.onclick = () => {
                    if ($[z]) {
                        navigation++;
                        show($[z]);
                    }
                }, y.onclick = () => {
                    try {
                        R.contentWindow.stop()
                    } catch (e) {}
                    M()
                }, s.addEventListener("wm:windowClosed", () => {
                    navigation++;
                    R = null;
                    URL.revokeObjectURL(d);
                    for (const url of documentUrls) URL.revokeObjectURL(url);
                    documentUrls.clear();
                    window.removeEventListener("message", L), C.disconnect(), E && clearInterval(E)
                }, {
                    once: !0
                }), s.querySelector('[data-action="new-window"]').onclick = () => apps.load("iexplore").then(e => e.start()), s.querySelector('[data-action="exit"]').onclick = () => wm.closeWindow(a), s.querySelector('[data-action="contents"]').onclick = () => apps.load("help").then(e => e.start()), s.querySelector('[data-action="tip"]').onclick = () => dialogHandler.spawnDialog({title: "每日提示", text: "提示：按 F11 可以全屏浏览网页，再按一次恢复。", icon: "info", buttons: [["确定", e => wm.closeWindow(e.target.closest("app").id)]]}), s.querySelector('[data-action="netscape"]').onclick = () => dialogHandler.spawnDialog({title: "适用于 Netscape 用户", text: "如果您以前使用 Netscape Navigator，Internet Explorer 的收藏夹相当于书签，地址栏和工具栏的使用方法也基本相同。", icon: "info", buttons: [["确定", e => wm.closeWindow(e.target.closest("app").id)]]}), s.querySelector('[data-action="support"]').onclick = () => apps.load("help").then(e => e.start({page: "updates"})), s.querySelector('[data-action="feedback"]').onclick = () => dialogHandler.spawnDialog({title: "发送反馈", text: "感谢您使用 Internet Explorer。如有意见或建议，欢迎通过帮助和支持中心与我们联系。", icon: "info", buttons: [["确定", e => wm.closeWindow(e.target.closest("app").id)]]}), s.querySelector('[data-action="about"]').onclick = () => apps.load("winver").then(e => e.start({
                    appName: "Microsoft Internet Explorer",
                    dialogTitle: "Internet Explorer",
                    appIconPath: "iexplore.png",
                    headerIconPath: "res/icons/iexplore.png"
                })), T(!0), B(o || t || homepage()),
                function() {
                    if ("true" === localStorage.getItem("hideXFrameNotice")) return;
                    const noticeId = dialogHandler.spawnDialog({
                        title: "兼容性提示",
                        parentHWnd: a,
                        windowSize: [360, "auto"],
                        text: `<form class="ie-compatibility">
                            <p>部分网站不允许嵌入显示。若网页无法打开，请复制网址，在浏览器的新标签页中访问。</p>
                            <hr>
                            <ul><li><label><input type="checkbox" name="hideXFrameNotice"><span>不再显示此消息</span></label></li></ul>
                        </form>`,
                        icon: "info",
                        buttons: [["确定", () => {
                            if (check.checked) localStorage.setItem("hideXFrameNotice", "true");
                            wm.closeWindow(noticeId);
                        }, "ie-notice-ok"]]
                    });
                    const notice = wm._windows[noticeId];
                    const check = notice.querySelector('input[name="hideXFrameNotice"]');
                    // 后加主题标记，让 label 和空格键原生切换一次，不再叠加窗口管理器的手动切换。
                    check.after(document.createElement("wincheckbox"));
                    const ok = notice.querySelector(".dialogbuttons winbutton");
                    ok.tabIndex = 0;
                    ok.setAttribute("role", "button");
                    ok.focus();
                    notice.addEventListener("keydown", event => {
                        if (event.isComposing || event.defaultPrevented) return;
                        if (event.key === "Tab") (event.target === ok ? check : ok).focus();
                        else if (event.key === "Escape") wm.closeWindow(noticeId);
                        else if (event.key === "Enter" || (event.key === " " && event.target === ok)) ok.click();
                        else return;
                        event.preventDefault();
                    });
                }(), a
        }
    };
})();
