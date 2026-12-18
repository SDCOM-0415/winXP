import { setupDisplaySelectors } from "../deskSelect.js?v=3.2.49";

export default (function() {
    const n = {
        getSndRecState: n => {
            const t = wm._windows[n];
            return t ? (t._sndrecState || (t._sndrecState = {
                mediaRecorder: null,
                audioChunks: [],
                audioBlob: null,
                audioUrl: null,
                audioBuffer: null,
                isRecording: !1,
                isPlaying: !1,
                isDirty: !1,
                isApplyingEffect: !1,
                isOverdubbing: !1,
                currentVfsPath: null,
                selectedMicDeviceId: "default",
                recordingStartTime: 0,
                recordingInterval: null,
                recordBtn: t.querySelector('[data-action="record"]'),
                stopBtn: t.querySelector('[data-action="stop"]'),
                playBtn: t.querySelector('[data-action="play"]'),
                seekStartBtn: t.querySelector('[data-action="seek-start"]'),
                seekEndBtn: t.querySelector('[data-action="seek-end"]'),
                progressBar: t.querySelector(".progress-bar"),
                audioPlayer: t.querySelector("#sndrec-player"),
                positionValue: t.querySelector("#position-value"),
                lengthValue: t.querySelector("#length-value"),
                waveformCanvas: t.querySelector(".waveform-canvas"),
                analyser: null,
                dataArray: null,
                animationFrameId: null,
                audioContext: null,
                liveStreamSource: null,
                playerSourceNode: null
            }), t._sndrecState) : null
        },
        updateUI: function(n) {
            if (!n) return;
            const t = !!n.audioBlob,
                e = n.isRecording || n.isApplyingEffect,
                i = (n, t) => {
                    t ? n.classList.add("disabled") : n.classList.remove("disabled")
                };
            i(n.recordBtn, e || n.isPlaying), i(n.stopBtn, !n.isRecording && !n.isPlaying), i(n.playBtn, !t || e || n.isPlaying), i(n.seekStartBtn, !t || e), i(n.seekEndBtn, !t || e), n.progressBar.disabled = !t || e, document.querySelectorAll(`#${n.hWnd} [data-action]`).forEach(i => {
                i.dataset.action.startsWith("effect-") && i.classList.toggle("disabled", !t || e || n.isPlaying)
            })
        },
        setupVisualizer: async function(n) {
            if (!n.audioContext) try {
                n.audioContext = new(window.AudioContext || window.webkitAudioContext), n.analyser = n.audioContext.createAnalyser(), n.analyser.fftSize = 256;
                const t = n.analyser.frequencyBinCount;
                n.dataArray = new Uint8Array(t), n.analyser.connect(n.audioContext.destination)
            } catch (t) {
                n.audioContext = null
            }
            n.audioContext && (n.playerSourceNode || (n.playerSourceNode = n.audioContext.createMediaElementSource(n.audioPlayer), n.playerSourceNode.connect(n.analyser)))
        },
        draw: function(n) {
            if (!n || !n.waveformCanvas) return;
            n.animationFrameId = requestAnimationFrame(() => this.draw(n));
            const t = n.waveformCanvas,
                e = t.getContext("2d"),
                i = n.analyser ? n.analyser.frequencyBinCount : 0;
            if (e.clearRect(0, 0, t.width, t.height), (n.isRecording || n.isPlaying) && n.analyser && i > 0) {
                n.analyser.getByteTimeDomainData(n.dataArray), e.lineWidth = 2, e.strokeStyle = "#00FF00", e.beginPath();
                const a = 1 * t.width / i;
                let o = 0;
                for (let s = 0; s < i; s++) {
                    const i = n.dataArray[s] / 128 * t.height / 2;
                    0 === s ? e.moveTo(o, i) : e.lineTo(o, i), o += a
                }
                e.lineTo(t.width, t.height / 2), e.stroke()
            } else e.lineWidth = 2, e.strokeStyle = "#00FF00", e.beginPath(), e.moveTo(0, t.height / 2), e.lineTo(t.width, t.height / 2), e.stroke()
        },
        startRecording: async function(n) {
            const t = this.getSndRecState(n);
            if (t && !t.recordBtn.classList.contains("disabled")) {
                t.audioBuffer ? (t.isOverdubbing = !0, this.playAudio(n)) : (await this.handleNew(n, !0), t.isOverdubbing = !1);
                try {
                    const n = await navigator.mediaDevices.getUserMedia({
                        audio: {
                            deviceId: t.selectedMicDeviceId ? {
                                exact: t.selectedMicDeviceId
                            } : void 0,
                            noiseSuppression: !1,
                            echoCancellation: !1,
                            autoGainControl: !1
                        }
                    });
                    await this.setupVisualizer(t), t.liveStreamSource && t.liveStreamSource.disconnect(), t.liveStreamSource = t.audioContext.createMediaStreamSource(n), t.liveStreamSource.connect(t.analyser), t.mediaRecorder = new MediaRecorder(n), t.audioChunks = [], t.mediaRecorder.ondataavailable = n => t.audioChunks.push(n.data), t.mediaRecorder.onstop = async () => {
                        this.stopRecordingInterval(t), t.liveStreamSource && t.liveStreamSource.disconnect(), n.getTracks().forEach(n => n.stop());
                        const e = new Blob(t.audioChunks, {
                                type: "audio/wav"
                            }),
                            i = await t.audioContext.decodeAudioData(await e.arrayBuffer());
                        if (t.isOverdubbing && t.audioBuffer) {
                            const n = t.audioBuffer,
                                e = new OfflineAudioContext(Math.max(n.numberOfChannels, i.numberOfChannels), Math.max(n.length, i.length), t.audioContext.sampleRate),
                                a = e.createBufferSource();
                            a.buffer = n;
                            const o = e.createGain();
                            o.gain.value = .2, a.connect(o), o.connect(e.destination);
                            const s = e.createBufferSource();
                            s.buffer = i, s.connect(e.destination), a.start(0), s.start(0), t.audioBuffer = await e.startRendering()
                        } else t.audioBuffer = i;
                        const a = this.bufferToWave(t.audioBuffer);
                        t.audioBlob = a, t.audioUrl && URL.revokeObjectURL(t.audioUrl), t.audioUrl = URL.createObjectURL(t.audioBlob), t.audioPlayer.src = t.audioUrl, t.lengthValue.textContent = t.audioBuffer.duration.toFixed(2) + " 秒", t.positionValue.textContent = "0.00 秒", t.isRecording = !1, t.isOverdubbing = !1, t.isDirty = !0, this.updateUI(t)
                    }, t.mediaRecorder.start(50), t.isRecording = !0, t.recordingStartTime = Date.now(), t.recordingInterval && clearInterval(t.recordingInterval), t.recordingInterval = setInterval(() => {
                        const n = ((Date.now() - t.recordingStartTime) / 1e3).toFixed(2) + " 秒";
                        t.positionValue.textContent = n, t.isOverdubbing || (t.lengthValue.textContent = n)
                    }, 100), this.updateUI(t)
                } catch (n) {
                    dialogHandler.spawnDialog({
                        icon: "error",
                        title: "麦克风错误",
                        text: `无法访问麦克风：${n.message}`
                    })
                }
            }
        },
        stopRecordingInterval: function(n) {
            n.recordingInterval && (clearInterval(n.recordingInterval), n.recordingInterval = null)
        },
        stopRecordingOrPlayback: function(n) {
            const t = this.getSndRecState(n);
            t && !t.stopBtn.classList.contains("disabled") && (t.isRecording && t.mediaRecorder && t.mediaRecorder.stop(), t.isPlaying && (t.audioPlayer.pause(), t.audioPlayer.currentTime = 0, t.positionValue.textContent = "0.00 秒"), t.isPlaying = !1, this.updateUI(t))
        },
        playAudio: function(n) {
            const t = this.getSndRecState(n);
            t && t.audioUrl && !t.playBtn.classList.contains("disabled") && t.audioPlayer.play()
        },
        handleNew: async function(n, t = !1) {
            const e = this.getSndRecState(n);
            if (e.isDirty && !t) {
                const t = await this.promptSaveChanges(n);
                if ("cancel" === t) return void(e.isDirty = !0);
                if ("save" === t && !await this.handleSave(n)) return void(e.isDirty = !0)
            }
            this.stopRecordingOrPlayback(n), this.stopRecordingInterval(e), e.audioUrl && URL.revokeObjectURL(e.audioUrl), e.audioBlob = null, e.audioUrl = null, e.audioBuffer = null, e.currentVfsPath = null, e.isDirty = !1, e.audioPlayer.src = "", e.lengthValue.textContent = "0.00 秒", e.positionValue.textContent = "0.00 秒", e.progressBar.value = 0, this.updateUI(e)
        },
        handleOpen: async function(n) {
            if (this.getSndRecState(n).isDirty) {
                const t = await this.promptSaveChanges(n);
                if ("cancel" === t) return;
                if ("save" === t && !await this.handleSave(n)) return
            }
            const t = await wm.openFileDialog({
                title: "打开声音文件",
                filters: [{
                    name: "声音文件 (*.wav, *.mp3, *.ogg)",
                    extensions: ["wav", "mp3", "ogg"]
                }, {
                    name: "所有文件",
                    extensions: ["*.*"]
                }]
            });
            t && await this.loadFile(n, t)
        },
        loadFile: async function(n, t) {
            const e = this.getSndRecState(n);
            this.handleNew(n, !0);
            try {
                const n = await dm.open(t);
                if (!(n && n.content instanceof Blob)) throw new Error("文件无效。");
                await this.setupVisualizer(e), e.audioBlob = n.content, e.audioBuffer = await e.audioContext.decodeAudioData(await e.audioBlob.arrayBuffer()), e.audioUrl && URL.revokeObjectURL(e.audioUrl), e.audioUrl = URL.createObjectURL(e.audioBlob), e.audioPlayer.src = e.audioUrl, e.currentVfsPath = t, e.isDirty = !1, e.lengthValue.textContent = e.audioBuffer.duration.toFixed(2) + " 秒", this.updateUI(e)
            } catch (n) {
                dialogHandler.spawnDialog({
                    icon: "error",
                    title: "打开错误",
                    text: `无法打开文件：${n.message}`
                })
            }
        },
        handleSave: async function(n) {
            const t = this.getSndRecState(n);
            return t.currentVfsPath ? await this.saveFile(n, t.currentVfsPath) : await this.handleSaveAs(n)
        },
        handleSaveAs: async function(n) {
            if (!this.getSndRecState(n).audioBlob) return !1;
            const t = await wm.saveFileDialog({
                title: "另存为",
                defaultName: "声音.wav",
                filters: [{
                    name: "波形声音 (*.wav)",
                    extensions: ["wav"]
                }]
            });
            return !!t && await this.saveFile(n, t)
        },
        saveFile: async function(n, t) {
            const e = this.getSndRecState(n);
            try {
                return await dm.writeFile(t, e.audioBlob), e.currentVfsPath = t, e.isDirty = !1, !0
            } catch (n) {
                return dialogHandler.spawnDialog({
                    icon: "error",
                    title: "保存错误",
                    text: `无法保存文件：${n.message}`
                }), !1
            }
        },
        promptSaveChanges: function(n) {
            return new Promise(t => {
                const e = this.getSndRecState(n) ?.currentVfsPath ? dm.basename(this.getSndRecState(n).currentVfsPath) : "无标题";
                dialogHandler.spawnDialog({
                    title: "录音机",
                    text: `是否保存对 ${e} 的更改？`,
                    icon: "question",
                    buttons: [
                        ["是", n => {
                            wm.closeWindow(n.target.closest("app").id), t("save")
                        }],
                        ["否", n => {
                            wm.closeWindow(n.target.closest("app").id), t("dontsave")
                        }],
                        ["取消", n => {
                            wm.closeWindow(n.target.closest("app").id), t("cancel")
                        }]
                    ]
                })
            })
        },
        handleExit: async function(n) {
            if (this.getSndRecState(n).isDirty) {
                const t = await this.promptSaveChanges(n);
                if ("cancel" === t) return;
                if ("save" === t && !await this.handleSave(n)) return
            }
            wm.closeWindow(n)
        },
        applyEffect: async function(n, t) {
            const e = this.getSndRecState(n);
            if (e && e.audioBuffer) {
                e.isApplyingEffect = !0, this.updateUI(e);
                try {
                    const n = e.audioBuffer;
                    let i;
                    if ("effect-reverse" === t) {
                        i = e.audioContext.createBuffer(n.numberOfChannels, n.length, n.sampleRate);
                        for (let t = 0; t < n.numberOfChannels; t++) {
                            const e = n.getChannelData(t),
                                a = new Float32Array(e);
                            a.reverse(), i.copyToChannel(a, t)
                        }
                    } else {
                        const e = t.startsWith("effect-speed") ? n.duration / ("effect-speed-up" === t ? 2 : .5) : n.duration,
                            a = new OfflineAudioContext(n.numberOfChannels, n.sampleRate * e, n.sampleRate),
                            o = a.createBufferSource();
                        o.buffer = n;
                        let s = o;
                        if ("effect-vol-up" === t || "effect-vol-down" === t) {
                            const n = a.createGain();
                            n.gain.value = "effect-vol-up" === t ? 1.25 : .75, s.connect(n), s = n
                        } else if (t.startsWith("effect-speed")) o.playbackRate.value = "effect-speed-up" === t ? 2 : .5;
                        else if ("effect-echo" === t) {
                            const n = a.createDelay(.5);
                            n.delayTime.value = .25;
                            const t = a.createGain();
                            t.gain.value = .4, s.connect(n), n.connect(t), t.connect(n), s.connect(a.destination), t.connect(a.destination), s = null
                        }
                        s && s.connect(a.destination), o.start(0), i = await a.startRendering()
                    }
                    const a = this.bufferToWave(i);
                    e.audioUrl && URL.revokeObjectURL(e.audioUrl), e.audioBuffer = i, e.audioBlob = a, e.audioUrl = URL.createObjectURL(a), e.audioPlayer.src = e.audioUrl, e.lengthValue.textContent = i.duration.toFixed(2) + " 秒", e.isDirty = !0
                } catch (n) {
                    dialogHandler.spawnDialog({
                        icon: "error",
                        title: "效果错误",
                        text: `应用效果失败：${n.message}`
                    })
                } finally {
                    e.isApplyingEffect = !1, this.updateUI(e)
                }
            }
        },
        showAudioProperties: async function(n) {
            const state = this.getSndRecState(n);
            let devices = [];
            try {
                const all = await navigator.mediaDevices?.enumerateDevices();
                devices = all?.filter(device => device.kind === "audioinput") || [];
            } catch {
                // 未授权或浏览器不支持枚举设备，仍允许关闭属性页。
            }
            if (!state || !wm._windows[n]) return;
            const content = document.createElement("div");
            content.style.padding = "15px";
            content.innerHTML = `<p><label for="mic-select">选择默认录音设备：</label></p>
                <select id="mic-select" style="width:100%;"></select>
                <div style="text-align:right; margin-top:15px;">
                    <winbutton id="props-ok" class="default"><btnopt>确定</btnopt></winbutton>
                    <winbutton id="props-cancel"><btnopt>取消</btnopt></winbutton>
                </div>`;
            const select = content.querySelector("#mic-select");
            devices.forEach(({ label, deviceId }, index) => {
                select.add(new Option(label || `麦克风 ${index + 1}`, deviceId, false, deviceId === state.selectedMicDeviceId));
            });
            if (!devices.length) {
                select.add(new Option("无可用的录音设备", ""));
                select.disabled = true;
            }
            const id = wm.createNewWindow("audioProps", content, { parent: n });
            wm.setCaption(id, "音频属性");
            wm.setDialog(id);
            wm.setSize(id, 335, "auto");
            setupDisplaySelectors(wm._windows[id]);
            content.querySelector("#props-ok").onclick = () => {
                if (!select.disabled && select.value) state.selectedMicDeviceId = select.value;
                wm.closeWindow(id);
            };
            content.querySelector("#props-cancel").onclick = () => wm.closeWindow(id);
        },
        bufferToWave: function(n) {
            let t, e, i = n.numberOfChannels,
                a = n.length * i * 2 + 44,
                o = new ArrayBuffer(a),
                s = new DataView(o),
                l = [],
                c = 0,
                r = 0;

            function d(n) {
                s.setUint16(r, n, !0), r += 2
            }

            function u(n) {
                s.setUint32(r, n, !0), r += 4
            }
            for (u(1179011410), u(a - 8), u(1163280727), u(544501094), u(16), d(1), d(i), u(n.sampleRate), u(2 * n.sampleRate * i), d(2 * i), d(16), u(1635017060), u(a - r - 4), t = 0; t < n.numberOfChannels; t++) l.push(n.getChannelData(t));
            for (; r < a;) {
                for (t = 0; t < i; t++) e = Math.max(-1, Math.min(1, l[t][c])), e = 0 | (.5 + e < 0 ? 32768 * e : 32767 * e), s.setInt16(r, e, !0), r += 2;
                c++
            }
            return new Blob([s], {
                type: "audio/wav"
            })
        }
    };
    return {
        _template: null,
        setup: async function() {
            this._template = document.createElement("template"), this._template.innerHTML = '\n        <appcontentholder class="sndrec32">\n            <style>\n                .sndrec32 .display-panel { \n                    height: 48px; \n                    flex-grow: 1;\n                    background-color: black; \n                    border-right: 1px solid var(--border-light);\n                    border-bottom: 1px solid var(--border-light);\n                    border-left: 1px solid var(--border-dark);\n                    border-top: 1px solid var(--border-dark);\n                    box-shadow: inset 1px 1px 0px black;\n                    position: relative; \n                    margin: 0 6px;\n                }\n                \n                .sndrec32 .waveform-canvas { width: 100%; height: 100%; display: block; }\n                \n                .sndrec32 .controls-panel { \n                    display: flex; \n                    flex-direction: column; \n                    align-items: center; \n                    padding: 6px 10px 10px 10px; \n                }\n                \n                .sndrec32 .progress-bar { \n                    width: 100%; \n                    margin: 10px 0; \n                    display: block;\n                }\n                \n                .sndrec32 .time-info { \n                    display: flex; \n                    justify-content: space-between; \n                    align-items: center;\n                    width: 100%; \n                    font-size: 11px; \n                    margin-bottom: 4px;\n                }\n\n                .sndrec32 .info-label {\n                    display: flex;\n                    flex-direction: column;\n                    justify-content: center;\n                    width: 70px;\n                    text-align: center;\n                }\n\n                .sndrec32 .buttons { \n                    display: flex; \n                    justify-content: center; \n                    gap: 5px; \n                    width: 100%;\n                }\n                \n                .sndrec32 winbutton {\n                    min-width: 54px !important;\n                    height: 28px !important;\n                    display: flex;\n                    align-items: center;\n                    justify-content: center;\n                    padding: 0;\n                }\n                \n                .sndrec32 winbutton svg { \n                    width: 18px; \n                    height: 18px; \n                    fill: var(--button-text); \n                }\n                \n                .sndrec32 winbutton[data-action="record"] svg {\n                    fill: #d50000;\n                }\n                \n                .sndrec32 winbutton.disabled svg {\n                    fill: var(--button-shadow);\n                }\n            </style>\n            <appnavigation>\n                <ul class="appmenus">\n                    <li>文件\n                        <ul class="submenu">\n                            <li data-action="new">新建</li>\n                            <li data-action="open">打开...</li>\n                            <li data-action="save">保存</li>\n                            <li data-action="saveas">另存为...</li>\n                            <li class="divider"></li>\n                            <li data-action="exit">退出</li>\n                        </ul>\n                    </li>\n                    <li>编辑\n                        <ul class="submenu">\n                           <li data-action="properties">音频属性...</li>\n                        </ul>\n                    </li>\n                    <li>效果\n                         <ul class="submenu">\n                            <li data-action="effect-vol-up">加大音量（25%）</li>\n                            <li data-action="effect-vol-down">减小音量（25%）</li>\n                            <li class="divider"></li>\n                            <li data-action="effect-speed-up">加速（100%）</li>\n                            <li data-action="effect-speed-down">减速（50%）</li>\n                            <li class="divider"></li>\n                            <li data-action="effect-echo">添加回音</li>\n                            <li data-action="effect-reverse">反转</li>\n                        </ul>\n                    </li>\n                    <li>帮助\n                        <ul class="submenu">\n                            <li data-action="about">关于录音机</li>\n                        </ul>\n                    </li>\n                </ul>\n            </appnavigation>\n           \n            <div class="controls-panel">\n                <div class="time-info">\n                    <div class="info-label">  \n                        <span id="position-label">位置：</span>\n                        <span id="position-value">0.00 秒</span>\n                    </div>\n                  \n                    <div class="display-panel">\n                        <canvas class="waveform-canvas"></canvas>\n                    </div>\n\n                    <div class="info-label"> \n                        <span id="length-label">长度：</span>\n                        <span id="length-value">0.00 秒</span>\n                    </div>\n                </div>\n                \n                <input type="range" class="progress-bar xp-range" aria-label="播放位置" value="0" min="0" max="1000" disabled>\n                \n                <div class="buttons">\n                    <winbutton data-action="seek-start" title="转到开头" class="disabled">\n                       <svg viewBox="0 0 24 24">\n  <path d="M19 5l-10 7 10 7V5zM11 5l-10 7 10 7V5z"/>\n</svg>\n                    </winbutton>\n                    \n                    <winbutton data-action="seek-end" title="转到结尾" class="disabled">\n                        <svg viewBox="0 0 24 24">\n  <path d="M5 5v14l10-7zM13 5v14l10-7z"/>\n</svg>\n                    </winbutton>\n                    \n                    <winbutton data-action="play" title="播放" class="disabled">\n                        <svg viewBox="0 0 24 24"><path d="M8 5v14l11-7z"/></svg>\n                    </winbutton>\n                    \n                    <winbutton data-action="stop" title="停止" class="disabled">\n                        <svg viewBox="0 0 24 24"><path d="M6 6h12v12H6z"/></svg>\n                    </winbutton>\n                    \n                    <winbutton data-action="record" title="录音">\n                        <svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="8"/></svg>\n                    </winbutton>\n                </div>\n            </div>\n            <audio id="sndrec-player" style="display:none;"></audio>\n        </appcontentholder>\n    '
        },
        start: function(t = {}) {
            const e = this._template.content.firstElementChild.cloneNode(!0),
                i = wm.createNewWindow("sndrec32", e),
                a = n.getSndRecState(i);
            wm.setIcon(i, "sound.png"), wm.setCaption(i, "录音机"), wm.setSize(i, 352, "auto"), wm.setNoResize(i), a.recordBtn.onclick = () => n.startRecording(i), a.stopBtn.onclick = () => n.stopRecordingOrPlayback(i), a.playBtn.onclick = () => n.playAudio(i), a.seekStartBtn.onclick = () => {
                !a.seekStartBtn.classList.contains("disabled") && a.audioPlayer && (a.audioPlayer.currentTime = 0)
            }, a.seekEndBtn.onclick = () => {
                !a.seekEndBtn.classList.contains("disabled") && a.audioPlayer && a.audioPlayer.duration && (a.audioPlayer.currentTime = a.audioPlayer.duration)
            }, a.audioPlayer.onplay = () => {
                a.isPlaying = !0, n.updateUI(a), "suspended" === a.audioContext ?.state && a.audioContext.resume()
            }, a.audioPlayer.onpause = a.audioPlayer.onended = () => {
                a.isPlaying = !1, n.updateUI(a)
            }, a.audioPlayer.ondurationchange = () => {
                a.lengthValue.textContent = (a.audioPlayer.duration || 0).toFixed(2) + " 秒"
            }, a.audioPlayer.ontimeupdate = () => {
                a.positionValue.textContent = (a.audioPlayer.currentTime || 0).toFixed(2) + " 秒", a.audioPlayer.duration > 0 && (a.progressBar.value = a.audioPlayer.currentTime / a.audioPlayer.duration * 1e3)
            }, a.progressBar.oninput = () => {
                a.audioPlayer.duration && (a.audioPlayer.currentTime = a.progressBar.value / 1e3 * a.audioPlayer.duration)
            }, wm._windows[i].querySelectorAll("[data-action]").forEach(t => {
                const e = t.dataset.action;
                if (e.startsWith("effect-")) t.onclick = () => n.applyEffect(i, e);
                else switch (e) {
                    case "new":
                        t.onclick = () => n.handleNew(i);
                        break;
                    case "open":
                        t.onclick = () => n.handleOpen(i);
                        break;
                    case "save":
                        t.onclick = () => n.handleSave(i);
                        break;
                    case "saveas":
                        t.onclick = () => n.handleSaveAs(i);
                        break;
                    case "exit":
                        t.onclick = () => n.handleExit(i);
                        break;
                    case "properties":
                        t.onclick = () => n.showAudioProperties(i);
                        break;
                    case "about":
                        t.onclick = () => {
                            apps.load("winver").then(n => {
                                n && "function" == typeof n.start && n.start({
                                    appName: "录音机",
                                    dialogTitle: "录音机",
                                    appIconPath: "sound.png",
                                    headerIconPath: "res/icons/sound.png"
                                })
                            })
                        }
                }
            });
            const o = wm._windows[i].querySelector("appcontrols .closebtn");
            if (o) {
                const t = o.cloneNode(!0);
                o.parentNode.replaceChild(t, o), t.onclick = async t => {
                    t.stopPropagation(), await n.handleExit(i)
                }
            }
            return wm._windows[i].addEventListener("wm:windowClosed", () => {
                const t = n.getSndRecState(i);
                t && (n.stopRecordingInterval(t), t.animationFrameId && cancelAnimationFrame(t.animationFrameId), t.audioContext && "closed" !== t.audioContext.state && t.audioContext.close(), t.audioUrl && URL.revokeObjectURL(t.audioUrl))
            }, {
                once: !0
            }), n.setupVisualizer(a).then(() => n.draw(a)), t.filePath && n.loadFile(i, t.filePath), n.updateUI(a), i
        }
    };
})();