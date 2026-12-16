registerApp({
  _template: null,
  setup: async function () {
    ((this._template = document.createElement("template")),
      (this._template.innerHTML =
        '\n        <appcontentholder class="genius-virus" style="padding: 0; overflow: hidden;">\n            <img src="res/anim/genius.gif" alt="You are an idiot" style="width: 100%; height: 100%; object-fit: fill;">\n        </appcontentholder>\n    '));
  },
  start: function () {
    const e = this._template.content.firstElementChild.cloneNode(!0),
      t = wm.createNewWindow("genius", e),
      n = wm._windows[t];
    (wm.removeIcon(t),
      wm.setCaption(t, ""),
      wm.setSize(t, 492, 360),
      wm.setDialog(t),
      wm.setNoResize(t),
      n.classList.add("noclose"));
    const s = new Audio("res/audio/genius.mp3");
    let i;
    ((s.loop = !0), s.play().catch((e) => {}));
    const l = setTimeout(() => {
      (clearInterval(i),
        (s.loop = !1),
        s.pause(),
        shell.showBSOD({
          file: "win32k.sys",
          message: "PAGE_FAULT_IN_NONPAGED_AREA",
          code: "0x00000050",
        }));
    }, 3e4);
    i = setInterval(() => {
      document.getElementById(t) &&
        apps.load("repl").then((e) => {
          e && e.start();
        });
    }, 750);
    const o = setInterval(() => {
      if (!document.getElementById(t)) return;
      const e = wm._desktop.getBoundingClientRect(),
        s = Math.random() * (e.height - 360),
        i = Math.random() * (e.width - 492);
      ((n.style.transition = "top 0.2s linear, left 0.2s linear"),
        (n.style.top = `${s}px`),
        (n.style.left = `${i}px`));
    }, 800);
    return (
      n.addEventListener(
        "wm:windowClosed",
        () => {
          (clearInterval(i),
            clearInterval(o),
            clearTimeout(l),
            s.pause(),
            (s.src = ""));
        },
        { once: !0 },
      ),
      t
    );
  },
});
