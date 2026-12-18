import { setupDisplaySelectors } from "../deskSelect.js";

export default (function() {
    const t = [0, 86.5, 115, 143, 143, 164, 172, 172, -143, -143, -115, -115, -57, -57, -28, -28, 0, 0, 0, 28, 28, 57, 57, 270],
        o = [0, 1, 1, 1, .5, 1.8, 1, .3, 1, .48, 1, .51, 1, .51, 1, .51, .51, .3, .045, 1, .46, 1, .48, 1.5],
        a = {
            name: "Sample Playlist",
            songDisplayNames: ["Windows Welcome Music", "David Byrne - Like Humans Do", "New Stories - Highway Blues", "Beethoven's Symphony No. 9 (Scherzo)"],
            songVFSPaths: ["C:/WINDOWS/system32/oobe/images/title.wma", "C:/Documents and Settings/All Users/Shared Music/Sample Music/David Byrne - Like Humans Do.mp3", "C:/Documents and Settings/All Users/Shared Music/Sample Music/New Stories - Highway Blues.mp3", "C:/Documents and Settings/All Users/Shared Music/Sample Music/Beethoven's Symphony No. 9 (Scherzo).mp3"]
        };
    return {
        _template: null,
        _singleInstance: !0,
        _instanceIdentifier: "wmp",
        setup: async function() {
            this._template = document.createElement("template"), this._template.innerHTML = '\n        <appcontentholder>\n            <appnavigation>\n                <ul class="appmenus">\n                    <li id="wmp-file-menu">文件\n                        <ul class="submenu">\n                            <li data-action="open-media-files">打开媒体文件...</li>\n                            <li class="divider"></li>\n                            <li data-action="clear-playlist">清除当前播放列表</li>\n                            <li class="divider"></li>\n                            <li data-action="exit-wmp">退出</li>\n                        </ul>\n                    </li>\n                    <li id="viewmenu" title="更改 WMP 外观">外观</li>\n                    <li class="disabled" aria-disabled="true" title="未实现">播放</li>\n                    <li class="disabled" aria-disabled="true" title="未实现">工具</li>\n                    <li id="helpmenu">帮助</li>\n                </ul>\n            </appnavigation>\n            <wmpmainframe>\n                <wmpcolorifier>\n                <div class="shapeshader hideable" id="topleft">\n                    <div class="wmpshape"></div>\n                </div>\n                <div class="wmpshapeholder hideable" id="topleft">\n                    <div class="wmpshape"></div>\n                </div>\n                <div class="shapeshader" id="topright">\n                    <div class="wmpshape"></div>\n                </div>\n                <div class="wmpshapeholder" id="topright">\n                    <div class="wmpshape"></div>\n                    <label hidden for="playlistselector">当前播放列表</label>\n                    <select id="playlistselector" title="当前播放列表">\n                        <option id="wmp-currentplaylist-option">当前播放列表</option>\n                    </select>\n                    <div id="windowcontrols">\n                        <div id="minimize" title="最小化">_</div><div id="maximize" title="最大化">🗖</div><div id="close" title="关闭">✕</div>\n                    </div>\n                </div>\n                <div class="shapeshader hideable" id="bottomleft">\n                    <div class="wmpshape"></div>\n                </div>\n                <div class="wmpshapeholder hideable" id="bottomleft">\n                    <div class="wmpshape"></div>\n                </div>\n                <div id="brand"><img src="res/ui/wmp/xplogo_small.png"></div>\n                <div class="shapeshader" id="ctrlleft">\n                    <div class="wmpshape"></div>\n                </div>\n                <div class="wmpshapeholder" id="ctrlleft">\n                    <div class="wmpshape"></div>\n                </div>\n                <div class="shapeshader" id="ctrlmid">\n                    <div class="wmpshape"></div>\n                </div>\n                <div class="wmpshapeholder" id="ctrlmid">\n                    <div class="wmpshape"></div>\n                </div>\n                <div class="shapeshader" id="ctrlright">\n                    <div class="wmpshape"></div>\n                </div>\n                <div class="wmpshapeholder" id="ctrlright">\n                    <div class="wmpshape"></div>\n                </div>\n                <div id="navcollapsed"></div>\n                <div id="nav" class="hideable xp-scroll">\n                    <div id="nowplaying" class="navitem expands selected">正在播放<div class="expander"></div></div>\n                    <div id="skins" class="navitem">外观选择器</div>\n                    <div id="guide" class="navitem disabled" role="button" aria-disabled="true">媒体指南</div>\n                    <div id="rip" class="navitem disabled" role="button" aria-disabled="true">从 CD 复制</div>\n                    <div id="library" class="navitem">媒体库</div>\n                    <div id="radio" class="navitem disabled" role="button" aria-disabled="true">收音机调谐器</div>\n                    <div id="burn" class="navitem disabled" role="button" aria-disabled="true">复制到 CD 或设备</div>\n                    <div id="premium" class="navitem expands disabled" role="button" aria-disabled="true">高级服务<div class="expander"></div></div>\n\n                    <div id="brand"><img src="res/ui/wmp/xplogo_small.png"></div>\n                </div>\n                <div id="navtoggle" title="显示/隐藏导航窗格"><div id="arrow">></div></div>\n                <div id="topmetal">\n                    <div class="metaledge left"></div>\n                    <fnbutton id="toggleUIFrame" class="active" title="显示/隐藏菜单栏和框架"></fnbutton>\n                    <div class="metaledge right"></div>\n                    <fnbutton id="shuffle" class="disabled" role="button" aria-disabled="true" title="随机播放（未实现）"></fnbutton>\n                    <fnbutton id="equalizer" class="disabled" role="button" aria-disabled="true" title="均衡器（未实现）"></fnbutton>\n                    <fnbutton id="playlist" class="active" title="显示/隐藏播放列表"></fnbutton>\n                </div>\n                <div id="tinyblue"></div>\n                <div id="sidemetal">\n                    <div class="metaledge top"></div>\n                </div>\n                <div id="lowermetal">\n                    <div class="metaledge left"></div>\n                    <fnbutton id="colorswitch" title="切换配色方案"></fnbutton>\n                    <fnbutton id="skinmode" title="切换到外观模式（迷你播放器）"></fnbutton>\n                </div>\n                <div id="cornermetal">\n                    <div id="wmpresizer"></div>\n                </div>\n                <wmpcontent>\n                    <div id="playbackcontainer">\n                        <span id="artistname"></span>\n                        <span id="songname"></span>\n                        <canvas id="visualizer"></canvas>\n                        <video id="playbackHolder" src="" crossorigin="anonymous" style="display:none; width:100%; height:100%; object-fit:contain;"></video>\n                        <div id="viscontrols">\n                            <fnbutton id="visgroups" class="disabled" role="button" aria-disabled="true" title="切换可视化组（未实现）"><buttonbody></buttonbody></fnbutton>\n                            <fnbutton id="prevvis" title="上一个可视化效果"><buttonbody></buttonbody></fnbutton>\n                            <fnbutton id="nextvis" title="下一个可视化效果"><buttonbody></buttonbody></fnbutton>\n                            <span id="visName">条形和波形：条形</span>\n                            <fnbutton id="fullscreen" title="切换全屏可视化效果/视频"><buttonbody></buttonbody></fnbutton>\n                        </div>\n                    </div>\n                    <div id="playlistcontainer"><ul></ul></div>\n                    <div id="statusbar"><span id="info">就绪</span></div>\n                </wmpcontent>\n                <playbackcontrols>\n                    <div id="rewind" title="快退（上一曲目）"></div>\n                    <div id="seekbar">\n                        <div id="seekbg"></div>\n                        <div id="seekfill"></div>\n                        <div id="seekpointer"></div>\n                    </div>\n                    <div id="ffwd" title="快进（下一曲目）"></div>\n                    <fnbutton id="playpause" title="播放/暂停"><buttonbody></buttonbody></fnbutton>\n                    <fnbutton id="stop" title="停止"><buttonbody></buttonbody></fnbutton>\n                    <fnbutton id="prev" title="上一曲目"><buttonbody></buttonbody></fnbutton>\n                    <fnbutton id="next" title="下一曲目"><buttonbody></buttonbody></fnbutton>\n                    <fnbutton id="mute" title="静音/取消静音"><buttonbody></buttonbody></fnbutton>\n                    <div id="volbar">\n                        <div id="volbg"></div>\n                        <div id="volfill"></div>\n                        <div id="volpointer"></div>\n                    </div>\n                </playbackcontrols>\n                <div id="progress">00:00</div>\n                </wmpcolorifier>\n            </wmpmainframe>\n            <div id="wmp9brand"><img src="res/ui/wmp/xplogo_small.png"></div>\n        </appcontentholder>\n    '
        },
        handleNewData: async function(n = {}) {
            const i = wm._desktop.querySelector(`app#${this.hWnd}`);
            i && i._wmpState && n.filePath && i._wmpAppInstance && "function" == typeof i._wmpAppInstance.addMediaByVFSPath && await i._wmpAppInstance.addMediaByVFSPath(n.filePath, !1)
        },
        start: async function(s = {}) {
            // 先显示真正的窗口；外观下载期间不能让点击穿透到后面的资源管理器。
            const loading = document.createElement("div");
            loading.setAttribute("role", "status");
            loading.textContent = "正在加载 Windows Media Player…";
            loading.style.cssText = "display:grid;place-items:center;height:100%";
            const d = wm.createNewWindow("wmp", loading),
                r = wm._windows[d];
            wm.setIcon(d, "wmplayer.png");
            wm.setCaption(d, "Windows Media Player");
            wm.setSize(d, 640, 532);
            const c = r._wmpState = {
                hWnd: d,
                currentColorSet: 0,
                navPaneVisible: !0,
                miniPlayerEnabled: !1,
                UIFrameHidden: !1,
                playlistHidden: !1,
                visualizers: ["条形", "海洋薄雾", "火焰风暴", "封面"],
                selectedVis: 0,
                currentCoverArtImage: null,
                songDisplayNames: [],
                songPlayableSources: [],
                songVFSPaths: [],
                songBlobs: [],
                songCoverArtData: [],
                songIndex: 0,
                playing: !1,
                killVizProcess: !1,
                audioContext: null,
                audioAnalyzer: null,
                audioSource: null,
                currentObjectUrls: new Set
            };
            this.hWnd = d;
            r._wmpAppInstance = this;
            // 旧版按序切换到未随站点发布的 WMP 9/10。这里仅使用随附的 WMP 8 布局。
            localStorage.removeItem(`${shell._currentUser}.wmpVersion`);
            const skin = document.createElement("link");
            skin.rel = "stylesheet";
            skin.href = `css/wmp8.css?v=${window.CURRENT_APP_VERSION}`;
            r.addEventListener("wm:windowClosed", () => skin.remove(), { once: true });
            const loaded = await new Promise(resolve => {
                skin.onload = () => resolve(true);
                skin.onerror = () => resolve(false);
                document.head.append(skin)
            });
            if (!r.isConnected) return;
            if (!loaded) {
                wm.closeWindow(d);
                xpAlert("无法加载播放器外观。请检查网络连接后重新打开播放器。", "Windows Media Player", "error");
                return
            }
            // 仅替换客户区，保留加载期间用户更改的窗口位置、大小、层级和最小化状态。
            loading.replaceWith(this._template.content.firstElementChild.cloneNode(true));
            const m = r.querySelector("wmpcolorifier"),
                v = r.querySelector("wmpcontent"),
                f = r.querySelector("#navtoggle"),
                w = r.querySelector("#navcollapsed"),
                y = r.querySelector("#toggleUIFrame"),
                b = r.querySelector("#playlist"),
                h = r.querySelector("#wmpresizer"),
                g = r.querySelector("#topmetal"),
                S = r.querySelector("#minimize"),
                k = r.querySelector("#maximize"),
                C = r.querySelector("#close"),
                x = r.querySelector("#colorswitch"),
                P = r.querySelector("#skinmode"),
                N = r.querySelector("#playbackHolder"),
                M = r.querySelector("#playlistcontainer ul"),
                $ = r.querySelector("#viewmenu"),
                A = r.querySelector("#helpmenu"),
                z = r.querySelector("#artistname"),
                F = r.querySelector("#songname"),
                I = r.querySelector("#statusbar #info"),
                B = r.querySelector("#progress"),
                U = r.querySelector("#visualizer"),
                D = r.querySelector("#prevvis"),
                H = r.querySelector("#nextvis"),
                V = r.querySelector("#visName"),
                E = r.querySelector("#fullscreen"),
                _ = r.querySelector("#playpause"),
                W = r.querySelector("#stop"),
                L = r.querySelector("#prev"),
                O = r.querySelector("#next"),
                R = r.querySelector("#mute"),
                j = r.querySelector("#seekbar"),
                q = r.querySelector("#seekfill"),
                G = r.querySelector("#seekpointer"),
                K = r.querySelector("#volbar"),
                J = r.querySelector("#volfill"),
                Q = r.querySelector("#volpointer"),
                X = r.querySelector("appcontrols .closebtn");
            setupDisplaySelectors(r);
            const pages = r.querySelectorAll("#nav #nowplaying, #nav #skins, #nav #library");
            const panel = document.createElement("section");
            panel.className = "wmp-page";
            panel.hidden = true;
            v.append(panel);
            for (const page of pages) {
                page.tabIndex = 0;
                page.setAttribute("role", "button");
                page.setAttribute("aria-pressed", String(page.classList.contains("selected")));
                page.onclick = () => showPage(page.id);
                page.onkeydown = event => {
                    if (event.key === "Enter" || event.key === " ") {
                        event.preventDefault();
                        page.click()
                    }
                }
            }
            r.addEventListener("keydown", event => {
                if (event.key !== "Escape" || panel.hidden || event.defaultPrevented) return;
                showPage("nowplaying");
                r.querySelector("#nav #nowplaying").focus()
            });
            un(!1);
            // 无边框外观会连同普通窗口的激活遮罩一起隐藏，直接在可见播放器上接收激活。
            r.querySelector("wmpmainframe").addEventListener("pointerdown", () => {
                if (r.classList.contains("inactive")) wm.focusWindow(d);
            }, true);
            const Nn = () => wm.closeWindow(c.hWnd);
            C.addEventListener("pointerup", Nn);
            if (X) X.onclick = Nn;
            P.addEventListener("pointerup", () => setMiniPlayer(!c.miniPlayerEnabled));
            $.addEventListener("click", () => showPage("skins"));
            const resize = new ResizeObserver(() => setTimeout(dn, 50));
            const fullscreen = () => setTimeout(dn, 150);
            resize.observe(r.querySelector("appcontents") || r);
            document.addEventListener("fullscreenchange", fullscreen);
            r.addEventListener("wm:windowClosed", () => {
                c.killVizProcess = true;
                resize.disconnect();
                document.removeEventListener("fullscreenchange", fullscreen);
                N.pause();
                if (c.audioContext && c.audioContext.state !== "closed") c.audioContext.close().catch(() => {});
                ln();
                delete r._wmpState
            }, { once: true });
            let Z = U.getContext("2d");
            if (function() {
                    if (c.audioContext || void 0 === (window.AudioContext || window.webkitAudioContext)) {
                        if (!c.audioContext) return
                    } else try {
                        c.audioContext = new(window.AudioContext || window.webkitAudioContext), c.audioAnalyzer = c.audioContext.createAnalyser(), Z.translate(.5, .5), Z.mozImageSmoothingEnabled = !1, c.audioSource = c.audioContext.createMediaElementSource(N), c.audioSource.connect(c.audioAnalyzer), c.audioAnalyzer.connect(c.audioContext.destination)
                    } catch (n) {
                        c.audioContext = null
                    }
                    dn();
                    let n = performance.now(),
                        i = [];
                    requestAnimationFrame(function e(t) {
                        if (c.killVizProcess) return;
                        requestAnimationFrame(e);
                        const o = c.songVFSPaths[c.songIndex] || c.songDisplayNames[c.songIndex];
                        if ("封面" === c.visualizers[c.selectedVis] || "video" === sn(o)) return void("video" === sn(o) && Z && Z.clearRect(0, 0, U.width, U.height));
                        if (!c.playing || !c.audioAnalyzer) return;
                        const a = 1e3 / 24;
                        let s, l, d, r, p, u, m, v, f;
                        if (0 == c.selectedVis) p = 5, u = 1, v = 48, f = 128, d = getComputedStyle(document.documentElement).getPropertyValue("--visualizerBars"), r = getComputedStyle(document.documentElement).getPropertyValue("--visualizerPeaks"), m = 1;
                        else if (1 == c.selectedVis) p = 1, u = 0, v = 1024, f = 4096, m = 2, d = "#00f", r = "#fff";
                        else {
                            if (2 != c.selectedVis) return;
                            p = 1, u = 0, v = 1024, f = 4096, m = 2, d = "#ffa500", r = "#f00"
                        }
                        if (l = t, s = l - n, s > a) {
                            n = l - s % a, c.audioAnalyzer.fftSize = f;
                            let e = new Uint8Array(c.audioAnalyzer.frequencyBinCount);
                            c.audioAnalyzer.getByteFrequencyData(e), 0 == c.selectedVis ? Z.clearRect(0, 0, U.width, U.height) : (Z.fillStyle = "rgba(0,0,0,0.12)", Z.fillRect(0, 0, U.width, U.height));
                            let t = Math.floor(U.width / p);
                            t > v && (t = v);
                            let o = p + u,
                                w = Math.ceil((U.width - t * o) / 2);
                            for (let n = 0; n < t; n++) {
                                let t = n * o + w;
                                0 !== c.selectedVis && Z.fillRect(t, Math.floor(U.height + i[n]), p, 1);
                                let a = Math.floor(-e[n] / 2 * (U.height / 200));
                                !i[n] || i[n] > a ? i[n] = a - 2 : i[n] >= -1 ? i[n] = -1 : i[n] = i[n] + m, Z.fillStyle = d, Z.fillRect(t, U.height, p, a), Z.fillStyle = r, Z.fillRect(t, Math.ceil(U.height + i[n]), p, 1)
                            }
                        }
                    })
                }(), this.addMediaByVFSPath = async (n, i = !0) => {
                    n && await nn([n], !0, i)
                }, s && s.filePath) await this.addMediaByVFSPath(s.filePath, !0);
            else {
                en();
                for (const n of a.songVFSPaths) {
                    const i = await dm.open(n);
                    if (c.killVizProcess) return;
                    if (i && i.content instanceof Blob) {
                        const e = a.songDisplayNames[a.songVFSPaths.indexOf(n)] || dm.basename(n);
                        c.songDisplayNames.push(e), c.songVFSPaths.push(n), c.songBlobs.push(i.content), c.songCoverArtData.push(null)
                    }
                }
                tn(), c.songDisplayNames.length > 0 && await an(0)
            }
            async function nn(n, i = !1, e = !1) {
                e && en();
                let t = c.songDisplayNames.length,
                    o = !1;
                for (const i of n) {
                    const n = await dm.open(i);
                    if (c.killVizProcess) return;
                    if (n && "file" === n.type) {
                        if (!(n.content instanceof Blob)) {
                            dialogHandler.spawnDialog({
                                icon: "error",
                                title: "加载错误",
                                text: `无法播放“${dm.basename(i)}”。文件内容不是预期的 Blob 格式。`
                            });
                            continue
                        }
                        c.songDisplayNames.push(dm.basename(i)), c.songVFSPaths.push(i), c.songBlobs.push(n.content), c.songCoverArtData.push(null), o = !0
                    } else dialogHandler.spawnDialog({
                        icon: "error",
                        title: "加载错误",
                        text: `无法打开或找到文件：“${i}”`
                    })
                }
                if (o)
                    if (tn(), i && c.songDisplayNames.length > 0) {
                        const n = e ? 0 : t;
                        n < c.songDisplayNames.length && await an(n)
                    } else !c.playing && c.songDisplayNames.length > 0 && c.songIndex < c.songDisplayNames.length && await an(c.songIndex)
            }

            function en() {
                fn(), ln(), c.songDisplayNames = [], c.songPlayableSources = [], c.songVFSPaths = [], c.songBlobs = [], c.songCoverArtData = [], c.songIndex = 0, c.currentCoverArtImage = null, N.src = "", z.textContent = "", F.textContent = "播放列表已清除", I.textContent = "就绪", B.textContent = "00:00", tn(), Z && Z.clearRect(0, 0, U.width, U.height)
            }

            function tn() {
                M.innerHTML = "";
                for (let n = 0; n < c.songDisplayNames.length; n++) {
                    let i = document.createElement("li");
                    i.textContent = c.songDisplayNames[n] || "未命名曲目", i.dataset.index = n, M.appendChild(i), i.addEventListener("dblclick", async function() {
                        const n = parseInt(this.dataset.index);
                        isNaN(n) || await an(n)
                    })
                }
                c.songDisplayNames.length > 0 && on(c.songIndex);
                if (panel.dataset.page === "library") showPage("library")
            }

            function on(n) {
                Array.from(M.childNodes).forEach(n => n.classList.remove("selected")), M.childNodes[n] && M.childNodes[n].classList.add("selected")
            }
            async function an(n) {
                if (n < 0 || n >= c.songDisplayNames.length) return void(0 === c.songDisplayNames.length && fn());
                fn(), c.songIndex = n;
                const i = c.songVFSPaths[c.songIndex],
                    e = c.songDisplayNames[c.songIndex] || dm.basename(i || "未命名曲目");
                let t = c.songBlobs[c.songIndex];
                if (!t && i) {
                    const n = await dm.open(i);
                    if (c.killVizProcess) return;
                    if (!(n && n.content instanceof Blob)) return dialogHandler.spawnDialog({
                        icon: "error",
                        title: "播放错误",
                        text: `无法加载“${e}”的媒体内容。`
                    }), void(I.textContent = `加载出错：${e}`);
                    t = n.content, c.songBlobs[c.songIndex] = t
                }
                if (!t) return dialogHandler.spawnDialog({
                    icon: "error",
                    title: "播放错误",
                    text: `“${e}”无数据。`
                }), void(I.textContent = `无数据：${e}`);
                const o = c.songPlayableSources[c.songIndex] || URL.createObjectURL(t);
                c.currentObjectUrls.add(o);
                c.songPlayableSources[c.songIndex] = o;
                const a = sn(i || e);
                c.currentCoverArtImage = null, "video" === a ? (v.classList.add("videomode"), U.style.display = "none", N.style.display = "block", Z && Z.clearRect(0, 0, U.width, U.height)) : (v.classList.remove("videomode"), U.style.display = "block", N.style.display = "none", t && await async function(n, i) {
                    c.currentCoverArtImage = null;
                    const e = n => {
                        "封面" === c.visualizers[c.selectedVis] && Z && (c.currentCoverArtImage ? rn() : cn())
                    };
                    if (c.songCoverArtData[n]) {
                        const i = new Image;
                        return i.onload = () => {
                            c.currentCoverArtImage = i, e()
                        }, i.onerror = () => {
                            c.currentCoverArtImage = null, c.songCoverArtData[n] = null, e()
                        }, void(i.src = c.songCoverArtData[n])
                    }
                    if (i && i instanceof Blob)
                        if ("undefined" != typeof jsmediatags) try {
                            const t = await new Promise((n, e) => {
                                jsmediatags.read(i, {
                                    onSuccess: i => {
                                        n(i)
                                    },
                                    onError: n => {
                                        e(n)
                                    }
                                })
                            });
                            if (t && t.tags && t.tags.picture) {
                                const i = t.tags.picture;
                                let o = i.data;
                                const a = i.format;
                                let s;
                                if (o instanceof ArrayBuffer) s = new Uint8Array(o);
                                else {
                                    if (!Array.isArray(o)) return void e();
                                    s = new Uint8Array(o)
                                }
                                if (s && s.length > 0 && a) {
                                    let i = "";
                                    const t = 32768;
                                    for (let n = 0; n < s.length; n += t) i += String.fromCharCode.apply(null, s.subarray(n, n + t));
                                    const o = `data:${a};base64,${window.btoa(i)}`;
                                    c.songCoverArtData[n] = o;
                                    const l = new Image;
                                    l.onload = () => {
                                        c.currentCoverArtImage = l, e()
                                    }, l.onerror = i => {
                                        c.currentCoverArtImage = null, c.songCoverArtData[n] = null, e()
                                    }, l.src = o
                                } else e()
                            } else e()
                        } catch (n) {
                            e()
                        } else e();
                        else e()
                }(c.songIndex, t), "封面" === c.visualizers[c.selectedVis] && (c.currentCoverArtImage && Z ? rn() : Z && cn()));
                if (c.killVizProcess || c.songPlayableSources[c.songIndex] !== o) return;
                N.src = o, z.textContent = "", F.textContent = e, I.textContent = `正在加载：${e}`, on(c.songIndex), dn(), N.load(), mn()
            }

            function sn(n) {
                if (!n || "string" != typeof n) return "unknown";
                const i = n.split(".").pop().toLowerCase();
                return ["mp4", "webm", "ogv", "mov", "mkv", "avi", "wmv"].includes(i) ? "video" : ["mp3", "ogg", "opus", "oga", "aac", "wav", "flac", "m4a", "wma", "mid"].includes(i) ? "audio" : "unknown"
            }

            function ln() {
                c.currentObjectUrls.forEach(n => URL.revokeObjectURL(n)), c.currentObjectUrls.clear()
            }

            function dn() {
                const n = U.parentElement.getBoundingClientRect();
                n.width <= 0 || n.height <= 0 || (U.width = n.width, U.height = n.height, N && (N.width = n.width, N.height = n.height), "封面" === c.visualizers[c.selectedVis] && Z && (c.currentCoverArtImage ? rn() : cn()))
            }

            function rn() {
                if (!(Z && c.currentCoverArtImage && U.width && U.height)) return;
                Z.clearRect(0, 0, U.width, U.height);
                const n = U.width / c.currentCoverArtImage.width,
                    i = U.height / c.currentCoverArtImage.height,
                    e = Math.min(n, i),
                    t = (U.width - c.currentCoverArtImage.width * e) / 2,
                    o = (U.height - c.currentCoverArtImage.height * e) / 2;
                Z.drawImage(c.currentCoverArtImage, 0, 0, c.currentCoverArtImage.width, c.currentCoverArtImage.height, t, o, c.currentCoverArtImage.width * e, c.currentCoverArtImage.height * e)
            }

            function cn() {
                Z && U.width && U.height && (Z.clearRect(0, 0, U.width, U.height), Z.fillStyle = "black", Z.fillRect(0, 0, U.width, U.height), Z.fillStyle = "white", Z.textAlign = "center", Z.font = "12px sans-serif", Z.fillText("无可用封面", U.width / 2, U.height / 2))
            }

            function pn(n = !1) {
                n ? (c.selectedVis -= 1, c.selectedVis < 0 && (c.selectedVis = c.visualizers.length - 1)) : (c.selectedVis += 1, c.selectedVis > c.visualizers.length - 1 && (c.selectedVis = 0)), "封面" === c.visualizers[c.selectedVis] ? (V.innerText = "可视化效果：封面", c.currentCoverArtImage && Z ? rn() : Z && cn()) : V.innerText = `条形和波形：${c.visualizers[c.selectedVis]}`
            }

            function un(n = !1) {
                n || (c.UIFrameHidden = !c.UIFrameHidden), c.UIFrameHidden ? (r.classList.add("framehidden"), y.classList.remove("active")) : (r.classList.remove("framehidden"), y.classList.add("active"))
            }

            function mn() {
                !N.src || N.src === window.location.href || N.src.endsWith("#") || N.src.endsWith("/") || (c.audioContext && "suspended" === c.audioContext.state && c.audioContext.resume().catch(n => {}), N.play().then(() => {
                    c.playing = !0, _.classList.add("playing"), c.songDisplayNames.length > 0 && c.songDisplayNames[c.songIndex] ? I.textContent = `正在播放：${c.songDisplayNames[c.songIndex]}` : I.textContent = "正在播放"
                }).catch(n => {
                    c.playing = !1, _.classList.remove("playing"), c.songDisplayNames.length > 0 && c.songDisplayNames[c.songIndex] ? I.textContent = `错误：无法播放 ${c.songDisplayNames[c.songIndex]}` : I.textContent = "错误：无法播放媒体"
                }))
            }

            function vn() {
                N.pause(), c.playing = !1, _.classList.remove("playing"), c.songDisplayNames.length > 0 && c.songDisplayNames[c.songIndex] ? I.textContent = `已暂停：${c.songDisplayNames[c.songIndex]}` : c.songDisplayNames.length > 0 ? I.textContent = "已暂停" : I.textContent = "就绪"
            }

            function fn() {
                vn(), N && (N.currentTime = 0), I.textContent = "已停止"
            }
            async function wn() {
                if (0 === c.songDisplayNames.length) return;
                let n = c.songIndex - 1;
                n < 0 && (n = c.songDisplayNames.length - 1), await an(n)
            }
            async function yn() {
                if (0 === c.songDisplayNames.length) return;
                let n = c.songIndex + 1;
                n > c.songDisplayNames.length - 1 && (n = 0), await an(n)
            }

            function bn() {
                N.muted || 0 === N.volume ? R.classList.add("active") : R.classList.remove("active")
            }

            function hn(n) {
                const {
                    duration: i,
                    currentTime: e
                } = n.srcElement;
                if (i > 0 && !isNaN(i) && e >= 0) {
                    const n = e / i * 100;
                    q.style.width = `${n}%`, G.style.left = `${n}%`,
                        function(n) {
                            B.innerHTML = function(n) {
                                if (isNaN(n) || n === 1 / 0 || n < 0) return "00:00";
                                const i = Math.floor(n / 60),
                                    e = Math.floor(n % 60);
                                return `${i<10?"0":""}${i}:${e<10?"0":""}${e}`
                            }(n)
                        }(e)
                } else q.style.width = "0%", G.style.left = "0%", B.textContent = "00:00"
            }

            function gn(n) {
                const i = j.clientWidth;
                if (0 === i) return;
                const e = n.offsetX,
                    t = N.duration;
                t > 0 && !isNaN(t) && (N.currentTime = e / i * t)
            }

            function Sn(n) {
                const i = K.clientWidth;
                if (0 === i) return;
                let e = n.offsetX / i;
                e < 0 && (e = 0), e > 1 && (e = 1), N.volume = e, Q.style.left = 100 * e + "%", J.style.width = 100 * e + "%", e > 0 && (N.muted = !1), bn()
            }

            function kn() {
                Q.style.left = 100 * N.volume + "%", J.style.width = 100 * N.volume + "%", bn()
            }

            function setMiniPlayer(enabled) {
                showPage("nowplaying");
                if (enabled && r.classList.contains("maximized")) wm.toggleMaximizeWindow(c.hWnd);
                c.miniPlayerEnabled = enabled;
                r.classList.toggle("miniplayer", enabled);
                P.title = enabled ? "切换到完整模式" : "切换到外观模式（迷你播放器）";
                setTimeout(dn, 150)
            }

            function showPage(id) {
                for (const page of pages) {
                    page.classList.toggle("selected", page.id === id);
                    page.setAttribute("aria-pressed", String(page.id === id))
                }
                panel.dataset.page = id;
                panel.hidden = id === "nowplaying";
                v.querySelector("#playbackcontainer").inert = !panel.hidden;
                v.querySelector("#playlistcontainer").inert = !panel.hidden;
                panel.replaceChildren();
                if (panel.hidden) return;
                const skins = id === "skins";
                const title = document.createElement("h2");
                title.textContent = skins ? "外观选择器" : "媒体库 · 当前播放列表";
                panel.append(title);
                const entries = skins ? ["Windows Media Player 8（标准）", "迷你播放器"] : c.songDisplayNames;
                if (!entries.length) panel.append("播放列表为空。");
                entries.forEach((name, index) => {
                    const item = document.createElement("button");
                    item.type = "button";
                    item.textContent = name || "未命名曲目";
                    item.onclick = () => {
                        if (skins) setMiniPlayer(index === 1);
                        else {
                            showPage("nowplaying");
                            an(index)
                        }
                    };
                    panel.append(item)
                })
            }

            async function Pn() {
                let n = `C:/Documents and Settings/${shell._currentUser}/我的文档`;
                c.songVFSPaths.length > 0 && c.songVFSPaths[c.songVFSPaths.length - 1] && (n = dm.dirname(c.songVFSPaths[c.songVFSPaths.length - 1]));
                const i = await wm.openFileDialog({
                    title: "打开媒体文件",
                    initialPath: n,
                    filters: [{
                        name: "所有媒体文件",
                        extensions: ["mp3", "mp4", "wav", "ogg", "webm", "aac", "flac", "wma", "wmv", "mid"]
                    }, {
                        name: "音频文件",
                        extensions: ["mp3", "wav", "ogg", "aac", "flac", "wma", "mid"]
                    }, {
                        name: "视频文件",
                        extensions: ["mp4", "webm", "wmv"]
                    }, {
                        name: "所有文件",
                        extensions: ["*.*"]
                    }]
                });
                if (i) {
                    const n = Array.isArray(i) ? i : [i];
                    n.length > 0 && await nn(n, !0, !1)
                }
            }
            kn(), pn(), _.addEventListener("pointerup", () => {
                c.playing ? vn() : mn()
            }), W.addEventListener("pointerup", fn), L.addEventListener("pointerup", wn), r.querySelector("#rewind").addEventListener("pointerup", wn), O.addEventListener("pointerup", yn), r.querySelector("#ffwd").addEventListener("pointerup", yn), R.addEventListener("pointerup", function() {
                N.muted = !N.muted, bn()
            }), N.addEventListener("timeupdate", hn), N.addEventListener("ended", yn), N.addEventListener("volumechange", kn), N.addEventListener("loadedmetadata", n => {
                hn(n), dn()
            }), N.addEventListener("canplay", () => {
                dn(), mn()
            }), N.addEventListener("error", n => {
                const i = c.songDisplayNames[c.songIndex] || "当前曲目";
                I.textContent = `播放 ${i} 时出错。格式不受支持或文件有误。`
            }), j.addEventListener("pointerdown", n => {
                if (!N.duration || isNaN(N.duration)) return;
                j.setPointerCapture(n.pointerId);
                const i = c.playing;
                c.playing && N.pause(), G.style.pointerEvents = "none", gn(n);
                const e = n => {
                    n.pressure > 0 && gn(n)
                };
                j.addEventListener("pointermove", e), j.onpointerup = () => {
                    j.removeEventListener("pointermove", e), j.onpointerup = null, j.releasePointerCapture(n.pointerId), G.style.pointerEvents = "", i && mn()
                }
            }), K.addEventListener("pointerdown", n => {
                K.setPointerCapture(n.pointerId), Q.style.pointerEvents = "none", Sn(n);
                const i = n => {
                    n.pressure > 0 && Sn(n)
                };
                K.addEventListener("pointermove", i), K.onpointerup = () => {
                    K.removeEventListener("pointermove", i), K.onpointerup = null, K.releasePointerCapture(n.pointerId), Q.style.pointerEvents = ""
                }
            }), f.addEventListener("pointerup", function() {
                var n = parseInt(r.querySelector("appcontents").style.width, 10),
                    i = parseInt(r.querySelector("appcontents").style.height, 10);
                let t = 80,
                    o = wm.getPosition(c.hWnd),
                    a = o ? o[0] : 0,
                    s = o ? o[1] : 0;
                c.navPaneVisible ? (r.classList.add("collapsed"), w.classList.add("collapsed"), f.classList.add("collapsed"), wm.setSize(c.hWnd, n - t, i), wm.setPosition(c.hWnd, parseInt(a) + t, s)) : (r.classList.remove("collapsed"), w.classList.remove("collapsed"), f.classList.remove("collapsed"), wm.setSize(c.hWnd, n + t, i), wm.setPosition(c.hWnd, parseInt(a) - t, s)), c.navPaneVisible = !c.navPaneVisible, setTimeout(dn, 50)
            }), S.addEventListener("pointerup", () => window.wm.minimizeWindow(c.hWnd)), k.addEventListener("pointerup", () => {
                window.wm.toggleMaximizeWindow(c.hWnd), setTimeout(dn, 150)
            });
            x.addEventListener("pointerup", function() {
                c.currentColorSet += 1, c.currentColorSet > t.length - 1 && (c.currentColorSet = 0), 0 == c.currentColorSet ? m.style.filter = "none" : m.style.filter = `hue-rotate(${t[c.currentColorSet]}deg) saturate(${o[c.currentColorSet]})`
            }), h.addEventListener("pointerdown", function(n) {
                var i = r.querySelector("appcontents");
                const e = parseFloat(document.body.style.zoom || 100) / 100;
                let t = n.clientX,
                    o = n.clientY;

                function a(n) {
                    const a = i.getBoundingClientRect(),
                        s = (n.clientX - t) / e,
                        l = (n.clientY - o) / e;
                    i.style.width = a.width / e + s + "px", i.style.height = a.height / e + l + "px", t = n.clientX, o = n.clientY
                }
                window.addEventListener("pointermove", a), window.addEventListener("pointerup", function n() {
                    window.removeEventListener("pointermove", a), window.removeEventListener("pointerup", n), dn()
                })
            }), g.addEventListener("pointerdown", function(n) {
                if (n.target.closest("fnbutton")) return;
                var i = r;
                window.addEventListener("pointermove", o), window.addEventListener("pointerup", function n() {
                    window.removeEventListener("pointermove", o), window.removeEventListener("pointerup", n)
                });
                let e = n.clientX,
                    t = n.clientY;

                function o(n) {
                    let o = e - n.clientX,
                        a = t - n.clientY;
                    e = n.clientX, t = n.clientY, i.style.top = i.offsetTop - a + "px", i.style.left = i.offsetLeft - o + "px"
                }
            }), D.addEventListener("pointerup", () => pn(!0)), H.addEventListener("pointerup", () => pn(!1)), E.addEventListener("pointerup", function() {
                "video" === sn(c.songVFSPaths[c.songIndex] || c.songDisplayNames[c.songIndex]) ? N.requestFullscreen() : U.requestFullscreen()
            }), y.addEventListener("pointerup", () => un()), b.addEventListener("pointerup", function() {
                c.playlistHidden ? (r.classList.remove("playlisthidden"), v.classList.remove("playlisthidden"), b.classList.add("active")) : (r.classList.add("playlisthidden"), v.classList.add("playlisthidden"), b.classList.remove("active")), c.playlistHidden = !c.playlistHidden, setTimeout(dn, 50)
            }), r.querySelectorAll("#wmp-file-menu [data-action]").forEach(n => {
                switch (n.dataset.action) {
                    case "open-media-files":
                        n.onclick = Pn;
                        break;
                    case "clear-playlist":
                        n.onclick = en;
                        break;
                    case "exit-wmp":
                        n.onclick = Nn
                }
            }), A.addEventListener("pointerup", () => {
                dialogHandler.spawnDialog({
                    icon: "info",
                    title: "Windows Media Player 帮助",
                    text: '使用“文件 > 打开媒体文件...”将虚拟驱动器中的歌曲添加到播放列表。<br>请先使用资源管理器将歌曲从您的计算机上传到虚拟驱动器。',
                    windowSize: [390, "auto"],
                    buttons: [
                        ["确定", n => window.wm.closeWindow(n.target.closest("app").id)]
                    ]
                })
            });
            return c.hWnd
        }
    };
})();