export default {
  _template: null,
  setup: async function () {
    ((this._template = document.createElement("template")),
      (this._template.innerHTML =
        `\n        <appcontentholder class="hearts">\n            <iframecontents>\n                <iframe class="embeddedAppFrame" name="hearts" src="res/sites/hearts/index.html?v=${window.CURRENT_APP_VERSION}">\n                </iframe>\n            </iframecontents>\n        </appcontentholder>\n    `));
  },
  start: function () {
    var e = this._template.content.firstElementChild.cloneNode(!0),
      n = wm.createNewWindow("hearts", e);
    return (
      wm.setIcon(n, "hearts.png"),
      wm.setCaption(n, "红心大战"),
      wm.setSize(n, "800", "600"),
      wm.focusWindow(n),
      n
    );
  },
};
