! function() {
    const t = {
        welcome: '\n            <div style="padding: 20px 25px;">\n                <h1 style="font-family: \'Tahoma\', sans-serif; font-size: 18px; font-weight: normal; margin: 0 0 15px 0;">Welcome to the Backup or Restore Wizard</h1>\n                <p>This wizard helps you back up or restore your files and settings.</p>\n                <p><b>Warning:</b> This feature will back up your C: drive and settings. It does not include D: or E: drives.</p>\n                <p>To continue, click Next.</p>\n            </div>',
        action: '\n            <div style="padding: 20px 25px;">\n                <h1 style="font-family: \'Tahoma\', sans-serif; font-size: 18px; font-weight: normal; margin: 0 0 15px 0;">Backup or Restore</h1>\n                <p>Choose whether to back up or restore your files and settings.</p>\n                <form>\n                    <li style="margin: 15px 0; list-style:none;"><label style="display:flex; align-items:start; cursor:pointer;"><input type="radio" name="backupAction" value="backup" checked><winradio></winradio><span style="margin-left:8px;">Back up files and settings</span></label></li>\n                    <li style="margin: 15px 0; list-style:none;"><label style="display:flex; align-items:start; cursor:pointer;"><input type="radio" name="backupAction" value="restore"><winradio></winradio><span style="margin-left:8px;">Restore files and settings</span></label></li>\n                </form>\n            </div>',
        backupDest: '\n            <div style="padding: 20px 25px;">\n                <h1 style="font-family: \'Tahoma\', sans-serif; font-size: 18px; font-weight: normal; margin: 0 0 15px 0;">Backup Destination</h1>\n                <p>Choose a place to save your backup file (.bkf):</p>\n                <select id="backup-dest-select" style="width: 100%; height: 21px; margin-bottom: 10px;">\n                    <option value="download">Download to my computer</option>\n                    <option value="D">Local Disk (D:)</option>\n                </select>\n                <p>Type a name for this backup:</p>\n                <input type="text" id="backup-name-input" style="width: 100%; height: 21px; border: 1px solid #7F9DB9; padding: 1px 2px;">\n            </div>',
        restoreSource: '\n            <div style="padding: 20px 25px; display:flex; flex-direction:column; height:100%;">\n                <h1 style="font-family: \'Tahoma\', sans-serif; font-size: 18px; font-weight: normal; margin: 0 0 15px 0;">What to Restore</h1>\n                <p>Select a backup file (.bkf) to restore.</p>\n                <div id="restore-file-list" style="border: 1px inset; flex-grow:1; background: white; overflow-y: auto; padding: 5px;"></div>\n                <div style="text-align: right; margin-top: 10px; flex-shrink:0;">\n                    <winbutton id="restore-browse-btn"><btnopt>Browse...</btnopt></winbutton>\n                </div>\n                <input type="file" id="restore-file-input" style="display:none;" accept=".bkf">\n            </div>',
        confirm: '\n            <div style="padding: 20px 25px;">\n                <h1 style="font-family: \'Tahoma\', sans-serif; font-size: 18px; font-weight: normal; margin: 0 0 15px 0;">Completing the Wizard</h1>\n                <div id="confirm-summary"></div>\n                <p style="margin-top:20px;">To start the operation, click Finish.</p>\n            </div>',
        progress: '\n            <div style="padding: 20px 25px; text-align:center;">\n                <h1 id="progress-header" style="font-family: \'Tahoma\', sans-serif; font-size: 18px; font-weight: normal; margin: 0 0 15px 0;">Backup Progress</h1>\n                <p id="progress-status">Preparing to back up files from your computer...</p>\n                <progress id="progress-bar" value="0" max="100" style="width: 100%; margin: 15px 0;"></progress>\n                <p id="progress-details" style="font-size: 0.9em; min-height: 1.2em;"></p>\n            </div>',
        backupComplete: '\n            <div style="padding: 20px 25px; height: 100%; display: flex; flex-direction: column;">\n                <h1 style="font-family: \'Tahoma\', sans-serif; font-size: 18px; font-weight: normal; margin: 0 0 15px 0;">Completing the Backup or Restore Wizard</h1>\n                <div style="border: 1px inset; background: white; padding: 10px; flex-grow: 1; overflow-y: auto;">\n                    <p>The backup is complete.</p>\n                    <br>\n                    <p>To close this wizard, click Finish.</p>\n                </div>\n            </div>',
        restoreComplete: '\n            <div style="padding: 20px 25px; height: 100%; display: flex; flex-direction: column;">\n                <h1 style="font-family: \'Tahoma\', sans-serif; font-size: 18px; font-weight: normal; margin: 0 0 15px 0;">Completing the Backup or Restore Wizard</h1>\n                <div style="border: 1px inset; background: white; padding: 10px; flex-grow: 1; overflow-y: auto;">\n                    <p>The restore is complete. Your computer must be restarted for the changes to take effect.</p>\n                    <br>\n                    <p>To close this wizard, click Finish.</p>\n                </div>\n            </div>'
    };
    registerApp({
        _template: null,
        setup: async function() {
            this._template = document.createElement("template"), this._template.innerHTML = '\n        <appcontentholder class="backup-wizard" style="font-size: 13px; display: flex; flex-direction: column; height: 100%;">\n            <div class="xptour-content-area" style="display: flex; flex-grow: 1; overflow: hidden;">\n                <div class="xptour-left-pane" style="width: 164px; flex-shrink: 0; background-color: #4A608A;">\n                    <img src="res/ui/ntbackup.png" style="width: 100%; height: 100%; object-fit: cover;">\n                </div>\n                <div class="xptour-right-pane" style="padding: 0; flex-grow: 1; background-color: #fff; display: flex; flex-direction: column;">\n                </div>\n            </div>\n            <div class="xptour-footer" style="padding: 10px; border-top: 1px solid #ccc; text-align: right; flex-shrink: 0;">\n                <winbutton id="wizard-back-btn" class="disabled" style="min-width: 75px; margin-right: 5px;"><btnopt>< Back</btnopt></winbutton>\n                <winbutton id="wizard-next-btn" class="default" style="min-width: 75px; margin-right: 5px;"><btnopt>Next ></btnopt></winbutton>\n                <winbutton id="wizard-cancel-btn" style="min-width: 75px;"><btnopt>Cancel</btnopt></winbutton>\n            </div>\n        </appcontentholder>\n    '
        },
        start: function() {
            if (!window.StateSnapper) {
                const t = document.createElement("script");
                t.type = "module", t.innerHTML = "import { StateSnapper } from './js/StateSnapper.js?v=3.2.6'; window.StateSnapper = StateSnapper;", document.head.appendChild(t)
            }
            const e = this._template.content.firstElementChild.cloneNode(!0),
                n = wm.createNewWindow("ntbackup", e);
            wm.setIcon(n, "backup.png"), wm.setCaption(n, "Backup or Restore Wizard"), wm.setSize(n, 500, 350);
            const i = wm._windows[n],
                o = i.querySelector(".xptour-right-pane");
            let a, r, s;
            const p = i.querySelector(".xptour-footer");
            let l = [],
                d = {};
            const c = e => {
                    o.innerHTML = t[e], l.push(e), p.style.display = "block", "progress" === e ? p.style.display = "none" : "backupComplete" === e ? (p.innerHTML = '<winbutton id="wizard-finish-btn" class="default" style="min-width: 75px;"><btnopt>Finish</btnopt></winbutton>', p.querySelector("#wizard-finish-btn").onclick = () => wm.closeWindow(n)) : "restoreComplete" === e ? (p.innerHTML = '<winbutton id="wizard-finish-btn" class="default" style="min-width: 75px;"><btnopt>Finish</btnopt></winbutton>', p.querySelector("#wizard-finish-btn").onclick = () => {
                        dialogHandler.spawnDialog({
                            title: "Restart Required",
                            text: "You must restart your computer for the changes to take effect.",
                            icon: "info",
                            buttons: [
                                ["Restart Now", () => shell.reboot()]
                            ]
                        })
                    }) : (p.innerHTML = '\n                        <winbutton id="wizard-back-btn" style="min-width: 75px; margin-right: 5px;"><btnopt>< Back</btnopt></winbutton>\n                        <winbutton id="wizard-next-btn" class="default" style="min-width: 75px; margin-right: 5px;"><btnopt>Next ></btnopt></winbutton>\n                        <winbutton id="wizard-cancel-btn" style="min-width: 75px;"><btnopt>Cancel</btnopt></winbutton>\n                    ', a = i.querySelector("#wizard-back-btn"), r = i.querySelector("#wizard-next-btn"), s = i.querySelector("#wizard-cancel-btn"), a.onclick = u, r.onclick = f, s.onclick = () => wm.closeWindow(n)), a && a.classList.toggle("disabled", l.length <= 1), r && (r.querySelector("btnopt").textContent = "confirm" === e ? "Finish" : "Next >")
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
                            t.innerHTML = "Searching for backup files...";
                            let e = [];
                            const n = ["C", "D"];
                            for (const t of n) try {
                                const n = (await dm.list(`${t}:/`)).filter(t => t.name.toLowerCase().endsWith(".bkf"));
                                e.push(...n)
                            } catch (t) {}
                            t.innerHTML = "", e.length > 0 ? e.forEach(e => {
                                const n = document.createElement("div");
                                n.textContent = `${e.name} (${e.id})`, n.style.cursor = "pointer", n.style.padding = "3px", n.onclick = () => {
                                    o.querySelectorAll("#restore-file-list div").forEach(t => {
                                        t.style.background = "", t.style.color = ""
                                    }), n.style.background = "#316AC5", n.style.color = "white", d.restoreFileNode = e, d.restoreFileBlob = null
                                }, t.appendChild(n)
                            }) : t.innerHTML = "No backup files found on virtual drives.", o.querySelector("#restore-browse-btn").onclick = () => o.querySelector("#restore-file-input").click(), o.querySelector("#restore-file-input").onchange = e => {
                                const n = e.target.files[0];
                                if (n && n.name.toLowerCase().endsWith(".bkf")) {
                                    d.restoreFileBlob = n, d.restoreFileNode = {
                                        name: n.name,
                                        id: `local/${n.name}`
                                    }, t.innerHTML = "";
                                    const e = document.createElement("div");
                                    e.textContent = `From your computer: ${n.name}`, e.style.background = "#316AC5", e.style.color = "white", e.style.padding = "3px", t.appendChild(e)
                                } else dialogHandler.spawnDialog({
                                    title: "Invalid File",
                                    text: "Please select a valid .bkf backup file.",
                                    icon: "warning"
                                })
                            }
                        })();
                    else if ("backupDest" === t) {
                        if (d.backupDest = o.querySelector("#backup-dest-select").value, d.backupName = o.querySelector("#backup-name-input").value.trim(), !d.backupName) return void dialogHandler.spawnDialog({
                            title: "Invalid Name",
                            text: "Please enter a name for the backup file.",
                            icon: "warning"
                        });
                        d.backupName.toLowerCase().endsWith(".bkf") || (d.backupName += ".bkf"), c("confirm"), o.querySelector("#confirm-summary").innerHTML = `\n                        <p><b>Operation:</b> Backup</p>\n                        <p><b>Destination:</b> ${"download"===d.backupDest?"Download to Computer":`Virtual Drive ${d.backupDest.toUpperCase()}:`}</p>\n                        <p><b>Backup Name:</b> ${d.backupName}</p>`
                    } else if ("restoreSource" === t) {
                        if (!d.restoreFileNode && !d.restoreFileBlob) return void dialogHandler.spawnDialog({
                            title: "No Selection",
                            text: "Please select a backup file to restore.",
                            icon: "warning"
                        });
                        c("confirm"), o.querySelector("#confirm-summary").innerHTML = `\n                        <p><b>Operation:</b> Restore</p>\n                        <p><b>Restore From:</b> ${d.restoreFileNode.name}</p>\n                        <p><b>WARNING:</b> This will completely overwrite all current files and settings. This cannot be undone.</p>`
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
                            t.textContent = "Backup Progress";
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
                                    title: "Backup Failed",
                                    text: `An error occurred: ${t.message}`,
                                    icon: "error"
                                }), wm.closeWindow(n)
                            }
                        } else {
                            t.textContent = "Restore Progress", i.textContent = "Preparing to restore files...";
                            try {
                                const t = d.restoreFileBlob || (await dm.open(d.restoreFileNode.id)) ?.content;
                                if (!(t instanceof Blob)) throw new Error("Selected item is not a valid backup file.");
                                await StateSnapper.restoreFromBlob(t, r), c("restoreComplete")
                            } catch (t) {
                                dialogHandler.spawnDialog({
                                    title: "Restore Failed",
                                    text: `An error occurred: ${t.message}`,
                                    icon: "error"
                                }), wm.closeWindow(n)
                            }
                        }
                    }
                };
            return c("welcome"), n
        }
    })
}();