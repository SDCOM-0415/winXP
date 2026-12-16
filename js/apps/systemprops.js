registerApp({
  _template: null,
  setup: async function () {
    ((this._template = document.createElement("template")),
      (this._template.innerHTML =
        '\n        <appcontentholder class="systemprops">\n            <tab_ui class="nomargin">\n                <tabholder>\n                    <ul class="tabs">\n                        <li id="general" class="selected">常规</li>\n                    </ul>\n                </tabholder>\n                <tabcontent id="tab_general" class="selected" style="padding:0 9px; font-size: 13px; height: 100%;">\n                    <div class="sysprops-container" style="display:flex; flex-wrap:nowrap; gap: 15px; height:100%; padding-top: 15px; box-sizing: border-box;">\n                        \n                        <div class="sysprops-left-pane" style="display:flex; flex-direction:column; align-items:center; width:45%; padding-left:15px; box-sizing: border-box;">\n                            <img src="res/ui/sys.png" alt="计算机显示器图标" style="width:110px; margin-bottom:15px; flex-shrink: 0;">\n                            <div class="sysprops-spacer" style="flex-grow: 0.9; min-height: 10px;"></div>\n                            <div class="sysprops-support-info" style="text-align: center; flex-shrink: 0;">\n                                <span style="display:block; text-align:center; margin-bottom:5px;">制造商和技术支持提供商：</span>\n                                <img src="res/ui/quenq.png" alt="Quenq 徽标" style="height:90px; width: auto; display:block;">\n                            </div>\n                        </div>\n\n                        <div class="sysprops-right-pane" style="display:flex; flex-direction:column; width:55%; padding-right: 10px; box-sizing: border-box;">\n                             <div class="sysprops-system-info" style="flex-shrink: 0;">\n                                <div style="margin-bottom: 12px;">\n                                    <p style="margin:0 0 2px 0;">系统：</p>\n                                    <p style="margin:0 0 2px 15px;">Microsoft Windows XP</p>\n                                    <p style="margin:0 0 2px 15px;">Professional</p>\n                                    <p style="margin:0 0 2px 15px;">版本 2002</p>\n                                    <p style="margin:0 0 0px 15px;">Service Pack 1</p>\n                                </div>\n                                <div style="margin-bottom: 12px;">\n                                    <p style="margin:0 0 2px 0;">注册到：</p>\n                                    <p id="registered-user" style="margin:0 0 0px 15px;">Administrator</p>\n                                </div>\n                            </div>\n                            <div class="sysprops-spacer" style="flex-grow: 0.9; min-height: 10px;"></div>\n                            <div class="sysprops-computer-info" style="flex-shrink: 0;">\n                                <p style="margin:0 0 2px 0;">计算机：</p>\n                                <p style="margin:0 0 2px 15px;">Project Quenq</p>\n                                <p id="cpu-line" style="margin:0 0 2px 15px;">Intel Pentium 4 CPU 2.40GHz</p>\n                                <p id="mem-line" style="margin:0 0 2px 15px;">1.80GHz，2.00 GB 的内存</p>\n                                <p style="margin:0 0 0px 15px;">物理地址扩展</p>\n                                <br>\n                                <winbutton id="support"><btnopt>技术支持信息</btnopt></winbutton>\n                            </div>\n                        </div>\n                    </div>\n                </tabcontent>\n            </tab_ui>\n            <btncontainer class="right">\n                <winbutton id="ok" class="default"><btnopt>确定</btnopt></winbutton>\n                <winbutton id="cancel"><btnopt>取消</btnopt></winbutton>\n                <winbutton class="disabled" id="apply"><btnopt>应用</btnopt></winbutton>\n            </btncontainer>\n        </appcontentholder>\n    '));
  },
  start: function () {
    const n = this._template.content.firstElementChild.cloneNode(!0),
      t = wm.createNewWindow("systemprops", n),
      s = wm._windows[t];
    if (!s) return null;
    (s.classList.add("hashelp"),
      wm.setSize(t, 413, 470),
      wm.removeIcon(t),
      wm.setCaption(t, "系统 属性"),
      wm.setDialog(t),
      wm.setupTabs(t));
    const e = s.querySelector("#registered-user");
    e &&
      window.shell &&
      window.shell._currentUser &&
      (e.textContent = window.shell._currentUser);
    const cpuLine = s.querySelector("#cpu-line"),
      memLine = s.querySelector("#mem-line"),
      cores = navigator.hardwareConcurrency,
      memGB = navigator.deviceMemory;
    const cpuLabel = window.__rebornCpu?.label("zh");
    if (cpuLine && cpuLabel) cpuLine.textContent = cpuLabel;
    if (memLine && memGB)
      memLine.textContent = `${memGB.toFixed(2)} GB 的内存`;
    else if (memLine && cores) memLine.textContent = "2.00 GB 的内存";
    if (cpuLine && navigator.userAgentData?.getHighEntropyValues)
      navigator.userAgentData
        .getHighEntropyValues(["architecture", "bitness", "model"])
        .then((v) => {
          const arch =
            v.architecture === "x86" && v.bitness === "64"
              ? "x64"
              : v.architecture === "arm" && v.bitness === "64"
                ? "ARM64"
                : v.architecture;
          const lbl = window.__rebornCpu?.label("zh", arch, v.model);
          if (lbl) cpuLine.textContent = lbl;
        })
        .catch(() => {});
    const p = s.querySelector("#support"),
      i = s.querySelector("#ok"),
      o = s.querySelector("#cancel"),
      r = s.querySelector("#apply");
    return (
      p &&
        (p.onclick = (n) => {
          (n.preventDefault(),
            window.open("https://quenq.com/reborn-xp", "_blank"));
        }),
      i &&
        (i.onclick = (n) => {
          (n.preventDefault(), wm.closeWindow(t));
        }),
      o &&
        (o.onclick = (n) => {
          (n.preventDefault(), wm.closeWindow(t));
        }),
      r &&
        (r.onclick = (n) => {
          n.preventDefault();
        }),
      t
    );
  },
});
