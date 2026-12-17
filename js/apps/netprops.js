export default {
  _template: null,
  setup: async function () {
    this._template = document.createElement("template");
    this._template.innerHTML = `
        <appcontentholder class="netprops">
            <div style="padding:9px; font-size:13px; height:100%; box-sizing:border-box;">
                <div style="background:#fff; border:1px solid #7f7f7f; padding:8px; margin-bottom:10px;">
                    <div style="display:flex; align-items:center; gap:10px;">
                        <img src="res/icons/connections.png" alt="" style="width:32px; height:32px;">
                        <div>
                            <div style="font-weight:bold;">本地连接</div>
                            <div id="netStatus">正在读取连接状态...</div>
                        </div>
                    </div>
                </div>
                <grouper>
                    <grouperHeading>连接状态</grouperHeading>
                    <div style="margin:6px 0; line-height:1.9;">
                        <div>状态：<span id="netState">-</span></div>
                        <div>连接类型：<span id="netType">-</span></div>
                        <div>速度：<span id="netSpeed">-</span></div>
                        <div>延迟：<span id="netRtt">-</span></div>
                    </div>
                </grouper>
                <div style="margin-top:10px;">状态随浏览器报告的网络变化自动更新。</div>
            </div>
            <btncontainer class="right">
                <winbutton id="close" class="default"><btnopt>关闭</btnopt></winbutton>
            </btncontainer>
        </appcontentholder>
    `;
  },
  start: function () {
    const node = this._template.content.firstElementChild.cloneNode(true),
      hWnd = wm.createNewWindow("netprops", node),
      win = wm._windows[hWnd];
    if (!win) return null;
    wm.setIcon(hWnd, "connections.png");
    wm.setCaption(hWnd, "网络连接");
    wm.setSize(hWnd, 380, 340);
    const hw = window.__rebornHw;
    const update = () => {
      const conn = navigator.connection || null;
      const online = navigator.onLine;
      const set = (id, val) => {
        const el = win.querySelector(id);
        if (el) el.textContent = val;
      };
      set(
        "#netStatus",
        hw ? hw.connectionLabel(conn, online) : online ? "已连接" : "已断开连接",
      );
      set("#netState", online ? "已连接" : "已断开连接");
      set(
        "#netType",
        conn && conn.effectiveType
          ? String(conn.effectiveType).toUpperCase()
          : conn && conn.type
            ? conn.type
            : "本地连接",
      );
      set(
        "#netSpeed",
        conn && conn.downlink ? "约 " + conn.downlink + " Mbps" : "-",
      );
      set("#netRtt", conn && conn.rtt ? "约 " + conn.rtt + " ms" : "-");
    };
    update();
    const conn = navigator.connection || null;
    window.addEventListener("online", update);
    window.addEventListener("offline", update);
    if (conn && conn.addEventListener) conn.addEventListener("change", update);
    win.addEventListener(
      "wm:windowClosed",
      () => {
        window.removeEventListener("online", update);
        window.removeEventListener("offline", update);
        if (conn && conn.removeEventListener)
          conn.removeEventListener("change", update);
      },
      { once: true },
    );
    win.querySelector("#close").onclick = () => wm.closeWindow(hWnd);
    return hWnd;
  },
};
