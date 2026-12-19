const pages = {
    winxp: `res/sites/displaypropsUI/screensaverSpoof.html?v=${window.CURRENT_APP_VERSION}`,
    "3d-pipes": `res/screensavers/pipes/index.html?v=${window.CURRENT_APP_VERSION}`,
    "3d-text": `res/screensavers/3dtext/index.html?v=${window.CURRENT_APP_VERSION}`,
    starfield: `res/screensavers/starfield/index.html?v=${window.CURRENT_APP_VERSION}`
};

export function readScreensaverSettings() {
    const prefix = "user_" + (window.shell?._currentUser || "default") + ".screensaver";
    const type = localStorage.getItem(prefix + "Type");
    const delay = Number(localStorage.getItem(prefix + "Delay"));
    let text;
    try { text = JSON.parse(localStorage.getItem(prefix + ".3d-text.settings")); } catch {}
    return {
        type: type === "none" || type === "blank" || Object.hasOwn(pages, type) ? type : "winxp",
        delay: Number.isFinite(delay) && delay >= 60000 && delay <= 9999 * 60000 ? delay : 600000,
        onresume: localStorage.getItem(prefix + "OnResumeLogon") === "true",
        text: {
            text: String(text?.text || "Windows XP").slice(0, 20),
            animation: text?.animation || "spin",
            speed: text?.speed ?? .5
        }
    };
}

// 监视器缩略图、全屏预览和空闲启动共用同一个入口及设置。
export function screensaverSource(type, text) {
    if (!Object.hasOwn(pages, type)) return "about:blank";
    return pages[type] + (type === "3d-text" ? "#" + encodeURIComponent(JSON.stringify(text)) : "");
}

let settings, timer, active, lastActivity;

function start(type, preview, text) {
    const holder = document.querySelector("scene_holder");
    if (active || !holder || type === "none") return;
    clearTimeout(timer);
    const layer = document.createElement("div");
    layer.id = "screensaver-active-container";
    layer.style.cssText = "position:absolute; inset:0; z-index:9999998; background:black; cursor:none;";
    layer.tabIndex = -1;
    if (type !== "blank") {
        const frame = document.createElement("iframe");
        frame.title = "屏幕保护程序";
        frame.src = screensaverSource(type, text);
        frame.tabIndex = -1;
        frame.style.cssText = "display:block; width:100%; height:100%; border:0; pointer-events:none;";
        if (type === "3d-text") {
            // 全屏预览和空闲启动会重新请求子页。慢网或加载失败时也应显示文字，而非黑屏。
            const fallback = document.createElement("div");
            fallback.textContent = String(text?.text || "").trim().slice(0, 20) || "Windows XP";
            fallback.style.cssText = "position:absolute; inset:0; display:grid; place-items:center; color:#ffdc72; font:bold 9vmin Arial,sans-serif; text-align:center; overflow-wrap:anywhere;";
            layer.appendChild(fallback);
            frame.style.visibility = "hidden";
            frame.onload = () => {
                if (!frame.contentDocument?.querySelector("canvas[data-ready]")) return;
                fallback.remove();
                frame.style.visibility = "visible";
            };
        }
        layer.appendChild(frame);
    }
    active = { layer, preview, focus: document.activeElement };
    holder.appendChild(layer);
    layer.focus({ preventScroll: true });
}

function schedule() {
    clearTimeout(timer);
    if (!window.shell?._currentUser || settings.type === "none" || active) return;
    const remaining = settings.delay - (Date.now() - lastActivity);
    if (remaining > 0) {
        timer = setTimeout(schedule, remaining);
        return;
    }
    const playing = Array.from(document.querySelectorAll("audio,video"))
        .some(media => !media.paused && !media.ended && media.currentTime > 0);
    if (playing || document.querySelector("scene_standby.active, scene_overlay:not(.inactive)")) {
        lastActivity = Date.now();
        timer = setTimeout(schedule, settings.delay);
        return;
    }
    start(settings.type, false, settings.text);
}

function onInput(event) {
    lastActivity = Date.now();
    if (!active) return;
    // 消耗恢复时的第一次输入，避免击穿到桌面或对话框。
    event.stopImmediatePropagation();
    if (event.cancelable) event.preventDefault();
    const { layer, preview, focus } = active;
    active = null;
    layer.remove();
    if (!preview && settings.onresume) {
        shell.switchLogon(false);
        return;
    }
    if (focus?.isConnected) focus.focus({ preventScroll: true });
    schedule();
}

// 焦点可在画图等同源子窗口内；子文档的按键和鼠标活动不会冒泡到父文档。
function watchInput(doc) {
    for (const name of ["pointermove", "pointerdown", "keydown", "wheel", "click"]) {
        doc.defaultView.addEventListener(name, onInput, { capture: true, passive: false });
    }
    doc.addEventListener("load", event => {
        const frame = event.target;
        if (frame.localName !== "iframe" || frame.closest("#screensaver-active-container") ||
            frame.hasAttribute("sandbox") && !frame.sandbox.contains("allow-same-origin")) return;
        const child = frame.contentDocument;
        if (child) watchInput(child);
    }, true);
}

watchInput(document);
window.initializeScreensaver = function () {
    active?.layer.remove();
    active = null;
    settings = readScreensaverSettings();
    lastActivity = Date.now();
    if (window.shell) {
        shell.startScreensaverPreview = (type = settings.type, text = settings.text) => start(type, true, text);
    }
    schedule();
};
window.addEventListener("shellUserSwitched", window.initializeScreensaver);
