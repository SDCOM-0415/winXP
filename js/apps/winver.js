export default {
  _template: null,
  setup: async function () {
    ((this._template = document.createElement("template")),
      (this._template.innerHTML =
        '\n        <appcontentholder class="winver">\n            <div id="winver-header" style="min-height: 42px; padding-top: 5px;">\n            </div>\n            <div id="winver-text" style="position: relative;">\n                <span id="app-name-display">Microsoft ® Windows XP</span><br>\n                版本 5.1 (内部版本 2600.xpsp_sp1_quenq: Service Pack 1)<br>\n                版权所有 © 1985 - 2001 Microsoft Corporation.<br>\n                <br>\n                <br>\n                本产品未按照<a>最终用户许可协议</a>的条款授权给：<br><br>\n\n                <span id="username">用户</span><br>\n                Project Quenq<br>\n                <hr>\n                <span id="physical-memory">Windows 可用物理内存：2,096,624 KB</span>\n            </div>\n            <winbutton class="default" id="close"><btnopt>确定</btnopt></winbutton>\n        </appcontentholder>\n    '));
  },
  start: function (e = {}) {
    const previousFocus = document.activeElement;
    var n = this._template.content.firstElementChild.cloneNode(!0),
      t = wm.createNewWindow("winver", n),
      o = wm._windows[t];
    const s = o.querySelector("#winver-text"),
      i = o.querySelector("#app-name-display");
    let d = "关于 Windows",
      c = "Microsoft Windows XP",
      p = null,
      r = null;
    if (
      (e &&
        e.appName &&
        ((c = e.appName),
        (d = `关于 ${e.dialogTitle || e.appName}`),
        e.appIconPath && (p = e.appIconPath),
        e.headerIconPath && (r = e.headerIconPath)),
      (i.innerHTML = c),
      r)
    ) {
      const e = document.createElement("img");
      ((e.src = r),
        (e.alt = ""),
        (e.style.width = "32px"),
        (e.style.height = "32px"),
        (e.style.float = "left"),
        (e.style.marginRight = "10px"),
        (e.style.marginBottom = "5px"),
        s.insertBefore(e, i),
        (i.style.display = "inline"),
        (i.style.marginLeft = "0"),
        (i.style.verticalAlign = "top"));
    }
    let a = "用户";
    if (window.shell && window.shell._currentUser) {
      const e = document.querySelector(
        `scene_desktop#${CSS.escape(window.shell._currentUser)}`,
      );
      e && e.id === window.shell._currentUser
        ? (a = window.shell._currentUser)
        : document.querySelector("scene_desktop") &&
          document.querySelector("scene_desktop").classList.length > 0 &&
          document.querySelector("scene_desktop").id &&
          (a =
            document.querySelector("scene_desktop").id ||
            document.querySelector("scene_desktop").classList[0] ||
            "用户");
    } else
      document.querySelector("scene_desktop") &&
        document.querySelector("scene_desktop").classList.length > 0 &&
        document.querySelector("scene_desktop").id &&
        (a =
          document.querySelector("scene_desktop").id ||
          document.querySelector("scene_desktop").classList[0] ||
          "用户");
    if (navigator.deviceMemory) {
      const e = o.querySelector("#physical-memory");
      e &&
        (e.textContent = `Windows 可用物理内存：${Math.round(
          navigator.deviceMemory * 1024 * 1024,
        ).toLocaleString("en-US")} KB`);
    }
    const close = o.querySelector("#close");
    close.addEventListener("click", () => wm.closeWindow(t));
    if (!e?.appName) {
      // 避免在“关于 Windows”打开时继续向后台的命令提示符输入。
      close.tabIndex = 0;
      close.setAttribute("role", "button");
      close.addEventListener("keydown", (event) => {
        if (o.classList.contains("inactive") || !["Enter", "Escape", " "].includes(event.key)) return;
        event.preventDefault();
        close.click();
      });
      close.focus({ preventScroll: true });
      // 关闭事件先于窗口栈更新，等原窗口重新激活后再恢复输入焦点。
      o.addEventListener("wm:windowClosed", () => queueMicrotask(() => {
        if (previousFocus?.closest("app:not(.inactive)")) previousFocus.focus({ preventScroll: true });
      }), { once: true });
    }
    return (
      (o.querySelector("#username").textContent = a),
      p ? wm.setIcon(t, p) : wm.removeIcon(t),
      wm.setCaption(t, d),
      wm.setSize(t, 413, 322),
      wm.setDialog(t),
      t
    );
  },
};
