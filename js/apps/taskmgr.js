registerApp({
  _template: null,
  setup: async function () {
    ((this._template = document.createElement("template")),
      (this._template.innerHTML =
        '\n        <appcontentholder class="taskmgr">\n        <style>.taskmgr #tab_applications items entry icon img {\n                    width: 16px;\n                    height: 16px;\n                }</style>\n                        <appnavigation>\n                            <ul class="appmenus">\n                                <li>文件</li>\n                                <li>选项</li>\n                                <li>查看</li>\n                                <li>帮助</li>\n                            </ul>\n                        </appnavigation>\n                        <tab_ui>\n                            <tabholder>\n                                <ul class="tabs">\n                                    <li id="applications" class="selected">应用程序</li>\n                                    <li id="processes">进程</li>\n                                  \n                                    <li id="users">用户</li>\n                                </ul>\n                            </tabholder>\n                            <tabcontent id="tab_applications" class="selected">\n                                <contentpane class="tasks">\n                                    <items>\n                                        <entry class="details-header">\n                                            <name>任务</name>\n                                            <type>状态</type>\n                                        </entry>\n                                    </items>\n                                </contentpane>\n                                <btncontainer class="right">\n                                    <winbutton id="endTaskBtn"><btnopt>结束任务</btnopt></winbutton>\n                                    <winbutton id="switchTaskBtn"><btnopt>切换至</btnopt></winbutton>\n                                    <winbutton id="newTaskBtn"><btnopt>新任务...</btnopt></winbutton>\n                                </btncontainer>\n                            </tabcontent>\n                            <tabcontent id="tab_processes">\n                                <contentpane class="tasks">\n                                    <items>\n                                        <entry class="details-header">\n                                            <name>映像名称</name>\n                                            <pid>PID</pid>\n                                            <user>用户名</user>\n                                        </entry>\n                                    </items>\n                                </contentpane>\n                                <form style="margin-top:6px; margin-left:4px;">\n                                    <li><label for="allProcesses">显示所有用户的进程<input type="checkbox" class="allProcesses" checked="checked"><wincheckbox></wincheckbox></label></li>\n                                </form>\n                                <btncontainer class="right" style="margin-top:-20px;">\n                                    <winbutton id="endProcessBtn"><btnopt>结束进程</btnopt></winbutton>\n                                </btncontainer>\n                            </tabcontent>\n                           \n                           \n                            <tabcontent id="tab_users">\n                                <contentpane class="tasks">\n                                    <items>\n                                        <entry class="details-header">\n                                            <name>用户</name>\n                                            <id>ID</id>\n                                        </entry>\n                                    </items>\n                                </contentpane>\n                                <btncontainer class="right">\n                                    <winbutton id="logoffUserBtn"><btnopt>注销</btnopt></winbutton>\n                                    <winbutton class="disabled"><btnopt>发送消息...</btnopt></winbutton>\n                                </btncontainer>\n                            </tabcontent>\n                        </tab_ui>\n                        <statusbar>\n                            <span>进程数: 0</span>\n                            <div id="grabber"></div>\n                        </statusbar>\n                    </appcontentholder>\n    '));
  },
  start: function () {
    var n = this._template.content.firstElementChild.cloneNode(!0),
      t = wm.createNewWindow("taskmgr", n),
      e = wm._windows[t];
    (wm.setIcon(t, "taskmgr.png"),
      wm.setCaption(t, "Windows 任务管理器"),
      wm.setSize(t, 396, 421),
      wm.setupTabs(t));
    let s,
      a,
      i,
      o,
      c,
      r = e.querySelector("#tab_applications").querySelector("items"),
      l = e.querySelector("#tab_processes").querySelector("items"),
      d = e.querySelector("#tab_users").querySelector("items"),
      p = e.querySelector("statusbar").querySelector("span"),
      m = e.querySelector(".allProcesses"),
      u = [],
      b = 0;
    function w() {
      const n = r.querySelector("entry.selected");
      n && (s = n.getAttribute("data-id"));
      const c = l.querySelector("entry.selected");
      c && (a = c.getAttribute("data-id"));
      const w = d.querySelector("entry.selected");
      (w && (i = w.getAttribute("data-username")),
        (b = 0),
        (r.innerHTML =
          '\n        <entry class="details-header">\n            <name>任务</name>\n            <type>状态</type>\n        </entry>\n    '),
        (l.innerHTML =
          '\n        <entry class="details-header">\n            <name>映像名称</name>\n            <pid>PID</pid>\n            <user>用户名</user>\n        </entry>\n    '),
        (d.innerHTML =
          '\n        <entry class="details-header">\n            <name>用户</name>\n            <id>ID</id>\n        </entry>\n    '),
        (u = m.checked
          ? document.querySelectorAll("scene_desktop:not([data-env='system'])")
          : wm._desktop
            ? [wm._desktop]
            : []),
        u.forEach((n) => {
          n.id &&
            "system" !== n.id &&
            ((function (n) {
              if (!n.id || "" === n.id) return;
              let t = document.createElement("entry");
              ((t.innerHTML =
                "\n        <icon></icon>\n        <name>用户</name>\n        <id>69</id>\n    "),
                (t.querySelector("name").innerText = n.id),
                (t.querySelector("id").innerText =
                  n.getAttribute("userid") || "N/A"),
                t.setAttribute("data-username", n.id),
                d.appendChild(t));
            })(n),
            (o = n.querySelectorAll("app")),
            e.closest("scene_desktop") &&
              n.id === e.closest("scene_desktop").id &&
              o.forEach((e) => {
                e.classList.contains("dialogbox") ||
                  e.id === t.toString() ||
                  (function (n, t) {
                    const e = n.querySelector(
                      `task[data-window-id="${CSS.escape(t)}"]`,
                    );
                    if (!e) return;
                    let s = document.createElement("entry");
                    s.innerHTML =
                      '\n        <icon><img src="res/icons/tray/empty.png"></icon>\n        <name>DWM</name>\n        <type>正在运行</type>\n    ';
                    const a = e.querySelector("img");
                    a &&
                      a.src &&
                      (s.querySelector("icon").querySelector("img").src =
                        a.src);
                    const i = e.querySelector("span");
                    (i && i.innerText
                      ? (s.querySelector("name").innerText = i.innerText)
                      : (s.querySelector("name").innerText =
                          t.split("-")[0] || "未知任务"),
                      s.setAttribute("data-id", t),
                      r.appendChild(s));
                  })(n, e.id);
              }),
            o.forEach((t) => {
              (b++,
                (function (n, t) {
                  let e = document.createElement("entry");
                  e.innerHTML =
                    "\n        <icon></icon>\n        <name>DWM</name>\n        <pid>Running</pid>\n        <user>Administrator</user>\n    ";
                  const s = t.match(/.*(?=-)/g);
                  ((e.querySelector("name").innerText =
                    (s ? s[0] : t) + ".exe"),
                    (e.querySelector("pid").innerText =
                      t.split("-").slice(-1)[0] || "N/A"));
                  const a = wm._windows[t];
                  let i = "SYSTEM";
                  (a && a.closest("scene_desktop")
                    ? (i = a.closest("scene_desktop").id || "SYSTEM")
                    : n && n.id && (i = n.id),
                    (e.querySelector("user").innerText = i),
                    e.setAttribute("data-id", t),
                    l.appendChild(e));
                })(n, t.id));
            }));
        }),
        s &&
          r.querySelector(`[data-id="${CSS.escape(s)}"]`) &&
          r
            .querySelector(`[data-id="${CSS.escape(s)}"]`)
            .classList.add("selected"),
        a &&
          l.querySelector(`[data-id="${CSS.escape(a)}"]`) &&
          l
            .querySelector(`[data-id="${CSS.escape(a)}"]`)
            .classList.add("selected"),
        i &&
          d.querySelector(`[data-username="${CSS.escape(i)}"]`) &&
          d
            .querySelector(`[data-username="${CSS.escape(i)}"]`)
            .classList.add("selected"),
        (p.innerText = `进程数: ${b}`));
    }
    return (
      e.addEventListener("click", (n) => {
        const t = n.target.closest("items > entry:not(.details-header)");
        t &&
          (t
            .closest("items")
            .querySelectorAll("entry.selected")
            .forEach((n) => n.classList.remove("selected")),
          t.classList.add("selected"));
      }),
      w(),
      (c = setInterval(w, 4e3)),
      e.querySelector(".closebtn").addEventListener("click", (n) => {
        clearInterval(c);
      }),
      e.querySelector("#endTaskBtn").addEventListener("click", function () {
        const n = r.querySelector("entry.selected");
        if (!n) return;
        const e = n.getAttribute("data-id");
        e && (window.wm.closeWindow(e), w(), window.wm.focusWindow(t));
      }),
      e.querySelector("#switchTaskBtn").addEventListener("click", function () {
        const n = r.querySelector("entry.selected");
        if (!n) return;
        const t = n.getAttribute("data-id");
        t && window.wm.focusWindow(t);
      }),
      e.querySelector("#newTaskBtn").addEventListener("click", (n) => {
        apps.load("run").then((n) => {
          n && n.start(!0);
        });
      }),
      e.querySelector("#endProcessBtn").addEventListener("click", function () {
        const n = l.querySelector("entry.selected");
        if (!n) return;
        const e = n.getAttribute("data-id");
        e &&
          (e === t && clearInterval(c),
          window.wm.closeWindow(e),
          w(),
          e !== t && window.wm.focusWindow(t));
      }),
      e.querySelector("#logoffUserBtn").addEventListener("click", function () {
        const n = d.querySelector("entry.selected");
        if (!n) return void alert("请选择要注销的用户。");
        const t = n.dataset.username;
        t
          ? dialogHandler.spawnDialog({
              title: "确认注销",
              text: `确定要注销 ${t} 吗？`,
              icon: "question",
              buttons: [
                [
                  "是",
                  async (n) => {
                    (wm.closeWindow(n.target.closest("app").id),
                      window.shell &&
                      "function" == typeof window.shell.logoffUser
                        ? (await window.shell.logoffUser(t), w())
                        : alert("注销功能不可用。"));
                  },
                ],
                ["否", (n) => wm.closeWindow(n.target.closest("app").id)],
              ],
            })
          : alert("无法确定要注销的用户。");
      }),
      m.addEventListener("click", w),
      (e.querySelector("appcontents").style.backgroundColor =
        "var(--mainColor)"),
      t
    );
  },
});
