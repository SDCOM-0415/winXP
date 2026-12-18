import {
    IDBStorage as t
} from "./VFS/IDBStorage.js?v=3.2.47";
export class DiskManager extends EventTarget {
    storages = {};
    _isReady = !1;
    _readyPromise;
    static RECYCLE_BIN_PATH = "C:/RECYCLER";
    static USER_PROFILES_BASE_PATH = "C:/Documents and Settings";
    static DEFAULT_USER_PROFILE_TEMPLATE_NAME_IN_JSON = "Default User";
    constructor() {
        super(), this.storages.C = new t("C"), this.storages.D = new t("D"), this.storages.E = new t("E"), this._readyPromise = this._initializeStorages(), this._readyPromise.catch(t => {
            xpAlert("严重启动错误：DiskManager 初始化失败。请查看控制台。详细信息：" + t.message, "Windows XP", "error")
        })
    }
    async _initializeStorages() {
        try {
            await Promise.all([this.storages.C._getDB(), this.storages.D._getDB(), this.storages.E._getDB()]);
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
                    if (!i || "folder" !== i.type) throw new Error(`初始化持久目录 ${a.path} 失败：${e.message}`)
                }
            }
            await this._recoverLegacyRecycleBin();
            this._isReady = true;
            this.dispatchEvent(new Event("disksReady"))
        } catch (t) {
            throw xpAlert("致命错误：无法初始化虚拟驱动器。请查看控制台。详细信息：" + t.message, "Windows XP", "error"), t
        }
    }
    async ready() {
        return this._isReady ? Promise.resolve() : this._readyPromise
    }
    _getStorage(t) {
        const e = this.storages[t.toUpperCase()];
        if (!e) throw new Error(`找不到驱动器 ${t}: 的存储。`);
        return e
    }
    _normalizeAndSplitPath(t) {
        if ("string" != typeof t) throw new Error(`_normalizeAndSplitPath 的路径输入无效：${t}`);
        const e = t.match(/^([A-Za-z]):\/?(.*)/);
        if (!e) throw new Error(`路径格式无效："${t}"`);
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
        await Promise.all(e.map(async a => {
            const e = a.content;
            a.content = null, await t.putNode(a), a.content = e
        }));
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
        await Promise.all(r.map(async e => {
            const {
                node: a,
                fileContentFromJSON: i
            } = e, r = await t.getNode(a.id);
            if (r) {
                let e;
                e = Array.isArray(i) ? i.join(",") : "object" == typeof i && null !== i ? i.action ? JSON.stringify(i) : "" : String(i || ""), r.content = e, await t.putNode(r)
            }
        }));
        for (let e = 0; e < i.length; e += 32) {
            const r = i.slice(e, e + 32).map(e => (async () => {
                const {
                    node: i,
                    assetPath: r
                } = e;
                try {
                    const e = await fetch(r);
                    if (!e.ok) throw new Error(`获取 ${r} 失败：${e.statusText} (${e.status})`);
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
            if (!t.ok) throw new Error(`获取 C: 系统基础数据失败：${t.statusText}`);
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
            if (!t.ok) throw new Error(`获取 drive_e_goodies.json 失败：${t.statusText}`);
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
        if (e && "file" !== e.type) throw new Error(`"${t}" 不是文件。`);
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
        if (s && "folder" === s.type) throw new Error(`无法写入"${t}"，它是一个文件夹。`);
        if (s) s.content = e, s.modifiedAt = Date.now(), a.metadata && (s.metadata = { ...s.metadata,
            ...a.metadata
        });
        else {
            const t = this.dirname(o),
                i = await n.getNode(t);
            if (!i || "folder" !== i.type) throw new Error(`无法创建文件，父文件夹"${t}"不存在或不是文件夹。`);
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
            if (!e || "folder" !== e.type) throw new Error(`无法创建文件夹，父文件夹"${t}"不存在或不是文件夹。`)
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
        if (await this.ready(), !e || e.match(/[\\\/:\*\?"<>\|]/g)) throw new Error(`新名称无效："${e}"`);
        if ("string" != typeof t || !t.trim()) throw new Error(`重命名的原路径无效："${t}"`);
        const {
            drive: a,
            path: i,
            fullPath: r
        } = this._normalizeAndSplitPath(t), o = this._getStorage(a), n = await o.getNode(r);
        if (!n) throw new Error(`找不到要重命名的"${r}"。`);
        if ("/" === i) throw new Error("无法重命名根目录。");
        if ([DiskManager.USER_PROFILES_BASE_PATH.toUpperCase(), DiskManager.RECYCLE_BIN_PATH.toUpperCase(), `${DiskManager.USER_PROFILES_BASE_PATH}/Default User`.toUpperCase(), `${DiskManager.USER_PROFILES_BASE_PATH}/All Users`.toUpperCase()].includes(r.toUpperCase())) throw new Error(`无法重命名系统文件夹"${r}"。`);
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
    async _recoverLegacyRecycleBin() {
        // 旧版本会把 C:/RECYCLER/... 键写入原盘数据库。只迁移原盘信息匹配的项目。
        const bin = DiskManager.RECYCLE_BIN_PATH,
            target = this._getStorage(this._normalizeAndSplitPath(bin).drive);
        if ((await target.getNode(bin))?.type !== "folder") return;
        for (const source of Object.values(this.storages)) {
            if (source === target) continue;
            const items = await source.listChildren(bin).catch(error => {
                console.warn("暂时无法读取旧版回收站。", error);
                return []
            });
            for (const node of items) {
                if (!node.metadata?.originalPath) continue;
                try {
                    const { drive, path } = this._normalizeAndSplitPath(node.metadata.originalPath);
                    if (drive !== source.driveLetter || path === "/") continue;
                    const destination = await this._availablePath(target, node.id, node.type);
                    await this._transferTree(source, target, node, destination, { removeSource: true })
                } catch (error) {
                    // 空间不足时保留原件，不能阻断桌面启动。
                    console.warn("旧版回收站项目迁移失败，已保留原件。", error)
                }
            }
        }
    }
    async moveToRecycleBin(t) {
        await this.ready();
        const { drive, path, fullPath } = this._normalizeAndSplitPath(t),
            source = this._getStorage(drive),
            bin = DiskManager.RECYCLE_BIN_PATH,
            target = this._getStorage(this._normalizeAndSplitPath(bin).drive),
            node = await source.getNode(fullPath);
        if (!node) throw new Error(`找不到要移到回收站的"${fullPath}"。`);
        if (path === "/") throw new Error("无法将根目录移到回收站。");
        if (fullPath === bin || fullPath.startsWith(bin + "/")) throw new Error("无法将已在回收站中的项目移到回收站。");
        if ([DiskManager.USER_PROFILES_BASE_PATH, `${DiskManager.USER_PROFILES_BASE_PATH}/Default User`,
            `${DiskManager.USER_PROFILES_BASE_PATH}/All Users`
        ].some(item => item.toUpperCase() === fullPath.toUpperCase())) throw new Error(`无法将系统文件夹"${fullPath}"移到回收站。`);
        if ((await target.getNode(bin))?.type !== "folder") throw new Error("找不到回收站文件夹。");
        const destination = await this._availablePath(target, this.join(bin, node.name), node.type);
        await this._transferTree(source, target, node, destination, {
            removeSource: true,
            prepare(copy, original) {
                copy.metadata = { ...original.metadata, originalPath: original.id, recycledAt: copy.modifiedAt }
            }
        });
        this.dispatchEvent(new CustomEvent("fileChanged", {
            detail: { path: fullPath, type: "recycle", newPath: destination }
        }));
        this.dispatchEvent(new CustomEvent("recycleBinChanged"));
        return destination
    }
    async restoreFromRecycleBin(t) {
        await this.ready();
        const { drive, fullPath } = this._normalizeAndSplitPath(t),
            source = this._getStorage(drive),
            bin = DiskManager.RECYCLE_BIN_PATH,
            node = await source.getNode(fullPath);
        if (!fullPath.startsWith(bin + "/") || !node) throw new Error(`找不到回收站项目"${fullPath}"。`);
        if (!node.metadata?.originalPath) throw new Error(`回收站项目"${fullPath}"缺少原始路径信息。`);
        const original = this._normalizeAndSplitPath(node.metadata.originalPath);
        if (original.path === "/" || original.fullPath === bin || original.fullPath.startsWith(bin + "/")) {
            throw new Error(`回收站项目"${fullPath}"的原始路径无效。`)
        }
        const target = this._getStorage(original.drive),
            destination = await this._availablePath(target, original.fullPath, node.type, "Restored "),
            parents = [];
        // 原文件夹可能也已被移走。缺失的父目录与还原内容一起提交，不产生无法访问的孤立文件。
        for (let id = this.dirname(destination); ; id = this.dirname(id)) {
            const parent = await target.getNode(id);
            if (parent?.type === "folder") break;
            if (parent || id === this.dirname(id)) throw new Error(`无法还原，原路径"${id}"不是有效的文件夹。`);
            parents.unshift({
                id, name: this.basename(id), type: "folder", content: null,
                createdAt: Date.now(), modifiedAt: Date.now(), metadata: {}
            })
        }
        await this._transferTree(source, target, node, destination, {
            removeSource: true,
            parents,
            prepare(copy) {
                const { originalPath, recycledAt, ...metadata } = copy.metadata || {};
                copy.metadata = metadata
            }
        });
        this.dispatchEvent(new CustomEvent("fileChanged", {
            detail: { path: destination, type: "restore", oldPath: fullPath }
        }));
        this.dispatchEvent(new CustomEvent("recycleBinChanged"));
        return destination
    }
    async permanentDelete(t, e = {}) {
        await this.ready();
        const {
            drive: a,
            path: i,
            fullPath: r
        } = this._normalizeAndSplitPath(t), o = this._getStorage(a), n = await o.getNode(r);
        if (n) {
            if ("/" === i) throw new Error("无法删除根目录。");
            if (r === DiskManager.RECYCLE_BIN_PATH) throw new Error("无法删除回收站文件夹。");
            if ([DiskManager.USER_PROFILES_BASE_PATH.toUpperCase(), `${DiskManager.USER_PROFILES_BASE_PATH}/Default User`.toUpperCase(), `${DiskManager.USER_PROFILES_BASE_PATH}/All Users`.toUpperCase()].includes(r.toUpperCase()) && !r.startsWith(DiskManager.RECYCLE_BIN_PATH + "/")) throw new Error(`无法永久删除系统文件夹"${r}"。`);
            "folder" === n.type ? await o.deleteFolderRecursive(r) : await o.deleteNode(r), e.suppressEvents || (this.dispatchEvent(new CustomEvent("fileChanged", {
                detail: {
                    path: r,
                    type: "delete_permanent"
                }
            })), r.startsWith(DiskManager.RECYCLE_BIN_PATH + "/") && this.dispatchEvent(new CustomEvent("recycleBinChanged")))
        }
    }
    _descendantRange(path) {
        // “/” 的下一个字符是 “0”，区间只匹配 path/ 下的键，不包含同前缀的兄弟目录。
        return IDBKeyRange.bound(`${path}/`, `${path}0`, false, true)
    }
    async _writeTransaction(storage, enqueue) {
        const store = await storage._getTransaction("readwrite"),
            transaction = store.transaction;
        return new Promise((resolve, reject) => {
            transaction.oncomplete = () => resolve();
            transaction.onabort = () => reject(transaction.error || new Error("磁盘写入已中止。"));
            try {
                enqueue(store)
            } catch (error) {
                transaction.abort();
                reject(error)
            }
        })
    }
    async removeEmptyFolder(t) {
        await this.ready();
        const { drive, path, fullPath } = this._normalizeAndSplitPath(t);
        if (path === "/" || [DiskManager.RECYCLE_BIN_PATH, DiskManager.USER_PROFILES_BASE_PATH,
            `${DiskManager.USER_PROFILES_BASE_PATH}/Default User`, `${DiskManager.USER_PROFILES_BASE_PATH}/All Users`
        ].some(item => item.toUpperCase() === fullPath.toUpperCase())) return false;
        let removed = false;
        await this._writeTransaction(this._getStorage(drive), store => {
            // 检查和删除必须在同一事务内，避免误删迁移期间新加入的文件。
            const folder = store.get(fullPath),
                child = store.getKey(this._descendantRange(fullPath));
            child.onsuccess = () => {
                if (folder.result?.type === "folder" && child.result === undefined) {
                    store.delete(fullPath);
                    removed = true
                }
            }
        });
        if (removed) this.dispatchEvent(new CustomEvent("fileChanged", {
            detail: { path: fullPath, type: "delete_permanent" }
        }));
        return removed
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
        const { fullPath } = this._normalizeAndSplitPath(t);
        return fullPath.startsWith(DiskManager.RECYCLE_BIN_PATH + "/") ? this.permanentDelete(fullPath) : this.moveToRecycleBin(fullPath)
    }
    async _availablePath(storage, path, type, label = "") {
        const name = this.basename(path),
            dot = type === "file" ? name.lastIndexOf(".") : -1,
            stem = dot > 0 ? name.slice(0, dot) : name,
            extension = dot > 0 ? name.slice(dot) : "";
        let candidate = path;
        for (let index = 1; await storage.getNode(candidate); index++) {
            candidate = this.join(this.dirname(path), `${stem} (${label}${index})${extension}`)
        }
        return candidate
    }
    async _transferTree(source, target, root, destination, { removeSource = false, prepare, parents = [] } = {}) {
        // 先读取完整子树，写入期间不再遍历变化中的目标目录。
        let nodes = [root];
        if (root.type === "folder") {
            const store = await source._getTransaction();
            const children = await new Promise((resolve, reject) => {
                const request = store.getAll(this._descendantRange(root.id));
                request.onsuccess = () => resolve(request.result);
                request.onerror = () => reject(request.error)
            });
            nodes = nodes.concat(children)
        }
        const remove = store => {
            // 复制期间若有文件被新增或改写，放弃删除整棵源树。
            if (root.type === "folder") {
                const count = store.count(this._descendantRange(root.id));
                count.onsuccess = () => {
                    if (count.result !== nodes.length - 1) store.transaction.abort()
                }
            }
            for (const node of nodes) {
                const current = store.get(node.id);
                current.onsuccess = () => {
                    if (!current.result || current.result.modifiedAt !== node.modifiedAt) store.transaction.abort()
                };
                store.delete(node.id)
            }
        };
        const now = Date.now();
        await this._writeTransaction(target, store => {
            for (const parent of parents) store.add(parent);
            for (const node of nodes) {
                const id = destination + node.id.slice(root.id.length);
                const copy = { ...node, id, name: this.basename(id), modifiedAt: now };
                if (node.type === "folder") copy.content = null;
                if (prepare) prepare(copy, node);
                store.add(copy)
            }
            if (removeSource && source === target) remove(store)
        });
        // 不同盘是独立的 IndexedDB。目标事务提交后才能删除源，不能只等单条请求成功。
        if (removeSource && source !== target) await this._writeTransaction(source, remove)
    }
    async copy(t, e) {
        return this._copyOrMove(t, e, false)
    }
    async move(t, e) {
        return this._copyOrMove(t, e, true)
    }
    async _copyOrMove(t, e, move) {
        await this.ready();
        const { drive, path, fullPath } = this._normalizeAndSplitPath(t),
            { drive: targetDrive, fullPath: folder } = this._normalizeAndSplitPath(e),
            source = this._getStorage(drive),
            target = this._getStorage(targetDrive);
        if (path === "/") throw new Error("无法复制或移动根目录。");
        if (move && [DiskManager.USER_PROFILES_BASE_PATH, `${DiskManager.USER_PROFILES_BASE_PATH}/Default User`,
            `${DiskManager.USER_PROFILES_BASE_PATH}/All Users`, DiskManager.RECYCLE_BIN_PATH
        ].some(item => item.toUpperCase() === fullPath.toUpperCase())) throw new Error(`无法移动系统文件夹"${fullPath}"。`);
        const node = await source.getNode(fullPath);
        if (!node) throw new Error(`找不到源"${fullPath}"。`);
        if (node.type === "folder" && (folder === fullPath || folder.startsWith(fullPath + "/"))) {
            throw new Error("无法将文件夹复制或移动到其自身或其子文件夹中。")
        }
        if ((await target.getNode(folder))?.type !== "folder") throw new Error(`目标"${folder}"不是有效的文件夹。`);
        if (move && this.dirname(fullPath) === folder) return fullPath;
        const destination = await this._availablePath(target, this.join(folder, node.name), node.type);
        await this._transferTree(source, target, node, destination, {
            removeSource: move,
            prepare(copy) {
                if (!move) copy.createdAt = copy.modifiedAt
            }
        });
        this.dispatchEvent(new CustomEvent("fileChanged", {
            detail: { path: folder, type: "create", name: this.basename(destination) }
        }));
        if (move) {
            this.dispatchEvent(new CustomEvent("fileChanged", {
                detail: { path: fullPath, type: "delete_permanent" }
            }));
            if (fullPath.startsWith(DiskManager.RECYCLE_BIN_PATH + "/")) this.dispatchEvent(new CustomEvent("recycleBinChanged"))
        }
        return destination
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
