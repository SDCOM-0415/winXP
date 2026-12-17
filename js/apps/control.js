export default (function () {
  const windowTemplate = window.explorer.windowContent,
    itemTemplate = window.explorer.iconContent,
    sidebarTemplate =
      '\n        <div class="sidebargroup">\n            <div class="groupheader">\n                <span>控制面板</span>\n                <div class="collapser"><span>>></span></div>\n            </div>\n            <ul>\n                <li id="classicview"><img src="res/icons/tray/control.png">切换到经典视图</li>\n                <li id="catview"><img src="res/icons/tray/control.png">切换到分类视图</li>\n            </ul>\n        </div>\n        <div class="sidebargroup">\n            <div class="groupheader">\n                <span>请参阅</span>\n                <div class="collapser"><span>>></span></div>\n            </div>\n            <ul>\n                <li id="winupdate"><img src="res/icons/tray/winupdate.png">Windows Update</li>\n                <li id="help"><img src="res/icons/tray/help.png">帮助和支持</li>\n                <li id="othercpl"><img src="res/icons/tray/othersettings.png">其他控制面板选项</li>\n            </ul>\n        </div>\n    ',
    cplItems = [
      ["desk", "displayprops", "显示"],
      ["mouseprops", "config", "鼠标"],
      ["folderopt", "folderprops", "文件夹选项"],
      ["fonts", "fonts", "字体", "explorer.open('C:/WINDOWS/Fonts')"],
      [
        "tasks",
        "tasks",
        "任务计划",
        "explorer.open('C:/WINDOWS/Tasks')",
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
      let contentFrame = selfWindow
          .querySelector("fscontents")
          .querySelector("items"),
        itemData;
      return (
        cplItems.forEach((item) => {
          ((itemData = document.createElement("fsicon")),
            (itemData.innerHTML = this._itemTemplate.innerHTML),
            (itemData.querySelector("icon").innerHTML =
              `<img src="res/icons/${item[1]}.png?v=3.2.38" onerror="this.onerror=null;this.src='res/icons/default.png?v=3.2.38'">`),
            (itemData.querySelector("icontitle").innerHTML = item[2]),
            contentFrame.appendChild(itemData),
            item[3]
              ? itemData.addEventListener("dblclick", (e) => {
                  eval(item[3]);
                })
              : itemData.addEventListener("dblclick", (e) => {
                  apps.load(item[0]).then((e) => {
                    e.start();
                  });
                }));
        }),
        hWnd
      );
    },
  };
})();
