export default (function () {
  const t = window.location.origin;
  async function e(t) {
    try {
      const e = await fetch(t);
      if (!e.ok)
        throw new Error(
          `获取数据失败：${e.status} ${e.statusText}`,
        );
      return await e.blob();
    } catch (t) {
      throw t;
    }
  }
  return {
    _template: null,
    _hWnd: null,
    _iframe: null,
    _currentVFSPath: null,
    _isDirtyFromPaint: !1,
    _jspaintReady: !1,
    _initialFileToLoad: null,
    setup: async function () {
      this._template = document.createElement("template");
      this._template.innerHTML = `
        <appcontentholder class="mspaint-app" style="display:grid; place-items:center; height:100%; overflow:hidden; background:var(--mainColor); color:var(--mainText)">
          <div style="grid-area:1/1; text-align:center">
            <img alt="" width="32" height="32" hidden>
            <p role="status"></p>
            <button type="button" style="background:none; border:0; padding:0" hidden><winbutton class="default"><btnopt>重试</btnopt></winbutton></button>
          </div>
        </appcontentholder>`;
    },
    start: async function (options = {}) {
      // 模块可以复用，但每扇窗口的 iframe、文件和消息监听必须相互独立。
      return Object.create(this)._openWindow(options);
    },
    _openWindow: function (options) {
      const holder = this._template.content.firstElementChild.cloneNode(true);
      this._hWnd = wm.createNewWindow("mspaint", holder);
      const win = wm._windows[this._hWnd];
      this._initialFileToLoad = options.filePath || null;
      wm.setIcon(this._hWnd, "mspaint.png");
      this.updateWindowTitle();
      wm.setSize(this._hWnd, 750, 580);

      const onMessage = this.handleJSPaintMessage.bind(this);
      window.addEventListener("message", onMessage);
      const close = win.querySelector("appcontrols .closebtn");
      if (close) {
        const button = close.cloneNode(true);
        close.replaceWith(button);
        button.onclick = (event) => {
          event.stopPropagation();
          this.handleAppExit();
        };
      }

      const status = holder.querySelector('[role="status"]');
      const errorIcon = holder.querySelector("img");
      const retry = holder.querySelector("button");
      let timer;
      const load = () => {
        if (this._iframe || !this._hWnd) return;
        status.setAttribute("role", "status");
        status.textContent = "正在加载画图…";
        errorIcon.hidden = true;
        retry.hidden = true;
        const frame = document.createElement("iframe");
        this._iframe = frame;
        frame.name = "jspaintFrame";
        frame.title = "画图";
        frame.style.cssText = "grid-area:1/1; width:100%; height:100%; border:none; visibility:hidden";
        const checkReady = (event) => {
          if (frame !== this._iframe || this._jspaintReady) return;
          clearTimeout(timer);
          frame.onload = null;
          frame.removeEventListener("xp:paintReady", checkReady);
          frame.removeEventListener("xp:paintError", checkReady);
          // iframe 的 load 在资源 404 或脚本初始化异常时也会触发。
          if (!frame.contentDocument?.documentElement?.hasAttribute("data-paint-ready")) {
            this._iframe = null;
            frame.remove();
            // 超时不自动销毁再重载第二轮，避免反复打断慢速连接。
            errorIcon.src = "res/icons/error.png";
            errorIcon.hidden = false;
            status.setAttribute("role", "alert");
            status.textContent = event
              ? "画图初始化失败。请检查程序文件或网络连接后重试。"
              : "画图加载超时。请检查网络连接后重试。";
            retry.hidden = false;
            if (win.matches(":not(.inactive, .minimized)")) retry.focus();
            return;
          }
          this._jspaintReady = true;
          status.parentElement.remove();
          frame.style.visibility = "visible";
          frame.contentWindow.postMessage({ xpPaintAction: "init", parentOrigin: t }, t);
          if (this._initialFileToLoad) {
            this.sendVFSFileToJSPaint(this._initialFileToLoad);
            this._initialFileToLoad = null;
          } else {
            frame.contentWindow.postMessage({ xpPaintAction: "newImage" }, t);
          }
          if (win.matches(":not(.inactive, .minimized)")) frame.contentWindow.focus();
        };
        // 先接收同源编辑器的就绪事件，load 只作为兼容及失败兜底。
        frame.addEventListener("xp:paintReady", checkReady);
        frame.addEventListener("xp:paintError", checkReady);
        frame.onload = checkReady;
        timer = setTimeout(checkReady, 25000);
        frame.src = "res/sites/paint/index.html?v=3.2.41";
        holder.appendChild(frame);
      };
      retry.onclick = load;
      win.addEventListener("wm:windowClosed", () => {
        clearTimeout(timer);
        window.removeEventListener("message", onMessage);
        this._iframe = null;
        this._hWnd = null;
      }, { once: true });
      load();
      return this._hWnd;
    },
    updateWindowTitle: function () {
      if (!this._hWnd) return;
      const t = this._currentVFSPath
        ? dm.basename(this._currentVFSPath)
        : "未命名";
      wm.setCaption(
        this._hWnd,
        `${this._isDirtyFromPaint ? "*" : ""}${t} - 画图`,
      );
    },
    sendVFSFileToJSPaint: async function (e) {
      if (e && this._jspaintReady && this._iframe && this._iframe.contentWindow)
        try {
          const i = await dm.open(e);
          if (!(
            i &&
            "file" === i.type &&
            i.content instanceof Blob &&
            i.content.type.startsWith("image/")
          ))
            throw new Error(
              `该文件不是可识别的图片或无法打开：${e}`,
            );
          {
            const n = new FileReader();
            ((n.onload = (i) => {
              this._iframe?.contentWindow?.postMessage(
                {
                  xpPaintAction: "loadImageData",
                  dataUrl: i.target.result,
                  fileName: dm.basename(e),
                  vfsPath: e,
                },
                t,
              );
            }),
              n.readAsDataURL(i.content));
          }
        } catch (e) {
          if (!this._iframe) return;
          (dialogHandler.spawnDialog({
            title: "画图 - 文件错误",
            text: `无法从虚拟文件系统加载图片：${e.message}`,
            icon: "error",
          }),
            this._iframe.contentWindow.postMessage(
              { xpPaintAction: "newImage" },
              t,
            ));
        }
      else this._jspaintReady || (this._initialFileToLoad = e);
    },
    handleJSPaintMessage: async function (e) {
      if (
        e.origin !== t &&
        ("file:" !== window.location.protocol ||
          "null" !== e.origin ||
          "null" !== window.jspaint_parent_origin)
      )
        return;
      if (!this._iframe || e.source !== this._iframe.contentWindow) return;
      const i = e.data;
      if (i && i.xpPaintAction)
        switch (i.xpPaintAction) {
          case "requestSave":
            this.handleSaveFromJSPaint(
              i.imageDataUrl,
              i.fileName,
              !1,
              i.exitAfterSave,
            );
            break;
          case "requestSaveAs":
            this.handleSaveFromJSPaint(
              i.imageDataUrl,
              i.fileName,
              !0,
              i.exitAfterSave,
            );
            break;
          case "requestNewFromPaint":
            await this.handleAppNew();
            break;
          case "requestOpenFromPaint":
            await this.handleAppOpen();
            break;
          case "dirtyStateChanged":
            ((this._isDirtyFromPaint = i.isDirty), this.updateWindowTitle());
            break;
          case "documentNameChanged":
            (i.vfsPath
              ? (this._currentVFSPath = i.vfsPath)
              : ("未命名.png" !== i.fileName && "未命名" !== i.fileName && "untitled.png" !== i.fileName && "untitled" !== i.fileName) ||
                (this._currentVFSPath = null),
              this.updateWindowTitle());
            break;
          case "requestExitFromPaint":
            await this.handleAppExit();
            break;
          case "forceExitNoSave":
            wm.closeWindow(this._hWnd);
            break;
          case "requestOpenWinver":
            apps.load("winver").then((t) => {
              t &&
                "function" == typeof t.start &&
                t.start({
                  appName: "Microsoft ® Paint",
                  dialogTitle: "画图",
                  appIconPath: "mspaint.png",
                  headerIconPath: "res/icons/mspaint.png",
                });
            });
            break;
          case "requestSetWallpaper":
            i.imageDataUrl &&
              i.wallpaperMode &&
              this.setCanvasAsWallpaper(i.imageDataUrl, i.wallpaperMode);
        }
    },
    setCanvasAsWallpaper: async function (t, i) {
      if (shell._currentUser && t && i)
        try {
          const n = await e(t);
          let a = `C:/Documents and Settings/${shell._currentUser}/我的文档/图片收藏`;
          try {
            const t = await dm.open(a);
            if (!t || "folder" !== t.type)
              throw new Error("找不到“图片收藏”文件夹。");
          } catch (t) {
            a = `C:/Documents and Settings/${shell._currentUser}/我的文档`;
            try {
              const t = await dm.open(a);
              if (!t || "folder" !== t.type)
                throw new Error("找不到“我的文档”文件夹。");
            } catch (t) {
              a = `C:/Documents and Settings/${shell._currentUser}/Desktop`;
            }
          }
          const s = `paint_wallpaper_${Date.now()}.png`,
            o = dm.join(a, s);
          await dm.writeFile(o, n);
          const r = `user_${shell._currentUser}`,
            l = localStorage.getItem(`${r}.desktopBgColor`),
            h = window.themehandler?._currentThemeCSSDesktopColor,
            c = getComputedStyle(document.documentElement)
              .getPropertyValue("--desktop")
              .trim();
          let p = h || c;
          ("center" === i && (p = l || h || c),
            await themehandler.changeWallpaper(o, i, p),
            localStorage.setItem(`${r}.customWallpaperPath`, o),
            localStorage.setItem(`${r}.userWallpaper`, o));
        } catch (t) {
          dialogHandler.spawnDialog({
            title: "设置墙纸错误",
            text: `无法设置墙纸：${t.message}`,
            icon: "error",
          });
        }
      else
        dialogHandler.spawnDialog({
          title: "设置墙纸错误",
          text: "无法设置墙纸：用户未登录或缺少数据。",
          icon: "error",
        });
    },
    handleAppNew: async function () {
      if (this._isDirtyFromPaint) {
        const e = await this.promptSaveChangesJSPaint();
        if ("cancel" === e) return;
        if ("save" === e)
          return void (
            this._jspaintReady &&
            this._iframe &&
            this._iframe.contentWindow &&
            this._iframe.contentWindow.postMessage(
              { xpPaintAction: "triggerSaveThenNew" },
              t,
            )
          );
      }
      ((this._currentVFSPath = null),
        this._jspaintReady &&
          this._iframe &&
          this._iframe.contentWindow &&
          this._iframe.contentWindow.postMessage(
            { xpPaintAction: "newImage" },
            t,
          ));
    },
    handleAppOpen: async function () {
      if (this._isDirtyFromPaint) {
        const e = await this.promptSaveChangesJSPaint();
        if ("cancel" === e) return;
        if ("save" === e)
          return void (
            this._jspaintReady &&
            this._iframe &&
            this._iframe.contentWindow &&
            this._iframe.contentWindow.postMessage(
              { xpPaintAction: "triggerSaveThenOpen" },
              t,
            )
          );
      }
      const e = await wm.openFileDialog({
        title: "打开图片 - 画图",
        filters: [
          {
            name: "所有图片文件",
            extensions: [
              "png",
              "jpg",
              "jpeg",
              "bmp",
              "gif",
              "tif",
              "tiff",
              "webp",
            ],
          },
          { name: "PNG (*.png)", extensions: ["png"] },
          { name: "JPEG (*.jpg, *.jpeg)", extensions: ["jpg", "jpeg"] },
          { name: "位图 (*.bmp)", extensions: ["bmp"] },
          { name: "GIF (*.gif)", extensions: ["gif"] },
          { name: "所有文件 (*.*)", extensions: ["*.*"] },
        ],
      });
      e && (await this.sendVFSFileToJSPaint(e));
    },
    handleSaveFromJSPaint: async function (i, n, a, s = !1) {
      if (!i) return void (s && wm.closeWindow(this._hWnd));
      let o = this._currentVFSPath;
      if (
        ((!a && o) ||
          (o = await wm.saveFileDialog({
            title: (a ? "另存为" : "保存") + " - 画图",
            defaultName:
              n ||
              (this._currentVFSPath
                ? dm.basename(this._currentVFSPath)
                : "未命名.png"),
            filters: [
              { name: "PNG (*.png)", extensions: ["png"] },
              { name: "JPEG (*.jpg)", extensions: ["jpg"] },
              { name: "位图 (*.bmp)", extensions: ["bmp"] },
              { name: "所有文件 (*.*)", extensions: ["*.*"] },
            ],
          })),
        o)
      )
        try {
          const n = await e(i);
          (await dm.writeFile(o, n),
            (this._currentVFSPath = o),
            this._jspaintReady &&
              this._iframe &&
              this._iframe.contentWindow &&
              this._iframe.contentWindow.postMessage(
                {
                  xpPaintAction: "vfsSaveSuccess",
                  fileName: dm.basename(o),
                  vfsPath: o,
                },
                t,
              ),
            s && wm.closeWindow(this._hWnd));
        } catch (e) {
          (dialogHandler.spawnDialog({
            title: "画图 - 保存错误",
            text: `无法将图片保存到虚拟文件系统：${e.message}`,
            icon: "error",
          }),
            this._jspaintReady &&
              this._iframe &&
              this._iframe.contentWindow &&
              this._iframe.contentWindow.postMessage(
                { xpPaintAction: "vfsSaveError" },
                t,
              ));
        }
      else
        s &&
          this._jspaintReady &&
          this._iframe &&
          this._iframe.contentWindow &&
          this._iframe.contentWindow.postMessage(
            { xpPaintAction: "vfsSaveCancelled" },
            t,
          );
    },
    promptSaveChangesJSPaint: function () {
      return new Promise((resolve) => {
        const name = this._currentVFSPath ? dm.basename(this._currentVFSPath) : "未命名";
        let choice = "cancel";
        const choose = (value) => () => {
          choice = value;
          wm.closeWindow(id);
        };
        const id = dialogHandler.spawnDialog({
          title: "画图",
          text: `保存对 ${name} 的更改吗？`,
          icon: "question",
          buttons: [
            ["是(Y)", choose("save")],
            ["否(N)", choose("dontsave")],
            ["取消", choose("cancel")],
          ],
          parentHWnd: this._hWnd,
        });
        const dialog = wm._windows[id];
        const onKey = (event) => {
          if (event.isComposing || event.defaultPrevented || dialog.matches(".inactive, .minimized")) return;
          if (event.key !== "Escape" && event.key !== "Enter") return;
          event.preventDefault();
          event.stopPropagation();
          if (event.key === "Escape") wm.closeWindow(id);
          else dialog.querySelector(".dialogbuttons winbutton.default").click();
        };
        // 标题栏关闭和 Esc 与“取消”相同，保留画布和未保存状态。
        dialog.addEventListener("wm:windowClosed", () => {
          document.removeEventListener("keydown", onKey, true);
          resolve(choice);
        }, { once: true });
        document.addEventListener("keydown", onKey, true);
      });
    },
    handleAppExit: async function () {
      if (this._isDirtyFromPaint) {
        const e = await this.promptSaveChangesJSPaint();
        if ("save" === e)
          return void (this._jspaintReady &&
          this._iframe &&
          this._iframe.contentWindow
            ? this._iframe.contentWindow.postMessage(
                { xpPaintAction: "triggerSaveThenExit" },
                t,
              )
            : wm.closeWindow(this._hWnd));
        if ("cancel" === e) return;
      }
      wm.closeWindow(this._hWnd);
    },
  };
})();
