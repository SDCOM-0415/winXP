export default {
    _template: null,
    setup: async function() {
        this._template = document.createElement("template"), this._template.innerHTML = '\n        <appcontentholder class="solitaire">\n            <iframecontents>\n                <iframe class="embeddedAppFrame" name="solitaire" src="res/sites/solitaire/index.html?v=3.2.43">\n                </iframe>\n            </iframecontents>\n        </appcontentholder>\n    '
    },
    start: function() {
        var t = this._template.content.firstElementChild.cloneNode(!0),
            e = wm.createNewWindow("solitaire", t);
        const o = t => {
            t.data && "solitaire-exit" === t.data.action && (window.removeEventListener("message", o), wm.closeWindow(e))
        };
        return window.addEventListener("message", o), wm.setIcon(e, "solitaire.png"), wm.setCaption(e, "纸牌"), wm.setSize(e, "800", "600"), wm.focusWindow(e), e
    }
};