export default (function() {
    // 缩放、平移和松开鼠标共用一条规则，切换指针方案时也无需重新打开图片。
    function syncCursor(state) {
        state.imageWrapperElement.style.cursor = state.fitToWindow ? "var(--xp-cursor-default, inherit)"
            : state.isPanning ? "grabbing" : "var(--xp-cursor-pointer, pointer)";
    }
    const t = t => {
            const e = wm._windows[t];
            return e ? (e._imgViewerState || (e._imgViewerState = {
                currentFilePath: null,
                currentDirectoryFiles: [],
                currentIndexInDir: -1,
                imageElement: e.querySelector("[name=imageholder]"),
                imageWrapperElement: e.querySelector("imagewrapper"),
                currentZoom: 1,
                currentRotation: 0,
                fitToWindow: !0,
                isPanning: !1,
                panStartX: 0,
                panStartY: 0,
                panStartTranslateX: 0,
                panStartTranslateY: 0,
                currentTranslateX: 0,
                currentTranslateY: 0
            }), e._imgViewerState) : null
        },
        e = t => {
            if (!t || !t.imageElement) return;
            let e = t.currentZoom,
                i = t.currentTranslateX,
                a = t.currentTranslateY;
            t.fitToWindow ? (t.imageElement.style.maxWidth = "100%", t.imageElement.style.maxHeight = "100%", t.imageElement.style.width = "auto", t.imageElement.style.height = "auto", e = 1, i = 0, a = 0, t.currentTranslateX = 0, t.currentTranslateY = 0, t.currentZoom = 1) : (t.imageElement.style.maxWidth = "none", t.imageElement.style.maxHeight = "none", t.imageElement.style.width = "auto", t.imageElement.style.height = "auto"), t.imageElement.style.transform = `translate(-50%, -50%) translate(${i}px, ${a}px) scale(${e}) rotate(${t.currentRotation}deg)`, syncCursor(t)
        },
        i = async (i, a) => {
            const n = t(i);
            if (a && n) try {
                const t = await dm.open(a);
                if (!n.imageElement.isConnected) return;
                if (!t) throw new Error("找不到文件。");
                if ("file" !== t.type) throw new Error("无法打开文件夹。");
                const o = t.content;
                if (!(o instanceof Blob && o.type.startsWith("image/"))) throw new Error(`"${dm.basename(a)}" 不是可识别的图片。`);
                const r = URL.createObjectURL(o);
                n.imageElement.src = r, n.currentFilePath = a, wm.setCaption(i, `${dm.basename(a)} - Windows 图片和传真查看器`), n.imageElement.onload = () => {
                    n.currentRotation = 0, n.currentTranslateX = 0, n.currentTranslateY = 0, n.fitToWindow = !0, n.currentZoom = 1, e(n), n.imageElement.onload = null
                }, n.imageElement.onerror = () => {
                    if (!n.imageElement.isConnected) return;
                    dialogHandler.spawnDialog({
                        icon: "error",
                        title: "图片加载错误",
                        text: `无法显示图片：${dm.basename(a)}`
                    }), n.imageElement.src = "res/icons/empty.png", n.imageElement.onload = null
                };
                const l = dm.dirname(a),
                    s = await dm.list(l);
                n.currentDirectoryFiles = s.filter(t => "file" === t.type && t.name.match(/\.(jpe?g|png|gif|bmp|webp|tiff?)$/i)).sort((t, e) => t.name.toLowerCase().localeCompare(e.name.toLowerCase())), n.currentIndexInDir = n.currentDirectoryFiles.findIndex(t => t.id === a)
            } catch (t) {
                if (!n.imageElement.isConnected) return;
                dialogHandler.spawnDialog({
                    icon: "error",
                    title: "图片错误",
                    text: `无法加载图片“${dm.basename(a)}”：<br>${t.message}`
                }), n.imageElement.src = "res/icons/empty.png", wm.setCaption(i, "Windows 图片和传真查看器"), n.currentDirectoryFiles = [], n.currentIndexInDir = -1
            }
        },
        a = async (e, a) => {
            const n = t(e);
            if (!n || 0 === n.currentDirectoryFiles.length) return;
            let o = n.currentIndexInDir + a;
            o < 0 && (o = n.currentDirectoryFiles.length - 1), o >= n.currentDirectoryFiles.length && (o = 0), o !== n.currentIndexInDir && n.currentDirectoryFiles[o] && await i(e, n.currentDirectoryFiles[o].id)
        },
        n = (i, a) => {
            const n = t(i);
            if (!n) return;
            n.fitToWindow = !1;
            let o = n.currentZoom * a;
            o < .1 && (o = .1), o > 10 && (o = 10), n.currentZoom = o, e(n)
        },
        o = (i, a) => {
            const n = t(i);
            n && (n.currentRotation = (n.currentRotation + a + 360) % 360, e(n))
        };
    return {
        _template: null,
        setup: async function() {
            this._template = document.createElement("template"), this._template.innerHTML = '\n        <appcontentholder class="imgviewer">\n            <imagewrapper style="overflow: hidden; position: relative; cursor: var(--xp-cursor-default, inherit);">\n                <span class="imagehelper"></span>\n                <img name="imageholder" referrerpolicy="no-referrer" src="res/icons/empty.png"\n                     draggable="false"\n                     style="transform-origin: center center; position: absolute; top: 50%; left: 50%; transform: translate(-50%, -50%) scale(1) rotate(0deg); transition: transform 0.05s linear;">\n            </imagewrapper>\n            <imgviewcontrols>\n                <ul>\n                    <li data-action="previous-image" title="上一张图片"></li>\n                    <li data-action="next-image" title="下一张图片"></li>\n                    <divide></divide>\n                    <li data-action="zoom-actual" title="实际大小"></li>\n                    <li data-action="zoom-fit" title="最适合窗口"></li>\n                    <li data-action="slideshow" title="开始幻灯片放映" class="disabled"></li>\n                    <divide></divide>\n                    <li data-action="zoom-in" title="放大"></li>\n                    <li data-action="zoom-out" title="缩小"></li>\n                    <divide></divide>\n                    <li data-action="rotate-ccw" title="逆时针旋转"></li>\n                    <li data-action="rotate-cw" title="顺时针旋转"></li>\n                    <divide></divide>\n                    <li data-action="delete-image" title="删除"></li>\n                    <li data-action="print-image" title="打印" class="disabled"></li>\n                    <li data-action="save-image" title="另存为" class="disabled"></li>\n                    <li data-action="open-paint" title="用画图打开"></li>\n                    <divide></divide>\n                    <li data-action="help-imgviewer" title="帮助" class="disabled"></li>\n                </ul>\n            </imgviewcontrols>\n        </appcontentholder>\n    '
        },
        start: async function(r = {}) {
            const l = r.filePath || ("string" == typeof r.contents ? r.contents : null);
            var s = this._template.content.firstElementChild.cloneNode(!0),
                c = wm.createNewWindow("imgviewer", s),
                d = wm._windows[c];
            const m = t(c);
            wm.setIcon(c, "imgviewer.png");
            wm.setCaption(c, "Windows 图片和传真查看器");
            wm.setSize(c, 640, 400);
            // 建窗时就把焦点从资源管理器的文件图标交给查看器，异步读取完成时不再抢焦点。
            m.imageWrapperElement.tabIndex = -1;
            m.imageWrapperElement.focus({ preventScroll: true });
            if (l) await i(c, l);
            if (!d.isConnected) return;
            return d.querySelectorAll("imgviewcontrols li[data-action]").forEach(r => {
                switch (r.dataset.action) {
                    case "previous-image":
                        r.onclick = () => a(c, -1);
                        break;
                    case "next-image":
                        r.onclick = () => a(c, 1);
                        break;
                    case "zoom-actual":
                        r.onclick = () => (i => {
                            const a = t(i);
                            a && (a.fitToWindow = !1, a.currentZoom = 1, a.currentTranslateX = 0, a.currentTranslateY = 0, e(a))
                        })(c);
                        break;
                    case "zoom-fit":
                        r.onclick = () => (i => {
                            const a = t(i);
                            a && (a.fitToWindow = !0, a.currentZoom = 1, a.currentTranslateX = 0, a.currentTranslateY = 0, e(a))
                        })(c);
                        break;
                    case "zoom-in":
                        r.onclick = () => n(c, 1.25);
                        break;
                    case "zoom-out":
                        r.onclick = () => n(c, .8);
                        break;
                    case "rotate-ccw":
                        r.onclick = () => o(c, -90);
                        break;
                    case "rotate-cw":
                        r.onclick = () => o(c, 90);
                        break;
                    case "delete-image":
                        r.onclick = () => (async e => {
                            const a = t(e);
                            if (!a || !a.currentFilePath) return;
                            const n = a.currentFilePath,
                                o = dm.basename(n);
                            dialogHandler.spawnDialog({
                                title: "确认删除",
                                text: `确定要删除"${o}"吗？`,
                                icon: "warning",
                                buttons: [
                                    ["是", async t => {
                                        wm.closeWindow(t.target.closest("app").id);
                                        try {
                                            await dm.delete(n);
                                            const t = a.currentIndexInDir;
                                            if (a.currentDirectoryFiles.splice(t, 1), 0 === a.currentDirectoryFiles.length) wm.closeWindow(e);
                                            else {
                                                let n = t;
                                                n >= a.currentDirectoryFiles.length && (n = a.currentDirectoryFiles.length - 1), n >= 0 && a.currentDirectoryFiles[n] ? await i(e, a.currentDirectoryFiles[n].id) : wm.closeWindow(e)
                                            }
                                        } catch (t) {
                                            dialogHandler.spawnDialog({
                                                title: "删除错误",
                                                icon: "error",
                                                text: `无法删除"${o}"：${t.message}`
                                            })
                                        }
                                    }],
                                    ["否", t => wm.closeWindow(t.target.closest("app").id)]
                                ]
                            })
                        })(c);
                        break;
                    case "open-paint":
                        r.classList.remove("disabled"), r.onclick = async () => {
                            const e = t(c);
                            if (e && e.currentFilePath) {
                                const t = await apps.load("mspaint", {
                                    filePath: e.currentFilePath
                                });
                                t && "function" == typeof t.start && await t.start({
                                    filePath: e.currentFilePath
                                })
                            } else dialogHandler.spawnDialog({
                                title: "用画图打开",
                                text: "当前没有加载可在画图中打开的图片。",
                                icon: "error"
                            })
                        }
                }
            }), m.imageWrapperElement.addEventListener("pointerdown", i => {
                i.preventDefault(), m.fitToWindow || ((i, a) => {
                    const n = t(i);
                    if (!n || n.fitToWindow) return;
                    n.isPanning = !0, syncCursor(n), n.panStartX = a.clientX, n.panStartY = a.clientY, n.panStartTranslateX = n.currentTranslateX, n.panStartTranslateY = n.currentTranslateY;
                    const o = (i => a => {
                            const n = t(i);
                            if (!n || !n.isPanning || n.fitToWindow) return;
                            const o = a.clientX - n.panStartX,
                                r = a.clientY - n.panStartY;
                            n.currentTranslateX = n.panStartTranslateX + o, n.currentTranslateY = n.panStartTranslateY + r;
                            const l = n.imageWrapperElement.getBoundingClientRect(),
                                s = n.imageElement.naturalWidth * n.currentZoom,
                                c = n.imageElement.naturalHeight * n.currentZoom,
                                d = Math.max(0, (s - l.width) / 2),
                                m = Math.max(0, (c - l.height) / 2);
                            n.currentTranslateX = Math.max(-d, Math.min(d, n.currentTranslateX)), n.currentTranslateY = Math.max(-m, Math.min(m, n.currentTranslateY)), e(n)
                        })(i),
                        r = ((e, i) => () => {
                            const a = t(e);
                            a && (a.isPanning = !1, syncCursor(a), document.removeEventListener("pointermove", i), document.removeEventListener("pointerup", r), document.removeEventListener("pointercancel", r), a._panMoveHandler = null, a._panUpHandler = null)
                        })(i, o);
                    n._panMoveHandler = o, n._panUpHandler = r, document.addEventListener("pointermove", n._panMoveHandler), document.addEventListener("pointerup", r), document.addEventListener("pointercancel", r)
                })(c, i)
            }), m.imageWrapperElement.addEventListener("dragstart", t => t.preventDefault()), d.addEventListener("wm:windowClosed", () => {
                const e = t(c);
                d._imgViewerState && delete d._imgViewerState, e && e._panMoveHandler && document.removeEventListener("pointermove", e._panMoveHandler), e && e._panUpHandler && (document.removeEventListener("pointerup", e._panUpHandler), document.removeEventListener("pointercancel", e._panUpHandler))
            }, {
                once: !0
            }), m.imageWrapperElement.addEventListener("wheel", e => {
                if (e.preventDefault(), !t(c)) return;
                const i = e.deltaY < 0 ? 1.1 : 1 / 1.1;
                n(c, i)
            }, {
                passive: !1
            }), c
        }
    };
})();