export default {
    _template: null,
    _hWnd: null,
    setup: async function() {
        this._template = document.createElement("template"), this._template.innerHTML = `\n        <appcontentholder class="helpsupport">\n            <appnavigation>\n                <ul class="navbuttons">\n                    <li id="go-previous"><img src="res/ui/nav/back.png">后退 <pointer>▼</pointer></li>\n                    <li id="go-next"><img src="res/ui/nav/forward.png"> <pointer>▼</pointer></li>\n                    <li id="go-home"><img src="res/ui/nav/home.png"></li>\n                    <li class="divider"></li>\n                    <li id="favorites-btn" class="disabled"><img src="res/ui/nav/favorites.png">收藏夹</li>\n                </ul>\n            </appnavigation>\n            <iframe id="helpcontent" src="res/sites/helpUI/index.html?v=${window.CURRENT_APP_VERSION}">\n            </iframe>\n        </appcontentholder>\n    `
    },
    start: function(i = {}) {
        var e = this._template.content.firstElementChild.cloneNode(!0);
        this._hWnd = wm.createNewWindow("help", e);
        var n = wm._windows[this._hWnd];
        wm.setIcon(this._hWnd, "help.png"), wm.setCaption(this._hWnd, "帮助和支持中心"), wm.setSize(this._hWnd, 800, 550), wm.setIFrameApp(this._hWnd);
        const t = n.querySelector("#helpcontent"),
            s = n.querySelector("#go-previous"),
            l = n.querySelector("#go-next"),
            a = n.querySelector("#go-home");
        return t.addEventListener("load", () => {
            const i = t.contentWindow.history.length > 1 && null !== t.contentWindow.history.state;
            s.classList.toggle("disabled", !i), l.classList.toggle("disabled", !0)
        }), s.addEventListener("click", () => {
            s.classList.contains("disabled") || t.contentWindow.history.back()
        }), l.addEventListener("click", () => {
            l.classList.contains("disabled") || t.contentWindow.history.forward()
        }), a.addEventListener("click", () => {
            t.src = `res/sites/helpUI/index.html?v=${window.CURRENT_APP_VERSION}`
        }), i && "updates" === i.page && (t.src = `res/sites/helpUI/updates.html?v=${window.CURRENT_APP_VERSION}`), this._hWnd
    }
};