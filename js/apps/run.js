export default (function () {
  const windowTemplate =
    '\n        <appcontentholder class="rundialog">\n            <img class="dialogicon" src="res/icons/run.png">\n            <span>请键入程序、文件夹、文档或<br> Internet 资源的名称，Windows 将为您打开它。</span>\n            <br>\n            打开: \n            <input type="text" name="runfield">\n            <br>\n            <btncontainer>\n                <winbutton id="runbutton" class="default"><btnopt>确定</btnopt></winbutton>\n                <winbutton onclick="return this.parentElement.parentElement.parentElement.parentElement.remove()"><btnopt>取消</btnopt></winbutton>\n                <winbutton class="disabled"><btnopt>浏览...</btnopt></winbutton>\n            </btncontainer>\n        </appcontentholder>\n    ';
  function positionRunDialog(dialog) {
    // 使用桌面自身的布局坐标，避免把缩放后的屏幕像素或任务栏高度重复扣除。
    const desktop = wm._desktop;
    const taskbar = desktop.querySelector("taskbar");
    const workTop = taskbar?.offsetTop === 0 ? taskbar.offsetHeight : 0;
    const workBottom = taskbar?.offsetTop || desktop.clientHeight;
    const margin = 8;
    const content = dialog.querySelector("appcontents");
    const frameWidth = dialog.offsetWidth - content.offsetWidth;
    const frameHeight = dialog.offsetHeight - content.offsetHeight;
    content.style.maxWidth = Math.max(0, desktop.clientWidth - frameWidth) + "px";
    content.style.maxHeight = Math.max(0, workBottom - workTop - frameHeight) + "px";
    wm.setPosition(
      dialog.id,
      Math.max(0, Math.min(margin, desktop.clientWidth - dialog.offsetWidth)),
      Math.max(workTop, workBottom - dialog.offsetHeight - margin) - dialog.parentElement.offsetTop,
    );
  }

  return {
    _template: null,
    setup: async function () {
      ((this._template = document.createElement("template")),
        (this._template.innerHTML = windowTemplate));
    },
    start: function (taskMgrMode) {
      var windowContents =
          this._template.content.firstElementChild.cloneNode(!0),
        hWnd = wm.createNewWindow("run_app", windowContents),
        selfWindow = wm._windows[hWnd];
      (wm.removeIcon(hWnd),
        wm.setCaption(hWnd, "运行"),
        wm.setSize(hWnd, 341, 154),
        wm.setDialog(hWnd),
        selfWindow.classList.add("hashelp"));
      if (taskMgrMode) {
        windowContents.querySelector(".dialogicon").src = "res/icons/taskmgr.png";
      } else {
        wm.closeStartMenu();
        positionRunDialog(selfWindow);
      }
      const input = windowContents.querySelector("input");
      let runButton = selfWindow.querySelector("#runbutton");
      function runApp() {
        const runInput = input.value;
        if (window.apps.defaultAction.hasOwnProperty(runInput))
          return apps.defaultAction[runInput]
            ? (eval(apps.defaultAction[runInput]), void wm.closeWindow(hWnd))
            : (apps.load(runInput).then((n) => n?.start()),
              void wm.closeWindow(hWnd));
        (apps.load(runInput).then((n) => n?.start()),
          wm.closeWindow(hWnd),
          wm.closeWindow(hWnd));
      }
      runButton.addEventListener("click", runApp);
      input.addEventListener("keydown", (event) => {
        if (event.isComposing || event.defaultPrevented) return;
        if (event.key === "Enter") runApp();
        else if (event.key === "Escape") wm.closeWindow(hWnd);
      });
      input.focus({ preventScroll: true });
      return hWnd;
    },
  };
})();
