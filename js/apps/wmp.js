! function() {
    const n = ["wmp8.css", "wmp9.css", "wmp10.css"],
        i = ["wmplayer.png", "wmplayer.png", "wmp10.png"],
        e = [80, 83, 0],
        t = [0, 86.5, 115, 143, 143, 164, 172, 172, -143, -143, -115, -115, -57, -57, -28, -28, 0, 0, 0, 28, 28, 57, 57, 270],
        o = [0, 1, 1, 1, .5, 1.8, 1, .3, 1, .48, 1, .51, 1, .51, 1, .51, .51, .3, .045, 1, .46, 1, .48, 1.5],
        a = {
            name: "Sample Playlist",
            songDisplayNames: ["Windows Welcome Music", "David Byrne - Like Humans Do", "New Stories - Highway Blues", "Beethoven's Symphony No. 9 (Scherzo)"],
            songVFSPaths: ["C:/WINDOWS/system32/oobe/images/title.wma", "C:/Documents and Settings/All Users/Shared Music/Sample Music/David Byrne - Like Humans Do.mp3", "C:/Documents and Settings/All Users/Shared Music/Sample Music/New Stories - Highway Blues.mp3", "C:/Documents and Settings/All Users/Shared Music/Sample Music/Beethoven's Symphony No. 9 (Scherzo).mp3"]
        };
    registerApp({
        _template: null,
        _singleInstance: !0,
        _instanceIdentifier: "wmp",
        setup: async function() {
            this._template = document.createElement("template"), this._template.innerHTML = '\n        <appcontentholder>\n            <appnavigation>\n                <ul class="appmenus">\n                    <li id="wmp-file-menu">File\n                        <ul class="submenu">\n                            <li data-action="open-media-files">Open Media File(s)...</li>\n                            <li class="divider"></li>\n                            <li data-action="clear-playlist">Clear Current Playlist</li>\n                            <li class="divider"></li>\n                            <li data-action="exit-wmp">Exit</li>\n                        </ul>\n                    </li>\n                    <li id="viewmenu" title="Change WMP Appearance">Skin</li>\n                    <li title="Not Implemented">Play</li>\n                    <li title="Not Implemented">Tools</li>\n                    <li id="helpmenu">Help</li>\n                </ul>\n            </appnavigation>\n            <wmpmainframe>\n                <wmpcolorifier>\n                <div class="shapeshader hideable" id="topleft">\n                    <div class="wmpshape"></div>\n                </div>\n                <div class="wmpshapeholder hideable" id="topleft">\n                    <div class="wmpshape"></div>\n                </div>\n                <div class="shapeshader" id="topright">\n                    <div class="wmpshape"></div>\n                </div>\n                <div class="wmpshapeholder" id="topright">\n                    <div class="wmpshape"></div>\n                    <select class="hasicons" id="playlistselector" title="Current Playlist">\n                        <option id="wmp-currentplaylist-option"><img src="res/icons/tray/wmskin.png">Current Playlist</option>\n                    </select>\n                    <div id="windowcontrols">\n                        <div id="minimize" title="Minimize">_</div><div id="maximize" title="Maximize">🗖</div><div id="close" title="Close">✕</div>\n                    </div>\n                </div>\n                <div class="shapeshader hideable" id="bottomleft">\n                    <div class="wmpshape"></div>\n                </div>\n                <div class="wmpshapeholder hideable" id="bottomleft">\n                    <div class="wmpshape"></div>\n                </div>\n                <div id="brand"><img src="res/ui/wmp/xplogo_small.png"></div>\n                <div class="shapeshader" id="ctrlleft">\n                    <div class="wmpshape"></div>\n                </div>\n                <div class="wmpshapeholder" id="ctrlleft">\n                    <div class="wmpshape"></div>\n                </div>\n                <div class="shapeshader" id="ctrlmid">\n                    <div class="wmpshape"></div>\n                </div>\n                <div class="wmpshapeholder" id="ctrlmid">\n                    <div class="wmpshape"></div>\n                </div>\n                <div class="shapeshader" id="ctrlright">\n                    <div class="wmpshape"></div>\n                </div>\n                <div class="wmpshapeholder" id="ctrlright">\n                    <div class="wmpshape"></div>\n                </div>\n                <div id="navcollapsed"></div>\n                <div id="nav" class="hideable">\n                    <div id="nowplaying" class="navitem expands selected">Now Playing<div class="expander"></div></div>\n                    <div id="skins" class="navitem">Skin Chooser</div>\n                    <div id="guide" class="navitem">Media Guide</div>\n                    <div id="rip" class="navitem">Copy from CD</div>\n                    <div id="library" class="navitem">Media Library</div>\n                    <div id="radio" class="navitem">Radio Tuner</div>\n                    <div id="burn" class="navitem">Copy to CD or Device</div>\n                    <div id="premium" class="navitem expands">Premium Services<div class="expander"></div></div>\n\n                    <div id="brand"><img src="res/ui/wmp/xplogo_small.png"></div>\n                </div>\n                <div id="navtoggle" title="Toggle Navigation Pane"><div id="arrow">></div></div>\n                <div id="topmetal">\n                    <div class="metaledge left"></div>\n                    <fnbutton id="toggleUIFrame" class="active" title="Show/Hide Menu Bar and Frame"></fnbutton>\n                    <div class="metaledge right"></div>\n                    <fnbutton id="shuffle" title="Shuffle (Not Implemented)"></fnbutton>\n                    <fnbutton id="equalizer" title="Equalizer (Not Implemented)"></fnbutton>\n                    <fnbutton id="playlist" class="active" title="Show/Hide Playlist"></fnbutton>\n                </div>\n                <div id="tinyblue"></div>\n                <div id="sidemetal">\n                    <div class="metaledge top"></div>\n                </div>\n                <div id="lowermetal">\n                    <div class="metaledge left"></div>\n                    <fnbutton id="colorswitch" title="Cycle Color Scheme"></fnbutton>\n                    <fnbutton id="skinmode" title="Switch to Skin Mode (Mini Player)"></fnbutton>\n                </div>\n                <div id="cornermetal">\n                    <div id="wmpresizer"></div>\n                </div>\n                <wmpcontent>\n                    <div id="playbackcontainer">\n                        <span id="artistname"></span>\n                        <span id="songname"></span>\n                        <canvas id="visualizer"></canvas>\n                        <video id="playbackHolder" src="" crossorigin="anonymous" style="display:none; width:100%; height:100%; object-fit:contain;"></video>\n                        <div id="viscontrols">\n                            <fnbutton id="visgroups" title="Cycle Visualization Group (Not Implemented)"><buttonbody></buttonbody></fnbutton>\n                            <fnbutton id="prevvis" title="Previous Visualization"><buttonbody></buttonbody></fnbutton>\n                            <fnbutton id="nextvis" title="Next Visualization"><buttonbody></buttonbody></fnbutton>\n                            <span id="visName">Bars and Waves: Bars</span>\n                            <fnbutton id="fullscreen" title="Toggle Fullscreen Visualization/Video"><buttonbody></buttonbody></fnbutton>\n                        </div>\n                    </div>\n                    <div id="playlistcontainer"><ul></ul></div>\n                    <div id="statusbar"><span id="info">Ready</span></div>\n                </wmpcontent>\n                <playbackcontrols>\n                    <div id="rewind" title="Rewind (Previous Track)"></div>\n                    <div id="seekbar">\n                        <div id="seekbg"></div>\n                        <div id="seekfill"></div>\n                        <div id="seekpointer"></div>\n                    </div>\n                    <div id="ffwd" title="Fast Forward (Next Track)"></div>\n                    <fnbutton id="playpause" title="Play/Pause"><buttonbody></buttonbody></fnbutton>\n                    <fnbutton id="stop" title="Stop"><buttonbody></buttonbody></fnbutton>\n                    <fnbutton id="prev" title="Previous Track"><buttonbody></buttonbody></fnbutton>\n                    <fnbutton id="next" title="Next Track"><buttonbody></buttonbody></fnbutton>\n                    <fnbutton id="mute" title="Mute/Unmute"><buttonbody></buttonbody></fnbutton>\n                    <div id="volbar">\n                        <div id="volbg"></div>\n                        <div id="volfill"></div>\n                        <div id="volpointer"></div>\n                    </div>\n                </playbackcontrols>\n                <div id="progress">00:00</div>\n                </wmpcolorifier>\n            </wmpmainframe>\n            <div id="wmp9brand"><img src="res/ui/wmp/xplogo_small.png"></div>\n        </appcontentholder>\n    '
        },
        handleNewData: async function(n = {}) {
            const i = wm._desktop.querySelector(`app#${this.hWnd}`);
            i && i._wmpState && n.filePath && i._wmpAppInstance && "function" == typeof i._wmpAppInstance.addMediaByVFSPath && await i._wmpAppInstance.addMediaByVFSPath(n.filePath, !1)
        },
        start: async function(s = {}) {
            var l = this._template.content.firstElementChild.cloneNode(!0),
                d = wm.createNewWindow("wmp", l),
                r = wm._windows[d];
            r.style.visibility = "hidden";
            const c = ((p = r)._wmpState || (p._wmpState = {
                hWnd: p.id,
                currentColorSet: 0,
                currentUI: 0,
                navPaneVisible: !0,
                miniPlayerEnabled: !1,
                UIFrameHidden: !1,
                playlistHidden: !1,
                visualizers: ["Bars", "Ocean Mist", "Fire Storm", "Cover Art"],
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
                currentObjectUrls: new Set,
                wmpUiCssLink: null
            }, null != localStorage.getItem(`${shell._currentUser}.wmpVersion`) && (p._wmpState.currentUI = parseInt(localStorage.getItem(`${shell._currentUser}.wmpVersion`)))), p._wmpState);
            var p;
            c.hWnd = d, this.hWnd = d, r._wmpAppInstance = this;
            const u = new Promise(i => {
                c.wmpUiCssLink = document.getElementById(`wmpCSS_instance_${c.hWnd}`), c.wmpUiCssLink || (c.wmpUiCssLink = document.createElement("link"), c.wmpUiCssLink.id = `wmpCSS_instance_${c.hWnd}`, c.wmpUiCssLink.rel = "stylesheet", c.wmpUiCssLink.type = "text/css", document.head.appendChild(c.wmpUiCssLink)), c.wmpUiCssLink.onload = () => i(), c.wmpUiCssLink.onerror = () => {
                    i()
                }, c.wmpUiCssLink.href = `css/${n[c.currentUI]}?v=3.2.5`
            });
            await u, r.querySelector("wmpmainframe");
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
                T = r.querySelector("#visgroups"),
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
                X = r.querySelector("appcontrols .closebtn"),
                Y = (r.querySelector("#playlistselector"), r.querySelector("#nav #skins"));
            r.style = "", wm.setIcon(c.hWnd, i[c.currentUI]), wm.setCaption(c.hWnd, "Windows Media Player"), wm.setSize(c.hWnd, 640, 532), wm.focusWindow(c.hWnd), un(!1);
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
                        if ("Cover Art" === c.visualizers[c.selectedVis] || "video" === sn(o)) return void("video" === sn(o) && Z && Z.clearRect(0, 0, U.width, U.height));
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
                    if (n && "file" === n.type) {
                        if (!(n.content instanceof Blob)) {
                            dialogHandler.spawnDialog({
                                icon: "error",
                                title: "Load Error",
                                text: `Cannot play "${dm.basename(i)}". File content is not in expected Blob format.`
                            });
                            continue
                        }
                        c.songDisplayNames.push(dm.basename(i)), c.songVFSPaths.push(i), c.songBlobs.push(n.content), c.songCoverArtData.push(null), o = !0
                    } else dialogHandler.spawnDialog({
                        icon: "error",
                        title: "Load Error",
                        text: `Could not open or find file: "${i}"`
                    })
                }
                if (o)
                    if (tn(), i && c.songDisplayNames.length > 0) {
                        const n = e ? 0 : t;
                        n < c.songDisplayNames.length && await an(n)
                    } else !c.playing && c.songDisplayNames.length > 0 && c.songIndex < c.songDisplayNames.length && await an(c.songIndex)
            }

            function en() {
                fn(), ln(), c.songDisplayNames = [], c.songPlayableSources = [], c.songVFSPaths = [], c.songBlobs = [], c.songCoverArtData = [], c.songIndex = 0, c.currentCoverArtImage = null, N.src = "", z.textContent = "", F.textContent = "Playlist Cleared", I.textContent = "Ready", B.textContent = "00:00", tn(), Z && Z.clearRect(0, 0, U.width, U.height)
            }

            function tn() {
                M.innerHTML = "";
                for (let n = 0; n < c.songDisplayNames.length; n++) {
                    let i = document.createElement("li");
                    i.innerHTML = c.songDisplayNames[n] || "Untitled Track", i.dataset.index = n, M.appendChild(i), i.addEventListener("dblclick", async function() {
                        const n = parseInt(this.dataset.index);
                        isNaN(n) || await an(n)
                    })
                }
                c.songDisplayNames.length > 0 && on(c.songIndex)
            }

            function on(n) {
                Array.from(M.childNodes).forEach(n => n.classList.remove("selected")), M.childNodes[n] && M.childNodes[n].classList.add("selected")
            }
            async function an(n) {
                if (n < 0 || n >= c.songDisplayNames.length) return void(0 === c.songDisplayNames.length && fn());
                fn(), c.songIndex = n;
                const i = c.songVFSPaths[c.songIndex],
                    e = c.songDisplayNames[c.songIndex] || dm.basename(i || "Untitled Track");
                let t = c.songBlobs[c.songIndex];
                if (!t && i) {
                    const n = await dm.open(i);
                    if (!(n && n.content instanceof Blob)) return dialogHandler.spawnDialog({
                        icon: "error",
                        title: "Playback Error",
                        text: `Could not load media content for "${e}".`
                    }), void(I.textContent = `Error loading: ${e}`);
                    t = n.content, c.songBlobs[c.songIndex] = t
                }
                if (!t) return dialogHandler.spawnDialog({
                    icon: "error",
                    title: "Playback Error",
                    text: `No data for: "${e}".`
                }), void(I.textContent = `No data for: ${e}`);
                const o = URL.createObjectURL(t);
                c.songPlayableSources[c.songIndex] = o;
                const a = sn(i || e);
                c.currentCoverArtImage = null, "video" === a ? (v.classList.add("videomode"), U.style.display = "none", N.style.display = "block", Z && Z.clearRect(0, 0, U.width, U.height)) : (v.classList.remove("videomode"), U.style.display = "block", N.style.display = "none", t && await async function(n, i) {
                    c.currentCoverArtImage = null;
                    const e = n => {
                        "Cover Art" === c.visualizers[c.selectedVis] && Z && (c.currentCoverArtImage ? rn() : cn())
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
                }(c.songIndex, t), "Cover Art" === c.visualizers[c.selectedVis] && (c.currentCoverArtImage && Z ? rn() : Z && cn())), N.src = o, z.textContent = "", F.textContent = e, I.textContent = `Loading: ${e}`, on(c.songIndex), dn(), N.load(), mn()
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
                n.width <= 0 || n.height <= 0 || (U.width = n.width, U.height = n.height, N && (N.width = n.width, N.height = n.height), "Cover Art" === c.visualizers[c.selectedVis] && Z && (c.currentCoverArtImage ? rn() : cn()))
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
                Z && U.width && U.height && (Z.clearRect(0, 0, U.width, U.height), Z.fillStyle = "black", Z.fillRect(0, 0, U.width, U.height), Z.fillStyle = "white", Z.textAlign = "center", Z.font = "12px sans-serif", Z.fillText("No Cover Art Available", U.width / 2, U.height / 2))
            }

            function pn(n = !1) {
                n ? (c.selectedVis -= 1, c.selectedVis < 0 && (c.selectedVis = c.visualizers.length - 1)) : (c.selectedVis += 1, c.selectedVis > c.visualizers.length - 1 && (c.selectedVis = 0)), "Cover Art" === c.visualizers[c.selectedVis] ? (V.innerText = "Visualizer: Cover Art", c.currentCoverArtImage && Z ? rn() : Z && cn()) : V.innerText = `Bars and waves: ${c.visualizers[c.selectedVis]}`
            }

            function un(n = !1) {
                n || (c.UIFrameHidden = !c.UIFrameHidden), c.UIFrameHidden ? (r.classList.add("framehidden"), y.classList.remove("active")) : (r.classList.remove("framehidden"), y.classList.add("active"))
            }

            function mn() {
                !N.src || N.src === window.location.href || N.src.endsWith("#") || N.src.endsWith("/") || (c.audioContext && "suspended" === c.audioContext.state && c.audioContext.resume().catch(n => {}), N.play().then(() => {
                    c.playing = !0, _.classList.add("playing"), c.songDisplayNames.length > 0 && c.songDisplayNames[c.songIndex] ? I.textContent = `Playing: ${c.songDisplayNames[c.songIndex]}` : I.textContent = "Playing"
                }).catch(n => {
                    c.playing = !1, _.classList.remove("playing"), c.songDisplayNames.length > 0 && c.songDisplayNames[c.songIndex] ? I.textContent = `Error: Could not play ${c.songDisplayNames[c.songIndex]}` : I.textContent = "Error: Could not play media"
                }))
            }

            function vn() {
                N.pause(), c.playing = !1, _.classList.remove("playing"), c.songDisplayNames.length > 0 && c.songDisplayNames[c.songIndex] ? I.textContent = `Paused: ${c.songDisplayNames[c.songIndex]}` : c.songDisplayNames.length > 0 ? I.textContent = "Paused" : I.textContent = "Ready"
            }

            function fn() {
                vn(), N && (N.currentTime = 0), I.textContent = "Stopped"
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

            function Cn() {
                2 === c.currentUI ? P.style.display = "none" : P.style.display = ""
            }

            function xn() {
                c.currentUI += 1, c.currentUI > n.length - 1 && (c.currentUI = 0), c.wmpUiCssLink && c.wmpUiCssLink.setAttribute("href", `css/${n[c.currentUI]}?v=3.2.5`), wm.setIcon(c.hWnd, i[c.currentUI]), localStorage.setItem(`${shell._currentUser}.wmpVersion`, c.currentUI), Cn(), setTimeout(dn, 50)
            }
            async function Pn() {
                let n = `C:/Documents and Settings/${shell._currentUser}/我的文档`;
                c.songVFSPaths.length > 0 && c.songVFSPaths[c.songVFSPaths.length - 1] && (n = dm.dirname(c.songVFSPaths[c.songVFSPaths.length - 1]));
                const i = await wm.openFileDialog({
                    title: "Open Media File(s)",
                    initialPath: n,
                    filters: [{
                        name: "All Media Files",
                        extensions: ["mp3", "mp4", "wav", "ogg", "webm", "aac", "flac", "wma", "wmv", "mid"]
                    }, {
                        name: "Audio Files",
                        extensions: ["mp3", "wav", "ogg", "aac", "flac", "wma", "mid"]
                    }, {
                        name: "Video Files",
                        extensions: ["mp4", "webm", "wmv"]
                    }, {
                        name: "All Files",
                        extensions: ["*.*"]
                    }]
                });
                if (i) {
                    const n = Array.isArray(i) ? i : [i];
                    n.length > 0 && await nn(n, !0, !1)
                }
            }
            kn(), Cn(), pn(), _.addEventListener("pointerup", () => {
                c.playing ? vn() : mn()
            }), W.addEventListener("pointerup", fn), L.addEventListener("pointerup", wn), r.querySelector("#rewind").addEventListener("pointerup", wn), O.addEventListener("pointerup", yn), r.querySelector("#ffwd").addEventListener("pointerup", yn), R.addEventListener("pointerup", function() {
                N.muted = !N.muted, bn()
            }), N.addEventListener("timeupdate", hn), N.addEventListener("ended", yn), N.addEventListener("volumechange", kn), N.addEventListener("loadedmetadata", n => {
                hn(n), dn()
            }), N.addEventListener("canplay", () => {
                dn(), mn()
            }), N.addEventListener("error", n => {
                const i = c.songDisplayNames[c.songIndex] || "current track";
                I.textContent = `Error playing ${i}. Unsupported format or file error.`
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
                let t = e[c.currentUI],
                    o = wm.getPosition(c.hWnd),
                    a = o ? o[0] : 0,
                    s = o ? o[1] : 0;
                c.navPaneVisible ? (r.classList.add("collapsed"), w.classList.add("collapsed"), f.classList.add("collapsed"), wm.setSize(c.hWnd, n - t, i), wm.setPosition(c.hWnd, parseInt(a) + t, s)) : (r.classList.remove("collapsed"), w.classList.remove("collapsed"), f.classList.remove("collapsed"), wm.setSize(c.hWnd, n + t, i), wm.setPosition(c.hWnd, parseInt(a) - t, s)), c.navPaneVisible = !c.navPaneVisible, setTimeout(dn, 50)
            }), S.addEventListener("pointerup", () => window.wm.minimizeWindow(c.hWnd)), k.addEventListener("pointerup", () => {
                window.wm.toggleMaximizeWindow(c.hWnd), setTimeout(dn, 150)
            });
            const Nn = () => {
                c.killVizProcess = !0, c.audioContext && "closed" !== c.audioContext.state && c.audioContext.close().catch(n => {}), ln(), c.songDisplayNames = [], c.songPlayableSources = [], c.songVFSPaths = [], c.songBlobs = [], c.songCoverArtData = [], c.currentCoverArtImage = null;
                const n = document.getElementById(`wmpCSS_instance_${c.hWnd}`);
                n && n.remove(), r._wmpState && delete r._wmpState, window.wm.closeWindow(c.hWnd)
            };
            C.addEventListener("pointerup", Nn), X && (X.onclick = Nn), r.addEventListener("wm:windowClosed", Nn, {
                once: !0
            }), x.addEventListener("pointerup", function() {
                c.currentColorSet += 1, c.currentColorSet > t.length - 1 && (c.currentColorSet = 0), 0 == c.currentColorSet ? m.style.filter = "none" : m.style.filter = `hue-rotate(${t[c.currentColorSet]}deg) saturate(${o[c.currentColorSet]})`
            }), P.addEventListener("pointerup", function() {
                2 !== c.currentUI && (r.classList.contains("maximized") && wm.toggleMaximizeWindow(c.hWnd), c.miniPlayerEnabled ? r.classList.remove("miniplayer") : r.classList.add("miniplayer"), c.miniPlayerEnabled = !c.miniPlayerEnabled, setTimeout(dn, 150))
            }), Y && Y.addEventListener("click", xn), h.addEventListener("pointerdown", function(n) {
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
            }), T.addEventListener("pointerup", dn), D.addEventListener("pointerup", () => pn(!0)), H.addEventListener("pointerup", () => pn(!1)), E.addEventListener("pointerup", function() {
                "video" === sn(c.songVFSPaths[c.songIndex] || c.songDisplayNames[c.songIndex]) ? N.requestFullscreen() : U.requestFullscreen()
            }), document.addEventListener("fullscreenchange", () => setTimeout(dn, 150)), y.addEventListener("pointerup", () => un()), b.addEventListener("pointerup", function() {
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
            }), $.addEventListener("pointerup", xn), A.addEventListener("pointerup", () => {
                dialogHandler.spawnDialog({
                    icon: "info",
                    title: "Windows Media Player Help",
                    text: 'Use "File > Open Media File(s)..." to add songs from your virtual drives to the playlist. <br>Use Explorer to upload songs from your computer to your virtual drives first.',
                    windowSize: [390, "auto"],
                    buttons: [
                        ["OK", n => window.wm.closeWindow(n.target.closest("app").id)]
                    ]
                })
            });
            const Mn = r.querySelector("appcontents") || r;
            return new ResizeObserver(() => setTimeout(dn, 50)).observe(Mn), c.hWnd
        }
    })
}();