import { setupDisplaySelectors } from "../deskSelect.js?v=3.2.48";

export default (function () {
  const t = `
        <appcontentholder class="date-time-page">
            <tab_ui class="nomargin">
                <tabholder>
                    <ul class="tabs">
                        <li id="timedate" class="selected">日期和时间</li>
                        <li id="timezone">时区</li>
                        <li id="internettime">Internet 时间</li>
                    </ul>
                </tabholder>

                <tabcontent id="tab_timedate" class="selected" style="padding:8px 12px; box-sizing:border-box; font-size: 13px;">
                    <div style="display: flex; flex-direction: row; gap: 15px;">
                        <!-- Date Section -->
                        <div class="date-section" style="flex: 1; min-width: 0;">
                            <p style="margin-top:0; margin-bottom: 3px;">日期</p>
                            <div class="controls-group" style="padding: 10px; border: 1px solid #aca899; min-height: 175px;">
                                <div class="date-selectors" style="display: flex; margin-bottom: 8px; gap: 5px;">
                                    <select id="month-select" aria-label="月份" style="flex: 1; min-width: 80px; height:21px; font-size:12px;"></select>
                                    <div class="year-input-container" style="display: flex; align-items: center;">
                                        <input type="text" id="year-input" readonly style="width: 50px; text-align: center; height:19px; font-size:12px; border:1px solid #7F9DB9;">
                                        <div class="spinner-buttons" style="margin-left: 1px;">
                                            <button id="year-up" class="spinner-btn">▲</button>
                                            <button id="year-down" class="spinner-btn">▼</button>
                                        </div>
                                    </div>
                                </div>
                                <table id="calendar-table" class="calendar">
                                    <thead>
                                        <tr><th>日</th><th>一</th><th>二</th><th>三</th><th>四</th><th>五</th><th>六</th></tr>
                                    </thead>
                                    <tbody>
                                        <!-- Calendar days will be populated here -->
                                    </tbody>
                                </table>
                            </div>
                        </div>

                        <!-- Time Section -->
                        <div class="time-section" style="width: 148px;">
                            <p style="margin-top:0; margin-bottom: 3px;">时间</p>
                            <div class="controls-group" style="padding: 10px; border: 1px solid #aca899; text-align: center; min-height: 175px; display:flex; flex-direction:column; justify-content:center; align-items:center;">
                                <svg id="analog-clock" width="120" height="120" viewBox="-60 -60 120 120" style="margin-bottom:10px;">
                                    <circle cx="0" cy="0" r="55" stroke="#7F9DB9" stroke-width="2" fill="white"/>
                                    <!-- Hour markers -->
                                    ${Array.from(
      { length: 12 },
    )
      .map(
        (t, n) =>
          `<line x1="0" y1="-48" x2="0" y2="-53" stroke="#333" stroke-width="2" transform="rotate(${30 * n} 0 0)"/>`,
      )
      .join(
        "",
      )}
                                    <!-- Hands -->
                                    <line id="hour-hand" x1="0" y1="0" x2="0" y2="-30" stroke="black" stroke-width="5" stroke-linecap="round" transform="rotate(0 0 0)"/>
                                    <line id="minute-hand" x1="0" y1="0" x2="0" y2="-45" stroke="black" stroke-width="3" stroke-linecap="round" transform="rotate(0 0 0)"/>
                                    <line id="second-hand" x1="0" y1="0" x2="0" y2="-50" stroke="red" stroke-width="1" stroke-linecap="round" transform="rotate(0 0 0)"/>
                                </svg>
                                <div class="digital-time-container" style="display: flex; align-items: center; justify-content:center;">
                                    <input type="text" id="digital-time-input" readonly style="width: 90px; text-align: center; height:19px; font-size:12px; border:1px solid #7F9DB9;">
                                    <div class="spinner-buttons" style="margin-left: 1px;">
                                        <button id="time-up" class="spinner-btn">▲</button>
                                        <button id="time-down" class="spinner-btn">▼</button>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                    <p id="timezone-info" style="margin:6px 0 0; text-align:center; font-size:12px;">当前时区：</p>
                </tabcontent>

                <tabcontent id="tab_timezone" style="padding:12px; box-sizing:border-box">
                    <label for="zone-select">时区：</label>
                    <select id="zone-select"></select>
                    <grouper style="margin-top:18px">
                        <grouperHeading>日期和时间预览</grouperHeading>
                        <p id="zone-time"></p>
                    </grouper>
                    <p>可在此查看不同时区的时间。任务栏沿用计算机的时区。</p>
                </tabcontent>

                <tabcontent id="tab_internettime" style="padding:12px; box-sizing:border-box">
                    <grouper>
                        <grouperHeading>Internet 时间</grouperHeading>
                        <p>当前时间：<span id="internet-time"></span></p>
                        <p>时钟由计算机提供。请在操作系统的日期和时间设置中配置 Internet 时间同步。</p>
                    </grouper>
                </tabcontent>
            </tab_ui>

            <btncontainer class="right">
                <winbutton id="ok" class="default"><btnopt>确定</btnopt></winbutton>
                <winbutton id="cancel"><btnopt>取消</btnopt></winbutton>
                <winbutton class="disabled" id="apply"><btnopt>应用</btnopt></winbutton>
            </btncontainer>
            <style>
                .timedateprops .spinner-btn {
                    font-family: "Tahoma", "Segoe UI", sans-serif; /* Fallback fonts */
                    font-size: 6px; /* Make triangles small */
                    line-height: 6px;
                    width: 15px;
                    height: 9px;
                    padding: 0;
                    margin: 0;
                    border: 1px solid #7F9DB9;
                    background-color: #ECE9D8; /* XP-like button background */
                    box-shadow: inset -1px -1px #fff, inset 1px 1px #808080; /* Basic 3D effect */
                }
                .timedateprops .spinner-btn:active {
                    box-shadow: inset 1px 1px #fff, inset -1px -1px #808080;
                    padding-top: 1px; /* Pressed effect */
                }
                .timedateprops .spinner-buttons { display: flex; flex-direction: column; gap: 1px; }

                .timedateprops .calendar { width: 100%; border-collapse: collapse; font-size: 12px; }
                .timedateprops .calendar th, .timedateprops .calendar td { text-align: center; padding: 3px; border: 1px solid transparent; }
                .timedateprops .calendar th { color: #000080; /* XP blue for headers */ font-weight: normal; }
                .timedateprops .calendar td { cursor: url('/res/ui/cursors/link.png') 4 0, url('/res/ui/cursors/link.cur'), pointer; }
                .timedateprops .calendar td:hover { border: 1px solid #000080; }
                .timedateprops .calendar td.selected { background-color: #000080; color: white; }
                .timedateprops .calendar td.other-month { color: #aaa; }
            </style>
        </appcontentholder>
    `,
    n = [
      "一月",
      "二月",
      "三月",
      "四月",
      "五月",
      "六月",
      "七月",
      "八月",
      "九月",
      "十月",
      "十一月",
      "十二月",
    ];
  // 每个属性窗口保存自己的日历和定时器，关闭其中一个不影响其他窗口。
  function initClock(r) {
    let e, i, a, o = false;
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
      const month = r.querySelector("#month-select");
      if (month.value !== String(n)) {
        month.value = n;
        month.dispatchEvent(new Event("input"));
      }
      (
        (r.querySelector("#year-input").value = t),
        s(t, n, e, r.querySelector("#calendar-table")),
        l(a, r.querySelector("#analog-clock")),
        (r.querySelector("#digital-time-input").value = a.toLocaleTimeString("zh-CN", {
          hour: "2-digit",
          minute: "2-digit",
          second: "2-digit",
        })));
      r.querySelector("#timezone-info").textContent = "当前时区：" + currentZone;
    }
    const m = r.id;
    const zone = r.querySelector("#zone-select");
    const currentZone = Intl.DateTimeFormat().resolvedOptions().timeZone || "UTC";
    const zones = new Set([currentZone, "UTC", ...(Intl.supportedValuesOf?.("timeZone") ?? [])]);
    for (const id of zones) zone.add(new Option(id === currentZone ? id + "（当前时区）" : id, id));
    let formatter;
    function refreshClocks() {
      const now = new Date();
      r.querySelector("#zone-time").textContent = formatter.format(now);
      r.querySelector("#internet-time").textContent = now.toLocaleString("zh-CN");
    }
    zone.onchange = () => {
      formatter = new Intl.DateTimeFormat("zh-CN", {
        timeZone: zone.value, timeZoneName: "short", year: "numeric", month: "long",
        day: "numeric", hour: "2-digit", minute: "2-digit", second: "2-digit",
      });
      refreshClocks();
    };
    zone.onchange();
    r.addEventListener("wm:windowClosed", () => clearInterval(e), { once: true });
    ((i = new Date()),
      (a = new Date(i)),
      d(!1),
      wm.setSize(m, 432, 381),
      wm.setIcon(m, "timedate.png"),
      wm.setCaption(m, "日期和时间 属性"),
      wm.setDialog(m));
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
      setupDisplaySelectors(r),
      (e = setInterval(() => {
        refreshClocks();
        if (o) return;
        const previous = i;
        a = new Date();
        i = new Date(a);
        if (a.toDateString() !== previous.toDateString()) c();
        else {
          l(a, r.querySelector("#analog-clock"));
          r.querySelector("#digital-time-input").value = a.toLocaleTimeString("zh-CN", {
            hour: "2-digit", minute: "2-digit", second: "2-digit",
          });
        }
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
  }
  return {
    _template: null,
    setup: async function () {
      this._template = document.createElement("template");
      this._template.innerHTML = t;
    },
    start: function () {
      const content = this._template.content.firstElementChild.cloneNode(true);
      const id = wm.createNewWindow("timedateprops", content);
      return initClock(wm._windows[id]);
    },
  };
})();
