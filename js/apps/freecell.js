export default {
  _template: null,
  setup: async function () {
    ((this._template = document.createElement("template")),
      (this._template.innerHTML =
        `\n        <appcontentholder class="freecell">\n            <iframecontents>\n                <iframe class="embeddedAppFrame" name="freecell" src="res/sites/freecell/index.html?v=${window.CURRENT_APP_VERSION}">\n                </iframe>\n            </iframecontents>\n        </appcontentholder>\n    `));
  },
  start: function () {
    var e = this._template.content.firstElementChild.cloneNode(!0),
      n = wm.createNewWindow("freecell", e);
    return (
      wm.setIcon(n, "freecell.png"),
      wm.setCaption(n, "空当接龙"),
      wm.setSize(n, "800", "600"),
      wm.focusWindow(n),
      n
    );
  },
};
