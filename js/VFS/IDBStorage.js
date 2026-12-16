const t = "nodes";
export class IDBStorage {
    constructor(t) {
        this.driveLetter = t.toUpperCase(), this.dbName = `rebornxp_fs_${this.driveLetter}`, this.db = null, this._openingPromise = null
    }
    async _getDB() {
        return this.db ? this.db : (this._openingPromise || (this._openingPromise = new Promise((s, i) => {
            const n = indexedDB.open(this.dbName, 1);
            n.onerror = t => {
                this._openingPromise = null, i(t.target.error)
            }, n.onupgradeneeded = s => {
                const i = s.target.result;
                i.objectStoreNames.contains(t) || i.createObjectStore(t, {
                    keyPath: "id"
                })
            }, n.onsuccess = t => {
                this.db = t.target.result, this.db.onclose = () => {
                    this.db = null, this._openingPromise = null
                }, this.db.onerror = t => {}, this.db.onversionchange = () => {
                    this.db && this.db.close(), this.db = null, this._openingPromise = null
                }, (async () => {
                    try {
                        await this.getNode(`${this.driveLetter}:/`) || await this.putNode({
                            id: `${this.driveLetter}:/`,
                            name: "",
                            type: "folder",
                            content: null,
                            createdAt: Date.now(),
                            modifiedAt: Date.now(),
                            metadata: {}
                        }), this._openingPromise = null, s(this.db)
                    } catch (t) {
                        this._openingPromise = null, i(t)
                    }
                })()
            }
        })), this._openingPromise)
    }
    async _getTransaction(s = "readonly") {
        const i = await this._getDB();
        if (!i) throw new Error(`IDBStorage [${this.driveLetter}]: Database not available for transaction.`);
        try {
            return i.transaction(t, s).objectStore(t)
        } catch (t) {
            throw t
        }
    }
    async getNode(t) {
        try {
            const s = await this._getTransaction();
            return new Promise((i, n) => {
                const e = s.get(t);
                e.onerror = t => n(t.target.error), e.onsuccess = t => i(t.target.result || null)
            })
        } catch (t) {
            throw t
        }
    }
    async putNode(t) {
        if (!t.id) throw new Error("Node must have an 'id' (full path).");
        t.modifiedAt || (t.modifiedAt = Date.now()), t.createdAt || (t.createdAt = t.modifiedAt);
        try {
            const s = await this._getTransaction("readwrite");
            return new Promise((i, n) => {
                const e = s.put(t);
                e.onerror = t => n(t.target.error), e.onsuccess = t => i(t.target.result)
            })
        } catch (t) {
            throw t
        }
    }
    async deleteNode(t) {
        try {
            const s = await this._getTransaction("readwrite");
            return new Promise((i, n) => {
                const e = s.delete(t);
                e.onerror = t => n(t.target.error), e.onsuccess = () => i()
            })
        } catch (t) {
            throw t
        }
    }
    async listChildren(t) {
        const s = t === `${this.driveLetter}:/` ? t : `${t}/`;
        try {
            const i = await this._getTransaction(),
                n = [];
            return new Promise((e, a) => {
                const h = s.slice(0, -1) + String.fromCharCode(s.charCodeAt(s.length - 1) + 1),
                    r = IDBKeyRange.bound(s, h, !1, !0),
                    o = i.openCursor(r);
                o.onerror = t => a(t.target.error), o.onsuccess = i => {
                    const a = i.target.result;
                    a ? (a.key !== t && (a.key.substring(s.length).includes("/") || n.push(a.value)), a.continue()) : e(n)
                }
            })
        } catch (t) {
            throw t
        }
    }
    async deleteFolderRecursive(t) {
        const s = await this.listChildren(t);
        for (const t of s) "folder" === t.type ? await this.deleteFolderRecursive(t.id) : await this.deleteNode(t.id);
        await this.deleteNode(t)
    }
    async getAllNodes() {
        try {
            const t = await this._getTransaction();
            return new Promise((s, i) => {
                const n = t.getAll();
                n.onerror = t => i(t.target.error), n.onsuccess = t => s(t.target.result || [])
            })
        } catch (t) {
            throw t
        }
    }
    async close() {
        this.db && (this.db.close(), this.db = null, this._openingPromise = null)
    }
}