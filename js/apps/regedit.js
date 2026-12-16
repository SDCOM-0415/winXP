!(function () {
  const e = {
      HKEY_LOCAL_MACHINE: {
        _isHive: !0,
        _displayName: "HKEY_LOCAL_MACHINE",
        SOFTWARE: {
          Microsoft: {
            Windows: {
              CurrentVersion: {
                Explorer: {
                  Advanced: {
                    OpenFoldersInNewWindow: {
                      _type: "REG_BOOL_LS",
                      _localStorageKey: "openFoldersInNewWindow",
                      _defaultValue: "false",
                      _tooltip:
                        "Open each folder in its own window (true/false).",
                      _global: !0,
                    },
                  },
                },
              },
            },
          },
        },
        SYSTEM: {
          Setup: {
            BootDelay: {
              _type: "REG_SZ_NUMBER",
              _localStorageKey: "bootDelay",
              _defaultValue: "4000",
              _tooltip: "Boot screen animation delay in milliseconds.",
              _global: !0,
            },
          },
          UI: {
            Display: {
              ColorDepth: {
                _type: "REG_SZ",
                _localStorageKey: "colorDepth",
                _defaultValue: "default",
                _tooltip: "Color depth. Valid: 1,3,3+,4,4+,8,8+,16,default.",
                _global: !0,
              },
              CRTFilterEnabled: {
                _type: "REG_BOOL_LS",
                _localStorageKey: "CRTFilter",
                _defaultValue: "false",
                _tooltip: "Enable CRT scanline effect (true/false).",
                _global: !0,
              },
            },
          },
        },
      },
      HKEY_CURRENT_USER: {
        _isHive: !0,
        _displayName: "HKEY_CURRENT_USER",
        _dynamicUserHive: "CURRENT",
      },
      HKEY_USERS: {
        _isHive: !0,
        _displayName: "HKEY_USERS",
        _dynamicUserRoot: !0,
      },
    },
    t = {
      classicStart: {
        path: [
          "Software",
          "Microsoft",
          "Windows",
          "CurrentVersion",
          "Explorer",
          "Advanced",
        ],
        name: "ClassicStartMenu",
        _type: "REG_BOOL_LS",
        _defaultValue: "false",
        _tooltip: "Use classic Start Menu (true/false).",
      },
      taskbarAutoHide: {
        path: [
          "Software",
          "Microsoft",
          "Windows",
          "CurrentVersion",
          "Explorer",
          "Advanced",
        ],
        name: "TaskbarAutoHide",
        _type: "REG_BOOL_LS",
        _defaultValue: "false",
        _tooltip: "Auto-hide the taskbar (true/false).",
      },
      quickLaunch: {
        path: [
          "Software",
          "Microsoft",
          "Windows",
          "CurrentVersion",
          "Explorer",
          "Advanced",
        ],
        name: "QuickLaunchEnabled",
        _type: "REG_BOOL_LS",
        _defaultValue: "true",
        _tooltip: "Show Quick Launch toolbar (true/false).",
      },
      noClock: {
        path: [
          "Software",
          "Microsoft",
          "Windows",
          "CurrentVersion",
          "Explorer",
          "Advanced",
        ],
        name: "ClockHidden",
        _type: "REG_BOOL_LS",
        _defaultValue: "false",
        _tooltip: "Hide clock in sys tray (true means hidden).",
      },
      taskbarOnTop: {
        path: [
          "Software",
          "Microsoft",
          "Windows",
          "CurrentVersion",
          "Explorer",
          "Advanced",
        ],
        name: "TaskbarOnTop",
        _type: "REG_BOOL_LS",
        _defaultValue: "true",
        _tooltip: "Keep taskbar on top (true/false).",
      },
      noExplorerSidebar: {
        path: [
          "Software",
          "Microsoft",
          "Windows",
          "CurrentVersion",
          "Explorer",
          "Advanced",
        ],
        name: "ClassicFolders",
        _type: "REG_BOOL_LS",
        _defaultValue: "false",
        _tooltip: "Use classic folders (no sidebar) (true/false).",
      },
      showHiddenContents: {
        path: [
          "Software",
          "Microsoft",
          "Windows",
          "CurrentVersion",
          "Explorer",
          "Advanced",
        ],
        name: "ShowHiddenFiles",
        _type: "REG_BOOL_LS",
        _defaultValue: "false",
        _tooltip: "Show hidden files and folders (true/false).",
      },
      showFileExtensions: {
        path: [
          "Software",
          "Microsoft",
          "Windows",
          "CurrentVersion",
          "Explorer",
          "Advanced",
        ],
        name: "HideFileExtensions",
        _type: "REG_BOOL_LS_INVERTED",
        _defaultValue: "false",
        _tooltip: "Hide extensions for known file types (true means hide).",
      },
      fullPathInTitle: {
        path: [
          "Software",
          "Microsoft",
          "Windows",
          "CurrentVersion",
          "Explorer",
          "Advanced",
        ],
        name: "FullPathInTitleBar",
        _type: "REG_BOOL_LS",
        _defaultValue: "false",
        _tooltip: "Display full path in Explorer title bar (true/false).",
      },
      userTheme: {
        path: ["Software", "Microsoft", "Windows", "CurrentVersion", "Themes"],
        name: "CurrentTheme",
        _type: "REG_SZ_RO",
        _defaultValue: "luna",
        _tooltip: "Current visual theme (read-only via regedit).",
      },
      userStyle: {
        path: ["Software", "Microsoft", "Windows", "CurrentVersion", "Themes"],
        name: "CurrentStyle",
        _type: "REG_SZ_RO",
        _defaultValue: "blue",
        _tooltip: "Current theme style (read-only via regedit).",
      },
      userWallpaper: {
        path: ["控制面板", "Desktop"],
        name: "Wallpaper",
        _type: "REG_SZ_RO",
        _defaultValue: "stock-wallpapers/Bliss.jpg",
        _tooltip: "Current wallpaper (read-only via regedit).",
      },
      userWallpaperMode: {
        path: ["控制面板", "Desktop"],
        name: "WallpaperStyle",
        _type: "REG_SZ_RO",
        _defaultValue: "stretch",
        _tooltip: "Wallpaper display mode (read-only via regedit).",
      },
    };
  let n = { path: [], isDynamicUserPath: !1, usernameForPath: null },
    a = null;
  function o(e, t) {
    let n = e;
    for (const e of t) {
      if (!n || "object" != typeof n || !(e in n)) return;
      n = n[e];
    }
    return n;
  }
  function l(e) {
    const t = {};
    for (const n in e) {
      const a = e[n];
      let o = t;
      (a.path.forEach((e) => {
        ((o[e] = o[e] || {}), (o = o[e]));
      }),
        (o[a.name] = {
          _type: a._type,
          _localStorageKey: n,
          _defaultValue: a._defaultValue,
          _tooltip: a._tooltip,
          _isLeafValue: !0,
          _global: !1,
        }));
    }
    return t;
  }
  function i(e, t, n, a) {
    r(e, t, n, !0, a);
  }
  function r(e, o, u = [], d = !1, p = null) {
    d || (o.innerHTML = "");
    for (const _ in e) {
      if (
        _.startsWith("_") &&
        "_dynamicUserHive" !== _ &&
        "_dynamicUserRoot" !== _
      )
        continue;
      const f = e[_],
        m = document.createElement("li"),
        E = document.createElement("item"),
        h = document.createElement("div");
      h.classList.add("icon");
      const y = document.createElement("span");
      ((y.textContent = f._displayName || _),
        E.appendChild(h),
        E.appendChild(y),
        m.appendChild(E));
      const S = [...u, _];
      ((E.dataset.path = JSON.stringify(S)),
        d &&
          ((E.dataset.isDynamicUserPath = "true"),
          (E.dataset.usernameForPath = p)));
      const R = Object.keys(f)
          .filter(
            (e) =>
              !e.startsWith("_") ||
              "_dynamicUserHive" === e ||
              "_dynamicUserRoot" === e,
          )
          .some(
            (e) =>
              !["_dynamicUserHive", "_dynamicUserRoot"].includes(e) &&
              !f[e]._isLeafValue,
          ),
        O = f._dynamicUserHive || f._dynamicUserRoot;
      if (R || O || f._isHive) {
        const e = document.createElement("div");
        (e.classList.add("expander"), m.appendChild(e));
        const o = document.createElement("ul");
        ((f._isHive || (0 === u.length && "HKEY_USERS" === _)) &&
          (m.classList.add("active"), o.classList.add("active")),
          (e.onclick = (e) => {
            e.stopPropagation();
            const r = o.classList.toggle("active");
            if (
              (m.classList.toggle("active"),
              r &&
                (f._dynamicUserHive || f._dynamicUserRoot) &&
                "" === o.innerHTML)
            )
              if ("CURRENT" === f._dynamicUserHive)
                shell._currentUser
                  ? i(l(t), o, S, shell._currentUser)
                  : (o.innerHTML =
                      "<li><item><span>(No user logged in)</span></item></li>");
              else if (f._dynamicUserRoot) {
                const e = JSON.parse(localStorage.getItem("users") || "[]");
                e.length > 0
                  ? e.forEach((e) => {
                      const r = document.createElement("li"),
                        u = document.createElement("item"),
                        d = document.createElement("div");
                      d.classList.add("icon");
                      const p = document.createElement("span");
                      ((p.textContent = e.username),
                        u.appendChild(d),
                        u.appendChild(p),
                        r.appendChild(u));
                      const _ = [...S, e.username];
                      ((u.dataset.path = JSON.stringify(_)),
                        (u.dataset.isDynamicUserPath = "true"),
                        (u.dataset.usernameForPath = e.username));
                      const f = document.createElement("div");
                      (f.classList.add("expander"), r.appendChild(f));
                      const m = document.createElement("ul");
                      (r.appendChild(m),
                        (f.onclick = (n) => {
                          n.stopPropagation();
                          const a = m.classList.toggle("active");
                          (r.classList.toggle("active"),
                            a &&
                              "" === m.innerHTML &&
                              i(l(t), m, _, e.username));
                        }),
                        (u.onclick = (t) => {
                          (t.stopPropagation(),
                            a
                              .querySelectorAll(".sidebar item.selected")
                              .forEach((e) => e.classList.remove("selected")),
                            u.classList.add("selected"),
                            (n = {
                              path: JSON.parse(u.dataset.path),
                              isDynamicUserPath: !0,
                              usernameForPath: e.username,
                            }),
                            s(),
                            c(n));
                        }),
                        o.appendChild(r));
                    })
                  : (o.innerHTML =
                      "<li><item><span>(No users defined)</span></item></li>");
              }
          }),
          (E.onclick = (t) => {
            (t.stopPropagation(),
              a
                .querySelectorAll(".sidebar item.selected")
                .forEach((e) => e.classList.remove("selected")),
              E.classList.add("selected"));
            const l = JSON.parse(E.dataset.path),
              i = "true" === E.dataset.isDynamicUserPath,
              r = E.dataset.usernameForPath || null;
            ((n = { path: l, isDynamicUserPath: i, usernameForPath: r }),
              s(),
              c(n),
              e &&
                !o.classList.contains("active") &&
                (f._dynamicUserHive || f._dynamicUserRoot) &&
                e.click());
          }),
          R && r(f, o, S, !1, null),
          f._isHive &&
            "" === o.innerHTML &&
            o.classList.contains("active") &&
            ("CURRENT" === f._dynamicUserHive
              ? shell._currentUser
                ? i(l(t), o, S, shell._currentUser)
                : (o.innerHTML =
                    "<li><item><span>(No user logged in)</span></item></li>")
              : f._dynamicUserRoot && (e.click(), e.click())),
          m.appendChild(o));
      }
      o.appendChild(m);
    }
  }
  function s() {
    const e = a.querySelector("#currentRegPath");
    e &&
      (0 === n.path.length
        ? (e.textContent = "My Computer")
        : (e.textContent = n.path.join("\\")));
  }
  function u(e, t, n, a) {
    if (t && "object" == typeof t)
      for (const o in t) {
        if (o.startsWith("_")) continue;
        const l = t[o],
          i = n ? `${n}\\${o}` : o;
        if (l._localStorageKey && !1 !== l._isLeafValue) {
          let t = l._localStorageKey;
          if (!l._global && a) t = `user_${a}.${l._localStorageKey}`;
          else if (!l._global && !a) continue;
          d(e, i, l, t, a);
        } else "object" != typeof l || l._localStorageKey || u(e, l, i, a);
      }
  }
  function c(n) {
    const { path: i, isDynamicUserPath: r, usernameForPath: s } = n,
      c = a.querySelector(".data items");
    c.innerHTML =
      '\n            <entry class="details-header">\n                <icon></icon>\n                <name>Name</name>\n                <type>Type</type>\n                <data>Data</data>\n            </entry>';
    const d = a.querySelector("#currentRegPath"),
      p = document.createElement("entry");
    let _;
    if (
      ((p.innerHTML =
        '\n            <icon><img src="res/ui/regedit/sz.png"></icon>\n            <name>(Default)</name>\n            <type>REG_SZ</type>\n            <data>(value not set)</data>\n        '),
      (p.onclick = () => {
        d &&
          d.setAttribute("title", "The default, unnamed value for this key.");
      }),
      c.appendChild(p),
      r)
    ) {
      if (!s) {
        const e = document.createElement("li"),
          t = document.createElement("span");
        return (
          (t.textContent = "Select a user or log in to see values."),
          e.appendChild(t),
          void c.appendChild(e)
        );
      }
      _ = l(t);
      const e = i.slice(2);
      u(c, o(_, e), e.join("\\"), s);
    } else if ("HKEY_CURRENT_USER" === i[0]) {
      if (!shell._currentUser) {
        const e = document.createElement("li"),
          t = document.createElement("span");
        return (
          (t.textContent = "Log in to see HKEY_CURRENT_USER values."),
          e.appendChild(t),
          void c.appendChild(e)
        );
      }
      _ = l(t);
      const e = i.slice(1);
      u(c, o(_, e), e.join("\\"), shell._currentUser);
    } else ((_ = e), u(c, o(_, i), i.slice(1).join("\\"), null));
  }
  function d(e, t, n, o, l) {
    const i = document.createElement("entry"),
      r = document.createElement("img");
    let s = n._type,
      u = localStorage.getItem(o);
    (null === u && void 0 !== n._defaultValue
      ? (u = n._defaultValue)
      : null === u && (u = ""),
      n._type.startsWith("REG_BOOL_LS") || "REG_SZ_NUMBER" === n._type
        ? ((r.src = "res/ui/regedit/dword.png"), (s = "REG_DWORD"))
        : (r.src = "res/ui/regedit/sz.png"));
    let c = u;
    ("REG_BOOL_LS" === n._type
      ? (c = "true" === u ? "0x00000001 (1)" : "0x00000000 (0)")
      : "REG_BOOL_LS_INVERTED" === n._type &&
        (c = "true" === u ? "0x00000000 (0)" : "0x00000001 (1)"),
      (i.innerHTML = `\n            <icon></icon>\n            <name>${t || n._localStorageKey}</name>\n            <type>${s}</type>\n            <data class="editable-value">${c}</data>\n        `),
      i.querySelector("icon").appendChild(r),
      (i.dataset.valueName = t || n._localStorageKey),
      (i.onclick = () => {
        const e = a.querySelector("#currentRegPath");
        e && e.setAttribute("title", n._tooltip || t);
      }));
    const d = i.querySelector(".editable-value");
    ("REG_SZ_RO" !== n._type
      ? (d.ondblclick = () =>
          (function (e, t, n, a, o, l) {
            const i = e.textContent;
            e.innerHTML = "";
            const r = document.createElement("input");
            ((r.type = "text"),
              "REG_BOOL_LS" === n._type
                ? (r.value = "true" === o ? "1" : "0")
                : "REG_BOOL_LS_INVERTED" === n._type
                  ? (r.value = "true" === o ? "0" : "1")
                  : (r.value = o),
              e.appendChild(r),
              r.focus(),
              r.select());
            ((r.onblur = () => {
              let t = r.value.trim(),
                s = t;
              if (n._type.startsWith("REG_BOOL_LS"))
                if ("1" === t || "true" === t.toLowerCase())
                  s = "REG_BOOL_LS_INVERTED" === n._type ? "false" : "true";
                else {
                  if ("0" !== t && "false" !== t.toLowerCase())
                    return (
                      alert(
                        "Invalid boolean value. Use 0 or 1 (or true/false).",
                      ),
                      void (e.innerHTML = i)
                    );
                  s = "REG_BOOL_LS_INVERTED" === n._type ? "true" : "false";
                }
              else if ("REG_SZ_NUMBER" === n._type) {
                if (isNaN(parseInt(t)))
                  return (alert("Invalid number."), void (e.innerHTML = i));
                s = parseInt(t).toString();
              } else if (
                "REG_SZ" === n._type &&
                "colorDepth" === n._localStorageKey
              ) {
                const n = [
                  "1",
                  "3",
                  "3+",
                  "4",
                  "4+",
                  "8",
                  "8+",
                  "16",
                  "default",
                ];
                if (!n.includes(t))
                  return (
                    alert(
                      `Invalid color depth. Must be one of: ${n.join(", ")}`,
                    ),
                    void (e.innerHTML = i)
                  );
              }
              localStorage.setItem(a, s);
              let u = s;
              ("REG_BOOL_LS" === n._type
                ? (u = "true" === s ? "0x00000001 (1)" : "0x00000000 (0)")
                : "REG_BOOL_LS_INVERTED" === n._type &&
                  (u = "true" === s ? "0x00000000 (0)" : "0x00000001 (1)"),
                (e.innerHTML = u));
              const c = n._localStorageKey,
                d = l && l === shell._currentUser,
                p = !0 === n._global;
              ((d || p) &&
              shell &&
              "function" == typeof shell.handleToggle &&
              shell.toggleStorage &&
              shell.toggleStorage[c]
                ? shell.handleToggle(c, s)
                : p &&
                  ("bootDelay" === c ||
                    ("colorDepth" === c &&
                      shell &&
                      "function" == typeof shell.setColorDepth &&
                      shell.setColorDepth(s))),
                window.dispatchEvent(
                  new StorageEvent("storage", {
                    key: a,
                    oldValue: o,
                    newValue: s,
                    storageArea: localStorage,
                  }),
                ));
            }),
              (r.onkeydown = (t) => {
                "Enter" === t.key
                  ? r.blur()
                  : "Escape" === t.key &&
                    ((e.innerHTML = i),
                    (r.onblur = null),
                    (r.onkeydown = null));
              }));
          })(d, 0, n, o, u, l))
      : (d.style.cursor = "default"),
      e.appendChild(i));
  }
  registerApp({
    _template: null,
    setup: async function () {
      ((this._template = document.createElement("template")),
        (this._template.innerHTML =
          '\n        <appcontentholder class="regedit">\n            <appnavigation>\n                <ul class="appmenus">\n                    <li>File</li>\n                    <li>Edit</li>\n                    <li>View</li>\n                    <li>Favorites</li>\n                    <li>Help</li>\n                </ul>\n            </appnavigation>\n            <contentpane class="sidebar">\n                <ul class="root"></ul>\n            </contentpane>\n            <resizer></resizer>\n            <contentpane class="data">\n                <items>\n                    <entry class="details-header">\n                        <icon></icon>\n                        <name>Name</name>\n                        <type>Type</type>\n                        <data>Data</data>\n                    </entry>\n                </items>\n            </contentpane>\n            <statusbar>\n                <span id="currentRegPath">My Computer</span>\n                <div id="grabber"></div>\n            </statusbar>\n        </appcontentholder>\n    '));
    },
    start: function () {
      var t = this._template.content.firstElementChild.cloneNode(!0),
        o = wm.createNewWindow("regedit", t);
      ((a = wm._windows[o]),
        wm.setIcon(o, "regedit.png"),
        wm.setCaption(o, "注册表编辑器"),
        wm.setSize(o, 657, 397),
        (a.querySelector("appcontents").style.backgroundColor =
          "var(--mainColor)"));
      const l = a.querySelector(".sidebar ul.root");
      r(e, l);
      const i = Object.keys(e)[0];
      if (i) {
        ((n = { path: [i], isDynamicUserPath: !1, usernameForPath: null }),
          s(),
          c(n));
        const e = l.querySelector(`item[data-path='${JSON.stringify([i])}']`);
        if (e) {
          e.classList.add("selected");
          const t = e.closest("li");
          if (t) {
            t.classList.add("active");
            const e = t.querySelector("ul");
            e && e.classList.add("active");
          }
        }
      }
      const u = a.querySelector("resizer"),
        d = a.querySelector("appcontentholder"),
        p = a.querySelector(".sidebar");
      return (
        u.addEventListener("mousedown", function (e) {
          let t = e.clientX;
          function n(e) {
            const n = p.getBoundingClientRect().width - (t - e.clientX);
            (n > 40 &&
              n < d.offsetWidth - 50 &&
              (d.style.gridTemplateColumns = `${n}px 4px auto`),
              (t = e.clientX));
          }
          (window.addEventListener("pointermove", n),
            window.addEventListener("pointerup", function e() {
              (window.removeEventListener("pointermove", n),
                window.removeEventListener("pointerup", e));
            }));
        }),
        o
      );
    },
  });
})();
