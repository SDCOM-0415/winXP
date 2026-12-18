export default (function() {
    const t = {
        welcome: '\n            <div style="padding: 20px 25px;">\n                <h1 style="font-family: \'Tahoma\', sans-serif; font-size: 18px; font-weight: normal; margin: 0 0 15px 0;">欢迎使用文件和设置转移向导</h1>\n                <p>本向导帮助您将整个 Reborn XP 环境从一台设备或浏览器转移到另一台。</p>\n                <p>继续之前，请关闭所有其他程序。</p>\n            </div>',
        computerType: '\n             <div style="padding: 20px 25px;">\n                <h1 style="font-family: \'Tahoma\', sans-serif; font-size: 18px; font-weight: normal; margin: 0 0 15px 0;">这是哪台计算机？</h1>\n                <p>这是您的新计算机还是旧计算机？</p>\n                <form>\n                    <li style="margin: 15px 0; list-style:none;">\n                        <label style="display:flex; align-items:start; cursor:var(--xp-cursor-pointer, pointer);">\n                            <input type="radio" name="computerType" value="new">\n                            <winradio></winradio>\n                            <span style="margin-left: 8px;">新计算机<p style="margin: 2px 0 0 0; font-size: 0.9em; font-weight:normal;">这是我要将文件和设置转移到的计算机。</p></span>\n                        </label>\n                    </li>\n                    <li style="margin: 15px 0; list-style:none;">\n                        <label style="display:flex; align-items:start; cursor:var(--xp-cursor-pointer, pointer);">\n                            <input type="radio" name="computerType" value="old" checked>\n                            <winradio></winradio>\n                            <span style="margin-left: 8px;">旧计算机<p style="margin: 2px 0 0 0; font-size: 0.9em; font-weight:normal;">这是我要从中转移文件和设置的计算机。</p></span>\n                        </label>\n                    </li>\n                </form>\n            </div>',
        selectFile: '\n            <div style="padding: 20px 25px;">\n                <h1 style="font-family: \'Tahoma\', sans-serif; font-size: 18px; font-weight: normal; margin: 0 0 15px 0;">文件和设置在哪里？</h1>\n                <p>请找到您从旧计算机保存的文件。</p>\n                <div style="margin-top: 20px; text-align: center;">\n                    <p id="selected-file-name" style="min-height: 1.5em; font-style: italic; color: grey;">未选择文件。</p>\n                    <winbutton id="browse-bkf-btn"><btnopt>浏览...</btnopt></winbutton>\n                    <input type="file" id="bkf-file-input" style="display:none;" accept=".bkf">\n                </div>\n            </div>',
        transfer: '\n            <div style="padding: 20px 25px; text-align:center;">\n                <h1 style="font-family: \'Tahoma\', sans-serif; font-size: 18px; font-weight: normal; margin: 0 0 15px 0;">正在转移...</h1>\n                <p>向导正在转移文件和设置，请稍候...</p>\n                <div style="margin: 30px 0;">\n                    <img src="res/ui/copying.gif" alt="正在复制文件">\n                </div>\n                <progress id="transfer-progress" value="0" max="100" style="width: 100%;"></progress>\n                <p id="transfer-status" style="margin-top: 10px; min-height:1.2em;"></p>\n            </div>',
        collectionComplete: '\n            <div style="padding: 20px 25px; height: 100%; display: flex; flex-direction: column;">\n                <h1 style="font-family: \'Tahoma\', sans-serif; font-size: 18px; font-weight: normal; margin: 0 0 15px 0;">完成收集阶段</h1>\n                <div style="border: 1px inset; background: white; padding: 10px; flex-grow: 1; overflow-y: auto;">\n                    <p>您已成功从旧计算机收集文件和设置。现在转到新计算机，继续运行向导以转移收集的文件和设置。</p>\n                    <p>如果向导尚未在新计算机上运行，请单击“开始”，单击“所有程序”，单击“附件”，单击“系统工具”，然后单击“文件和设置转移向导”。</p>\n                    <br>\n                    <p>要关闭此向导，请单击“完成”。</p>\n                </div>\n            </div>',
        transferComplete: '\n            <div style="padding: 20px 25px; height: 100%; display: flex; flex-direction: column;">\n                <h1 style="font-family: \'Tahoma\', sans-serif; font-size: 18px; font-weight: normal; margin: 0 0 15px 0;">完成文件和设置转移向导</h1>\n                <div style="border: 1px inset; background: white; padding: 10px; flex-grow: 1; overflow-y: auto;">\n                    <p>您已成功将文件和设置从旧计算机转移到新计算机。</p>\n                    <br>\n                    <p>要关闭此向导，请单击“完成”。</p>\n                </div>\n            </div>'
    };
    return {
        _template: null,
        setup: async function() {
            this._template = document.createElement("template"), this._template.innerHTML = '\n        <appcontentholder class="transfer-wizard" style="font-size: 13px; display: flex; flex-direction: column; height: 100%;">\n            <div class="xptour-content-area" style="display: flex; flex-grow: 1; overflow: hidden;">\n                <div class="xptour-left-pane" style="width: 164px; flex-shrink: 0; background-color: #4A608A;">\n                     <img src="res/ui/migwiz.png" style="width: 100%; height: 100%; object-fit: cover;">\n                </div>\n                <div class="xptour-right-pane" style="padding: 0; flex-grow: 1; background-color: #fff; display: flex; flex-direction: column;">\n                </div>\n            </div>\n            <div class="xptour-footer" style="padding: 10px; border-top: 1px solid #ccc; text-align: right; flex-shrink: 0;">\n                <winbutton id="wizard-back-btn" class="disabled" style="min-width: 75px; margin-right: 5px;"><btnopt>< 上一步</btnopt></winbutton>\n                <winbutton id="wizard-next-btn" class="default" style="min-width: 75px; margin-right: 5px;"><btnopt>下一步 ></btnopt></winbutton>\n                <winbutton id="wizard-cancel-btn" style="min-width: 75px;"><btnopt>取消</btnopt></winbutton>\n            </div>\n        </appcontentholder>\n    '
        },
        start: function() {
            if (!window.StateSnapper) {
                const t = document.createElement("script");
                t.type = "module", t.innerHTML = "import { StateSnapper } from './js/StateSnapper.js?v=3.2.47'; window.StateSnapper = StateSnapper;", document.head.appendChild(t)
            }
            const e = this._template.content.firstElementChild.cloneNode(!0),
                n = wm.createNewWindow("migwiz", e);
            wm.setIcon(n, "migrate.png"), wm.setCaption(n, "文件和设置转移向导"), wm.setSize(n, 500, 350);
            const i = wm._windows[n];
            let o = i.querySelector(".xptour-right-pane"),
                r = i.querySelector("#wizard-back-btn"),
                s = i.querySelector("#wizard-next-btn"),
                a = i.querySelector("#wizard-cancel-btn");
            const l = i.querySelector(".xptour-footer");
            let p = [],
                d = {};
            const c = e => {
                    if ("collectionComplete" !== e && "transferComplete" !== e && (l.style.display = "block", l.innerHTML = '\n                        <winbutton id="wizard-back-btn" style="min-width: 75px; margin-right: 5px;"><btnopt>< 上一步</btnopt></winbutton>\n                        <winbutton id="wizard-next-btn" class="default" style="min-width: 75px; margin-right: 5px;"><btnopt>下一步 ></btnopt></winbutton>\n                        <winbutton id="wizard-cancel-btn" style="min-width: 75px;"><btnopt>取消</btnopt></winbutton>\n                    ', r = i.querySelector("#wizard-back-btn"), s = i.querySelector("#wizard-next-btn"), a = i.querySelector("#wizard-cancel-btn"), r.onclick = f, s.onclick = m, a.onclick = () => wm.closeWindow(n)), o.innerHTML = t[e], p.push(e), r && r.classList.toggle("disabled", p.length <= 1), "collectionComplete" === e) l.innerHTML = '<winbutton id="wizard-finish-btn" class="default" style="min-width: 75px;"><btnopt>完成</btnopt></winbutton>', l.querySelector("#wizard-finish-btn").onclick = () => wm.closeWindow(n);
                    else if ("transferComplete" === e) l.innerHTML = '<winbutton id="wizard-finish-btn" class="default" style="min-width: 75px;"><btnopt>完成</btnopt></winbutton>', l.querySelector("#wizard-finish-btn").onclick = () => {
                        dialogHandler.spawnDialog({
                            title: "需要重新启动",
                            text: "必须重新启动计算机，更改才能生效。",
                            icon: "info",
                            buttons: [
                                ["立即重新启动", () => shell.reboot()]
                            ]
                        })
                    };
                    else if ("selectFile" === e) {
                        s.classList.add("disabled");
                        const t = o.querySelector("#browse-bkf-btn"),
                            e = o.querySelector("#bkf-file-input"),
                            n = o.querySelector("#selected-file-name");
                        t.onclick = () => e.click(), e.onchange = t => {
                            const e = t.target.files[0];
                            e && e.name.toLowerCase().endsWith(".bkf") ? (d.transferFile = e, n.textContent = `已选择：${e.name}`, n.style.fontStyle = "normal", n.style.color = "black", s.classList.remove("disabled")) : (d.transferFile = null, n.textContent = "文件无效。请选择 .bkf 备份文件。", n.style.fontStyle = "italic", n.style.color = "grey", s.classList.add("disabled"))
                        }
                    }
                },
                f = () => {
                    if (p.length > 1) {
                        p.pop();
                        const t = p.pop();
                        c(t)
                    }
                },
                m = async () => {
                    const t = p[p.length - 1];
                    if ("welcome" === t) c("computerType");
                    else if ("computerType" === t)
                        if (d.type = o.querySelector('input[name="computerType"]:checked').value, "old" === d.type) {
                            l.style.display = "none", c("transfer");
                            const t = o.querySelector("#transfer-progress"),
                                e = o.querySelector("#transfer-status");
                            try {
                                const n = await StateSnapper.createSnapshotBlob(({
                                    percent: n,
                                    message: i
                                }) => {
                                    t.value = n, e.textContent = i
                                });
                                window.explorer && "function" == typeof window.explorer._handleDownload && await window.explorer._handleDownload(null, n, "RebornXP_Transfer.bkf"), c("collectionComplete")
                            } catch (t) {
                                dialogHandler.spawnDialog({
                                    title: "转移失败",
                                    text: `发生错误：${t.message}`,
                                    icon: "error"
                                }), wm.closeWindow(n)
                            }
                        } else c("selectFile");
                    else if ("selectFile" === t) {
                        if (!d.transferFile) return;
                        l.style.display = "none", c("transfer");
                        const t = o.querySelector("#transfer-progress"),
                            e = o.querySelector("#transfer-status");
                        try {
                            await StateSnapper.restoreFromBlob(d.transferFile, ({
                                percent: n,
                                message: i
                            }) => {
                                t.value = n, e.textContent = i
                            }), c("transferComplete")
                        } catch (t) {
                            dialogHandler.spawnDialog({
                                title: "转移失败",
                                text: `发生错误：${t.message}`,
                                icon: "error"
                            }), wm.closeWindow(n)
                        }
                    }
                };
            return a.onclick = () => wm.closeWindow(n), s.onclick = m, r.onclick = f, c("welcome"), n
        }
    };
})();