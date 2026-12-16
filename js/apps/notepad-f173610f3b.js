! function() {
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
            let i = `${n?dm.basename(n):"Untitled"} - Notepad`;
            e && (i = `*${i}`), wm.setCaption(t, i.replace(" - Notepad - Notepad", " - Notepad"))
        },
        i = async (t, e) => {
            const i = n(t);
            if (e && i) try {
                const n = await dm.open(e);
                if (!n) throw new Error("File not found.");
                if ("file" !== n.type) throw new Error("Cannot open a folder in Notepad.");
                let o = n.content;
                const l = ["text/plain", "text/html", "text/css", "text/xml", "application/json", "application/javascript", "application/x-javascript", "application/ecmascript", "application/xml", "image/svg+xml"];
                if (o instanceof Blob) {
                    if (o.type && !l.includes(o.type.toLowerCase()) && "application/octet-stream" !== o.type && "" !== o.type && !await new Promise(t => {
                            dialogHandler.spawnDialog({
                                icon: "warning",
                                title: "File Type Warning",
                                text: `File "${dm.basename(e)}" might not be a plain text file (type: ${o.type}).<br>Do you want to try to open it anyway?`,
                                buttons: [
                                    ["Yes", e => {
                                        wm.closeWindow(e.target.closest("app").id), t(!0)
                                    }],
                                    ["No", e => {
                                        wm.closeWindow(e.target.closest("app").id), t(!1)
                                    }]
                                ]
                            })
                        })) return;
                    o = await o.text()
                } else if ("string" != typeof o) throw new Error("File content is not readable as text.");
                i.textfield.innerText = o, i.currentFilePath = e, i.isDirty = !1, a(t, i.isDirty, i.currentFilePath)
            } catch (t) {
                dialogHandler.spawnDialog({
                    icon: "error",
                    title: "Open Error",
                    text: `Could not open "${dm.basename(e)}":<br>${t.message}`,
                    buttons: [
                        ["OK", t => wm.closeWindow(t.target.closest("app").id)]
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
                    title: "Save Error",
                    text: `Could not save to "${dm.basename(e)}":<br>${t.message}`,
                    buttons: [
                        ["OK", t => wm.closeWindow(t.target.closest("app").id)]
                    ]
                }), !1
            }
        },
        l = t => {
            const e = n(t);
            return e ? new Promise(t => {
                const n = e.currentFilePath ? dm.basename(e.currentFilePath) : "Untitled";
                dialogHandler.spawnDialog({
                    title: "Notepad",
                    text: `Do you want to save changes to ${n}?`,
                    icon: "question",
                    buttons: [
                        ["Save", e => {
                            wm.closeWindow(e.target.closest("app").id), t("save")
                        }],
                        ["Don't Save", e => {
                            wm.closeWindow(e.target.closest("app").id), t("dontsave")
                        }],
                        ["Cancel", e => {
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
            const a = `C:/Documents and Settings/${window.shell?._currentUser||"Administrator"}/My Documents`,
                i = await wm.saveFileDialog({
                    title: "Save As",
                    initialPath: e.currentFilePath ? dm.dirname(e.currentFilePath) : a,
                    defaultName: e.currentFilePath ? dm.basename(e.currentFilePath) : "Untitled.txt",
                    filters: [{
                        name: "Text Documents (*.txt)",
                        extensions: ["txt"]
                    }, {
                        name: "All Files (*.*)",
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
    registerApp({
        _template: null,
        setup: async function() {
            this._template = document.createElement("template"), this._template.innerHTML = '\n        <appcontentholder class="notepad">\n            <appnavigation>\n                <ul class="appmenus">\n                    <li id="np-file-menu">File\n                        <ul class="submenu">\n                            <li data-action="new">New</li>\n                            <li data-action="open">Open...</li>\n                            <li data-action="save">Save</li>\n                            <li data-action="saveas">Save As...</li>\n                            <li class="divider"></li>\n                            <li data-action="pagesetup" class="disabled">Page Setup...</li>\n                            <li data-action="print" class="disabled">Print...</li>\n                            <li class="divider"></li>\n                            <li data-action="exit">Exit</li>\n                        </ul>\n                    </li>\n                    <li id="np-edit-menu">Edit\n                        <ul class="submenu">\n                            <li data-action="undo" class="disabled">Undo</li>\n                            <li class="divider"></li>\n                            <li data-action="cut" class="disabled">Cut</li>\n                            <li data-action="copy" class="disabled">Copy</li>\n                            <li data-action="paste" class="disabled">Paste</li>\n                            <li data-action="delete" class="disabled">Delete</li>\n                            <li class="divider"></li>\n                            <li data-action="find" class="disabled">Find...</li>\n                            <li data-action="findnext" class="disabled">Find Next</li>\n                            <li data-action="replace" class="disabled">Replace...</li>\n                            <li data-action="goto" class="disabled">Go To...</li>\n                            <li class="divider"></li>\n                            <li data-action="selectall">Select All</li>\n                            <li data-action="datetime">Time/Date</li>\n                        </ul>\n                    </li>\n                    <li id="np-format-menu">Format\n                        <ul class="submenu">\n                            <li data-action="wordwrap">Word Wrap</li>\n                            <li data-action="font">Font...</li>\n                        </ul>\n                    </li>\n                    <li id="np-view-menu">View\n                        <ul class="submenu">\n                            <li id="np-zoom-menu" class="submenuholder">Zoom\n                                <ul class="submenu">\n                                    <li data-action="zoom-in">Zoom In</li>\n                                    <li data-action="zoom-out">Zoom Out</li>\n                                    <li data-action="zoom-reset">Restore Default Zoom</li>\n                                </ul>\n                            </li>\n                            <li data-action="statusbar" class="disabled">Status Bar</li>\n                        </ul>\n                    </li>\n                    <li id="np-help-menu" class="disabled">Help\n                        <ul class="submenu">\n                            <li data-action="help-view">Help Topics</li>\n                            <li class="divider"></li>\n                            <li data-action="help-about">About Notepad</li>\n                        </ul>\n                    </li>\n                </ul>\n            </appnavigation>\n            <div name="contentinput" contenteditable="true" spellcheck="false" style="height: calc(100% - 21px); user-select: text; -webkit-user-select: text; font-family: \'Lucida Console\', \'Courier New\', monospace; font-size: 14px; padding: 0px 3px;"></div>\n        </appcontentholder>\n    '
        },
        start: async function(o = {}) {
            const p = this._template.content.firstElementChild.cloneNode(!0),
                m = wm.createNewWindow("notepad", p),
                u = wm._windows[m],
                w = n(m);
            w.currentFilePath = o.filePath || null, w.isDirty = !1, w.wordWrapEnabled = null === localStorage.getItem("notepadWordWrap") || "true" === localStorage.getItem("notepadWordWrap"), w.currentZoomLevel = parseInt(localStorage.getItem("notepadZoomLevel")) || 100, w.textfield.style.whiteSpace = w.wordWrapEnabled ? "pre-wrap" : "pre", w.textfield.style.overflowX = w.wordWrapEnabled ? "hidden" : "auto", w.textfield.style.zoom = `${w.currentZoomLevel}%`, e(w), wm.setIcon(m, "notepad.png"), wm.setSize(m, 657, 397), w.currentFilePath ? await i(m, w.currentFilePath) : o && "string" == typeof o.contents ? (w.textfield.innerText = o.contents, a(m, w.isDirty, w.currentFilePath)) : a(m, w.isDirty, w.currentFilePath), w.textfield.oninput = () => {
                w.isDirty || (w.isDirty = !0, a(m, w.isDirty, w.currentFilePath))
            };
            const f = u.querySelector('[data-action="wordwrap"]');
            f && (f.innerHTML = w.wordWrapEnabled ? "<span>✓ Word Wrap</span>" : "<span>Word Wrap</span>"), u.querySelectorAll("[data-action]").forEach(o => {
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
                            const a = `C:/Documents and Settings/${window.shell?._currentUser||"Administrator"}/My Documents`,
                                o = await wm.openFileDialog({
                                    title: "Open",
                                    initialPath: e.currentFilePath ? dm.dirname(e.currentFilePath) : a,
                                    filters: [{
                                        name: "Text Documents (*.txt, *.log, *.ini, etc.)",
                                        extensions: ["txt", "log", "ini", "bat", "sys", "js", "css", "html", "htm", "json", "xml", "md", "inf", "reg", "url", "vbs"]
                                    }, {
                                        name: "All Files (*.*)",
                                        extensions: ["*.*"]
                                    }]
                                });
                            o && await i(t, o)
                        })(m);
                        break;
                    case "save":
                        o.onclick = () => s(m);
                        break;
                    case "saveas":
                        o.onclick = () => d(m);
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
                                a && (a.wordWrapEnabled = !a.wordWrapEnabled, a.textfield.style.whiteSpace = a.wordWrapEnabled ? "pre-wrap" : "pre", a.textfield.style.overflowX = a.wordWrapEnabled ? "hidden" : "auto", e && (e.innerHTML = a.wordWrapEnabled ? "<span>✓ Word Wrap</span>" : "<span>Word Wrap</span>"))
                            })(m, o), localStorage.setItem("notepadWordWrap", w.wordWrapEnabled)
                        };
                        break;
                    case "font":
                        o.onclick = () => (async a => {
                            const i = n(a);
                            if (!i) return;
                            const o = document.createElement("div");
                            var l, s, d, r;
                            o.innerHTML = (l = i.currentFontFamily, s = i.currentFontStyle, d = i.currentFontWeight, r = parseInt(i.currentFontSize), `\n        <div style="padding: 15px; font-family: Tahoma, sans-serif; font-size: 11px; width:420px;">\n            <div style="display: flex; margin-bottom: 10px;">\n                <div style="margin-right: 10px; width: 170px;">\n                    <label for="notepad-font-family">Font:</label><br>\n                    <input type="text" id="notepad-font-family-input" list="notepad-font-family-list" value="${l}" style="width:100%; margin-bottom:5px;">\n                    <datalist id="notepad-font-family-list">\n                        ${[...new Set(t.map(t=>t.name))].map(t=>`<option value="${t}">`).join("")}\n                    </datalist>\n                    <select id="notepad-font-family-select" size="4" style="width:100%; height: 80px;">\n                        ${[...new Set(t.map(t=>t.name))].map(t=>`<option>${t}</option>`).join("")}\n                    </select>\n                </div>\n                <div style="margin-right: 10px; width: 110px;">\n                    <label for="notepad-font-style">Font style:</label><br>\n                    <input type="text" id="notepad-font-style-input" list="notepad-font-style-list" value="${"bold"===d&&"italic"===s?"Bold Italic":"bold"===d?"Bold":"italic"===s?"Italic":"Regular"}" style="width:100%; margin-bottom:5px;">\n                    <datalist id="notepad-font-style-list">\n                        <option value="Regular">\n                        <option value="Italic">\n                        <option value="Bold">\n                        <option value="Bold Italic">\n                    </datalist>\n                    <select id="notepad-font-style-select" size="4" style="width:100%; height: 80px;">\n                        <option>Regular</option>\n                        <option>Italic</option>\n                        <option>Bold</option>\n                        <option>Bold Italic</option>\n                    </select>\n                </div>\n                <div style="width: 70px;">\n                    <label for="notepad-font-size">Size:</label><br>\n                    <input type="text" id="notepad-font-size-input" list="notepad-font-size-list" value="${r}" style="width:100%; margin-bottom:5px;">\n                    <datalist id="notepad-font-size-list">\n                        ${[8,9,10,11,12,14,16,18,20,22,24,26,28,36,48,72].map(t=>`<option value="${t}">`).join("")}\n                    </datalist>\n                    <select id="notepad-font-size-select" size="4" style="width:100%; height: 80px;">\n                        ${[8,9,10,11,12,14,16,18,20,22,24,26,28,36,48,72].map(t=>`<option>${t}</option>`).join("")}\n                    </select>\n                </div>\n            </div>\n            <fieldset style="margin-bottom: 10px; padding: 10px;">\n                <legend>Sample</legend>\n                <div id="notepad-font-sample" style="height: 50px; overflow: hidden; background-color: white; text-align: center; line-height: 50px; font-size:16px;">AaBbYyZz</div>\n            </fieldset>\n            <div style="text-align: right; margin-top: 15px;">\n                <winbutton id="notepad-font-ok" class="default" style="margin-right: 5px;"><btnopt>OK</btnopt></winbutton>\n                <winbutton id="notepad-font-cancel"><btnopt>Cancel</btnopt></winbutton>\n            </div>\n        </div>\n    `);
                            const c = wm.createNewWindow("notepadFontDialog", o, {
                                parent: a,
                                skipIteratedPosition: !0
                            });
                            wm.setCaption(c, "Font"), wm.setSize(c, "auto", "auto"), wm.setDialog(c), wm.removeIcon(c);
                            const p = o.querySelector("#notepad-font-family-input"),
                                m = o.querySelector("#notepad-font-family-select"),
                                u = o.querySelector("#notepad-font-style-input"),
                                w = o.querySelector("#notepad-font-style-select"),
                                f = o.querySelector("#notepad-font-size-input"),
                                g = o.querySelector("#notepad-font-size-select"),
                                y = o.querySelector("#notepad-font-sample"),
                                b = () => {
                                    let t = "normal",
                                        e = "normal";
                                    const n = u.value.toLowerCase();
                                    n.includes("bold") && (t = "bold"), n.includes("italic") && (e = "italic"), y.style.fontFamily = p.value || "Lucida Console", y.style.fontSize = (f.value || "14") + "px", y.style.fontWeight = t, y.style.fontStyle = e
                                };
                            m.value = i.currentFontFamily, "bold" === i.currentFontWeight && "italic" === i.currentFontStyle ? w.value = "Bold Italic" : "bold" === i.currentFontWeight ? w.value = "Bold" : "italic" === i.currentFontStyle ? w.value = "Italic" : w.value = "Regular", g.value = parseInt(i.currentFontSize).toString(), p.value = m.value, u.value = w.value, f.value = g.value, b(), p.oninput = b, u.oninput = b, f.oninput = b, p.onchange = () => {
                                m.value = p.value, b()
                            }, u.onchange = () => {
                                w.value = u.value, b()
                            }, f.onchange = () => {
                                g.value = f.value, b()
                            }, m.onchange = () => {
                                p.value = m.value, b()
                            }, w.onchange = () => {
                                u.value = w.value, b()
                            }, g.onchange = () => {
                                f.value = g.value, b()
                            }, o.querySelector("#notepad-font-ok").onclick = () => {
                                i.currentFontFamily = p.value || "Lucida Console";
                                const t = u.value.toLowerCase();
                                i.currentFontWeight = t.includes("bold") ? "bold" : "normal", i.currentFontStyle = t.includes("italic") ? "italic" : "normal", i.currentFontSize = (f.value || "14") + "px", e(i), localStorage.setItem("notepadDefaultFontFamily", i.currentFontFamily), localStorage.setItem("notepadDefaultFontSize", i.currentFontSize), localStorage.setItem("notepadDefaultFontStyle", i.currentFontStyle), localStorage.setItem("notepadDefaultFontWeight", i.currentFontWeight), wm.closeWindow(c)
                            }, o.querySelector("#notepad-font-cancel").onclick = () => {
                                wm.closeWindow(c)
                            }
                        })(m);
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
                                    appName: "Microsoft® Notepad",
                                    dialogTitle: "Notepad",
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
                u._notepadState && delete u._notepadState
            }, {
                once: !0
            }), m
        }
    })
}();