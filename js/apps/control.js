export default (function () {
  const windowTemplate = window.explorer.windowContent,
    itemTemplate = window.explorer.iconContent,
    sidebarTemplate =
      '\n        <div class="sidebargroup">\n            <div class="groupheader">\n                <span>控制面板</span>\n                <div class="collapser"><span>>></span></div>\n            </div>\n            <ul>\n                <li id="classicview"><img src="res/icons/tray/control.png">切换到经典视图</li>\n                <li id="catview"><img src="res/icons/tray/control.png">切换到分类视图</li>\n            </ul>\n        </div>\n        <div class="sidebargroup">\n            <div class="groupheader">\n                <span>请参阅</span>\n                <div class="collapser"><span>>></span></div>\n            </div>\n            <ul>\n                <li id="winupdate"><img src="res/icons/tray/winupdate.png">Windows Update</li>\n                <li id="help"><img src="res/icons/tray/help.png">帮助和支持</li>\n                <li id="othercpl"><img src="res/icons/tray/othersettings.png">其他控制面板选项</li>\n            </ul>\n        </div>\n    ',
    cplItems = [
      ["desk", "displayprops", "显示"],
      ["mouseprops", "config", "鼠标"],
      ["folderopt", "folderprops", "文件夹选项"],
      ["fonts", "fonts", "字体", () => window.explorer.open("C:/WINDOWS/Fonts")],
      [
        "tasks",
        "tasks",
        "任务计划",
        () => window.explorer.open("C:/WINDOWS/Tasks"),
      ],
      ["appwiz", "install", "添加或删除程序"],
      ["soundprops", "sound", "声音和音频设备"],
      ["startprops", "startmenu", "任务栏和「开始」菜单"],
      ["systemprops", "systemprops", "系统"],
      ["powerprops", "power", "电源选项"],
      ["netprops", "connections", "网络连接"],
      ["timedate", "timedate", "日期和时间"],
      ["userprops", "users", "用户账户"],
      ["ntbackup", "tray/backup", "备份与还原"],
    ];
  return {
    _template: null,
    _itemTemplate: null,
    setup: async function () {
      ((this._template = document.createElement("template")),
        (this._itemTemplate = document.createElement("template")),
        (this._template.innerHTML = windowTemplate),
        (this._itemTemplate.innerHTML = itemTemplate));
    },
    start: function () {
      var hWnd = wm.createNewWindow(
          "cplui",
          this._template.content.firstElementChild.cloneNode(!0),
        ),
        selfWindow = wm._windows[hWnd];
      (wm.setIcon(hWnd, "control.png"),
        wm.setCaption(hWnd, "控制面板"),
        wm.setSize(hWnd, 640, 480));
      let sidebar = selfWindow.querySelector("sidebarcontents");
      sidebar.innerHTML = sidebarTemplate;
      let addressBar = selfWindow.querySelector("combobox");
      addressBar.innerHTML =
        '<img src="res/icons/tray/control.png">控制面板';
      const contentFrame = selfWindow.querySelector("fscontents items");
      cplItems.forEach(([appName, icon, label, openFolder]) => {
        const itemData = this._itemTemplate.content.firstElementChild.cloneNode(true);
        itemData.querySelector("img").src = `res/icons/${icon}.png?v=${window.CURRENT_APP_VERSION}`;
        itemData.querySelector("icontitle").textContent = label;
        itemData.addEventListener("dblclick", () => {
          if (openFolder) openFolder();
          else apps.load(appName).then((app) => app.start());
        });
        contentFrame.appendChild(itemData);
      });
      window.explorer.prepareWindowIcons(selfWindow);
      return hWnd;
    },
  };
})();
