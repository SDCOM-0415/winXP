const e = {
    winxp: {
        name: "Windows XP",
        type: "internal-image",
        path: "res/ui/screensave.png"
    },
    "3d-pipes": {
        name: "三维管道",
        type: "iframe",
        path: "res/screensavers/pipes/index.html"
    },
    "3d-text": {
        name: "三维文字",
        type: "iframe",
        path: "res/screensavers/3dtext/index.html"
    },
    starfield: {
        name: "星空",
        type: "iframe",
        path: "res/screensavers/starfield/index.html"
    },
    blank: {
        name: "空白",
        type: "blank",
        path: null
    }
};
let n = Date.now(),
    t = null,
    o = null,
    r = !1,
    a = null,
    i = null;

function c() {
    n = Date.now(), o && f(), l()
}

function s() {
    const e = window.shell ?._currentUser || "default",
        n = {
            delay: parseInt(localStorage.getItem(`user_${e}.screensaverDelay`) || "600000", 10),
            onresume: "true" === localStorage.getItem(`user_${e}.screensaverOnResumeLogon`),
            type: localStorage.getItem(`user_${e}.screensaverType`) || "winxp",
            disabled: "none" === localStorage.getItem(`user_${e}.screensaverType`)
        };
    return (isNaN(n.delay) || n.delay < 5e3) && (n.delay = 6e5), n
}

function l() {
    const e = s();
    e.disabled ? clearTimeout(t) : (clearTimeout(t), t = setTimeout(d, e.delay))
}

function u() {
    const e = document.querySelectorAll("video, audio");
    for (const n of e)
        if (!n.paused && !n.ended && n.currentTime > 0) return !0;
    return !1
}

function d() {
    const e = s();
    if (!e.disabled && !o) return u() ? (n = Date.now(), void l()) : void(Date.now() - n >= e.delay && p(e.type, !1))
}

function p(n, i) {
    if (o) return;
    r = i;
    const c = e[n] || e.blank,
        l = document.querySelector("scene_holder");
    if (!l) return;
    let u;
    if (o = document.createElement("div"), o.id = "screensaver-active-container", o.style.cssText = "position:absolute; top:0; left:0; width:100%; height:100%; z-index:9999998; background:black;", "iframe" === c.type) {
        u = document.createElement("iframe");
        let e = c.path;
        s();
        let t = {
            hideUI: !0
        };
        if ("3d-text" === n) {
            const e = window.shell ?._currentUser || "default",
                n = localStorage.getItem(`user_${e}.screensaver.3d-text.settings`);
            if (n) try {
                const e = JSON.parse(n);
                t = { ...t,
                    ...e
                }
            } catch (e) {}
        }
        e += `#${encodeURIComponent(JSON.stringify(t))}`, u.src = e, u.style.cssText = "width:100%; height:100%; border:none;", o.appendChild(u)
    } else if ("internal-image" === c.type) {
        u = document.createElement("div"), u.style.cssText = "width:100%; height:100%; background:black; overflow:hidden;";
        const e = document.createElement("img");
        e.src = c.path, e.style.position = "absolute", u.appendChild(e),
            function(e) {
                const n = () => {
                    if (!e || !e.closest("#screensaver-active-container")) return clearInterval(a), void(a = null);
                    const n = e.parentElement.parentElement.getBoundingClientRect(),
                        t = n.width - 275,
                        o = n.height - 174,
                        r = Math.max(0, Math.floor(Math.random() * t)),
                        i = Math.max(0, Math.floor(Math.random() * o));
                    e.style.left = `${r}px`, e.style.top = `${i}px`
                };
                e.style.transition = "none", n(), a && clearInterval(a), a = setInterval(n, 5e3)
            }(e), o.appendChild(u)
    }
    const d = document.createElement("div");
    d.style.cssText = "position:absolute; top:0; left:0; width:100%; height:100%; z-index:1; background:transparent; cursor:none;", o.appendChild(d), l.appendChild(o), clearTimeout(t)
}

function f() {
    if (!o) return;
    a && (clearInterval(a), a = null);
    const e = s();
    o.parentElement && o.remove(), o = null, e.onresume && !r && window.shell && shell.switchLogon(!1), r = !1, l()
}
window.shell && (window.shell.startScreensaverPreview = function() {
    o && f();
    const e = document.querySelector("app.desk-cpl");
    let n = s().type;
    if (e) {
        const t = e.querySelector("#selectScreensaver");
        t && (n = t.value)
    }
    n && "none" !== n && setTimeout(() => p(n, !0), 50)
}), window.initializeScreensaver = function() {
    const e = document.querySelector("scene_holder");
    e && (e.removeEventListener("pointermove", c), e.removeEventListener("keydown", c), e.removeEventListener("click", c), e.addEventListener("pointermove", c, {
        capture: !0
    }), e.addEventListener("keydown", c, {
        capture: !0
    }), e.addEventListener("click", c, {
        capture: !0
    }), i && clearInterval(i), i = setInterval(() => {
        u() && (n = Date.now())
    }, 5e3), l())
};