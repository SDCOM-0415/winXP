export default {
    _template: null,
    setup: async function() {
        this._template = document.createElement("template"), this._template.innerHTML = '\n        <appcontentholder class="sndvol32">\n            <appnavigation>\n                <ul class="appmenus">\n                    <li>选项</li>\n                    <li>帮助</li>\n                </ul>\n            </appnavigation>\n            <volcontents>\n            </volcontents>\n            <statusbar>Creative SoundBlaster PCI</statusbar>\n        </appcontentholder>\n    '
    },
    start: function() {
        var n = this._template.content.firstElementChild.cloneNode(!0),
            t = wm.createNewWindow("sndvol32_app", n),
            e = wm._windows[t];
        e.classList.add("noresize"), wm.setIcon(t, "sndvol.png"), wm.setCaption(t, "音量控制");
        const o = e.querySelector("volcontents"),
            l = function(n) {
                let t = n.target.id.substr(7),
                    e = n.target.value;
                const o = document.querySelector(`#${t}`);
                o && (o.volume = e / 100), "slider-sound_system" == n.target.id && playSystemSound("ding")
            },
            s = function(n) {
                let t = n.target.getAttribute("for");
                "WINCHECKBOX" == n.target.tagName && (t = n.target.parentElement.getAttribute("for"));
                const e = document.querySelector(`#${t}`);
                e && (e.muted = !e.muted)
            },
            a = function(n) {
                const t = e.querySelector(`#slider-${n.id}`);
                t && (t.value = 100 * n.volume);
                const o = e.querySelector(`label[for="${n.id}"]`);
                if (o) {
                    const t = o.querySelector("input");
                    t && (t.checked = n.muted)
                }
            },
            c = document.getElementById("sound_system");
        let i = [...(wm._desktop || document).querySelectorAll("audio")];
        i.includes(c) || i.unshift(c);
        // 窗口宽度随音量列数走 (每列约 118px), 只有系统音量时不再留大片空白; 列多时上限内横向滚动。
        wm.setSize(t, Math.min(640, Math.max(215, i.length * 118 + 12)), 269);
        for (const n of i) {
            const t = document.createElement("volentry");
            t.innerHTML = '\n        <form>\n            <span class="name">音量</span>\n            <span>音量：</span>\n            <input type="range" class="vertical segmented" orient="vertical"></input>\n            <li><label for="mute">静音<input id="mute" type="checkbox"><wincheckbox></wincheckbox></label></li>\n        </form>\n    ', t.querySelector(".name").textContent = ({System: "系统"})[n.getAttribute("friendlyname")] || n.getAttribute("friendlyname");
            const e = t.querySelector(".vertical");
            e.id = "slider-" + n.id, t.querySelector("#mute").id = n.id, t.querySelector("label").setAttribute("for", n.id), t.querySelector("label").addEventListener("click", s), a(n), n.addEventListener("volumechange", () => a(n)), e.addEventListener("input", l), o.appendChild(t)
        }
        return t
    }
};