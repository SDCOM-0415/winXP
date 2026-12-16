/* 宿主机互通：文件拖放 + 剪贴板。
   外部文件拖入时阻止浏览器直接打开文件，存入 VFS 对应目录；
   内部拖拽（桌面图标/窗口移动走 pointer 事件）不受影响。 */
(function () {
  "use strict";

  var MAX_FILE_SIZE = 50 * 1024 * 1024; // 单个文件上限 50 MB，避免 IndexedDB 爆掉
  var MAX_TOTAL_SIZE = 200 * 1024 * 1024; // 单次拖放/上传总上限 200 MB

  /* ---------- 纯函数（node 模拟测试用） ---------- */

  // 同名自动改名：a.txt -> a (1).txt -> a (2).txt（与 XP 复制同名行为一致）
  function dedupeName(name, exists) {
    if (!exists(name)) return name;
    var dot = name.lastIndexOf(".");
    var base = dot > 0 ? name.substring(0, dot) : name;
    var ext = dot > 0 ? name.substring(dot) : "";
    for (var i = 1; ; i++) {
      var candidate = base + " (" + i + ")" + ext;
      if (!exists(candidate)) return candidate;
    }
  }

  function formatSize(bytes) {
    if (bytes >= 1024 * 1024) return (bytes / 1024 / 1024).toFixed(1) + " MB";
    if (bytes >= 1024) return (bytes / 1024).toFixed(1) + " KB";
    return bytes + " 字节";
  }

  // 返回 null 表示可接受，否则返回中文拒绝原因
  function checkFileSize(file, totalSoFar) {
    if (file.size > MAX_FILE_SIZE)
      return "文件超过单个 " + formatSize(MAX_FILE_SIZE) + " 上限";
    if (totalSoFar + file.size > MAX_TOTAL_SIZE)
      return "本次总大小超过 " + formatSize(MAX_TOTAL_SIZE) + " 上限";
    return null;
  }

  /* ---------- 宿主机剪贴板（失败静默回退内部剪贴板） ---------- */

  var internalClipboard = "";

  var hostClipboard = {
    write: function (text) {
      internalClipboard = text == null ? "" : String(text);
      try {
        if (navigator.clipboard && navigator.clipboard.writeText)
          navigator.clipboard.writeText(internalClipboard).catch(function () {});
      } catch (e) { /* 非安全上下文等，静默回退 */ }
      return Promise.resolve(internalClipboard);
    },
    read: function () {
      try {
        if (navigator.clipboard && navigator.clipboard.readText)
          return navigator.clipboard.readText().then(
            function (text) {
              if (text) internalClipboard = text;
              return text || internalClipboard;
            },
            function () { return internalClipboard; }
          );
      } catch (e) { /* 静默回退 */ }
      return Promise.resolve(internalClipboard);
    },
    peekInternal: function () { return internalClipboard; },
  };

  /* ---------- 拖放 ---------- */

  function isFileDrag(e) {
    var types = e.dataTransfer && e.dataTransfer.types;
    return !!types && Array.prototype.indexOf.call(types, "Files") !== -1;
  }

  function currentUser() {
    return (window.shell && window.shell._currentUser) || null;
  }

  // 解析落点：资源管理器窗口 -> 其当前目录；桌面 -> 桌面；其它窗口 -> 我的文档
  function resolveTarget(e) {
    var user = currentUser();
    if (!user) return null;
    var appEl = e.target && e.target.closest ? e.target.closest("app") : null;
    var inst = appEl && appEl.explorerWindowInstance;
    if (inst && inst.pwd && inst.pwd !== "C:/RECYCLER")
      return { path: inst.pwd, instance: inst, label: window.dm ? dm.basename(inst.pwd) || inst.pwd : inst.pwd };
    if (appEl)
      return { path: "C:/Documents and Settings/" + user + "/我的文档", instance: null, label: "我的文档" };
    return { path: "C:/Documents and Settings/" + user + "/Desktop", instance: null, label: "桌面" };
  }

  var overlay = null;
  var dragDepth = 0;

  function ensureOverlay() {
    if (overlay) return overlay;
    overlay = document.createElement("div");
    overlay.id = "host-drop-overlay";
    overlay.style.cssText =
      "position:fixed;inset:0;z-index:999999;pointer-events:none;display:none;" +
      "background:rgba(0,84,227,0.25);border:3px dashed #ffffff;box-sizing:border-box;" +
      "align-items:center;justify-content:center;font-family:Tahoma,'Microsoft YaHei',sans-serif;";
    overlay.innerHTML =
      '<div style="background:#ece9d8;border:1px solid #0831d9;border-radius:8px 8px 0 0;' +
      'box-shadow:2px 2px 8px rgba(0,0,0,0.4);padding:0 0 14px;min-width:280px;text-align:center;">' +
      '<div style="background:linear-gradient(180deg,#0058e6,#3a93ff);color:#fff;font-weight:bold;' +
      'font-size:13px;padding:6px 12px;border-radius:7px 7px 0 0;text-align:left;">复制项目</div>' +
      '<div id="host-drop-text" style="font-size:13px;color:#000;padding:14px 18px 0;">松开鼠标，将文件复制到桌面</div>' +
      "</div>";
    document.body.appendChild(overlay);
    return overlay;
  }

  function showOverlay(label) {
    var el = ensureOverlay();
    el.querySelector("#host-drop-text").textContent =
      label ? "松开鼠标，将文件复制到「" + label + "」" : "请先登录，再将文件拖到桌面或文件夹窗口";
    el.style.display = "flex";
  }

  function hideOverlay() {
    dragDepth = 0;
    if (overlay) overlay.style.display = "none";
  }

  // 展开拖入项（含文件夹递归），产出 [{file, relPath}]
  function expandEntry(entry, prefix, out) {
    return new Promise(function (resolve) {
      if (!entry) return resolve();
      if (entry.isFile) {
        entry.file(
          function (file) { out.push({ file: file, relPath: prefix + entry.name }); resolve(); },
          function () { resolve(); }
        );
      } else if (entry.isDirectory) {
        var reader = entry.createReader();
        var readBatch = function () {
          reader.readEntries(function (entries) {
            if (!entries.length) return resolve();
            Promise.all(
              Array.prototype.map.call(entries, function (child) {
                return expandEntry(child, prefix + entry.name + "/", out);
              })
            ).then(readBatch, readBatch);
          }, function () { resolve(); });
        };
        readBatch();
      } else resolve();
    });
  }

  function collectDroppedFiles(dataTransfer) {
    var items = dataTransfer.items ? Array.prototype.slice.call(dataTransfer.items) : [];
    var entries = items
      .map(function (item) { return item.webkitGetAsEntry ? item.webkitGetAsEntry() : null; })
      .filter(Boolean);
    if (!entries.length)
      return Promise.resolve(
        Array.prototype.map.call(dataTransfer.files || [], function (file) {
          return { file: file, relPath: file.name };
        })
      );
    var out = [];
    return Promise.all(entries.map(function (entry) { return expandEntry(entry, "", out); }))
      .then(function () { return out; });
  }

  function installDropHandlers() {
    document.addEventListener("dragenter", function (e) {
      if (!isFileDrag(e)) return;
      e.preventDefault();
      dragDepth++;
      var target = resolveTarget(e);
      showOverlay(target && target.label);
    });
    document.addEventListener("dragover", function (e) {
      if (!isFileDrag(e)) return;
      e.preventDefault(); // 必须，否则浏览器会打开文件
      if (e.dataTransfer) e.dataTransfer.dropEffect = "copy";
      var target = resolveTarget(e);
      showOverlay(target && target.label);
    });
    document.addEventListener("dragleave", function (e) {
      if (!isFileDrag(e)) return;
      dragDepth--;
      if (dragDepth <= 0) hideOverlay();
    });
    document.addEventListener("drop", function (e) {
      if (!isFileDrag(e)) return;
      e.preventDefault();
      hideOverlay();
      var target = resolveTarget(e);
      if (!target) return; // 未登录：只阻止浏览器打开，不写入
      collectDroppedFiles(e.dataTransfer).then(function (items) {
        if (!items.length) return;
        if (window.explorer && explorer._uploadFiles)
          explorer._uploadFiles(items, target.path, target.instance);
      });
    });

    // Ctrl+C/X 的选区同步到内部剪贴板，供菜单粘贴回退使用（宿主机剪贴板由浏览器原生写入）
    document.addEventListener("copy", syncSelectionToInternal);
    document.addEventListener("cut", syncSelectionToInternal);
  }

  function syncSelectionToInternal() {
    try {
      var text = window.getSelection && String(window.getSelection());
      if (text) internalClipboard = text;
    } catch (e) { /* 忽略 */ }
  }

  var api = {
    MAX_FILE_SIZE: MAX_FILE_SIZE,
    MAX_TOTAL_SIZE: MAX_TOTAL_SIZE,
    dedupeName: dedupeName,
    formatSize: formatSize,
    checkFileSize: checkFileSize,
    hostClipboard: hostClipboard,
    resolveTarget: resolveTarget,
  };

  if (typeof window !== "undefined") {
    window.HostBridge = api;
    if (document.body) installDropHandlers();
    else document.addEventListener("DOMContentLoaded", installDropHandlers);
  }
  if (typeof module !== "undefined" && module.exports) module.exports = api;
})();
