export default {
  _template: null,
  setup: async function () {
    ((this._template = document.createElement("template")),
      (this._template.innerHTML =
        '\n        <appcontentholder class="taskmgr">\n        <style>.taskmgr #tab_applications items entry icon img {\n                    width: 16px;\n                    height: 16px;\n                }</style>\n                        <appnavigation>\n                            <ul class="appmenus">\n                                <li>文件</li>\n                                <li>选项</li>\n                                <li>查看</li>\n                                <li>帮助</li>\n                            </ul>\n                        </appnavigation>\n                        <tab_ui>\n                            <tabholder>\n                                <ul class="tabs">\n                                    <li id="applications" class="selected">应用程序</li>\n                                    <li id="processes">进程</li>\n                                    <li id="performance">性能</li>\n                                    <li id="networking">联网</li>\n                                  \n                                    <li id="users">用户</li>\n                                </ul>\n                            </tabholder>\n                            <tabcontent id="tab_applications" class="selected">\n                                <contentpane class="tasks">\n                                    <items>\n                                        <entry class="details-header">\n                                            <name>任务</name>\n                                            <type>状态</type>\n                                        </entry>\n                                    </items>\n                                </contentpane>\n                                <btncontainer class="right">\n                                    <winbutton id="endTaskBtn"><btnopt>结束任务</btnopt></winbutton>\n                                    <winbutton id="switchTaskBtn"><btnopt>切换至</btnopt></winbutton>\n                                    <winbutton id="newTaskBtn"><btnopt>新任务...</btnopt></winbutton>\n                                </btncontainer>\n                            </tabcontent>\n                            <tabcontent id="tab_processes">\n                                <contentpane class="tasks">\n                                    <items>\n                                        <entry class="details-header">\n                                            <name>映像名称</name>\n                                            <pid>PID</pid>\n                                            <user>用户名</user>\n                                        </entry>\n                                    </items>\n                                </contentpane>\n                                <form style="margin-top:6px; margin-left:4px;">\n                                    <li><label for="allProcesses">显示所有用户的进程<input type="checkbox" class="allProcesses" checked="checked"><wincheckbox></wincheckbox></label></li>\n                                </form>\n                                <btncontainer class="right" style="margin-top:-20px;">\n                                    <winbutton id="endProcessBtn"><btnopt>结束进程</btnopt></winbutton>\n                                </btncontainer>\n                            </tabcontent>\n                           \n                           \n                            <tabcontent id="tab_performance">\n<div style="display:flex; gap:8px; padding:4px 6px;">\n<grouper style="flex:1; min-width:0;"><grouperHeading>CPU 使用率</grouperHeading><div id="perfCpuPct" style="font-size:20px; text-align:center; padding:2px 0;">0%</div></grouper>\n<grouper style="flex:1; min-width:0;"><grouperHeading>PF 使用量</grouperHeading><div id="perfPfMb" style="font-size:20px; text-align:center; padding:2px 0;">0 MB</div></grouper>\n</div>\n<grouper style="margin:0 6px;"><grouperHeading>CPU 使用率记录</grouperHeading><canvas id="perfCpuGraph" width="340" height="60" style="width:100%; height:60px; background:#000; display:block;"></canvas></grouper>\n<grouper style="margin:4px 6px;"><grouperHeading>页面文件使用记录</grouperHeading><canvas id="perfPfGraph" width="340" height="44" style="width:100%; height:44px; background:#000; display:block;"></canvas></grouper>\n<div style="display:flex; gap:8px; padding:0 6px; font-size:11px;">\n<grouper style="flex:1; min-width:0;"><grouperHeading>物理内存（KB）</grouperHeading><div style="padding-right:6px;">总数 <span id="perfMemTotal" style="float:right;">-</span></div><div style="padding-right:6px;">可用数 <span id="perfMemAvail" style="float:right;">-</span></div><div style="padding-right:6px;">系统缓存 <span id="perfMemCache" style="float:right;">-</span></div></grouper>\n<grouper style="flex:1; min-width:0;"><grouperHeading>认可用量（KB）</grouperHeading><div style="padding-right:6px;">总数 <span id="perfCommitTotal" style="float:right;">-</span></div><div style="padding-right:6px;">限制 <span id="perfCommitLimit" style="float:right;">-</span></div><div style="padding-right:6px;">峰值 <span id="perfCommitPeak" style="float:right;">-</span></div></grouper>\n</div>\n<div style="display:flex; gap:8px; padding:4px 6px 6px; font-size:11px;">\n<grouper style="flex:1; min-width:0;"><grouperHeading>核心内存（KB）</grouperHeading><div style="padding-right:6px;">总数 <span id="perfKernelTotal" style="float:right;">-</span></div><div style="padding-right:6px;">分页数 <span id="perfKernelPaged" style="float:right;">-</span></div><div style="padding-right:6px;">未分页 <span id="perfKernelNonpaged" style="float:right;">-</span></div></grouper>\n<grouper style="flex:1; min-width:0;"><grouperHeading>总数</grouperHeading><div style="padding-right:6px;">句柄数 <span id="perfHandles" style="float:right;">-</span></div><div style="padding-right:6px;">线程数 <span id="perfThreads" style="float:right;">-</span></div><div style="padding-right:6px;">进程数 <span id="perfProcs" style="float:right;">-</span></div></grouper>\n</div>\n</tabcontent>\n                            <tabcontent id="tab_networking">\n<div style="padding:4px 6px; font-size:11px;">\n<grouper><grouperHeading>网络适配器</grouperHeading>\n<div style="padding:2px 6px;">适配器 <span id="tmNetAdapter" style="float:right;">本地连接</span></div>\n<div style="padding:2px 6px;">状态 <span id="tmNetStatus" style="float:right;">-</span></div>\n<div style="padding:2px 6px;">速度 <span id="tmNetSpeed" style="float:right;">-</span></div>\n<div style="padding:2px 6px;">网络利用率 <span id="tmNetUtil" style="float:right;">-</span></div>\n<div style="padding:2px 6px;">已接收 <span id="tmNetRecv" style="float:right;">-</span></div>\n</grouper>\n<grouper style="margin-top:6px;"><grouperHeading>网络利用率记录</grouperHeading><canvas id="tmNetGraph" width="340" height="70" style="width:100%; height:70px; background:#000; display:block;"></canvas></grouper>\n<div style="margin-top:6px;">利用率按页面实际接收流量与浏览器报告的下行速率计算。</div>\n</div>\n</tabcontent>\n                            <tabcontent id="tab_users">\n                                <contentpane class="tasks">\n                                    <items>\n                                        <entry class="details-header">\n                                            <name>用户</name>\n                                            <id>ID</id>\n                                        </entry>\n                                    </items>\n                                </contentpane>\n                                <btncontainer class="right">\n                                    <winbutton id="logoffUserBtn"><btnopt>注销</btnopt></winbutton>\n                                    <winbutton class="disabled"><btnopt>发送消息...</btnopt></winbutton>\n                                </btncontainer>\n                            </tabcontent>\n                        </tab_ui>\n                        <statusbar>\n                            <span>进程数: 0</span>\n                            <div id="grabber"></div>\n                        </statusbar>\n                    </appcontentholder>\n    '));
  },
  start: function () {
    var n = this._template.content.firstElementChild.cloneNode(!0),
      t = wm.createNewWindow("taskmgr", n),
      e = wm._windows[t];
    (wm.setIcon(t, "taskmgr.png"),
      wm.setCaption(t, "Windows 任务管理器"),
      wm.setSize(t, 410, 478),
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
      b = 0,
      perfCpuNow = 0,
      perfCommitMB = 0,
      perfLimitMB = 0,
      perfStop = function () {};
    const SYSTEM_PROCS = [
      ["System Idle Process", 0, "SYSTEM"],
      ["System", 4, "SYSTEM"],
      ["smss.exe", 380, "SYSTEM"],
      ["csrss.exe", 452, "SYSTEM"],
      ["winlogon.exe", 476, "SYSTEM"],
      ["services.exe", 520, "SYSTEM"],
      ["lsass.exe", 532, "SYSTEM"],
      ["svchost.exe", 688, "SYSTEM"],
      ["svchost.exe", 752, "NETWORK SERVICE"],
      ["svchost.exe", 812, "LOCAL SERVICE"],
      ["svchost.exe", 944, "SYSTEM"],
      ["spoolsv.exe", 1108, "SYSTEM"],
      ["explorer.exe", 1420, null],
      ["ctfmon.exe", 1560, null],
    ];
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
        m.checked &&
          SYSTEM_PROCS.forEach(([name, pid, user]) => {
            let e = document.createElement("entry");
            e.innerHTML =
              "\n        <icon></icon>\n        <name>DWM</name>\n        <pid>Running</pid>\n        <user>Administrator</user>\n    ";
            e.querySelector("name").innerText = name;
            e.querySelector("pid").innerText = String(pid);
            e.querySelector("user").innerText =
              user || (wm._desktop && wm._desktop.id) || "Administrator";
            e.setAttribute("data-id", "system-" + pid + "-" + name);
            l.appendChild(e);
            b++;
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
        (p.innerText = `进程数: ${b}　CPU 使用率: ${Math.round(perfCpuNow)}%　提交更改: ${Math.round(perfCommitMB)}M / ${Math.round(perfLimitMB)}M`));
    }
    (function startPerformance() {
      const hw = window.__rebornHw;
      const cpuPctEl = e.querySelector("#perfCpuPct"),
        pfEl = e.querySelector("#perfPfMb"),
        cpuCanvas = e.querySelector("#perfCpuGraph"),
        pfCanvas = e.querySelector("#perfPfGraph");
      if (!cpuPctEl || !cpuCanvas) return;
      const cpuHist = new Array(60).fill(3),
        pfHist = new Array(60).fill(0),
        netHist = new Array(60).fill(0);
      let netBytes = 0,
        netBytesPrev = 0,
        netObserver = null;
      try {
        performance
          .getEntriesByType("resource")
          .forEach((en) => (netBytes += en.transferSize || en.encodedBodySize || 0));
        netBytesPrev = netBytes;
        netObserver = new PerformanceObserver((list) => {
          list
            .getEntries()
            .forEach((en) => (netBytes += en.transferSize || en.encodedBodySize || 0));
        });
        netObserver.observe({ entryTypes: ["resource"] });
      } catch (err) {}
      let ema = 3,
        frameMs = 16.7,
        lastFrame = performance.now(),
        peakKB = 0,
        stopped = false,
        rafId = null;
      const rafLoop = (now) => {
        if (stopped) return;
        const dt = now - lastFrame;
        lastFrame = now;
        if (dt > 0 && dt < 1000) frameMs = frameMs * 0.8 + dt * 0.2;
        rafId = requestAnimationFrame(rafLoop);
      };
      rafId = requestAnimationFrame(rafLoop);
      let expected = performance.now() + 250,
        lagMs = 0;
      const lagTimer = setInterval(() => {
        const now = performance.now();
        lagMs = Math.max(0, now - expected);
        expected = now + 250;
      }, 250);
      // Recent pointer/keyboard activity lifts the CPU idle baseline and
      // makes window dragging/opening show up on the graph.
      let lastActivity = 0,
        activityLevel = 0;
      const onActivity = () => {
        lastActivity = performance.now();
        activityLevel = Math.min(1, activityLevel + 0.25);
      };
      const activityEvents = ["pointermove", "pointerdown", "keydown", "wheel"];
      activityEvents.forEach((ev) =>
        document.addEventListener(ev, onActivity, { passive: true }),
      );
      const fmt = (n) => Math.round(n).toLocaleString("en-US");
      const draw = (canvas, hist, max) => {
        const ctx = canvas.getContext("2d");
        if (!ctx) return;
        const W = canvas.width,
          H = canvas.height;
        ctx.fillStyle = "#000";
        ctx.fillRect(0, 0, W, H);
        ctx.strokeStyle = "#004000";
        ctx.lineWidth = 1;
        for (let x = 0; x <= W; x += 17) {
          ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, H); ctx.stroke();
        }
        for (let y = 0; y <= H; y += 14) {
          ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(W, y); ctx.stroke();
        }
        ctx.strokeStyle = "#00ff00";
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        hist.forEach((v, i) => {
          const x = (i / (hist.length - 1)) * W,
            y = H - Math.max(0, Math.min(1, v / max)) * (H - 2) - 1;
          i === 0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y);
        });
        ctx.stroke();
      };
      const tick = () => {
        const idleFor = performance.now() - lastActivity;
        if (idleFor > 1500) activityLevel *= 0.6;
        const activity = Math.min(
          1,
          activityLevel + Math.min(0.3, b * 0.03),
        );
        const wobble = Math.sin(Date.now() / 700) * 0.8;
        const raw = hw
          ? hw.cpuUsageFromLag(lagMs, frameMs, activity) + wobble
          : 3 + activity * 4 + wobble;
        ema = ema * 0.45 + Math.max(0, raw) * 0.55;
        perfCpuNow = ema;
        cpuHist.push(ema); cpuHist.shift();
        const heap = hw ? hw.heapStats() : null;
        const memGB = navigator.deviceMemory || 2;
        const totalKB = memGB * 1024 * 1024;
        // Inline fallback mirrors cpuinfo pfUsageMB so scaling holds even
        // if a stale cached cpuinfo.js predates pfUsageMB.
        const pfScale = (heapMB, totalMB, procs) =>
          Math.min(
            heapMB > 0
              ? 140 + procs * 8 + Math.sqrt(heapMB) * 6
              : 180 + procs * 12,
            Math.max(256, totalMB * 0.35),
            640,
          );
        const pfMB =
          hw && typeof hw.pfUsageMB === "function"
            ? hw.pfUsageMB(heap ? heap.usedMB : 0, memGB * 1024, b)
            : pfScale(heap ? heap.usedMB : 0, memGB * 1024, b);
        const commitKB = pfMB * 1024;
        // Commit limit = physical RAM + page file, XP-style.
        const limitKB = totalKB + 512 * 1024;
        peakKB = Math.max(peakKB, commitKB);
        perfCommitMB = pfMB;
        perfLimitMB = limitKB / 1024;
        pfHist.push(pfMB); pfHist.shift();
        cpuPctEl.textContent = Math.round(ema) + "%";
        pfEl.textContent = Math.round(pfMB) + " MB";
        const set = (id, val) => {
          const el = e.querySelector(id);
          if (el) el.textContent = val;
        };
        // Derived, self-consistent figures with a slow wobble so no row
        // sits at 0 or looks frozen.
        const drift = Math.sin(Date.now() / 9000);
        const cacheKB = totalKB * 0.18 + drift * totalKB * 0.01 + b * 2048;
        const availKB = Math.max(
          totalKB * 0.08,
          totalKB - commitKB * 0.8 - cacheKB * 0.3,
        );
        const kernelTotalKB = 42000 + b * 900 + drift * 1200;
        const kernelPagedKB = kernelTotalKB * 0.62;
        set("#perfMemTotal", fmt(totalKB));
        set("#perfMemAvail", fmt(availKB));
        set("#perfMemCache", fmt(cacheKB));
        set("#perfCommitTotal", fmt(commitKB));
        set("#perfCommitLimit", fmt(limitKB));
        set("#perfCommitPeak", fmt(peakKB));
        set("#perfKernelTotal", fmt(kernelTotalKB));
        set("#perfKernelPaged", fmt(kernelPagedKB));
        set("#perfKernelNonpaged", fmt(kernelTotalKB - kernelPagedKB));
        set("#perfHandles", fmt(900 + b * 580 + drift * 60));
        set("#perfThreads", fmt(60 + b * 20 + drift * 4));
        set("#perfProcs", String(b));
        p.innerText = `进程数: ${b}　CPU 使用率: ${Math.round(ema)}%　提交更改: ${Math.round(pfMB)}M / ${Math.round(limitKB / 1024)}M`;
        draw(cpuCanvas, cpuHist, 100);
        draw(pfCanvas, pfHist, Math.max(256, limitKB / 1024));
        // Networking tab: real connection state + measured receive rate.
        const conn = navigator.connection || null;
        const online = navigator.onLine;
        const rateMbps = ((netBytes - netBytesPrev) * 8) / 1048576;
        netBytesPrev = netBytes;
        const downlink = conn && conn.downlink ? conn.downlink : 0;
        const util = online && downlink ? Math.min(100, (rateMbps / downlink) * 100) : 0;
        netHist.push(util); netHist.shift();
        set("#tmNetAdapter", "本地连接" + (conn && conn.effectiveType ? "（" + String(conn.effectiveType).toUpperCase() + "）" : ""));
        set("#tmNetStatus", online ? "已连接" : "已断开连接");
        set("#tmNetSpeed", online && downlink ? "约 " + downlink + " Mbps" : "-");
        set("#tmNetUtil", online && downlink ? util.toFixed(1) + "%" : "-");
        set("#tmNetRecv", fmt(netBytes / 1024) + " KB");
        const netCanvas = e.querySelector("#tmNetGraph");
        if (netCanvas) draw(netCanvas, netHist, 100);
      };
      tick();
      const perfTimer = setInterval(tick, 1000);
      perfStop = function () {
        stopped = true;
        clearInterval(perfTimer);
        clearInterval(lagTimer);
        activityEvents.forEach((ev) =>
          document.removeEventListener(ev, onActivity),
        );
        if (rafId) cancelAnimationFrame(rafId);
        if (netObserver) netObserver.disconnect();
      };
    })();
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
        perfStop();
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
        if (e && e.startsWith("system-"))
          return void xpAlert("无法结束系统进程。", "Windows 任务管理器", "warning");
        e &&
          (e === t && (clearInterval(c), perfStop()),
          window.wm.closeWindow(e),
          w(),
          e !== t && window.wm.focusWindow(t));
      }),
      e.querySelector("#logoffUserBtn").addEventListener("click", function () {
        const n = d.querySelector("entry.selected");
        if (!n) return void xpAlert("请选择要注销的用户。", "Windows 任务管理器", "warning");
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
                        : xpAlert("注销功能不可用。", "Windows 任务管理器", "warning"));
                  },
                ],
                ["否", (n) => wm.closeWindow(n.target.closest("app").id)],
              ],
            })
          : xpAlert("无法确定要注销的用户。", "Windows 任务管理器", "warning");
      }),
      m.addEventListener("click", w),
      (e.querySelector("appcontents").style.backgroundColor =
        "var(--mainColor)"),
      t
    );
  },
};
