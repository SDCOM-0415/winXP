!(function () {
  let e = {},
    t = {},
    n = null;
  const a = [
    {
      uiElementId: "lockTaskbar",
      storageKey: "lockTaskbar",
      type: "checkbox",
      userSpecific: !0,
      uiDefaultChecked: !1,
      disabled: !0,
    },
    {
      uiElementId: "autoHideTaskbar",
      storageKey: "taskbarAutoHide",
      type: "checkbox",
      userSpecific: !0,
      uiDefaultChecked: !1,
    },
    {
      uiElementId: "taskbarOnTop",
      storageKey: "taskbarOnTop",
      type: "checkbox",
      userSpecific: !0,
      uiDefaultChecked: !0,
    },
    {
      uiElementId: "groupTaskbarButtons",
      storageKey: "groupTaskbarButtons",
      type: "checkbox",
      userSpecific: !0,
      uiDefaultChecked: !0,
      disabled: !0,
    },
    {
      uiElementId: "showQuickLaunch",
      storageKey: "quickLaunch",
      type: "checkbox",
      userSpecific: !0,
      uiDefaultChecked: !0,
    },
    {
      uiElementId: "showClock",
      storageKey: "noClock",
      type: "checkbox",
      userSpecific: !0,
      uiDefaultChecked: !0,
      isInvertedToStorage: !0,
    },
    {
      uiElementId: "hideInactiveIcons",
      storageKey: "hideInactiveTrayIcons",
      type: "checkbox",
      userSpecific: !0,
      uiDefaultChecked: !1,
      disabled: !0,
    },
    {
      uiRadioName: "startMenuStyle",
      storageKey: "classicStart",
      type: "radio",
      userSpecific: !0,
      valuesMap: { classic: "true", xp: "false" },
      uiDefaultValue: "xp",
    },
  ];
  function i(e, t) {
    return t && shell._currentUser ? `user_${shell._currentUser}.${e}` : e;
  }
  function o() {
    const e = t.classicStart,
      a = n.querySelector("#startpreview");
    a && (a.src = e ? "res/ui/classicstartmenu.png" : "res/ui/xpstartmenu.png");
  }
  function c(e) {
    const i = e.target,
      c = a.find((e) => e.uiElementId === i.id || e.uiRadioName === i.name);
    c &&
      !i.disabled &&
      ("checkbox" === c.type
        ? (t[c.storageKey] = c.isInvertedToStorage ? !i.checked : i.checked)
        : "radio" === c.type &&
          ((t[c.storageKey] = "true" === c.valuesMap[i.value]),
          "classicStart" === c.storageKey && o()),
      (function () {
        const e = n.querySelector("#apply");
        e && e.classList.remove("disabled");
      })());
  }
  function s() {
    const e = n.querySelector("#apply");
    e && e.classList.add("disabled");
  }
  async function l() {
    (!shell._currentUser && a.some((e) => e.userSpecific)) ||
      (a.forEach((n) => {
        if (n.disabled) return;
        const a = t[n.storageKey] ? "true" : "false";
        (localStorage.setItem(i(n.storageKey, n.userSpecific), a),
          "function" == typeof shell.handleToggle &&
            shell.handleToggle(n.storageKey, a),
          (e[n.storageKey] = t[n.storageKey]));
      }),
      s());
  }
  registerApp({
    _template: null,
    setup: async function () {
      ((this._template = document.createElement("template")),
        (this._template.innerHTML =
          '\n        <appcontentholder class="startprops">\n                        <tab_ui class="nomargin">\n                            <tabholder>\n                                <ul class="tabs">\n                                    <li id="taskbar" class="selected">Taskbar</li>\n                                    <li id="startmenu">Start Menu</li>\n                                </ul>\n                            </tabholder>\n                            <tabcontent id="tab_taskbar" class="selected" style="padding:0 9px;">\n                                <grouper>\n                                    <grouperheading>Taskbar appearance</grouperheading>\n                                    <img src="res/ui/xptaskbar.png" style="width:-moz-available; height:37px; margin:0; box-sizing:border-box; border:1px solid gray;">\n                                    <form>\n                                        <li><label for="lockTaskbar">Lock the taskbar<input type="checkbox" id="lockTaskbar" data-storage="lockTaskbar" disabled><wincheckbox></wincheckbox></label></li>\n                                        <li><label for="autoHideTaskbar">Auto-hide the taskbar<input type="checkbox" id="autoHideTaskbar"><wincheckbox></wincheckbox></label></li>\n                                        <li><label for="taskbarOnTop">Keep the taskbar on top of other windows<input type="checkbox" id="taskbarOnTop"><wincheckbox></wincheckbox></label></li>\n                                        <li><label for="groupTaskbarButtons">Group similar taskbar buttons<input type="checkbox" id="groupTaskbarButtons" data-storage="groupTaskbarButtons" disabled><wincheckbox></wincheckbox></label></li>\n                                        <li><label for="showQuickLaunch">Show Quick Launch<input type="checkbox" id="showQuickLaunch"><wincheckbox></wincheckbox></label></li>\n                                    </form>\n                                </grouper>\n                                <grouper>\n                                    <grouperheading>Notification area</grouperheading>\n                                    <img src="res/ui/xptrayarea.png" style="width:-moz-available; height:37px; margin:0; box-sizing:border-box; border:1px solid gray;">\n                                    <form>\n                                        <li><label for="showClock">Show the clock<input type="checkbox" id="showClock"><wincheckbox></wincheckbox></label></li>\n                                        <span>You can keep the notification area uncluttered by hiding icons that you have not clicked recently.</span>\n                                        <li><label for="hideInactiveIcons">Hide inactive icons<input type="checkbox" id="hideInactiveIcons" data-storage="hideInactiveTrayIcons" disabled><wincheckbox></wincheckbox></label></li>       \n                                        <br>\n                                    </form>\n                                    <btncontainer class="right" style="margin-right:32px; margin-top:-27px;"><winbutton class="disabled"><btnopt>Customize...</btnopt></winbutton></btncontainer>      \n                                </grouper>\n                            </tabcontent>\n                            <tabcontent id="tab_startmenu">\n                                <img id="startpreview" src="res/ui/xpstartmenu.png" style="width:300px; height:180px; margin-top:12px; border:1px solid gray">\n                                <form>\n                                    <br>\n                                    <li><label for="xpStartMenu">Start menu<input type="radio" name="startMenuStyle" id="xpStartMenu" value="xp"><winradio></winradio></label></li>\n                                    <span style="width:75%; display:inline-block;">Select this menu style for easy access to the Internet, e-mail, and your favorite programs.</span>\n                                    <winbutton id="customizeStartXP" class="disabled" style="float:right; display:block;"><btnopt>Customize...</btnopt></winbutton>\n                                    <br><br>\n                                    <li><label for="classicStartMenu">Classic Start menu<input type="radio" name="startMenuStyle" id="classicStartMenu" value="classic"><winradio></winradio></label></li>\n                                    <span style="width:75%; display:inline-block;">Select this option to use the menu style from earlier versions of Windows.</span>\n                                    <winbutton id="customizeStartClassic" class="disabled" style="float:right; display:block;"><btnopt>Customize...</btnopt></winbutton>\n                                    <br>\n                                </form>\n                            </tabcontent>\n                        </tab_ui>\n                        <btncontainer class="right"><winbutton id="ok" class="default"><btnopt>确定</btnopt></winbutton><winbutton id="cancel"><btnopt>取消</btnopt></winbutton><winbutton id="apply" class="disabled"><btnopt>应用</btnopt></winbutton></btncontainer>\n                    </appcontentholder>\n    '));
    },
    start: function () {
      var r = this._template.content.firstElementChild.cloneNode(!0),
        u = wm.createNewWindow("startprops", r);
      return (
        (n = wm._windows[u]),
        n.classList.add("hashelp"),
        wm.setSize(u, 398, 423),
        wm.removeIcon(u),
        wm.setCaption(u, "任务栏和开始菜单 属性"),
        wm.setDialog(u),
        wm.setupTabs(u),
        (function () {
          if (!shell._currentUser && a.some((e) => e.userSpecific))
            return (
              a.forEach((e) => {
                const t = n.querySelector(
                  "checkbox" === e.type
                    ? `#${e.uiElementId}`
                    : `input[name="${e.uiRadioName}"][value="${e.uiDefaultValue}"]`,
                );
                t && (t.disabled = !0);
              }),
              void s()
            );
          (a.forEach((a) => {
            const o = i(a.storageKey, a.userSpecific);
            let c,
              s = localStorage.getItem(o);
            if (
              (n.querySelector(
                "checkbox" === a.type
                  ? `#${a.uiElementId}`
                  : `input[name="${a.uiRadioName}"][value="${a.uiDefaultValue === a.valuesMap[Object.keys(a.valuesMap).find((e) => "true" === a.valuesMap[e])] ? a.uiDefaultValue : Object.keys(a.valuesMap).find((e) => "false" === a.valuesMap[e])}"]`,
              ),
              "checkbox" === a.type)
            ) {
              const i = n.querySelector(`#${a.uiElementId}`);
              if (!i) return;
              (a.disabled && (i.disabled = !0),
                (c =
                  null !== s
                    ? "true" === s
                    : a.isInvertedToStorage
                      ? !a.uiDefaultChecked
                      : a.uiDefaultChecked),
                (i.checked = a.isInvertedToStorage ? !c : c),
                (e[a.storageKey] = c),
                (t[a.storageKey] = c));
            } else
              "radio" === a.type &&
                ((c =
                  null !== s
                    ? "true" === s
                    : "true" === a.valuesMap[a.uiDefaultValue]),
                n
                  .querySelectorAll(`input[name="${a.uiRadioName}"]`)
                  .forEach((e) => {
                    (a.disabled && (e.disabled = !0),
                      (e.checked =
                        a.valuesMap[e.value] === s ||
                        (null === s && e.value === a.uiDefaultValue)));
                  }),
                (e[a.storageKey] = c),
                (t[a.storageKey] = c));
          }),
            o(),
            s());
        })(),
        a.forEach((e) => {
          if ("checkbox" === e.type) {
            const t = n.querySelector(`#${e.uiElementId}`);
            t && !t.disabled && t.addEventListener("change", c);
          } else
            "radio" === e.type &&
              n
                .querySelectorAll(`input[name="${e.uiRadioName}"]`)
                .forEach((e) => {
                  e.disabled || e.addEventListener("change", c);
                });
        }),
        n.querySelector("#ok").addEventListener("click", () => {
          (l(), wm.closeWindow(u));
        }),
        n.querySelector("#cancel").addEventListener("click", () => {
          (a.forEach((a) => {
            if (!a.disabled)
              if (
                ((t[a.storageKey] = e[a.storageKey]), "checkbox" === a.type)
              ) {
                const t = n.querySelector(`#${a.uiElementId}`);
                t &&
                  (t.checked = a.isInvertedToStorage
                    ? !e[a.storageKey]
                    : e[a.storageKey]);
              } else
                "radio" === a.type &&
                  n
                    .querySelectorAll(`input[name="${a.uiRadioName}"]`)
                    .forEach((t) => {
                      t.checked =
                        a.valuesMap[t.value] ===
                        (e[a.storageKey] ? "true" : "false");
                    });
          }),
            o(),
            s(),
            wm.closeWindow(u));
        }),
        n.querySelector("#apply").addEventListener("click", l),
        u
      );
    },
  });
})();
