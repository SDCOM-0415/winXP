(function() {
    function isActiveDesktop(desktop) {
        return desktop && desktop === wm._desktop && desktop.dataset.env !== "system"
            && desktop.getClientRects().length
            && !document.querySelector("scene_overlay:not(.inactive), scene_standby.active, #screensaver-active-container");
    }

    // 只接受当前桌面中真正获得焦点的 iframe 链，忽略其他用户或后台窗口。
    function hasShortcutFocus(source, desktop) {
        while (source !== window) {
            const frame = source.frameElement;
            if (!frame?.isConnected || frame.ownerDocument.activeElement !== frame) return false;
            source = frame.ownerDocument.defaultView;
            if (source === window && !desktop.contains(frame)) return false;
        }
        return true;
    }

    const mac = /^mac/i.test(navigator.userAgentData?.platform || "") || /^mac/i.test(navigator.platform);
    // 不改写 DOM 事件：输入框、可编辑文字及应用自己的编辑器保留浏览器原生撤销和剪贴板。
    function primaryModifier(event) {
        return event.ctrlKey && !event.metaKey || mac && event.metaKey && !event.ctrlKey;
    }
    function isDeleteKey(event) {
        return !event.isComposing && !event.shiftKey && !event.altKey && !event.ctrlKey && !event.metaKey
            && (event.key === "Delete" || mac && event.key === "Backspace");
    }

    // macOS 的 Option 会改变 key（例如 ®、Dead、∂），用物理键位识别组合，保留 Cmd 编辑快捷键。
    const winKey = mac ? "Alt" : "Meta";
    const optionKeys = { KeyR: "r", KeyE: "e", KeyD: "d" };
    function isEditing(event) {
        // 从事件所在文档判断，覆盖同源 iframe 中的编辑区和桌面重命名。
        const target = event.composedPath()[0];
        return target.isContentEditable || target.matches?.("input, textarea, select");
    }

    // 等单独按下的 Win 键释放再打开开始菜单；组合键不能先展开菜单再执行命令。
    let pendingStart = null;
    function cancelStart() { pendingStart = null; }
    function onWinRelease(event) {
        if (event.key !== winKey) return;
        const desktop = pendingStart;
        cancelStart();
        if (!isActiveDesktop(desktop) || !hasShortcutFocus(event.currentTarget, desktop)) return;
        if (mac && (event.defaultPrevented || event.isComposing || isEditing(event))) return;
        event.preventDefault();
        wm.toggleStartMenu();
    }
    async function onShellShortcut(event) {
        const start = event.key === winKey;
        if (!start) cancelStart();
        if (event.defaultPrevented || event.isComposing) return;
        const key = mac && event.altKey ? optionKeys[event.code] : event.key.toLowerCase();
        const taskManager = key === "escape" && event.ctrlKey && event.shiftKey && !event.metaKey && !event.altKey;
        const win = !event.ctrlKey && !event.shiftKey &&
            (mac ? event.altKey && !event.metaKey && !isEditing(event) : event.metaKey && !event.altKey);
        if (!taskManager && !(win && (start || ["e", "r", "d"].includes(key)))) return;
        const desktop = wm._desktop;
        if (!isActiveDesktop(desktop) || !hasShortcutFocus(event.currentTarget, desktop)) return;
        // Option 按下时先不拦截，以免吞掉应用自己的其他组合键。
        if (!mac || !start) {
            event.preventDefault();
            event.stopPropagation();
        }
        if (event.repeat) return;
        if (start) {
            pendingStart = desktop;
            return;
        }
        wm.closeStartMenu();
        document.querySelector("contextmenu.visible")?.remove();
        if (key === "d") return wm.minimizeAllWindows();
        if (key === "e") return window.explorer?.open("");
        if (key === "r") {
            const run = await apps.load("run");
            if (isActiveDesktop(desktop)) return run?.start();
            return;
        }
        try {
            // 和任务栏共用单实例逻辑；已有窗口会被还原并置前，此时 load 返回 null。
            const app = await apps.load("taskmgr");
            if (!isActiveDesktop(desktop)) return;
            await app?.start();
            const task = desktop.querySelector("app.taskmgr:not(.inactive)");
            if (task && !task.contains(document.activeElement)) {
                task.tabIndex = -1;
                task.focus({ preventScroll: true });
            }
        } catch (error) {
            console.error("无法打开任务管理器", error);
            if (isActiveDesktop(desktop)) xpAlert("无法打开任务管理器，请稍后重试。", "Windows 任务管理器", "error");
        }
    }

    // iframe 的键盘事件不会冒泡到桌面。为同源应用及其内嵌编辑器绑定，导航后重新绑定。
    function bindAppFrame(frame) {
        if (frame.hasAttribute("sandbox") && !frame.sandbox.contains("allow-same-origin")) return;
        if (frame.ownerDocument === document && !frame.closest("app")) return;
        const doc = frame.contentDocument;
        if (doc) bindShellShortcut(doc);
    }
    function onAppFrameLoad(event) {
        if (event.target.localName === "iframe") bindAppFrame(event.target);
    }
    function bindShellShortcut(doc) {
        doc.defaultView.addEventListener("keydown", onShellShortcut, true);
        doc.defaultView.addEventListener("keyup", onWinRelease, true);
        doc.defaultView.addEventListener("blur", cancelStart);
        doc.addEventListener("pointerdown", cancelStart, true);
        doc.addEventListener("load", onAppFrameLoad, true);
        doc.querySelectorAll("iframe").forEach(bindAppFrame);
    }

    // 先展开再量取实际尺寸。子菜单贴着父项，空间不足时向左翻开并避开任务栏。
    function fitSubmenu(item) {
        const submenu = item.querySelector(":scope > ul");
        if (!submenu) return;
        submenu.style.translate = "";
        const desktop = wm._desktop;
        const bounds = desktop.getBoundingClientRect();
        const bar = desktop.querySelector("taskbar").getBoundingClientRect();
        const top = bar.top <= bounds.top ? bar.bottom : bounds.top;
        const bottom = bar.top > bounds.top ? bar.top : bounds.bottom;
        const rect = submenu.getBoundingClientRect();
        // 双栏开始菜单的首层以整张菜单为锚，不遮住「我的电脑」等右栏入口。
        // 窄屏只向内移动放下列表所需的距离；经典单栏和后续各层仍紧随父项。
        const left = item.parentElement.id === "allapps"
            ? Math.min(item.closest("startmenu").getBoundingClientRect().right, bounds.right - rect.width)
            : rect.right <= bounds.right ? rect.left : item.getBoundingClientRect().left - rect.width;
        const dx = Math.max(bounds.left, left) - rect.left;
        const dy = Math.max(top - rect.top, Math.min(0, bottom - rect.bottom));
        const zoom = bounds.width / desktop.offsetWidth || 1;
        if (dx || dy) submenu.style.translate = `${dx / zoom}px ${dy / zoom}px`;
    }

    // 只在指针斜穿相邻行、朝已展开菜单近边的三角区域移动时保留原分支。
    // 用屏幕坐标计算，兼容缩放和向左翻开的菜单。
    function headingToSubmenu(item, from, to) {
        const submenu = item.querySelector(":scope > ul");
        if (!submenu) return false;
        const { left, right, top, bottom } = submenu.getBoundingClientRect();
        if (from.x >= left && from.x <= right) return false;
        const edge = from.x < left ? left : right;
        const progress = (to.x - from.x) / (edge - from.x);
        return progress > 0 && progress <= 1 &&
            to.y >= from.y + (top - from.y) * progress - 2 &&
            to.y <= from.y + (bottom - from.y) * progress + 2;
    }

    let startMenuTimer, startPointer;
    function activateStartItem(menu, item, event) {
        clearTimeout(startMenuTimer);
        const from = startPointer;
        startPointer = event ? { x: event.clientX, y: event.clientY } : null;
        const outside = [...menu.querySelectorAll(".expanded")].filter(el => !el.contains(item));
        const previous = outside.find(el => el.matches("li"));
        const activate = () => {
            // 从程序组移入独立右键弹层时，不要收起它下方的菜单链。
            if (!menu.isConnected || menu.classList.contains("hidden") || wm._desktop?.querySelector("contextmenu.start-context")) return;
            if (menu.classList.contains("aiming")) menu.classList.remove("aiming");
            outside.forEach(el => el.classList.remove("expanded"));
            if (!item?.matches(".submenuHolder, .submenuholder") || item.classList.contains("expanded")) return;
            if (item.parentElement.id === "allapps") item.parentElement.classList.add("expanded");
            item.classList.add("expanded");
            fitSubmenu(item);
        };
        if (event?.type === "mousemove" && previous && from && headingToSubmenu(previous, from, startPointer)) {
            menu.classList.add("aiming");
            // 穿过右栏前往「所有程序」比同列斜移更远；停在右栏仍可选中其命令。
            startMenuTimer = setTimeout(activate, previous.parentElement.id === "allapps" ? 300 : 130);
        } else activate();
    }

    var pos1 = 0,
        pos2 = 0,
        pos3 = 0,
        pos4 = 0,
        getPos = function(t) {
            return t.touches && t.touches.length > 0 ? {
                x: t.touches[0].clientX,
                y: t.touches[0].clientY
            } : {
                x: t.clientX,
                y: t.clientY
            }
        },
        getZoom = function() {
            var t = parseFloat(document.body.style.zoom);
            return isNaN(t) ? 1 : t / 100
        },
        elementDrag = function(t, e, n) {
            window.wm._desktop.getBoundingClientRect(), window.innerWidth, window.innerHeight;
            let i = e,
                s = n;
            return function(e) {
                "touchmove" === e.type && e.preventDefault(), e = e || window.event;
                let n = getPos(e),
                    o = n.x,
                    a = n.y,
                    l = getZoom(),
                    c = (o - i) / l,
                    r = (a - s) / l;
                t.style.left = t.offsetLeft + c + "px", t.style.top = t.offsetTop + r + "px", i = o, s = a
            }
        },
        windowResize = function(t) {
            "touchmove" === t.type || t.type;
            var e = t.target;
            if (e.classList.contains("maximized") || e.classList.contains("fullscreen")) return;
            const n = t.target.parentElement.parentElement;
            var i = n.querySelector("appcontents");
            let s = getPos(t),
                o = s.x,
                a = s.y;

            function l(t) {
                "touchmove" === t.type && t.preventDefault(), i.classList.add("resizing");
                let s = getPos(t);
                const l = getZoom(),
                    c = (s.x - o) / l,
                    r = (s.y - a) / l;
                let d = parseFloat(i.style.width) || i.offsetWidth,
                    p = parseFloat(i.style.height) || i.offsetHeight,
                    u = parseFloat(n.style.left) || n.offsetLeft,
                    h = parseFloat(n.style.top) || n.offsetTop;
                switch (e.classList[1]) {
                    case "n":
                        i.style.height = p - r + "px", n.style.top = h + r + "px";
                        break;
                    case "s":
                        i.style.height = p + r + "px";
                        break;
                    case "w":
                        i.style.width = d - c + "px", n.style.left = u + c + "px";
                        break;
                    case "e":
                        i.style.width = d + c + "px";
                        break;
                    case "nw":
                        i.style.width = d - c + "px", n.style.left = u + c + "px", i.style.height = p - r + "px", n.style.top = h + r + "px";
                        break;
                    case "ne":
                        i.style.width = d + c + "px", i.style.height = p - r + "px", n.style.top = h + r + "px";
                        break;
                    case "sw":
                        i.style.width = d - c + "px", n.style.left = u + c + "px", i.style.height = p + r + "px";
                        break;
                    case "se":
                        i.style.width = d + c + "px", i.style.height = p + r + "px"
                }
                const m = n.querySelector("appheader span");
                m && (m.style.maxWidth = i.offsetWidth - 100 + "px"), o = s.x, a = s.y
            }

            function c() {
                i.classList.remove("resizing"), window.removeEventListener("pointermove", l), window.removeEventListener("pointerup", c), window.removeEventListener("touchmove", l), window.removeEventListener("touchend", c), n.dispatchEvent(new Event("wm:windowResized"))
            }
            window.addEventListener("pointermove", l), window.addEventListener("pointerup", c), window.addEventListener("touchmove", l, {
                passive: !1
            }), window.addEventListener("touchend", c)
        },
        onMouseDown = function(t) {
            return function(e) {
                var n = wm._windows[this.dataset.windowId];
                if (n && !n.classList.contains("maximized") && !n.classList.contains("fullscreen") && (wm.focusWindow(n.id), t)) {
                    e = e || window.event;
                    let t = getPos(e),
                        i = t.x,
                        s = t.y,
                        o = elementDrag(n, i, s);
                    document.onpointerup = closeDragElement, document.onpointermove = o, document.ontouchend = closeDragElement, document.ontouchmove = o
                }
            }
        },
        closeDragElement = function() {
            document.onpointerup = null, document.onpointermove = null, document.ontouchend = null, document.ontouchmove = null
        },
        setupApp = function(t) {
            t.dataset.windowId = t.id, wm._windows[t.id] = t, wm.pushWindow(t.id);
            const guardOwnedPrompt = event => {
                const dialog = wm.getOwnedMessage(t.id);
                if (!dialog) return;
                event.preventDefault();
                event.stopImmediatePropagation();
                wm.focusWindow(dialog.id);
            };
            t.addEventListener("pointerdown", guardOwnedPrompt, true);
            t.addEventListener("click", guardOwnedPrompt, true);
            const e = t.querySelector(".iframe-focus-overlay");
            (e || t).onpointerdown = function(n) {
                e && n.stopPropagation(), wm.focusWindow(t.id)
            };
            var n = t.querySelector("appheader");
            n && (n.onpointerdown = function(e) {
                if (e.stopPropagation(), wm.focusWindow(t.id), !t.classList.contains("maximized") && !t.classList.contains("fullscreen")) {
                    e.preventDefault();
                    let n = e.clientX,
                        i = e.clientY;
                    document.onpointerup = closeDragElement, document.onpointermove = elementDrag(t, n, i)
                }
            }), t.querySelectorAll("grabber").forEach(t => {
                t.addEventListener("pointerdown", function(t) {
                    t.stopPropagation(), windowResize(t)
                })
            })
        },
        setupStartButtonAndGlobalClicks = function() {
            let prevSelect, newSelect, prevMenu, newMenu, contextTarget, contextSpawn;
            bindShellShortcut(document);
            document.addEventListener("contextmenu", event => {
                if (!wm.isStartMenuHidden() && !event.target.closest("startmenu, contextmenu.start-context")) wm.closeStartMenu();
            }, true);
            document.addEventListener("click", function(event) {
                const activeDesktop = wm._desktop,
                    startBtn = activeDesktop ? activeDesktop.querySelector("startbtn") : wm._startButton,
                    startMenu = activeDesktop ? activeDesktop.querySelector("startmenu") : wm._startMenu;
                if (startMenu && startBtn)
                    if (startBtn.contains(event.target)) wm.defocusAllWindows(), wm.toggleStartMenu();
                    else if (startMenu.contains(event.target)) {
                    const listEntry = event.target.closest("li:not(.submenuHolder):not(.submenuholder)");
                    if (listEntry) {
                        listEntry.hasAttribute("action") && eval(listEntry.getAttribute("action")), listEntry.classList.contains("new") && listEntry.classList.remove("new");
                        const appName = listEntry.id,
                            appData = listEntry.getAttribute("data");
                        appName && window.apps && apps.load(appName).then(t => {
                            t && t.start(appData)
                        }), wm.closeStartMenu()
                    }
                    const group = event.target.closest("li");
                    if (group?.matches(".submenuHolder, .submenuholder")) activateStartItem(startMenu, group, event);
                } else startMenu.classList.contains("hidden") || wm.closeStartMenu();
                // 桌面与资源管理器自行维护多选；保留控制面板等其他列表的单选。
                const fsIcon = !event.target.closest("scene_iconspace, app.explorer fscontents") && event.target.closest("fsicon"),
                    entryItem = event.target.closest("entry");
                fsIcon || entryItem ? (newSelect && newSelect.classList.remove("selected"), newSelect = fsIcon || entryItem, newSelect.classList.add("selected"), fsIcon && newSelect.querySelector("img") && document.documentElement.style.setProperty("--icon-mask", `url('${newSelect.querySelector("img").src}')`)) : newSelect && event.target.contains(newSelect) && (newSelect.classList.remove("selected"), newSelect = null);
                const appMenuItem = event.target.closest("ul.appmenus > li");
                if (appMenuItem) {
                    const t = appMenuItem.querySelector("ul.submenu");
                    prevMenu && prevMenu !== t && prevMenu.classList.remove("visible"), t ? (t.classList.toggle("visible"), t.style.left = `${appMenuItem.offsetLeft}px`, prevMenu = t.classList.contains("visible") ? t : null) : (prevMenu && prevMenu.classList.remove("visible"), prevMenu = null)
                } else prevMenu && !event.target.closest("ul.submenu") && (prevMenu.classList.remove("visible"), prevMenu = null);
                !contextSpawn || contextSpawn.contains(event.target) || event.target.closest("contextmenu.visible") || (contextSpawn.remove(), contextSpawn = null)
            }, !1), document.addEventListener("contextmenu", function(t) {
                let e = document.querySelector("contextmenu.visible");
                e && e.remove();
                let n = null,
                    i = null,
                    s = null;
                const o = t.target.closest("appheader"),
                    a = t.target.closest("task[data-window-id]"),
                    l = t.target.closest("taskarea"),
                    c = t.target.matches("scene_desktop") || t.target.matches("scene_iconspace");
                if (o) {
                    const t = o.closest("app");
                    t && (s = t.id, i = t.querySelector("appheader > contextmenu"))
                } else if (a) {
                    s = a.dataset.windowId;
                    const t = wm._windows[s];
                    t && (i = t.querySelector("appheader > contextmenu"))
                } else if (l) i = l.querySelector("contextmenu");
                else {
                    if (c) return;
                    i = (wm._desktop && t.target.closest("trayarea") ? wm._desktop.querySelector("trayarea > contextmenu") : null) || (wm._startButton && t.target.closest("startbtn") ? wm._startButton.querySelector("contextmenu") : null)
                }
                if (i) {
                    t.preventDefault(), t.stopPropagation(), n = i.cloneNode(!0), n.classList.add("visible"), s ? n.querySelectorAll("li[onclick]").forEach(t => {
                        const e = t.getAttribute("onclick");
                        if (e) {
                            const n = e.replace(/window\.wm\.(.*?)\(wm\._contextParent\.closest\('app'\)\.id(.*?)\)/g, `this.closest('contextmenu').remove(); window.wm.$1('${s}'$2)`);
                            t.setAttribute("onclick", n)
                        }
                    }) : n.querySelectorAll("li[onclick]").forEach(t => {
                        const e = t.getAttribute("onclick");
                        e && t.setAttribute("onclick", `this.closest('contextmenu').remove(); ${e}`)
                    }), window.explorer && "function" == typeof window.explorer._positionContextMenu ? window.explorer._positionContextMenu(t, n, wm._desktop) : (n.style.left = `${t.clientX}px`, n.style.top = `${t.clientY}px`, document.body.appendChild(n));
                    const e = t => {
                        let n = document.querySelector("contextmenu.visible");
                        n && !n.contains(t.target) && (n.remove(), document.removeEventListener("click", e, !0), document.removeEventListener("contextmenu", e, !0))
                    };
                    setTimeout(() => {
                        document.addEventListener("click", e, !0), document.removeEventListener("contextmenu", e, !0), document.addEventListener("contextmenu", e, !0)
                    }, 0)
                }
            }, !1)
        },
        setupTaskButton = function(t) {
            t.dataset.windowId && (wm._taskButtons[t.dataset.windowId] = t, t.onclick = function(e) {
                if (t.classList.contains("active")) wm.minimizeWindow(this.dataset.windowId);
                else wm.focusWindow(this.dataset.windowId)
            })
        },
        setupTaskbarButtons = function() {
            wm._taskholder && wm._taskholder.querySelectorAll("task").forEach(setupTaskButton)
        };
    const getFileDialogHTMLTemplate = () => {
        const t = window.shell ?._currentUser || "Administrator";
        return `\n        <div style="display: flex; flex-direction: column; height: 100%; font-family: Tahoma, Arial, sans-serif; font-size: 11px; background-color: var(--dialog-bg, #ECE9D8); color: var(--text-color, black);">\n            <div style="padding: 8px 12px; display: flex; align-items: center; border-bottom: 1px solid var(--border-light, #FFF); background-color: var(--dialog-header-bg, #F5F4F0);">\n                <span style="margin-right: 5px;">查找范围：</span>\n                <div class="file-dialog-path-combobox" style="flex-grow: 1; display: flex; align-items: center; border: 1px solid var(--input-border-color, #7F9DB9); background-color: white; padding: 1px 2px; height: 21px;">\n                    <img class="file-dialog-path-icon" src="res/icons/tray/mycomputer.png" style="width: 16px; height: 16px; margin-right: 4px;">\n                    <span class="file-dialog-path-text" style="flex-grow: 1; white-space: nowrap; overflow: hidden; text-overflow: ellipsis;">我的电脑</span>\n                </div>\n                <button class="file-dialog-up" title="向上一级" style="margin-left: 6px; width: 23px; height: 21px; border: 1px solid var(--button-border, #003C74); background-color: var(--button-bg, #ECE9D8); padding: 0;"><img src="res/ui/nav/up.png" style="width:16px; height:16px;"></button>\n            </div>\n            <div style="display: flex; flex-grow: 1; overflow: hidden; border-top: 1px solid var(--border-dark, #808080);">\n                <div class="file-dialog-places-bar" style="width: 120px; background-color: var(--places-bar-bg, #EBF3FD); border-right: 1px solid var(--border-dark, #808080); padding-top: 10px; overflow-y: auto;">\n                    <div class="place-item" data-path-target="C:/Documents and Settings/${t}/Desktop" style="padding: 5px 8px; display:flex; align-items:center; cursor:var(--xp-cursor-default, default);"><img src="res/icons/tray/desktop.png" style="width:32px; height:32px; margin-right:8px;"><span>桌面</span></div>\n                    <div class="place-item" data-path-target="C:/Documents and Settings/${t}/我的文档" style="padding: 5px 8px; display:flex; align-items:center; cursor:var(--xp-cursor-default, default);"><img src="res/icons/tray/mydocuments.png" style="width:32px; height:32px; margin-right:8px;"><span>我的文档</span></div>\n                    <div class="place-item" data-path-target="" style="padding: 5px 8px; display:flex; align-items:center; cursor:var(--xp-cursor-default, default);"><img src="res/icons/tray/mycomputer.png" style="width:32px; height:32px; margin-right:8px;"><span>我的电脑</span></div>\n                </div>\n                <div class="file-dialog-item-view" style="flex-grow: 1; background-color: white; overflow-y: auto; padding: 5px; border: 1px inset var(--input-inset-border, #808080);">\n                </div>\n            </div>\n            <div style="padding: 8px 12px; border-top: 1px solid var(--border-light, #FFF); background-color: var(--dialog-header-bg, #F5F4F0);">\n                <div style="display: flex; align-items: center; margin-bottom: 5px;">\n                    <span style="width: 70px; text-align: right; margin-right: 5px;">文件名：</span>\n                    <input type="text" class="file-dialog-filename-input" style="flex-grow: 1; height: 21px; border: 1px solid var(--input-border-color, #7F9DB9); padding: 1px 2px;">\n                </div>\n                <div style="display: flex; align-items: center;">\n                    <span style="width: 70px; text-align: right; margin-right: 5px;">文件类型：</span>\n                    <select class="file-dialog-type-filter" style="flex-grow: 1; height: 21px; width: 100px; border: 1px solid var(--input-border-color, #7F9DB9); background-color: white;">\n                        <option value="*.*">所有文件 (*.*)</option>\n                    </select>\n                </div>\n            </div>\n            <div style="padding: 8px 12px; text-align: right; border-top: 1px solid var(--border-dark, #808080); background-color: var(--dialog-header-bg, #F5F4F0);">\n                <winbutton class="file-dialog-action-btn default" style="min-width: 75px; height: 23px; margin-left: 6px;"><btnopt>打开</btnopt></winbutton>\n                <winbutton class="file-dialog-cancel-btn" style="min-width: 75px; height: 23px; margin-left: 6px;"><btnopt>取消</btnopt></winbutton>\n            </div>\n        </div>\n    `
    };
    const shownDesktops = new WeakMap();
    const minimizing = new WeakMap();
    function stopMinimize(win) {
        if (!minimizing.has(win)) return;
        clearTimeout(minimizing.get(win));
        minimizing.delete(win);
        win.querySelector("appanimator")?.classList.remove("animating");
    }

    // 最小化动画尚未播完时，该窗口也已退出前台。不能重新激活它或其他用户的窗口。
    function focusNextWindow() {
        for (let i = wm._windowStack.length - 1; i >= 0; i--) {
            const win = wm._windows[wm._windowStack[i]];
            if (!win || !wm._desktop?.contains(win) || win.classList.contains("minimized") || minimizing.has(win)) continue;
            wm.focusWindow(win.id);
            return;
        }
    }
    window.wm = {
        primaryModifier,
        isDeleteKey,
        _windows: {},
        _windowStack: [],
        _windowspace: null,
        _windowTemplate: null,
        _windowOffsetX: 25,
        _windowOffsetY: 25,
        _windowOffsetIndex: 25,
        _startButton: null,
        _startMenu: null,
        _contextParent: null,
        _taskButtons: {},
        _taskholder: null,
        _usedPIDs: ["0"],
        _logon: null,
        _overlay: null,
        _desktopHolder: null,
        _desktop: null,
        _fakePointer: null,
        fitSubmenu,
        headingToSubmenu,
        setup: function() {
            if (!document.getElementById("wm-dialog-fix-style")) {
                const t = document.createElement("style");
                t.id = "wm-dialog-fix-style", t.textContent = "\n            app.dialogbox appcontents {\n                overflow-y: auto;\n            }\n        ", document.head.appendChild(t)
            }
            this._windowTemplate = shell.windowTemplate, this._logon = document.querySelector("scene_logon"), this._overlay = document.querySelector("scene_overlay"), this._desktopHolder = document.querySelector("scene_holder"), this._desktop = document.querySelector("scene_desktop[data-env='system']"), this._desktop && (this._windowspace = this._desktop.querySelector("scene_windowspace"), this._taskholder = this._desktop.querySelector("taskarea"), this._startButton = this._desktop.querySelector("startbtn"), this._startMenu = this._desktop.querySelector("startmenu")), this._fakePointer = document.querySelector("fakepointer"), document.querySelectorAll("app").forEach(setupApp), setupStartButtonAndGlobalClicks(), setupTaskbarButtons(), window.addEventListener("resize", () => this.recoverWindowPositions())
        },
        createNewWindow: function(t, e, n = {}) {
            let i = document.createElement("app");
            i.innerHTML = this._windowTemplate;
            let s = String(Math.floor(9e4 * Math.random()) + 1e4);
            for (; this._usedPIDs.includes(s);) s = String(Math.floor(9e4 * Math.random()) + 1e4);
            this._usedPIDs.push(s), i.id = `${t}-${s}`, t.split(" ").forEach(t => {
                t && i.classList.add(t)
            }), n.parent && i.setAttribute("parent", n.parent);
            if (n.messageDialog) {
                i.classList.add("wm-message-dialog");
                // 消息框没有内嵌页面；失焦后也不能覆盖按钮的点击区域。
                i.querySelector(".iframe-focus-overlay")?.remove();
            }
            const o = i.querySelector("appcontents");
            e instanceof Node ? o.appendChild(e) : o.innerHTML = e;
            const a = this._windowspace || this._desktop ?.querySelector("scene_windowspace");
            if (a && a.appendChild(i), setupApp(i), !n.noTaskbarButton) {
                var l = document.createElement("task");
                l.dataset.windowId = i.id;
                const t = i.querySelector("appheader");
                t && (l.innerHTML = t.innerHTML);
                const e = this._taskholder || this._desktop ?.querySelector("taskarea");
                e && e.appendChild(l), setupTaskButton(l)
            }
            return e.querySelector && e.querySelector("tab_ui") && this.setupTabs(i.id), e.querySelectorAll && e.querySelectorAll("wincheckbox").forEach(t => {
                let e = t.parentElement.querySelector("input");
                t.parentElement.addEventListener("click", t => {
                    e && !e.disabled && (e.checked = !e.checked)
                })
            }), this.focusWindow(i.id), i.id
        },
        _currentFileDialogState: {
            promiseResolve: null,
            promiseReject: null,
            currentPath: "",
            dialogHWnd: null,
            mode: "open",
            selectedFileNode: null,
            itemClickHandler: null,
            itemDblClickHandler: null,
            currentFilterExtensions: ["*"]
        },
        async _renderFileDialogItems(t, e) {
            const n = t.querySelector(".file-dialog-item-view"),
                i = t.querySelector(".file-dialog-path-text"),
                s = t.querySelector(".file-dialog-path-icon");
            if (n.innerHTML = "", this._currentFileDialogState.selectedFileNode = null, t.querySelector(".file-dialog-filename-input").value = "", "" === e || "my computer" === e.toLowerCase()) {
                i.textContent = "我的电脑", s.src = "res/icons/tray/mycomputer.png";
                let e = ["C", "D"];
                "true" === localStorage.getItem("addCdGoodies") && e.push("E");
                for (const i of e) {
                    let e = `本地磁盘 (${i}:)`,
                        s = "drive.png";
                    "E" === i && (e = `CD 驱动器 (${i}:)`, s = "cddrive.png");
                    const o = {
                        id: `${i}:/`,
                        name: e,
                        type: "folder",
                        metadata: {
                            icon: s
                        }
                    };
                    await this._addNodeToFileDialogView(t, o, n)
                }
                return
            }
            i.textContent = e, s.src = "res/icons/tray/folder.png";
            try {
                const i = await dm.list(e),
                    s = this._currentFileDialogState.currentFilterExtensions,
                    o = i.filter(t => {
                        if (t.name.toLowerCase().endsWith(".lnk")) return !1;
                        if ("folder" === t.type) return !0;
                        if (s.includes("*") || s.includes("*.*")) return !0;
                        const e = t.name.includes(".") ? t.name.split(".").pop().toLowerCase() : "";
                        return s.includes(e)
                    }).sort((t, e) => "folder" === t.type && "folder" !== e.type ? -1 : "folder" !== t.type && "folder" === e.type ? 1 : t.name.toLowerCase().localeCompare(e.name.toLowerCase()));
                for (const e of o) await this._addNodeToFileDialogView(t, e, n)
            } catch (t) {
                n.textContent = `加载出错：${t.message}`
            }
        },
        async _addNodeToFileDialogView(t, e, n) {
            const i = document.createElement("div");
            i.style.cssText = "padding: 3px 5px; display: flex; align-items: center; cursor: var(--xp-cursor-default, default); margin-bottom: 1px; user-select:none;", i.dataset.nodeId = e.id, i.dataset.nodeType = e.type, i.dataset.nodeName = e.name;
            const s = await window.ExplorerWindow.determineIconName(e),
                o = s.isVfsObjectUrl ? s.src : s.src.replace("res/icons/", "res/icons/tray/");
            i.innerHTML = `<img src="${o}" onerror="this.onerror=null;this.src='${s.src}';this.onerror=function(){this.onerror=null;this.src='res/icons/tray/default.png'}" style="width:16px; height:16px; margin-right:5px; pointer-events:none;"><span>${e.name}</span>`, i.addEventListener("click", () => {
                n.querySelectorAll(".selected-file-dialog-item").forEach(t => {
                    t.classList.remove("selected-file-dialog-item"), t.style.backgroundColor = "", t.style.color = ""
                }), i.classList.add("selected-file-dialog-item"), i.style.backgroundColor = "var(--selected-bg, #316AC5)", i.style.color = "var(--selected-text, white)", this._currentFileDialogState.selectedFileNode = e, "file" === e.type ? t.querySelector(".file-dialog-filename-input").value = e.name : t.querySelector(".file-dialog-filename-input").value = ""
            }), i.addEventListener("dblclick", () => {
                "folder" === e.type ? (this._currentFileDialogState.currentPath = e.id, this._renderFileDialogItems(t, e.id)) : "open" === this._currentFileDialogState.mode && (this._currentFileDialogState.selectedFileNode = e, t.querySelector(".file-dialog-action-btn").click())
            }), n.appendChild(i)
        },
        _setupFileDialogEventListeners(t, e, n) {
            const i = this._currentFileDialogState;
            t.addEventListener("wm:windowClosed", () => i.promiseResolve(null), { once: true });
            t.querySelector(".file-dialog-cancel-btn").onclick = () => {
                i.promiseResolve(null), wm.closeWindow(e)
            }, t.querySelector(".file-dialog-up").onclick = () => {
                i.currentPath && "C:/" !== i.currentPath && "D:/" !== i.currentPath && "E:/" !== i.currentPath && "" !== i.currentPath && "my computer" !== i.currentPath.toLowerCase() ? (i.currentPath = dm.dirname(i.currentPath), this._renderFileDialogItems(t, i.currentPath)) : "" !== i.currentPath && "my computer" !== i.currentPath.toLowerCase() && (i.currentPath = "", this._renderFileDialogItems(t, ""))
            }, t.querySelectorAll(".place-item").forEach(e => {
                e.onclick = () => {
                    const n = e.dataset.pathTarget,
                        s = window.shell ?._currentUser || "Administrator",
                        o = n.replace("${shell._currentUser}", s);
                    i.currentPath = o, this._renderFileDialogItems(t, i.currentPath)
                }
            });
            const s = t.querySelector(".file-dialog-filename-input"),
                o = t.querySelector(".file-dialog-action-btn"),
                a = t.querySelector(".file-dialog-type-filter");
            o.onclick = async () => {
                if ("open" === i.mode)
                    if (i.selectedFileNode && "file" === i.selectedFileNode.type) i.promiseResolve(i.selectedFileNode.id), wm.closeWindow(e);
                    else if (i.selectedFileNode && "folder" === i.selectedFileNode.type) i.currentPath = i.selectedFileNode.id, this._renderFileDialogItems(t, i.currentPath);
                else if (s.value.trim()) {
                    const o = dm._normalizeAndSplitPath(i.currentPath || n.initialPath || "C:/").drive,
                        a = dm.join(i.currentPath || `${o}:/`, s.value.trim()),
                        l = await dm.open(a);
                    l && "file" === l.type ? (i.promiseResolve(l.id), wm.closeWindow(e)) : l && "folder" === l.type ? (i.currentPath = l.id, this._renderFileDialogItems(t, i.currentPath)) : xpAlert(`找不到文件：${s.value.trim()}`, "打开", "error")
                } else xpAlert("请选择一个文件。", "打开", "warning");
                else if ("save" === i.mode) {
                    let t = s.value.trim();
                    if (!t) return void xpAlert("请输入文件名。", "另存为", "warning");
                    if (t.match(/[\\\/:\*\?"<>\|]/g)) return void xpAlert("文件名包含无效字符。", "另存为", "error");
                    const o = a.value.split(",")[0].trim();
                    if ("*" !== o && "*.*" !== o && !t.toLowerCase().endsWith(`.${o}`)) {
                        const e = t.match(/\.([a-zA-Z0-9]+)$/);
                        e && n.filters.some(t => t.extensions.includes(e[1].toLowerCase())) || (t += `.${o}`)
                    }
                    const l = dm._normalizeAndSplitPath(i.currentPath || n.initialPath || "C:/").drive,
                        c = dm.join(i.currentPath || `${l}:/`, t);
                    await dm.open(c) ? dialogHandler.spawnDialog({
                        title: "确认另存为",
                        text: `"${t}" 已存在。\n是否要替换它？`,
                        icon: "warning",
                        parentHWnd: e,
                        buttons: [
                            ["是", t => {
                                wm.closeWindow(t.target.closest("app").id), i.promiseResolve(c), wm.closeWindow(e)
                            }],
                            ["否", t => wm.closeWindow(t.target.closest("app").id)]
                        ]
                    }) : (i.promiseResolve(c), wm.closeWindow(e))
                }
            }, s.addEventListener("keypress", t => {
                "Enter" === t.key && o.click()
            }), a.innerHTML = "", (n.filters || [{
                name: "所有文件",
                extensions: ["*.*"]
            }]).forEach(t => {
                const e = document.createElement("option");
                e.value = t.extensions.join(","), e.textContent = `${t.name} (${t.extensions.map(t=>"*"===t||"*.*"===t?t:`*.${t}`).join("; ")})`, a.appendChild(e)
            }), i.currentFilterExtensions = (a.value || "*.*").split(",").map(t => t.trim().toLowerCase()), a.onchange = () => {
                i.currentFilterExtensions = (a.value || "*.*").split(",").map(t => t.trim().toLowerCase()), this._renderFileDialogItems(t, i.currentPath)
            }
        },
        openFileDialog: function(t = {}) {
            return new Promise(async (e, n) => {
                await dm.ready();
                const i = document.createElement("div");
                i.innerHTML = getFileDialogHTMLTemplate(), i.style.height = "100%", i.style.width = "100%";
                const s = t.title || "打开",
                    o = this.createNewWindow("fileDialog", i, {
                        skipIteratedPosition: !0,
                        noTaskbarButton: !0
                    });
                this.setCaption(o, s), this.setSize(o, 520, 360), this.setDialog(o), this.setIcon(o, "folder.png");
                const a = this._windows[o];
                a.style.left = "calc(50% - 260px)", a.style.top = "calc(50% - 180px)";
                const l = `C:/Documents and Settings/${window.shell?._currentUser||"Administrator"}/我的文档`;
                this._currentFileDialogState = {
                    promiseResolve: e,
                    promiseReject: n,
                    currentPath: t.initialPath || l,
                    dialogHWnd: o,
                    mode: "open",
                    selectedFileNode: null,
                    currentFilterExtensions: t.filters && t.filters[0] ? t.filters[0].extensions : ["*.*"]
                }, a.querySelector(".file-dialog-action-btn btnopt").textContent = "打开", this._renderFileDialogItems(a, this._currentFileDialogState.currentPath), t.defaultName && (a.querySelector(".file-dialog-filename-input").value = t.defaultName), this._setupFileDialogEventListeners(a, o, t), this.focusWindow(o)
            })
        },
        saveFileDialog: function(t = {}) {
            return new Promise(async (e, n) => {
                await dm.ready();
                const i = document.createElement("div");
                i.innerHTML = getFileDialogHTMLTemplate(), i.style.height = "100%", i.style.width = "100%";
                const s = t.title || "另存为",
                    o = this.createNewWindow("fileDialog", i, {
                        skipIteratedPosition: !0,
                        noTaskbarButton: !0
                    });
                this.setCaption(o, s), this.setSize(o, 520, 360), this.setDialog(o), this.setIcon(o, "floppy.png");
                const a = this._windows[o];
                a.style.left = "calc(50% - 260px)", a.style.top = "calc(50% - 180px)";
                const l = `C:/Documents and Settings/${window.shell?._currentUser||"Administrator"}/我的文档`;
                this._currentFileDialogState = {
                    promiseResolve: e,
                    promiseReject: n,
                    currentPath: t.initialPath || l,
                    dialogHWnd: o,
                    mode: "save",
                    selectedFileNode: null,
                    currentFilterExtensions: t.filters && t.filters[0] ? t.filters[0].extensions : ["*.*"]
                }, a.querySelector(".file-dialog-action-btn btnopt").textContent = "保存", this._renderFileDialogItems(a, this._currentFileDialogState.currentPath), t.defaultName && (a.querySelector(".file-dialog-filename-input").value = t.defaultName), this._setupFileDialogEventListeners(a, o, t), this.focusWindow(o)
            })
        },
        setupTabs: function(t) {
            this._windows[t] ?.querySelector("tab_ui") && this._windows[t].querySelector("tabholder").querySelectorAll("li").forEach(e => {
                e.addEventListener("click", n => {
                    this.changeTab(t, e.id)
                })
            })
        },
        changeTab: function(t, e) {
            if (!this._windows[t] ?.querySelector("tab_ui") ?.querySelector(`#tab_${e}`)) return;
            let n = this._windows[t].querySelector("tabholder").querySelectorAll("li"),
                i = this._windows[t].querySelector("tab_ui").querySelectorAll("tabcontent");
            n.forEach(t => {
                t.classList.remove("selected")
            }), i.forEach(t => {
                t.classList.remove("selected")
            }), this._windows[t].querySelector("tab_ui").querySelector(`li#${e}`).classList.add("selected"), this._windows[t].querySelector("tab_ui").querySelector(`#tab_${e}`).classList.add("selected")
        },
        setupInputs: function(t) {
            if (!this._windows[t]) return;
            let e = this._windows[t].querySelectorAll("[data-storage]");
            e.forEach(t => {
                t.addEventListener("click", e => {
                    const n = t.querySelector("input[type='checkbox']");
                    n && !n.disabled && (n.checked = !n.checked), t.setAttribute("checked", n.checked ? "checked" : "")
                });
                const e = t.getAttribute("data-storage"),
                    n = `${shell._currentUser}.${e}`,
                    i = t.querySelector("input[type='checkbox']");
                if (i) {
                    const s = localStorage.getItem(e),
                        o = localStorage.getItem(n);
                    "true" === s || "true" === o ? (i.checked = !0, t.setAttribute("data-enabled", "true")) : (i.checked = !1, t.setAttribute("data-enabled", "false"))
                }
            });
            const n = this._windows[t].querySelector("[data-storage-apply]");
            n && n.addEventListener("click", t => {
                e.forEach(t => {
                    let e = t.querySelector("input[type='checkbox']").checked ? "true" : "false";
                    const n = t.getAttribute("data-storage");
                    t.getAttribute("systemwide") ? (localStorage.setItem(n, e), shell.handleToggle(n, e)) : (localStorage.setItem(`${shell._currentUser}.${n}`, e), shell.handleToggle(n, e))
                })
            })
        },
        // 标题栏和任务栏的关闭命令允许应用转入托盘。结束进程、注销和关机仍直接销毁窗口。
        requestCloseWindow: function(id) {
            const win = this._windows[id];
            if (win?.dispatchEvent(new Event("wm:closeRequested", { cancelable: true }))) this.closeWindow(id);
        },
        hideToTray: function(id) {
            const win = this._windows[id], task = this._taskButtons[id];
            if (!win || !task || !this._desktop?.contains(win)) return false;
            const owned = this.getOwnedMessage(id);
            if (owned) {
                this.focusWindow(owned.id);
                return true;
            }
            stopMinimize(win);
            const active = !win.classList.contains("inactive");
            win.classList.add("tray-resident", "minimized", "inactive");
            task.classList.remove("active");
            task.classList.add("minimized", "inactive");
            task.style.display = "none";
            if (win.contains(document.activeElement)) document.activeElement.blur();
            if (active) focusNextWindow();
            return true;
        },
        minimizeWindow: function(t) {
            const win = this._windows[t], task = this._taskButtons[t];
            if (!win || !task || !this._desktop || win.matches(".minimized") || minimizing.has(win)) return;
            const owned = this.getOwnedMessage(t);
            if (owned) return this.focusWindow(owned.id);
            let e = this._desktop.getBoundingClientRect(),
                n = this._windows[t].querySelector("appanimator"),
                i = document.querySelector(":root"),
                s = this._windows[t].getBoundingClientRect();
            i.style.setProperty("--srcWidth", s.width - 2 * parseInt(getComputedStyle(this._windows[t]).paddingLeft) + "px"), i.style.setProperty("--srcTop", s.top - e.top + "px"), i.style.setProperty("--srcLeft", s.left - e.left + "px");
            let o = this._taskButtons[t].getBoundingClientRect();
            i.style.setProperty("--destWidth", `${o.width}px`), i.style.setProperty("--destTop", o.top - e.top + "px"), i.style.setProperty("--destLeft", o.left - e.left + "px");
            const active = task.classList.contains("active");
            task.classList.remove("active");
            task.classList.add("inactive", "minimized");
            win.classList.add("inactive");
            n?.classList.add("animating");
            minimizing.set(win, setTimeout(() => {
                win.classList.add("minimized");
                stopMinimize(win);
            }, 250));
            if (active) focusNextWindow();
        },
        minimizeAllWindows: function() {
            // 显示桌面与快速启动共用快照。只恢复本次收起的窗口，不打扰已最小化的窗口。
            const desktop = this._desktop;
            if (!isActiveDesktop(desktop)) return;
            const visible = this._windowStack.map(id => this._windows[id]).filter(win =>
                win && desktop.contains(win) && !win.matches(".minimized") &&
                !this._taskButtons[win.id]?.classList.contains("minimized") && win.getClientRects().length);
            // 无任务按钮的对话框及其所有者不能被单独藏到桌面后面。
            if (visible.some(win => !this._taskButtons[win.id] || win.matches(".wm-message-dialog"))) return;
            if (visible.length) {
                const active = visible.find(win => !win.classList.contains("inactive"));
                shownDesktops.set(desktop, { windows: visible, active, focus: document.activeElement });
                this.defocusAllWindows();
                for (const win of visible) {
                    const task = this._taskButtons[win.id];
                    win.classList.add("minimized", "inactive");
                    task.classList.remove("active");
                    task.classList.add("minimized", "inactive");
                }
                if (active?.contains(document.activeElement)) document.activeElement.blur();
                return;
            }
            const saved = shownDesktops.get(desktop);
            if (!saved) return;
            shownDesktops.delete(desktop);
            const restored = saved.windows.filter(win => desktop.contains(win) && this._taskButtons[win.id] &&
                !win.classList.contains("tray-resident"));
            for (const win of restored) {
                win.classList.remove("minimized");
                this._taskButtons[win.id].classList.remove("minimized", "inactive");
            }
            const active = restored.includes(saved.active) ? saved.active : restored.at(-1);
            if (!active) return;
            this.focusWindow(active.id);
            if (active.contains(saved.focus)) saved.focus.focus({ preventScroll: true });
        },
        toggleMaximizeWindow: function(t) {
            const e = this._windows[t];
            if (!e || e.classList.contains("noresize") || e.classList.contains("dialogbox")) return;
            const owned = this.getOwnedMessage(t);
            if (owned) return this.focusWindow(owned.id);
            if (e.classList.contains("inactive")) this.focusWindow(t);
            const n = e.querySelector("appanimator"),
                i = document.querySelector(":root"),
                s = this._desktop.getBoundingClientRect();
            if (e.classList.contains("maximized")) i.style.setProperty("--srcWidth", "100%"), i.style.setProperty("--srcTop", "0px"), i.style.setProperty("--srcLeft", "0px"), i.style.setProperty("--destWidth", `${e.getAttribute("oldWidth")}px`), i.style.setProperty("--destTop", parseFloat(e.getAttribute("oldTop")) - s.top + "px"), i.style.setProperty("--destLeft", parseFloat(e.getAttribute("oldLeft")) - s.left + "px"), n && n.classList.add("animating"), setTimeout(() => {
                e.classList.remove("maximized"), n && n.classList.remove("animating")
            }, 250);
            else {
                const t = e.getBoundingClientRect();
                e.setAttribute("oldWidth", "" + (t.width - 2 * parseInt(getComputedStyle(e).paddingLeft))), e.setAttribute("oldTop", `${t.top}`), e.setAttribute("oldLeft", `${t.left}`), i.style.setProperty("--srcWidth", t.width - 2 * parseInt(getComputedStyle(e).paddingLeft) + "px"), i.style.setProperty("--srcTop", t.top - s.top + "px"), i.style.setProperty("--srcLeft", t.left - s.left + "px"), i.style.setProperty("--destWidth", "100%"), i.style.setProperty("--destTop", "0px"), i.style.setProperty("--destLeft", "0px"), n && n.classList.add("animating"), setTimeout(() => {
                    e.classList.add("maximized"), n && n.classList.remove("animating")
                }, 250)
            }
        },
        closeWindow: function(t) {
            shell.playSystemSound("ding");
            const e = this._windows[t];
            if (!e) return;
            stopMinimize(e);
            e.dispatchEvent(new CustomEvent("wm:windowClosed", {
                bubbles: !1,
                cancelable: !1
            }));
            // 切换用户时活动桌面已经改变，子窗口仍属于原桌面。
            e.closest("scene_desktop")?.querySelectorAll(`app[parent='${t}']`).forEach(t => this.closeWindow(t.id));
            e.remove(), delete this._windows[t], this._windowStack = this._windowStack.filter(e => e !== t), this._taskButtons[t] && (this._taskButtons[t].remove(), delete this._taskButtons[t]);
            focusNextWindow()
        },
        setDialog: function(t) {
            this._windows[t] && (this._windows[t].classList.add("dialogbox"), this._taskButtons[t] && this._taskButtons[t].classList.add("dialogbox"))
        },
        setIFrameApp: function(t) {
            this._windows[t] && this._windows[t].classList.add("iframeapp")
        },
        setSize: function(t, e, n) {
            const i = this._windows[t];
            if (!i) return;
            const s = i.querySelector("appcontents");
            if (!s) return;
            let o = n;
            const a = !i.hasAttribute("sized");
            if (a && window.innerHeight < 650 && this._desktop && this._taskholder && this._taskholder.parentElement) {
                const t = this._desktop.clientHeight - this._taskholder.parentElement.offsetHeight - 30;
                "auto" !== String(o).toLowerCase() && parseFloat(o) > t && (o = t)
            }
            if ("auto" === String(e).toLowerCase()) s.style.width = "auto";
            else {
                if ("fullscreen" === String(e).toLowerCase()) return void i.classList.add("fullscreen");
                s.style.width = `${parseFloat(e)}px`
            }
            "auto" === String(o).toLowerCase() ? s.style.height = "auto" : s.style.height = `${parseFloat(o)}px`, a && (i.classList.contains("fullscreen") || this.setIteratedPosition(t), i.setAttribute("sized", "true"));
            const l = s.getBoundingClientRect(),
                c = i.querySelector("appheader span");
            c && (c.style.maxWidth = l.width - 100 + "px"), i.dispatchEvent(new Event("wm:windowResized"))
        },
        setPosition: function(t, e, n) {
            const i = this._windows[t];
            i && (i.style.left = e + "px", i.style.top = n + "px")
        },
        setIteratedPosition: function(t) {
            const e = this._windows[t];
            if (!e || !this._desktop || !this._taskholder) return;
            const n = this._desktop.getBoundingClientRect(),
                i = e.getBoundingClientRect(),
                s = this._taskholder.getBoundingClientRect();
            (i.height + s.height + this._windowOffsetY > n.height || this._windowOffsetY >= n.height / 2) && (this._windowOffsetY = this._windowOffsetIndex), (i.width + this._windowOffsetX > n.width || this._windowOffsetX >= n.width / 2) && (this._windowOffsetX = this._windowOffsetIndex), this.setPosition(t, this._windowOffsetX, this._windowOffsetY), this._windowOffsetX += this._windowOffsetIndex, this._windowOffsetY += this._windowOffsetIndex
        },
        cascadeWindows: function() {
            if (!this._windowspace) return;
            let t = this._windowspace.querySelectorAll("app:not(.dialogbox)");
            this._windowOffsetX = this._windowOffsetIndex, this._windowOffsetY = this._windowOffsetIndex, t.forEach(t => {
                t.classList.contains("minimized") || this.setIteratedPosition(t.id)
            })
        },
        recoverWindowPositions: function() {
            if (!this._desktop || !this._taskholder) return;
            const t = this._desktop.getBoundingClientRect(),
                e = this._taskholder.getBoundingClientRect();
            this._windowStack.forEach(n => {
                const i = this._windows[n];
                if (!i) return;
                const s = i.getBoundingClientRect();
                let o = parseFloat(i.style.top),
                    a = parseFloat(i.style.left);
                s.top + s.height > t.height - e.height && (o = s.height > t.height - e.height ? 0 : t.height - e.height - s.height), s.top < 0 && (o = 0), s.left + s.width > t.width && (a = s.width > t.width ? 0 : t.width - s.width), s.left < 0 && (a = 0), i.style.top = `${o}px`, i.style.left = `${a}px`
            })
        },
        setNoResize: function(t) {
            this._windows[t] && this._windows[t].classList.add("noresize")
        },
        setNoClose: function(t) {
            this._windows[t] && this._windows[t].classList.add("noclose")
        },
        setIcon: async function(t, e) {
            const n = this._windows[t];
            if (!n) return;
            const i = n.querySelector("appheader"),
                s = n.querySelector("appanimator");
            let o = "";
            const isVfs = "string" == typeof e && /^[A-Z]:\//i.test(e);
            o = isVfs ? dm.getVfsUrl(e) : e ? "res/icons/tray/" + e + `?v=${window.CURRENT_APP_VERSION}` : `res/icons/tray/defaultapp.png?v=${window.CURRENT_APP_VERSION}`;
            const applyIcon = img => {
                if (!img) return;
                img.onerror = isVfs ? null : function() {
                    if (this.src.includes("/tray/")) this.src = this.src.replace("/tray/", "/");
                    else { this.onerror = null; this.src = `res/icons/tray/defaultapp.png?v=${window.CURRENT_APP_VERSION}`; }
                };
                img.src = o;
            };
            if (applyIcon(i && i.querySelector("img")), applyIcon(s && s.querySelector("img")), this._taskButtons[t] && i) {
                const e = this._taskButtons[t].querySelector("img");
                applyIcon(e);
                const n = this._taskButtons[t].querySelector("span"),
                    s = i.querySelector("span");
                n && s && (n.textContent = s.textContent)
            }
        },
        removeIcon: function(t) {
            const e = this._windows[t];
            if (!e) return;
            const n = e.querySelector("appheader"),
                i = e.querySelector("appanimator");
            n && n.querySelector("img") && n.querySelector("img").remove(), i && i.querySelector("img") && i.querySelector("img").remove(), this._taskButtons[t] && n && (this._taskButtons[t].innerHTML = n.innerHTML)
        },
        setCaption: function(t, e) {
            const n = this._windows[t];
            if (!n) return;
            const i = n.querySelector("appheader"),
                s = n.querySelector("appanimator");
            if (i && i.querySelector("span") && (i.querySelector("span").textContent = e), s && s.querySelector("span") && (s.querySelector("span").textContent = e), this._taskButtons[t] && i) {
                const n = this._taskButtons[t].querySelector("span");
                n && (n.textContent = e)
            }
        },
        getOwnedMessage: function(id) {
            for (let index = this._windowStack.length - 1; index >= 0; index--) {
                const win = this._windows[this._windowStack[index]];
                if (win && win.getAttribute("parent") === id && win.matches(".wm-message-dialog:not(.minimized)")) return win;
            }
            return null
        },
        windowLayer: function(win, index) {
            // 提示框始终绘制在普通窗口之上；同一层仍遵循窗口顺序。
            return String(index + (win.classList.contains("wm-message-dialog") ? 10000000 : 0))
        },
        pushWindow: function(t) {
            const win = this._windows[t];
            if (win) win.style.zIndex = this.windowLayer(win, this._windowStack.push(t))
        },
        focusWindow: function(t) {
            const e = this._windows[t];
            if (!e || !this._windowStack.includes(t)) return;
            if (e.classList.contains("tray-resident")) {
                if (!this._desktop?.contains(e)) return;
                e.classList.remove("tray-resident", "minimized");
                this._taskButtons[t]?.style.removeProperty("display");
                this._taskButtons[t]?.classList.remove("minimized");
            }
            const owned = this.getOwnedMessage(t);
            if (owned) return this.focusWindow(owned.id);
            // 动画结束前再次点击任务栏时撤销旧回调，避免把刚恢复的前台窗口再藏起来。
            stopMinimize(e);
            this._windowStack.splice(this._windowStack.indexOf(t), 1);
            this._windowStack.push(t);
            this._windowStack.forEach((id, index) => {
                const win = this._windows[id];
                if (!win) return;
                win.style.zIndex = this.windowLayer(win, index + 1);
                // 目标不需要经历 inactive → active；避免 WebKit 对整个 iframe 及内容反复重排。
                if (win === e || win.classList.contains("inactive")) return;
                const overlay = win.querySelector(".iframe-focus-overlay");
                if (overlay) overlay.style.display = "block";
                win.classList.add("inactive");
                this._taskButtons[id]?.classList.remove("active");
            });
            e.classList.remove("inactive");
            const i = e.querySelector(".iframe-focus-overlay");
            i && (i.style.display = "none");
            const s = this._taskButtons[t];
            s?.classList.remove("minimized", "inactive");
            s?.classList.add("active");
            if (s && e.classList.contains("minimized")) {
                e.classList.remove("minimized");
                const t = e.querySelector("appanimator"),
                    n = document.querySelector(":root"),
                    i = s.getBoundingClientRect(),
                    o = this._desktop.getBoundingClientRect();
                n.style.setProperty("--srcWidth", `${i.width}px`), n.style.setProperty("--srcTop", i.top - o.top + "px"), n.style.setProperty("--srcLeft", i.left - o.left + "px");
                const a = e.getAttribute("oldWidth") || e.style.width || e.getBoundingClientRect().width,
                    l = e.getAttribute("oldTop") || e.style.top || e.getBoundingClientRect().top - o.top,
                    c = e.getAttribute("oldLeft") || e.style.left || e.getBoundingClientRect().left - o.left;
                // 历史属性为纯数字字符串，内联样式带单位，DOMRect 则直接返回数字。
                const length = value => Number.isFinite(Number(value)) ? `${value}px` : value;
                n.style.setProperty("--destWidth", length(a));
                n.style.setProperty("--destTop", length(l));
                n.style.setProperty("--destLeft", length(c));
                t && (t.classList.add("animating"), setTimeout(() => t.classList.remove("animating"), 250))
            }
            // 显示属性和邮件正文的 iframe 仅供预览，不应自动抢走外层控件的焦点。
            const o = !e.classList.contains("desk-cpl") && e.querySelector("iframe:not([data-passive-preview])");
            o && o.contentWindow && setTimeout(() => {
                // 调度后窗口可能已关闭或切到后台，不再聚焦已分离的 iframe。
                if (o.isConnected && !e.matches(".inactive, .minimized")) o.contentWindow?.focus()
            }, 0)
        },
        defocusAllWindows: function() {
            const t = this._windowStack[this._windowStack.length - 1];
            if (t && this._windows[t]) {
                const e = this._windows[t];
                e.classList.add("inactive");
                const n = e.querySelector(".iframe-focus-overlay");
                n && (n.style.display = "block"), this._taskButtons[t] && this._taskButtons[t].classList.remove("active")
            }
        },
        toggleStartMenu: function() {
            const t = this._desktop;
            if (!t) return;
            const e = t.querySelector("startbtn"),
                n = t.querySelector("startmenu");
            if (!e || !n) return;
            if (!n.classList.contains("hidden")) return this.closeStartMenu();
            n.onmousemove = event => activateStartItem(n, event.target.closest("li"), event);
            n.onmouseleave = () => activateStartItem(n, null);
            e.classList.add("active");
            n.classList.remove("hidden");
            window.shell && shell.playSystemSound("start");
        },
        closeStartMenu: function() {
            const t = this._desktop;
            if (!t) return;
            const e = t.querySelector("startbtn"),
                n = t.querySelector("startmenu");
            e?.classList.remove("active");
            t.querySelector("contextmenu.start-context")?.remove();
            if (n) {
                activateStartItem(n, null);
                n.classList.add("hidden");
            }
        },
        isStartMenuHidden: function() {
            return !this._startMenu || this._startMenu.classList.contains("hidden")
        },
        openOverlay: function() {
            if (!this._overlay?.classList.contains("inactive") || !this._desktop || !this._logon) return;
            this._overlay.classList.remove("inactive");
            // WebKit 合成整屏滤镜时第一帧可能很慢。先绘制彩色桌面和对话框，再计时。
            const scenes = [this._desktop, this._logon];
            scenes.forEach(scene => scene.classList.add("fadetogray", "power-fade-pending"));
            this._powerFadeFrame = requestAnimationFrame(() => {
                this._powerFadeFrame = requestAnimationFrame(() => {
                    scenes.forEach(scene => scene.classList.remove("power-fade-pending"));
                    this._powerFadeFrame = null;
                });
            });
        },
        closeOverlay: function() {
            if (this._powerFadeFrame != null) cancelAnimationFrame(this._powerFadeFrame);
            this._powerFadeFrame = null;
            this._overlay?.classList.add("inactive");
            this._desktop?.classList.remove("fadetogray", "power-fade-pending");
            this._logon?.classList.remove("fadetogray", "power-fade-pending");
        },
        openPowerOptions: function(t) {
            t || this.closeStartMenu();
            const e = this._overlay ?.querySelector("#shutdown"),
                n = this._overlay ?.querySelector("#logoff");
            e && e.classList.remove("inactive"), n && n.classList.add("inactive")
        },
        openLogoffOptions: function(t) {
            t || this.closeStartMenu();
            const e = this._overlay ?.querySelector("#shutdown"),
                n = this._overlay ?.querySelector("#logoff");
            e && e.classList.add("inactive"), n && n.classList.remove("inactive")
        },
        fullscreenViewport: function() {
            if (document.fullscreenElement || document.mozFullScreenElement || document.webkitFullscreenElement || document.msFullscreenElement) document.exitFullscreen ? document.exitFullscreen() : document.mozCancelFullScreen ? document.mozCancelFullScreen() : document.webkitExitFullscreen ? document.webkitExitFullscreen() : document.msExitFullscreen && document.msExitFullscreen();
            else {
                const t = document.documentElement;
                t.requestFullscreen ? t.requestFullscreen() : t.mozRequestFullScreen ? t.mozRequestFullScreen() : t.webkitRequestFullscreen ? t.webkitRequestFullscreen(Element.ALLOW_KEYBOARD_INPUT) : t.msRequestFullscreen && t.msRequestFullscreen()
            }
        }
    }
})();