! function() {
    const t = {
        welcome: '\n            <div style="padding: 20px 25px;">\n                <h1 style="font-family: \'Tahoma\', sans-serif; font-size: 18px; font-weight: normal; margin: 0 0 15px 0;">Welcome to the Files and Settings Transfer Wizard</h1>\n                <p>This wizard helps you transfer your entire Reborn XP environment from one device or browser to another.</p>\n                <p>Please close any other programs before you continue.</p>\n            </div>',
        computerType: '\n             <div style="padding: 20px 25px;">\n                <h1 style="font-family: \'Tahoma\', sans-serif; font-size: 18px; font-weight: normal; margin: 0 0 15px 0;">Which computer is this?</h1>\n                <p>Is this your new computer or your old one?</p>\n                <form>\n                    <li style="margin: 15px 0; list-style:none;">\n                        <label style="display:flex; align-items:start; cursor:pointer;">\n                            <input type="radio" name="computerType" value="new">\n                            <winradio></winradio>\n                            <span style="margin-left: 8px;">New computer<p style="margin: 2px 0 0 0; font-size: 0.9em; font-weight:normal;">This is the computer I want to transfer files and settings to.</p></span>\n                        </label>\n                    </li>\n                    <li style="margin: 15px 0; list-style:none;">\n                        <label style="display:flex; align-items:start; cursor:pointer;">\n                            <input type="radio" name="computerType" value="old" checked>\n                            <winradio></winradio>\n                            <span style="margin-left: 8px;">Old computer<p style="margin: 2px 0 0 0; font-size: 0.9em; font-weight:normal;">This is the computer I want to transfer files and settings from.</p></span>\n                        </label>\n                    </li>\n                </form>\n            </div>',
        selectFile: '\n            <div style="padding: 20px 25px;">\n                <h1 style="font-family: \'Tahoma\', sans-serif; font-size: 18px; font-weight: normal; margin: 0 0 15px 0;">Where are the files and settings?</h1>\n                <p>Please locate the file you saved from your old computer.</p>\n                <div style="margin-top: 20px; text-align: center;">\n                    <p id="selected-file-name" style="min-height: 1.5em; font-style: italic; color: grey;">No file selected.</p>\n                    <winbutton id="browse-bkf-btn"><btnopt>Browse...</btnopt></winbutton>\n                    <input type="file" id="bkf-file-input" style="display:none;" accept=".bkf">\n                </div>\n            </div>',
        transfer: '\n            <div style="padding: 20px 25px; text-align:center;">\n                <h1 style="font-family: \'Tahoma\', sans-serif; font-size: 18px; font-weight: normal; margin: 0 0 15px 0;">Transfer in progress...</h1>\n                <p>Please wait while the wizard transfers files and settings...</p>\n                <div style="margin: 30px 0;">\n                    <img src="res/ui/copying.gif" alt="Copying files animation">\n                </div>\n                <progress id="transfer-progress" value="0" max="100" style="width: 100%;"></progress>\n                <p id="transfer-status" style="margin-top: 10px; min-height:1.2em;"></p>\n            </div>',
        collectionComplete: '\n            <div style="padding: 20px 25px; height: 100%; display: flex; flex-direction: column;">\n                <h1 style="font-family: \'Tahoma\', sans-serif; font-size: 18px; font-weight: normal; margin: 0 0 15px 0;">Completing the Collection Phase</h1>\n                <div style="border: 1px inset; background: white; padding: 10px; flex-grow: 1; overflow-y: auto;">\n                    <p>You have successfully collected the files and settings from your old computer. Now go to your new computer and continue running the wizard to transfer the files and settings you collected.</p>\n                    <p>If the wizard is not already running on your new computer, click Start, click All Programs, click Accessories, click System Tools, and then click Files and Settings Transfer Wizard.</p>\n                    <br>\n                    <p>To close this wizard, click Finish.</p>\n                </div>\n            </div>',
        transferComplete: '\n            <div style="padding: 20px 25px; height: 100%; display: flex; flex-direction: column;">\n                <h1 style="font-family: \'Tahoma\', sans-serif; font-size: 18px; font-weight: normal; margin: 0 0 15px 0;">Completing the Files and Settings Transfer Wizard</h1>\n                <div style="border: 1px inset; background: white; padding: 10px; flex-grow: 1; overflow-y: auto;">\n                    <p>You have successfully transferred your files and settings from your old computer to your new computer.</p>\n                    <br>\n                    <p>To close this wizard, click Finish.</p>\n                </div>\n            </div>'
    };
    registerApp({
        _template: null,
        setup: async function() {
            this._template = document.createElement("template"), this._template.innerHTML = '\n        <appcontentholder class="transfer-wizard" style="font-size: 13px; display: flex; flex-direction: column; height: 100%;">\n            <div class="xptour-content-area" style="display: flex; flex-grow: 1; overflow: hidden;">\n                <div class="xptour-left-pane" style="width: 164px; flex-shrink: 0; background-color: #4A608A;">\n                     <img src="res/ui/migwiz.png" style="width: 100%; height: 100%; object-fit: cover;">\n                </div>\n                <div class="xptour-right-pane" style="padding: 0; flex-grow: 1; background-color: #fff; display: flex; flex-direction: column;">\n                </div>\n            </div>\n            <div class="xptour-footer" style="padding: 10px; border-top: 1px solid #ccc; text-align: right; flex-shrink: 0;">\n                <winbutton id="wizard-back-btn" class="disabled" style="min-width: 75px; margin-right: 5px;"><btnopt>< Back</btnopt></winbutton>\n                <winbutton id="wizard-next-btn" class="default" style="min-width: 75px; margin-right: 5px;"><btnopt>Next ></btnopt></winbutton>\n                <winbutton id="wizard-cancel-btn" style="min-width: 75px;"><btnopt>Cancel</btnopt></winbutton>\n            </div>\n        </appcontentholder>\n    '
        },
        start: function() {
            if (!window.StateSnapper) {
                const t = document.createElement("script");
                t.type = "module", t.innerHTML = "import { StateSnapper } from './js/StateSnapper.js?v=3.2.4'; window.StateSnapper = StateSnapper;", document.head.appendChild(t)
            }
            const e = this._template.content.firstElementChild.cloneNode(!0),
                n = wm.createNewWindow("migwiz", e);
            wm.setIcon(n, "migrate.png"), wm.setCaption(n, "Files and Settings Transfer Wizard"), wm.setSize(n, 500, 350);
            const i = wm._windows[n];
            let o = i.querySelector(".xptour-right-pane"),
                r = i.querySelector("#wizard-back-btn"),
                s = i.querySelector("#wizard-next-btn"),
                a = i.querySelector("#wizard-cancel-btn");
            const l = i.querySelector(".xptour-footer");
            let p = [],
                d = {};
            const c = e => {
                    if ("collectionComplete" !== e && "transferComplete" !== e && (l.style.display = "block", l.innerHTML = '\n                        <winbutton id="wizard-back-btn" style="min-width: 75px; margin-right: 5px;"><btnopt>< Back</btnopt></winbutton>\n                        <winbutton id="wizard-next-btn" class="default" style="min-width: 75px; margin-right: 5px;"><btnopt>Next ></btnopt></winbutton>\n                        <winbutton id="wizard-cancel-btn" style="min-width: 75px;"><btnopt>Cancel</btnopt></winbutton>\n                    ', r = i.querySelector("#wizard-back-btn"), s = i.querySelector("#wizard-next-btn"), a = i.querySelector("#wizard-cancel-btn"), r.onclick = f, s.onclick = m, a.onclick = () => wm.closeWindow(n)), o.innerHTML = t[e], p.push(e), r && r.classList.toggle("disabled", p.length <= 1), "collectionComplete" === e) l.innerHTML = '<winbutton id="wizard-finish-btn" class="default" style="min-width: 75px;"><btnopt>Finish</btnopt></winbutton>', l.querySelector("#wizard-finish-btn").onclick = () => wm.closeWindow(n);
                    else if ("transferComplete" === e) l.innerHTML = '<winbutton id="wizard-finish-btn" class="default" style="min-width: 75px;"><btnopt>Finish</btnopt></winbutton>', l.querySelector("#wizard-finish-btn").onclick = () => {
                        dialogHandler.spawnDialog({
                            title: "Restart Required",
                            text: "You must restart your computer for the changes to take effect.",
                            icon: "info",
                            buttons: [
                                ["Restart Now", () => shell.reboot()]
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
                            e && e.name.toLowerCase().endsWith(".bkf") ? (d.transferFile = e, n.textContent = `Selected: ${e.name}`, n.style.fontStyle = "normal", n.style.color = "black", s.classList.remove("disabled")) : (d.transferFile = null, n.textContent = "Invalid file. Please select a .bkf backup file.", n.style.fontStyle = "italic", n.style.color = "grey", s.classList.add("disabled"))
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
                                    title: "Transfer Failed",
                                    text: `An error occurred: ${t.message}`,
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
                                title: "Transfer Failed",
                                text: `An error occurred: ${t.message}`,
                                icon: "error"
                            }), wm.closeWindow(n)
                        }
                    }
                };
            return a.onclick = () => wm.closeWindow(n), s.onclick = m, r.onclick = f, c("welcome"), n
        }
    })
}();