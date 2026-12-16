!(function () {
  let n,
    t,
    e = !1;
  registerApp({
    _template: null,
    setup: async function () {},
    start: function () {
      if (e) return null;
      ((e = !0),
        (t = new Audio("res/audio/buzzer.mp3")),
        t.play().catch((n) => {}));
      const o = document.querySelector("scene_holder"),
        r = document.createElement("div");
      ((r.id = "fakeformat-scene"),
        (r.style.cssText =
          "\n                position: absolute; top: 0; left: 0; width: 100%; height: 100%; z-index: 9999998;\n                background-color: #000000; color: #ffffff;\n                font-family: 'vga8x14', 'Courier New', monospace; font-size: 24px;\n                line-height: 1.2; padding: 30px; box-sizing: border-box; overflow-y: auto;\n                cursor: none;\n            "),
        (r.innerHTML =
          '\n        <style>\n            @keyframes blink_formatter {\n                from, to { background-color: transparent; }\n                50% { background-color: #ffffff; }\n            }\n        </style>\n        <div id="formatter-content" style="text-align: left;"></div>\n    '),
        o.appendChild(r));
      const i = r.querySelector("#formatter-content");
      return (
        (i.innerHTML =
          "Microsoft Windows [Version 5.1.2600]<br>(C) Copyright 1985-2001 Microsoft Corp.<br><br>C:\\>format c:\n\n<br><br>WARNING, ALL DATA ON NON-REMOVABLE DISK\nDRIVE C: WILL BE LOST!\nProceed with Format (Y/N)? Y\n\n"),
        setTimeout(() => {
          let t = 0;
          const e = document.createElement("div");
          e.style.cssText =
            "margin: 5px 0; font-size: 20px; letter-spacing: -2px;";
          const o = document.createTextNode("0% complete");
          (i.appendChild(e),
            i.appendChild(o),
            (n = setInterval(() => {
              ((t += Math.floor(4 * Math.random()) + 1),
                t > 100 && (t = 100),
                (o.textContent = `\n${t}% complete`));
              const r = Math.floor((t / 100) * 20),
                i = "█".repeat(r) + "░".repeat(20 - r);
              ((e.textContent = `[${i}]`),
                t >= 100 &&
                  (clearInterval(n),
                  setTimeout(() => {
                    window.shell && window.shell.reboot();
                  }, 2e3)));
            }, 400)));
        }, 2500),
        {
          cleanup: () => {
            ((e = !1),
              clearInterval(n),
              t && (t.pause(), (t.src = ""), (t = null)),
              r && r.parentElement && r.remove());
          },
        }
      );
    },
  });
})();
