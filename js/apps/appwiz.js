import { setupDisplaySelectors } from "../deskSelect.js";

export default (function() {
    let e = null,
        n = "change-remove";

    function o(o) {
        if (!e) return;
        n = o, e.querySelectorAll(".arp-main-content > div").forEach(e => e.style.display = "none"), e.querySelectorAll(".arp-sidebar-item").forEach(e => e.classList.remove("selected"));
        const i = e.querySelector(`#arp-view-${o}`),
            r = e.querySelector(`.arp-sidebar-item[data-view="${o}"]`);
        i && (i.style.display = "block"), r && r.classList.add("selected"), "change-remove" === o ? t() : "set-access" === o && a()
    }
    async function t() {
        if (!e || "change-remove" !== n) return;
        const o = e.querySelector("#installed-apps-list");
        if (!o) return;
        o.innerHTML = "";
        let i = !1;
        const a = document.createDocumentFragment();
        for (let e = 0; e < localStorage.length; e++) {
            const n = localStorage.key(e);
            if (n.startsWith("installedApp_") && 2 === n.split("_").length) {
                i = !0;
                const e = n.substring(13),
                    o = localStorage.getItem(`installedApp_DisplayName_${e}`) || e,
                    r = `C:/Program Files/${o}/${o}.exe`,
                    s = document.createElement("div");
                s.className = "app-entry-arp";
                const p = document.createElement("img");
                p.src = "res/icons/defaultapp.png", p.className = "app-icon-arp";
                const l = document.createElement("span");
                l.textContent = o, l.style.flexGrow = "1", s.appendChild(p), s.appendChild(l), (async (e, n) => {
                    try {
                        const o = await dm.open(n);
                        if (o && o.content) {
                            const n = JSON.parse("string" == typeof o.content ? o.content : await o.content.text());
                            n.icon && await dm.open(n.icon) && (e.src = dm.getVfsUrl(n.icon))
                        }
                    } catch (e) {}
                })(p, r);
                const d = document.createElement("winbutton");
                d.innerHTML = "<btnopt>删除</btnopt>", d.style.minWidth = "75px", d.style.marginLeft = "10px", d.onclick = async () => {
                    dialogHandler.spawnDialog({
                        icon: "warning",
                        title: "确认卸载",
                        text: `确定要完全删除 ${o} 吗？`,
                        buttons: [
                            ["是", async n => {
                                wm.closeWindow(n.target.closest("app").id), window.shell && "function" == typeof window.shell.handleAppStoreUninstallRequest ? (await window.shell.handleAppStoreUninstallRequest({
                                    appNameInternal: e,
                                    appId: null
                                }), t()) : xpAlert("卸载功能目前不可用。", "添加或删除程序", "error")
                            }],
                            ["否", e => wm.closeWindow(e.target.closest("app").id)]
                        ]
                    })
                }, s.appendChild(d), a.appendChild(s)
            }
        }
        i ? o.appendChild(a) : o.innerHTML = "<p style='padding:10px; text-align:center; color:grey;'>尚未安装任何第三方应用程序。</p>"
    }
    async function i(n) {
        return new Promise(async o => {
            const t = document.createElement("template");
            t.innerHTML = '<appcontentholder class="openwith-dialog" style="padding: 12px; font-size: 13px; display: flex; flex-direction: column; height: 100%; box-sizing: border-box;"><div style="flex-grow: 1; overflow-y: auto;"><div style="display: flex; align-items: center; margin-bottom: 10px;"><img src="res/icons/openwith_doc.png" alt="" style="width: 32px; height: 32px; margin-right: 10px; object-fit: contain;" class="ow-file-icon"><div style="line-height: 1.4;">选择您想用来打开此文件的程序：<br>文件：<span id="ow-filename" style="font-weight: bold;"></span></div></div><div style="margin-bottom: 10px;"><label style="display: block; margin-bottom: 3px; font-weight: normal;">程序</label><div style="border: 1px solid var(--input-border-color, #7F9DB9); background-color: var(--input-bg, white); padding: 5px; height: 180px; overflow-y: auto;" class="ow-program-list-box-inline"><p style="margin: 0 0 3px 0; font-weight: bold;">推荐的程序：</p><ul id="ow-recommended-programs" style="list-style: none; padding: 0; margin: 0;"></ul><hr style="border: none; border-top: 1px solid var(--border-light, #DFDFDF); margin: 5px 0;"><p style="margin: 0 0 3px 0; font-weight: bold;">其他程序：</p><ul id="ow-other-programs" style="list-style: none; padding: 0; margin: 0;"></ul></div></div><form style="margin: 10px 5px; display:none;"><li><label for="ow-always-use-checkbox">始终使用选择的程序打开这种文件<input type="checkbox" id="ow-always-use-checkbox" checked><wincheckbox></wincheckbox></label></li></form><div style="line-height: 1.4;">如果您想使用的程序不在列表中或计算机上，您可以<a href="#" id="ow-look-on-web" style="color: var(--link-color, #003399); text-decoration: underline; cursor: url(\'/res/ui/cursors/link.png\') 4 0, url(\'/res/ui/cursors/link.cur\'), pointer;">在 Web 上查找合适的程序</a>。</div></div><btncontainer style="padding-top: 10px; margin-top: 10px; border-top: 1px solid var(--border-light); flex-shrink: 0; text-align: right;"><winbutton id="ow-ok-btn" class="default" disabled><btnopt>确定</btnopt></winbutton><winbutton id="ow-cancel-btn"><btnopt>取消</btnopt></winbutton></btncontainer></appcontentholder>';
            const i = t.content.firstElementChild.cloneNode(!0),
                a = i.querySelector("#ow-filename"),
                r = i.querySelector(".ow-file-icon"),
                s = i.querySelector("#ow-recommended-programs"),
                p = i.querySelector("#ow-other-programs"),
                l = i.querySelector("#ow-ok-btn"),
                d = i.querySelector("#ow-cancel-btn");
            a.textContent = `.${n} 文件`;
            const c = {
                    name: `file.${n}`,
                    type: "file"
                },
                m = await window.ExplorerWindow.determineIconName(c);
            r.src = m.src;
            let g = null;
            const w = window.explorer.openWithDefinitions[n] || window.explorer.openWithDefinitions._unknown_,
                u = async (e, n) => {
                    const o = document.createElement("li");
                    o.style.cssText = "display: flex; align-items: center; padding: 3px 5px; cursor: var(--xp-cursor-default, default); user-select: none; border: 1px solid transparent;";
                    const t = document.createElement("img");
                    t.src = n.icon.startsWith("C:/") ? dm.getVfsUrl(n.icon) : `res/icons/${n.icon}`, t.style.cssText = "width: 16px; height: 16px; margin-right: 5px; object-fit: contain;";
                    const a = document.createElement("span");
                    return a.textContent = n.name, o.appendChild(t), o.appendChild(a), o.onclick = () => {
                        i.querySelectorAll(".selected-item").forEach(e => {
                            e.classList.remove("selected-item"), e.style.backgroundColor = "", e.style.color = "", e.querySelector("img").style.filter = ""
                        }), o.classList.add("selected-item"), o.style.backgroundColor = "var(--selected-bg, #316AC5)", o.style.color = "var(--selected-text, white)", t.style.filter = "brightness(0) invert(1)", g = {
                            appId: e,
                            appName: n.name
                        }, l.classList.remove("disabled")
                    }, o.ondblclick = () => l.click(), o
                },
                b = { ...window.explorer.appDisplayInfo
                };
            for (let e = 0; e < localStorage.length; e++) {
                const n = localStorage.key(e);
                if (n.startsWith("installedApp_DisplayName_")) {
                    const e = localStorage.getItem(n),
                        o = `C:/Program Files/${e}/${e}.exe`;
                    b[o] = {
                        name: e,
                        exePath: o,
                        icon: `C:/Program Files/${e}/icon.png`
                    }
                }
            }
            const h = new Set(w.recommended || []);
            for (const e in b) {
                const n = b[e];
                h.has(e) ? s.appendChild(await u(e, n)) : p.appendChild(await u(e, n))
            }
            const f = wm.createNewWindow("changeDefaultDialog", i, {
                parent: e.id,
                skipIteratedPosition: !0,
                noTaskbarButton: !0
            });
            wm.setCaption(f, `打开方式 - .${n}`), wm.setSize(f, 380, "auto"), wm.setDialog(f), wm.removeIcon(f), l.onclick = () => {
                g && (o(g), wm.closeWindow(f))
            }, d.onclick = () => {
                o(null), wm.closeWindow(f)
            }
        })
    }
    async function a() {
        if (!e || !window.explorer) return;
        const n = e.querySelector("#file-associations-list");
        n.innerHTML = "";
        const o = function() {
            const e = new Set;
            Object.keys(window.explorer.openWithDefinitions).forEach(n => {
                "_unknown_" === n || ["exe", "com", "bat", "lnk", "zip", "wsz", "theme", "msstyles"].includes(n) || e.add(n)
            });
            for (let n = 0; n < localStorage.length; n++) {
                const o = localStorage.key(n);
                o.startsWith("installedApp_") && o.endsWith("_associations") && JSON.parse(localStorage.getItem(o) || "[]").forEach(n => e.add(n)), o.startsWith("fileAssoc_") && e.add(o.substring(10))
            }
            return Array.from(e).sort()
        }();
        for (const e of o) {
            const o = await window.explorer._getEffectiveFileAssociation(e),
                t = document.createElement("div");
            t.className = "app-entry-arp";
            const a = document.createElement("div");
            a.style.display = "flex", a.style.alignItems = "center", a.style.flexGrow = "1";
            const r = document.createElement("div");
            r.style.display = "flex", r.style.alignItems = "center", r.style.width = "70px";
            const s = {
                    name: `file.${e}`,
                    type: "file"
                },
                p = await window.ExplorerWindow.determineIconName(s),
                l = document.createElement("img");
            l.src = p.src, l.className = "app-icon-arp";
            const d = document.createElement("span");
            d.textContent = `.${e}`, d.style.fontWeight = "bold", r.appendChild(l), r.appendChild(d), a.appendChild(r);
            const c = document.createElement("div");
            c.className = "current-default-info";
            const m = document.createElement("img");
            m.className = "app-icon-arp", m.src = o.icon.startsWith("C:/") ? dm.getVfsUrl(o.icon) : `res/icons/${o.icon}`;
            const g = document.createElement("span");
            g.textContent = `打开方式：${o.appName}`, c.appendChild(m), c.appendChild(g), a.appendChild(c);
            const w = document.createElement("winbutton");
            w.innerHTML = "<btnopt>更改</btnopt>", w.style.minWidth = "75px", w.onclick = async () => {
                const n = await i(e);
                if (n) {
                    const {
                        appId: o,
                        appName: t
                    } = n, i = `fileAssoc_${e}`, a = {
                        appName: t,
                        exePath: o
                    };
                    localStorage.setItem(i, JSON.stringify(a)), window.dispatchEvent(new StorageEvent("storage", {
                        key: i
                    }))
                }
            }, t.appendChild(a), t.appendChild(w), n.appendChild(t)
        }
    }
    return {
        _template: null,
        setup: async function() {
            this._template = document.createElement("template"), this._template.innerHTML = '\n        <appcontentholder class="appwiz-app add-remove-programs" style="display: flex; flex-direction: row; height: 100%; overflow: hidden; background-color: #ECE9D8;">\n            <div class="arp-sidebar" style="width: 100px; border-right: 1px solid #A0A0A0;  display: flex; flex-direction: column; flex-shrink: 0;">\n                <div class="arp-sidebar-item selected" data-view="change-remove">\n                    <img src="res/icons/ChangeorRemovePrograms.png" alt="">\n                    <span>更改或删除程序</span>\n                </div>\n                <div class="arp-sidebar-item" data-view="add-new">\n                    <img src="res/icons/AddNewPrograms.png" alt="">\n                    <span>添加新程序</span>\n                </div>\n                <div class="arp-sidebar-item" data-view="windows-components">\n                    <img src="res/icons/AddorRemoveWindowsComponents.png" alt="">\n                    <span>添加/删除 Windows 组件</span>\n                </div>\n                <div class="arp-sidebar-item" data-view="set-access">\n                    <img src="res/icons/defaults.png" alt="">\n                    <span>设定程序访问和默认值</span>\n                </div>\n            </div>\n            <div class="arp-main-content" style="flex-grow: 1; padding: 0; overflow-y: auto; background-color: #FFFFFF;">\n                <div id="arp-view-change-remove" style="padding: 10px;">\n                    <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:8px; padding-bottom:5px; border-bottom:1px solid #ccc;">\n                        <h3 style="margin:0; color:#003399; font-size:12px; font-weight:normal;">当前安装的程序</h3>\n                        <div style="font-size:10px;">\n                            <label style="margin-right:10px; display:inline-flex; align-items:center; gap:4px; color:var(--inactiveBodyText);"><input type="checkbox" class="xp-check" id="arp-show-updates" disabled> 显示更新</label>\n                            <label for="arp-sort-by">排序方式：</label>\n                            <select id="arp-sort-by" style="width:82px; vertical-align:middle;" disabled>\n                                <option>名称</option>\n                            </select>\n                        </div>\n                    </div>\n                    <div id="installed-apps-list" style="border: 1px solid #7F9DB9; padding: 0; min-height: 300px; overflow-y:auto;">\n                        <p style="padding:10px; color:grey; text-align:center;">正在加载已安装的程序...</p>\n                    </div>\n                </div>\n                ' + `
                <div id="arp-view-add-new" style="display:none; padding:16px;">
                    <h3 style="margin:0; padding-bottom:6px; border-bottom:1px solid #ccc; color:#003399;">
                        从 CD-ROM 或软盘安装程序
                    </h3>
                    <div style="display:flex; align-items:flex-start; gap:12px; margin-top:14px;">
                        <img src="res/icons/cddrive.png?v=${window.CURRENT_APP_VERSION}" width="32" height="32" alt="">
                        <div style="line-height:1.6;">
                            <p style="margin-top:0;">要查看虚拟光盘中的程序和文件，请单击“浏览光盘”。</p>
                            <winbutton id="arp-browse-cd" role="button" tabindex="0"><btnopt>浏览光盘 (E:)</btnopt></winbutton>
                            <p>此版本不支持从实体光盘或软盘安装程序。</p>
                        </div>
                    </div>
                </div>
                ` + '<div id="arp-view-windows-components" style="display:none; padding: 20px;">\n                    <h3 style="margin-top:0; color:#003399;">添加/删除 Windows 组件</h3>\n                    <p>此模拟中尚未实现 Windows 组件管理。</p>\n                </div>\n                <div id="arp-view-set-access" style="display:none; padding: 10px;">\n                     <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:8px; padding-bottom:5px; border-bottom:1px solid #ccc;">\n                        <h3 style="margin:0; color:#003399; font-size:12px; font-weight:normal;">为每种文件类型选择默认程序</h3>\n                    </div>\n                    <div id="file-associations-list" style="border: 1px solid #7F9DB9; padding: 0; min-height: 300px; background-color:#ECE9D8; overflow-y:auto;">\n                        <p style=\'padding:10px; text-align:center; color:grey;\'>正在加载文件类型...</p>\n                    </div>\n                </div>\n            </div>\n            <style>\n                .add-remove-programs .arp-sidebar-item { display: flex; flex-direction: column; align-items: center; cursor: url(\'/res/ui/cursors/link.png\') 4 0, url(\'/res/ui/cursors/link.cur\'), pointer; font-size: 11px; text-align: center; padding: 8px 10px; margin: 5px; }      \n                .add-remove-programs .arp-sidebar-item:hover { background-color: #D4E4F8; border-radius: 3px; margin: 5px; }\n                .add-remove-programs .arp-sidebar-item.selected { background-color: #fff; border: 1px solid #316AC5; font-weight: bold; border-radius: 3px; margin: 5px; }\n                .add-remove-programs .arp-sidebar-item.disabled { color: grey; cursor: not-allowed; background-color: #F0F0F0 !important; border-radius: 3px; margin: 5px; }\n                .add-remove-programs .arp-sidebar-item img { width: 32px; height: 32px; margin-right: 8px; }\n                .add-remove-programs .arp-main-content h3 { font-size: 13px; }\n                .add-remove-programs #installed-apps-list .app-entry-arp, .add-remove-programs #file-associations-list .app-entry-arp { padding: 6px 8px; border-bottom: 1px solid #F0F0F0; display:flex; justify-content:space-between; align-items:center; cursor:var(--xp-cursor-default, default); background-color: white; }\n                .add-remove-programs #installed-apps-list .app-entry-arp:hover, .add-remove-programs #file-associations-list .app-entry-arp:hover { background-color: #F0F8FF; }\n                .add-remove-programs #installed-apps-list .app-entry-arp span, .add-remove-programs #file-associations-list .app-entry-arp span { font-weight:normal; }\n                .add-remove-programs #installed-apps-list .app-entry-arp .app-icon-arp, .add-remove-programs #file-associations-list .app-entry-arp .app-icon-arp { width: 20px; height: 20px; margin-right: 8px; object-fit: contain; }\n                .add-remove-programs #file-associations-list .current-default-info { display:flex; align-items:center; }\n            </style>\n        </appcontentholder>\n    '
        },
        start: function() {
            var i = this._template.content.firstElementChild.cloneNode(!0),
                r = wm.createNewWindow("appwiz", i);
            e = wm._windows[r], wm.setIcon(r, "defaults.png"), wm.setCaption(r, "添加或删除程序"), wm.setSize(r, 550, 400), e.querySelectorAll(".arp-sidebar-item").forEach(e => {
                e.onclick = () => {
                    if (e.classList.contains("disabled")) return;
                    const n = e.dataset.view;
                    "windows-components" === n ? apps.load("tbd").then(e => {
                        e && e.start()
                    }) : o(n)
                }
            }), o("change-remove");
            setupDisplaySelectors(e);
            const browse = i.querySelector("#arp-browse-cd");
            browse.onclick = async () => {
                const cd = await dm.open("E:/").catch(() => null);
                if (!browse.isConnected || n !== "add-new") return;
                if (cd?.type !== "folder") {
                    return xpAlert("无法读取 CD 驱动器 (E:)。请检查光盘后重试。", "添加或删除程序", "error");
                }
                explorer.open("E:/")
            };
            browse.onkeydown = event => {
                if (event.key !== "Enter" && event.key !== " ") return;
                event.preventDefault();
                if (!event.repeat) browse.click()
            };
            const s = o => {
                e && document.body.contains(e) && ("change-remove" === n && o.key && o.key.startsWith("installedApp_") ? t() : "set-access" === n && o.key && (o.key.startsWith("fileAssoc_") || o.key.startsWith("installedApp_")) && a())
            };
            return window.addEventListener("storage", s), e.addEventListener("wm:windowClosed", () => {
                window.removeEventListener("storage", s), e = null
            }, {
                once: !0
            }), r
        }
    };
})();