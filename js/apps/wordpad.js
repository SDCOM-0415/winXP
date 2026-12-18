export default (function () {
  const t = "null" === window.location.origin ? "*" : window.location.origin;
  return {
    _template: null,
    _hWnd: null,
    _iframe: null,
    _currentVFSPath: null,
    _isDirty: !1,
    _currentFileName: "文档.rtf",
    _editorReady: !1,
    _iframeReadyForInit: !1,
    _initialContentToLoad: null,
    _saveActionPromise: null,
    setup: async function () {
      this._template = document.createElement("template");
      this._template.innerHTML =
          '\n        <appcontentholder class="wordpad-app" style="display: flex; flex-direction: column; height: 100%; overflow: hidden;">\n            <appnavigation>\n                <ul class="appmenus">\n                    <li id="wp-file-menu">文件(F)\n                        <ul class="submenu">\n                            <li data-action="new">新建(N)</li>\n                            <li data-action="open">打开(O)...</li>\n                            <li data-action="save">保存(S)</li>\n                            <li data-action="saveas">另存为(A)...</li>\n                            <li class="divider"></li>\n                            <li data-action="print" class="disabled">打印(P)...</li>\n                            <li class="divider"></li>\n                            <li data-action="exit">退出(X)</li>\n                        </ul>\n                    </li>\n                    <li id="wp-edit-menu">编辑(E)\n                        <ul class="submenu">\n                            <li data-action="undo">撤消(U)</li>\n                            <li data-action="redo">恢复(R)</li>\n                            <li class="divider"></li>\n                            <li data-action="cut">剪切(T)</li>\n                            <li data-action="copy">复制(C)</li>\n                            <li data-action="paste">粘贴(P)</li>\n                            <li class="divider"></li>\n                            <li data-action="selectall">全选(A)</li>\n                        </ul>\n                    </li>\n                    <li id="wp-format-menu" class="disabled">格式(O)\n                        <ul class="submenu">\n                            <li data-action="font" class="disabled">字体(F)...</li>\n                        </ul>\n                    </li>\n                    <li id="wp-help-menu">帮助(H)\n                        <ul class="submenu">\n                        <li>帮助主题</li>\n                        <li class="divider"></li>\n                            <li data-action="help-about">关于写字板</li>\n                        </ul>\n                    </li>\n                </ul>\n            </appnavigation>\n            <div class="wp-editor" style="display:grid; grid-template: minmax(0,1fr) / minmax(0,1fr); min-height:0; flex:1"></div>\n        </appcontentholder>\n    ';
      this._template.content.querySelector(".wp-editor").innerHTML = `
        <div style="grid-area:1/1; place-self:center; text-align:center">
          <p role="status">正在加载写字板…</p>
          <button type="button" style="background:none; border:0; padding:0" hidden><winbutton class="default"><btnopt>重试</btnopt></winbutton></button>
        </div>`;
    },
    updateWindowTitle: function () {
      if (!this._hWnd) return;
      const t = this._currentFileName || "文档.rtf";
      wm.setCaption(this._hWnd, `${this._isDirty ? "*" : ""}${t} - 写字板`);
    },
    sendMessageToIframe: function (i) {
      this._iframe &&
      this._iframe.contentWindow &&
      ("init" === i.xpWordpadAction || this._editorReady)
        ? this._iframe.contentWindow.postMessage(i, t)
        : this._iframe &&
          this._iframe.contentWindow &&
          this._iframeReadyForInit &&
          i.xpWordpadAction;
    },
    handleIframeMessage: async function (i) {
      if (
        i.origin !== t &&
        "*" !== t &&
        ("file:" !== window.location.protocol || "null" !== i.origin)
      )
        return;
      if (!this._iframe || i.source !== this._iframe.contentWindow) return;
      const e = i.data;
      if (e && e.xpWordpadAction)
        switch (e.xpWordpadAction) {
          case "iframeListening":
            // 文档已安装消息监听即可握手，不必等候非关键资源触发 window.load。
            if (!this._iframeReadyForInit) this.sendMessageToIframe({ xpWordpadAction: "init", parentOrigin: t });
            break;
          case "iframeAckInit":
            if (this._iframeReadyForInit) return;
            this._iframeReadyForInit = true;
            this._showLoading("正在初始化写字板工具栏和编辑区…");
            break;
          case "editorLoadError":
            this._showLoadError("写字板编辑器加载失败。请检查网络连接后重试。");
            break;
          case "editorReady":
            if (!this._iframeReadyForInit || this._editorReady) return;
            clearTimeout(this._loadTimer);
            this._loadingPanel.remove();
            this._iframe.style.visibility = "visible";
            ((this._editorReady = !0),
              this._initialContentToLoad
                ? (this.sendMessageToIframe({
                    xpWordpadAction: "loadContent",
                    content: this._initialContentToLoad.content,
                    fileName: this._initialContentToLoad.fileName,
                    vfsPath: this._initialContentToLoad.vfsPath,
                  }),
                  (this._initialContentToLoad = null))
                : this.sendMessageToIframe({ xpWordpadAction: "newDocument" }));
            break;
          case "dirtyStateChanged":
            ((this._isDirty = e.isDirty),
              void 0 !== e.fileName && (this._currentFileName = e.fileName),
              void 0 !== e.vfsPath && (this._currentVFSPath = e.vfsPath),
              this.updateWindowTitle());
            break;
          case "contentResponse":
            (this._saveActionPromise &&
              this._saveActionPromise.resolve &&
              this._saveActionPromise.resolve(e),
              (this._saveActionPromise = null));
            break;
          case "clipboardWrite":
            window.HostBridge && HostBridge.hostClipboard.write(e.text || "");
            break;
          case "requestSaveFromIframe":
            await this.handleSave(!1);
            break;
          case "requestNewFromIframe":
            await this.handleNew();
            break;
          case "requestOpenFromIframe":
            await this.handleOpen();
        }
    },
    start: async function (options = {}) {
      // 每个窗口单独管理加载、重试和文件，避免后开的窗口抢走前一个的初始化消息。
      return Object.create(this)._openWindow(options);
    },
    _openWindow: async function (i) {
      const e = this._template.content.firstElementChild.cloneNode(true);
      this._hWnd = wm.createNewWindow("wordpad", e);
      const n = wm._windows[this._hWnd];
      wm.setIcon(this._hWnd, "wordpad1.png");
      this.updateWindowTitle();
      wm.setSize(this._hWnd, 800, 600);
      const area = n.querySelector(".wp-editor");
      this._loadingPanel = area.firstElementChild;
      const status = area.querySelector("p");
      const retry = area.querySelector("button");
      this._showLoadError = (message) => {
        if (this._editorReady || !this._hWnd) return;
        clearTimeout(this._loadTimer);
        status.setAttribute("role", "alert");
        status.textContent = message;
        retry.hidden = false;
      };
      // 每个阶段仅在真实进展时重新计时。慢连接不销毁文档，重试由用户决定。
      this._showLoading = (message) => {
        clearTimeout(this._loadTimer);
        retry.hidden = true;
        status.setAttribute("role", "status");
        status.textContent = message;
        this._loadTimer = setTimeout(() => {
          this._showLoadError("写字板加载时间较长，请继续等待或重试。");
        }, 25000);
      };
      const load = () => {
        if (this._editorReady || !this._hWnd) return;
        this._iframe?.remove();
        this._iframeReadyForInit = false;
        this._showLoading("正在加载写字板…");
        const frame = this._iframe = document.createElement("iframe");
        frame.name = "wordpadFrame";
        frame.title = "写字板";
        frame.style.cssText = "grid-area:1/1; width:100%; height:100%; border:none; visibility:hidden";
        frame.onload = () => {
          if (frame !== this._iframe || this._editorReady || this._iframeReadyForInit) return;
          this.sendMessageToIframe({ xpWordpadAction: "init", parentOrigin: t });
        };
        frame.onerror = () => {
          if (frame === this._iframe) this._showLoadError("无法打开写字板。请检查网络连接后重试。");
        };
        frame.src = `res/sites/wordpad/index.html?v=${window.CURRENT_APP_VERSION}`;
        area.appendChild(frame);
      };
      retry.onclick = load;
      if (i.filePath)
        try {
          const t = await dm.open(i.filePath);
          if (!t || "file" !== t.type)
            throw new Error("该路径不是文件或不存在。");
          {
            let e = t.content;
            (e instanceof Blob && (e = await e.text()),
              (this._initialContentToLoad = {
                content: e,
                fileName: dm.basename(i.filePath),
                vfsPath: i.filePath,
              }));
          }
        } catch (t) {
          dialogHandler.spawnDialog({
            title: "写字板",
            icon: "error",
            text: `无法加载文件“${i.filePath}”：${t.message}`,
          });
        }
      if (!n.isConnected) return;
      const onMessage = this.handleIframeMessage.bind(this);
      window.addEventListener("message", onMessage);
      load();
      n.querySelectorAll("[data-action]").forEach((t) => {
        const i = t.dataset.action;
        switch (((t.onclick = null), i)) {
          case "new":
            t.onclick = () => this.handleNew();
            break;
          case "open":
            t.onclick = () => this.handleOpen();
            break;
          case "save":
            t.onclick = () => this.handleSave(!1);
            break;
          case "saveas":
            t.onclick = () => this.handleSave(!0);
            break;
          case "exit":
            t.onclick = () => this.handleExit();
            break;
          case "undo":
            t.onclick = () =>
              this.sendMessageToIframe({
                xpWordpadAction: "executeCommand",
                command: "Undo",
              });
            break;
          case "redo":
            t.onclick = () =>
              this.sendMessageToIframe({
                xpWordpadAction: "executeCommand",
                command: "Redo",
              });
            break;
          case "cut":
            t.onclick = () =>
              this.sendMessageToIframe({
                xpWordpadAction: "executeCommand",
                command: "Cut",
              });
            break;
          case "copy":
            t.onclick = () =>
              this.sendMessageToIframe({
                xpWordpadAction: "executeCommand",
                command: "Copy",
              });
            break;
          case "paste":
            t.onclick = async () => {
              const text = window.HostBridge
                ? await HostBridge.hostClipboard.read()
                : "";
              if (text)
                this.sendMessageToIframe({ xpWordpadAction: "pasteText", text });
              else
                this.sendMessageToIframe({
                  xpWordpadAction: "executeCommand",
                  command: "Paste",
                });
            };
            break;
          case "selectall":
            t.onclick = () =>
              this.sendMessageToIframe({
                xpWordpadAction: "executeCommand",
                command: "SelectAll",
              });
            break;
          case "help-about":
            t.onclick = () => {
              apps.load("winver").then((t) => {
                t &&
                  "function" == typeof t.start &&
                  t.start({
                    appName: "Microsoft® WordPad",
                    dialogTitle: "写字板",
                    appIconPath: "wordpad.png",
                    headerIconPath: "res/icons/wordpad.png",
                  });
              });
            };
        }
      });
      const a = n.querySelector("appcontrols .closebtn");
      if (a) {
        const t = a.cloneNode(!0);
        (a.parentNode.replaceChild(t, a),
          (t.onclick = async (t) => {
            (t.stopPropagation(), await this.handleExit());
          }));
      }
      return (
        n.addEventListener(
          "wm:windowClosed",
          () => {
            clearTimeout(this._loadTimer);
            (window.removeEventListener("message", onMessage),
              (this._iframe = null),
              (this._hWnd = null),
              (this._editorReady = !1),
              (this._iframeReadyForInit = !1),
              this._saveActionPromise &&
                this._saveActionPromise.reject &&
                this._saveActionPromise.reject(
                  new Error("保存过程中窗口已关闭。"),
                ));
          },
          { once: !0 },
        ),
        this._hWnd
      );
    },
    promptSaveChanges: async function () {
      return new Promise((t) => {
        dialogHandler.spawnDialog({
          title: "写字板",
          text: `要保存对 ${this._currentFileName || "文档"} 的更改吗？`,
          icon: "warning",
          buttons: [
            [
              "是(Y)",
              (i) => {
                (wm.closeWindow(i.target.closest("app").id), t("yes"));
              },
            ],
            [
              "否(N)",
              (i) => {
                (wm.closeWindow(i.target.closest("app").id), t("no"));
              },
            ],
            [
              "取消",
              (i) => {
                (wm.closeWindow(i.target.closest("app").id), t("cancel"));
              },
            ],
          ],
          parentHWnd: this._hWnd,
        });
      });
    },
    handleNew: async function () {
      if (this._editorReady) {
        if (this._isDirty) {
          const t = await this.promptSaveChanges();
          if ("cancel" === t) return;
          if ("yes" === t && !(await this.handleSave(!1)) && this._isDirty)
            return;
        }
        this.sendMessageToIframe({ xpWordpadAction: "newDocument" });
      }
    },
    handleOpen: async function () {
      if (!this._editorReady) return;
      if (this._isDirty) {
        const t = await this.promptSaveChanges();
        if ("cancel" === t) return;
        if ("yes" === t && !(await this.handleSave(!1)) && this._isDirty)
          return;
      }
      const t = `C:/Documents and Settings/${window.shell?._currentUser || "Administrator"}/我的文档`,
        i = await wm.openFileDialog({
          title: "打开 - 写字板",
          initialPath: this._currentVFSPath
            ? dm.dirname(this._currentVFSPath)
            : t,
          filters: [
            { name: "RTF 文档 (*.rtf)", extensions: ["rtf"] },
            { name: "文本文档 (*.txt)", extensions: ["txt"] },
            {
              name: "HTML 文档 (*.htm, *.html)",
              extensions: ["htm", "html"],
            },
            { name: "所有文件 (*.*)", extensions: ["*.*"] },
          ],
        });
      if (i)
        try {
          const t = await dm.open(i);
          if (!t || "file" !== t.type)
            throw new Error(
              "所选路径不是文件或无法打开。",
            );
          {
            let e = t.content;
            (e instanceof Blob && (e = await e.text()),
              this.sendMessageToIframe({
                xpWordpadAction: "loadContent",
                content: e,
                fileName: dm.basename(i),
                vfsPath: i,
              }));
          }
        } catch (t) {
          dialogHandler.spawnDialog({
            title: "写字板",
            icon: "error",
            text: `无法打开文件：${t.message}`,
          });
        }
    },
    _requestContentFromIframe: function (t, i = !1) {
      return this._editorReady
        ? new Promise((e, n) => {
            ((this._saveActionPromise = { resolve: e, reject: n }),
              this.sendMessageToIframe({
                xpWordpadAction: i ? "requestContentAsText" : "requestContent",
                forAction: t,
              }),
              setTimeout(() => {
                this._saveActionPromise &&
                  this._saveActionPromise.reject &&
                  (this._saveActionPromise.reject(
                    new Error("等待编辑器内容超时。"),
                  ),
                  (this._saveActionPromise = null));
              }, 5e3));
          })
        : Promise.reject(new Error("编辑器尚未就绪，无法提供内容。"));
    },
    handleSave: async function (t) {
      if (!this._editorReady) return !1;
      let i = this._currentVFSPath,
        e = !1,
        n = "rtf";
      if (t || !i) {
        const a = `C:/Documents and Settings/${window.shell?._currentUser || "Administrator"}/我的文档`,
          s = [
            { name: "RTF 文档 (*.rtf)", extensions: ["rtf"] },
            { name: "文本文档 (*.txt)", extensions: ["txt"] },
            {
              name: "HTML 文档 (*.htm, *.html)",
              extensions: ["htm", "html"],
            },
          ];
        let o = this._currentFileName || "文档.rtf";
        const l = await wm.saveFileDialog({
          title: (t ? "另存为" : "保存") + " - 写字板",
          initialPath: i ? dm.dirname(i) : a,
          defaultName: o,
          filters: s,
        });
        if (!l) return !1;
        i = l;
        const r = i.split(".").pop().toLowerCase();
        "txt" === r
          ? ((e = !0), (n = "txt"))
          : ("htm" !== r && "html" !== r) || (n = "html");
      } else {
        const t = i.split(".").pop().toLowerCase();
        "txt" === t
          ? ((e = !0), (n = "txt"))
          : ("htm" !== t && "html" !== t) || (n = "html");
      }
      try {
        const t = await this._requestContentFromIframe("save", e);
        return (
          await dm.writeFile(i, t.content),
          (this._currentVFSPath = i),
          (this._currentFileName = dm.basename(i)),
          (this._isDirty = !1),
          this.updateWindowTitle(),
          this.sendMessageToIframe({
            xpWordpadAction: "saveSuccess",
            fileName: this._currentFileName,
            vfsPath: this._currentVFSPath,
          }),
          !0
        );
      } catch (t) {
        return (
          dialogHandler.spawnDialog({
            title: "写字板",
            icon: "error",
            text: `无法保存文件：${t.message}`,
          }),
          !1
        );
      }
    },
    handleExit: async function () {
      if (this._isDirty) {
        const t = await this.promptSaveChanges();
        if ("cancel" === t) return;
        if ("yes" === t && !(await this.handleSave(!1)) && this._isDirty)
          return;
      }
      wm.closeWindow(this._hWnd);
    },
  };
})();
