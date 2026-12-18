import { setupDisplaySelectors } from "../deskSelect.js?v=3.2.48";

// 只在虚拟桌面内记住各方案的选项，不启动计时器或更改计算机的电源状态。
function setupSchemePreferences(win) {
  const scheme = win.querySelector("#powerScheme");
  const timers = win.querySelectorAll("[data-timer]");
  const apply = win.querySelector("#apply");
  const key = "user_" + shell._currentUser + ".powerSchemes";
  let saved;
  try { saved = JSON.parse(localStorage.getItem(key)); } catch { /* 使用默认方案 */ }
  scheme.value = saved?.active || "home";
  if (scheme.selectedIndex < 0) scheme.selectedIndex = 0;
  const preferences = { active: scheme.value, plans: {} };
  for (const timer of timers) {
    for (const minutes of [1, 2, 3, 5, 10, 15, 20, 25, 30, 45, 60, 120, 180, 240, 300]) {
      const label = minutes < 60 ? minutes + " 分钟" : minutes / 60 + " 小时";
      timer.add(new Option(label, String(minutes)));
    }
    timer.add(new Option("从不", "never"));
  }
  for (const plan of scheme.options) {
    const values = preferences.plans[plan.value] = {};
    for (const timer of timers) {
      const name = timer.dataset.timer;
      const value = saved?.plans?.[plan.value]?.[name];
      values[name] = Array.from(timer.options).some(o => o.value === value) ? value : "";
    }
  }
  let original = JSON.stringify(preferences);
  const update = () => apply.classList.toggle("disabled", JSON.stringify(preferences) === original);
  const showPlan = () => {
    preferences.active = scheme.value;
    for (const timer of timers) {
      timer.value = preferences.plans[scheme.value][timer.dataset.timer];
      timer.dispatchEvent(new Event("input"));
    }
    update();
  };
  scheme.onchange = showPlan;
  for (const timer of timers) timer.onchange = () => {
    preferences.plans[scheme.value][timer.dataset.timer] = timer.value;
    update();
  };
  showPlan();
  return function saveScheme() {
    const next = JSON.stringify(preferences);
    if (next === original) return true;
    try {
      localStorage.setItem(key, next);
    } catch {
      dialogHandler.spawnDialog({
        title: "电源选项", icon: "warning",
        text: "无法保存电源方案。请检查浏览器是否允许存储数据，或释放可用空间。",
      });
      return false;
    }
    original = next;
    update();
    return true;
  };
}

export default {
  _template: null,
  setup: async function () {
    this._template = document.createElement("template");
    this._template.innerHTML = `
        <appcontentholder class="powerprops">
            <tab_ui class="nomargin">
                <tabholder>
                    <ul class="tabs">
                        <li id="scheme" class="selected">电源使用方案</li>
                        <li id="advanced">高级</li>
                    </ul>
                </tabholder>
                <tabcontent id="tab_scheme" class="selected" style="padding:9px; font-size:13px; height:100%; box-sizing:border-box;">
                    <grouper>
                        <grouperHeading>电源使用方案</grouperHeading>
                        <div style="margin:6px 0;">仅保存虚拟方案，不执行计时，也不改变计算机设置。</div>
                        <select id="powerScheme" style="width:220px;">
                            <option value="home">家用/办公桌</option>
                            <option value="portable">便携/袖珍式</option>
                            <option value="presentation">演示</option>
                            <option value="always">一直开着</option>
                            <option value="minimal">最少电源管理</option>
                            <option value="battery">最大电池模式</option>
                        </select>
                    </grouper>
                    <grouper style="margin-top:10px;">
                        <grouperHeading>电池电量</grouperHeading>
                        <div id="batteryMeterWrap" style="display:none; margin:8px 0;">
                            <div style="border:1px solid #7f7f7f; background:#fff; height:18px; width:100%; box-sizing:border-box;">
                                <div id="batteryBar" style="height:100%; width:0%; background:#3c9a3c;"></div>
                            </div>
                            <div id="batteryText" style="margin-top:6px;">正在读取电池状态...</div>
                            <div id="batteryTime" style="margin-top:2px;"></div>
                        </div>
                        <div id="batteryNone" style="margin:8px 0;">此计算机未检测到电池，或浏览器不支持读取电池状态。</div>
                    </grouper>
                    <grouper style="margin-top:10px;">
                        <grouperHeading>方案设置</grouperHeading>
                        <div style="display:grid;grid-template-columns:100px 145px;gap:6px;align-items:center;margin-top:6px;">
                            <label for="monitorOff">关闭监视器：</label>
                            <select id="monitorOff" data-timer="monitor"><option value="">未设置</option></select>
                            <label for="diskOff">关闭硬盘：</label>
                            <select id="diskOff" data-timer="disk"><option value="">未设置</option></select>
                            <label for="standby">系统待机：</label>
                            <select id="standby" data-timer="standby"><option value="">未设置</option></select>
                        </div>
                    </grouper>
                </tabcontent>
                <tabcontent id="tab_advanced" style="padding:9px; font-size:13px; height:100%; box-sizing:border-box;">
                    <grouper>
                        <grouperHeading>选项</grouperHeading>
                        <form style="margin-top:6px;">
                            <li><label>总是在任务栏上显示图标<input type="checkbox" id="showTrayIcon" checked="checked"><wincheckbox></wincheckbox></label></li>
                        </form>
                        <div style="margin:8px 0;">检测到电池时，任务栏通知区域会显示电池图标，悬停可查看剩余电量。</div>
                    </grouper>
                </tabcontent>
            </tab_ui>
            <btncontainer class="right">
                <winbutton id="ok" class="default"><btnopt>确定</btnopt></winbutton>
                <winbutton id="cancel"><btnopt>取消</btnopt></winbutton>
                <winbutton class="disabled" id="apply"><btnopt>应用</btnopt></winbutton>
            </btncontainer>
        </appcontentholder>
    `;
  },
  start: function () {
    const node = this._template.content.firstElementChild.cloneNode(true),
      hWnd = wm.createNewWindow("powerprops", node),
      win = wm._windows[hWnd];
    if (!win) return null;
    win.classList.add("hashelp");
    wm.setSize(hWnd, 413, 470);
    wm.removeIcon(hWnd);
    wm.setCaption(hWnd, "电源选项 属性");
    wm.setDialog(hWnd);
    const save = setupSchemePreferences(win);
    setupDisplaySelectors(win);
    const hw = window.__rebornHw;
    if (hw) {
      hw.watchBattery((battery) => {
        const wrap = win.querySelector("#batteryMeterWrap"),
          none = win.querySelector("#batteryNone"),
          bar = win.querySelector("#batteryBar"),
          text = win.querySelector("#batteryText"),
          time = win.querySelector("#batteryTime");
        if (!wrap || !bar || !text) return;
        const info = hw.batteryText(battery.level, battery.charging);
        wrap.style.display = "";
        if (none) none.style.display = "none";
        bar.style.width = info.pct + "%";
        bar.style.background =
          info.pct <= 10 ? "#c33" : info.pct <= 25 ? "#d8a012" : "#3c9a3c";
        text.textContent = info.text;
        if (time) {
          const secs = battery.charging
            ? battery.chargingTime
            : battery.dischargingTime;
          time.textContent =
            secs && isFinite(secs)
              ? (battery.charging ? "预计充满还需 " : "预计可用还剩 ") +
                Math.floor(secs / 3600) +
                " 小时 " +
                Math.round((secs % 3600) / 60) +
                " 分钟"
              : "";
        }
      });
    }
    const close = () => wm.closeWindow(hWnd);
    win.querySelector("#apply").onclick = save;
    win.querySelector("#ok").onclick = () => { if (save()) close(); };
    win.querySelector("#cancel").onclick = close;
    return hWnd;
  },
};
