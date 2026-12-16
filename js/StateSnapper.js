import {
    DiskManager as e
} from "./DiskManager.js?v=3.2.8";
import {
    MimeTypeUtil as t
} from "./MimeTypeUtil.js?v=3.2.8";
export class StateSnapper {
    static _blobToDataURL(e) {
        return new Promise((t, o) => {
            const n = new FileReader;
            n.onload = () => t(n.result), n.onerror = () => o(n.error), n.readAsDataURL(e)
        })
    }
    static async _dataURLtoBlob(e) {
        const t = await fetch(e);
        return await t.blob()
    }
    static async createSnapshotBlob(e = () => {}) {
        e({
            percent: 5,
            message: "Preparing snapshot..."
        });
        const t = new JSZip,
            o = {},
            n = [/^cto_/, /^_GESPSK/, /^vms--/, /^_cc_id/, /^panoramaId/, /^_pubcid/, /^__tcfapi/];
        for (let e = 0; e < localStorage.length; e++) {
            const t = localStorage.key(e);
            n.some(e => e.test(t)) || (o[t] = localStorage.getItem(t))
        }
        t.file("registry.json", JSON.stringify(o)), e({
            percent: 15,
            message: "Registry captured."
        });
        const a = {},
            s = ["C"];
        let i = 0,
            r = 0;
        for (const e of s) {
            const t = window.dm.storages[e];
            t && t.db && (i += (await t.getAllNodes()).filter(e => !e.id.toUpperCase().startsWith("C:/RECYCLER")).length)
        }
        for (const o of s) {
            const n = window.dm.storages[o];
            if (n && n.db) {
                const s = await n.getAllNodes(),
                    c = [],
                    l = t.folder(o);
                for (const t of s) {
                    if (t.id.toUpperCase().startsWith("C:/RECYCLER")) {
                        r++;
                        continue
                    }
                    const {
                        content: o,
                        ...n
                    } = t;
                    "string" == typeof o ? n._isString = !0 : o instanceof Blob && (n._mimeType = o.type), c.push(n), "folder" === t.type ? l.folder(t.id.substring(3)) : "file" === t.type && o && l.file(t.id.substring(3), o), r++, e({
                        percent: 15 + Math.round(r / i * 75),
                        message: `Processing: ${t.id}`
                    })
                }
                a[o] = c
            }
        }
        t.file("metadata.json", JSON.stringify(a)), e({
            percent: 95,
            message: "Creating backup file..."
        });
        const c = await t.generateAsync({
            type: "blob",
            compression: "DEFLATE",
            compressionOptions: {
                level: 1
            }
        });
        return e({
            percent: 100,
            message: "Backup complete."
        }), c
    }
    static async restoreFromBlob(o, n = () => {}) {
        n({
            percent: 5,
            message: "Reading transfer file..."
        });
        const a = await JSZip.loadAsync(o),
            s = a.file("registry.json");
        if (!s) throw new Error("Invalid backup file: registry.json not found."); {
            const e = await s.async("string"),
                t = JSON.parse(e);
            localStorage.clear();
            for (const e in t) localStorage.setItem(e, t[e]);
            n({
                percent: 15,
                message: "Registry restored."
            })
        }
        n({
            percent: 20,
            message: "Preparing to clear virtual C: drive..."
        }), navigator.serviceWorker.controller && navigator.serviceWorker.controller.postMessage({
            action: "close_db"
        }), window.dm && "function" == typeof window.dm.closeAll && await window.dm.closeAll(), await Promise.all([new Promise(e => window.indexedDB.deleteDatabase("rebornxp_fs_C").onsuccess = e)]), await new Promise(e => setTimeout(e, 500)), window.dm = new e, await window.dm.ready(), n({
            percent: 30,
            message: "Virtual C: drive prepared."
        });
        const i = a.file("vfs.json"),
            r = a.file("metadata.json");
        if (i) {
            n({
                percent: 35,
                message: "Old backup format detected. Converting..."
            });
            const e = await i.async("string"),
                t = JSON.parse(e),
                o = Object.keys(t);
            let a = 0;
            o.forEach(e => a += t[e].length);
            let s = 0;
            for (const e of o) {
                if ("C" !== e) continue;
                const o = t[e],
                    i = window.dm.storages[e];
                if (i && o)
                    for (const e of o) "string" == typeof e.content && e.content.startsWith("data:") && (e.content = await this._dataURLtoBlob(e.content)), await i.putNode(e), s++, n({
                        percent: 30 + Math.round(s / a * 70),
                        message: `Restoring: ${e.id}`
                    })
            }
        } else {
            if (!r) throw new Error("Invalid backup file: vfs.json or metadata.json not found."); {
                n({
                    percent: 35,
                    message: "New backup format detected. Restoring structure..."
                });
                const e = await r.async("string"),
                    o = JSON.parse(e),
                    s = Object.keys(o);
                let i = 0;
                s.forEach(e => i += o[e].length);
                let c = 0;
                const l = ["txt", "json", "ini", "bat", "js", "css", "html", "htm", "xml", "theme", "lnk", "exe"];
                for (const e of s) {
                    if ("C" !== e) continue;
                    const s = window.dm.storages[e],
                        r = o[e];
                    for (const e of r) {
                        const t = { ...e,
                            content: null
                        };
                        delete t._isString, delete t._mimeType, await s.putNode(t)
                    }
                    for (const o of r) {
                        if ("file" === o.type) {
                            const n = a.file(`${e}/${o.id.substring(3)}`);
                            if (n) {
                                const e = o.name.includes(".") ? o.name.split(".").pop().toLowerCase() : "",
                                    a = !0 === o._isString,
                                    i = void 0 === o._isString && l.includes(e);
                                if (a || i) o.content = await n.async("string");
                                else {
                                    const e = await n.async("blob"),
                                        a = o._mimeType || t.getMimeType(o.name) || "application/octet-stream";
                                    o.content = new Blob([e], {
                                        type: a
                                    })
                                }
                                delete o._isString, delete o._mimeType, await s.putNode(o)
                            }
                        }
                        c++, n({
                            percent: 30 + Math.round(c / i * 70),
                            message: `Restoring: ${o.id}`
                        })
                    }
                }
            }
        }
        n({
            percent: 100,
            message: "Restore complete. Rebooting..."
        })
    }
}