registerApp({
  _template: null,
  setup: async function () {
    ((this._template = document.createElement("template")),
      (this._template.innerHTML =
        '\n        <appcontentholder class="taskmgr">\n        <style>.taskmgr #tab_applications items entry icon img {\n                    width: 16px;\n                    height: 16px;\n                }</style>\n                        <appnavigation>\n                            <ul class="appmenus">\n                                <li>File</li>\n                                <li>Options</li>\n                                <li>View</li>\n                                <li>Help</li>\n                            </ul>\n                        </appnavigation>\n                        <tab_ui>\n                            <tabholder>\n                                <ul class="tabs">\n                                    <li id="applications" class="selected">Applications</li>\n                                    <li id="processes">Processes</li>\n                                  \n                                    <li id="users">Users</li>\n                                </ul>\n                            </tabholder>\n                            <tabcontent id="tab_applications" class="selected">\n                                <contentpane class="tasks">\n                                    <items>\n                                        <entry class="details-header">\n                                            <name>Task</name>\n                                            <type>Status</type>\n                                        </entry>\n                                    </items>\n                                </contentpane>\n                                <btncontainer class="right">\n                                    <winbutton id="endTaskBtn"><btnopt>End Task</btnopt></winbutton>\n                                    <winbutton id="switchTaskBtn"><btnopt>Switch To</btnopt></winbutton>\n                                    <winbutton id="newTaskBtn"><btnopt>New Task...</btnopt></winbutton>\n                                </btncontainer>\n                            </tabcontent>\n                            <tabcontent id="tab_processes">\n                                <contentpane class="tasks">\n                                    <items>\n                                        <entry class="details-header">\n                                            <name>Image Name</name>\n                                            <pid>PID</pid>\n                                            <user>User Name</user>\n                                        </entry>\n                                    </items>\n                                </contentpane>\n                                <form style="margin-top:6px; margin-left:4px;">\n                                    <li><label for="allProcesses">Show processes from all users<input type="checkbox" class="allProcesses" checked="checked"><wincheckbox></wincheckbox></label></li>\n                                </form>\n                                <btncontainer class="right" style="margin-top:-20px;">\n                                    <winbutton id="endProcessBtn"><btnopt>End Process</btnopt></winbutton>\n                                </btncontainer>\n                            </tabcontent>\n                           \n                           \n                            <tabcontent id="tab_users">\n                                <contentpane class="tasks">\n                                    <items>\n                                        <entry class="details-header">\n                                            <name>User</name>\n                                            <id>ID</id>\n                                        </entry>\n                                    </items>\n                                </contentpane>\n                                <btncontainer class="right">\n                                    <winbutton id="logoffUserBtn"><btnopt>Logoff</btnopt></winbutton>\n                                    <winbutton class="disabled"><btnopt>Send Message...</btnopt></winbutton>\n                                </btncontainer>\n                            </tabcontent>\n                        </tab_ui>\n                        <statusbar>\n                            <span>Processes: 0</span>\n                            <div id="grabber"></div>\n                        </statusbar>\n                    </appcontentholder>\n    '));
  },
  start: function () {
    var n = this._template.content.firstElementChild.cloneNode(!0),
      t = wm.createNewWindow("taskmgr", n),
      e = wm._windows[t];
    (wm.setIcon(t, "taskmgr.png"),
      wm.setCaption(t, "Windows Task Manager"),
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
          '\n        <entry class="details-header">\n            <name>Task</name>\n            <type>Status</type>\n        </entry>\n    '),
        (l.innerHTML =
          '\n        <entry class="details-header">\n            <name>Image Name</name>\n            <pid>PID</pid>\n            <user>User Name</user>\n        </entry>\n    '),
        (d.innerHTML =
          '\n        <entry class="details-header">\n            <name>User</name>\n            <id>ID</id>\n        </entry>\n    '),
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
                "\n        <icon></icon>\n        <name>User</name>\n        <id>69</id>\n    "),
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
                      '\n        <icon><img src="res/icons/tray/empty.png"></icon>\n        <name>DWM</name>\n        <type>Running</type>\n    ';
                    const a = e.querySelector("img");
                    a &&
                      a.src &&
                      (s.querySelector("icon").querySelector("img").src =
                        a.src);
                    const i = e.querySelector("span");
                    (i && i.innerText
                      ? (s.querySelector("name").innerText = i.innerText)
                      : (s.querySelector("name").innerText =
                          t.split("-")[0] || "Unknown Task"),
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
        (p.innerText = `Processes: ${b}`));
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
        if (!n) return void alert("Please select a user to log off.");
        const t = n.dataset.username;
        t
          ? dialogHandler.spawnDialog({
              title: "Confirm Logoff",
              text: `Are you sure you want to log off ${t}?`,
              icon: "question",
              buttons: [
                [
                  "Yes",
                  async (n) => {
                    (wm.closeWindow(n.target.closest("app").id),
                      window.shell &&
                      "function" == typeof window.shell.logoffUser
                        ? (await window.shell.logoffUser(t), w())
                        : alert("Logoff functionality is not available."));
                  },
                ],
                ["No", (n) => wm.closeWindow(n.target.closest("app").id)],
              ],
            })
          : alert("Could not determine the user to log off.");
      }),
      m.addEventListener("click", w),
      (e.querySelector("appcontents").style.backgroundColor =
        "var(--mainColor)"),
      t
    );
  },
});
