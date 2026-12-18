const images = "res/ui/gonnacry/";
const template = `
  <appcontentholder class="gonnacry-content-wrapper" role="dialog" aria-labelledby="gonnacry-title">
    <img src="${images}background.jpg" alt="" class="bg">
    <div class="content">
      <div class="headline">
        <span id="gonnacry-title">GonnaCry 勒索软件模拟演示</span>
        <button type="button" class="exit-demo">退出 (Esc)</button>
      </div>
      <div class="main-body-area">
        <div class="sidebar">
          <img src="${images}fake-virus.png" alt="挂锁" class="lock">
          <h3>快点！<br>本次演示将在以下时间后结束：</h3>
          <div class="wraptimer"><span id="timer" role="timer">59:59</span></div>
          <img src="${images}fake-virus-prank.png" alt="恶搞特价标签" class="sale">
          <div id="support">
            <span>想退出演示？<br>按 Esc 即可。</span>
            <img src="${images}support.png" alt="">
          </div>
        </div>
        <div class="maincont">
          <h1>坏消息，您的文件已被「加密」！</h1>
          <div class="description">
            <h2>这台计算机发生了什么？</h2>
            <p><strong>好消息：这只是光盘里的一个玩笑。您的文件没有被加密，也不会被删除。</strong></p>
            <p>您刚刚打开了 Wanna Laugh。挂锁、警报声和倒计时都是演示效果。时间一到，您就会回到原来的桌面。</p>
            <h2>您能做什么？</h2>
            <p>不用等到倒计时结束。单击右上角的<strong>退出</strong>或按 <strong>Esc</strong>，就能回到刚才的窗口。</p>
            <h2>如何付款？</h2>
            <p>无需付款。下面的“优惠”和“付款方式”都是道具，连大富翁游戏币也不用花。</p>
          </div>
          <div class="payment">
            <div class="steps">无需密钥 <strong>⇒</strong> 单击模拟解密 <strong>⇒</strong> 返回桌面</div>
            <div class="input">
              模拟密钥：<span id="inputmezo" aria-hidden="true"><img src="${images}cursor.gif" alt=""></span>
              <button type="button" id="decrypt">模拟解密</button>
            </div>
            <div class="methods" aria-hidden="true">
              <img src="${images}fake-hacked-computer.png" alt="">
              <img src="${images}files-encrypted-prank.png" alt="">
              <img src="${images}pay-with-kidneys.png" alt="">
            </div>
          </div>
        </div>
      </div>
    </div>
  </appcontentholder>
`;

export default {
  async setup() {
    this._template = document.createElement("template");
    this._template.innerHTML = template;
    if (!document.getElementById("gonnacryVirusCSS")) {
      const css = document.createElement("link");
      css.id = "gonnacryVirusCSS";
      css.rel = "stylesheet";
      css.href = `css/gonnacry.css?v=${window.CURRENT_APP_VERSION}`;
      document.head.appendChild(css);
    }
  },

  start() {
    const existing = wm._desktop.querySelector("app.gonnacryVirusWindow");
    if (existing) {
      wm.focusWindow(existing.id);
      return existing.id;
    }

    const content = this._template.content.firstElementChild.cloneNode(true);
    const id = wm.createNewWindow("gonnacryVirusWindow", content);
    const frame = wm._windows[id];
    wm.removeIcon(id);
    wm.setCaption(id, "GonnaCry 模拟演示");
    wm.setSize(id, "fullscreen");
    wm.setDialog(id);
    frame.classList.add("gonnacry-virus-frame");

    const buzzer = new Audio("res/audio/buzzer.mp3");
    buzzer.volume = 0.3;
    buzzer.play().catch(() => {});

    // 光盘彩蛋只展示画面。退出时关闭演示窗口，保留原来的桌面和工作进度。
    const exit = () => wm.closeWindow(id);
    const onKey = (event) => {
      if (event.key !== "Escape" || event.isComposing || event.ctrlKey ||
          event.altKey || event.metaKey || event.shiftKey || !wm._desktop.contains(frame)) return;
      event.preventDefault();
      exit();
    };
    const closeButton = content.querySelector(".exit-demo");
    closeButton.addEventListener("click", exit);
    content.querySelector("#decrypt").addEventListener("click", exit);
    window.addEventListener("keydown", onKey);
    closeButton.focus({ preventScroll: true });

    const timer = content.querySelector("#timer");
    const deadline = Date.now() + 3599 * 1000;
    const interval = setInterval(() => {
      if (!frame.isConnected) return cleanup();
      const remaining = Math.ceil((deadline - Date.now()) / 1000);
      if (remaining <= 0) return exit();
      const minutes = String(Math.floor(remaining / 60)).padStart(2, "0");
      const seconds = String(remaining % 60).padStart(2, "0");
      timer.textContent = `${minutes}:${seconds}`;
    }, 1000);
    function cleanup() {
      clearInterval(interval);
      buzzer.pause();
      window.removeEventListener("keydown", onKey);
    }
    frame.addEventListener("wm:windowClosed", cleanup, { once: true });
    return id;
  },
};
