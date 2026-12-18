export default {
  _template: null,
  setup: async function () {
    ((this._template = document.createElement("template")),
      (this._template.innerHTML =
        `\n        <appcontentholder class="spider">\n            <iframecontents>\n                <iframe class="embeddedAppFrame" name="spider" src="res/sites/spider/index.html?v=${window.CURRENT_APP_VERSION}">\n                </iframe>\n            </iframecontents>\n        </appcontentholder>\n    `));
  },
  start: function () {
    var e = this._template.content.firstElementChild.cloneNode(!0),
      n = wm.createNewWindow("spider", e);
    return (
      wm._windows[n],
      wm.setIcon(n, "spider.png"),
      wm.setCaption(n, "蜘蛛纸牌"),
      wm.setSize(n, "800", "600"),
      wm.focusWindow(n),
      n
    );
  },
};
