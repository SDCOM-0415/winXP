registerApp({
    _template: null,
    _splash: null,
    setup: async function() {
        this._template = document.createElement("template"), this._template.innerHTML = '\n        <appcontentholder class="pinball" style="background-color: #000; position: relative; display: flex; flex-direction: column; height: 100%;">\n            <style>\n                .pinball-touch-controls {\n                    position: absolute; bottom: 0; left: 0; width: 100%;\n                    padding: 16px; box-sizing: border-box;\n                    display: flex; justify-content: space-between; align-items: flex-end;\n                    pointer-events: none; z-index: 10;\n                }\n                .pb-side { \n                    display: flex; \n                    gap: 12px; \n                    pointer-events: auto; \n                    align-items: flex-end;\n                }\n                .pb-side.left { justify-content: flex-start; }\n                .pb-side.right { justify-content: flex-end; }\n\n                .pb-btn {\n                    width: 52px; \n                    height: 52px;\n                    background: rgba(0, 0, 0, 0.40);\n                    backdrop-filter: blur(10px); -webkit-backdrop-filter: blur(10px);\n                    border: 1px solid rgba(255, 255, 255, 0.30);\n                    border-radius: 50%;\n                    color: white;\n                    display: flex; align-items: center; justify-content: center;\n                    font-family: monospace; font-size: 16px;\n                    box-shadow: 0 2px 6px rgba(0,0,0,0.4);\n                    transition: all 0.12s;\n                    cursor: url(\'/res/ui/cursors/link.png\') 4 0, url(\'/res/ui/cursors/link.cur\'), pointer; user-select: none; -webkit-tap-highlight-color: transparent;\n                }\n                .pb-btn:active {\n                    background: rgba(255, 255, 255, 0.22);\n                    transform: scale(0.92);\n                }\n            </style>\n            \n            <appnavigation>\n                <ul class="appmenus">\n                    <li>Game\n                        <ul class="submenu">\n                            <li data-action="newgame">New Game <span class="shortcut">F2</span></li>\n                            <li data-action="pause">Pause/Resume Game <span class="shortcut">F3</span></li>\n                            <li class="divider"></li>\n                            <li data-action="quit">Exit</li>\n                        </ul>\n                    </li>\n                    <li>Options\n                        <ul class="submenu">\n                            <li data-action="toggle-sound"><span>✓ Sound</span></li>\n                            <li data-action="toggle-music"><span>✓ Music</span></li>\n                            <li data-action="toggle-touch"><span>Touch Controls</span></li>\n                        </ul>\n                    </li>\n                    <li>Help\n                        <ul class="submenu">\n                            <li data-action="about">About Pinball</li>\n                        </ul>\n                    </li>\n                </ul>\n            </appnavigation>\n\n            <iframecontents style="flex-grow: 1; width: 100%; position: relative;">\n                <iframe class="embeddedAppFrame" name="pinballint" src="res/sites/pinball/index.html?v=3.2.5" style="width: 100%; height: 100%; border: none;"></iframe>\n                \n                <div class="pinball-touch-controls" id="pb-controls" style="display: none;">\n                    <div class="pb-side left">\n                        <div class="pb-btn" id="pb-left" data-key="z" data-code="KeyZ" data-id="90">Z</div>\n                    </div>\n\n                    <div class="pb-side right">\n                        <div class="pb-btn" id="pb-right"  data-key="c" data-code="KeyC" data-id="67">C</div>\n                        <div class="pb-btn" style="width: 64px !important;" id="pb-launch" data-key=" " data-code="Space" data-id="32">SPACE</div>\n                        <div class="pb-btn" id="pb-tilt"   data-key="x" data-code="KeyX" data-id="88">X</div>\n                    </div>\n                </div>\n            </iframecontents>\n        </appcontentholder>\n    '
    },
    start: function() {
        this._splash = document.createElement("div"), this._splash.id = "pinball-splash", this._splash.style.cssText = "\n                position: absolute; top: 0; left: 0; width: 100%; height: 100%;\n                background: #000; z-index: 10000;\n                display: flex; align-items: center; justify-content: center;\n            ";
        const n = document.createElement("img");
        n.src = "res/sites/pinball/splash.png", n.style.maxWidth = "80%", n.style.maxHeight = "80%", this._splash.appendChild(n), window.wm && wm._windowspace && wm._windowspace.appendChild(this._splash);
        var e = this._template.content.firstElementChild.cloneNode(!0),
            t = wm.createNewWindow("pinball", e),
            i = wm._windows[t];
        wm.setIcon(t, "pinball.png"), wm.setCaption(t, "3D Pinball Space Cadet"), wm.setSize(t, 640, 430), wm.focusWindow(t);
        const a = i.querySelector('iframe[name="pinballint"]'),
            s = i.querySelector("#pb-controls");
        let l = {
            sound: !0,
            music: !0,
            touch: window.matchMedia("(pointer: coarse)").matches
        };
        const o = new Audio("res/sites/pinball/bg.mp3");
        o.loop = !0, o.volume = .4, o.play().catch(n => {}), l.touch && (s.style.display = "flex");
        const c = (n, e, t, i) => {
                if (!a.contentWindow) return;
                const s = new KeyboardEvent(n, {
                        key: e,
                        code: t,
                        keyCode: i,
                        which: i,
                        bubbles: !0,
                        cancelable: !0
                    }),
                    l = a.contentDocument.getElementById("canvas") || a.contentDocument.body;
                l && l.dispatchEvent(s)
            },
            p = (n, e) => {
                const t = n.querySelector("span"),
                    i = t.textContent.replace("✓ ", "");
                t.textContent = e ? `✓ ${i}` : i
            };
        i.querySelectorAll("[data-action]").forEach(n => {
            const e = n.dataset.action;
            "toggle-sound" === e && p(n, l.sound), "toggle-music" === e && p(n, l.music), "toggle-touch" === e && p(n, l.touch), n.addEventListener("click", () => {
                const i = n.closest(".submenu");
                switch (i && i.classList.remove("visible"), e) {
                    case "newgame":
                        c("keydown", "F2", "F2", 113), setTimeout(() => c("keyup", "F2", "F2", 113), 50);
                        break;
                    case "pause":
                        c("keydown", "F3", "F3", 114), setTimeout(() => c("keyup", "F3", "F3", 114), 50);
                        break;
                    case "quit":
                        wm.closeWindow(t);
                        break;
                    case "toggle-sound":
                        l.sound = !l.sound, p(n, l.sound), c("keydown", "t", "KeyT", 84), setTimeout(() => c("keyup", "t", "KeyT", 84), 50);
                        break;
                    case "toggle-music":
                        l.music = !l.music, p(n, l.music), l.music ? o.play().catch(() => {}) : o.pause();
                        break;
                    case "toggle-touch":
                        l.touch = !l.touch, p(n, l.touch), s.style.display = l.touch ? "flex" : "none";
                        break;
                    case "about":
                        apps.load("winver").then(n => {
                            n && "function" == typeof n.start && n.start({
                                appName: "3D Pinball for Windows",
                                dialogTitle: "3D Pinball",
                                appIconPath: "pinball.png",
                                headerIconPath: "res/icons/pinball.png"
                            })
                        })
                }
            })
        }), i.querySelectorAll(".pb-btn").forEach(n => {
            const e = n.dataset.key,
                t = n.dataset.code,
                i = parseInt(n.dataset.id);
            n.addEventListener("touchstart", n => {
                n.preventDefault(), c("keydown", e, t, i)
            }, {
                passive: !1
            }), n.addEventListener("touchend", n => {
                n.preventDefault(), c("keyup", e, t, i)
            }, {
                passive: !1
            }), n.addEventListener("mousedown", n => c("keydown", e, t, i)), n.addEventListener("mouseup", n => c("keyup", e, t, i))
        });
        try {
            a && a.addEventListener("load", () => {
                try {
                    const n = (a.contentDocument || a.contentWindow.document).getElementById("canvas");
                    n && (n.setAttribute("tabindex", "0"), n.focus()), setTimeout(() => {
                        this._splash && this._splash.parentNode && (this._splash.remove(), this._splash = null)
                    }, 2e3), i.addEventListener("click", () => {
                        n && n.focus(), l.music && o.paused && o.play().catch(() => {})
                    })
                } catch (n) {}
            })
        } catch (n) {}
        return i.addEventListener("wm:windowClosed", () => {
            o.pause(), o.src = "", this._splash && this._splash.parentNode && this._splash.remove()
        }, {
            once: !0
        }), t
    }
});