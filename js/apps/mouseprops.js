import { setupDisplaySelectors } from "../deskSelect.js?v=3.2.48";

export default {
  _template: null,
  setup: async function () {
    this._template = document.createElement("template");
    this._template.innerHTML = `
        <appcontentholder class="mouseprops">
            <tab_ui class="nomargin">
                <tabholder>
                    <ul class="tabs">
                        <li id="buttons" class="selected">鼠标键</li>
                        <li id="pointers">指针</li>
                        <li id="options">指针选项</li>
                    </ul>
                </tabholder>
                <tabcontent id="tab_buttons" class="selected" style="padding:9px; font-size:13px; height:100%; box-sizing:border-box;">
                    <grouper>
                        <grouperHeading>鼠标键配置</grouperHeading>
                        <div style="margin:6px 0;">切换主要和次要按钮的功能由浏览器与系统决定，此处仅作说明。</div>
                        <form style="margin-top:6px;">
                            <li><label>切换主要和次要的按钮<input type="checkbox" id="swapButtons" disabled="disabled"><wincheckbox></wincheckbox></label></li>
                        </form>
                    </grouper>
                    <grouper style="margin-top:10px;">
                        <grouperHeading>双击速度</grouperHeading>
                        <div style="margin:6px 0;">双击文件夹或文件时，两次单击之间的间隔由系统决定。</div>
                    </grouper>
                </tabcontent>
                <tabcontent id="tab_pointers" style="padding:9px; font-size:13px; height:100%; box-sizing:border-box;">
                    <grouper>
                        <grouperHeading>方案</grouperHeading>
                        <div style="margin:6px 0;">选择一组指针外观。更改后单击“确定”或“应用”，设置会保存并在下次登录时恢复。</div>
                        <select id="cursorScheme" aria-label="指针方案" style="width:240px;"></select>
                        <div id="cursorPreview" style="margin-top:10px; border:1px solid #7f9db9; background:#fff; padding:10px; min-height:64px;">
                            <div style="margin-bottom:6px;">预览（将鼠标移到下面区域）：</div>
                            <span id="cursorPreviewNormal" style="display:inline-block; border:1px solid #aca899; padding:6px 14px; margin-right:8px;">正常选择</span>
                            <a href="#" id="cursorPreviewLink" style="margin-right:8px;">链接选择</a>
                            <input type="text" id="cursorPreviewText" value="文本选择" style="width:90px;">
                        </div>
                    </grouper>
                </tabcontent>
                <tabcontent id="tab_options" style="padding:9px; font-size:13px; height:100%; box-sizing:border-box;">
                    <grouper>
                        <grouperHeading>移动</grouperHeading>
                        <div style="margin:6px 0;">指针移动速度与轨迹由浏览器和系统决定，网页无法更改。</div>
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
      hWnd = wm.createNewWindow("mouseprops", node),
      win = wm._windows[hWnd];
    if (!win) return null;
    win.classList.add("hashelp");
    wm.setSize(hWnd, 413, 470);
    wm.removeIcon(hWnd);
    wm.setCaption(hWnd, "鼠标 属性");
    wm.setDialog(hWnd);
    wm.setupTabs(hWnd);
    const select = win.querySelector("#cursorScheme"),
      applyBtn = win.querySelector("#apply"),
      handler = window.cursorhandler;
    let saved = handler ? handler.getScheme() : "xp";
    if (handler) {
      for (const key in handler.schemes) {
        const opt = document.createElement("option");
        opt.value = key;
        opt.textContent = handler.schemes[key].name;
        select.appendChild(opt);
      }
    }
    select.value = saved;
    setupDisplaySelectors(win);
    select.onchange = () => applyBtn.classList.toggle("disabled", select.value === saved);
    const apply = () => {
      if (!handler) return;
      saved = handler.applyScheme(select.value);
      applyBtn.classList.add("disabled");
    };
    applyBtn.onclick = () => { if (!applyBtn.classList.contains("disabled")) apply(); };
    win.querySelector("#ok").onclick = () => { apply(); wm.closeWindow(hWnd); };
    win.querySelector("#cancel").onclick = () => wm.closeWindow(hWnd);
    return hWnd;
  },
};
