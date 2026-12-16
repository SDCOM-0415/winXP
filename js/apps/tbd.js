registerApp({
    _template: null,
    setup: async function() {
        this._template = document.createElement("template"), this._template.innerHTML = '\n        <appcontentholder class="under-development-dialog" style="padding: 15px; display: flex; flex-direction: column;">\n            <div style="display: flex; gap: 15px; align-items: flex-start; margin-bottom: 20px;">\n                <img src="res/icons/info.png" style="width: 32px; height: 32px; flex-shrink: 0;">\n                <div style="line-height: 1.4; color: black;">\n                    <p style="margin: 0 0 10px 0;">This feature is currently under development and might be available in a future update!</p>\n                    <ul style="margin: 0 0 10px 18px; padding: 0; list-style-type: disc;">\n                        <li>Got an idea for an app/feature?</li>\n                        <li>Found a bug?</li>\n                        <li>Give us some feedback?</li>\n                    </ul>\n                    <p style="margin: 0;">Join our Discord to stay up to date with the latest news and updates about Reborn XP!</p>\n                </div>\n            </div>\n            <btncontainer style="text-align: right; margin-top: auto;">\n                <winbutton id="ud-ok" class="default" style="min-width: 75px;"><btnopt>OK</btnopt></winbutton>\n                <winbutton id="ud-discord" style="min-width: 90px;"><btnopt>Join Discord</btnopt></winbutton>\n            </btncontainer>\n        </appcontentholder>\n    '
    },
    start: function() {
        var t = this._template.content.firstElementChild.cloneNode(!0),
            n = wm.createNewWindow("template", t),
            e = wm._windows[n];
        return wm.removeIcon(n), wm.setCaption(n, "Under Development!"), wm.setSize(n, 360, "auto"), wm.setDialog(n), shell.playSystemSound("alert"), e.querySelector("#ud-ok").onclick = () => {
            wm.closeWindow(n)
        }, e.querySelector("#ud-discord").onclick = () => {
            window.open("https://discord.gg/9dFx9kKQS6", "_blank")
        }, n
    }
});