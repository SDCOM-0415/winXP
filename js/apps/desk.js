import { setupDisplaySelectors } from "../deskSelect.js?v=3.2.35";

export default (function () {
  let e = [
    "640 x 480",
    "800 x 600",
    "1024 x 768",
    "1152 x 864",
    "1280 x 1024",
    "1600 x 1200",
  ];
  const t = [135, 120, 110, 100, 85, 70];
  let n;
  const o = window.innerWidth < 950;
  window.innerWidth < 750
    ? ((e[5] = "1600 x 1200（推荐）"), (n = 5))
    : o
      ? ((e[4] = "1280 x 1024（推荐）"), (n = 4))
      : ((e[3] = "1152 x 864（推荐）"), (n = 3));
  let s = {},
    a = {},
    l = !1;
  const i = [
    "Luna.theme",
    "Royale.theme",
    "Zune.theme",
    "Watercolor.theme",
    "Windows Classic.theme",
  ];
  async function r(e) {
    if (!e || "none" === e || "null" === e) return null;
    try {
      const t = await dm.open(e);
      if (
        t &&
        "file" === t.type &&
        t.content instanceof Blob &&
        t.content.type.startsWith("image/")
      )
        return URL.createObjectURL(t.content);
    } catch (e) {}
    return null;
  }
  async function c(e, t, n, o) {
    let s = o
      ? e.querySelector("#themespreview")
      : e.querySelector("#tab_appearance .previewcanvas");
    if (s) {
      await new Promise((e) => {
        s.contentWindow &&
        s.contentWindow.document &&
        "complete" === s.contentWindow.document.readyState
          ? e()
          : ((s.onload = e), (s.onerror = e));
      });
      try {
        let e = s.contentWindow.document;
        if (!e) return;
        let o = e.head;
        o.querySelectorAll("link.theme").forEach((e) => e.remove());
        const a = themehandler.getThemesData()[t];
        if (!a) return;
        let l = a.cssFolder,
          i = [
            `../../../css/${l}/controls.css`,
            `../../../css/${l}/modules.css`,
          ];
        if (n && a.schemes[n]) {
          const e = `../../../css/${l}/${n}.css`;
          i.includes(e) || i.push(e);
        }
        i.forEach((t) => {
          if (t && !t.endsWith("null.css") && !t.endsWith("undefined.css")) {
            let n = o.appendChild(e.createElement("link"));
            ((n.className = "theme"), (n.rel = "stylesheet"), (n.href = t));
          }
        });
      } catch (e) {}
    }
  }
  async function r(e) {
    return e && "none" !== e && "null" !== e ? dm.getVfsUrl(e) : null;
  }
  async function p(e, t, n, o, s) {
    let a = s
      ? e.querySelector("#themespreview")
      : e.querySelector("#tab_appearance .previewcanvas");
    if (a) {
      await new Promise((e) => {
        a.contentWindow &&
        a.contentWindow.document &&
        "complete" === a.contentWindow.document.readyState
          ? e()
          : ((a.onload = e), (a.onerror = e));
      });
      try {
        let e = a.contentWindow.document;
        if (!e) return;
        let s = e.querySelector("scene_desktop");
        if (!s) return;
        if (
          ((s.style.backgroundImage = "none"),
          t && "null" !== t && "none" !== t)
        )
          if (
            t.startsWith("C:/") ||
            t.startsWith("D:/") ||
            t.startsWith("E:/")
          ) {
            const e = await r(t);
            e
              ? (s.style.backgroundImage = `url("${e}")`)
              : (s.style.backgroundColor = o || "var(--desktop)");
          } else s.style.backgroundImage = `url("../../background/${t}")`;
        else s.style.backgroundColor = o || "var(--desktop)";
        let l = "no-repeat",
          i = "center center",
          c = "100% 100%";
        ((s.style.backgroundColor = "transparent"),
          "center" === n
            ? ((c = "auto"), (s.style.backgroundColor = o || "var(--desktop)"))
            : "tile" === n && ((l = "repeat"), (i = "top left"), (c = "auto")),
          (s.style.backgroundRepeat = l),
          (s.style.backgroundPosition = i),
          (s.style.backgroundSize = c));
      } catch (e) {}
    }
  }
  async function d(e) {
    if (!shell._currentUser) return;
    const t = `user_${shell._currentUser}`,
      n = localStorage.getItem(`${t}.userTheme`) || "luna",
      o =
        localStorage.getItem(`${t}.userStyle`) ||
        ("classic" === n ? "winclassic" : "blue");
    let s =
      localStorage.getItem(`${t}.userWallpaper`) ||
      "stock-wallpapers/Bliss.jpg";
    const a = localStorage.getItem(`${t}.customWallpaperPath`);
    a && s === a && (s = a);
    const l = localStorage.getItem(`${t}.userWallpaperMode`) || "stretch",
      i = localStorage.getItem(`${t}.desktopBgColor`),
      r = themehandler._currentThemeCSSDesktopColor,
      d =
        i ||
        r ||
        getComputedStyle(document.documentElement)
          .getPropertyValue("--desktop")
          .trim();
    (await c(e, n, o, !0), await p(e, s, l, d, !0));
  }
  function u(e, t, n) {
    const o = e.querySelector("#selectMainTheme"),
      s = e.querySelector("#selectColorScheme"),
      l = themehandler.getThemesData();
    o.innerHTML = "";
    for (const e in l) {
      const t = document.createElement("option");
      ((t.value = e), (t.textContent = l[e].name), o.appendChild(t));
    }
    function i() {
      const e = o.value,
        a = l[e];
      if (((s.innerHTML = ""), a && a.schemes)) {
        s.disabled = !1;
        for (const e in a.schemes) {
          const t = document.createElement("option");
          ((t.value = e), (t.textContent = a.schemes[e]), s.appendChild(t));
        }
        e === t && a.schemes[n]
          ? (s.value = n)
          : Object.keys(a.schemes).length > 0
            ? (s.value = Object.keys(a.schemes)[0])
            : (s.value = "");
      } else ((s.disabled = !0), (s.innerHTML = ""));
    }
    (l[t] || (t = "luna"),
      (o.value = t),
      (o.onchange = async () => {
        (i(),
          (a.mainTheme = o.value),
          (a.colorScheme = s.value),
          delete a.appliedThemeFile,
          await c(e, a.mainTheme, a.colorScheme, !1),
          await c(e, a.mainTheme, a.colorScheme, !0),
          g(e));
      }),
      (s.onchange = async () => {
        ((a.mainTheme = o.value),
          (a.colorScheme = s.value),
          delete a.appliedThemeFile,
          await c(e, a.mainTheme, a.colorScheme, !1),
          await c(e, a.mainTheme, a.colorScheme, !0),
          g(e));
      }),
      i());
  }
  async function m(e) {
    if (!shell._currentUser) return;
    const o = `user_${shell._currentUser}`;
    ((a = {}),
      (l = !1),
      (s.wallpaper =
        localStorage.getItem(`${o}.userWallpaper`) ||
        "stock-wallpapers/Bliss.jpg"),
      (s.wpMode = localStorage.getItem(`${o}.userWallpaperMode`) || "stretch"),
      (s.mainTheme = localStorage.getItem(`${o}.userTheme`) || "luna"),
      (s.colorScheme =
        localStorage.getItem(`${o}.userStyle`) ||
        ("classic" === s.mainTheme ? "winclassic" : "blue")),
      (s.desktopBgColor =
        localStorage.getItem(`${o}.desktopBgColor`) ||
        themehandler._currentThemeCSSDesktopColor ||
        getComputedStyle(document.documentElement)
          .getPropertyValue("--desktop")
          .trim()),
      (s.customWallpaperPath = localStorage.getItem(
        `${o}.customWallpaperPath`,
      )),
      (s.screensaverType =
        localStorage.getItem(`${o}.screensaverType`) || "winxp"),
      (s.screensaverDelay = parseInt(
        localStorage.getItem(`${o}.screensaverDelay`) || "120000",
        10,
      )));
    const r = localStorage.getItem(`${o}.screensaverOnResumeLogon`);
    ((s.screensaverOnResumeLogon = null !== r && "true" === r),
      (s.zoom = localStorage.getItem("userPreferredZoom")),
      (s.colorDepth = localStorage.getItem("colorDepth") || "default"),
      (e.querySelector("#desktopBgColorPreview").style.backgroundColor =
        s.desktopBgColor),
      (e.querySelector("#desktopBgColorPicker").value = s.desktopBgColor));
    const p = e.querySelector("#themespreview"),
      m = e.querySelector("#tab_appearance .previewcanvas"),
      g = e.querySelector("#selectResolution"),
      f = e.querySelector("#selectColorDepth"),
      S = (e.querySelector("#crtfilter"), e.querySelector("#wpmode")),
      k = e.querySelector("#selectScreensaver"),
      x = e.querySelector("#screensaverDelayInput"),
      $ = e.querySelector("#onResumeLogonCheckbox");
    (await (async function (e) {
      const t = e.querySelector('select[name="themeSelector"]');
      t.innerHTML = "";
      const n = document.createElement("option");
      ((n.value = "current"),
        (n.textContent = "我的当前主题"),
        t.appendChild(n));
      [
        ["builtin:luna:blue", "Windows XP（蓝色）"],
        ["builtin:luna:homestead", "Windows XP（橄榄绿）"],
        ["builtin:luna:metallic", "Windows XP（银色）"],
        ["builtin:classic:winclassic", "Windows 经典"],
      ].forEach(([value, label]) => {
        const opt = document.createElement("option");
        ((opt.value = value), (opt.textContent = label), t.appendChild(opt));
      });
      try {
        const e = await dm.list("C:/WINDOWS/Resources/Themes/");
        for (const n of e)
          if (i.includes(n.name) && n.name.toLowerCase().endsWith(".theme")) {
            const e = document.createElement("option");
            ((e.value = n.id),
              (e.textContent = n.name.substring(0, n.name.lastIndexOf("."))),
              t.appendChild(e));
          }
      } catch (e) {
        const n = document.createElement("option");
        ((n.value = "error"),
          (n.textContent = "加载主题时出错"),
          (n.disabled = !0),
          t.appendChild(n));
      }
      ["moreonline", "browse"].forEach((e) => {
        const n = document.createElement("option");
        ((n.value = e),
          (n.textContent =
            "moreonline" === e ? "更多联机主题..." : "浏览..."),
          (n.disabled = !0),
          t.appendChild(n));
      });
      const o = `user_${shell._currentUser}`;
      ((s.appliedThemeFile = localStorage.getItem(`${o}.appliedThemeFile`)),
        s.appliedThemeFile &&
        t.querySelector(`option[value="${CSS.escape(s.appliedThemeFile)}"]`)
          ? (t.value = s.appliedThemeFile)
          : ((t.value =
              "classic" === s.mainTheme
                ? "builtin:classic:winclassic"
                : ["blue", "homestead", "metallic"].includes(s.colorScheme)
                  ? `builtin:luna:${s.colorScheme}`
                  : "current"),
            (s.appliedThemeFile = "current")));
    })(e),
      u(e, s.mainTheme, s.colorScheme),
      S && (S.value = s.wpMode),
      (k.value = s.screensaverType),
      (x.value = Math.round(s.screensaverDelay / 6e4)),
      ($.checked = s.screensaverOnResumeLogon),
      y(e, s.screensaverType));
    const C = (e, t) => {
      e
        ? e.contentWindow &&
          e.contentWindow.document &&
          "complete" === e.contentWindow.document.readyState
          ? t()
          : ((e.onload = t), (e.onerror = t))
        : t();
    };
    (C(p, async () => await d(e)),
      C(m, async () => {
        const t = e.querySelector("#selectMainTheme"),
          n = e.querySelector("#selectColorScheme");
        await c(e, t.value, n.value, !1);
      }));
    let P = n;
    if (s.zoom) {
      const e = t.indexOf(parseInt(s.zoom));
      -1 !== e && (P = e);
    } else if (screen.width) {
      const widths = [640, 800, 1024, 1152, 1280, 1600];
      let best = 0;
      widths.forEach((w, i) => {
        if (Math.abs(w - screen.width) < Math.abs(widths[best] - screen.width))
          best = i;
      });
      P = best;
    }
    ((g.min = 0),
      (g.max = 5),
      P < 0 && (P = 0),
      P > 5 && (P = 5),
      (g.value = P),
      b(e, g),
      (f.value = s.colorDepth));
    (function realDisplay() {
      const gpu = window.__rebornHw?.gpuName();
      const monitor = e.querySelector("#monitorLine");
      if (monitor && gpu)
        monitor.textContent = `即插即用监视器，位于 ${gpu} 上`;
      const real = e.querySelector("#realResolution");
      if (real && screen.width) {
        const dpr = window.devicePixelRatio || 1;
        real.textContent =
          `当前显示器：${screen.width} x ${screen.height}` +
          (dpr !== 1
            ? `（物理像素 ${Math.round(screen.width * dpr)} x ${Math.round(screen.height * dpr)}）`
            : "");
        if (!s.zoom) {
          const label = e.querySelector("#sliderResolutionValue");
          if (label) label.textContent = `${screen.width} x ${screen.height}`;
        }
      }
      if (!localStorage.getItem("colorDepth") && screen.colorDepth) {
        const depth = screen.colorDepth;
        if (depth >= 32) f.value = "default";
        else if (depth === 24 || depth === 30) {
          if (!f.querySelector(`option[value="${depth}"]`)) {
            const opt = document.createElement("option");
            opt.value = String(depth);
            opt.textContent = `真彩色（${depth} 位）`;
            f.appendChild(opt);
          }
          f.value = String(depth);
        } else if (depth === 16) f.value = "16";
        else if (depth === 8) f.value = "8";
      }
    })();
    let B = s.wallpaper;
    (s.customWallpaperPath &&
      s.wallpaper === s.customWallpaperPath &&
      (B = s.customWallpaperPath),
      await w(e, B),
      await h(e, B),
      v(e));
  }
  async function h(e, t) {
    let n = e.querySelector("#wppreview"),
      o = e.querySelector("#wpmode");
    a.wpMode = o.value;
    const s = `user_${shell._currentUser}`,
      l =
        a.desktopBgColor ||
        localStorage.getItem(`${s}.desktopBgColor`) ||
        themehandler._currentThemeCSSDesktopColor ||
        getComputedStyle(document.documentElement)
          .getPropertyValue("--desktop")
          .trim();
    let i = "none";
    if (t && "null" !== t && "none" !== t)
      if (t.startsWith("C:/") || t.startsWith("D:/") || t.startsWith("E:/")) {
        const e = await r(t);
        (e && (i = `url("${e}")`), (a.wallpaper = t));
      } else ((i = `url("./res/background/${t}")`), (a.wallpaper = t));
    else a.wallpaper = "none";
    let c = "no-repeat",
      p = "center center",
      d = "100% 100%",
      u = "transparent";
    const m = t && t.toLowerCase().endsWith(".bmp");
    ("center" === a.wpMode
      ? ((d = m ? "auto" : "contain"), (u = l))
      : "tile" === a.wpMode &&
        ((c = "repeat"),
        (p = "top left"),
        (d = m ? "auto" : "64px 64px"),
        (u = l)),
      (n.style.background = "none"),
      (n.style.backgroundColor = u),
      (n.style.backgroundImage = i),
      (n.style.backgroundRepeat = c),
      (n.style.backgroundPosition = p),
      n.style.setProperty("background-size", d, "important"),
      g(e));
  }
  async function w(e, t) {
    let n = e.querySelector("#tab_desktop scrollbox#wallpaperList");
    n.innerHTML = "";
    const o = `user_${shell._currentUser}`,
      s = localStorage.getItem(`${o}.customWallpaperPath`),
      l = [...themehandler.getWallpapers()];
    if (s)
      try {
        const e = await dm.open(s);
        if (e && "file" === e.type) {
          const e = dm.basename(s),
            t = l.findIndex((e) => e[2] === s && "vfs" === e[3]);
          -1 !== t ? (l[t][0] = e) : l.unshift([e, "imgviewer", s, "vfs"]);
        } else localStorage.removeItem(`${o}.customWallpaperPath`);
      } catch (e) {
        localStorage.removeItem(`${o}.customWallpaperPath`);
      }
    const i = l.findIndex((e) => null === e[2] && "None" === e[0]);
    if (-1 === i) l.unshift(["None", "no", null]);
    else if (i > 0 && (!s || l[0][2] !== s)) {
      const e = l.splice(i, 1)[0];
      l.unshift(e);
    }
    l.forEach((o) => {
      let s = document.createElement("li");
      const l =
        "vfs" === o[3]
          ? "imgviewer.png"
          : "no" === o[1]
            ? "no.png"
            : o[1] + (o[1].includes(".") ? "" : ".png");
      s.innerHTML = "None" === o[0] ? `<span style="display:inline-block;width:16px;height:16px;margin-right:4px;vertical-align:-3px;border:1px solid #7f7f7f;background:var(--desktop)"></span>（无）` : `<img src="res/icons/tray/${l}">${o[0]}`;
      const i = null === o[2] ? "none" : o[2];
      (s.setAttribute("path", i),
        "vfs" === o[3] && s.setAttribute("data-path-type", "vfs"),
        i === t && s.classList.add("highlighted"),
        s.addEventListener("click", async () => {
          (e
            .querySelectorAll(
              "#tab_desktop scrollbox#wallpaperList li.highlighted",
            )
            .forEach((e) => e.classList.remove("highlighted")),
            s.classList.add("highlighted"));
          const t = s.getAttribute("path"),
            n = e.querySelector("#wpmode"),
            l = o[1];
          ((n.value = "bmp" === l ? "tile" : "stretch"), await h(e, t));
          const i = `user_${shell._currentUser}`,
            r =
              a.desktopBgColor ||
              localStorage.getItem(`${i}.desktopBgColor`) ||
              themehandler._currentThemeCSSDesktopColor ||
              getComputedStyle(document.documentElement)
                .getPropertyValue("--desktop")
                .trim();
          await p(e, t, n.value, r, !0);
          /* 选中即换桌面背景并持久化（位置模式一并保存） */
          await themehandler.changeWallpaper(t, n.value, r);
          ((s.wallpaper = t), (s.wpMode = n.value));
        }),
        n.appendChild(s));
    });
  }
  function b(n, o) {
    let s = n.querySelector("#sliderResolutionValue");
    const l = parseInt(o.value);
    s && void 0 !== e[l] && ((s.innerHTML = e[l]), (a.zoom = t[l]), g(n));
  }
  function g(e) {
    ((l = !0), e.querySelector("#apply")?.classList.remove("disabled"));
  }
  function v(e) {
    ((l = !1), e.querySelector("#apply")?.classList.add("disabled"));
  }
  async function f(e) {
    if (!l) return;
    const t = `user_${shell._currentUser}`,
      n = { ...a };
    void 0 !== n.desktopBgColor &&
      localStorage.setItem(`${t}.desktopBgColor`, n.desktopBgColor);
    const o = void 0 !== n.wallpaper ? n.wallpaper : s.wallpaper,
      i = void 0 !== n.wpMode ? n.wpMode : s.wpMode;
    let r;
    if (
      ("none" === o || null === o
        ? (r = n.desktopBgColor || s.desktopBgColor)
        : ((r =
            themehandler._currentThemeCSSDesktopColor ||
            getComputedStyle(document.documentElement)
              .getPropertyValue("--desktop")
              .trim()),
          "center" === i && (r = n.desktopBgColor || s.desktopBgColor)),
      n.appliedThemeFile && "current" !== n.appliedThemeFile)
    ) {
      const t = await dm.open(n.appliedThemeFile);
      if (t && t.content) {
        let o = t.content instanceof Blob ? await t.content.text() : t.content;
        try {
          const t = JSON.parse(o);
          if (t.action) {
            const o = await themehandler.evalThemeFileAction(
              t.action,
              n.appliedThemeFile,
            );
            u(e, o.themeKey, o.schemeKey);
          }
        } catch (e) {}
      }
    } else
      (n.mainTheme &&
        n.colorScheme &&
        (await themehandler.changeTheme(n.mainTheme, n.colorScheme)),
        (void 0 === n.wallpaper && void 0 === n.wpMode) ||
          (o.startsWith("C:/") || o.startsWith("D:/") || o.startsWith("E:/")
            ? localStorage.setItem(`${t}.customWallpaperPath`, o)
            : "none" !== o &&
              localStorage.removeItem(`${t}.customWallpaperPath`),
          await themehandler.changeWallpaper(o, i, r)));
    (void 0 !== n.zoom &&
      ((document.body.style.zoom = `${n.zoom}%`),
      localStorage.setItem("userPreferredZoom", n.zoom.toString())),
      void 0 !== n.colorDepth && shell.setColorDepth(n.colorDepth),
      void 0 !== n.screensaverType &&
        localStorage.setItem(`${t}.screensaverType`, n.screensaverType),
      void 0 !== n.screensaverDelay &&
        localStorage.setItem(`${t}.screensaverDelay`, n.screensaverDelay),
      void 0 !== n.screensaverOnResumeLogon &&
        localStorage.setItem(
          `${t}.screensaverOnResumeLogon`,
          n.screensaverOnResumeLogon.toString(),
        ),
      window.initializeScreensaver && window.initializeScreensaver(),
      (s = { ...s, ...n }),
      (a = {}),
      v(e));
  }
  function y(e, t) {
    const n = e.querySelector("#screensaverpreview");
    if (n)
      switch (t) {
        case "winxp":
          n.src = "res/sites/displaypropsUI/screensaverSpoof.html?v=3.2.35";
          break;
        case "starfield":
          n.src = "res/screensavers/starfield/index.html";
          break;
        case "3d-pipes":
          n.src = `res/screensavers/pipes/index.html#${encodeURIComponent(JSON.stringify({ hideUI: !0 }))}`;
          break;
        case "3d-text": {
          const e = window.shell?._currentUser || "default";
          let t = { hideUI: !0 };
          const o = localStorage.getItem(
            `user_${e}.screensaver.3d-text.settings`,
          );
          if (o)
            try {
              const e = JSON.parse(o);
              t = { ...t, ...e };
            } catch (e) {}
          n.src = `res/screensavers/3dtext/index.html#${encodeURIComponent(JSON.stringify(t))}`;
          break;
        }
        default:
          n.src = "about:blank";
      }
  }
  return {
    _template: null,
    setup: async function () {
      ((this._template = document.createElement("template")),
        (this._template.innerHTML =
          '\n        <appcontentholder class="displayprops">\n                        <tab_ui class="nomargin">\n                            <tabholder>\n                                <ul class="tabs">\n                                    <li id="themes" class="selected">主题</li>\n                                    <li id="desktop">桌面</li>\n                                    <li id="screensaver">屏幕保护程序</li>\n                                    <li id="appearance">外观</li>\n                                    <li id="settings">设置</li>\n                                </ul>\n                            </tabholder>\n                            <tabcontent id="tab_themes" class="selected">\n                                <span class="descriptor">主题是背景加上一组声音、图标和其他元素，可帮助您一键个性化您的计算机。</span>\n                                <span>主题:<br></span>\n                                <select name="themeSelector"></select>\n                                <winbutton class="disabled"><btnopt>另存为...</btnopt></winbutton>\n                                <winbutton class="disabled"><btnopt>删除...</btnopt></winbutton>\n                                <span>示例:<br></span>\n                                <iframe id="themespreview" class="previewcanvas" src="res/sites/displaypropsUI/themesSpoof.html?v=3.2.35">\n                                </iframe>\n                            </tabcontent>\n                            <tabcontent id="tab_desktop">\n                                <img id="previewdisplay" src="res/ui/displaysettings.png">\n                                <div id="wppreview"></div>\n                                <span>背景:</span>\n                                <scrollbox id="wallpaperList"></scrollbox>\n                                <controls_right>\n                                    <winbutton id="browseCustomWallpaper"><btnopt>浏览...</btnopt></winbutton>\n                                    <span>位置:</span>\n                                    <select id="wpmode">\n                                        <option value="center">居中</option>\n                                        <option value="tile">平铺</option>\n                                        <option value="stretch" selected="selected">拉伸</option>\n                                    </select>\n                                    <span>颜色:</span>\n                                    <winbutton id="desktopBgColorBtn"><btnopt><input type="color" id="desktopBgColorPicker" style="opacity:0; width:0; height:0; position:absolute; pointer-events:none;"><span id="desktopBgColorPreview" style="display:inline-block; width:16px; height:12px; border:1px solid black; background-color:var(--desktop); margin-right:2px; vertical-align:middle;"></span><span>▼</span></btnopt></winbutton>\n                                </controls_right>\n                                <winbutton id="custombackdrop" class="disabled"><btnopt>自定义桌面...</btnopt>\n                            </tabcontent>\n                            <tabcontent id="tab_screensaver">\n                                <img id="previewdisplay" src="res/ui/displaysettings.png">\n                                <iframe id="screensaverpreview" src="res/sites/displaypropsUI/screensaverSpoof.html?v=3.2.35"></iframe>\n                                <grouper id="screensaver">\n                                    <grouperHeading>屏幕保护程序</grouperHeading>\n                                    <br id="topspacer">\n                                    <select id="selectScreensaver">\n                                        <option value="none">(无)</option>\n                                        <option value="blank">空白</option>\n                                        <option value="winxp">Windows XP</option>\n                                        <option value="3d-pipes">三维管道</option>\n                                        <option value="3d-text">三维文字</option>\n                                        <option value="starfield">星空</option>\n                                    </select>\n                                    <winbutton id="scrSettingsBtn"><btnopt>设置</btnopt></winbutton><winbutton id="scrPreview"><btnopt>预览</btnopt></winbutton><br>\n                                     等待:<input type="number" id="screensaverDelayInput" value="10" min="1" style="width: 40px; text-align: right;"> 分钟\n                                     <form style="margin-top: 5px;"><li><label for="onResumeLogonCheckbox">在恢复时使用密码保护<input class="welcomescreen" id="onResumeLogonCheckbox" type="checkbox"><wincheckbox></wincheckbox></label></li></form>\n                                </grouper>\n                                <grouper id="poweroptions">\n                                <grouperHeading>显示器电源</grouperHeading>\n                                <br>\n                                    <img src="res/ui/energystar_hicolor.png">\n                                    <span>要调整显示器的电源设置并节省能源，请单击“电源”。</span>\n                                    <winbutton id="powerBtn"><btnopt>电源...</btnopt></winbutton>\n                                    <br><br>\n                                </grouper>\n                            </tabcontent>\n                            <tabcontent id="tab_appearance">\n                                <iframe id="visualstylepreview" class="previewcanvas" src="res/sites/displaypropsUI/appearanceSpoof.html?v=3.2.35"></iframe>\n                                <span>窗口和按钮:</span>\n                                <select id="selectMainTheme">\n                                </select>\n                                <span>色彩方案:</span>\n                                <select id="selectColorScheme">\n                                </select>\n                                <span>字体大小:</span>\n                                <select id="selectFontsize" disabled="">\n                                    <option selected="selected">正常</option>\n                                    <option>大字体</option>\n                                    <option>特大字体</option>\n                                </select>\n                                <buttoncontainer>\n                                    <winbutton><btnopt>效果...</btnopt></winbutton>\n                                    <winbutton><btnopt>高级</btnopt></winbutton>\n                                </buttoncontainer>\n                            </tabcontent>\n                            <tabcontent id="tab_settings">\n                                <img id="previewdisplay" src="res/ui/displaysettings.png">\n                                <img id="resolutionPreview" src="res/ui/resolutionsetting.png">\n                                <br>显示:\n                                <br><span id="monitorLine">即插即用监视器，位于 NVIDIA GeForce4 Ti 4600 上</span>\n                                <br><br>\n                                <container>\n                                    <grouper id="screenResContain">\n                                        <grouperHeading>屏幕分辨率</grouperHeading>\n                                        <input id="selectResolution" type="range" name="Screen resolution">\n                                        <br>\n                                        <span id="sliderResolutionValue">1024 x 768</span>\n                                        <br><span id="realResolution" style="font-size:11px;"></span>\n                                        <br>\n                                    </grouper>\n                                    <grouper id="colorContain">\n                                        <grouperHeading>颜色质量</grouperHeading>\n                                        <select id="selectColorDepth">\n                                            <option value="1">单色</option>\n                                            <option value="3">8 色</option>\n                                            <option value="3+">8 色（增强）</option>\n                                            <option value="4">16 色</option>\n                                            <option value="4+">16 色（增强）</option>\n                                            <option value="8">256 色</option>\n                                            <option value="8+">256 色（增强）</option>\n                                            <option value="16">中（16 位）</option>\n                                            <option value="default" selected="selected">最高（32 位）</option>\n                                        </select>\n                                        <colorstrip></colorstrip>\n                                    </grouper>\n                                </container>\n                            </tabcontent>\n                        </tab_ui>\n                        <btncontainer class="right"><winbutton id="ok" class="default"><btnopt>确定</btnopt></winbutton><winbutton id="cancel"><btnopt>取消</btnopt></winbutton><winbutton id="apply" class="disabled"><btnopt>应用</btnopt></winbutton></buttoncontainer>\n                    </appcontentholder>\n    '),
        localStorage.getItem("userPreferredZoom") &&
          (document.body.style.zoom = `${localStorage.getItem("userPreferredZoom")}%`));
    },
    start: async function () {
      var e = this._template.content.firstElementChild.cloneNode(!0),
        t = wm.createNewWindow("desk-cpl", e),
        n = wm._windows[t];
      (n.classList.add("hashelp"),
        wm.removeIcon(t),
        wm.setCaption(t, "显示 属性"),
        wm.setSize(t, 398, 423),
        wm.setDialog(t),
        n.addEventListener(
          "wm:windowClosed",
          () => {
            const e = n.querySelector("#wppreview");
            e &&
              e._currentObjectURL &&
              (URL.revokeObjectURL(e._currentObjectURL),
              delete e._currentObjectURL);
            const t = n.querySelector("#themespreview");
            t &&
              t.contentWindow &&
              t.contentWindow._currentDesktopObjectURL &&
              (URL.revokeObjectURL(t.contentWindow._currentDesktopObjectURL),
              delete t.contentWindow._currentDesktopObjectURL);
            const o = n.querySelector("#visualstylepreview");
            o &&
              o.contentWindow &&
              o.contentWindow._currentDesktopObjectURL &&
              (URL.revokeObjectURL(o.contentWindow._currentDesktopObjectURL),
              delete o.contentWindow._currentDesktopObjectURL);
          },
          { once: !0 },
        ),
        await m(n),
        setupDisplaySelectors(n),
        wm.setupTabs(t),
        n.querySelector("#ok").addEventListener("click", async () => {
          (await f(n), wm.closeWindow(t));
        }),
        n.querySelector("#cancel").addEventListener("click", async () => {
          (await (async function (e) {
            ((a = {}), (l = !1));
            const t = e.querySelector("#wppreview");
            t &&
              t._currentObjectURL &&
              (URL.revokeObjectURL(t._currentObjectURL),
              delete t._currentObjectURL);
            const n = e.querySelector("#themespreview");
            n &&
              n.contentWindow &&
              n.contentWindow._currentDesktopObjectURL &&
              (URL.revokeObjectURL(n.contentWindow._currentDesktopObjectURL),
              delete n.contentWindow._currentDesktopObjectURL);
            const o = e.querySelector("#visualstylepreview");
            (o &&
              o.contentWindow &&
              o.contentWindow._currentDesktopObjectURL &&
              (URL.revokeObjectURL(o.contentWindow._currentDesktopObjectURL),
              delete o.contentWindow._currentDesktopObjectURL),
              await m(e));
          })(n),
            wm.closeWindow(t));
        }),
        n.querySelector("#apply").addEventListener("click", async () => {
          await f(n);
        }));
      const o = n.querySelector("#scrPreview"),
        i = n.querySelector("#scrSettingsBtn"),
        r = n.querySelector("#selectScreensaver");
      (n.querySelector("#powerBtn") &&
        (n.querySelector("#powerBtn").onclick = () => {
          apps.load("powerprops").then((e) => {
            e && e.start();
          });
        }),
        (r.onchange = () => {
        const e = r.value;
        ((a.screensaverType = e),
          o.classList.toggle("disabled", "none" === e || "blank" === e),
          i.classList.toggle("disabled", "3d-text" !== e),
          y(n, e),
          g(n));
      }),
        (o.onclick = () => {
          window.shell?.startScreensaverPreview &&
            shell.startScreensaverPreview();
        }),
        (i.onclick = () => {
          "3d-text" === r.value &&
            (function (e) {
              const t = `user_${window.shell?._currentUser || "default"}.screensaver.3d-text.settings`;
              let n = { text: "Reborn XP", animation: "spin", speed: 0.5 };
              try {
                const e = localStorage.getItem(t);
                e && (n = { ...n, ...JSON.parse(e) });
              } catch (e) {}
              const o = `\n            <appcontentholder>\n                <label for="ss-3dtext-text">自定义文字:</label>\n                <input type="text" id="ss-3dtext-text" value="${n.text}" maxlength="20" style="margin-bottom: 10px; width: 97%;">\n                \n                <label for="ss-3dtext-anim">动画样式:</label>\n                <select id="ss-3dtext-anim" style="margin-bottom: 10px; width: 100%;">\n                    <option value="spin" ${"spin" === n.animation ? "selected" : ""}>旋转</option>\n                    <option value="seesaw" ${"seesaw" === n.animation ? "selected" : ""}>跷跷板</option>\n                    <option value="wobble" ${"wobble" === n.animation ? "selected" : ""}>摇摆</option>\n                    <option value="tumble" ${"tumble" === n.animation ? "selected" : ""}>翻滚</option>\n                </select>\n\n                <label for="ss-3dtext-speed">旋转速度:</label>\n                <input type="range" id="ss-3dtext-speed" min="0" max="1" step="0.1" value="${n.speed}" style="width: 100%;">\n\n                <btncontainer class="right" style="margin-top: 20px;">\n                    <winbutton id="ss-3dtext-ok" class="default"><btnopt>确定</btnopt></winbutton>\n                    <winbutton id="ss-3dtext-cancel"><btnopt>取消</btnopt></winbutton>\n                </btncontainer>\n            </appcontentholder>\n        `,
                s = document.createElement("div");
              s.innerHTML = o;
              const a = wm.createNewWindow("ss3dtext-settings", s, {
                parent: e.id,
                skipIteratedPosition: !0,
              });
              (wm.setCaption(a, "三维文字屏幕保护程序设置"),
                wm.setSize(a, 300, 200),
                wm.setDialog(a),
                wm.removeIcon(a));
              setupDisplaySelectors(wm._windows[a]);
              const l = s.querySelector("#ss-3dtext-ok"),
                i = s.querySelector("#ss-3dtext-cancel");
              ((l.onclick = () => {
                const n = {
                  text: s.querySelector("#ss-3dtext-text").value,
                  animation: s.querySelector("#ss-3dtext-anim").value,
                  speed: s.querySelector("#ss-3dtext-speed").value,
                };
                (localStorage.setItem(t, JSON.stringify(n)),
                  g(e),
                  wm.closeWindow(a));
              }),
                (i.onclick = () => {
                  wm.closeWindow(a);
                }));
            })(n);
        }),
        o.classList.toggle(
          "disabled",
          "none" === r.value || "blank" === r.value,
        ),
        i.classList.toggle("disabled", "3d-text" !== r.value));
      const v = n.querySelector("#desktopBgColorBtn"),
        S = n.querySelector("#desktopBgColorPicker");
      (v.addEventListener("click", () => S.click()),
        S.addEventListener("input", async () => {
          const e = S.value;
          ((n.querySelector("#desktopBgColorPreview").style.backgroundColor =
            e),
            (a.desktopBgColor = e),
            g(n));
          const t = n
            .querySelector("#tab_desktop scrollbox#wallpaperList")
            .querySelector("li.highlighted");
          t && "none" === t.getAttribute("path") && (await h(n, "none"));
          let o = "current";
          const s = n.querySelector('select[name="themeSelector"]');
          s && (o = s.value);
          let l = "stock-wallpapers/Bliss.jpg",
            i = "stretch";
          const r = `user_${shell._currentUser}`;
          if ("current" === o) {
            l =
              localStorage.getItem(`${r}.userWallpaper`) ||
              "stock-wallpapers/Bliss.jpg";
            const e = localStorage.getItem(`${r}.customWallpaperPath`);
            (e && l === e && (l = e),
              (i =
                localStorage.getItem(`${r}.userWallpaperMode`) || "stretch"));
          } else if (o && "error" !== o && "moreonline" !== o && "browse" !== o)
            try {
              const e = await dm.open(o);
              if (e && e.content) {
                let t =
                  e.content instanceof Blob
                    ? await e.content.text()
                    : e.content;
                const n = JSON.parse(t);
                if (n.action) {
                  const e = n.action.match(
                    /themehandler\.changeWallpaper\s*\(\s*['"]([^'"]+)['"]\s*,\s*['"]([^'"]+)['"]/,
                  );
                  e && ((l = e[1]), (i = e[2]));
                }
              }
            } catch (e) {}
          await p(n, l, i, e, !0);
          const d = n.querySelector("#selectMainTheme").value,
            u = n.querySelector("#selectColorScheme").value;
          await c(n, d, u, !1);
        }),
        n
          .querySelector("#browseCustomWallpaper")
          .addEventListener("click", async () => {
            const e = `C:/Documents and Settings/${shell._currentUser}/Desktop`,
              t = `C:/Documents and Settings/${shell._currentUser}/我的文档/图片收藏`;
            let o = e;
            try {
              const e = await dm.open(t);
              e && "folder" === e.type && (o = t);
            } catch (e) {}
            const s = await wm.openFileDialog({
              title: "选择壁纸",
              initialPath: o,
              filters: [
                {
                  name: "图像文件",
                  extensions: ["jpg", "jpeg", "png", "gif", "bmp"],
                },
                { name: "所有文件", extensions: ["*.*"] },
              ],
            });
            if (s) {
              ((a.wallpaper = s),
                (a.wpMode = n.querySelector("#wpmode").value),
                await w(n, s),
                await h(n, s));
              const e = `user_${shell._currentUser}`,
                t =
                  a.desktopBgColor ||
                  localStorage.getItem(`${e}.desktopBgColor`) ||
                  themehandler._currentThemeCSSDesktopColor ||
                  getComputedStyle(document.documentElement)
                    .getPropertyValue("--desktop")
                    .trim();
              (await p(n, s, a.wpMode, t, !0), g(n));
            }
          }));
      let k = n.querySelector('select[name="themeSelector"]');
      return (
        (k.onchange = async () => {
          const e = k.value;
          if (e.startsWith("builtin:")) {
            const [, mainTheme, colorScheme] = e.split(":");
            ((a.mainTheme = mainTheme),
              (a.colorScheme = colorScheme),
              delete a.appliedThemeFile);
            const wp = a.wallpaper || s.wallpaper,
              mode = a.wpMode || s.wpMode,
              bg =
                a.desktopBgColor ||
                s.desktopBgColor ||
                themehandler._currentThemeCSSDesktopColor;
            (await c(n, mainTheme, colorScheme, !0),
              await p(
                n,
                wp,
                mode,
                bg,
                !0,
              ),
              u(n, mainTheme, colorScheme),
              await c(n, mainTheme, colorScheme, !1),
              g(n));
            return;
          }
          if (["current", "moreonline", "browse", "error"].includes(e)) {
            if ("current" === e) {
              (delete a.appliedThemeFile,
                delete a.mainTheme,
                delete a.colorScheme,
                await d(n));
              const [e, t] = themehandler.getTheme();
              (u(n, e, t), await c(n, e, t, !1));
            }
            return;
          }
          ((a.appliedThemeFile = e),
            delete a.mainTheme,
            delete a.colorScheme,
            delete a.wallpaper,
            delete a.desktopBgColor);
          const t = await dm.open(e);
          if (t?.content) {
            let e =
              t.content instanceof Blob ? await t.content.text() : t.content;
            try {
              const t = JSON.parse(e);
              t.action &&
                (await (async function (e, t) {
                  let n = "luna",
                    o = "blue",
                    s = "stock-wallpapers/Bliss.jpg",
                    a = "stretch",
                    l =
                      themehandler._currentThemeCSSDesktopColor ||
                      getComputedStyle(document.documentElement)
                        .getPropertyValue("--desktop")
                        .trim();
                  const i = t.match(
                    /themehandler\.changeTheme\s*\(\s*['"]([^'"]+)['"]\s*(?:,\s*['"]([^'"]+)['"])?\s*\)/,
                  );
                  if (i) {
                    ((n = i[1]), (o = i[2] || null));
                    const e = themehandler.getThemesData()[n];
                    if (
                      (!o &&
                        e &&
                        ("classic" === n
                          ? (o = "winclassic")
                          : "luna" === n
                            ? (o = "blue")
                            : "royale" === n
                              ? (o = "royale")
                              : "zune" === n
                                ? (o = "zune")
                                : "watercolor" === n
                                  ? (o = "watercolor")
                                  : e.schemes &&
                                    (o = Object.keys(e.schemes)[0])),
                      e && o && e.schemes[o])
                    ) {
                      const t = document.createElement("link");
                      let n = e.cssFolder;
                      t.href = `css/${n}/${o}.css?v=3.2.35`;
                      try {
                        const e = await fetch(t.href);
                        if (e.ok) {
                          const t = (await e.text()).match(
                            /--desktop\s*:\s*([^;\}]+)/,
                          );
                          t && t[1] && (l = t[1].trim());
                        }
                      } catch (e) {}
                    }
                  }
                  const r = t.match(
                    /themehandler\.changeWallpaper\s*\(\s*['"]([^'"]+)['"]\s*,\s*['"]([^'"]+)['"](?:,\s*['"]([^'"]*)['"])?\s*\)/,
                  );
                  (r
                    ? ((s = r[1]), (a = r[2]), r[3] && (l = r[3]))
                    : (t.includes("themehandler.changeWallpaper('none'") ||
                        t.includes("themehandler.changeWallpaper();")) &&
                      (s = "none"),
                    await c(e, n, o, !0),
                    await p(e, s, a, l, !0),
                    u(e, n, o),
                    await c(e, n, o, !1));
                })(n, t.action));
            } catch (e) {}
          }
          g(n);
        }),
        (n.querySelector("#selectResolution").oninput = () =>
          b(n, n.querySelector("#selectResolution"))),
        (n.querySelector("#selectColorDepth").onchange = () => {
          ((a.colorDepth = n.querySelector("#selectColorDepth").value), g(n));
        }),
        (n.querySelector("#wpmode").onchange = async () => {
          a.wpMode = n.querySelector("#wpmode").value;
          const e = n
              .querySelector("#tab_desktop scrollbox#wallpaperList")
              .querySelector("li.highlighted"),
            t = e ? e.getAttribute("path") : a.wallpaper || s.wallpaper;
          await h(n, t);
          const o = `user_${shell._currentUser}`,
            l =
              a.desktopBgColor ||
              localStorage.getItem(`${o}.desktopBgColor`) ||
              themehandler._currentThemeCSSDesktopColor ||
              getComputedStyle(document.documentElement)
                .getPropertyValue("--desktop")
                .trim();
          await p(n, t, a.wpMode, l, !0);
          await themehandler.changeWallpaper(t, a.wpMode, l);
          ((s.wallpaper = t), (s.wpMode = a.wpMode), g(n));
        }),
        (n.querySelector("#screensaverDelayInput").onchange = () => {
          ((a.screensaverDelay =
            6e4 *
            parseInt(n.querySelector("#screensaverDelayInput").value, 10)),
            g(n));
        }),
        (n.querySelector("#onResumeLogonCheckbox").onchange = () => {
          ((a.screensaverOnResumeLogon = n.querySelector(
            "#onResumeLogonCheckbox",
          ).checked),
            g(n));
        }),
        t
      );
    },
  };
})();
