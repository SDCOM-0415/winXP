! function() {
    const e = "https://search.aol.com/aol/search?q=",
        n = /^([a-zA-Z0-9-]+\.)+[a-zA-Z]{2,}(:\d+)?(\/.*)?$/;
    registerApp({
        _template: null,
        async setup() {
            this._template = document.createElement("template"), this._template.innerHTML = '\n        <appcontentholder class="iexplore">\n            <appnavigation class="rich">\n                <ul class="appmenus">\n                    <li>File\n                        <ul class="submenu">\n                            <li data-action="new-window">New Window</li>\n                            <li class="divider"></li>\n                            <li data-action="exit">Exit</li>\n                        </ul>\n                    </li>\n                    <li>Edit</li><li>View</li><li>Favorites</li><li>Tools</li>\n                    <li>Help\n                        <ul class="submenu">\n                            <li data-action="about">About Internet Explorer</li>\n                        </ul>\n                    </li>\n                </ul>\n                <navflag></navflag>\n                <ul class="navbuttons">\n                    <li name="go-previous" disabled><img src="res/ui/nav/back.png">Back <pointer>▼</pointer></li>\n                    <li name="go-next" disabled><img src="res/ui/nav/forward.png"> <pointer>▼</pointer></li>\n                    <li name="stopload" disabled><img src="res/ui/nav/stop.png"></li>\n                    <li name="reload"><img src="res/ui/nav/refresh.png"></li>\n                    <li name="home"><img src="res/ui/nav/home.png"></li>\n                    <li class="divider"></li>\n                    <li><img src="res/ui/nav/search.png">Search</li>\n                    <li><img src="res/ui/nav/favorites.png">Favorites</li>\n                    <li name="history"><img src="res/ui/nav/up.png"></li>\n                </ul>\n                <ul class="addressbar">\n                    <li>Address</li>\n                    <li><img src="res/icons/tray/webpage.png"><input type="text" id="addressBar" name="addressBar" placeholder="Search or enter URL" style="width: calc(100% - 99px);"></li>\n                    <li name="go-button" style="cursor: url(\'/res/ui/cursors/link.png\') 4 0, url(\'/res/ui/cursors/link.cur\'), pointer;"><img src="res/ui/nav/go.png"></li>\n                </ul>\n            </appnavigation>\n            <div id="webview-container" style="width: 100%; height: 100%; position: relative; border-top: 1px solid var(--border-dark); border-left: 1px solid var(--border-dark); box-shadow: inset 1px 1px var(--border-light);">\n            </div>\n            <statusbar id="ie-statusbar">\n                <div class="statusbar-panel status-icon"><img src="res/icons/tray/webpage.png"></div>\n                <div class="statusbar-panel status-text">Done</div>\n                <div class="statusbar-panel status-progress-container" style="display: none; padding: 2px 5px; flex-grow: 1; align-items: center;">\n                    <progress value="0" max="100"></progress>\n                </div>\n                <div class="statusbar-panel status-zone">\n                    <img src="res/icons/tray/world.png">\n                    <span>Internet</span>\n                </div>\n                <div class="grabber"></div>\n            </statusbar>\n        </appcontentholder>\n    '
        },
        async start({
            filePath: t = null,
            contents: o = null,
            windowSettings: i = {}
        } = {}) {
            const r = this._template.content.firstElementChild.cloneNode(!0),
                a = wm.createNewWindow("iexplore", r),
                s = wm._windows[a],
                l = `<!DOCTYPE html>\n<html lang="en">\n<head>\n<meta charset="UTF-8">\n<meta name="viewport" content="width=device-width, initial-scale=1.0">\n<title>Qooqle Search</title>\n<style>\n    body { display: flex; flex-direction: column; min-height: 100vh; margin: 0; background-color: #fff; font-family: "MS Gothic", monospace; }\n    .main-content { flex-grow: 1; display: flex; flex-direction: column; justify-content: center; align-items: center; padding: 20px 10px; }\n    .content-wrapper { text-align: center; width: 100%; }\n    #search-form { display: flex; flex-direction: column; align-items: center; margin-top: 1rem; padding: 10px; border-top: 1px solid #c0c0c0; }\n    #search-form div { display: flex; gap: 10px; margin-top: 1rem; flex-wrap: wrap; justify-content: center; }\n    .info-footer { display: flex; flex-direction: row; justify-content: center; }\n    .info-footer p { margin: 15px; font-size: 10px; }\n    form input[type="text"] { width: 400px; height: 22px; border: 2px solid; border-top-color: #808080; border-left-color: #808080; border-right-color: #d0d0d0; border-bottom-color: #d0d0d0; box-shadow: inset 1px 1px #404040, inset -1px -1px #ffffff; background-color: #ffffff; padding: 2px 5px; font-family: "MS Gothic", monospace; font-size: 12px; }\n    form input[type="submit"], form button { background-color: #c0c0c0; border: 2px solid; border-top-color: #ffffff; border-left-color: #ffffff; border-right-color: #808080; border-bottom-color: #808080; padding: 2px 10px; margin: 5px; font-family: "MS Gothic", monospace; font-size: 12px; color: #000000; cursor: url('/res/ui/cursors/link.png') 4 0, url('/res/ui/cursors/link.cur'), pointer; text-align: center; height: 28px; }\n    form input[type="submit"]:hover, form button:hover { border-top-color: #808080; border-left-color: #808080; border-right-color: #ffffff; border-bottom-color: #ffffff; box-shadow: inset 1px 1px #404040, inset -1px -1px #ffffff; }\n    .footer-container { flex-shrink: 0; padding: 10px; width: 100%; box-sizing: border-box; }\n    @media (max-width: 600px) {\n        .content-wrapper img { width: 150px; }\n        #search-form input[type="text"] { width: 90%; max-width: 380px; }\n        .info-footer { flex-direction: column; align-items: center; margin-top: 1rem; }\n        .info-footer p { margin: 2px; }\n    }\n</style>\n</head>\n<body>\n    <div class="main-content">\n        <div class="content-wrapper">\n            <img src="${window.location.origin}/res/sites/iexplore/logo.png" alt="Qooqle" width="200px">\n            <form id="search-form">\n                <input required maxlength="256" name="q" placeholder="Search" type="text">\n                <div>\n                    <input type="submit" value="Qooqle Search">\n                    <button type="button" id="lucky-button">I'm Feeling Lucky</button>\n                </div>\n            </form>\n            <div class="info-footer"><p>©2002 Qooqle</p><p>Searching 6,767,676,767 web pages</p></div>\n        </div>\n    </div>\n    <div class="footer-container"></div>\n    <script>\n        document.getElementById('search-form').addEventListener('submit', (e) => {\n            e.preventDefault();\n            const q = document.querySelector('input[name="q"]').value;\n            if (window.self !== window.parent) {\n                window.parent.postMessage({ action: 'search', query: q }, '*');\n            } else {\n                window.location.href = 'https://www.qooqle.com/search?q=' + encodeURIComponent(q);\n            }\n        });\n        document.getElementById('lucky-button').addEventListener('click', () => {\n            if (window.self !== window.parent) {\n                window.parent.postMessage({ action: 'navigate_to', url: 'https://quenq.com' }, '*');\n            } else {\n                window.location.href = 'https://quenq.com';\n            }\n        });\n        document.querySelector('input[name="q"]').focus();\n    <\/script>\n</body>\n</html>`,
                d = "data:text/html;base64," + btoa(unescape(encodeURIComponent(l))),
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
                k = s.querySelector("ul.navbuttons li:nth-child(7)"),
                I = s.querySelector("ul.navbuttons li:nth-child(8)"),
                S = s.querySelector("ul.navbuttons li:nth-child(9)");
            let $ = [],
                z = -1,
                E = null,
                R = document.createElement("iframe");
            R.name = `webview-${a}`, R.id = `iexploreframe-${a}`, R.style.cssText = "width: 100%; height: 100%; border: none;", c.appendChild(R);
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
            const F = e => {
                    e === d ? f.value = "https://www.qooqle.com" : e && "about:blank" !== e && (f.value = function(e) {
                        if (!e) return "";
                        try {
                            const n = e.match(/\/vfs\/([a-zA-Z]:\/.*)/);
                            if (n) return decodeURIComponent(n[1]);
                            if (e.includes("search.aol.com")) {
                                let n = e.replace(/https?:\/\/search\.aol\.com\/aol\/search/i, "https://www.qooqle.com/search");
                                if (n.includes("www.qooqle.com")) {
                                    const e = new URL(n);
                                    return `${e.origin}${e.pathname}?q=${e.searchParams.get("q")||""}`
                                }
                                return n
                            }
                        } catch (e) {}
                        return e
                    }(e))
                },
                A = () => {
                    z > 0 ? g.removeAttribute("disabled") : g.setAttribute("disabled", "true"), z < $.length - 1 ? w.removeAttribute("disabled") : w.setAttribute("disabled", "true")
                },
                T = e => {
                    e ? (g.setAttribute("disabled", "true"), w.setAttribute("disabled", "true"), x.setAttribute("disabled", "true"), v.setAttribute("disabled", "true"), q.setAttribute("disabled", "true"), k && k.setAttribute("disabled", "true"), I && I.setAttribute("disabled", "true"), y.removeAttribute("disabled")) : (x.removeAttribute("disabled"), v.removeAttribute("disabled"), q.removeAttribute("disabled"), k && k.removeAttribute("disabled"), I && I.removeAttribute("disabled"), y.setAttribute("disabled", "true"), A())
                },
                D = () => {
                    T(!0), E && clearInterval(E), u.textContent = "Opening page...", h.style.display = "flex", b.value = 0;
                    let e = 0;
                    E = setInterval(() => {
                        e += 8 * Math.random(), e > 95 && (e = 95), b.value = e
                    }, 150)
                },
                M = () => {
                    T(!1), E && clearInterval(E), E = null, u.textContent = "Done", b.value = 100, setTimeout(() => {
                        h.style.display = "none", b.value = 0
                    }, 500)
                },
                P = (e, n) => {
                    D(), R.src = e, z < $.length - 1 && ($ = $.slice(0, z + 1)), $.push({
                        url: e,
                        displayUrl: n
                    }), z++, F(n)
                },
                B = t => {
                    let o, i = String(t || "").trim(),
                        r = i;
                    var a;
                    /^(https?:\/\/)?(www\.)?qooqle\.com\/?$/i.test(i) || "about:home" === i ? (o = d, r = "https://www.qooqle.com") : (/^(https?:\/\/)?(www\.)?qooqle\.com\/search/i.test(i) && (i = function(e) {
                        if (!e) return "";
                        const n = /^(https?:\/\/)?(www\.)?qooqle\.com\/search/i;
                        return n.test(e) ? e.replace(n, "https://search.aol.com/aol/search") : e
                    }(i)), "string" == typeof(a = i) && /^[A-Za-z]:\//i.test(a) ? (o = dm.getVfsUrl(i), r = i) : i.startsWith("res/") ? (o = i, r = i) : o = i.startsWith("http://") || i.startsWith("https://") || i.startsWith("data:") ? i : n.test(i) && !i.includes(" ") ? "http://" + i : `${e}${encodeURIComponent(i)}`), o.includes("search.aol.com") ? P("https://reborn-xp-api.still-art-7dd7-mega.workers.dev/aol-proxy?url=" + encodeURIComponent(o), o) : P(o, r)
                };
            wm.setIcon(a, "iexplore.png"), wm.setCaption(a, "Internet Explorer"), wm.setSize(a, i.windowWidth || 800, i.windowHeight || 600), wm.setIFrameApp(a), q.onclick = () => B(f.value), f.onkeypress = e => {
                "Enter" === e.key && B(f.value)
            }, x.onclick = () => B("about:home"), k.onclick = () => {
                apps.load("tbd").then(e => {
                    e && e.start()
                })
            }, I.onclick = () => {
                apps.load("tbd").then(e => {
                    e && e.start()
                })
            }, S.onclick = () => {
                apps.load("tbd").then(e => {
                    e && e.start()
                })
            };
            const L = n => {
                n.source === R.contentWindow && ("search" === n.data ?.action ? B(`${e}${encodeURIComponent(n.data.query)}`) : "navigate_to" === n.data ?.action && ("about:home" === n.data.url ? B("https://www.qooqle.com") : B(n.data.url)))
            };
            return window.addEventListener("message", L), R.addEventListener("load", M), g.onclick = () => {
                    if (z > 0) {
                        z--;
                        const e = $[z];
                        R.src = e.url, F(e.displayUrl), A()
                    }
                }, w.onclick = () => {
                    if (z < $.length - 1) {
                        z++;
                        const e = $[z];
                        R.src = e.url, F(e.displayUrl), A()
                    }
                }, v.onclick = () => {
                    R.src && (D(), R.src = R.src)
                }, y.onclick = () => {
                    try {
                        R.contentWindow.stop()
                    } catch (e) {}
                    M()
                }, s.addEventListener("wm:windowClosed", () => {
                    window.removeEventListener("message", L), C.disconnect(), E && clearInterval(E)
                }, {
                    once: !0
                }), s.querySelector('[data-action="new-window"]').onclick = () => apps.load("iexplore").then(e => e.start()), s.querySelector('[data-action="exit"]').onclick = () => wm.closeWindow(a), s.querySelector('[data-action="about"]').onclick = () => apps.load("winver").then(e => e.start({
                    appName: "Microsoft Internet Explorer",
                    dialogTitle: "Internet Explorer",
                    appIconPath: "iexplore.png",
                    headerIconPath: "res/icons/iexplore.png"
                })), B(o || t || "about:home"), T(!0),
                function() {
                    if ("true" === localStorage.getItem("hideXFrameNotice")) return;
                    const e = /firefox|iceweasel|fxios/i.test(navigator.userAgent),
                        n = `\n      <div style="font-family: 'msPixelTahoma'; padding: 5px; color: black;">\n          <p>Some websites block being loaded inside Reborn XP. To load <b>any</b> website without restrictions, install the <b>Ignore X-Frame Headers</b> extension:</p>\n          <p><a href="${e?"https://addons.mozilla.org/en-US/firefox/addon/ignore-x-frame-options-header/":"https://chromewebstore.google.com/detail/ignore-x-frame-headers/gleekbfjekiniecknbkamfmkohkpodhe"}" target="_blank" style="color:blue;text-decoration:underline;cursor:pointer;">Download from ${e?"Firefox Add-ons":"the Chrome Web Store"}</a></p>\n          <p style="font-size: 11px; margin-top: 10px;"><b>Important:</b> Disable the extension when not using Reborn XP to avoid potential security risks.</p>\n          <hr style="margin: 10px 0;">\n          <div style="display: flex; align-items: center; gap: 8px;">\n              <input type="checkbox" id="dont-show-xframe-checkbox" style="width: 13px; height: 13px;">\n              <label for="dont-show-xframe-checkbox">Don't show this message again</label>\n          </div>\n      </div>\n    `;
                    dialogHandler.spawnDialog({
                        title: "Compatibility Notice",
                        text: n,
                        icon: "info",
                        buttons: [
                            ["OK", e => {
                                const n = e.target.closest("app"),
                                    t = n.querySelector("#dont-show-xframe-checkbox");
                                t && t.checked && localStorage.setItem("hideXFrameNotice", "true"), wm.closeWindow(n.id)
                            }]
                        ]
                    })
                }(), a
        }
    })
}();