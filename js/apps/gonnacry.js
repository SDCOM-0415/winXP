export default (function () {
  const n = "res/ui/gonnacry/",
    e = `\n        <appcontentholder class="gonnacry-content-wrapper">\n            <img src="${n}background.jpg" alt="背景" class="bg">\n            <div class="content">\n                <div class="headline">\n                    GonnaCry 勒索软件\n                </div>\n                <div class="main-body-area">\n                    <div class="sidebar">\n                        <img src="${n}fake-virus.png" alt="假电脑病毒" class="lock">\n                        <h3>快点！<br>您的文件将在以下时间后被永久删除：</h3>\n                        <div class="wraptimer"><span id="timer"></span></div>\n                        <img src="${n}fake-virus-prank.png" alt="在线电脑病毒恶作剧" class="sale">\n                        <h3>请阅读说明</h3>\n                    </div>\n                    <div class="maincont">\n                        <h1>坏消息，您的文件已被加密！</h1>\n                        <div class="description">\n                            <h2>这台计算机发生了什么？</h2>\n                            <p><strong>您的所有个人数据、照片、视频、工作文件，包括操作系统都已被加密，支付赎金后才能再次访问。除了这个屏幕，您无法访问这台机器上的任何内容。</strong></p>\n                            <p>您有<strong>一小时</strong>时间支付赎金，否则将再也无法解密。<strong>关闭或重新启动计算机也会销毁您的文件。</strong> </p>\n                            <h2>您能做什么？</h2>\n                            <p>您可能想寻找恢复文件的方法，但不要浪费时间。我们使用的是牢不可破的加密，没有解密密钥，任何人都无法恢复您的文件。 </p>\n                            <p>您可以使用下面列出的任一付款方式购买密钥。您将得到一个代码，将其粘贴到输入框中并单击<strong>解密</strong>。之后，几分钟内即可恢复。</p>\n                            <h2>这合法吗？</h2>\n                            <p>最近，有人使用这台计算机安装了我们的免费应用之一，并通过接受条款和条件同意加密文件。此程序完全合法，我们是一家获得认证和奖项的公司，专门从事电脑病毒和数字身份盗窃。我们会为您开具付款发票。</p>\n                            <h2>如何付款？</h2>\n                            <p>我们提供多种付款方式，让交易顺畅轻松，让您成为满意但不会再来的客户： </p>\n                            <ol>\n                                <li>将价值 <strong>$399 + 税</strong>的<strong>大富翁游戏币</strong>发送到此地址： <br>    KimJongUngKong </li>\n                                <li>使用 <strong>PayDude</strong> 发送费用： <br>    kimjongkong@gonnacry</li>\n                                <li>我们现在接受<strong>肾脏</strong>！<br>立即致电申请肾移植：+1 804 TAKE MY KIDNEY</li>\n                            </ol>\n                        </div>\n                        <div class="payment">\n                            <div class="steps">\n                                发送 $399 <strong>⇒</strong> 获取密钥 <strong>⇒</strong> 在下方粘贴密钥 <strong>⇒</strong> 单击解密\n                            </div>\n                            <div class="input">\n                                您的密钥：<span id="inputmezo"><img src="${n}cursor.gif" alt="光标"></span> <span id="decrypt">解密</span>\n                            </div>\n                            <div class="methods">\n                                 <img src="${n}fake-hacked-computer.png" alt="假被黑计算机"> <img src="${n}files-encrypted-prank.png" alt="文件被加密在线恶作剧"> <img src="${n}pay-with-kidneys.png" alt="用您的肾脏付款">\n                            </div>\n                        </div>\n                    </div>\n                </div>\n                <div class="clearboth"></div>\n                <div id="support">\n                    <span>付款遇到困难？<br>我来帮您。</span>\n                    <img src="${n}support.png" alt="在线支持">\n                </div>\n            </div>\n        </appcontentholder>\n    `;
  let t = null,
    o = null;
  return {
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
          (n.href = "css/gonnacry.css?v=3.2.38"),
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
        wm.setCaption(e, "严重系统故障 - 需要立即采取行动"),
        wm.setSize(e, "fullscreen"),
        wm.setDialog(e),
        s && s.classList && s.classList.add("gonnacry-virus-frame"),
        (function (n) {
          const e = n.querySelector("#timer"),
            o = n.querySelector("#decrypt");
          (o &&
            o.addEventListener("click", function () {
              ((o.textContent = "正在处理..."),
                (o.disabled = !0),
                setTimeout(function () {
                  window.shell && "function" == typeof window.shell.reboot
                    ? window.shell.reboot({ immediate: true })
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
                        ((o.textContent = "太晚了！"),
                          (o.style.backgroundColor = "rgba(128,128,128,0.7)"),
                          (o.style.color = "rgba(200,200,200,0.7)"),
                          (o.style.cursor = "not-allowed"),
                          (o.style.boxShadow = "none"),
                          (o.disabled = !0));
                        const n = o.cloneNode(!0);
                        (o.parentNode.replaceChild(n, o),
                          n.addEventListener("click", function () {
                            (xpAlert("时间到了！仍尝试恢复系统...", "Windows XP", "warning"),
                              (n.textContent = "恢复失败..."),
                              (n.disabled = !0),
                              setTimeout(function () {
                                window.shell &&
                                "function" == typeof window.shell.reboot
                                  ? window.shell.reboot({ immediate: true })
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
  };
})();
