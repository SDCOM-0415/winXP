!(function () {
  const t = `\n        <appcontentholder class="">\n            <tab_ui class="nomargin" style="height:calc(100% - 80px); margin-bottom:50px;">\n                <tabholder>\n                    <ul class="tabs">\n                        <li id="tab_timedate_btn" class="selected">Date & Time</li>\n                        <li id="tab_timezone_btn">Time Zone</li>\n                        <li id="tab_internettime_btn">Internet Time</li>\n                    </ul>\n                </tabholder>\n\n                <tabcontent id="tab_timedate" class="selected" style="padding:12px; font-size: 13px;">\n                    <div style="display: flex; flex-direction: row; gap: 15px;">\n                        \x3c!-- Date Section --\x3e\n                        <div class="date-section" style="width: 55%;">\n                            <p style="margin-top:0; margin-bottom: 3px;">Date</p>\n                            <div class="controls-group" style="padding: 10px; border: 1px solid #aca899; min-height: 200px;">\n                                <div class="date-selectors" style="display: flex; margin-bottom: 8px; gap: 5px;">\n                                    <select id="month-select" style="flex-grow: 1; min-width: 80px; height:21px; font-size:12px;"></select>\n                                    <div class="year-input-container" style="display: flex; align-items: center;">\n                                        <input type="text" id="year-input" readonly style="width: 50px; text-align: center; height:19px; font-size:12px; border:1px solid #7F9DB9;">\n                                        <div class="spinner-buttons" style="margin-left: 1px;">\n                                            <button id="year-up" class="spinner-btn">▲</button>\n                                            <button id="year-down" class="spinner-btn">▼</button>\n                                        </div>\n                                    </div>\n                                </div>\n                                <table id="calendar-table" class="calendar">\n                                    <thead>\n                                        <tr><th>S</th><th>M</th><th>T</th><th>W</th><th>T</th><th>F</th><th>S</th></tr>\n                                    </thead>\n                                    <tbody>\n                                        \x3c!-- Calendar days will be populated here --\x3e\n                                    </tbody>\n                                </table>\n                            </div>\n                        </div>\n\n                        \x3c!-- Time Section --\x3e\n                        <div class="time-section" style="width: 45%;">\n                            <p style="margin-top:0; margin-bottom: 3px;">Time</p>\n                            <div class="controls-group" style="padding: 10px; border: 1px solid #aca899; text-align: center; min-height: 200px; display:flex; flex-direction:column; justify-content:center; align-items:center;">\n                                <svg id="analog-clock" width="120" height="120" viewBox="-60 -60 120 120" style="margin-bottom:10px;">\n                                    <circle cx="0" cy="0" r="55" stroke="#7F9DB9" stroke-width="2" fill="white"/>\n                                    \x3c!-- Hour markers --\x3e\n                                    ${Array.from(
      { length: 12 },
    )
      .map(
        (t, n) =>
          `<line x1="0" y1="-48" x2="0" y2="-53" stroke="#333" stroke-width="2" transform="rotate(${30 * n} 0 0)"/>`,
      )
      .join(
        "",
      )}\n                                    \x3c!-- Hands --\x3e\n                                    <line id="hour-hand" x1="0" y1="0" x2="0" y2="-30" stroke="black" stroke-width="5" stroke-linecap="round" transform="rotate(0 0 0)"/>\n                                    <line id="minute-hand" x1="0" y1="0" x2="0" y2="-45" stroke="black" stroke-width="3" stroke-linecap="round" transform="rotate(0 0 0)"/>\n                                    <line id="second-hand" x1="0" y1="0" x2="0" y2="-50" stroke="red" stroke-width="1" stroke-linecap="round" transform="rotate(0 0 0)"/>\n                                </svg>\n                                <div class="digital-time-container" style="display: flex; align-items: center; justify-content:center;">\n                                    <input type="text" id="digital-time-input" readonly style="width: 90px; text-align: center; height:19px; font-size:12px; border:1px solid #7F9DB9;">\n                                    <div class="spinner-buttons" style="margin-left: 1px;">\n                                        <button id="time-up" class="spinner-btn">▲</button>\n                                        <button id="time-down" class="spinner-btn">▼</button>\n                                    </div>\n                                </div>\n                            </div>\n                        </div>\n                    </div>\n                    <p id="timezone-info" style="margin-top: 10px; margin-bottom:0; text-align:center; font-size:12px;">Current time zone: </p>\n                </tabcontent>\n\n                <tabcontent id="tab_timezone" style="padding:15px;">\n                    <p>Time Zone settings are not implemented in this demonstration.</p>\n                    <p>Typically, you would select your time zone from a list here.</p>\n                </tabcontent>\n\n                <tabcontent id="tab_internettime" style="padding:15px;">\n                    <p>Internet Time settings are not implemented in this demonstration.</p>\n                    <p>This tab usually allows synchronization with an internet time server.</p>\n                </tabcontent>\n            </tab_ui>\n\n            <btncontainer class="right">\n                <winbutton id="ok" class="default"><btnopt>确定</btnopt></winbutton>\n                <winbutton id="cancel"><btnopt>取消</btnopt></winbutton>\n                <winbutton class="disabled" id="apply"><btnopt>应用</btnopt></winbutton>\n            </btncontainer>\n            <style>\n                .timedateprops .spinner-btn {\n                    font-family: "Tahoma", "Segoe UI", sans-serif; /* Fallback fonts */\n                    font-size: 6px; /* Make triangles small */\n                    line-height: 6px;\n                    width: 15px;\n                    height: 9px;\n                    padding: 0;\n                    margin: 0;\n                    border: 1px solid #7F9DB9;\n                    background-color: #ECE9D8; /* XP-like button background */\n                    box-shadow: inset -1px -1px #fff, inset 1px 1px #808080; /* Basic 3D effect */\n                }\n                .timedateprops .spinner-btn:active {\n                    box-shadow: inset 1px 1px #fff, inset -1px -1px #808080;\n                    padding-top: 1px; /* Pressed effect */\n                }\n                .timedateprops .spinner-buttons { display: flex; flex-direction: column; gap: 1px; }\n\n                .timedateprops .calendar { width: 100%; border-collapse: collapse; font-size: 12px; }\n                .timedateprops .calendar th, .timedateprops .calendar td { text-align: center; padding: 3px; border: 1px solid transparent; }\n                .timedateprops .calendar th { color: #000080; /* XP blue for headers */ font-weight: normal; }\n                .timedateprops .calendar td { cursor: url('/res/ui/cursors/link.png') 4 0, url('/res/ui/cursors/link.cur'), pointer; }\n                .timedateprops .calendar td:hover { border: 1px solid #000080; }\n                .timedateprops .calendar td.selected { background-color: #000080; color: white; }\n                .timedateprops .calendar td.other-month { color: #aaa; }\n            </style>\n        </appcontentholder>\n    `,
    n = [
      "January",
      "February",
      "March",
      "April",
      "May",
      "June",
      "July",
      "August",
      "September",
      "October",
      "November",
      "December",
    ];
  let e,
    i = new Date(),
    a = new Date(),
    o = !1,
    r = null;
  function s(t, n, e, i) {
    const o = i.querySelector("tbody");
    o.innerHTML = "";
    const r = new Date(t, n, 1),
      s = new Date(t, n + 1, 0).getDate(),
      l = r.getDay();
    let p = 1;
    for (let i = 0; i < 6; i++) {
      const r = document.createElement("tr");
      for (let t = 0; t < 7; t++) {
        const n = document.createElement("td");
        ((0 === i && t < l) || p > s
          ? n.classList.add("other-month")
          : ((n.textContent = p),
            p === e && n.classList.add("selected"),
            (n.onclick = () => {
              (a.setDate(parseInt(n.textContent)), c(), d(!0));
            }),
            p++),
          r.appendChild(n));
      }
      if ((o.appendChild(r), p > s && i < 5))
        if (
          o.children.length < 5 &&
          t === new Date().getFullYear() &&
          n === new Date().getMonth()
        );
        else if (p > s) break;
    }
  }
  function l(t, n) {
    const e = t.getHours(),
      i = t.getMinutes(),
      a = t.getSeconds(),
      o = 30 * ((e % 12) + i / 60),
      r = 6 * (i + a / 60),
      s = 6 * a;
    (n
      .querySelector("#hour-hand")
      .setAttribute("transform", `rotate(${o} 0 0)`),
      n
        .querySelector("#minute-hand")
        .setAttribute("transform", `rotate(${r} 0 0)`),
      n
        .querySelector("#second-hand")
        .setAttribute("transform", `rotate(${s} 0 0)`));
  }
  function d(t) {
    ((o = t), p(r, t));
  }
  function p(t, n) {
    if (!t) return;
    const e = t.querySelector("#apply");
    e && (n ? e.classList.remove("disabled") : e.classList.add("disabled"));
  }
  function c() {
    const t = a.getFullYear(),
      n = a.getMonth(),
      e = a.getDate();
    ((r.querySelector("#month-select").value = n),
      (r.querySelector("#year-input").value = t),
      s(t, n, e, r.querySelector("#calendar-table")),
      l(a, r.querySelector("#analog-clock")),
      (r.querySelector("#digital-time-input").value = a.toLocaleTimeString([], {
        hour: "2-digit",
        minute: "2-digit",
        second: "2-digit",
      })));
    try {
      const t = a.toString().match(/\((.+)\)/)[1];
      r.querySelector("#timezone-info").textContent = `Current time zone: ${t}`;
    } catch (t) {
      r.querySelector("#timezone-info").textContent =
        "Current time zone: Unknown";
    }
  }
  registerApp({
    _template: null,
    setup: async function () {
      ((this._template = document.createElement("template")),
        (this._template.innerHTML = t));
    },
    start: function () {
      const t = this._template.content.firstElementChild.cloneNode(!0),
        m = wm.createNewWindow("timedateprops", t);
      if (((r = wm._windows[m]), !r)) return null;
      ((i = new Date()),
        (a = new Date(i)),
        d(!1),
        wm.setSize(m, 415, 350),
        wm.setIcon(m, "timedate.png"),
        wm.setCaption(m, "日期和时间 属性"),
        wm.setDialog(m),
        wm.setupTabs(m));
      const u = r.querySelector("#month-select");
      return (
        n.forEach((t, n) => {
          const e = document.createElement("option");
          ((e.value = n), (e.textContent = t), u.appendChild(e));
        }),
        (u.onchange = () => {
          (a.setMonth(parseInt(u.value)),
            a.getMonth() !== parseInt(u.value) && a.setDate(0),
            c(),
            d(!0));
        }),
        (r.querySelector("#year-up").onclick = () => {
          (a.setFullYear(a.getFullYear() + 1), c(), d(!0));
        }),
        (r.querySelector("#year-down").onclick = () => {
          (a.setFullYear(a.getFullYear() - 1), c(), d(!0));
        }),
        (r.querySelector("#time-up").onclick = () => {
          (a.setMinutes(a.getMinutes() + 1), c(), d(!0));
        }),
        (r.querySelector("#time-down").onclick = () => {
          (a.setMinutes(a.getMinutes() - 1), c(), d(!0));
        }),
        c(),
        e && clearInterval(e),
        (e = setInterval(() => {
          (o || ((a = new Date()), (i = new Date(a))),
            l(a, r.querySelector("#analog-clock")),
            o ||
              ((r.querySelector("#digital-time-input").value =
                a.toLocaleTimeString([], {
                  hour: "2-digit",
                  minute: "2-digit",
                  second: "2-digit",
                })),
              a.getDate() !== new Date(i).getDate() &&
                r.querySelector("#calendar-table") &&
                s(
                  a.getFullYear(),
                  a.getMonth(),
                  a.getDate(),
                  r.querySelector("#calendar-table"),
                )));
        }, 1e3)),
        (r.querySelector("#ok").onclick = () => {
          (o && ((i = new Date(a)), d(!1)),
            clearInterval(e),
            wm.closeWindow(m));
        }),
        (r.querySelector("#cancel").onclick = () => {
          ((a = new Date(i)), c(), d(!1), clearInterval(e), wm.closeWindow(m));
        }),
        (r.querySelector("#apply").onclick = () => {
          o && ((i = new Date(a)), d(!1));
        }),
        p(r, !1),
        m
      );
    },
    stop: function () {
      e && (clearInterval(e), (e = null));
    },
  });
})();
