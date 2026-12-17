export default (function () {
  const windowTemplate =
    '\n        <appcontentholder class="rundialog">\n            <img class="dialogicon" src="res/icons/run.png">\n            <span>请键入程序、文件夹、文档或<br> Internet 资源的名称，Windows 将为您打开它。</span>\n            <br>\n            打开: \n            <input type="text" name="runfield">\n            <br>\n            <btncontainer>\n                <winbutton id="runbutton" class="default"><btnopt>确定</btnopt></winbutton>\n                <winbutton class="cancel"><btnopt>取消</btnopt></winbutton>\n                <winbutton class="disabled"><btnopt>浏览...</btnopt></winbutton>\n            </btncontainer>\n        </appcontentholder>\n    ';
  function positionRunDialog(dialog, centered = false) {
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
    if (centered) {
      wm.setPosition(
        dialog.id,
        Math.max(0, (desktop.clientWidth - dialog.offsetWidth) / 2),
        Math.max(workTop, (workTop + workBottom - dialog.offsetHeight) / 2) - dialog.parentElement.offsetTop,
      );
      return;
    }
    wm.setPosition(
      dialog.id,
      Math.max(0, Math.min(margin, desktop.clientWidth - dialog.offsetWidth)),
      Math.max(workTop, workBottom - dialog.offsetHeight - margin) - dialog.parentElement.offsetTop,
    );
  }

  function showRunError(command) {
    // xpAlert 会转义输入，并统一处理确定、Enter、Esc 和关闭按钮。
    const label = command.length > 120 ? command.slice(0, 120) + "…" : command;
    xpAlert(`Windows 找不到文件“${label}”。请确定文件名是否正确后，再试一次。`, "运行", "error", (dialog) => {
      dialog.classList.add("run-error");
      dialog.querySelector(".dialogtext").style.overflowWrap = "anywhere";
      positionRunDialog(dialog, true);
    });
  }

  return {
    _template: null,
    setup: async function () {
      ((this._template = document.createElement("template")),
        (this._template.innerHTML = windowTemplate));
    },
    start: function (taskMgrMode) {
      const error = wm._desktop.querySelector("app.run-error");
      if (error) {
        wm.closeStartMenu();
        wm.focusWindow(error.id);
        error.querySelector(".dialogbuttons winbutton")?.focus({ preventScroll: true });
        return error.id;
      }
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
      async function runApp() {
        const command = input.value.trim();
        if (!command) return;
        wm.closeWindow(hWnd);
        // 虚拟路径始终走原有的内置动作校验，不作为模块名导入。
        if (/^[a-z]:[\\/].+\.(exe|cpl)$/i.test(command)) {
          return apps.load(command.replace(/\\/g, "/"), { onInvalidPath: () => showRunError(command) });
        }
        const name = /^dfrg\.msc$/i.test(command) ? "dfrg" : command.toLowerCase().replace(/\.exe$/, "");
        const action = Object.hasOwn(apps.defaultAction, name) && apps.defaultAction[name];
        if (action && action !== "return false") return eval(action);
        if (!apps.hasAppModule(name) || action === "return false") return showRunError(command);
        return (await apps.load(name))?.start();
      }
      windowContents.querySelector("#runbutton").addEventListener("click", runApp);
      windowContents.querySelector(".cancel").addEventListener("click", () => wm.closeWindow(hWnd));
      input.addEventListener("keydown", (event) => {
        if (event.isComposing || event.defaultPrevented) return;
        if (event.key !== "Enter" && event.key !== "Escape") return;
        event.preventDefault();
        event.stopPropagation();
        if (event.key === "Enter") runApp();
        else wm.closeWindow(hWnd);
      });
      input.focus({ preventScroll: true });
      return hWnd;
    },
  };
})();
