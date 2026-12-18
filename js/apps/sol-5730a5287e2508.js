export default {
    _template: null,
    setup: async function() {
        this._template = document.createElement("template"), this._template.innerHTML = `\n        <appcontentholder class="solitaire">\n            <iframecontents>\n                <iframe class="embeddedAppFrame" name="solitaire" src="res/sites/solitaire/index.html?v=${window.CURRENT_APP_VERSION}">\n                </iframe>\n            </iframecontents>\n        </appcontentholder>\n    `
    },
    start: function() {
        const holder = this._template.content.firstElementChild.cloneNode(true);
        const frame = holder.querySelector('iframe[name="solitaire"]');
        const id = wm.createNewWindow("solitaire", holder);
        const onExit = event => {
            if (event.origin !== window.location.origin || !frame.isConnected ||
                !event.source || event.source !== frame.contentWindow) return;
            if (event.data?.action === "solitaire-exit") wm.closeWindow(id);
        };
        window.addEventListener("message", onExit);
        wm._windows[id].addEventListener("wm:windowClosed", () => {
            window.removeEventListener("message", onExit);
        }, { once: true });
        wm.setIcon(id, "solitaire.png");
        wm.setCaption(id, "纸牌");
        wm.setSize(id, "800", "600");
        wm.focusWindow(id);
        return id;
    }
};