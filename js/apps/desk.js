import { setupDisplaySelectors } from "../deskSelect.js";

import { readScreensaverSettings, screensaverSource } from "../screensave.js";

// 保留数字输入、上下方向键和范围校验，仅由 XP 微调按钮替代浏览器箭头。
const screensaverControls = `
  <style>
    .displayprops .saver-options { display:flex; align-items:center; gap:5px; margin-top:6px }
    .displayprops .saver-time { display:inline-flex; align-items:stretch }
    .displayprops #screensaverDelayInput {
      -moz-appearance:textfield; appearance:textfield; text-align:right;
      box-sizing:border-box; border:1px solid #7f9db9; border-radius:0; height:21px; margin:0; padding:1px 3px;
    }
    .displayprops #screensaverDelayInput::-webkit-inner-spin-button,
    .displayprops #screensaverDelayInput::-webkit-outer-spin-button { -webkit-appearance:none; margin:0 }
    .displayprops .minute-buttons { display:grid; gap:1px; margin-left:1px }
    .displayprops .minute-buttons button {
      appearance:none; padding:0; width:16px; height:10px; display:grid; place-content:center;
      background:linear-gradient(115deg,#e6f0ff,#afc9fa); border:1px solid #789edb;
      border-radius:2px; color:#4d6394; box-shadow:inset 1px 1px #fff;
    }
    .displayprops .minute-buttons button::after { content:""; border:4px solid transparent; border-top:0; border-bottom-color:currentColor }
    .displayprops .minute-buttons [data-minute-step="down"]::after { transform:rotate(180deg) }
    .displayprops .minute-buttons button:hover:enabled { background:linear-gradient(115deg,#fff,#c3dcff) }
    .displayprops .minute-buttons button:active:enabled { background:#8caee6; box-shadow:none }
    body.classic .displayprops .minute-buttons button { background:var(--mainColor); border-color:var(--3dDarkShade); border-radius:0; color:var(--bodyText) }
    .displayprops .minute-buttons button:disabled { color:var(--inactiveBodyText); background:var(--mainColor); border-color:var(--3dLightShade) }
  </style>
  <div class="saver-options">
    <label for="screensaverDelayInput">等待:</label>
    <div class="saver-time">
      <input type="number" id="screensaverDelayInput" value="10" min="1" max="9999" aria-label="等待分钟数">
      <div class="minute-buttons">
        <button type="button" data-minute-step="up" aria-label="增加一分钟"></button>
        <button type="button" data-minute-step="down" aria-label="减少一分钟"></button>
      </div>
    </div>
    分钟
    <label style="margin-left:5px"><input class="xp-check" id="onResumeLogonCheckbox" type="checkbox">在恢复时使用密码保护</label>
  </div>`;

export default {
    _template: null,
    setup: async function () {
      ((this._template = document.createElement("template")),
        (this._template.innerHTML =
          `\n        <appcontentholder class="displayprops">\n                        <tab_ui class="nomargin">\n                            <tabholder>\n                                <ul class="tabs">\n                                    <li id="themes" class="selected">主题</li>\n                                    <li id="desktop">桌面</li>\n                                    <li id="screensaver">屏幕保护程序</li>\n                                    <li id="appearance">外观</li>\n                                    <li id="settings">设置</li>\n                                </ul>\n                            </tabholder>\n                            <tabcontent id="tab_themes" class="selected">\n                                <span class="descriptor">主题是背景加上一组声音、图标和其他元素，可帮助您一键个性化您的计算机。</span>\n                                <span>主题:<br></span>\n                                <select name="themeSelector"></select>\n                                <winbutton class="disabled"><btnopt>另存为...</btnopt></winbutton>\n                                <winbutton class="disabled"><btnopt>删除...</btnopt></winbutton>\n                                <span>示例:<br></span>\n                                <iframe id="themespreview" class="previewcanvas" src="res/sites/displaypropsUI/themesSpoof.html?v=${window.CURRENT_APP_VERSION}">\n                                </iframe>\n                            </tabcontent>\n                            <tabcontent id="tab_desktop">\n                                <img id="previewdisplay" src="res/ui/displaysettings.png">\n                                <div id="wppreview"></div>\n                                <span>背景:</span>\n                                <scrollbox id="wallpaperList"></scrollbox>\n                                <controls_right>\n                                    <winbutton id="browseCustomWallpaper"><btnopt>浏览...</btnopt></winbutton>\n                                    <span>位置:</span>\n                                    <select id="wpmode">\n                                        <option value="center">居中</option>\n                                        <option value="tile">平铺</option>\n                                        <option value="stretch" selected="selected">拉伸</option>\n                                    </select>\n                                    <span>颜色:</span>\n                                    <winbutton id="desktopBgColorBtn"><btnopt><input type="color" id="desktopBgColorPicker" style="opacity:0; width:0; height:0; position:absolute; pointer-events:none;"><span id="desktopBgColorPreview" style="display:inline-block; width:16px; height:12px; border:1px solid black; background-color:var(--desktop); margin-right:2px; vertical-align:middle;"></span><span>▼</span></btnopt></winbutton>\n                                </controls_right>\n                                <winbutton id="custombackdrop" class="disabled"><btnopt>自定义桌面...</btnopt>\n                            </tabcontent>\n                            <tabcontent id="tab_screensaver">\n                                <img id="previewdisplay" src="res/ui/displaysettings.png">\n                                <iframe id="screensaverpreview" src="res/sites/displaypropsUI/screensaverSpoof.html?v=${window.CURRENT_APP_VERSION}"></iframe>\n                                <grouper id="screensaver">\n                                    <grouperHeading>屏幕保护程序</grouperHeading>\n                                    <br id="topspacer">\n                                    <select id="selectScreensaver">\n                                        <option value="none">(无)</option>\n                                        <option value="blank">空白</option>\n                                        <option value="winxp">Windows XP</option>\n                                        <option value="3d-pipes">三维管道</option>\n                                        <option value="3d-text">三维文字</option>\n                                        <option value="starfield">星空</option>\n                                    </select>\n                                    <winbutton id="scrSettingsBtn"><btnopt>设置</btnopt></winbutton><winbutton id="scrPreview"><btnopt>预览</btnopt></winbutton><br>\n                                     ` + screensaverControls + `\n                                </grouper>\n                                <grouper id="poweroptions">\n                                <grouperHeading>显示器电源</grouperHeading>\n                                <br>\n                                    <img src="res/ui/energystar_hicolor.png">\n                                    <span>要调整显示器的电源设置并节省能源，请单击“电源”。</span>\n                                    <winbutton id="powerBtn"><btnopt>电源...</btnopt></winbutton>\n                                    <br><br>\n                                </grouper>\n                            </tabcontent>\n                            <tabcontent id="tab_appearance">\n                                <iframe id="visualstylepreview" class="previewcanvas" src="res/sites/displaypropsUI/appearanceSpoof.html?v=${window.CURRENT_APP_VERSION}"></iframe>\n                                <span>窗口和按钮:</span>\n                                <select id="selectMainTheme">\n                                </select>\n                                <span>色彩方案:</span>\n                                <select id="selectColorScheme">\n                                </select>\n                                <span>字体大小:</span>\n                                <select id="selectFontsize" disabled="">\n                                    <option selected="selected">正常</option>\n                                    <option>大字体</option>\n                                    <option>特大字体</option>\n                                </select>\n                                <buttoncontainer>\n                                    <winbutton><btnopt>效果...</btnopt></winbutton>\n                                    <winbutton><btnopt>高级</btnopt></winbutton>\n                                </buttoncontainer>\n                            </tabcontent>\n                            <tabcontent id="tab_settings">\n                                <img id="previewdisplay" src="res/ui/displaysettings.png">\n                                <img id="resolutionPreview" src="res/ui/resolutionsetting.png">\n                                <br>显示:\n                                <br><span id="monitorLine">即插即用监视器（未能读取显示适配器型号）</span>\n                                <br><br>\n                                <container>\n                                    <grouper id="screenResContain">\n                                        <grouperHeading>屏幕分辨率</grouperHeading>\n                                        <input id="selectResolution" class="xp-range" aria-label="屏幕分辨率" type="range" name="Screen resolution">\n                                        <br>\n                                        <span id="sliderResolutionValue">1024 x 768</span>\n                                        <br><span id="realResolution" style="font-size:11px;"></span>\n                                        <br>\n                                    </grouper>\n                                    <grouper id="colorContain">\n                                        <grouperHeading>颜色质量</grouperHeading>\n                                        <select id="selectColorDepth">\n                                            <option value="1">单色</option>\n                                            <option value="3">8 色</option>\n                                            <option value="3+">8 色（增强）</option>\n                                            <option value="4">16 色</option>\n                                            <option value="4+">16 色（增强）</option>\n                                            <option value="8">256 色</option>\n                                            <option value="8+">256 色（增强）</option>\n                                            <option value="16">中（16 位）</option>\n                                            <option value="default" selected="selected">最高（32 位）</option>\n                                        </select>\n                                        <colorstrip></colorstrip>\n                                    </grouper>\n                                </container>\n                            </tabcontent>\n                        </tab_ui>\n                        <btncontainer class="right"><winbutton id="ok" class="default"><btnopt>确定</btnopt></winbutton><winbutton id="cancel"><btnopt>取消</btnopt></winbutton><winbutton id="apply" class="disabled"><btnopt>应用</btnopt></winbutton></buttoncontainer>\n                    </appcontentholder>\n    `),
        localStorage.getItem("userPreferredZoom") &&
          (document.body.style.zoom = `${localStorage.getItem("userPreferredZoom")}%`));
    },
    start: openDisplayProperties,
};

// 每个属性窗口各自持有上次已应用的值 (s) 和待应用的草稿 (a)。
// 切换选项卡或等待预览页加载时，都不能修改真实桌面和用户配置。
async function openDisplayProperties() {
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
  // 虚拟磁盘还保留着旧 .theme 文件；这里只列出随项目提供的可用样式。
  const availableSchemes = {
    luna: ["blue", "homestead", "metallic"],
    classic: ["winclassic", "winstandard"],
  };
  function previewTheme(win, isThemePage) {
    const frame = win.querySelector(isThemePage ? "#themespreview" : "#tab_appearance .previewcanvas");
    const doc = frame?.contentDocument;
    if (!doc?.querySelector("scene_desktop")) return;
    const theme = a.mainTheme ?? s.mainTheme;
    const scheme = a.colorScheme ?? s.colorScheme;
    const data = themehandler.getThemesData()[theme];
    if (!data) return;
    doc.head.querySelectorAll("link.theme").forEach(link => link.remove());
    const styles = ["controls", "modules"];
    if (data.schemes[scheme]) styles.push(scheme);
    for (const name of styles) {
      const link = doc.createElement("link");
      link.className = "theme";
      link.rel = "stylesheet";
      link.href = `../../../css/${data.cssFolder}/${name}.css?v=${window.CURRENT_APP_VERSION}`;
      doc.head.append(link);
    }
    if (isThemePage) previewWallpaper(win);
  }

  function previewWallpaper(win) {
    const path = a.wallpaper ?? s.wallpaper;
    const mode = a.wpMode ?? s.wpMode;
    const color = a.desktopBgColor ?? s.desktopBgColor;
    const empty = !path || path === "none" || path === "null";
    const url = empty ? "" : /^[CDE]:\//.test(path)
      ? dm.getVfsUrl(path) : `/res/background/${path}`;
    const tile = mode === "tile";
    const theme = win.querySelector("#themespreview").contentDocument?.querySelector("scene_desktop");
    const monitor = win.querySelector("#wppreview");
    for (const el of [monitor, theme]) {
      if (!el) continue;
      el.style.backgroundImage = empty ? "none" : `url("${url}")`;
      el.style.backgroundColor = empty || mode !== "stretch" ? color : "transparent";
      el.style.backgroundRepeat = tile ? "repeat" : "no-repeat";
      el.style.backgroundPosition = tile ? "top left" : "center center";
      const scaled = el === monitor && !path?.toLowerCase().endsWith(".bmp");
      const size = mode === "stretch" ? "100% 100%" : scaled ? (tile ? "64px 64px" : "contain") : "auto";
      el.style.setProperty("background-size", size, "important");
    }
  }

  function u(e, t, n) {
    const o = e.querySelector("#selectMainTheme"),
      s = e.querySelector("#selectColorScheme"),
      l = themehandler.getThemesData();
    o.innerHTML = "";
    for (const e of Object.keys(availableSchemes)) {
      const t = document.createElement("option");
      ((t.value = e), (t.textContent = l[e].name), o.appendChild(t));
    }
    function i() {
      const e = o.value,
        a = l[e];
      if (((s.innerHTML = ""), a && a.schemes)) {
        s.disabled = !1;
        for (const e of availableSchemes[o.value]) {
          const t = document.createElement("option");
          ((t.value = e), (t.textContent = a.schemes[e]), s.appendChild(t));
        }
        e === t && availableSchemes[e].includes(n)
          ? (s.value = n)
          : (s.value = availableSchemes[e][0]);
      } else ((s.disabled = !0), (s.innerHTML = ""));
    }
    function selectStyle() {
      a.mainTheme = o.value;
      a.colorScheme = s.value;
      const preset = e.querySelector('select[name="themeSelector"]');
      preset.value = "builtin:" + a.mainTheme + ":" + a.colorScheme;
      if (preset.selectedIndex < 0) preset.value = "current";
      preset.dispatchEvent(new Event("input"));
      g(e);
      previewTheme(e, false);
      previewTheme(e, true);
    }
    if (!Object.hasOwn(availableSchemes, t)) t = "luna";
    o.value = t;
    o.onchange = () => { i(); selectStyle(); };
    s.onchange = selectStyle;
    i();
  }
  async function m(e) {
    if (!shell._currentUser) return;
    const o = `user_${shell._currentUser}`;
    const saver = readScreensaverSettings();
    ((s.wallpaper =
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
      (s.screensaverType = saver.type),
      (s.screensaverDelay = saver.delay),
      (s.screensaverText = saver.text),
      (s.screensaverOnResumeLogon = saver.onresume),
      (s.zoom = Number(localStorage.getItem("userPreferredZoom"))),
      (s.colorDepth = localStorage.getItem("colorDepth") || "default"),
      (e.querySelector("#desktopBgColorPreview").style.backgroundColor =
        s.desktopBgColor),
      (e.querySelector("#desktopBgColorPicker").value = s.desktopBgColor));
    const p = e.querySelector("#themespreview"),
      m = e.querySelector("#tab_appearance .previewcanvas"),
      resolution = e.querySelector("#selectResolution"),
      f = e.querySelector("#selectColorDepth"),
      S = (e.querySelector("#crtfilter"), e.querySelector("#wpmode")),
      k = e.querySelector("#selectScreensaver"),
      x = e.querySelector("#screensaverDelayInput"),
      $ = e.querySelector("#onResumeLogonCheckbox");
    ((function (e) {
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
      ["moreonline", "browse"].forEach((e) => {
        const n = document.createElement("option");
        ((n.value = e),
          (n.textContent =
            "moreonline" === e ? "更多联机主题..." : "浏览..."),
          (n.disabled = !0),
          t.appendChild(n));
      });
      const selected = `builtin:${s.mainTheme}:${s.colorScheme}`;
      t.value = Array.from(t.options).some(option => option.value === selected) ? selected : "current";
    })(e),
      u(e, s.mainTheme, s.colorScheme),
      S && (S.value = s.wpMode),
      (k.value = s.screensaverType),
      (x.value = Math.round(s.screensaverDelay / 6e4)),
      ($.checked = s.screensaverOnResumeLogon),
      y(e, s.screensaverType));
    // load 读取当时的草稿；不让慢 iframe 阻塞应用、覆盖后一次选择。
    for (const frame of [p, m]) {
      const refresh = () => previewTheme(e, frame === p);
      frame.addEventListener("load", refresh);
      refresh();
    }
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
    ((resolution.min = 0),
      (resolution.max = 5),
      P < 0 && (P = 0),
      P > 5 && (P = 5),
      (resolution.value = P),
      b(e, resolution, false),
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
    await w(e, s.wallpaper);
    previewWallpaper(e);
    g(e);
  }
  async function w(e, t) {
    let n = e.querySelector("#tab_desktop scrollbox#wallpaperList");
    n.innerHTML = "";
    const o = `user_${shell._currentUser}`,
      s = /^[CDE]:\//.test(t) ? t : localStorage.getItem(`${o}.customWallpaperPath`),
      l = [...themehandler.getWallpapers()];
    if (s)
      try {
        const e = await dm.open(s);
        if (e && "file" === e.type) {
          const e = dm.basename(s),
            t = l.findIndex((e) => e[2] === s && "vfs" === e[3]);
          -1 !== t ? (l[t][0] = e) : l.unshift([e, "imgviewer", s, "vfs"]);
        }
      } catch { /* 预览不可访问的文件时保留已应用设置。 */ }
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
      s.innerHTML = "None" === o[0] ? `<span style="display:inline-block;width:16px;height:16px;margin-right:4px;vertical-align:-3px;border:1px solid #7f7f7f;background:var(--desktop)"></span>（无）` : `<img src="res/icons/tray/${l}">`;
      if (o[0] !== "None") s.append(o[0]);
      const i = null === o[2] ? "none" : o[2];
      (s.setAttribute("path", i),
        "vfs" === o[3] && s.setAttribute("data-path-type", "vfs"),
        i === t && s.classList.add("highlighted"),
        s.addEventListener("click", () => {
          if (s.classList.contains("highlighted")) return;
          n.querySelector("li.highlighted")?.classList.remove("highlighted");
          s.classList.add("highlighted");
          a.wallpaper = i;
          const mode = e.querySelector("#wpmode");
          mode.value = o[1] === "bmp" ? "tile" : "stretch";
          // 列表默认位置变化时也同步自绘下拉框及两张预览。
          mode.dispatchEvent(new Event("change"));
        }),
        n.appendChild(s));
    });
  }
  function b(n, o, changed = true) {
    let s = n.querySelector("#sliderResolutionValue");
    const l = parseInt(o.value);
    if (!s || e[l] === undefined) return;
    s.textContent = e[l];
    if (changed) {
      a.zoom = t[l];
      g(n);
    }
  }
  function g(e) {
    l = Object.keys(a).some(key => s[key] !== a[key]);
    e.querySelector("#apply").classList.toggle("disabled", !l);
  }
  async function f(e) {
    if (!l) return;
    const t = `user_${shell._currentUser}`,
      n = Object.fromEntries(Object.entries(a).filter(([key, value]) => value !== s[key]));
    void 0 !== n.desktopBgColor &&
      localStorage.setItem(`${t}.desktopBgColor`, n.desktopBgColor);
    const o = void 0 !== n.wallpaper ? n.wallpaper : s.wallpaper,
      i = void 0 !== n.wpMode ? n.wpMode : s.wpMode;
    if (n.mainTheme || n.colorScheme)
      await themehandler.changeTheme(n.mainTheme ?? s.mainTheme, n.colorScheme ?? s.colorScheme);
    if (n.wallpaper !== undefined || n.wpMode !== undefined || n.desktopBgColor !== undefined) {
      const r = !o || o === "none" || i === "center"
        ? n.desktopBgColor || s.desktopBgColor
        : themehandler._currentThemeCSSDesktopColor ||
          getComputedStyle(document.documentElement).getPropertyValue("--desktop").trim();
      if (/^[CDE]:\//.test(o)) localStorage.setItem(`${t}.customWallpaperPath`, o);
      else if (o !== "none") localStorage.removeItem(`${t}.customWallpaperPath`);
      await themehandler.changeWallpaper(o, i, r);
    }
    (void 0 !== n.zoom &&
      ((document.body.style.zoom = `${n.zoom}%`),
      localStorage.setItem("userPreferredZoom", n.zoom.toString())),
      void 0 !== n.colorDepth && shell.setColorDepth(n.colorDepth),
      void 0 !== n.screensaverType &&
        localStorage.setItem(`${t}.screensaverType`, n.screensaverType),
      void 0 !== n.screensaverDelay &&
        localStorage.setItem(`${t}.screensaverDelay`, n.screensaverDelay),
      n.screensaverText &&
        localStorage.setItem(`${t}.screensaver.3d-text.settings`, JSON.stringify(n.screensaverText)),
      void 0 !== n.screensaverOnResumeLogon &&
        localStorage.setItem(
          `${t}.screensaverOnResumeLogon`,
          n.screensaverOnResumeLogon.toString(),
        ),
      window.initializeScreensaver && window.initializeScreensaver(),
      (s = { ...s, ...n }),
      (a = {}),
      g(e));
  }
  function y(win, type) {
    const preview = win.querySelector("#screensaverpreview");
    const none = type === "none";
    win.querySelector("#scrPreview").classList.toggle("disabled", none);
    win.querySelector("#scrSettingsBtn").classList.toggle("disabled", type !== "3d-text");
    win.querySelector("#screensaverDelayInput").disabled = none;
    for (const button of win.querySelectorAll("[data-minute-step]")) button.disabled = none;
    win.querySelector("#onResumeLogonCheckbox").disabled = none;
    // （无）露出显示器的桌面；空白屏保显示黑屏，也允许全屏预览。
    preview.hidden = none;
    preview.style.background = "black";
    preview.style.pointerEvents = "none";
    preview.tabIndex = -1;
    preview.src = screensaverSource(type, a.screensaverText || s.screensaverText);
  }
  function openTextSettings(parent) {
    const value = a.screensaverText || s.screensaverText;
    const form = document.createElement("div");
    form.innerHTML = `
      <appcontentholder>
        <label for="ss-3dtext-text">自定义文字:</label>
        <input type="text" id="ss-3dtext-text" maxlength="20" style="margin-bottom:10px; width:97%;">
        <label for="ss-3dtext-anim">动画样式:</label>
        <select id="ss-3dtext-anim" style="margin-bottom:10px; width:100%;">
          <option value="spin">旋转</option>
          <option value="seesaw">跷跷板</option>
          <option value="wobble">摇摆</option>
          <option value="tumble">翻滚</option>
        </select>
        <label for="ss-3dtext-speed">旋转速度:</label>
        <input type="range" class="xp-range" id="ss-3dtext-speed" min="0" max="1" step="0.1" style="width:100%;">
        <btncontainer class="right" style="margin-top:20px;">
          <winbutton id="ss-3dtext-ok" class="default"><btnopt>确定</btnopt></winbutton>
          <winbutton id="ss-3dtext-cancel"><btnopt>取消</btnopt></winbutton>
        </btncontainer>
      </appcontentholder>`;
    const text = form.querySelector("#ss-3dtext-text");
    const animation = form.querySelector("#ss-3dtext-anim");
    const speed = form.querySelector("#ss-3dtext-speed");
    text.value = value.text;
    animation.value = value.animation;
    if (animation.selectedIndex < 0) animation.value = "spin";
    speed.value = value.speed;
    const id = wm.createNewWindow("ss3dtext-settings", form, {
      parent: parent.id,
      skipIteratedPosition: true,
    });
    wm.setCaption(id, "三维文字屏幕保护程序设置");
    wm.setSize(id, 300, 200);
    wm.setDialog(id);
    wm.removeIcon(id);
    setupDisplaySelectors(wm._windows[id]);
    form.querySelector("#ss-3dtext-ok").onclick = () => {
      // 只更新待应用的设置，关闭主对话框时仍可取消。
      a.screensaverText = { text: text.value.trim() || "Windows XP", animation: animation.value, speed: speed.value };
      y(parent, parent.querySelector("#selectScreensaver").value);
      g(parent);
      wm.closeWindow(id);
    };
    form.querySelector("#ss-3dtext-cancel").onclick = () => wm.closeWindow(id);
  }
  {
      const e = this._template.content.firstElementChild.cloneNode(!0),
        t = wm.createNewWindow("desk-cpl", e),
        n = wm._windows[t];
      (n.dataset.appName = "desk",
        n.classList.add("hashelp"),
        wm.removeIcon(t),
        wm.setCaption(t, "显示 属性"),
        wm.setSize(t, 398, 423),
        wm.setDialog(t),
        await m(n),
        setupDisplaySelectors(n),
        n.querySelector("#ok").addEventListener("click", async () => {
          (await f(n), wm.closeWindow(t));
        }),
        n.querySelector("#cancel").addEventListener("click", () => wm.closeWindow(t)),
        n.querySelector("#apply").addEventListener("click", async () => {
          await f(n);
        }));
      const r = n.querySelector("#selectScreensaver");
      const delay = n.querySelector("#screensaverDelayInput");
      for (const button of n.querySelectorAll("[data-minute-step]")) {
        button.onclick = () => {
          if (delay.disabled) return;
          if (button.dataset.minuteStep === "up") delay.stepUp();
          else delay.stepDown();
          delay.dispatchEvent(new Event("change", { bubbles: true }));
        };
      }
      delay.oninput = () => {
        if (delay.value && delay.validity.valid) {
          a.screensaverDelay = delay.valueAsNumber * 60000;
          g(n);
        }
      };
      n.querySelector("#powerBtn").onclick = () => {
        apps.load("powerprops").then(app => app?.start());
      };
      r.onchange = () => {
        a.screensaverType = r.value;
        y(n, r.value);
        g(n);
      };
      n.querySelector("#scrPreview").onclick = () => {
        shell.startScreensaverPreview(r.value, a.screensaverText || s.screensaverText);
      };
      n.querySelector("#scrSettingsBtn").onclick = () => {
        if (r.value === "3d-text") openTextSettings(n);
      };
      const v = n.querySelector("#desktopBgColorBtn"),
        S = n.querySelector("#desktopBgColorPicker");
      (v.addEventListener("click", () => S.click()),
        S.addEventListener("input", () => {
          n.querySelector("#desktopBgColorPreview").style.backgroundColor = S.value;
          a.desktopBgColor = S.value;
          g(n);
          previewWallpaper(n);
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
            if (!s || !n.isConnected) return;
            a.wallpaper = s;
            g(n);
            previewWallpaper(n);
            await w(n, s);
          }));
      let k = n.querySelector('select[name="themeSelector"]');
      return (
        (k.onchange = () => {
          if (k.value.startsWith("builtin:")) {
            const [, mainTheme, colorScheme] = k.value.split(":");
            a.mainTheme = mainTheme;
            a.colorScheme = colorScheme;
          } else if (k.value === "current") {
            delete a.mainTheme;
            delete a.colorScheme;
          }
          u(n, a.mainTheme ?? s.mainTheme, a.colorScheme ?? s.colorScheme);
          g(n);
          previewTheme(n, true);
          previewTheme(n, false);
        }),
        (n.querySelector("#selectResolution").oninput = () =>
          b(n, n.querySelector("#selectResolution"))),
        (n.querySelector("#selectColorDepth").onchange = () => {
          ((a.colorDepth = n.querySelector("#selectColorDepth").value), g(n));
        }),
        (n.querySelector("#wpmode").onchange = () => {
          a.wpMode = n.querySelector("#wpmode").value;
          g(n);
          previewWallpaper(n);
        }),
        (delay.onchange = ({target}) => {
          const minutes = Math.round(target.valueAsNumber);
          target.value = Number.isFinite(minutes)
            ? Math.max(1, Math.min(9999, minutes))
            : s.screensaverDelay / 60000;
          a.screensaverDelay = target.valueAsNumber * 60000;
          g(n);
        }),
        (n.querySelector("#onResumeLogonCheckbox").onchange = () => {
          ((a.screensaverOnResumeLogon = n.querySelector(
            "#onResumeLogonCheckbox",
          ).checked),
            g(n));
        }),
        t
      );
  }
}
