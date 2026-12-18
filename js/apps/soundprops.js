import { setupDisplaySelectors } from "../deskSelect.js?v=3.2.49";

export default (function () {
  let e = null,
    n = { activeSchemeName: "", schemes: {} },
    t = { activeSchemeName: "", schemes: {} };
  const o = {
      Asterisk: "alert",
      "Close program": "ding",
      "Critical Battery Alarm": "battcritical",
      "Critical Stop": "error",
      "Default Beep": "xpding",
      Exclamation: "exclamation",
      "Exit Windows": "shutdown",
      "Hardware Fail": "hdw_fail",
      "Hardware Insert": "hdw_insert",
      "Hardware Remove": "hdw_remove",
      Logoff: "logoff",
      Logon: "logon",
      "Menu command": "start",
      "Recycle Empty": "recycle",
      "Start Windows": "startup",
      "Windows Balloon": "balloon",
    },
    evDisplay = {
      Asterisk: "星号",
      "Close program": "关闭程序",
      "Critical Battery Alarm": "关键电池警报",
      "Critical Stop": "关键性停止",
      "Default Beep": "默认响铃",
      Exclamation: "感叹号",
      "Exit Windows": "退出 Windows",
      "Hardware Fail": "硬件故障",
      "Hardware Insert": "硬件插入",
      "Hardware Remove": "硬件删除",
      Logoff: "注销",
      Logon: "登录",
      "Menu command": "菜单命令",
      "Recycle Empty": "清空回收站",
      "Start Windows": "启动 Windows",
      "Windows Balloon": "Windows 气球",
    },
    s = {
      name: "Windows Default",
      sounds: {
        Asterisk: "C:/WINDOWS/Media/Windows XP Error.wav",
        "Close program": "",
        "Critical Battery Alarm":
          "C:/WINDOWS/Media/Windows XP Battery Critical.wav",
        "Critical Stop": "C:/WINDOWS/Media/Windows XP Critical Stop.wav",
        "Default Beep": "C:/WINDOWS/Media/Windows XP Ding.wav",
        Exclamation: "C:/WINDOWS/Media/Windows XP Exclamation.wav",
        "Exit Windows": "C:/WINDOWS/Media/Windows XP Shutdown.wav",
        "Hardware Fail": "C:/WINDOWS/Media/Windows XP Hardware Fail.wav",
        "Hardware Insert": "C:/WINDOWS/Media/Windows XP Hardware Insert.wav",
        "Hardware Remove": "C:/WINDOWS/Media/Windows XP Hardware Remove.wav",
        Logoff: "C:/WINDOWS/Media/Windows XP Logoff Sound.wav",
        Logon: "C:/WINDOWS/Media/Windows XP Logon Sound.wav",
        "Menu command": "C:/WINDOWS/Media/Windows XP Start.wav",
        "Recycle Empty": "C:/WINDOWS/Media/recycle.wav",
        "Start Windows": "C:/WINDOWS/Media/Windows XP Startup.wav",
        "Windows Balloon": "C:/WINDOWS/Media/Windows XP Balloon.wav",
      },
    };
  function a() {
    return shell._currentUser
      ? {
          schemes: `user_${shell._currentUser}.soundSchemes`,
          activeScheme: `user_${shell._currentUser}.activeSoundScheme`,
        }
      : null;
  }
  function i() {
    const n = e.querySelector("#sound-scheme-select");
    ((n.innerHTML = ""),
      Object.values(t.schemes)
        .sort((e, n) => e.name.localeCompare(n.name))
        .forEach((e) => {
          const t = document.createElement("option");
          ((t.value = e.name),
          (t.textContent =
            "Windows Default" === e.name ? "Windows 默认" : e.name),
          n.appendChild(t));
        }),
      (n.value = t.activeSchemeName));
  }
  function l(n) {
    const o = n.dataset.eventName,
      s = t.schemes[t.activeSchemeName].sounds[o] || "",
      a = e.querySelector("#sounds-dropdown");
    if (
      ((a.value = s), s && !a.querySelector(`option[value="${CSS.escape(s)}"]`))
    ) {
      const e = document.createElement("option");
      ((e.value = s),
        (e.textContent = dm.basename(s)),
        a.appendChild(e),
        (a.value = s));
    }
    // 程序事件切换时只刷新下拉框，不能触发另存方案的 change 事件。
    a.dispatchEvent(new Event("input"));
    e.querySelector("#play-sound-btn").disabled = !s;
    const i = n.querySelector("img");
    i && (i.style.visibility = s ? "visible" : "hidden");
  }
  function d() {
    const o = t.schemes[t.activeSchemeName];
    if (!o) return;
    (e
      .querySelector("#delete-scheme-btn")
      .classList.toggle("disabled", "Windows Default" === o.name),
      e
        .querySelector("#save-scheme-btn")
        .classList.toggle("disabled", "Windows Default" === o.name),
      (function () {
        const n = t.schemes[t.activeSchemeName];
        n &&
          e.querySelectorAll(".program-events-list li.event").forEach((e) => {
            const t = e.dataset.eventName,
              o = n.sounds[t] || "",
              s = e.querySelector("img");
            s && (s.style.visibility = o ? "visible" : "hidden");
          });
      })());
    const s = e.querySelector(".program-events-list li.selected");
    (s && l(s), c(JSON.stringify(n) !== JSON.stringify(t)));
  }
  function c(n) {
    e.querySelector("#apply").classList.toggle("disabled", !n);
  }
  function r(n, o) {
    return new Promise((s) => {
      const a = document.createElement("div");
      a.innerHTML = `\n                <appcontentholder class="dialogsrv-32" style="padding: 15px;">\n                    <p style="margin-top:0;">将此声音方案另存为：</p>\n                    <input type="text" id="scheme-name-input" style="width: calc(100% - 10px); margin-bottom: 10px;">\n                    <btncontainer class="right">\n                        <winbutton id="prompt-ok" class="default"><btnopt>确定</btnopt></winbutton>\n                        <winbutton id="prompt-cancel"><btnopt>取消</btnopt></winbutton>\n                    </btncontainer>\n                </appcontentholder>`;
      const i = wm.createNewWindow("soundSchemePrompt", a.firstElementChild, {
        parent: e.id,
        skipIteratedPosition: !0,
      });
      (wm.setCaption(i, n),
        wm.setSize(i, 280, 110),
        wm.setDialog(i),
        wm.removeIcon(i));
      const l = wm._windows[i],
        d = l.querySelector("#scheme-name-input");
      (d.value = o, d.focus(), d.select());
      l.addEventListener("wm:windowClosed", () => s(null), { once: true });
      const c = (value) => {
        s(value);
        wm.closeWindow(i);
      };
      ((l.querySelector("#prompt-ok").onclick = () => {
        const e = d.value.trim();
        e
          ? t.schemes[e]
            ? dialogHandler.spawnDialog({
                icon: "warning",
                title: "名称已存在",
                text: "已存在同名的声音方案。",
              })
            : c(e)
          : dialogHandler.spawnDialog({
              icon: "warning",
              title: "名称无效",
              text: "请输入声音方案的名称。",
            });
      }),
        (l.querySelector("#prompt-cancel").onclick = () => c(null)),
        (d.onkeydown = (e) => {
          "Enter" === e.key && l.querySelector("#prompt-ok").click();
        }));
    });
  }
  async function p(n) {
    const o = e.querySelector(".program-events-list li.selected")?.dataset
      .eventName;
    if (!o) return;
    const a = (s) => {
      ((t.schemes[s].sounds[o] = n),
        l(e.querySelector(".program-events-list li.selected")),
        c(!0),
        e.querySelector("#save-scheme-btn").classList.remove("disabled"));
    };
    if ("Windows Default" === t.activeSchemeName) {
      const n = await r("保存方案", "我的声音方案");
      if (n) {
        const e = JSON.parse(JSON.stringify(s));
        ((e.name = n), (t.schemes[n] = e), (t.activeSchemeName = n), i(), a(n));
      } else l(e.querySelector(".program-events-list li.selected"));
    } else a(t.activeSchemeName);
  }
  async function u() {
    const n = e.querySelector("#sound-preview-player"),
      t = e.querySelector("#sounds-dropdown").value;
    if (t)
      try {
        ((n.src = dm.getVfsUrl(t)), n.play());
      } catch (e) {}
  }
  async function m() {
    const e = await wm.openFileDialog({
      title: "选择声音",
      filters: [{ name: "声音文件", extensions: ["wav", "mp3", "ogg"] }],
    });
    e && (await p(e));
  }
  async function w() {
    const e = await r(
      "另存为",
      `${"Windows Default" === t.activeSchemeName ? "Windows 默认" : t.activeSchemeName} 的副本`,
    );
    if (e) {
      const n = JSON.parse(JSON.stringify(t.schemes[t.activeSchemeName]));
      ((n.name = e), (t.schemes[e] = n), (t.activeSchemeName = e), i(), g());
    }
  }
  function b() {
    const e = t.activeSchemeName;
    "Windows Default" !== e &&
      dialogHandler.spawnDialog({
        icon: "question",
        title: "确认删除",
        text: `确定要删除“${e}”声音方案吗？`,
        buttons: [
          [
            "是",
            (n) => {
              (wm.closeWindow(n.target.closest("app").id),
                delete t.schemes[e],
                (t.activeSchemeName = "Windows Default"),
                i(),
                g());
            },
          ],
          ["否", (e) => wm.closeWindow(e.target.closest("app").id)],
        ],
      });
  }
  function g() {
    if (e.querySelector("#apply").classList.contains("disabled")) return;
    const o = a();
    if (!o) return;
    const s = { ...t.schemes };
    (delete s["Windows Default"],
      localStorage.setItem(o.schemes, JSON.stringify(s)),
      localStorage.setItem(o.activeScheme, t.activeSchemeName),
      (n = JSON.parse(JSON.stringify(t))),
      d());
  }
  function setupAudioPages(win) {
    const audio = document.getElementById("sound_system");
    const slider = win.querySelector("#system-volume");
    const mute = win.querySelector("#mute-system");
    const syncVolume = () => {
      slider.value = Math.round(audio.volume * 100);
      mute.checked = audio.muted;
    };
    if (audio) {
      syncVolume();
      audio.addEventListener("volumechange", syncVolume);
      slider.oninput = () => {
        audio.volume = Number(slider.value) / 100;
        if (audio.volume > 0) audio.muted = false;
      };
      slider.onchange = () => shell.playSystemSound("ding");
      mute.onchange = () => { audio.muted = mute.checked; };
    } else {
      mute.disabled = slider.disabled = true;
    }
    win.addEventListener("wm:windowClosed", () => {
      audio?.removeEventListener("volumechange", syncVolume);
      win.querySelector("#sound-preview-player")?.pause();
    }, { once: true });
    win.querySelector("#volume-control").onclick = async () => (await apps.load("sndvol32"))?.start();

    // 设备由宿主浏览器管理；只读取已公开的名称，不申请录音权限，也不持久化设备信息。
    async function showDevices() {
      let devices = [];
      try {
        devices = await navigator.mediaDevices?.enumerateDevices() ?? [];
      } catch { /* 无权限时仍可使用系统默认设备。 */ }
      if (!win.isConnected) return;
      const outputs = devices.filter(item => item.kind === "audiooutput" && item.label);
      const inputs = devices.filter(item => item.kind === "audioinput" && item.label);
      for (const label of win.querySelectorAll("[data-device-type]")) {
        const entries = label.dataset.deviceType === "audioinput" ? inputs : outputs;
        label.textContent = entries.find(item => item.deviceId === "default")?.label || "由浏览器管理";
      }
      const list = win.querySelector("#audio-devices");
      list.replaceChildren();
      for (const item of [...outputs, ...inputs]) {
        const row = document.createElement("li");
        row.textContent = (item.kind === "audiooutput" ? "播放：" : "录音：") + item.label;
        list.appendChild(row);
      }
      if (!list.childElementCount) list.textContent = "浏览器未提供可显示的音频设备名称。";
    }
    for (const key of ["audio", "voice", "hardware"]) {
      win.querySelector("tabholder #" + key).addEventListener("click", showDevices);
    }
  }
  return {
    _template: null,
    setup: async function () {
      ((this._template = document.createElement("template")),
        (this._template.innerHTML =
          `
        <appcontentholder class="soundprops-cpl">
            <style>
                .soundprops-cpl .program-events-list { border: 1px solid var(--input-border-color, #7F9DB9); background-color: var(--input-bg, white); height: 140px; overflow-y: auto; padding: 3px; }
                .soundprops-cpl .program-events-list ul { list-style: none; padding: 0; margin: 0; }
                .soundprops-cpl .program-events-list li { display: flex; align-items: center; padding: 1px 3px; cursor: var(--xp-cursor-default, default); }
                .soundprops-cpl .program-events-list li.group { font-weight: bold; }
                .soundprops-cpl .program-events-list li.event { padding-left: 20px; }
                .soundprops-cpl .program-events-list li.selected { background-color: var(--selected-bg, #316AC5); color: var(--selected-text, white); }
                .soundprops-cpl .program-events-list li img { width: 16px; height: 16px; margin-right: 5px; }
                .soundprops-cpl .sound-preview-area { display: flex; align-items: center; gap: 5px; }
                .soundprops-cpl #play-sound-btn { font-size: 12px; width: 30px; height: 21px; padding: 0; }
                .soundprops-cpl grouper { margin-top: 18px; }
                .soundprops-cpl [data-device-type] { overflow-wrap:anywhere; }
                .soundprops-cpl #audio-devices { padding:4px; list-style:none; background:var(--contentColor); color:var(--contentText); border:1px solid #7f9db9; min-height:130px; max-height:190px; overflow:auto; }
                .soundprops-cpl #audio-devices li { padding: 3px 2px; overflow-wrap:anywhere; }
            </style>
            <tab_ui class="nomargin">
                <tabholder>
                    <ul class="tabs">
                        <li id="volume">音量</li>
                        <li id="sounds" class="selected">声音</li>
                        <li id="audio">音频</li>
                        <li id="voice">语声</li>
                        <li id="hardware">硬件</li>
                    </ul>
                </tabholder>
                <tabcontent id="tab_volume">
                    <grouper>
                        <grouperHeading>设备音量</grouperHeading>
                        <p><label for="system-volume">系统声音：</label></p>
                        <input type="range" id="system-volume" class="xp-range" min="0" max="100">
                        <div style="display:flex; justify-content:space-between"><span>低</span><span>高</span></div>
                        <p><label><input type="checkbox" id="mute-system" class="xp-check"> 静音</label></p>
                        <winbutton id="volume-control"><btnopt>高级...</btnopt></winbutton>
                    </grouper>
                    <p>音量更改立即生效，和任务栏中的音量控制同步。</p>
                </tabcontent>
                <tabcontent id="tab_audio">
                    <grouper>
                        <grouperHeading>声音播放</grouperHeading>
                        <p>默认设备：</p><p data-device-type="audiooutput"></p>
                    </grouper>
                    <grouper>
                        <grouperHeading>录音</grouperHeading>
                        <p>默认设备：</p><p data-device-type="audioinput"></p>
                    </grouper>
                    <p>要更换默认音频设备，请在计算机的声音设置中操作。</p>
                </tabcontent>
                <tabcontent id="tab_voice">
                    <grouper>
                        <grouperHeading>语声播放</grouperHeading>
                        <p>默认设备：<span data-device-type="audiooutput"></span></p>
                    </grouper>
                    <grouper>
                        <grouperHeading>语声录制</grouperHeading>
                        <p>默认设备：<span data-device-type="audioinput"></span></p>
                        <p>麦克风权限由浏览器管理。查看此页不会启动录音。</p>
                    </grouper>
                </tabcontent>
                <tabcontent id="tab_hardware">
                    <p>声音和音频设备：</p>
                    <ul id="audio-devices"></ul>
                    <p>此处只列出浏览器允许显示的设备。驱动程序由操作系统管理。</p>
                </tabcontent>
                <tabcontent id="tab_sounds" class="selected">
                    <p>声音方案是应用于 Windows 和程序事件的一组声音。您可以选择现有的方案，也可以保存您修改过的方案。</p>
                    <div style="margin-bottom: 10px;">
                        <label for="sound-scheme-select">声音方案：</label><br>
                        <div style="display:flex; gap: 5px;">
                            <select id="sound-scheme-select" style="flex:1; min-width:0; height:21px;"></select>
                            <winbutton id="save-scheme-btn" class="disabled"><btnopt>另存为...</btnopt></winbutton>
                            <winbutton id="delete-scheme-btn" class="disabled"><btnopt>删除</btnopt></winbutton>
                        </div>
                    </div>
                    <p>要更改声音，请单击以下列表中的程序事件，然后选择要应用的声音。您可以将更改另存为新的声音方案。</p>
                    <label>程序事件：</label>
                    <div class="program-events-list" id="program-events-list-container">
                        <ul>
                            <li class="group"><img src="res/icons/defaultapp.png">Windows</li>
                        </ul>
                    </div>
                    <div class="sound-assignment-area" style="margin-top: 10px;">
                        <label for="sounds-dropdown">声音：</label>
                        <div class="sound-preview-area">
                            <select id="sounds-dropdown" style="flex:1; min-width:0; height:21px;"></select>
                            <button id="play-sound-btn" title="播放声音" disabled>▶</button>
                            <winbutton id="browse-sound-btn"><btnopt>浏览...</btnopt></winbutton>
                        </div>
                    </div>
                    <audio id="sound-preview-player" style="display:none;"></audio>
                </tabcontent>
            </tab_ui>
            <btncontainer class="right">
                <winbutton id="ok" class="default"><btnopt>确定</btnopt></winbutton>
                <winbutton id="cancel"><btnopt>取消</btnopt></winbutton>
                <winbutton id="apply" class="disabled"><btnopt>应用</btnopt></winbutton>
            </btncontainer>
        </appcontentholder>
    `));
    },
    start: function () {
      var c = this._template.content.firstElementChild.cloneNode(!0),
        r = wm.createNewWindow("soundprops", c);
      return (
        (e = wm._windows[r]),
        wm.setIcon(r, "sound.png"),
        wm.setCaption(r, "声音和音频设备 属性"),
        wm.setSize(r, 395, 460),
        wm.setDialog(r),
        setupDisplaySelectors(e),
        setupAudioPages(e),
        shell._currentUser
          ? ((async function () {
              const c = a();
              if (!c) return;
              const r = JSON.parse(localStorage.getItem(c.schemes) || "{}"),
                p = localStorage.getItem(c.activeScheme) || "Windows Default";
              ((n = {
                activeSchemeName: Object.hasOwn(r, p) ? p : "Windows Default",
                schemes: { ...r, "Windows Default": s },
              }),
                (t = JSON.parse(JSON.stringify(n))),
                i(),
                await (async function () {
                  const n = e.querySelector("#sounds-dropdown");
                  ((n.innerHTML = '<option value="">（无）</option>'),
                    (await dm.list("C:/WINDOWS/Media/"))
                      .filter((e) => e.name.toLowerCase().endsWith(".wav"))
                      .sort((e, n) => e.name.localeCompare(n.name))
                      .forEach((e) => {
                        const t = document.createElement("option");
                        ((t.value = e.id),
                          (t.textContent = e.name),
                          n.appendChild(t));
                      }));
                })(),
                (function () {
                  const n = e.querySelector(
                    "#program-events-list-container ul",
                  );
                  (n.querySelectorAll(".event").forEach((e) => e.remove()),
                    Object.keys(o)
                      .sort((e, n) =>
                        (evDisplay[e] || e).localeCompare(
                          evDisplay[n] || n,
                          "zh",
                        ),
                      )
                      .forEach((e) => {
                        const t = document.createElement("li");
                        ((t.className = "event"),
                          (t.dataset.eventName = e),
                          (t.innerHTML = `<img src="res/icons/sound.png"><span>${evDisplay[e] || e}</span>`),
                          n.appendChild(t));
                      }));
                  const t = n.querySelector(".event");
                  t && (t.classList.add("selected"), l(t));
                })(),
                d());
            })(),
            e
              .querySelector("#sound-scheme-select")
              .addEventListener("change", (e) => {
                ((t.activeSchemeName = e.target.value), d());
              }),
            e
              .querySelector("#program-events-list-container")
              .addEventListener("click", (n) => {
                const t = n.target.closest("li.event");
                t &&
                  (e
                    .querySelectorAll(".program-events-list li.selected")
                    .forEach((e) => e.classList.remove("selected")),
                  t.classList.add("selected"),
                  l(t));
              }),
            e
              .querySelector("#sounds-dropdown")
              .addEventListener("change", (e) => {
                p(e.target.value);
              }),
            (e.querySelector("#play-sound-btn").onclick = u),
            (e.querySelector("#browse-sound-btn").onclick = m),
            (e.querySelector("#save-scheme-btn").onclick = w),
            (e.querySelector("#delete-scheme-btn").onclick = b),
            (e.querySelector("#ok").onclick = () => {
              (e.querySelector("#apply").classList.contains("disabled") || g(),
                wm.closeWindow(r));
            }),
            (e.querySelector("#cancel").onclick = () => {
              wm.closeWindow(r);
            }),
            (e.querySelector("#apply").onclick = g),
            r)
          : ((e.querySelector("#tab_sounds").innerHTML =
              '<p style="padding:20px;">由于没有用户登录，声音属性不可用。</p>'),
            r)
      );
    },
  };
})();
