export default {
    _template: null,
    setup: async function() {
        this._template = document.createElement("template"), this._template.innerHTML = '\n        <appcontentholder class="xptour-dialog" style="font-size: 13px; display: flex; flex-direction: column; height: 100%;">\n            \n            \x3c!-- Main content area for the two panes --\x3e\n            <div class="xptour-content-area" style="display: flex; flex-grow: 1; overflow: hidden;">\n                \x3c!-- Left Pane with correct image --\x3e\n                <div class="xptour-left-pane" style="width: 164px; flex-shrink: 0; background-color: #4A608A;">\n                    <img src="res/ui/side.png" alt="Windows XP 徽标" style="width: 100%; height: 100%; object-fit: cover;">\n                </div>\n                \n                <div class="xptour-right-pane" style="padding: 20px 25px; flex-grow: 1; background-color: #fff;">\n                    <h1 style="font-family: \'Tahoma\', sans-serif; font-size: 18px; font-weight: normal; margin: 0 0 15px 0;">欢迎使用 Windows XP 之旅！</h1>\n                    <p style="margin-bottom: 20px;">本之旅有两种形式。您希望使用哪一种？</p>\n                    \n                    <form id="tour-format-form" style="flex-grow: 1;">\n                        <li style="margin-bottom: 10px; list-style:none; height:auto; min-height:16px;">\n                            <label for="tour-animated" style="display: flex; align-items: start;">\n                                <input type="radio" name="tourFormat" id="tour-animated" value="animated" checked>\n                                <winradio></winradio>\n                                <span style="margin-left: 8px;">播放带文字、动画、音乐和语音解说的动画之旅。</span>\n                            </label>\n                        </li>\n                        <li style="list-style:none; height:auto; min-height:16px;">\n                            <label for="tour-html" style="display: flex; align-items: start;">\n                                <input type="radio" name="tourFormat" id="tour-html" value="html">\n                                <winradio></winradio>\n                                <span style="margin-left: 8px;">播放只有文字和图片的非动画之旅。</span>\n                            </label>\n                        </li>\n                    </form>\n                </div>\n            </div>\n\n            <div class="xptour-footer" style="padding: 10px; border-top: 1px solid #ccc; text-align: right; flex-shrink: 0;">\n                <winbutton id="tour-back-btn" class="disabled" style="min-width: 75px; margin-right: 5px;"><btnopt>< 上一步(B)</btnopt></winbutton>\n                <winbutton id="tour-next-btn" class="default" style="min-width: 75px; margin-right: 5px;"><btnopt>下一步(N) ></btnopt></winbutton>\n                <winbutton id="tour-cancel-btn" style="min-width: 75px;"><btnopt>取消</btnopt></winbutton>\n            </div>\n        </appcontentholder>\n    '
    },
    start: function() {
        var t = this._template.content.firstElementChild.cloneNode(!0),
            n = wm.createNewWindow("xptour-chooser", t),
            e = wm._windows[n];
        wm.setIcon(n, "xptour.png"), wm.setCaption(n, "Windows XP 之旅"), wm.setSize(n, 500, 350), e.querySelectorAll("form label").forEach(t => {
            t.addEventListener("click", n => {
                const e = document.getElementById(t.getAttribute("for"));
                e && (e.checked = !0)
            })
        });
        const o = e.querySelector("#tour-next-btn"),
            i = e.querySelector("#tour-cancel-btn");
        return o.onclick = () => {
            const t = e.querySelector('input[name="tourFormat"]:checked').value;
            if (wm.closeWindow(n), "animated" === t) {
                const t = document.createElement("div");
                t.innerHTML = `\n        <appcontentholder class="xptour-animated-player">\n            <iframe src="res/sites/mmTour/index.html?v=${window.CURRENT_APP_VERSION}" style="width: 100%; height: 100%; border: none;"></iframe>\n        </appcontentholder>\n    `;
                const n = wm.createNewWindow("xptour-animated", t.firstElementChild),
                    e = wm._windows[n];
                wm.setIcon(n, "xptour.png"), wm.setCaption(n, "Windows XP 之旅 - 动画版"), wm.setSize(n, "fullscreen"), e && e.classList.add("xptour-animated-fullscreen");
                const frame = e.querySelector("iframe");
                const onFinish = event => {
                    if (event.origin !== window.location.origin || !frame.isConnected ||
                        !event.source || event.source !== frame.contentWindow) return;
                    if (event.data?.action === "xptour_finished") wm.closeWindow(n);
                };
                window.addEventListener("message", onFinish);
                e.addEventListener("wm:windowClosed", () => {
                    window.removeEventListener("message", onFinish);
                }, { once: true });
            } else "html" === t && apps.load("iexplore").then(t => {
                t && t.start && t.start({
                    contents: "C:/WINDOWS/Help/Tours/htmlTour/default.htm"
                })
            })
        }, i.onclick = () => {
            wm.closeWindow(n)
        }, n
    }
};