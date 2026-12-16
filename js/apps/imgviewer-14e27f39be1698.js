! function() {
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
            t.fitToWindow ? (t.imageElement.style.maxWidth = "100%", t.imageElement.style.maxHeight = "100%", t.imageElement.style.width = "auto", t.imageElement.style.height = "auto", e = 1, i = 0, a = 0, t.currentTranslateX = 0, t.currentTranslateY = 0, t.currentZoom = 1) : (t.imageElement.style.maxWidth = "none", t.imageElement.style.maxHeight = "none", t.imageElement.style.width = "auto", t.imageElement.style.height = "auto"), t.imageElement.style.transform = `translate(-50%, -50%) translate(${i}px, ${a}px) scale(${e}) rotate(${t.currentRotation}deg)`, t.imageWrapperElement.style.cursor = t.fitToWindow ? "url('/res/ui/cursors/default.png') 0 0, url('/res/ui/cursors/default.cur'), default" : "url('/res/ui/cursors/link.png') 4 0, url('/res/ui/cursors/link.cur'), pointer"
        },
        i = async (i, a) => {
            const n = t(i);
            if (a && n) try {
                const t = await dm.open(a);
                if (!t) throw new Error("File not found.");
                if ("file" !== t.type) throw new Error("Cannot open folder.");
                const o = t.content;
                if (!(o instanceof Blob && o.type.startsWith("image/"))) throw new Error(`"${dm.basename(a)}" is not a recognized image.`);
                const r = URL.createObjectURL(o);
                n.imageElement.src = r, n.currentFilePath = a, wm.setCaption(i, `${dm.basename(a)} - Windows 图片和传真查看器`), n.imageElement.onload = () => {
                    n.currentRotation = 0, n.currentTranslateX = 0, n.currentTranslateY = 0, n.fitToWindow = !0, n.currentZoom = 1, e(n), n.imageElement.onload = null
                }, n.imageElement.onerror = () => {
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
    registerApp({
        _template: null,
        setup: async function() {
            this._template = document.createElement("template"), this._template.innerHTML = '\n        <appcontentholder class="imgviewer">\n            <imagewrapper style="overflow: hidden; position: relative; cursor: grab;">\n                <span class="imagehelper"></span>\n                <img name="imageholder" referrerpolicy="no-referrer" src="res/icons/empty.png"\n                     draggable="false"\n                     style="transform-origin: center center; position: absolute; top: 50%; left: 50%; transform: translate(-50%, -50%) scale(1) rotate(0deg); transition: transform 0.05s linear;">\n            </imagewrapper>\n            <imgviewcontrols>\n                <ul>\n                    <li data-action="previous-image" title="Previous Image"></li>\n                    <li data-action="next-image" title="Next Image"></li>\n                    <divide></divide>\n                    <li data-action="zoom-actual" title="Actual Size"></li>\n                    <li data-action="zoom-fit" title="Fit to Window"></li>\n                    <li data-action="slideshow" title="Start Slideshow" class="disabled"></li>\n                    <divide></divide>\n                    <li data-action="zoom-in" title="Zoom In"></li>\n                    <li data-action="zoom-out" title="Zoom Out"></li>\n                    <divide></divide>\n                    <li data-action="rotate-ccw" title="Rotate Counter Clockwise"></li>\n                    <li data-action="rotate-cw" title="Rotate Clockwise"></li>\n                    <divide></divide>\n                    <li data-action="delete-image" title="Delete"></li>\n                    <li data-action="print-image" title="Print" class="disabled"></li>\n                    <li data-action="save-image" title="Save As" class="disabled"></li>\n                    <li data-action="open-paint" title="Open with Paint"></li>\n                    <divide></divide>\n                    <li data-action="help-imgviewer" title="Help" class="disabled"></li>\n                </ul>\n            </imgviewcontrols>\n        </appcontentholder>\n    '
        },
        start: async function(r = {}) {
            const l = r.filePath || ("string" == typeof r.contents ? r.contents : null);
            var s = this._template.content.firstElementChild.cloneNode(!0),
                c = wm.createNewWindow("imgviewer", s),
                d = wm._windows[c];
            const m = t(c);
            return wm.setIcon(c, "imgviewer.png"), wm.setCaption(c, "Windows 图片和传真查看器"), wm.setSize(c, 640, 400), l ? await i(c, l) : m.imageElement.src = "res/icons/empty.png", d.querySelectorAll("imgviewcontrols li[data-action]").forEach(r => {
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
                                title: "Confirm Delete",
                                text: `Are you sure you want to delete "${o}"?`,
                                icon: "question",
                                buttons: [
                                    ["Yes", async t => {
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
                                                title: "Delete Error",
                                                text: `Could not delete "${o}": ${t.message}`
                                            })
                                        }
                                    }],
                                    ["No", t => wm.closeWindow(t.target.closest("app").id)]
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
                                title: "Open with Paint",
                                text: "No image is currently loaded to open in Paint.",
                                icon: "info"
                            })
                        }
                }
            }), m.imageWrapperElement.addEventListener("pointerdown", i => {
                i.preventDefault(), m.fitToWindow || ((i, a) => {
                    const n = t(i);
                    if (!n || n.fitToWindow) return;
                    n.isPanning = !0, n.imageWrapperElement.style.cursor = "grabbing", n.panStartX = a.clientX, n.panStartY = a.clientY, n.panStartTranslateX = n.currentTranslateX, n.panStartTranslateY = n.currentTranslateY;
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
                            a && (a.isPanning = !1, a.imageWrapperElement.style.cursor = a.fitToWindow ? "default" : "grab", document.removeEventListener("pointermove", i), a._panMoveHandler = null, a._panUpHandler = null)
                        })(i, o);
                    n._panMoveHandler = o, n._panUpHandler = r, document.addEventListener("pointermove", n._panMoveHandler), document.addEventListener("pointerup", n._panUpHandler, {
                        once: !0
                    })
                })(c, i)
            }), m.imageWrapperElement.addEventListener("dragstart", t => t.preventDefault()), d.addEventListener("wm:windowClosed", () => {
                const e = t(c);
                d._imgViewerState && delete d._imgViewerState, e && e._panMoveHandler && document.removeEventListener("pointermove", e._panMoveHandler), e && e._panUpHandler && document.removeEventListener("pointerup", e._panUpHandler)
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
    })
}();