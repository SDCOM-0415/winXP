export default {
  _template: null,
  setup: async function () {
    ((this._template = document.createElement("template")),
      (this._template.innerHTML =
        '\n        <appcontentholder class="systemprops">\n            <tab_ui class="nomargin">\n                <tabholder>\n                    <ul class="tabs">\n                        <li id="general" class="selected">常规</li>\n                        <li id="computername">计算机名</li>\n                        <li id="hardware">硬件</li>\n                        <li id="advanced">高级</li>\n                        <li id="restore">系统还原</li>\n                        <li id="autoupdate">自动更新</li>\n                        <li id="remote">远程</li>\n                    </ul>\n                </tabholder>\n                <tabcontent id="tab_general" class="selected" style="padding:0 9px; font-size: 13px; height: 100%;">\n                    <div class="sysprops-container" style="display:flex; flex-wrap:nowrap; gap: 15px; height:100%; padding-top: 15px; box-sizing: border-box;">\n                        \n                        <div class="sysprops-left-pane" style="display:flex; flex-direction:column; align-items:center; width:45%; padding-left:15px; box-sizing: border-box;">\n                            <img src="res/ui/sys.png" alt="计算机显示器图标" style="width:110px; margin-bottom:15px; flex-shrink: 0;">\n                            <div class="sysprops-spacer" style="flex-grow: 0.9; min-height: 10px;"></div>\n                            <div class="sysprops-support-info" style="text-align: center; flex-shrink: 0;">\n                                <span style="display:block; text-align:center; margin-bottom:5px;">制造商和技术支持提供商：</span>\n                                <img src="res/ui/quenq.png" alt="Quenq 徽标" style="height:90px; width: auto; display:block;">\n                            </div>\n                        </div>\n\n                        <div class="sysprops-right-pane" style="display:flex; flex-direction:column; width:55%; padding-right: 10px; box-sizing: border-box;">\n                             <div class="sysprops-system-info" style="flex-shrink: 0;">\n                                <div style="margin-bottom: 12px;">\n                                    <p style="margin:0 0 2px 0;">系统：</p>\n                                    <p style="margin:0 0 2px 15px;">Microsoft Windows XP</p>\n                                    <p style="margin:0 0 2px 15px;">Professional</p>\n                                    <p style="margin:0 0 2px 15px;">版本 2002</p>\n                                    <p style="margin:0 0 0px 15px;">Service Pack 1</p>\n                                </div>\n                                <div style="margin-bottom: 12px;">\n                                    <p style="margin:0 0 2px 0;">注册到：</p>\n                                    <p id="registered-user" style="margin:0 0 0px 15px;">Administrator</p>\n                                </div>\n                            </div>\n                            <div class="sysprops-spacer" style="flex-grow: 0.9; min-height: 10px;"></div>\n                            <div class="sysprops-computer-info" style="flex-shrink: 0;">\n                                <p style="margin:0 0 2px 0;">计算机：</p>\n                                <p style="margin:0 0 2px 15px;">Project Quenq</p>\n                                <p id="cpu-line" style="margin:0 0 2px 15px;">Intel Pentium 4 CPU 2.40GHz</p>\n                                <p id="mem-line" style="margin:0 0 2px 15px;">1.80GHz，2.00 GB 的内存</p>\n                                <p style="margin:0 0 0px 15px;">物理地址扩展</p>\n                                <br>\n                                <winbutton id="support"><btnopt>技术支持信息</btnopt></winbutton>\n                            </div>\n                        </div>\n                    </div>\n                </tabcontent>\n            <tabcontent id="tab_hardware" style="padding:9px; font-size:13px; height:100%; box-sizing:border-box;">\n<grouper style="height:100%; box-sizing:border-box;">\n<grouperHeading>设备管理器</grouperHeading>\n<div style="margin:4px 0 8px;">使用设备管理器可以更改设备属性、更新驱动程序并查看计算机上安装的硬件。</div>\n<div id="devmgrTree" style="background:#fff; border:1px solid #7f7f7f; height:300px; overflow:auto; padding:6px 8px; line-height:1.7;"></div>\n</grouper>\n</tabcontent>\n<tabcontent id="tab_computername" style="padding:9px; font-size:13px; height:100%; box-sizing:border-box;">\n<div style="margin:4px 0 10px;">Windows 使用下面的信息在网络上标识这台计算机。</div><grouper style="margin-bottom:10px;">\n<grouperHeading>计算机描述</grouperHeading>\n<div style="margin:4px 0;">例如：“客厅的计算机”或“玛丽的计算机”。</div><input type="text" value="Project Quenq" disabled="" style="width:95%;">\n</grouper><grouper style="margin-bottom:10px;">\n<grouperHeading>完整的计算机名称</grouperHeading>\n<div style="margin:4px 0;">完整的计算机名称：<span style="margin-left:12px;">PROJECT-QUENQ</span></div><div style="margin:4px 0;">工作组：<span style="margin-left:60px;">WORKGROUP</span></div><div style="margin-top:8px;">要重新命名此计算机或加入域，请单击“更改”。 <winbutton class="disabled"><btnopt>更改...</btnopt></winbutton></div>\n</grouper>\n</tabcontent>\n' +
        `<tabcontent id="tab_advanced" style="padding:9px; font-size:13px; height:100%; box-sizing:border-box;">
            <grouper>
                <grouperHeading>性能</grouperHeading>
                <div>视觉效果、处理器计划、内存使用，以及虚拟内存。</div>
                <winbutton class="disabled"><btnopt>设置(<u>S</u>)...</btnopt></winbutton>
            </grouper>
            <grouper>
                <grouperHeading>用户配置文件</grouperHeading>
                <div>与您的登录有关的桌面设置。</div>
                <winbutton class="disabled"><btnopt>设置(<u>S</u>)...</btnopt></winbutton>
            </grouper>
            <grouper>
                <grouperHeading>启动和故障恢复</grouperHeading>
                <div>系统启动、系统失败和调试信息。</div>
                <winbutton class="disabled"><btnopt>设置(<u>S</u>)...</btnopt></winbutton>
            </grouper>
            <winbutton class="disabled"><btnopt>环境变量(<u>N</u>)...</btnopt></winbutton>
        </tabcontent>
        ` +
        '<tabcontent id="tab_restore" style="padding:9px; font-size:13px; height:100%; box-sizing:border-box;">\n<div style="margin:4px 0 10px;">系统还原可以将计算机还原到以前的状态，而不会丢失个人文件。</div><form style="margin:4px 0;"><li><label>在所有驱动器上关闭系统还原<input type="checkbox" disabled=""><wincheckbox></wincheckbox></label></li></form><grouper style="margin-bottom:10px;">\n<grouperHeading>驱动器设置</grouperHeading>\n<div style="margin:4px 0;">本地磁盘 (C:)<span style="float:right; padding-right:6px;">监视</span></div><div style="margin:8px 0 4px;">要使用的磁盘空间：</div><input type="range" class="xp-range" aria-label="要使用的磁盘空间" disabled="" style="width:95%;">\n</grouper>\n</tabcontent>\n<tabcontent id="tab_autoupdate" style="padding:9px; font-size:13px; height:100%; box-sizing:border-box;">\n<div style="margin:4px 0 10px;">Windows 可以定期检查重要更新，并为您安装它们。</div><form style="margin:4px 0;"><li><label>自动（推荐）<input type="radio" name="autoupdateOption" checked="checked" disabled=""><winradio></winradio></label></li></form><form style="margin:4px 0;"><li><label>下载更新，但是由我来决定什么时候安装<input type="radio" name="autoupdateOption" disabled=""><winradio></winradio></label></li></form><form style="margin:4px 0;"><li><label>有可用下载时通知我，但是不要自动下载或安装更新<input type="radio" name="autoupdateOption" disabled=""><winradio></winradio></label></li></form><form style="margin:4px 0;"><li><label>关闭自动更新<input type="radio" name="autoupdateOption" disabled=""><winradio></winradio></label></li></form>\n</tabcontent>\n<tabcontent id="tab_remote" style="padding:9px; font-size:13px; height:100%; box-sizing:border-box;">\n<grouper style="margin-bottom:10px;">\n<grouperHeading>远程协助</grouperHeading>\n<div style="margin:4px 0 6px;">允许从这台计算机发送远程协助邀请。</div><form style="margin:4px 0;"><li><label>允许从这台计算机发送远程协助邀请<input type="checkbox" checked="checked" disabled=""><wincheckbox></wincheckbox></label></li></form><winbutton class="disabled"><btnopt>高级...</btnopt></winbutton>\n</grouper><grouper style="margin-bottom:10px;">\n<grouperHeading>远程桌面</grouperHeading>\n<div style="margin:4px 0 6px;">允许用户远程连接到这台计算机。</div><form style="margin:4px 0;"><li><label>允许用户远程连接到这台计算机<input type="checkbox" disabled=""><wincheckbox></wincheckbox></label></li></form><winbutton class="disabled"><btnopt>选择远程用户...</btnopt></winbutton>\n</grouper>\n</tabcontent>\n            </tab_ui>\n            <btncontainer class="right">\n                <winbutton id="ok" class="default"><btnopt>确定</btnopt></winbutton>\n                <winbutton id="cancel"><btnopt>取消</btnopt></winbutton>\n                <winbutton class="disabled" id="apply"><btnopt>应用</btnopt></winbutton>\n            </btncontainer>\n        </appcontentholder>\n    '));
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
    (function buildDeviceManager() {
      const tree = s.querySelector("#devmgrTree");
      if (!tree) return;
      const hw = window.__rebornHw;
      const row = (icon, text, indent) =>
        `<div style="margin-left:${indent}px; white-space:nowrap;"><img src="${icon}" style="width:16px; height:16px; vertical-align:-3px; margin-right:4px;">${text}</div>`;
      const cores = navigator.hardwareConcurrency || 1;
      const cpuName =
        (hw && hw.cpuName("zh")) || "Intel Pentium 4 CPU 2.40GHz";
      const gpu = (hw && hw.gpuName()) || "NVIDIA GeForce4 Ti 4600";
      const conn = navigator.connection;
      const netName = conn
        ? "网络适配器（" +
          (conn.effectiveType
            ? String(conn.effectiveType).toUpperCase()
            : "已连接") +
          (conn.downlink ? "，下行约 " + conn.downlink + " Mbps" : "") +
          "）"
        : "本地连接";
      let html = row(
        "res/icons/tray/mycomputer.png",
        window.shell?._currentUser
          ? window.shell._currentUser + " 的计算机"
          : "计算机",
        0,
      );
      html += row("res/icons/tray/sysinfo.png", "处理器", 18);
      for (let i = 0; i < cores; i++)
        html += row("res/icons/tray/sysinfo.png", cpuName, 36);
      html += row("res/icons/tray/displayprops.png", "显示适配器", 18);
      html += row("res/icons/tray/displayprops.png", gpu, 36);
      html += row("res/icons/tray/displayprops.png", "监视器", 18);
      html += row(
        "res/icons/tray/displayprops.png",
        `即插即用监视器（${screen.width} x ${screen.height}）`,
        36,
      );
      html += row("res/icons/tray/drive.png", "磁盘驱动器", 18);
      html += `<div id="devmgrDisk" style="margin-left:36px; white-space:nowrap;"><img src="res/icons/tray/drive.png" style="width:16px; height:16px; vertical-align:-3px; margin-right:4px;">本地磁盘 (C:)</div>`;
      html += row("res/icons/tray/connections.png", "网络适配器", 18);
      html += row("res/icons/tray/connections.png", netName, 36);
      html += `<div id="devmgrBattery" style="display:none;">${row("res/icons/tray/sysinfo.png", "电池", 18)}<div id="devmgrBatteryItem" style="margin-left:36px; white-space:nowrap;"><img src="res/icons/tray/sysinfo.png" style="width:16px; height:16px; vertical-align:-3px; margin-right:4px;">Microsoft ACPI-Compliant Control Method Battery</div></div>`;
      tree.innerHTML = html;
      if (hw) {
        hw.storageQuotaGB().then((quota) => {
          const el = tree.querySelector("#devmgrDisk");
          if (el && quota)
            el.innerHTML =
              '<img src="res/icons/tray/drive.png" style="width:16px; height:16px; vertical-align:-3px; margin-right:4px;">浏览器存储设备 (C:)（可用空间约 ' +
              quota +
              "）";
        });
        hw.watchBattery((battery) => {
          const wrap = tree.querySelector("#devmgrBattery");
          const item = tree.querySelector("#devmgrBatteryItem");
          if (!wrap || !item) return;
          wrap.style.display = "";
          item.innerHTML =
            '<img src="res/icons/tray/sysinfo.png" style="width:16px; height:16px; vertical-align:-3px; margin-right:4px;">Microsoft ACPI-Compliant Control Method Battery（' +
            hw.batteryText(battery.level, battery.charging).text +
            "）";
        });
      }
      if (navigator.userAgentData?.getHighEntropyValues)
        navigator.userAgentData
          .getHighEntropyValues(["architecture", "bitness", "model"])
          .then((v) => {
            const arch =
              v.architecture === "x86" && v.bitness === "64"
                ? "x64"
                : v.architecture === "arm" && v.bitness === "64"
                  ? "ARM64"
                  : v.architecture;
            const name = hw && hw.cpuName("zh", arch, v.model);
            if (!name || name === cpuName) return;
            tree
              .querySelectorAll("div")
              .forEach((d) => {
                if (d.textContent === cpuName)
                  d.innerHTML =
                    '<img src="res/icons/tray/sysinfo.png" style="width:16px; height:16px; vertical-align:-3px; margin-right:4px;">' +
                    name;
              });
          })
          .catch(() => {});
    })();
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
};
