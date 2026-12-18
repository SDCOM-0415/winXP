import { setupDisplaySelectors } from "../deskSelect.js?v=3.2.48";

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
                        <div style="margin:6px 0;">选择最适合此计算机的电源方案。更改设置后，单击“确定”或“应用”。</div>
                        <select id="powerScheme" style="width:220px;">
                            <option selected="selected">家用/办公桌</option>
                            <option>便携/袖珍式</option>
                            <option>演示</option>
                            <option>一直开着</option>
                            <option>最少电源管理</option>
                            <option>最大电池模式</option>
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
                        <grouperHeading>显示器电源</grouperHeading>
                        <div style="margin:6px 0;">要调整显示器的电源设置并节省能源，请在“显示 属性”的“屏幕保护程序”页签中单击“电源”。</div>
                        <img src="res/ui/energystar_hicolor.png" alt="能源之星" style="height:32px;">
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
    win.querySelector("#ok").onclick = close;
    win.querySelector("#cancel").onclick = close;
    return hWnd;
  },
};
