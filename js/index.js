window.CURRENT_APP_VERSION = "3.2.35";
const n = document.getElementById("current-app-version");
n && window.CURRENT_APP_VERSION && (n.textContent = window.CURRENT_APP_VERSION),
    function() {
        let bootStarted = !1;
        try {
            sessionStorage.removeItem("rebornxp_reboot_to_bios")
        } catch (e) {}
        async function n() {
            // Bootloader 选择后立即切到启动画面: 依赖模块在慢网络/新档案下可能要等很久,
            // 若仍停留在 bootloader 且事件已注销, 看起来就是无倒计时、按键点击无响应卡死。
            const bootEl = document.getElementById("main-boot-screen");
            for (const id of ["post-screen", "bootloader", "reinstall-confirm", "seo-content"]) {
                const el = document.getElementById(id);
                el && (el.style.display = "none")
            }
            if (bootEl && !bootEl.querySelector("img, video")) {
                bootEl.style.display = "flex", bootEl.style.backgroundColor = "#000";
                const img = document.createElement("img");
                img.src = "res/anim/boot.gif", img.alt = "", img.style.maxWidth = "100%", img.style.maxHeight = "100%", img.style.objectFit = "contain", bootEl.appendChild(img)
            }
            const depsReady = () => window.dm && window.shell && window.wm && window.apps;
            const deadline = Date.now() + 6e4;
            while (!depsReady() && Date.now() < deadline) await new Promise(e => setTimeout(e, 50));
            if (!depsReady()) {
                let retried = !1;
                try {
                    retried = !!sessionStorage.getItem("rebornxp_boot_retry"), retried || sessionStorage.setItem("rebornxp_boot_retry", "1")
                } catch (e) {}
                if (!retried) return void location.reload();
                const msg = document.createElement("div");
                return msg.className = "boot-message", msg.style.cssText = "font-family:vga8x14;font-size:22px;position:fixed;top:0;left:0;width:100%;height:100%;z-index:999999999;background:#000;color:#fff;display:flex;align-items:center;justify-content:center;cursor:pointer;text-align:center;padding:24px;box-sizing:border-box;", msg.textContent = "Windows XP 加载超时。点击此处重新启动。", msg.addEventListener("click", () => {
                    try {
                        sessionStorage.removeItem("rebornxp_boot_retry")
                    } catch (e) {}
                    location.reload()
                }), void document.body.appendChild(msg)
            }
            try {
                sessionStorage.removeItem("rebornxp_boot_retry")
            } catch (e) {}
            await Promise.race([window.dm.ready(), new Promise(e => setTimeout(e, 6e4))]), window.shell.showBootScreen(), window.APP_VERSION = window.CURRENT_APP_VERSION, window.shell.setup().then(() => {
                window.wm.setup(), window.apps.setup()
            }).then(() => {
                "function" == typeof window.initializeScreensaver && window.initializeScreensaver(), shell.dismissBoot()
            })
        }

        function e() {
            if (bootStarted) return;
            bootStarted = !0;
            const e = document.getElementById("post-screen"),
                t = document.getElementById("post-text"),
                o = document.getElementById("bootloader");
            if (document.getElementById("reinstall-confirm"), !e || !o) return n();
            const cores = navigator.hardwareConcurrency,
                memGB = navigator.deviceMemory;
            const cpuLabel = window.__rebornCpu?.label("en");
            let cpuLine = cpuLabel ? `Main Processor : ${cpuLabel}` : "Main Processor : Intel® Pentium® 4 @ 2.80GHz";
            const memLine = `Memory Testing :  ${memGB ? Math.round(memGB * 1024 * 1024) : 2097152}K OK`,
                i = [cpuLine, memLine, "", "Detecting Pri Master ... Virtual Hard Disk C:", "Detecting Pri Slave  ... Virtual Hard Disk D:", "Detecting Sec Master ... Virtual CD/DVD E:", "Detecting Sec Slave  ... None", "", "Initializing USB Controllers ... Done", ""];
            if (navigator.userAgentData?.getHighEntropyValues)
                navigator.userAgentData
                    .getHighEntropyValues(["architecture", "bitness", "model"])
                    .then((v) => {
                        const arch =
                            v.architecture === "x86" && v.bitness === "64"
                                ? "x64"
                                : v.architecture === "arm" && v.bitness === "64"
                                  ? "ARM64"
                                  : v.architecture;
                        const lbl = window.__rebornCpu?.label("en", arch, v.model);
                        if (lbl) {
                            const updated = `Main Processor : ${lbl}`;
                            i[0] = updated;
                            if (t && t.innerHTML.includes(cpuLine))
                                t.innerHTML = t.innerHTML.replace(cpuLine, updated);
                            cpuLine = updated;
                        }
                    })
                    .catch(() => {});
            let r = 0;
            t && (t.innerHTML = ""), e.style.display = "flex";
            const c = () => {
                r < i.length ? (t.innerHTML += i[r] + "\n", r++, setTimeout(c, 45)) : setTimeout(() => {
                    e.style.display = "none",
                        function() {
                            let e = !1,
                                t = "main",
                                o = null,
                                fallback = null,
                                i = 3,
                                r = 0;
                            const c = document.getElementById("bootloader"),
                                s = document.getElementById("reinstall-confirm"),
                                a = c.querySelectorAll("#boot-options-list li"),
                                d = s.querySelectorAll("#confirm-options-list li"),
                                l = c.querySelector("#countdown-text"),
                                u = c.querySelector("#timer-seconds");

                            function w(n) {
                                n.forEach((n, e) => {
                                    n.classList.toggle("selected", e === r)
                                })
                            }

                            function f() {
                                o && clearInterval(o), o = null, fallback && clearTimeout(fallback), fallback = null, l && (l.style.display = "none")
                            }
                            async function g() {
                                if (e) return;
                                e = !0, f(), window.removeEventListener("keydown", p);
                                const o = "main" === t ? a[r].dataset.action : d[r].dataset.action;
                                "install-xp" === o ? m("confirm") : "start-xp" === o ? (c.style.display = "none", s.style.display = "none", n()) : "confirm-wipe" === o ? async function() {
                                    c.style.display = "none", s.style.display = "none";
                                    const n = document.createElement("div");
                                    n.className = "boot-message", n.style.cssText = "font-family: vga8x14; font-size:22px; position:fixed; top:0; left:0; width:100%; height:100%; z-index:999999999; background-color:#000; color:#fff; display:flex; align-items:center; justify-content:center;", document.body.appendChild(n), n.textContent = "正在格式化虚拟磁盘...", localStorage.clear(), await Promise.all([new Promise(n => window.indexedDB.deleteDatabase("rebornxp_fs_C").onsuccess = n), new Promise(n => window.indexedDB.deleteDatabase("rebornxp_fs_E").onsuccess = n)]), await new Promise(n => setTimeout(n, 2e3)), n.textContent = "正在重新启动计算机...", await new Promise(n => setTimeout(n, 1500)), window.location.reload()
                                }() : "cancel-wipe" === o ? m("main") : n()
                            }

                            function m(n) {
                                t = n, e = !1, r = 0;
                                try {
                                    window.focus(), document.body.focus()
                                } catch (err) {}
                                if ("main" === n) {
                                    c.style.display = "block", s.style.display = "none", w(a), l && (l.style.display = "block"), i = 3, u && (u.textContent = i), o && clearInterval(o), fallback && clearTimeout(fallback);
                                    const end = Date.now() + 3e3;
                                    o = setInterval(() => {
                                        i = Math.max(0, Math.ceil((end - Date.now()) / 1e3)), u && (u.textContent = i), Date.now() >= end && g()
                                    }, 200), fallback = setTimeout(() => {
                                        "main" === t && !e && g()
                                    }, 4500)
                                } else "confirm" === n && (f(), c.style.display = "none", s.style.display = "block", w(d))
                            }

                            function p(n) {
                                if (e) return;
                                "main" === t && ("ArrowUp" === n.key || "ArrowDown" === n.key) && f();
                                const o = "main" === t ? a : d;
                                switch (n.key) {
                                    case "ArrowUp":
                                        n.preventDefault(), r = (r - 1 + o.length) % o.length, w(o);
                                        break;
                                    case "ArrowDown":
                                        n.preventDefault(), r = (r + 1) % o.length, w(o);
                                        break;
                                    case "Enter":
                                        n.preventDefault(), g();
                                        break;
                                    case "Escape":
                                        n.preventDefault(), "confirm" === t ? m("main") : location.reload()
                                }
                            }
                            a.forEach((n, e) => n.addEventListener("click", () => {
                                r = e, w(a), g()
                            })), d.forEach((n, e) => n.addEventListener("click", () => {
                                r = e, w(d), g()
                            })), window.addEventListener("keydown", p, {
                                capture: !0
                            }), m("main")
                        }()
                }, 600)
            };
            c()
        }
        (function() {
                const n = () => {
                    !async function() {
                        if (navigator.storage && navigator.storage.persist) try {
                            await navigator.storage.persisted() || await navigator.storage.persist()
                        } catch (n) {}
                    }(), document.removeEventListener("pointerdown", n, !0), document.removeEventListener("click", n, !0), document.removeEventListener("keydown", n, !0), document.removeEventListener("touchstart", n, !0)
                };
                document.addEventListener("pointerdown", n, {
                    capture: !0,
                    passive: !0
                }), document.addEventListener("click", n, {
                    capture: !0,
                    passive: !0
                }), document.addEventListener("keydown", n, {
                    capture: !0,
                    passive: !0
                }), document.addEventListener("touchstart", n, {
                    capture: !0,
                    passive: !0
                })
            }(), window.playSystemSound = function(n) {
                window.shell && shell.playSystemSound(n)
            });
        if ("serviceWorker" in navigator) {
            // 不再因 controllerchange 整页重载: 资源 URL 带版本号, 新 SW 接管后后续请求走新缓存即可,
            // 旧逻辑会在每次发版后首访中途重载一遍, 等于开机两次。
            navigator.serviceWorker.register("/sw.js").catch(() => {})
        }
        // Ruffle (约 500KB) 主文档无直接消费者 (巡游页 iframe 自行加载), 空闲时再懒加载, 不挡开机。
        const loadRuffle = () => {
            const s = document.createElement("script");
            s.src = "res/js/ruffle/ruffle.js?v=" + window.CURRENT_APP_VERSION, s.defer = !0, document.head.appendChild(s)
        };
        "requestIdleCallback" in window ? requestIdleCallback(loadRuffle, { timeout: 4000 }) : setTimeout(loadRuffle, 2500);
        // jsmediatags/jszip (合计约 290KB) 仅备份/压缩包/WMP 读标签时用, 空闲或首次交互再懒加载, 不挡开机。
        let libsLoaded = !1;
        const loadLibs = () => {
            if (libsLoaded) return;
            libsLoaded = !0;
            for (const src of ["res/js/jsmediatags.min.js", "res/js/jszip.min.js"]) {
                const s = document.createElement("script");
                s.src = src + "?v=" + window.CURRENT_APP_VERSION, s.defer = !0, document.head.appendChild(s)
            }
        };
        "requestIdleCallback" in window ? requestIdleCallback(loadLibs, { timeout: 6000 }) : setTimeout(loadLibs, 3500);
        for (const ev of ["pointerdown", "keydown"]) document.addEventListener(ev, loadLibs, { once: !0, capture: !0, passive: !0 });
        e();
        const t = localStorage.getItem("userPreferredZoom");
        if (t) document.body.style.zoom = `${t}%`;
        else {
            const n = window.innerWidth < 950;
            window.innerWidth < 750 ? (document.body.style.zoom = "70%", localStorage.setItem("userPreferredZoom", "70")) : n ? (document.body.style.zoom = "85%", localStorage.setItem("userPreferredZoom", "85")) : (document.body.style.zoom = "100%", localStorage.setItem("userPreferredZoom", "100"))
        }
        let o = 0,
            i = null;
        document.body.addEventListener("touchend", function(n) {
            const e = (new Date).getTime(),
                t = e - o;
            if (t < 500 && t > 0 && n.target === i) {
                n.preventDefault();
                const e = new MouseEvent("dblclick", {
                    bubbles: !0,
                    cancelable: !0,
                    view: window
                });
                n.target.dispatchEvent(e), o = 0, i = null
            } else {
                const t = n.target.closest("li.submenuholder");
                if (t) {
                    const n = document.querySelector(".touch-hover");
                    n && !t.contains(n) && n !== t && n.classList.remove("touch-hover"), t.classList.toggle("touch-hover")
                } else document.querySelectorAll(".touch-hover").forEach(n => n.classList.remove("touch-hover"));
                o = e, i = n.target
            }
        }, {
            passive: !1
        });
    }(),
    function() {
        const n = "ontouchstart" in window;
        window.SystemGamepad = {
            _container: null,
            _isVisible: !1,
            toggle: function() {
                this._isVisible ? this.hide() : this.show()
            },
            show: function() {
                n && (this._createUI(), this._container && (this._container.style.display = "flex", this._isVisible = !0))
            },
            hide: function() {
                this._container && (this._container.style.display = "none", this._isVisible = !1)
            },
            _getTarget: function() {
                if ("undefined" == typeof wm || !wm._windowStack.length) return {
                    doc: document,
                    el: document.activeElement || document.body
                };
                const n = wm._windowStack[wm._windowStack.length - 1],
                    e = wm._windows[n];
                if (!e) return {
                    doc: document,
                    el: document.activeElement || document.body
                };
                const t = e.querySelector("iframe");
                if (t && t.contentDocument) try {
                    const n = t.contentDocument,
                        e = n.querySelector("ruffle-player, ruffle-embed") || n.activeElement || n.body;
                    return {
                        doc: n,
                        el: e
                    }
                } catch (n) {
                    return {
                        doc: document,
                        el: t
                    }
                }
                return {
                    doc: document,
                    el: e
                }
            },
            _sendKey: function(n, e, t, o) {
                const i = this._getTarget(),
                    r = new KeyboardEvent(n, {
                        key: e,
                        code: t,
                        keyCode: o,
                        which: o,
                        bubbles: !0,
                        cancelable: !0,
                        view: i.doc.defaultView
                    });
                "keydown" === n && i.el.focus && i.el.focus(), i.el.dispatchEvent(r)
            },
            _createUI: function() {
                if (this._container) return;
                const n = document.createElement("style");
                n.textContent = "\n                #sg-overlay {\n                    position: fixed;\n                    left: 0; bottom: 0; width: 100%; height: 240px;\n                    z-index: 99999999; pointer-events: none;\n                    display: none; justify-content: space-between; align-items: flex-end;\n                    padding: 40px 60px; box-sizing: border-box;\n                    font-family: sans-serif;\n                    -webkit-user-select: none; user-select: none;\n                }\n\n                .sg-group { pointer-events: auto; position: relative; }\n\n                #sg-dpad {\n                    display: grid;\n                    grid-template-columns: 60px 60px 60px;\n                    grid-template-rows: 60px 60px 60px;\n                    gap: 5px;\n                }\n\n                .sg-btn {\n                    background: rgba(0, 0, 0, 0.3);\n                    backdrop-filter: blur(8px);\n                    -webkit-backdrop-filter: blur(8px);\n                    border: 1px solid rgba(255, 255, 255, 0.3);\n                    border-radius: 50%;\n                    color: white;\n                    display: flex; align-items: center; justify-content: center;\n                    cursor: url('/res/ui/cursors/link.png') 4 0, url('/res/ui/cursors/link.cur'), pointer;\n                    box-shadow: 0 4px 6px rgba(0,0,0,0.3);\n                    transition: background 0.1s, transform 0.1s;\n                    -webkit-tap-highlight-color: transparent;\n                }\n\n                .sg-btn:active {\n                    background: rgba(255, 255, 255, 0.2);\n                    transform: scale(0.95);\n                }\n\n                .sg-arrow { font-size: 24px; width: 60px; height: 60px; }\n\n                #sg-up    { grid-column: 2; grid-row: 1; }\n                #sg-left  { grid-column: 1; grid-row: 2; }\n                #sg-right { grid-column: 3; grid-row: 2; }\n                #sg-down  { grid-column: 2; grid-row: 3; }\n\n                #sg-actions {\n                    display: flex; flex-direction: column; align-items: center; gap: 15px;\n                    margin-bottom: 20px;\n                }\n\n                #sg-space {\n                    width: 90px; height: 90px;\n                    font-size: 36px; font-weight: bold;\n                }\n\n                #sg-close {\n                    width: 40px; height: 40px;\n                    font-size: 18px;\n                    align-self: flex-end;\n                }\n            ", document.head.appendChild(n);
                const e = document.createElement("div");
                e.innerHTML = '\n                <div id="sg-overlay">\n                    \x3c!-- D-Pad --\x3e\n                    <div class="sg-group" id="sg-dpad">\n                        <div class="sg-btn sg-arrow" id="sg-up" data-key="ArrowUp" data-code="ArrowUp" data-id="38">\n                            <svg fill="#ffffff" width="28px" height="28px" viewBox="0 0 256 256" id="Flat" xmlns="http://www.w3.org/2000/svg" stroke="#ffffff" style="transform:rotate(0deg);"><g id="SVGRepo_bgCarrier" stroke-width="0"></g><g id="SVGRepo_tracerCarrier" stroke-linecap="round" stroke-linejoin="round"></g><g id="SVGRepo_iconCarrier"> <path d="M236.77344,211.97656a23.75471,23.75471,0,0,1-20.79688,12.01563H40.02344a23.9925,23.9925,0,0,1-20.76563-36.02344L107.23437,35.97656h-.00781a24.00413,24.00413,0,0,1,41.54688,0l87.96875,151.99219A23.744,23.744,0,0,1,236.77344,211.97656Z"></path> </g></svg>\n                        </div>\n                        <div class="sg-btn sg-arrow" id="sg-left" data-key="ArrowLeft" data-code="ArrowLeft" data-id="37">\n                            <svg fill="#ffffff" width="28px" height="28px" viewBox="0 0 256 256" id="Flat" xmlns="http://www.w3.org/2000/svg" stroke="#ffffff" style="transform:rotate(-90deg);"><g id="SVGRepo_bgCarrier" stroke-width="0"></g><g id="SVGRepo_tracerCarrier" stroke-linecap="round" stroke-linejoin="round"></g><g id="SVGRepo_iconCarrier"> <path d="M236.77344,211.97656a23.75471,23.75471,0,0,1-20.79688,12.01563H40.02344a23.9925,23.9925,0,0,1-20.76563-36.02344L107.23437,35.97656h-.00781a24.00413,24.00413,0,0,1,41.54688,0l87.96875,151.99219A23.744,23.744,0,0,1,236.77344,211.97656Z"></path> </g></svg>\n                        </div>\n                        <div class="sg-btn sg-arrow" id="sg-right" data-key="ArrowRight" data-code="ArrowRight" data-id="39">\n                            <svg fill="#ffffff" width="28px" height="28px" viewBox="0 0 256 256" id="Flat" xmlns="http://www.w3.org/2000/svg" stroke="#ffffff" style="transform:rotate(90deg);"><g id="SVGRepo_bgCarrier" stroke-width="0"></g><g id="SVGRepo_tracerCarrier" stroke-linecap="round" stroke-linejoin="round"></g><g id="SVGRepo_iconCarrier"> <path d="M236.77344,211.97656a23.75471,23.75471,0,0,1-20.79688,12.01563H40.02344a23.9925,23.9925,0,0,1-20.76563-36.02344L107.23437,35.97656h-.00781a24.00413,24.00413,0,0,1,41.54688,0l87.96875,151.99219A23.744,23.744,0,0,1,236.77344,211.97656Z"></path> </g></svg>\n                        </div>\n                        <div class="sg-btn sg-arrow" id="sg-down" data-key="ArrowDown" data-code="ArrowDown" data-id="40">\n                            <svg fill="#ffffff" width="28px" height="28px" viewBox="0 0 256 256" id="Flat" xmlns="http://www.w3.org/2000/svg" stroke="#ffffff" style="transform:rotate(180deg);"><g id="SVGRepo_bgCarrier" stroke-width="0"></g><g id="SVGRepo_tracerCarrier" stroke-linecap="round" stroke-linejoin="round"></g><g id="SVGRepo_iconCarrier"> <path d="M236.77344,211.97656a23.75471,23.75471,0,0,1-20.79688,12.01563H40.02344a23.9925,23.9925,0,0,1-20.76563-36.02344L107.23437,35.97656h-.00781a24.00413,24.00413,0,0,1,41.54688,0l87.96875,151.99219A23.744,23.744,0,0,1,236.77344,211.97656Z"></path> </g></svg>\n                        </div>\n                    </div>\n\n                    \x3c!-- Action Actions --\x3e\n                    <div class="sg-group" id="sg-actions">\n                        <div class="sg-btn" id="sg-close">✖</div>\n                        <div class="sg-btn" id="sg-space" data-key=" " data-code="Space" data-id="32">A</div>\n                    </div>\n                </div>\n            ', document.body.appendChild(e.firstElementChild), this._container = document.getElementById("sg-overlay");
                const t = (n, e, t) => {
                    t.cancelable && t.preventDefault();
                    const o = n.dataset.key,
                        i = n.dataset.code,
                        r = parseInt(n.dataset.id);
                    this._sendKey(e, o, i, r)
                };
                this._container.querySelectorAll(".sg-btn[data-key]").forEach(n => {
                    n.addEventListener("touchstart", e => t(n, "keydown", e), {
                        passive: !1
                    }), n.addEventListener("touchend", e => t(n, "keyup", e), {
                        passive: !1
                    }), n.addEventListener("mousedown", e => t(n, "keydown", e)), n.addEventListener("mouseup", e => t(n, "keyup", e))
                }), document.getElementById("sg-close").onclick = () => this.hide()
            }
        }
    }(), document.body.style.opacity = "1";