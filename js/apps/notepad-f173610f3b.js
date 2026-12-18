export default (function() {
    const t = [{
            name: "Arial",
            weight: "normal",
            style: "normal"
        }, {
            name: "Arial Black",
            weight: "900",
            style: "normal"
        }, {
            name: "Arial",
            weight: "bold",
            style: "normal"
        }, {
            name: "Arial",
            weight: "bold",
            style: "italic"
        }, {
            name: "Arial",
            weight: "normal",
            style: "italic"
        }, {
            name: "Comic Sans MS",
            weight: "normal",
            style: "normal"
        }, {
            name: "Comic Sans MS",
            weight: "bold",
            style: "normal"
        }, {
            name: "Courier New",
            weight: "normal",
            style: "normal"
        }, {
            name: "Courier New",
            weight: "bold",
            style: "normal"
        }, {
            name: "Courier New",
            weight: "bold",
            style: "italic"
        }, {
            name: "Courier New",
            weight: "normal",
            style: "italic"
        }, {
            name: "Franklin Gothic Medium",
            weight: "500",
            style: "normal"
        }, {
            name: "Franklin Gothic Medium",
            weight: "500",
            style: "italic"
        }, {
            name: "Impact",
            weight: "normal",
            style: "normal"
        }, {
            name: "Tahoma",
            weight: "normal",
            style: "normal"
        }, {
            name: "Tahoma",
            weight: "bold",
            style: "normal"
        }, {
            name: "Times New Roman",
            weight: "normal",
            style: "normal"
        }, {
            name: "Times New Roman",
            weight: "bold",
            style: "normal"
        }, {
            name: "Times New Roman",
            weight: "bold",
            style: "italic"
        }, {
            name: "Times New Roman",
            weight: "normal",
            style: "italic"
        }, {
            name: "Trebuchet MS",
            weight: "normal",
            style: "normal"
        }, {
            name: "Trebuchet MS",
            weight: "bold",
            style: "normal"
        }, {
            name: "Trebuchet MS",
            weight: "bold",
            style: "italic"
        }, {
            name: "Trebuchet MS",
            weight: "normal",
            style: "italic"
        }, {
            name: "Lucida Console",
            weight: "normal",
            style: "normal"
        }],
        e = t => {
            t && t.textfield && (t.textfield.style.fontFamily = t.currentFontFamily, t.textfield.style.fontSize = t.currentFontSize, t.textfield.style.fontStyle = t.currentFontStyle, t.textfield.style.fontWeight = t.currentFontWeight)
        },
        n = t => {
            const e = wm._windows[t];
            return e ? (e._notepadState || (e._notepadState = {
                currentFilePath: null,
                isDirty: !1,
                wordWrapEnabled: null === localStorage.getItem("notepadWordWrap") || "true" === localStorage.getItem("notepadWordWrap"),
                currentZoomLevel: 100,
                currentFontFamily: localStorage.getItem("notepadDefaultFontFamily") || "Lucida Console",
                currentFontSize: localStorage.getItem("notepadDefaultFontSize") || "12px",
                currentFontStyle: localStorage.getItem("notepadDefaultFontStyle") || "normal",
                currentFontWeight: localStorage.getItem("notepadDefaultFontWeight") || "normal",
                textfield: e.querySelector("[name=contentinput]")
            }), e._notepadState) : null
        },
        a = (t, e, n) => {
            const a = wm._windows[t];
            if (!a) return;
            if (!a.querySelector("appheader span")) return;
            let i = `${n?dm.basename(n):"无标题"} - 记事本`;
            e && (i = `*${i}`), wm.setCaption(t, i.replace(" - 记事本 - 记事本", " - 记事本"))
        },
        i = async (t, e) => {
            const i = n(t);
            if (e && i) try {
                const n = await dm.open(e);
                if (!n) throw new Error("找不到文件。");
                if ("file" !== n.type) throw new Error("无法在记事本中打开文件夹。");
                let o = n.content;
                const l = ["text/plain", "text/html", "text/css", "text/xml", "application/json", "application/javascript", "application/x-javascript", "application/ecmascript", "application/xml", "image/svg+xml"];
                if (o instanceof Blob) {
                    if (o.type && !l.includes(o.type.toLowerCase()) && "application/octet-stream" !== o.type && "" !== o.type && !await new Promise(t => {
                            dialogHandler.spawnDialog({
                                icon: "warning",
                                title: "文件类型警告",
                                text: `文件 "${dm.basename(e)}" 可能不是纯文本文件（类型：${o.type}）。<br>仍要尝试打开吗？`,
                                buttons: [
                                    ["是", e => {
                                        wm.closeWindow(e.target.closest("app").id), t(!0)
                                    }],
                                    ["否", e => {
                                        wm.closeWindow(e.target.closest("app").id), t(!1)
                                    }]
                                ]
                            })
                        })) return;
                    o = await o.text()
                } else if ("string" != typeof o) throw new Error("文件内容无法作为文本读取。");
                i.textfield.innerText = o, i.currentFilePath = e, i.isDirty = !1, a(t, i.isDirty, i.currentFilePath)
            } catch (t) {
                dialogHandler.spawnDialog({
                    icon: "error",
                    title: "打开错误",
                    text: `无法打开 "${dm.basename(e)}"：<br>${t.message}`,
                    buttons: [
                        ["确定", t => wm.closeWindow(t.target.closest("app").id)]
                    ]
                })
            }
        },
        o = async (t, e) => {
            const i = n(t);
            if (!e || !i) return !1;
            try {
                return await dm.writeFile(e, i.textfield.innerText), i.currentFilePath = e, i.isDirty = !1, a(t, i.isDirty, i.currentFilePath), !0
            } catch (t) {
                return dialogHandler.spawnDialog({
                    icon: "error",
                    title: "保存错误",
                    text: `无法保存到 "${dm.basename(e)}"：<br>${t.message}`,
                    buttons: [
                        ["确定", t => wm.closeWindow(t.target.closest("app").id)]
                    ]
                }), !1
            }
        },
        l = t => {
            const e = n(t);
            return e ? new Promise(t => {
                const n = e.currentFilePath ? dm.basename(e.currentFilePath) : "无标题";
                dialogHandler.spawnDialog({
                    title: "记事本",
                    text: `是否将更改保存到 ${n}？`,
                    icon: "question",
                    buttons: [
                        ["保存", e => {
                            wm.closeWindow(e.target.closest("app").id), t("save")
                        }],
                        ["不保存", e => {
                            wm.closeWindow(e.target.closest("app").id), t("dontsave")
                        }],
                        ["取消", e => {
                            wm.closeWindow(e.target.closest("app").id), t("cancel")
                        }]
                    ]
                })
            }) : Promise.resolve("cancel")
        },
        s = async t => {
            const e = n(t);
            return !!e && (e.currentFilePath ? await o(t, e.currentFilePath) : await d(t))
        },
        d = async t => {
            const e = n(t);
            if (!e) return !1;
            const a = `C:/Documents and Settings/${window.shell?._currentUser||"Administrator"}/我的文档`,
                i = await wm.saveFileDialog({
                    title: "另存为",
                    initialPath: e.currentFilePath ? dm.dirname(e.currentFilePath) : a,
                    defaultName: e.currentFilePath ? dm.basename(e.currentFilePath) : "无标题.txt",
                    filters: [{
                        name: "文本文档 (*.txt)",
                        extensions: ["txt"]
                    }, {
                        name: "所有文件 (*.*)",
                        extensions: ["*.*"]
                    }]
                });
            return !!i && await o(t, i)
        },
        r = async t => {
            const e = n(t);
            if (e) {
                if (e.isDirty) {
                    const e = await l(t);
                    if ("cancel" === e) return;
                    if ("save" === e && !await s(t)) return
                }
                wm.closeWindow(t)
            } else wm.closeWindow(t)
        },
        c = (t, e) => {
            const a = n(t);
            a && ("in" === e ? a.currentZoomLevel += 10 : "out" === e ? a.currentZoomLevel -= 10 : a.currentZoomLevel = 100, a.currentZoomLevel < 10 && (a.currentZoomLevel = 10), a.currentZoomLevel > 500 && (a.currentZoomLevel = 500), a.textfield.style.zoom = `${a.currentZoomLevel}%`)
        };
    // 字体对话框是三个始终展开的 XP 列表，保留可编辑的名称和自定义字号。
    function showFontDialog(parent) {
        const state = n(parent);
        if (!state) return;
        const panel = document.createElement("div");
        panel.className = "notepad-font-dialog";
        panel.innerHTML = `
            <div class="font-fields"></div>
            <fieldset><legend>示例</legend><div class="font-sample">AaBbYyZz</div></fieldset>
            <div class="font-buttons">
                <winbutton class="default"><btnopt>确定</btnopt></winbutton>
                <winbutton><btnopt>取消</btnopt></winbutton>
            </div>`;
        const handle = wm.createNewWindow("notepadFontDialog", panel, {parent, skipIteratedPosition: true});
        wm.setCaption(handle, "字体");
        wm.setDialog(handle);
        wm.removeIcon(handle);

        function field(name, title, values, initial) {
            const id = handle + "-font-" + name;
            const column = document.createElement("div");
            column.innerHTML = `
                <label for="${id}">${title}：</label>
                <input type="text" autocomplete="off" id="${id}">
                <div class="xp-scroll" role="listbox" tabindex="0" aria-label="${title}"></div>`;
            panel.querySelector(".font-fields").appendChild(column);
            const input = column.querySelector("input");
            const list = column.querySelector('[role="listbox"]');
            input.value = initial;
            const options = values.map((value, index) => {
                const row = document.createElement("div");
                row.setAttribute("role", "option");
                row.id = id + "-" + index;
                row.textContent = value;
                row.onclick = () => {
                    list.focus({preventScroll: true});
                    select(index);
                };
                list.appendChild(row);
                return row;
            });
            let selected = -1;
            function sync() {
                selected = values.findIndex(value => value.toLowerCase() === input.value.trim().toLowerCase());
                options.forEach((row, index) => row.setAttribute("aria-selected", index === selected));
                if (selected === -1) return list.removeAttribute("aria-activedescendant");
                const row = options[selected];
                list.setAttribute("aria-activedescendant", row.id);
                row.scrollIntoView({block: "nearest"});
            }
            function select(index) {
                input.value = values[index];
                sync();
                preview();
            }
            input.oninput = () => { sync(); preview(); };
            column.onkeydown = event => {
                if (event.isComposing || event.ctrlKey || event.altKey || event.metaKey) return;
                let index;
                if (event.key === "ArrowDown") index = Math.min(values.length - 1, selected + 1);
                else if (event.key === "ArrowUp") index = Math.max(0, selected - 1);
                else if (event.target === list && event.key === "Home") index = 0;
                else if (event.target === list && event.key === "End") index = values.length - 1;
                else return;
                event.preventDefault();
                select(index);
            };
            sync();
            return input;
        }

        const bold = state.currentFontWeight === "bold";
        const italic = state.currentFontStyle === "italic";
        const family = field("family", "字体", [...new Set(t.map(item => item.name))], state.currentFontFamily);
        const style = field("style", "字形", ["常规", "斜体", "粗体", "粗斜体"],
            bold ? (italic ? "粗斜体" : "粗体") : (italic ? "斜体" : "常规"));
        const size = field("size", "大小", "8 9 10 11 12 14 16 18 20 22 24 26 28 36 48 72".split(" "), parseInt(state.currentFontSize));
        const sample = panel.querySelector(".font-sample");
        function preview() {
            sample.style.fontFamily = family.value.trim() || "Lucida Console";
            sample.style.fontWeight = /bold|粗/i.test(style.value) ? "bold" : "normal";
            sample.style.fontStyle = /italic|斜/i.test(style.value) ? "italic" : "normal";
            sample.style.fontSize = (Number(size.value) > 0 ? Number(size.value) : 14) + "px";
        }
        const [ok, cancel] = panel.querySelectorAll("winbutton");
        ok.onclick = () => {
            state.currentFontFamily = family.value.trim() || "Lucida Console";
            state.currentFontWeight = sample.style.fontWeight;
            state.currentFontStyle = sample.style.fontStyle;
            state.currentFontSize = sample.style.fontSize;
            e(state);
            localStorage.setItem("notepadDefaultFontFamily", state.currentFontFamily);
            localStorage.setItem("notepadDefaultFontWeight", state.currentFontWeight);
            localStorage.setItem("notepadDefaultFontStyle", state.currentFontStyle);
            localStorage.setItem("notepadDefaultFontSize", state.currentFontSize);
            wm.closeWindow(handle);
        };
        cancel.onclick = () => wm.closeWindow(handle);
        panel.onkeydown = event => {
            if (event.isComposing || !["Enter", "Escape"].includes(event.key)) return;
            event.preventDefault();
            event.stopPropagation();
            (event.key === "Enter" ? ok : cancel).click();
        };
        preview();
        wm.setSize(handle, "auto", "auto");
        family.focus({preventScroll: true});
        family.select();
    }

    return {
        _template: null,
        setup: async function() {
            this._template = document.createElement("template"), this._template.innerHTML = '\n        <appcontentholder class="notepad">\n            <appnavigation>\n                <ul class="appmenus">\n                    <li id="np-file-menu">文件\n                        <ul class="submenu">\n                            <li data-action="new">新建</li>\n                            <li data-action="open">打开...</li>\n                            <li data-action="save">保存</li>\n                            <li data-action="saveas">另存为...</li>\n                            <li class="divider"></li>\n                            <li data-action="pagesetup" class="disabled">页面设置...</li>\n                            <li data-action="print" class="disabled">打印...</li>\n                            <li class="divider"></li>\n                            <li data-action="exit">退出</li>\n                        </ul>\n                    </li>\n                    <li id="np-edit-menu">编辑\n                        <ul class="submenu">\n                            <li data-action="undo" class="disabled">撤销</li>\n                            <li class="divider"></li>\n                            <li data-action="cut">剪切</li>\n                            <li data-action="copy">复制</li>\n                            <li data-action="paste">粘贴</li>\n                            <li data-action="delete" class="disabled">删除</li>\n                            <li class="divider"></li>\n                            <li data-action="find" class="disabled">查找...</li>\n                            <li data-action="findnext" class="disabled">查找下一个</li>\n                            <li data-action="replace" class="disabled">替换...</li>\n                            <li data-action="goto" class="disabled">转到...</li>\n                            <li class="divider"></li>\n                            <li data-action="selectall">全选</li>\n                            <li data-action="datetime">时间/日期</li>\n                        </ul>\n                    </li>\n                    <li id="np-format-menu">格式\n                        <ul class="submenu">\n                            <li data-action="wordwrap">自动换行</li>\n                            <li data-action="font">字体...</li>\n                        </ul>\n                    </li>\n                    <li id="np-view-menu">查看\n                        <ul class="submenu">\n                            <li id="np-zoom-menu" class="submenuholder">缩放\n                                <ul class="submenu">\n                                    <li data-action="zoom-in">放大</li>\n                                    <li data-action="zoom-out">缩小</li>\n                                    <li data-action="zoom-reset">恢复默认缩放</li>\n                                </ul>\n                            </li>\n                            <li data-action="statusbar" class="disabled">状态栏</li>\n                        </ul>\n                    </li>\n                    <li id="np-help-menu" class="disabled">帮助\n                        <ul class="submenu">\n                            <li data-action="help-view">帮助主题</li>\n                            <li class="divider"></li>\n                            <li data-action="help-about">关于记事本</li>\n                        </ul>\n                    </li>\n                </ul>\n            </appnavigation>\n            <div name="contentinput" contenteditable="true" spellcheck="false" style="height: calc(100% - 21px); user-select: text; -webkit-user-select: text; font-family: \'Lucida Console\', \'Courier New\', monospace; font-size: 14px; padding: 0px 3px;"></div>\n        </appcontentholder>\n    '
        },
        start: async function(o = {}) {
            const p = this._template.content.firstElementChild.cloneNode(!0),
                m = wm.createNewWindow("notepad", p),
                u = wm._windows[m],
                w = n(m);
            w.currentFilePath = o.filePath || null, w.isDirty = !1, w.wordWrapEnabled = null === localStorage.getItem("notepadWordWrap") || "true" === localStorage.getItem("notepadWordWrap"), w.currentZoomLevel = parseInt(localStorage.getItem("notepadZoomLevel")) || 100, w.textfield.style.whiteSpace = w.wordWrapEnabled ? "pre-wrap" : "pre", w.textfield.style.overflowX = w.wordWrapEnabled ? "hidden" : "auto", w.textfield.style.zoom = `${w.currentZoomLevel}%`, e(w), wm.setIcon(m, "notepad.png"), wm.setSize(m, 657, 397), w.currentFilePath ? await i(m, w.currentFilePath) : o && "string" == typeof o.contents ? (w.textfield.innerText = o.contents, a(m, w.isDirty, w.currentFilePath)) : a(m, w.isDirty, w.currentFilePath), w.textfield.oninput = () => {
                w.isDirty || (w.isDirty = !0, a(m, w.isDirty, w.currentFilePath))
            };
            // 快捷键和菜单共用同一路径：新文档先选位置，已有文件原位保存。
            let saving = false;
            const saveDocument = async (saveAs = false) => {
                if (saving) return;
                saving = true;
                try {
                    await (saveAs ? d(m) : s(m))
                } finally {
                    saving = false;
                    if (u.isConnected && !u.matches(".inactive, .minimized")) w.textfield.focus({ preventScroll: true })
                }
            };
            u.addEventListener("keydown", event => {
                if (event.defaultPrevented || event.isComposing || !wm.primaryModifier(event) ||
                    event.shiftKey || event.altKey || event.key.toLowerCase() !== "s" ||
                    u.matches(".inactive, .minimized")) return;
                event.preventDefault();
                event.stopPropagation();
                if (!event.repeat) saveDocument()
            });
            if (!u.matches(".inactive, .minimized")) w.textfield.focus({ preventScroll: true });
            const saveRange = () => {
                const sel = window.getSelection();
                if (sel.rangeCount > 0 && w.textfield.contains(sel.getRangeAt(0).commonAncestorContainer))
                    w._savedRange = sel.getRangeAt(0).cloneRange();
            };
            document.addEventListener("selectionchange", saveRange);
            w._saveRangeListener = saveRange;
            const clipboardOp = async op => {
                const sel = window.getSelection();
                let range = sel.rangeCount > 0 && w.textfield.contains(sel.getRangeAt(0).commonAncestorContainer)
                    ? sel.getRangeAt(0) : w._savedRange;
                const hb = window.HostBridge && HostBridge.hostClipboard;
                if ("paste" === op) {
                    const text = hb ? await hb.read() : "";
                    if (!text) return;
                    w.textfield.focus();
                    if (!range) { w.textfield.innerText += text; }
                    else {
                        range.deleteContents();
                        const node = document.createTextNode(text);
                        range.insertNode(node);
                        range.setStartAfter(node), range.collapse(!0);
                        sel.removeAllRanges(), sel.addRange(range);
                    }
                    w.isDirty = !0, a(m, w.isDirty, w.currentFilePath), saveRange();
                } else {
                    const text = range ? range.toString() : "";
                    if (!text) return;
                    hb && hb.write(text);
                    if ("cut" === op && range) {
                        w.textfield.focus();
                        range.deleteContents(), range.collapse(!0);
                        sel.removeAllRanges(), sel.addRange(range);
                        w.isDirty = !0, a(m, w.isDirty, w.currentFilePath), saveRange();
                    }
                }
            };
            const f = u.querySelector('[data-action="wordwrap"]');
            f && (f.innerHTML = w.wordWrapEnabled ? "<span>✓ 自动换行</span>" : "<span>自动换行</span>"), u.querySelectorAll("[data-action]").forEach(o => {
                const p = o.dataset.action;
                switch (o.onclick = null, p) {
                    case "new":
                        o.onclick = () => (async t => {
                            const e = n(t);
                            if (e) {
                                if (e.isDirty) {
                                    const e = await l(t);
                                    if ("cancel" === e) return;
                                    if ("save" === e && !await s(t)) return
                                }
                                e.textfield.innerText = "", e.currentFilePath = null, e.isDirty = !1, a(t, e.isDirty, e.currentFilePath)
                            }
                        })(m);
                        break;
                    case "open":
                        o.onclick = () => (async t => {
                            const e = n(t);
                            if (!e) return;
                            if (e.isDirty) {
                                const e = await l(t);
                                if ("cancel" === e) return;
                                if ("save" === e && !await s(t)) return
                            }
                            const a = `C:/Documents and Settings/${window.shell?._currentUser||"Administrator"}/我的文档`,
                                o = await wm.openFileDialog({
                                    title: "打开",
                                    initialPath: e.currentFilePath ? dm.dirname(e.currentFilePath) : a,
                                    filters: [{
                                        name: "文本文档 (*.txt, *.log, *.ini, ...)",
                                        extensions: ["txt", "log", "ini", "bat", "sys", "js", "css", "html", "htm", "json", "xml", "md", "inf", "reg", "url", "vbs"]
                                    }, {
                                        name: "所有文件 (*.*)",
                                        extensions: ["*.*"]
                                    }]
                                });
                            o && await i(t, o)
                        })(m);
                        break;
                    case "save":
                        o.onclick = () => saveDocument();
                        break;
                    case "saveas":
                        o.onclick = () => saveDocument(true);
                        break;
                    case "exit":
                        o.onclick = () => r(m);
                        break;
                    case "datetime":
                        o.onclick = () => (t => {
                            const e = n(t);
                            if (!e) return;
                            const i = new Date,
                                o = `${i.toLocaleTimeString([],{hour:"2-digit",minute:"2-digit"})} ${i.toLocaleDateString()}`,
                                l = window.getSelection();
                            if (l.rangeCount > 0) {
                                const t = l.getRangeAt(0);
                                e.textfield.contains(t.commonAncestorContainer) ? (t.deleteContents(), t.insertNode(document.createTextNode(o)), t.collapse(!1)) : e.textfield.innerText += o
                            } else e.textfield.innerText += o;
                            e.isDirty = !0, a(t, e.isDirty, e.currentFilePath)
                        })(m);
                        break;
                    case "wordwrap":
                        o.onclick = () => {
                            ((t, e) => {
                                const a = n(t);
                                a && (a.wordWrapEnabled = !a.wordWrapEnabled, a.textfield.style.whiteSpace = a.wordWrapEnabled ? "pre-wrap" : "pre", a.textfield.style.overflowX = a.wordWrapEnabled ? "hidden" : "auto", e && (e.innerHTML = a.wordWrapEnabled ? "<span>✓ 自动换行</span>" : "<span>自动换行</span>"))
                            })(m, o), localStorage.setItem("notepadWordWrap", w.wordWrapEnabled)
                        };
                        break;
                    case "font":
                        o.onclick = () => showFontDialog(m);
                        break;
                    case "zoom-in":
                        o.onclick = () => {
                            c(m, "in"), localStorage.setItem("notepadZoomLevel", w.currentZoomLevel)
                        };
                        break;
                    case "zoom-out":
                        o.onclick = () => {
                            c(m, "out"), localStorage.setItem("notepadZoomLevel", w.currentZoomLevel)
                        };
                        break;
                    case "zoom-reset":
                        o.onclick = () => {
                            c(m, "reset"), localStorage.setItem("notepadZoomLevel", w.currentZoomLevel)
                        };
                        break;
                    case "cut":
                        o.onclick = () => clipboardOp("cut");
                        break;
                    case "copy":
                        o.onclick = () => clipboardOp("copy");
                        break;
                    case "paste":
                        o.onclick = () => clipboardOp("paste");
                        break;
                    case "selectall":
                        o.onclick = () => (t => {
                            const e = n(t);
                            if (e && e.textfield) try {
                                e.textfield.focus();
                                const t = document.createRange();
                                t.selectNodeContents(e.textfield);
                                const n = window.getSelection();
                                n.removeAllRanges(), n.addRange(t)
                            } catch (t) {
                                e.textfield.select && e.textfield.select()
                            }
                        })(m);
                        break;
                    case "help-about":
                        o.onclick = () => {
                            apps.load("winver").then(t => {
                                t && "function" == typeof t.start && t.start({
                                    appName: "Microsoft® 记事本",
                                    dialogTitle: "记事本",
                                    appIconPath: "notepad.png",
                                    headerIconPath: "res/icons/notepad.png"
                                })
                            })
                        }
                }
            });
            const g = u.querySelector("appcontrols .closebtn");
            if (g) {
                const t = g.cloneNode(!0);
                g.parentNode.replaceChild(t, g), t.onclick = async t => {
                    t.stopPropagation(), await r(m)
                }
            }
            return u.addEventListener("wm:windowClosed", () => {
                w._saveRangeListener && document.removeEventListener("selectionchange", w._saveRangeListener),
                u._notepadState && delete u._notepadState
            }, {
                once: !0
            }), m
        }
    };
})();