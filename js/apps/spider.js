registerApp({
  _template: null,
  setup: async function () {
    ((this._template = document.createElement("template")),
      (this._template.innerHTML =
        '\n        <appcontentholder class="spider">\n            <iframecontents>\n                <iframe class="embeddedAppFrame" name="spider" src="res/sites/spider/index.html?v=3.2.7">\n                </iframe>\n            </iframecontents>\n        </appcontentholder>\n    '));
  },
  start: function () {
    var e = this._template.content.firstElementChild.cloneNode(!0),
      n = wm.createNewWindow("spider", e);
    return (
      wm._windows[n],
      wm.setIcon(n, "spider.png"),
      wm.setCaption(n, "Spider Solitaire"),
      wm.setSize(n, "800", "600"),
      wm.focusWindow(n),
      n
    );
  },
});
