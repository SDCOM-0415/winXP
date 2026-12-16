!(function () {
  const n = "res/ui/gonnacry/",
    e = `\n        <appcontentholder class="gonnacry-content-wrapper">\n            <img src="${n}background.jpg" alt="background" class="bg">\n            <div class="content">\n                <div class="headline">\n                    GonnaCry Ransomware\n                </div>\n                <div class="main-body-area">\n                    <div class="sidebar">\n                        <img src="${n}fake-virus.png" alt="fake computer virus" class="lock">\n                        <h3>Hurry! <br>Your files will be permanently deleted in:</h3>\n                        <div class="wraptimer"><span id="timer"></span></div>\n                        <img src="${n}fake-virus-prank.png" alt="online computer virus prank" class="sale">\n                        <h3>Please read the instructions</h3>\n                    </div>\n                    <div class="maincont">\n                        <h1>Bad news, your files have been encrypted!</h1>\n                        <div class="description">\n                            <h2>What Happened To This Computer?</h2>\n                            <p><strong>All your personal data, photos, videos, work files, including your operating system have been encrypted and can be accessed again if you pay a ransom. You can't access anything on this machine but this screen.</strong></p>\n                            <p>You have <strong>one hour</strong> to pay the ransom, otherwise you will no longer be able to decrypt them. <strong>Powering off or restarting your computer will also destroy your files.</strong> </p>\n                            <h2>What Can You Do?</h2>\n                            <p>You might be looking for a way to recover your files but don't waste your time. We use an unbreakable encryption so nobody can restore your files without a decryption key. </p>\n                            <p>You can purchase your key using one of the payment methods listed below. You will get a code to paste in the input field and click <strong>Decrypt</strong>. After this you should be restored in a couple of minutes.</p>\n                            <h2>Is This Legal?</h2>\n                            <p>Someone who has access to this computer has recently installed one of our free applications and agreed for the files to be encrypted by accepting the terms and conditions. This procedure is absolutely legal, we are a certified and awarded company specialized in computer viruses and digital identity theft. We will send you an invoice for your payment.</p>\n                            <h2>How Do You Pay?</h2>\n                            <p>We offer many payment methods to make the transaction smooth and easy to make you a satisfied but not a returning customer: </p>\n                            <ol>\n                                <li>Send <strong>$399 + Tax</strong> worth of <strong>Monopoly Money</strong> to this address: <br>    KimJongUngKong </li>\n                                <li>Send the fee with <strong>PayDude</strong>: <br>    kimjongkong@gonnacry</li>\n                                <li>We now accept <strong>kidneys</strong>! <br>Call now to request kidney transplant: +1 804 TAKE MY KIDNEY</li>\n                            </ol>\n                        </div>\n                        <div class="payment">\n                            <div class="steps">\n                                Send $399 <strong>⇒</strong> Get a key <strong>⇒</strong> Paste your key below <strong>⇒</strong> Click Decrypt\n                            </div>\n                            <div class="input">\n                                Your key: <span id="inputmezo"><img src="${n}cursor.gif" alt="cursor"></span> <span id="decrypt">Decrypt</span>\n                            </div>\n                            <div class="methods">\n                                 <img src="${n}fake-hacked-computer.png" alt="fake hacked computer"> <img src="${n}files-encrypted-prank.png" alt="files encrypted online prank"> <img src="${n}pay-with-kidneys.png" alt="pay with your kidney">\n                            </div>\n                        </div>\n                    </div>\n                </div>\n                <div class="clearboth"></div>\n                <div id="support">\n                    <span>Having troubles paying?<br>I'm here to help.</span>\n                    <img src="${n}support.png" alt="support online">\n                </div>\n            </div>\n        </appcontentholder>\n    `;
  let t = null,
    o = null;
  registerApp({
    _template: null,
    setup: async function () {
      if (
        ((this._template = document.createElement("template")),
        (this._template.innerHTML = e),
        !document.getElementById("gonnacryVirusCSS"))
      ) {
        var n = document.createElement("link");
        ((n.id = "gonnacryVirusCSS"),
          (n.rel = "stylesheet"),
          (n.type = "text/css"),
          (n.href = "css/gonnacry.css?v=3.2.4"),
          document.head.appendChild(n));
      }
    },
    start: function () {
      var n = this._template.content.firstElementChild.cloneNode(!0),
        e = wm.createNewWindow("gonnacryVirusWindow", n),
        s = wm._windows[e];
      return (
        (o = new Audio("res/audio/buzzer.mp3")),
        o.play().catch((n) => {}),
        wm.removeIcon(e),
        wm.setCaption(e, "CRITICAL SYSTEM FAILURE - IMMEDIATE ACTION REQUIRED"),
        wm.setSize(e, "fullscreen"),
        wm.setDialog(e),
        s && s.classList && s.classList.add("gonnacry-virus-frame"),
        (function (n) {
          const e = n.querySelector("#timer"),
            o = n.querySelector("#decrypt");
          (o &&
            o.addEventListener("click", function () {
              ((o.textContent = "PROCESSING..."),
                (o.disabled = !0),
                setTimeout(function () {
                  window.shell && "function" == typeof window.shell.reboot
                    ? window.shell.reboot()
                    : window.location.reload();
                }, 750));
            }),
            e &&
              ((e.innerHTML = "59:59"),
              (function (e) {
                t && clearInterval(t);
                let o = e.innerHTML.split(/[:]+/),
                  s = parseInt(o[0], 10),
                  r = parseInt(o[1], 10);
                ((isNaN(s) || isNaN(r)) &&
                  ((s = 59), (r = 59), (e.innerHTML = "59:59")),
                  (t = setInterval(() => {
                    if (!document.body.contains(e))
                      return (clearInterval(t), void (t = null));
                    if (((r -= 1), r < 0 && ((r = 59), (s -= 1)), s < 0)) {
                      e.innerHTML = "00:00";
                      const o = n.querySelector("#decrypt");
                      if (o) {
                        ((o.textContent = "TOO LATE!"),
                          (o.style.backgroundColor = "rgba(128,128,128,0.7)"),
                          (o.style.color = "rgba(200,200,200,0.7)"),
                          (o.style.cursor = "not-allowed"),
                          (o.style.boxShadow = "none"),
                          (o.disabled = !0));
                        const n = o.cloneNode(!0);
                        (o.parentNode.replaceChild(n, o),
                          n.addEventListener("click", function () {
                            (alert(
                              "Time's up! Attempting to recover system anyway...",
                            ),
                              (n.textContent = "RECOVERY FAILED..."),
                              (n.disabled = !0),
                              setTimeout(function () {
                                window.shell &&
                                "function" == typeof window.shell.reboot
                                  ? window.shell.reboot()
                                  : window.location.reload();
                              }, 1e3));
                          }));
                      }
                      return (clearInterval(t), void (t = null));
                    }
                    let o = s < 10 ? "0" + s : s,
                      i = r < 10 ? "0" + r : r;
                    e.innerHTML = o + ":" + i;
                  }, 1e3)));
              })(e)));
        })(n),
        s.addEventListener(
          "wm:windowClosed",
          () => {
            this.stop();
          },
          { once: !0 },
        ),
        e
      );
    },
    stop: function () {
      (t && (clearInterval(t), (t = null)),
        o && (o.pause(), (o.src = ""), (o = null)));
    },
  });
})();
