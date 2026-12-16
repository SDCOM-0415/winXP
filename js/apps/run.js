(function () {
  const windowTemplate =
    '\n        <appcontentholder class="rundialog">\n            <img class="dialogicon" src="res/icons/run.png">\n            <span>Type the name of a program, folder, document, or<br> Internet resource, and Windows will open it for you.</span>\n            <br>\n            Open: \n            <input type="text" name="runfield">\n            <br>\n            <btncontainer>\n                <winbutton id="runbutton" class="default"><btnopt>确定</btnopt></winbutton>\n                <winbutton onclick="return this.parentElement.parentElement.parentElement.parentElement.remove()"><btnopt>取消</btnopt></winbutton>\n                <winbutton class="disabled"><btnopt>浏览...</btnopt></winbutton>\n            </btncontainer>\n        </appcontentholder>\n    ';
  registerApp({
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
        selfWindow.classList.add("hashelp"),
        (selfWindow.style.top = "calc(100% - 300px)"),
        (selfWindow.style.left = "10%"));
      let runButton = selfWindow.querySelector("#runbutton");
      function runApp() {
        let runInput = selfWindow.querySelector("input").value,
          dirValue;
        if (window.apps.defaultAction.hasOwnProperty(runInput))
          return apps.defaultAction[runInput]
            ? (eval(apps.defaultAction[runInput]), void wm.closeWindow(hWnd))
            : (apps.load(runInput).then((n) => n.start()),
              void wm.closeWindow(hWnd));
        (apps.load(runInput).then((n) => n.start()),
          wm.closeWindow(hWnd),
          wm.closeWindow(hWnd));
      }
      return (
        runButton.addEventListener("click", runApp),
        selfWindow
          .querySelector("input")
          .addEventListener("keypress", function (n) {
            "Enter" == n.key && runApp();
          }),
        taskMgrMode &&
          (selfWindow.querySelector("img").src = "res/icons/taskmgr.png"),
        hWnd
      );
    },
  });
})();
