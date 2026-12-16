import {
    IDBStorage as t
} from "./VFS/IDBStorage.js?v=3.2.5";
export class DiskManager extends EventTarget {
    storages = {};
    _isReady = !1;
    _readyPromise;
    static RECYCLE_BIN_PATH = "C:/RECYCLER";
    static USER_PROFILES_BASE_PATH = "C:/Documents and Settings";
    static DEFAULT_USER_PROFILE_TEMPLATE_NAME_IN_JSON = "Default User";
    constructor() {
        super(), this.storages.C = new t("C"), this.storages.D = new t("D"), this.storages.E = new t("E"), this._readyPromise = this._initializeStorages(), this._readyPromise.catch(t => {
            alert("CRITICAL BOOT ERROR: DiskManager failed to initialize. Check console. Details: " + t.message)
        })
    }
    async _initializeStorages() {
        try {
            await this.storages.C._getDB(), await this.storages.D._getDB(), await this.storages.E._getDB(), this._isReady = !0;
            const t = this._getStorage("C"),
                e = [{
                    path: DiskManager.USER_PROFILES_BASE_PATH,
                    name: "Documents and Settings",
                    metadata: {}
                }, {
                    path: DiskManager.RECYCLE_BIN_PATH,
                    name: "RECYCLER",
                    metadata: {
                        icon: "recycler empty.png",
                        hidden: !0
                    }
                }];
            for (const a of e) {
                const e = await t.getNode(a.path);
                if (e) a.path !== DiskManager.RECYCLE_BIN_PATH || e.metadata && !0 === e.metadata.hidden || (e.metadata = { ...e.metadata || {},
                    hidden: !0,
                    icon: e.metadata ?.icon || "recycler empty.png"
                }, await t.putNode(e));
                else try {
                    await t.putNode({
                        id: a.path,
                        name: a.name,
                        type: "folder",
                        content: null,
                        createdAt: Date.now(),
                        modifiedAt: Date.now(),
                        metadata: a.metadata
                    })
                } catch (e) {
                    const i = await t.getNode(a.path);
                    if (!i || "folder" !== i.type) throw new Error(`Failed to initialize persistent directory ${a.path}: ${e.message}`)
                }
            }
            this.dispatchEvent(new Event("disksReady"))
        } catch (t) {
            throw alert("Fatal Error: Could not initialize virtual drives. Check console. Details: " + t.message), t
        }
    }
    async ready() {
        return this._isReady ? Promise.resolve() : this._readyPromise
    }
    _getStorage(t) {
        const e = this.storages[t.toUpperCase()];
        if (!e) throw new Error(`Storage for drive ${t}: not found.`);
        return e
    }
    _normalizeAndSplitPath(t) {
        if ("string" != typeof t) throw new Error(`Invalid path input to _normalizeAndSplitPath: ${t}`);
        const e = t.match(/^([A-Za-z]):\/?(.*)/);
        if (!e) throw new Error(`Invalid path format: "${t}"`);
        const a = e[1].toUpperCase();
        let i = ("/" + e[2].replace(/\\/g, "/")).replace(/\/+/g, "/").replace(/\/$/, "");
        return "" === i && (i = "/"), {
            drive: a,
            path: i,
            fullPath: `${a}:${i}`
        }
    }
    _collectNodes(t, e, a) {
        const i = [];
        if (!t || !t.contents) return i;
        for (const [r, o] of Object.entries(t.contents)) {
            if ("." === r || ".." === r) continue;
            const t = e === `${a}:/` ? `${a}:/${r}` : this.join(e, r);
            let n = o.metadata && "object" == typeof o.metadata ? { ...o.metadata
                } : {},
                s = n.icon || o.icon || o.contents && "object" == typeof o.contents && o.contents.icon || null;
            s && (n.icon = s);
            const l = {
                id: t,
                name: r,
                type: "directory" === o.type ? "folder" : "file",
                content: o.contents,
                createdAt: Date.now(),
                modifiedAt: Date.now(),
                metadata: n
            };
            i.push(l), "folder" === l.type && o.contents && i.push(...this._collectNodes(o, t, a))
        }
        return i
    }
    async _processNodeList(t, e, a) {
        for (const a of e) {
            const e = a.content;
            a.content = null, await t.putNode(a), a.content = e
        }
        const i = [],
            r = [];
        for (const t of e) {
            if ("file" !== t.type) continue;
            let e = t.content;
            "string" == typeof e && (e.startsWith("res/") || e.startsWith("./res/")) ? i.push({
                node: t,
                assetPath: e.startsWith("./") ? e.substring(2) : e
            }) : r.push({
                node: t,
                fileContentFromJSON: e
            })
        }
        for (const e of r) {
            const {
                node: a,
                fileContentFromJSON: i
            } = e, r = await t.getNode(a.id);
            if (r) {
                let e;
                e = Array.isArray(i) ? i.join(",") : "object" == typeof i && null !== i ? i.action ? JSON.stringify(i) : "" : String(i || ""), r.content = e, await t.putNode(r)
            }
        }
        for (let e = 0; e < i.length; e += 20) {
            const r = i.slice(e, e + 20).map(e => (async () => {
                const {
                    node: i,
                    assetPath: r
                } = e;
                try {
                    const e = await fetch(r);
                    if (!e.ok) throw new Error(`Fetch failed for ${r}: ${e.statusText} (${e.status})`);
                    const a = r.split(".").pop().toLowerCase();
                    let o;
                    o = ["html", "htm", "txt", "json", "js", "css", "xml", "ini"].includes(a) ? await e.text() : await e.blob();
                    const n = await t.getNode(i.id);
                    n && (n.content = o, await t.putNode(n))
                } catch (t) {} finally {
                    if (a && a.total > 0) {
                        a.completed++;
                        const t = a.eventName || "vfs:progress";
                        this.dispatchEvent(new CustomEvent(t, {
                            detail: {
                                completed: a.completed,
                                total: a.total
                            }
                        }))
                    }
                }
            })());
            await Promise.all(r)
        }
    }
    async _recursiveCreateFromJSON(t, e, a, i, r = "vfs:progress") {
        const o = this._collectNodes(a, e, i),
            n = {
                completed: 0,
                total: o.filter(t => "file" === t.type && "string" == typeof t.content && t.content.startsWith("res/")).length,
                eventName: r
            };
        await this._processNodeList(t, o, n)
    }
    async populateCoreSystemDrive(t = !1) {
        await this.ready();
        const e = window.APP_VERSION || "0.0.0";
        if (localStorage.getItem("cDriveSystemVersion") === e && !t) return void this.dispatchEvent(new CustomEvent("drivePopulated", {
            detail: {
                drive: "C",
                status: "already_populated",
                type: "system"
            }
        }));
        let a;
        this.dispatchEvent(new CustomEvent("drivePopulationStart", {
            detail: {
                drive: "C",
                type: "system"
            }
        }));
        try {
            const t = await fetch("res/data/drive_c_system.json");
            if (!t.ok) throw new Error(`Failed to fetch system base for C: ${t.statusText}`);
            a = await t.json()
        } catch (t) {
            throw this.dispatchEvent(new CustomEvent("drivePopulationError", {
                detail: {
                    drive: "C",
                    error: t.message,
                    type: "system"
                }
            })), t
        }
        const i = this._getStorage("C");
        try {
            const t = "C:/";
            await i.getNode(t) || await i.putNode({
                id: t,
                name: "",
                type: "folder",
                content: null,
                createdAt: Date.now(),
                modifiedAt: Date.now(),
                metadata: {}
            }), await i.getNode(DiskManager.USER_PROFILES_BASE_PATH) || await this.mkdir(DiskManager.USER_PROFILES_BASE_PATH);
            const e = ["C:/WINDOWS", "C:/BOOT.INI", `${DiskManager.USER_PROFILES_BASE_PATH}/${DiskManager.DEFAULT_USER_PROFILE_TEMPLATE_NAME_IN_JSON}`];
            for (const t of e) {
                const e = await i.getNode(t);
                e && ("folder" === e.type ? await i.deleteFolderRecursive(t) : await i.deleteNode(t))
            }
            await this._recursiveCreateFromJSON(i, t, a, "C", "vfs:progress"), this.dispatchEvent(new CustomEvent("drivePopulated", {
                detail: {
                    drive: "C",
                    status: "success",
                    type: "system"
                }
            }))
        } catch (t) {
            throw this.dispatchEvent(new CustomEvent("drivePopulationError", {
                detail: {
                    drive: "C",
                    error: t.message,
                    type: "system"
                }
            })), t
        }
    }
    async populateEDriveFromJSON(t = !1) {
        await this.ready();
        const e = "E",
            a = window.APP_VERSION || "0.0.0";
        if (localStorage.getItem("eDriveVersion") === a && !t) return void this.dispatchEvent(new CustomEvent("drivePopulated", {
            detail: {
                drive: e,
                status: "already_populated"
            }
        }));
        const i = this._getStorage(e);
        if (await i.getNode("E:/")) {
            const t = await i.listChildren("E:/");
            for (const e of t) "folder" === e.type ? await i.deleteFolderRecursive(e.id) : await i.deleteNode(e.id)
        }
        let r;
        this.dispatchEvent(new CustomEvent("drivePopulationStart", {
            detail: {
                drive: e
            }
        }));
        try {
            const t = await fetch("res/data/drive_e_goodies.json");
            if (!t.ok) throw new Error(`Failed to fetch drive_e_goodies.json: ${t.statusText}`);
            r = await t.json()
        } catch (t) {
            throw this.dispatchEvent(new CustomEvent("drivePopulationError", {
                detail: {
                    drive: e,
                    error: t.message
                }
            })), t
        }
        try {
            const t = `${e.toUpperCase()}:/`;
            await i.getNode(t) || await i.putNode({
                id: t,
                name: "",
                type: "folder",
                content: null,
                createdAt: Date.now(),
                modifiedAt: Date.now(),
                metadata: {}
            }), await this._recursiveCreateFromJSON(i, t, r, e, "vfs:progress-e"), this.dispatchEvent(new CustomEvent("drivePopulated", {
                detail: {
                    drive: e,
                    status: "success"
                }
            }))
        } catch (t) {
            throw this.dispatchEvent(new CustomEvent("drivePopulationError", {
                detail: {
                    drive: e,
                    error: t.message
                }
            })), t
        }
    }
    async open(t, e = !1) {
        await this.ready();
        const {
            drive: a,
            path: i,
            fullPath: r
        } = this._normalizeAndSplitPath(t), o = this._getStorage(a);
        let n = await o.getNode(r);
        if (!n && e && "/" !== i) {
            const t = this.dirname(r),
                e = await o.getNode(t);
            if (!e || "folder" !== e.type) return null;
            n = {
                id: r,
                name: this.basename(r),
                type: "file",
                content: "",
                createdAt: Date.now(),
                modifiedAt: Date.now(),
                metadata: {}
            }, await o.putNode(n)
        }
        return n
    }
    async readFile(t) {
        const e = await this.open(t);
        if (e && "file" === e.type) return e.content;
        if (e && "file" !== e.type) throw new Error(`"${t}" is not a file.`);
        return null
    }
    async writeFile(t, e, a = {}) {
        await this.ready();
        const {
            drive: i,
            path: r,
            fullPath: o
        } = this._normalizeAndSplitPath(t), n = this._getStorage(i);
        let s = await n.getNode(o);
        if (s && "folder" === s.type) throw new Error(`Cannot write to "${t}", it's a folder.`);
        if (s) s.content = e, s.modifiedAt = Date.now(), a.metadata && (s.metadata = { ...s.metadata,
            ...a.metadata
        });
        else {
            const t = this.dirname(o),
                i = await n.getNode(t);
            if (!i || "folder" !== i.type) throw new Error(`Cannot create file, parent folder "${t}" not found or is not a folder.`);
            s = {
                id: o,
                name: this.basename(o),
                type: "file",
                content: e,
                createdAt: Date.now(),
                modifiedAt: Date.now(),
                metadata: a.metadata || {}
            }
        }
        await n.putNode(s), a.suppressEvents || this.dispatchEvent(new CustomEvent("fileChanged", {
            detail: {
                path: o,
                type: "write"
            }
        }))
    }
    async mkdir(t, e = {}) {
        await this.ready();
        const {
            drive: a,
            path: i,
            fullPath: r
        } = this._normalizeAndSplitPath(t), o = this._getStorage(a);
        if (await o.getNode(r)) {
            const t = [`${DiskManager.USER_PROFILES_BASE_PATH}/Default User`, `${DiskManager.USER_PROFILES_BASE_PATH}/All Users`].some(t => r.startsWith(t));
            if (r === DiskManager.RECYCLE_BIN_PATH || r === DiskManager.USER_PROFILES_BASE_PATH);
            else if (t && localStorage.getItem("cDriveSystemVersion") !== window.APP_VERSION);
            else if (!t) throw new Error(`Folder or file "${r}" already exists.`)
        }
        if ("/" !== i) {
            const t = this.dirname(r),
                e = await o.getNode(t);
            if (!e || "folder" !== e.type) throw new Error(`Cannot create folder, parent "${t}" not found or is not a folder.`)
        }
        const n = {
            id: r,
            name: this.basename(r),
            type: "folder",
            content: null,
            createdAt: Date.now(),
            modifiedAt: Date.now(),
            metadata: e.metadata || {}
        };
        return await o.putNode(n), e.suppressEvents || this.dispatchEvent(new CustomEvent("fileChanged", {
            detail: {
                path: r,
                type: "mkdir"
            }
        })), n
    }
    async list(t) {
        await this.ready();
        const {
            drive: e,
            path: a,
            fullPath: i
        } = this._normalizeAndSplitPath(t), r = this._getStorage(e), o = await r.getNode(i);
        return o && "folder" === o.type ? r.listChildren(i) : []
    }
    async rename(t, e) {
        if (await this.ready(), !e || e.match(/[\\\/:\*\?"<>\|]/g)) throw new Error(`Invalid new name: "${e}"`);
        if ("string" != typeof t || !t.trim()) throw new Error(`Invalid old path for rename: "${t}"`);
        const {
            drive: a,
            path: i,
            fullPath: r
        } = this._normalizeAndSplitPath(t), o = this._getStorage(a), n = await o.getNode(r);
        if (!n) throw new Error(`"${r}" not found for rename.`);
        if ("/" === i) throw new Error("Cannot rename root directory.");
        if ([DiskManager.USER_PROFILES_BASE_PATH.toUpperCase(), DiskManager.RECYCLE_BIN_PATH.toUpperCase(), `${DiskManager.USER_PROFILES_BASE_PATH}/Default User`.toUpperCase(), `${DiskManager.USER_PROFILES_BASE_PATH}/All Users`.toUpperCase()].includes(r.toUpperCase())) throw new Error(`Cannot rename the system folder "${r}".`);
        const s = this.dirname(r),
            l = this.join(s, e);
        if (await o.getNode(l)) throw new Error(`"${l}" already exists.`);
        if ("folder" === n.type) {
            const t = [],
                a = new Map,
                i = async (e, r) => {
                    const n = await o.listChildren(e);
                    for (const e of n) {
                        const o = this.join(r, e.name);
                        a.set(e.id, o), t.push({
                            oldNode: e,
                            newId: o
                        }), "folder" === e.type && await i(e.id, o)
                    }
                };
            a.set(r, l), await i(r, l);
            const s = await o._getTransaction("readwrite"),
                d = [];
            for (const e of t) {
                const t = { ...e.oldNode,
                    id: e.newId,
                    name: this.basename(e.newId),
                    modifiedAt: Date.now()
                };
                d.push(t)
            }
            const c = { ...n,
                id: l,
                name: e,
                modifiedAt: Date.now()
            };
            d.push(c);
            for (const t of d) await new Promise((e, a) => {
                const i = s.put(t);
                i.onsuccess = e, i.onerror = a
            });
            for (let e = t.length - 1; e >= 0; e--) await new Promise((a, i) => {
                const r = s.delete(t[e].oldNode.id);
                r.onsuccess = a, r.onerror = i
            });
            await new Promise((t, e) => {
                const a = s.delete(r);
                a.onsuccess = t, a.onerror = e
            })
        } else {
            const t = { ...n,
                id: l,
                name: e,
                modifiedAt: Date.now()
            };
            await o.putNode(t), await o.deleteNode(r)
        }
        this.dispatchEvent(new CustomEvent("fileChanged", {
            detail: {
                oldPath: r,
                newPath: l,
                type: "rename"
            }
        }))
    }
    async moveToRecycleBin(t) {
        await this.ready();
        const {
            drive: e,
            path: a,
            fullPath: i
        } = this._normalizeAndSplitPath(t), r = this._getStorage(e), o = await r.getNode(i);
        if (!o) throw new Error(`"${i}" not found to move to Recycle Bin.`);
        if ("/" === a) throw new Error("Cannot move root directory to Recycle Bin.");
        if (i.startsWith(DiskManager.RECYCLE_BIN_PATH)) throw new Error("Cannot move items already in the Recycle Bin to the Recycle Bin.");
        if ([DiskManager.USER_PROFILES_BASE_PATH.toUpperCase(), `${DiskManager.USER_PROFILES_BASE_PATH}/Default User`.toUpperCase(), `${DiskManager.USER_PROFILES_BASE_PATH}/All Users`.toUpperCase()].includes(i.toUpperCase())) throw new Error(`Cannot move the system folder "${i}" to Recycle Bin.`);
        let n = o.name,
            s = 1,
            l = this.join(DiskManager.RECYCLE_BIN_PATH, n);
        for (; await r.getNode(l);) {
            const t = n.includes(".") ? n.substring(n.lastIndexOf(".")) : "",
                e = n.includes(".") ? n.substring(0, n.lastIndexOf(".")) : n;
            n = `${e} (${s})${t}`, l = this.join(DiskManager.RECYCLE_BIN_PATH, n), s++
        }
        const d = o.id,
            c = async (t, e) => {
                const a = this.basename(e),
                    i = { ...t,
                        id: e,
                        name: a,
                        metadata: { ...t.metadata,
                            originalPath: t.id,
                            recycledAt: Date.now()
                        },
                        modifiedAt: Date.now()
                    };
                if ("folder" === t.type) {
                    i.content = null, await r.putNode(i);
                    const e = await r.listChildren(t.id);
                    for (const t of e) await c(t, this.join(i.id, t.name))
                } else await r.putNode(i);
                await r.deleteNode(t.id)
            };
        await c(o, l), this.dispatchEvent(new CustomEvent("fileChanged", {
            detail: {
                path: d,
                type: "recycle",
                newPath: l
            }
        })), this.dispatchEvent(new CustomEvent("recycleBinChanged"))
    }
    async restoreFromRecycleBin(t) {
        await this.ready();
        const {
            drive: e,
            path: a,
            fullPath: i
        } = this._normalizeAndSplitPath(t), r = this._getStorage(e), o = await r.getNode(i);
        if (!o) throw new Error(`Recycled item "${i}" not found.`);
        if (!o.metadata || !o.metadata.originalPath) throw new Error(`Recycled item "${i}" is missing original path information.`);
        const n = o.metadata.originalPath;
        let s = n,
            l = 1;
        for (; await r.getNode(s) && s !== o.id;) {
            const t = this.basename(n),
                e = t.includes(".") ? t.substring(t.lastIndexOf(".")) : "",
                a = `${t.includes(".")?t.substring(0,t.lastIndexOf(".")):t} (Restored ${l})${e}`;
            s = this.join(this.dirname(n), a), l++
        }
        const d = async (t, e) => {
            const {
                originalPath: a,
                recycledAt: i,
                ...o
            } = t.metadata, n = { ...t,
                id: e,
                name: this.basename(e),
                metadata: o,
                modifiedAt: Date.now()
            };
            if ("folder" === t.type) {
                n.content = null, await r.putNode(n);
                const e = await r.listChildren(t.id);
                for (const t of e) {
                    const e = t.metadata.originalPath ? this.basename(t.metadata.originalPath) : t.name;
                    await d(t, this.join(n.id, e))
                }
            } else await r.putNode(n);
            await r.deleteNode(t.id)
        };
        return await d(o, s), this.dispatchEvent(new CustomEvent("fileChanged", {
            detail: {
                path: s,
                type: "restore",
                oldPath: i
            }
        })), this.dispatchEvent(new CustomEvent("recycleBinChanged")), s
    }
    async permanentDelete(t, e = {}) {
        await this.ready();
        const {
            drive: a,
            path: i,
            fullPath: r
        } = this._normalizeAndSplitPath(t), o = this._getStorage(a), n = await o.getNode(r);
        if (n) {
            if ("/" === i) throw new Error("Cannot delete root directory.");
            if ([DiskManager.USER_PROFILES_BASE_PATH.toUpperCase(), `${DiskManager.USER_PROFILES_BASE_PATH}/Default User`.toUpperCase(), `${DiskManager.USER_PROFILES_BASE_PATH}/All Users`.toUpperCase()].includes(r.toUpperCase()) && !r.startsWith(DiskManager.RECYCLE_BIN_PATH + "/")) throw new Error(`Cannot permanently delete the system folder "${r}".`);
            "folder" === n.type ? await o.deleteFolderRecursive(r) : await o.deleteNode(r), e.suppressEvents || (this.dispatchEvent(new CustomEvent("fileChanged", {
                detail: {
                    path: r,
                    type: "delete_permanent"
                }
            })), r.startsWith(DiskManager.RECYCLE_BIN_PATH) && this.dispatchEvent(new CustomEvent("recycleBinChanged")))
        }
    }
    async getRecycleBinStatus() {
        await this.ready();
        try {
            const t = await this.list(DiskManager.RECYCLE_BIN_PATH);
            return {
                isEmpty: 0 === t.length,
                count: t.length
            }
        } catch (t) {
            return {
                isEmpty: !0,
                count: 0,
                error: !0
            }
        }
    }
    async delete(t) {
        return await this.ready(), t.startsWith(DiskManager.RECYCLE_BIN_PATH) ? this.permanentDelete(t) : this.moveToRecycleBin(t)
    }
    async copy(t, e) {
        await this.ready();
        const {
            drive: a,
            fullPath: i
        } = this._normalizeAndSplitPath(t), {
            drive: r,
            fullPath: o
        } = this._normalizeAndSplitPath(e), n = this._getStorage(a), s = this._getStorage(r), l = await n.getNode(i);
        if (!l) throw new Error(`Source "${i}" not found.`);
        const d = await s.getNode(o);
        if (!d || "folder" !== d.type) throw new Error(`Destination "${o}" is not a valid folder.`);
        let c = l.name,
            h = 1,
            w = this.join(o, c);
        for (; await s.getNode(w);) {
            const t = c.includes(".") ? c.substring(c.lastIndexOf(".")) : "";
            constbase = c.includes(".") ? c.substring(0, c.lastIndexOf(".")) : c, c = `${base} (${h})${t}`, w = this.join(o, c), h++
        }
        const f = async (t, e) => {
            const a = { ...t,
                id: e,
                name: this.basename(e),
                createdAt: Date.now(),
                modifiedAt: Date.now()
            };
            if ("file" === t.type) await s.putNode(a);
            else if ("folder" === t.type) {
                a.content = null, await s.putNode(a);
                const i = await n.listChildren(t.id);
                for (const t of i) await f(t, this.join(e, t.name))
            }
        };
        await f(l, w), this.dispatchEvent(new CustomEvent("fileChanged", {
            detail: {
                path: o,
                type: "create",
                name: this.basename(w)
            }
        }))
    }
    async move(t, e) {
        await this.ready();
        const {
            drive: a,
            fullPath: i
        } = this._normalizeAndSplitPath(t), {
            drive: r,
            fullPath: o
        } = this._normalizeAndSplitPath(e);
        if ([DiskManager.USER_PROFILES_BASE_PATH.toUpperCase(), `${DiskManager.USER_PROFILES_BASE_PATH}/Default User`.toUpperCase(), `${DiskManager.USER_PROFILES_BASE_PATH}/All Users`.toUpperCase(), DiskManager.RECYCLE_BIN_PATH.toUpperCase()].includes(i.toUpperCase())) throw new Error(`Cannot move the system folder "${i}".`);
        if (a === r && this.dirname(i) === o) {
            let t = this.basename(i),
                e = 1,
                r = this.join(o, t);
            const n = this._getStorage(a);
            for (; await n.getNode(r) && r !== i;) {
                const a = t.includes(".") ? t.substring(t.lastIndexOf(".")) : "",
                    i = t.includes(".") ? t.substring(0, t.lastIndexOf(".")) : t;
                t = `${i} (${e})${a}`, r = this.join(o, t), e++
            }
            return r !== i ? this.rename(i, t) : void 0
        }
        await this.copy(t, e), await this.permanentDelete(t)
    }
    dirname(t) {
        const {
            drive: e,
            path: a
        } = this._normalizeAndSplitPath(t);
        if ("/" === a) return `${e}:/`;
        const i = a.lastIndexOf("/");
        return `${e}:${0===i?"/":a.substring(0,i)}`
    }
    basename(t) {
        const {
            path: e
        } = this._normalizeAndSplitPath(t);
        return "/" === e ? "" : e.substring(e.lastIndexOf("/") + 1)
    }
    join(t, e) {
        const {
            drive: a,
            path: i
        } = this._normalizeAndSplitPath(t), r = e.replace(/\\/g, "/").replace(/^\/+/, "");
        return "/" === i ? `${a}:/${r}` : `${a}:${i}/${r}`.replace(/\/+/g, "/")
    }
    getVfsUrl(t) {
        return "string" == typeof t && t ? `/vfs/${t}` : ""
    }
    async closeAll() {
        for (const t in this.storages) await this.storages[t].close()
    }
}