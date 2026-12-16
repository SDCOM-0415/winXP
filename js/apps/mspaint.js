!(function () {
  const t = window.location.origin;
  async function e(t) {
    try {
      const e = await fetch(t);
      if (!e.ok)
        throw new Error(
          `Failed to fetch data URL: ${e.status} ${e.statusText}`,
        );
      return await e.blob();
    } catch (t) {
      throw t;
    }
  }
  registerApp({
    _template: null,
    _hWnd: null,
    _iframe: null,
    _currentVFSPath: null,
    _isDirtyFromPaint: !1,
    _jspaintReady: !1,
    _initialFileToLoad: null,
    setup: async function () {
      ((this._template = document.createElement("template")),
        (this._template.innerHTML =
          '\n        <appcontentholder class="mspaint-app" style="display: flex; flex-direction: column; height: 100%; overflow: hidden; background-color: var(--app-workspace, #808080);">\n            <iframe src="res/sites/paint/index.html" style="width: 100%; height: 100%; border: none;" name="jspaintFrame"></iframe>\n        </appcontentholder>\n    '),
        (this._boundHandleJSPaintMessage =
          this.handleJSPaintMessage.bind(this)));
    },
    start: async function (e = {}) {
      const i = this._template.content.firstElementChild.cloneNode(!0);
      this._hWnd = wm.createNewWindow("mspaint", i);
      const n = wm._windows[this._hWnd];
      ((this._iframe = n.querySelector('iframe[name="jspaintFrame"]')),
        (this._initialFileToLoad = e.filePath || null),
        (this._currentVFSPath = null),
        (this._isDirtyFromPaint = !1),
        (this._jspaintReady = !1),
        wm.setIcon(this._hWnd, "mspaint.png"),
        this.updateWindowTitle(),
        wm.setSize(this._hWnd, 750, 580),
        window.addEventListener("message", this._boundHandleJSPaintMessage),
        (this._iframe.onload = async () => {
          ((this._jspaintReady = !0),
            this._iframe.contentWindow.postMessage(
              { xpPaintAction: "init", parentOrigin: window.location.origin },
              t,
            ),
            this._initialFileToLoad
              ? (await this.sendVFSFileToJSPaint(this._initialFileToLoad),
                (this._initialFileToLoad = null))
              : this._iframe.contentWindow.postMessage(
                  { xpPaintAction: "newImage" },
                  t,
                ));
        }));
      const a = n.querySelector("appcontrols .closebtn");
      if (a) {
        const t = a.cloneNode(!0);
        (a.parentNode.replaceChild(t, a),
          (t.onclick = async (t) => {
            (t.stopPropagation(), await this.handleAppExit());
          }));
      }
      return (
        n.addEventListener(
          "wm:windowClosed",
          () => {
            (window.removeEventListener(
              "message",
              this._boundHandleJSPaintMessage,
            ),
              (this._iframe = null),
              (this._hWnd = null));
          },
          { once: !0 },
        ),
        this._hWnd
      );
    },
    updateWindowTitle: function () {
      if (!this._hWnd) return;
      const t = this._currentVFSPath
        ? dm.basename(this._currentVFSPath)
        : "untitled";
      wm.setCaption(
        this._hWnd,
        `${this._isDirtyFromPaint ? "*" : ""}${t} - Paint`,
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
              `File is not a recognized image or could not be opened: ${e}`,
            );
          {
            const n = new FileReader();
            ((n.onload = (i) => {
              this._iframe.contentWindow.postMessage(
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
          (dialogHandler.spawnDialog({
            title: "Paint - File Error",
            text: `Could not load image from VFS: ${e.message}`,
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
              : ("untitled.png" !== i.fileName && "untitled" !== i.fileName) ||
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
          let a = `C:/Documents and Settings/${shell._currentUser}/My Documents/My Pictures`;
          try {
            const t = await dm.open(a);
            if (!t || "folder" !== t.type)
              throw new Error("My Pictures not found or not a folder");
          } catch (t) {
            a = `C:/Documents and Settings/${shell._currentUser}/My Documents`;
            try {
              const t = await dm.open(a);
              if (!t || "folder" !== t.type)
                throw new Error("My Documents not found or not a folder");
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
            title: "Set Wallpaper Error",
            text: `Could not set wallpaper: ${t.message}`,
            icon: "error",
          });
        }
      else
        dialogHandler.spawnDialog({
          title: "Set Wallpaper Error",
          text: "Could not set wallpaper: User not logged in or missing data.",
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
        title: "Open Image - Paint",
        filters: [
          {
            name: "All Picture Files",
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
          { name: "Bitmap (*.bmp)", extensions: ["bmp"] },
          { name: "GIF (*.gif)", extensions: ["gif"] },
          { name: "All Files (*.*)", extensions: ["*.*"] },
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
            title: (a ? "Save As" : "Save") + " - Paint",
            defaultName:
              n ||
              (this._currentVFSPath
                ? dm.basename(this._currentVFSPath)
                : "untitled.png"),
            filters: [
              { name: "PNG (*.png)", extensions: ["png"] },
              { name: "JPEG (*.jpg)", extensions: ["jpg"] },
              { name: "Bitmap (*.bmp)", extensions: ["bmp"] },
              { name: "All Files (*.*)", extensions: ["*.*"] },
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
            title: "Paint - Save Error",
            text: `Could not save image to VFS: ${e.message}`,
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
      return new Promise((t) => {
        const e = this._currentVFSPath
          ? dm.basename(this._currentVFSPath)
          : "untitled";
        dialogHandler.spawnDialog({
          title: "画图",
          text: `Save changes to ${e}?`,
          icon: "question",
          buttons: [
            [
              "Yes",
              (e) => {
                (wm.closeWindow(e.target.closest("app").id), t("save"));
              },
            ],
            [
              "No",
              (e) => {
                (wm.closeWindow(e.target.closest("app").id), t("dontsave"));
              },
            ],
            [
              "取消",
              (e) => {
                (wm.closeWindow(e.target.closest("app").id), t("cancel"));
              },
            ],
          ],
          parentHWnd: this._hWnd,
        });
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
  });
})();
