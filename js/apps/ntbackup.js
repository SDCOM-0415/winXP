import { setupDisplaySelectors } from "../deskSelect.js?v=3.3.1";

export default (function() {
    const t = {
        welcome: '\n            <div style="padding: 20px 25px;">\n                <h1 style="font-family: \'Tahoma\', sans-serif; font-size: 18px; font-weight: normal; margin: 0 0 15px 0;">欢迎使用备份或还原向导</h1>\n                <p>本向导帮助您备份或还原文件和设置。</p>\n                <p>备份范围：您的用户文件（桌面、我的文档等个人文件夹与 D: 驱动器）和外观设置，不包括系统文件与账号密码。</p>\n                <p>要继续，请单击“下一步”。</p>\n            </div>',
        action: '\n            <div style="padding: 20px 25px;">\n                <h1 style="font-family: \'Tahoma\', sans-serif; font-size: 18px; font-weight: normal; margin: 0 0 15px 0;">备份或还原</h1>\n                <p>请选择备份还是还原您的文件和设置。</p>\n                <form>\n                    <li style="margin: 15px 0; list-style:none;"><label style="display:flex; align-items:start; cursor:var(--xp-cursor-pointer, pointer);"><input type="radio" name="backupAction" value="backup" checked><winradio></winradio><span style="margin-left:8px;">备份文件和设置</span></label></li>\n                    <li style="margin: 15px 0; list-style:none;"><label style="display:flex; align-items:start; cursor:var(--xp-cursor-pointer, pointer);"><input type="radio" name="backupAction" value="restore"><winradio></winradio><span style="margin-left:8px;">还原文件和设置</span></label></li>\n                </form>\n            </div>',
        backupDest: '\n            <div style="padding: 20px 25px;">\n                <h1 style="font-family: \'Tahoma\', sans-serif; font-size: 18px; font-weight: normal; margin: 0 0 15px 0;">备份目标</h1>\n                <p>选择保存备份文件 (.bkf) 的位置：</p>\n                <select id="backup-dest-select" aria-label="备份目标" style="width: 100%; height: 21px; margin-bottom: 10px;">\n                    <option value="download">下载到我的计算机</option>\n                    <option value="D">本地磁盘 (D:)</option>\n                </select>\n                <p>键入此备份的名称：</p>\n                <input type="text" id="backup-name-input" style="width: 100%; height: 21px; border: 1px solid #7F9DB9; padding: 1px 2px;">\n            </div>',
        restoreSource: '\n            <div style="padding: 20px 25px; display:flex; flex-direction:column; height:100%;">\n                <h1 style="font-family: \'Tahoma\', sans-serif; font-size: 18px; font-weight: normal; margin: 0 0 15px 0;">要还原的内容</h1>\n                <p>选择要还原的备份文件 (.bkf)。</p>\n                <div id="restore-file-list" style="border: 1px inset; flex-grow:1; background: white; overflow-y: auto; padding: 5px;"></div>\n                <div style="text-align: right; margin-top: 10px; flex-shrink:0;">\n                    <winbutton id="restore-browse-btn"><btnopt>浏览...</btnopt></winbutton>\n                </div>\n                <input type="file" id="restore-file-input" style="display:none;" accept=".bkf">\n            </div>',
        confirm: '\n            <div style="padding: 20px 25px;">\n                <h1 style="font-family: \'Tahoma\', sans-serif; font-size: 18px; font-weight: normal; margin: 0 0 15px 0;">完成向导</h1>\n                <div id="confirm-summary"></div>\n                <p style="margin-top:20px;">要开始操作，请单击“完成”。</p>\n            </div>',
        progress: '\n            <div style="padding: 20px 25px; text-align:center;">\n                <h1 id="progress-header" style="font-family: \'Tahoma\', sans-serif; font-size: 18px; font-weight: normal; margin: 0 0 15px 0;">备份进度</h1>\n                <p id="progress-status">正在准备备份计算机上的文件...</p>\n                <progress id="progress-bar" value="0" max="100" style="width: 100%; margin: 15px 0;"></progress>\n                <p id="progress-details" style="font-size: 0.9em; min-height: 1.2em;"></p>\n            </div>',
        backupComplete: '\n            <div style="padding: 20px 25px; height: 100%; display: flex; flex-direction: column;">\n                <h1 style="font-family: \'Tahoma\', sans-serif; font-size: 18px; font-weight: normal; margin: 0 0 15px 0;">完成备份或还原向导</h1>\n                <div style="border: 1px inset; background: white; padding: 10px; flex-grow: 1; overflow-y: auto;">\n                    <p>备份已完成。</p>\n                    <br>\n                    <p>要关闭此向导，请单击“完成”。</p>\n                </div>\n            </div>',
        restoreComplete: '\n            <div style="padding: 20px 25px; height: 100%; display: flex; flex-direction: column;">\n                <h1 style="font-family: \'Tahoma\', sans-serif; font-size: 18px; font-weight: normal; margin: 0 0 15px 0;">完成备份或还原向导</h1>\n                <div style="border: 1px inset; background: white; padding: 10px; flex-grow: 1; overflow-y: auto;">\n                    <p>还原已完成。必须重新启动计算机，更改才能生效。</p>\n                    <br>\n                    <p>要关闭此向导，请单击“完成”。</p>\n                </div>\n            </div>'
    };
    return {
        _template: null,
        setup: async function() {
            this._template = document.createElement("template"), this._template.innerHTML = '\n        <appcontentholder class="backup-wizard" style="font-size: 13px; display: flex; flex-direction: column; height: 100%;">\n            <div class="xptour-content-area" style="display: flex; flex-grow: 1; overflow: hidden;">\n                <div class="xptour-left-pane" style="width: 164px; flex-shrink: 0; background-color: #4A608A;">\n                    <img src="res/ui/ntbackup.png" style="width: 100%; height: 100%; object-fit: cover;">\n                </div>\n                <div class="xptour-right-pane" style="padding: 0; flex-grow: 1; background-color: #fff; display: flex; flex-direction: column;">\n                </div>\n            </div>\n            <div class="xptour-footer" style="padding: 10px; border-top: 1px solid #ccc; text-align: right; flex-shrink: 0;">\n                <winbutton id="wizard-back-btn" class="disabled" style="min-width: 75px; margin-right: 5px;"><btnopt>< 上一步</btnopt></winbutton>\n                <winbutton id="wizard-next-btn" class="default" style="min-width: 75px; margin-right: 5px;"><btnopt>下一步 ></btnopt></winbutton>\n                <winbutton id="wizard-cancel-btn" style="min-width: 75px;"><btnopt>取消</btnopt></winbutton>\n            </div>\n        </appcontentholder>\n    '
        },
        start: function() {
            if (!window.StateSnapper) {
                const t = document.createElement("script");
                t.type = "module", t.innerHTML = "import { StateSnapper } from './js/StateSnapper.js?v=3.3.1'; window.StateSnapper = StateSnapper;", document.head.appendChild(t)
            }
            const e = this._template.content.firstElementChild.cloneNode(!0),
                n = wm.createNewWindow("ntbackup", e);
            wm.setIcon(n, "backup.png"), wm.setCaption(n, "备份或还原向导"), wm.setSize(n, 500, 350);
            const i = wm._windows[n],
                o = i.querySelector(".xptour-right-pane");
            let a, r, s;
            const p = i.querySelector(".xptour-footer");
            let l = [],
                d = {};
            let releaseSelectors;
            const c = e => {
                    releaseSelectors?.();
                    o.innerHTML = t[e];
                    releaseSelectors = e === "backupDest" ? setupDisplaySelectors(i, o) : null;
                    l.push(e), p.style.display = "block", "progress" === e ? p.style.display = "none" : "backupComplete" === e ? (p.innerHTML = '<winbutton id="wizard-finish-btn" class="default" style="min-width: 75px;"><btnopt>完成</btnopt></winbutton>', p.querySelector("#wizard-finish-btn").onclick = () => wm.closeWindow(n)) : "restoreComplete" === e ? (p.innerHTML = '<winbutton id="wizard-finish-btn" class="default" style="min-width: 75px;"><btnopt>完成</btnopt></winbutton>', p.querySelector("#wizard-finish-btn").onclick = () => {
                        dialogHandler.spawnDialog({
                            title: "需要重新启动",
                            text: "必须重新启动计算机，更改才能生效。",
                            icon: "info",
                            buttons: [
                                ["立即重新启动", () => shell.reboot()]
                            ]
                        })
                    }) : (p.innerHTML = '\n                        <winbutton id="wizard-back-btn" style="min-width: 75px; margin-right: 5px;"><btnopt>< 上一步</btnopt></winbutton>\n                        <winbutton id="wizard-next-btn" class="default" style="min-width: 75px; margin-right: 5px;"><btnopt>下一步 ></btnopt></winbutton>\n                        <winbutton id="wizard-cancel-btn" style="min-width: 75px;"><btnopt>取消</btnopt></winbutton>\n                    ', a = i.querySelector("#wizard-back-btn"), r = i.querySelector("#wizard-next-btn"), s = i.querySelector("#wizard-cancel-btn"), a.onclick = u, r.onclick = f, s.onclick = () => wm.closeWindow(n)), a && a.classList.toggle("disabled", l.length <= 1), r && (r.querySelector("btnopt").textContent = "confirm" === e ? "完成" : "下一步 >")
                },
                u = () => {
                    if (l.length > 1) {
                        l.pop();
                        const t = l.pop();
                        c(t)
                    }
                },
                f = async () => {
                    const t = l[l.length - 1];
                    if ("welcome" === t) c("action");
                    else if ("action" === t)
                        if (d.action = o.querySelector('input[name="backupAction"]:checked').value, "backup" === d.action) {
                            c("backupDest");
                            const t = new Date,
                                e = `${t.getFullYear()}-${String(t.getMonth()+1).padStart(2,"0")}-${String(t.getDate()).padStart(2,"0")}`;
                            o.querySelector("#backup-name-input").value = `Backup-${e}.bkf`
                        } else c("restoreSource"), await (async () => {
                            const t = o.querySelector("#restore-file-list");
                            t.innerHTML = "正在搜索备份文件...";
                            let e = [];
                            const n = ["C", "D"];
                            for (const t of n) try {
                                const n = (await dm.list(`${t}:/`)).filter(t => t.name.toLowerCase().endsWith(".bkf"));
                                e.push(...n)
                            } catch (t) {}
                            t.innerHTML = "", e.length > 0 ? e.forEach(e => {
                                const n = document.createElement("div");
                                n.textContent = `${e.name} (${e.id})`, n.style.cursor = "var(--xp-cursor-pointer, pointer)", n.style.padding = "3px", n.onclick = () => {
                                    o.querySelectorAll("#restore-file-list div").forEach(t => {
                                        t.style.background = "", t.style.color = ""
                                    }), n.style.background = "#316AC5", n.style.color = "white", d.restoreFileNode = e, d.restoreFileBlob = null
                                }, t.appendChild(n)
                            }) : t.innerHTML = "在虚拟驱动器上未找到备份文件。", o.querySelector("#restore-browse-btn").onclick = () => o.querySelector("#restore-file-input").click(), o.querySelector("#restore-file-input").onchange = e => {
                                const n = e.target.files[0];
                                if (n && n.name.toLowerCase().endsWith(".bkf")) {
                                    d.restoreFileBlob = n, d.restoreFileNode = {
                                        name: n.name,
                                        id: `local/${n.name}`
                                    }, t.innerHTML = "";
                                    const e = document.createElement("div");
                                    e.textContent = `来自您的计算机：${n.name}`, e.style.background = "#316AC5", e.style.color = "white", e.style.padding = "3px", t.appendChild(e)
                                } else dialogHandler.spawnDialog({
                                    title: "文件无效",
                                    text: "请选择有效的 .bkf 备份文件。",
                                    icon: n ? "error" : "warning"
                                })
                            }
                        })();
                    else if ("backupDest" === t) {
                        if (d.backupDest = o.querySelector("#backup-dest-select").value, d.backupName = o.querySelector("#backup-name-input").value.trim(), !d.backupName) return void dialogHandler.spawnDialog({
                            title: "名称无效",
                            text: "请为备份文件输入名称。",
                            icon: "warning"
                        });
                        d.backupName.toLowerCase().endsWith(".bkf") || (d.backupName += ".bkf"), c("confirm"), o.querySelector("#confirm-summary").innerHTML = `\n                        <p><b>操作：</b>备份</p>\n                        <p><b>目标：</b>${"download"===d.backupDest?"下载到计算机":`虚拟驱动器 ${d.backupDest.toUpperCase()}:`}</p>\n                        <p><b>备份名称：</b>${d.backupName}</p>`
                    } else if ("restoreSource" === t) {
                        if (!d.restoreFileNode && !d.restoreFileBlob) return void dialogHandler.spawnDialog({
                            title: "未选择",
                            text: "请选择要还原的备份文件。",
                            icon: "warning"
                        });
                        c("confirm"), o.querySelector("#confirm-summary").innerHTML = `\n                        <p><b>操作：</b>还原</p>\n                        <p><b>还原自：</b>${d.restoreFileNode.name}</p>\n                        <p><b>警告：</b>同名文件和外观设置将被备份中的版本覆盖，其它现有文件保留。此操作无法撤消。</p>`
                    } else if ("confirm" === t) {
                        c("progress");
                        const t = o.querySelector("#progress-header"),
                            e = o.querySelector("#progress-bar"),
                            i = o.querySelector("#progress-status"),
                            a = o.querySelector("#progress-details"),
                            r = ({
                                percent: t,
                                message: n
                            }) => {
                                e.value = t, a.textContent = n
                            };
                        if ("backup" === d.action) {
                            t.textContent = "备份进度";
                            try {
                                const t = await StateSnapper.createSnapshotBlob(r);
                                if ("download" === d.backupDest) window.explorer && "function" == typeof window.explorer._handleDownload && await window.explorer._handleDownload(null, t, d.backupName);
                                else {
                                    const e = `${d.backupDest.toUpperCase()}:/${d.backupName}`;
                                    await dm.writeFile(e, t)
                                }
                                c("backupComplete")
                            } catch (t) {
                                dialogHandler.spawnDialog({
                                    title: "备份失败",
                                    text: `发生错误：${t.message}`,
                                    icon: "error"
                                }), wm.closeWindow(n)
                            }
                        } else {
                            t.textContent = "还原进度", i.textContent = "正在准备还原文件...";
                            try {
                                const t = d.restoreFileBlob || (await dm.open(d.restoreFileNode.id)) ?.content;
                                if (!(t instanceof Blob)) throw new Error("所选项目不是有效的备份文件。");
                                await StateSnapper.restoreFromBlob(t, r), c("restoreComplete")
                            } catch (t) {
                                dialogHandler.spawnDialog({
                                    title: "还原失败",
                                    text: `发生错误：${t.message}`,
                                    icon: "error"
                                }), wm.closeWindow(n)
                            }
                        }
                    }
                };
            return c("welcome"), n
        }
    };
})();