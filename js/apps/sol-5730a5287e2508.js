registerApp({
    _template: null,
    setup: async function() {
        this._template = document.createElement("template"), this._template.innerHTML = '\n        <appcontentholder class="solitaire">\n            <iframecontents>\n                <iframe class="embeddedAppFrame" name="solitaire" src="https://98.js.org/programs/js-solitaire/">\n                </iframe>\n            </iframecontents>\n        </appcontentholder>\n    '
    },
    start: function() {
        var t = this._template.content.firstElementChild.cloneNode(!0),
            e = wm.createNewWindow("solitaire", t);
        return wm._windows[e], wm.setIcon(e, "solitaire.png"), wm.setCaption(e, "Solitaire"), wm.setSize(e, "800", "600"), wm.focusWindow(e), e
    }
});