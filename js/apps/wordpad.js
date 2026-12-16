!(function () {
  const t = "null" === window.location.origin ? "*" : window.location.origin;
  registerApp({
    _template: null,
    _hWnd: null,
    _iframe: null,
    _currentVFSPath: null,
    _isDirty: !1,
    _currentFileName: "Document.rtf",
    _editorReady: !1,
    _iframeReadyForInit: !1,
    _initialContentToLoad: null,
    _saveActionPromise: null,
    setup: async function () {
      ((this._template = document.createElement("template")),
        (this._template.innerHTML =
          '\n        <appcontentholder class="wordpad-app" style="display: flex; flex-direction: column; height: 100%; overflow: hidden;">\n            <appnavigation>\n                <ul class="appmenus">\n                    <li id="wp-file-menu">File\n                        <ul class="submenu">\n                            <li data-action="new">New</li>\n                            <li data-action="open">Open...</li>\n                            <li data-action="save">Save</li>\n                            <li data-action="saveas">Save As...</li>\n                            <li class="divider"></li>\n                            <li data-action="print" class="disabled">Print...</li>\n                            <li class="divider"></li>\n                            <li data-action="exit">Exit</li>\n                        </ul>\n                    </li>\n                    <li id="wp-edit-menu">Edit\n                        <ul class="submenu">\n                            <li data-action="undo">Undo</li>\n                            <li data-action="redo">Redo</li>\n                            <li class="divider"></li>\n                            <li data-action="cut">Cut</li>\n                            <li data-action="copy">Copy</li>\n                            <li data-action="paste">Paste</li>\n                            <li class="divider"></li>\n                            <li data-action="selectall">Select All</li>\n                        </ul>\n                    </li>\n                    <li id="wp-format-menu" class="disabled">Format\n                        <ul class="submenu">\n                            <li data-action="font" class="disabled">Font...</li>\n                        </ul>\n                    </li>\n                    <li id="wp-help-menu">Help\n                        <ul class="submenu">\n                        <li>Help Topics</li>\n                        <li class="divider"></li>\n                            <li data-action="help-about">About Wordpad</li>\n                        </ul>\n                    </li>\n                </ul>\n            </appnavigation>\n            <iframe src="res/sites/wordpad/index.html" style="width: 100%; flex-grow: 1; border: none;" name="wordpadFrame"></iframe>\n        </appcontentholder>\n    '),
        (this._boundHandleMessage = this.handleIframeMessage.bind(this)));
    },
    updateWindowTitle: function () {
      if (!this._hWnd) return;
      const t = this._currentFileName || "Document.rtf";
      wm.setCaption(this._hWnd, `${this._isDirty ? "*" : ""}${t} - Wordpad`);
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
          case "iframeAckInit":
            this._iframeReadyForInit = !0;
            break;
          case "editorReady":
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
    start: async function (i = {}) {
      const e = this._template.content.firstElementChild.cloneNode(!0);
      this._hWnd = wm.createNewWindow("wordpad", e);
      const n = wm._windows[this._hWnd];
      if (
        ((this._iframe = n.querySelector('iframe[name="wordpadFrame"]')),
        (this._currentVFSPath = null),
        (this._currentFileName = "Document.rtf"),
        (this._isDirty = !1),
        (this._editorReady = !1),
        (this._iframeReadyForInit = !1),
        (this._initialContentToLoad = null),
        wm.setIcon(this._hWnd, "wordpad1.png"),
        this.updateWindowTitle(),
        wm.setSize(this._hWnd, 800, 600),
        window.addEventListener("message", this._boundHandleMessage),
        (this._iframe.onload = () => {
          this._iframe &&
            this._iframe.contentWindow &&
            this._iframe.contentWindow.postMessage(
              { xpWordpadAction: "init", parentOrigin: t },
              t,
            );
        }),
        i.filePath)
      )
        try {
          const t = await dm.open(i.filePath);
          if (!t || "file" !== t.type)
            throw new Error("Path is not a file or does not exist.");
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
            title: "Wordpad Error",
            text: `Could not load file "${i.filePath}": ${t.message}`,
          });
        }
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
            t.onclick = () =>
              this.sendMessageToIframe({
                xpWordpadAction: "executeCommand",
                command: "Paste",
              });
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
            (window.removeEventListener("message", this._boundHandleMessage),
              (this._iframe = null),
              (this._hWnd = null),
              (this._editorReady = !1),
              (this._iframeReadyForInit = !1),
              this._saveActionPromise &&
                this._saveActionPromise.reject &&
                this._saveActionPromise.reject(
                  new Error("Window closed during save operation."),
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
          title: "Wordpad",
          text: `Save changes to ${this._currentFileName || "Document"}?`,
          icon: "question",
          buttons: [
            [
              "Yes",
              (i) => {
                (wm.closeWindow(i.target.closest("app").id), t("yes"));
              },
            ],
            [
              "No",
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
      const t = `C:/Documents and Settings/${window.shell?._currentUser || "Administrator"}/My Documents`,
        i = await wm.openFileDialog({
          title: "Open - Wordpad",
          initialPath: this._currentVFSPath
            ? dm.dirname(this._currentVFSPath)
            : t,
          filters: [
            { name: "Rich Text Format (*.rtf)", extensions: ["rtf"] },
            { name: "Text Documents (*.txt)", extensions: ["txt"] },
            {
              name: "HTML Documents (*.htm, *.html)",
              extensions: ["htm", "html"],
            },
            { name: "All Files (*.*)", extensions: ["*.*"] },
          ],
        });
      if (i)
        try {
          const t = await dm.open(i);
          if (!t || "file" !== t.type)
            throw new Error(
              "Selected path is not a file or could not be opened.",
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
            title: "Wordpad Open Error",
            text: `Could not open file: ${t.message}`,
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
                    new Error("Timeout waiting for content from iframe."),
                  ),
                  (this._saveActionPromise = null));
              }, 5e3));
          })
        : Promise.reject(new Error("Editor not ready to provide content."));
    },
    handleSave: async function (t) {
      if (!this._editorReady) return !1;
      let i = this._currentVFSPath,
        e = !1,
        n = "rtf";
      if (t || !i) {
        const a = `C:/Documents and Settings/${window.shell?._currentUser || "Administrator"}/My Documents`,
          s = [
            { name: "Rich Text Format (*.rtf)", extensions: ["rtf"] },
            { name: "Text Document (*.txt)", extensions: ["txt"] },
            {
              name: "HTML Document (*.htm, *.html)",
              extensions: ["htm", "html"],
            },
          ];
        let o = this._currentFileName || "Document.rtf";
        const l = await wm.saveFileDialog({
          title: (t ? "Save As" : "Save") + " - Wordpad",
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
            title: "Wordpad Save Error",
            text: `Could not save file: ${t.message}`,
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
  });
})();
