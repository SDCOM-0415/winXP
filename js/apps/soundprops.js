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
      a.innerHTML = `\n                <appcontentholder class="dialogsrv-32" style="padding: 15px;">\n                    <p style="margin-top:0;">将此声音方案另存为：</p>\n                    <input type="text" id="scheme-name-input" value="${o}" style="width: calc(100% - 10px); margin-bottom: 10px;">\n                    <btncontainer class="right">\n                        <winbutton id="prompt-ok" class="default"><btnopt>确定</btnopt></winbutton>\n                        <winbutton id="prompt-cancel"><btnopt>取消</btnopt></winbutton>\n                    </btncontainer>\n                </appcontentholder>`;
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
      (d.focus(), d.select());
      const c = (e) => {
        (wm.closeWindow(i), s(e));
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
  return {
    _template: null,
    setup: async function () {
      ((this._template = document.createElement("template")),
        (this._template.innerHTML =
          '\n        <appcontentholder class="soundprops-cpl">\n            <style>\n                .soundprops-cpl .program-events-list { border: 1px solid var(--input-border-color, #7F9DB9); background-color: var(--input-bg, white); height: 140px; overflow-y: auto; padding: 3px; }\n                .soundprops-cpl .program-events-list ul { list-style: none; padding: 0; margin: 0; }\n                .soundprops-cpl .program-events-list li { display: flex; align-items: center; padding: 1px 3px; cursor: var(--xp-cursor-default, default); }\n                .soundprops-cpl .program-events-list li.group { font-weight: bold; }\n                .soundprops-cpl .program-events-list li.event { padding-left: 20px; }\n                .soundprops-cpl .program-events-list li.selected { background-color: var(--selected-bg, #316AC5); color: var(--selected-text, white); }\n                .soundprops-cpl .program-events-list li img { width: 16px; height: 16px; margin-right: 5px; }\n                .soundprops-cpl .sound-preview-area { display: flex; align-items: center; gap: 5px; }\n                .soundprops-cpl #play-sound-btn { font-family: \'Webdings\', \'Segoe UI Symbol\'; font-size: 16px; width: 30px; height: 21px; padding: 0; }\n            </style>\n            <tab_ui class="nomargin">\n                <tabholder>\n                    <ul class="tabs">\n                        <li id="volume" class="disabled">音量</li>\n                        <li id="sounds" class="selected">声音</li>\n                        <li id="audio" class="disabled">音频</li>\n                        <li id="voice" class="disabled">语声</li>\n                        <li id="hardware" class="disabled">硬件</li>\n                    </ul>\n                </tabholder>\n                <tabcontent id="tab_sounds" class="selected">\n                    <p>声音方案是应用于 Windows 和程序事件的一组声音。您可以选择现有的方案，也可以保存您修改过的方案。</p>\n                    <div style="margin-bottom: 10px;">\n                        <label for="sound-scheme-select">声音方案：</label><br>\n                        <div style="display:flex; gap: 5px;">\n                            <select id="sound-scheme-select" style="flex-grow:1; height:21px;"></select>\n                            <winbutton id="save-scheme-btn" class="disabled"><btnopt>另存为...</btnopt></winbutton>\n                            <winbutton id="delete-scheme-btn" class="disabled"><btnopt>删除</btnopt></winbutton>\n                        </div>\n                    </div>\n                    <p>要更改声音，请单击以下列表中的程序事件，然后选择要应用的声音。您可以将更改另存为新的声音方案。</p>\n                    <label>程序事件：</label>\n                    <div class="program-events-list" id="program-events-list-container">\n                        <ul>\n                            <li class="group"><img src="res/icons/defaultapp.png">Windows</li>\n                        </ul>\n                    </div>\n                    <div class="sound-assignment-area" style="margin-top: 10px;">\n                        <label for="sounds-dropdown">声音：</label>\n                        <div class="sound-preview-area">\n                            <select id="sounds-dropdown" style="flex-grow:1; height:21px;"></select>\n                            <button id="play-sound-btn" title="播放声音" disabled>4</button> \n                            <winbutton id="browse-sound-btn"><btnopt>浏览...</btnopt></winbutton>\n                        </div>\n                    </div>\n                    <audio id="sound-preview-player" style="display:none;"></audio>\n                </tabcontent>\n            </tab_ui>\n            <btncontainer class="right">\n                <winbutton id="ok" class="default"><btnopt>确定</btnopt></winbutton>\n                <winbutton id="cancel"><btnopt>取消</btnopt></winbutton>\n                <winbutton id="apply" class="disabled"><btnopt>应用</btnopt></winbutton>\n            </btncontainer>\n        </appcontentholder>\n    '));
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
        wm.setupTabs(r),
        shell._currentUser
          ? ((async function () {
              const c = a();
              if (!c) return;
              const r = JSON.parse(localStorage.getItem(c.schemes) || "{}"),
                p = localStorage.getItem(c.activeScheme) || "Windows Default";
              ((n = {
                activeSchemeName: p,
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
