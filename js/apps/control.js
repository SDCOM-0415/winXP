(function () {
  const windowTemplate = window.explorer.windowContent,
    itemTemplate = window.explorer.iconContent,
    sidebarTemplate =
      '\n        <div class="sidebargroup">\n            <div class="groupheader">\n                <span>控制面板</span>\n                <div class="collapser"><span>>></span></div>\n            </div>\n            <ul>\n                <li id="classicview"><img src="res/icons/tray/control.png">Switch to Classic View</li>\n                <li id="catview"><img src="res/icons/tray/control.png">Switch to Category View</li>\n            </ul>\n        </div>\n        <div class="sidebargroup">\n            <div class="groupheader">\n                <span>See Also</span>\n                <div class="collapser"><span>>></span></div>\n            </div>\n            <ul>\n                <li id="winupdate"><img src="res/icons/tray/winupdate.png">Windows Update</li>\n                <li id="help"><img src="res/icons/tray/help.png">Help and About</li>\n                <li id="othercpl"><img src="res/icons/tray/othersettings.png">Other Control Panel Options</li>\n            </ul>\n        </div>\n    ',
    cplItems = [
      ["desk", "displayprops", "Display"],
      ["folderopt", "folderprops", "文件夹选项"],
      ["fonts", "fonts", "Fonts", "explorer.open('C:/WINDOWS/Fonts')"],
      [
        "tasks",
        "tasks",
        "Scheduled Tasks",
        "explorer.open('C:/WINDOWS/Tasks')",
      ],
      ["appwiz", "install", "Add or Remove Programs"],
      ["soundprops", "sound", "Sounds and Audio Devices"],
      ["startprops", "startmenu", "Taskbar and Start Menu"],
      ["systemprops", "systemprops", "System"],
      ["timedate", "timedate", "Date and Time"],
      ["userprops", "users", "用户账户"],
    ];
  registerApp({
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
        '<img src="res/icons/tray/control.png">Control Panel';
      let contentFrame = selfWindow
          .querySelector("fscontents")
          .querySelector("items"),
        itemData;
      return (
        cplItems.forEach((item) => {
          ((itemData = document.createElement("fsicon")),
            (itemData.innerHTML = this._itemTemplate.innerHTML),
            (itemData.querySelector("icon").innerHTML =
              `<img src="res/icons/${item[1]}.png">`),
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
  });
})();
