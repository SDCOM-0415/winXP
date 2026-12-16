!(function () {
  let e = {},
    i = {},
    n = null;
  const l = [
    {
      uiRadioName: "sidebarOption",
      storageKey: "noExplorerSidebar",
      type: "radio",
      userSpecific: !0,
      valuesMap: { show: "false", classic: "true" },
      uiDefaultValue: "show",
    },
    {
      uiRadioName: "browseFoldersOption",
      storageKey: "openFoldersInNewWindow",
      type: "radio",
      userSpecific: !1,
      valuesMap: { same: "false", new: "true" },
      uiDefaultValue: "same",
      disabled: !1,
    },
    {
      uiRadioName: "clickStyleOption",
      storageKey: "singleClickToOpen",
      type: "radio",
      userSpecific: !1,
      valuesMap: { single: "true", double: "false" },
      uiDefaultValue: "double",
      disabled: !0,
    },
    {
      uiElementId: "displaySystemFolders",
      storageKey: "displaySystemFolderContents",
      type: "checkbox",
      userSpecific: !1,
      uiDefaultChecked: !1,
      disabled: !0,
    },
    {
      uiElementId: "displayFullPathAddress",
      storageKey: "displayFullPathInAddressBar",
      type: "checkbox",
      userSpecific: !1,
      uiDefaultChecked: !0,
      disabled: !0,
    },
    {
      uiElementId: "displayFullPathTitle",
      storageKey: "fullPathInTitle",
      type: "checkbox",
      userSpecific: !0,
      uiDefaultChecked: !1,
    },
    {
      uiRadioName: "hiddenFilesOption",
      storageKey: "showHiddenContents",
      type: "radio",
      userSpecific: !0,
      valuesMap: { dontshow: "false", show: "true" },
      uiDefaultValue: "dontshow",
    },
    {
      uiElementId: "hideFileExt",
      storageKey: "showFileExtensions",
      type: "checkbox",
      userSpecific: !0,
      uiDefaultChecked: !1,
      isInvertedToStorage: !0,
    },
    {
      uiElementId: "hideProtectedFiles",
      storageKey: "hideProtectedSystemFiles",
      type: "checkbox",
      userSpecific: !1,
      uiDefaultChecked: !0,
      disabled: !0,
    },
    {
      uiElementId: "restorePrevFolders",
      storageKey: "restorePreviousFoldersOnLogon",
      type: "checkbox",
      userSpecific: !1,
      uiDefaultChecked: !1,
      disabled: !0,
    },
    {
      uiElementId: "showCpInMyComputer",
      storageKey: "showControlPanelInMyComputer",
      type: "checkbox",
      userSpecific: !1,
      uiDefaultChecked: !1,
      disabled: !0,
    },
  ];
  function t(e, i) {
    return i && shell._currentUser ? `user_${shell._currentUser}.${e}` : e;
  }
  function o(e) {
    const t = e.target,
      o = l.find((e) => e.uiElementId === t.id || e.uiRadioName === t.name);
    o &&
      !t.disabled &&
      ("checkbox" === o.type
        ? (i[o.storageKey] = o.isInvertedToStorage ? !t.checked : t.checked)
        : "radio" === o.type &&
          (i[o.storageKey] = "true" === o.valuesMap[t.value]),
      (function () {
        const e = n.querySelector("#apply");
        e && e.classList.remove("disabled");
      })());
  }
  function a() {
    const e = n.querySelector("#apply");
    e && e.classList.add("disabled");
  }
  async function s() {
    (!shell._currentUser && l.some((e) => e.userSpecific)) ||
      (l.forEach((n) => {
        if (n.disabled) return;
        const l = i[n.storageKey] ? "true" : "false";
        (localStorage.setItem(t(n.storageKey, n.userSpecific), l),
          "function" == typeof shell.handleToggle &&
            shell.handleToggle(n.storageKey, l),
          (e[n.storageKey] = i[n.storageKey]));
      }),
      a());
  }
  registerApp({
    _template: null,
    setup: async function () {
      ((this._template = document.createElement("template")),
        (this._template.innerHTML =
          '\n        <appcontentholder class="folderopt">\n                        <tab_ui class="nomargin">\n                            <tabholder>\n                                <ul class="tabs">\n                                    <li id="general" class="selected">General</li>\n                                    <li id="view">View</li>\n                                </ul>\n                            </tabholder>\n                            <tabcontent id="tab_general" class="selected" style="padding:0 9px;">\n                                <grouper>\n                                    <grouperheading>Tasks</grouperheading><br>\n                                    <img src="res/icons/batchxp.png" style="width:32px; height:32px; display:inline-block;">\n                                    <form style="display:inline-block;">\n                                        <li><label for="useSidebar">Show common tasks in folders<input type="radio" id="useSidebar" name="sidebarOption" value="show"><winradio></winradio></label></li>\n                                        <li><label for="disableSidebar">Use Windows classic folders<input type="radio" id="disableSidebar" name="sidebarOption" value="classic"><winradio></winradio></label></li>\n                                    </form>\n                                </grouper>\n                                <grouper>\n                                    <grouperheading>Browse Folders</grouperheading><br>\n                                    <img src="res/icons/explorer.png" style="width:32px; height:32px; display:inline-block;">\n                                    <form style="display:inline-block;">\n                                        <li><label for="sameWindow">Open each folder in the same window<input type="radio" id="sameWindow" name="browseFoldersOption" value="same"><winradio></winradio></label></li>\n                                        <li><label for="newWindow">Open each folder in its own window<input type="radio" id="newWindow" name="browseFoldersOption" value="new"><winradio></winradio></label></li>\n                                    </form>\n                                </grouper>\n                                <grouper>\n                                    <grouperheading>Click items as follows</grouperheading><br>\n                                    <img src="res/icons/rundll.png" style="width:32px; height:32px; display:inline-block; vertical-align:top;">\n                                    <form style="display:inline-block; width:88%;">\n                                        <li><label for="singleClick">Single-click to open an item (point to select)<input type="radio" name="clickStyleOption" id="singleClick" value="single" disabled><winradio></winradio></label>\n                                            <li style="margin-left: 16px;"><label>Underline icon titles consistent with my browser<input type="radio" name="underlineStyle" value="browser" disabled><winradio></winradio></label></li>\n                                            <li style="margin-left: 16px;"><label>Underline icon titles only when I point at them<input type="radio" name="underlineStyle" value="hover" disabled><winradio></winradio></label></li></li>\n                                        <li><label for="doubleClick">Double-click to open an item (single-click to select)<input type="radio" name="clickStyleOption" id="doubleClick" value="double" checked disabled><winradio></winradio></label></li>\n                                    </form>\n                                </grouper>\n                                <btncontainer class="right"><winbutton id="restoreDefaultsGeneral" class="disabled" style="float:right; display:block; margin-top:20px; margin-right:14px;"><btnopt>Restore Defaults</btnopt></winbutton></btncontainer>\n                            </tabcontent>\n                            <tabcontent id="tab_view">\n                                <grouper>\n                                    <grouperheading>Folder views</grouperheading>\n                                    <br>\n                                    <img src="res/icons/programgroup.png" style="width:32px; height:32px; display:inline-block; vertical-align:top;">\n                                    <span style="display:inline-block; width:80%; padding-left:20px;">You can apply the view (such as Details or Tiles) that you are using for this folder to all folders.</span>\n                                    <br><br><br>\n                                    <btncontainer class="right" style="margin-top:-26px; margin-right:30px;"><winbutton class="disabled"><btnopt>Apply to All Folders</btnopt></winbutton><winbutton class="disabled"><btnopt>Reset All Folders</btnopt></winbutton></btncontainer>\n                                </grouper>\n                                <span>Advanced settings:</span>\n                                <contentpane>\n                                    <items>\n                                        <entry>\n                                            <icon><img src="res/icons/tray/folder.png"></icon>\n                                            <name>Files and Folders</name>\n                                        </entry>\n                                        <form style="li{height:16px;} margin-left:16px;">\n                                            <li><label for="displaySystemFolders">Display the contents of system folders<input type="checkbox" id="displaySystemFolders"><wincheckbox></wincheckbox></label></li>        \n                                            <li><label for="displayFullPathAddress">Display the full path in the address bar<input type="checkbox" id="displayFullPathAddress"><wincheckbox></wincheckbox></label></li>\n                                            <li><label for="displayFullPathTitle">Display the full path in the title bar<input type="checkbox" id="displayFullPathTitle"><wincheckbox></wincheckbox></label></li>      \n                                        </form>\n                                        <entry style="margin-left:22px;">\n                                            <icon><img src="res/icons/tray/folder.png"></icon>\n                                            <name>Hidden files and folders</name>\n                                        </entry>\n                                        <form style="margin-left:44px;">\n                                            <li><label for="dontShowHidden">Do not show hidden files and folders<input type="radio" name="hiddenFilesOption" id="dontShowHidden" value="dontshow"><winradio></winradio></label></li>\n                                            <li><label for="showHidden">Show hidden files and folders<input type="radio" name="hiddenFilesOption" id="showHidden" value="show"><winradio></winradio></label></li>\n                                        </form>\n                                        <form style="li{height:16px;} margin-left:16px;">\n                                            <li><label for="hideFileExt">Hide extensions for known file types<input type="checkbox" id="hideFileExt"><wincheckbox></wincheckbox></label></li>\n                                            <li><label for="hideProtectedFiles">Hide protected operating system files (Recommended)<input type="checkbox" id="hideProtectedFiles" disabled><wincheckbox></wincheckbox></label></li>\n                                            <li><label for="restorePrevFolders">Restore previous folder windows at logon<input type="checkbox" id="restorePrevFolders"><wincheckbox></wincheckbox></label></li>    \n                                            <li><label for="showCpInMyComputer">Show Control Panel in My Computer<input type="checkbox" id="showCpInMyComputer"><wincheckbox></wincheckbox></label></li>\n                                        </form>\n                                    </items>\n                                </contentpane>\n                                <btncontainer class="right"><winbutton id="restoreDefaultsView" class="disabled" style="float:right; display:block; margin-top:5px; margin-right:16px;"><btnopt>Restore Defaults</btnopt></winbutton></btncontainer>\n                            </tabcontent>\n                        </tab_ui>\n                        <btncontainer class="right"><winbutton id="ok" class="default"><btnopt>确定</btnopt></winbutton><winbutton id="cancel"><btnopt>取消</btnopt></winbutton><winbutton id="apply" class="disabled"><btnopt>应用</btnopt></winbutton></btncontainer>\n                    </appcontentholder>\n    '));
    },
    start: function () {
      var r = this._template.content.firstElementChild.cloneNode(!0),
        d = wm.createNewWindow("folderopt", r);
      return (
        (n = wm._windows[d]),
        n.classList.add("hashelp"),
        wm.setSize(d, 380, 443),
        wm.removeIcon(d),
        wm.setCaption(d, "文件夹选项"),
        wm.setDialog(d),
        wm.setupTabs(d),
        (function () {
          if (!shell._currentUser && l.some((e) => e.userSpecific))
            return (
              l.forEach((e) => {
                const i = n.querySelector(
                  "checkbox" === e.type
                    ? `#${e.uiElementId}`
                    : `input[name="${e.uiRadioName}"][value="${e.uiDefaultValue}"]`,
                );
                ((i && e.userSpecific && !e.disabled) || (i && e.disabled)) &&
                  (i.disabled = !0);
              }),
              void a()
            );
          (l.forEach((l) => {
            const o = t(l.storageKey, l.userSpecific);
            let a,
              s = localStorage.getItem(o);
            const r =
                "checkbox" === l.type
                  ? n.querySelector(`#${l.uiElementId}`)
                  : null,
              d =
                "radio" === l.type
                  ? n.querySelectorAll(`input[name="${l.uiRadioName}"]`)
                  : null;
            (r
              ? (l.disabled && (r.disabled = !0),
                (a =
                  null !== s
                    ? "true" === s
                    : "showFileExtensions" !== l.storageKey &&
                      (l.isInvertedToStorage
                        ? !l.uiDefaultChecked
                        : l.uiDefaultChecked)),
                (r.checked = l.isInvertedToStorage ? !a : a))
              : d &&
                ((a =
                  null !== s
                    ? "true" === s
                    : "true" === l.valuesMap[l.uiDefaultValue]),
                d.forEach((e) => {
                  (l.disabled && (e.disabled = !0),
                    (e.checked =
                      l.valuesMap[e.value] === s ||
                      (null === s && e.value === l.uiDefaultValue)));
                })),
              (e[l.storageKey] = a),
              (i[l.storageKey] = a));
          }),
            a());
        })(),
        l.forEach((e) => {
          if ("checkbox" === e.type) {
            const i = n.querySelector(`#${e.uiElementId}`);
            i && !i.disabled && i.addEventListener("change", o);
          } else
            "radio" === e.type &&
              n
                .querySelectorAll(`input[name="${e.uiRadioName}"]`)
                .forEach((e) => {
                  e.disabled || e.addEventListener("change", o);
                });
        }),
        n.querySelector("#ok").addEventListener("click", () => {
          (s(), wm.closeWindow(d));
        }),
        n.querySelector("#cancel").addEventListener("click", () => {
          (l.forEach((l) => {
            if (!l.disabled)
              if (
                ((i[l.storageKey] = e[l.storageKey]), "checkbox" === l.type)
              ) {
                const i = n.querySelector(`#${l.uiElementId}`);
                i &&
                  (i.checked = l.isInvertedToStorage
                    ? !e[l.storageKey]
                    : e[l.storageKey]);
              } else
                "radio" === l.type &&
                  n
                    .querySelectorAll(`input[name="${l.uiRadioName}"]`)
                    .forEach((i) => {
                      i.checked =
                        l.valuesMap[i.value] ===
                        (e[l.storageKey] ? "true" : "false");
                    });
          }),
            a(),
            wm.closeWindow(d));
        }),
        n.querySelector("#apply").addEventListener("click", s),
        d
      );
    },
  });
})();
