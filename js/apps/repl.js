registerApp({
  _template: null,
  setup: async function () {
    ((this._template = document.createElement("template")),
      (this._template.innerHTML =
        '\n        <appcontentholder class="repl">\n            <img class="dialogicon" src="res/icons/error.png">\n            <span>Uncontained replication in process.</span>\n            <center>\n                <winbutton class="default" tabindex="0"><btnopt>OK</btnopt></winbutton>\n            </center>\n        </appcontentholder>\n    '));
  },
  start: function () {
    var n = this._template.content.firstElementChild.cloneNode(!0),
      t = wm.createNewWindow("repl", n),
      e = wm._windows[t];
    (wm.removeIcon(t),
      wm.setCaption(t, "System Fault"),
      wm.setSize(t, 250, 80),
      wm.setDialog(t),
      window.playSystemSound("error"));
    let o = wm._desktop.getBoundingClientRect(),
      r = o.width - 250,
      a = o.height - 80,
      i = Math.floor(Math.random() * r),
      p = Math.floor(Math.random() * a);
    function s() {
      for (let n = 0; n < 2; n++)
        apps.load("repl").then((n) => {
          n.start();
        });
      window.wm.closeWindow(t);
    }
    ((e.style.left = `${i}px`), (e.style.top = `${p}px`));
    let c = e.querySelector("winbutton");
    return (
      c.setAttribute("tabindex", "0"),
      c.addEventListener("click", s),
      c.focus(),
      c.addEventListener("keydown", function (n) {
        "Enter" === n.key && (n.preventDefault(), s());
      }),
      t
    );
  },
});
