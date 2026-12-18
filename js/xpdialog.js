// XP 风格消息框：替代浏览器原生 alert/confirm/prompt。
// 优先复用桌面窗口系统的 dialogHandler；窗口系统未就绪（开机早期）或
// iframe 应用内则用自带 XP 风格遮罩对话框兜底。
(function () {
  "use strict";
  var esc = function (s) {
    return String(s == null ? "" : s)
      .replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;").replace(/\n/g, "<br>");
  };
  var iconPath = function (icon) {
    // 主页面在根目录，iframe 应用在 res/sites/<app>/ 下
    var inIframeApp = /\/res\/sites\//.test(location.pathname);
    return (inIframeApp ? "../../../" : "") + "res/icons/" + (icon || "info") + `.png?v=${window.CURRENT_APP_VERSION}`;
  };

  function ensureStyle() {
    if (document.getElementById("xp-dialog-style")) return;
    var st = document.createElement("style");
    st.id = "xp-dialog-style";
    st.textContent =
      ".xp-dialog-mask{position:fixed;inset:0;background:rgba(0,0,0,.25);z-index:2147483000;display:flex;align-items:center;justify-content:center}" +
      ".xp-dialog{width:340px;max-width:92vw;background:#ECE9D8;border:1px solid #0831D9;border-radius:8px 8px 0 0;box-shadow:2px 2px 12px rgba(0,0,0,.45);font-family:Tahoma,SimSun,sans-serif;font-size:12px;color:#000;overflow:hidden}" +
      ".xp-dialog-title{background:linear-gradient(180deg,#0058E6,#3A93FF 8%,#288EFF 40%,#127DFF 88%,#036FFC);color:#fff;font-weight:bold;padding:6px 10px;font-size:13px;text-shadow:1px 1px 1px rgba(0,0,0,.6);display:flex;align-items:center;gap:6px}" +
      ".xp-dialog-title img{width:16px;height:16px;flex:none}" +
      ".xp-dialog-body{display:flex;gap:12px;padding:16px 14px 6px;align-items:flex-start}" +
      ".xp-dialog-body img{width:32px;height:32px;flex:none}" +
      ".xp-dialog-text{line-height:1.5;word-break:break-word;white-space:pre-wrap}" +
      ".xp-dialog-input{width:100%;box-sizing:border-box;margin-top:10px;padding:3px 5px;border:1px solid #7F9DB9;font-family:inherit;font-size:12px}" +
      ".xp-dialog-btns{display:flex;justify-content:center;gap:8px;padding:12px}" +
      ".xp-dialog-btns button{appearance:none;-webkit-appearance:none;box-sizing:border-box;min-width:75px;height:23px;padding:2px;border:1px solid #003C74;border-radius:3px;color:#000;font:inherit;cursor:var(--xp-cursor-pointer, pointer);" +
      "background:linear-gradient(#fcfcfb,#ecebe6) content-box,var(--xp-btn-edge,linear-gradient(#fff,#ecebe6 85%,#d6d0c5)) padding-box;box-shadow:0 1px #ffffff77}" +
      ".xp-dialog-btns button.default{--xp-btn-edge:linear-gradient(#cee7ff,#bcd4f6 10%,#89ade4 90%,#6982ee)}" +
      ".xp-dialog-btns button:focus{outline:1px dotted currentColor;outline-offset:-4px}" +
      ".xp-dialog-btns button:hover{--xp-btn-edge:linear-gradient(#fff0cf,#fcd279 10%,#f8b230 90%,#e59700)}" +
      ".xp-dialog-btns button:active{background:linear-gradient(#e6e6e0,#e0e0d7);box-shadow:inset 1px 1px 2px #bfb9ac,inset -1px -1px 2px #f5f4ef}";
    document.head.appendChild(st);
  }

  // 自带遮罩对话框：buttons=[{label,value,default}], input=默认值或 null
  function overlayDialog(opts) {
    return new Promise(function (resolve) {
      ensureStyle();
      var mask = document.createElement("div");
      mask.className = "xp-dialog-mask";
      var btnHtml = opts.buttons.map(function (b, i) {
        return '<button type="button" data-i="' + i + '"' + (b.default ? ' class="default"' : "") + ">" + esc(b.label) + "</button>";
      }).join("");
      mask.innerHTML =
        '<div class="xp-dialog" role="alertdialog" aria-label="' + esc(opts.title) + '">' +
        '<div class="xp-dialog-title"><img alt="" src="' + iconPath(opts.icon) + '"><span>' + esc(opts.title) + "</span></div>" +
        '<div class="xp-dialog-body"><img alt="" src="' + iconPath(opts.icon) + '">' +
        '<div style="flex:1"><div class="xp-dialog-text">' + esc(opts.text) + "</div>" +
        (opts.input != null ? '<input class="xp-dialog-input" type="text">' : "") +
        "</div></div>" +
        '<div class="xp-dialog-btns">' + btnHtml + "</div></div>";
      document.body.appendChild(mask);
      mask.querySelectorAll("img").forEach(function (img) {
        img.onerror = function () {
          if (!this.src.includes("/info.png")) this.src = iconPath("info");
          else { this.onerror = null; this.src = iconPath("defaultapp"); }
        };
        // src 已在 innerHTML 中设置，补绑 onerror 后若已破图则手动触发兜底
        if (img.complete && img.naturalWidth === 0) img.onerror();
      });
      var input = mask.querySelector(".xp-dialog-input");
      if (input) { input.value = opts.input; input.focus(); input.select(); }
      var done = false;
      function finish(v) {
        if (done) return; done = true;
        document.removeEventListener("keydown", onKey, true);
        mask.remove();
        resolve(v);
      }
      function pick(i) {
        var b = opts.buttons[i];
        finish(opts.input != null ? (b.value ? input.value : null) : b.value);
      }
      mask.querySelectorAll("button").forEach(function (btn) {
        btn.addEventListener("click", function () { pick(+btn.dataset.i); });
      });
      function onKey(e) {
        if (e.key === "Enter") { e.preventDefault(); e.stopPropagation(); pick(opts.buttons.findIndex(function (b) { return b.default; })); }
        else if (e.key === "Escape") { e.preventDefault(); e.stopPropagation(); pick(opts.buttons.length - 1); }
      }
      document.addEventListener("keydown", onKey, true);
      var def = mask.querySelector("button.default");
      if (!input && def) def.focus();
    });
  }

  // 桌面窗口系统对话框（dialogHandler），返回 Promise
  function wmDialog(opts) {
    return new Promise(function (resolve) {
      var done = false;
      function finish(v) { if (!done) { done = true; document.removeEventListener("keydown", onKey, true); resolve(v); } }
      var id = dialogHandler.spawnDialog({
        icon: opts.icon || "info",
        title: opts.title,
        text: esc(opts.text),
        center: opts.center,
        parentHWnd: opts.parentHWnd,
        buttons: opts.buttons.map(function (b) {
          return [b.label, function (e) {
            var app = e.target.closest("app");
            finish(b.value);
            if (app) wm.closeWindow(app.id);
          }];
        })
      });
      var win = wm._windows && wm._windows[id];
      if (win) {
        if (opts.onOpen) opts.onOpen(win);
        win.addEventListener("wm:windowClosed", function () { finish(opts.buttons[opts.buttons.length - 1].value); });
        var def = win.querySelector(".dialogbuttons winbutton");
        if (def) { def.setAttribute("tabindex", "-1"); def.focus(); }
      }
      function onKey(e) {
        // 后台窗口不能吞掉前台输入；一次按键也只能关闭最前面的一个消息框。
        if (e.defaultPrevented || e.isComposing || e.ctrlKey || e.metaKey || e.altKey || (e.key !== "Enter" && e.key !== "Escape")) return;
        if (!win || win.matches(".inactive, .minimized") || !win.getClientRects().length) return;
        if (e.key === "Enter") { e.preventDefault(); e.stopPropagation(); finish(opts.buttons.find(function (b) { return b.default; }).value); wm.closeWindow(id); }
        else if (e.key === "Escape") { e.preventDefault(); e.stopPropagation(); finish(opts.buttons[opts.buttons.length - 1].value); wm.closeWindow(id); }
      }
      document.addEventListener("keydown", onKey, true);
    });
  }

  function canUseWm() {
    return typeof dialogHandler !== "undefined" && typeof wm !== "undefined" &&
      wm._windows && document.querySelector("app, #windowspace, scene_desktop, #desktop");
  }
  function show(opts) {
    opts.title = opts.title || "Windows XP";
    opts.icon = opts.icon || "info";
    try { if (opts.input == null && canUseWm()) return wmDialog(opts); } catch (e) { /* 落到遮罩兜底 */ }
    return overlayDialog(opts);
  }

  window.xpAlert = function (text, title, icon, onOpen, parentHWnd) {
    return show({ text: text, title: title, icon: icon || "info", onOpen: onOpen, parentHWnd: parentHWnd, buttons: [{ label: "确定", value: true, default: true }] });
  };
  window.xpConfirm = function (text, title, options) {
    return show({
      text: text, title: title, icon: "warning",
      center: options?.center, parentHWnd: options?.parentHWnd,
      buttons: [{ label: "是", value: true, default: true }, { label: "否", value: false }]
    });
  };
  window.xpPrompt = function (text, defaultValue, title) {
    return show({
      text: text, title: title, icon: "info", input: defaultValue == null ? "" : String(defaultValue),
      buttons: [{ label: "确定", value: true, default: true }, { label: "取消", value: false }]
    });
  };
  // 兜底：任何漏改的原生 alert 也走 XP 消息框，不再弹浏览器提示。
  // confirm/prompt 是同步 API 无法异步化，不在此覆盖，调用点已逐个替换为 xpConfirm/xpPrompt。
  window.alert = function (msg) { window.xpAlert(msg); };
})();
