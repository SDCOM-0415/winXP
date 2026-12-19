import { WINXP_GATEWAY } from "../winxp-gateway.js";

// IndexedDB 按站点隔离；再绑定当前网关与 XP 用户目录的创建时间，避免改名后
// 新建同名用户或更换网关时复用旧凭据。凭据不进入可导出的虚拟磁盘。
async function profileKey(owner) {
    const home = await dm.open(dm.constructor.USER_PROFILES_BASE_PATH + "/" + owner);
    if (!owner || home?.type !== "folder" || !Number.isFinite(home.createdAt)) throw new Error("用户目录不可用。");
    return [owner, home.createdAt, WINXP_GATEWAY.primary];
}

function openDatabase() {
    return new Promise((resolve, reject) => {
        const req = indexedDB.open("winxp-msn-credentials", 1);
        req.onupgradeneeded = () => req.result.createObjectStore("profiles");
        req.onsuccess = () => resolve(req.result);
        req.onerror = req.onblocked = () => reject(new Error("无法打开本机密码存储。"));
    });
}

async function transaction(write, run) {
    const db = await openDatabase();
    try {
        return await new Promise((resolve, reject) => {
            const tx = db.transaction("profiles", write ? "readwrite" : "readonly");
            const result = run(tx.objectStore("profiles"));
            tx.oncomplete = () => resolve(result?.result);
            tx.onabort = () => reject(tx.error);
        });
    } finally { db.close(); }
}

// 同一标签内按操作顺序提交，避免快速退出、清除、重新打开时读到旧密码。
// 跨标签的失效处理还要在同一写事务中比对记录 ID，不能删掉后来保存的新密码。
let queue = Promise.resolve();
function serialized(operation) {
    const result = queue.then(operation);
    queue = result.catch(() => {});
    return result;
}

function algorithm(scope, id, iv) {
    return { name: "AES-GCM", iv, additionalData: new TextEncoder().encode(JSON.stringify([scope, id])) };
}

export class MsnCredentials {
    constructor(owner) { this.owner = owner; }

    read() {
        return serialized(async () => {
            const scope = await profileKey(this.owner);
            const data = await transaction(false, store => store.get(scope));
            if (!data) return null;
            const { id, iv, key, encrypted, paused } = data;
            const plain = await crypto.subtle.decrypt(algorithm(scope, id, iv), key, encrypted);
            const { username, password, auto } = JSON.parse(new TextDecoder().decode(plain));
            return { id, username, password, auto: auto === true && !paused };
        });
    }

    save(username, password, auto, current) {
        return serialized(async () => {
            const scope = await profileKey(this.owner);
            const id = crypto.randomUUID();
            const iv = crypto.getRandomValues(new Uint8Array(12));
            const key = await crypto.subtle.generateKey({ name: "AES-GCM", length: 256 }, false, ["encrypt", "decrypt"]);
            const plain = new TextEncoder().encode(JSON.stringify({ username, password, auto }));
            const encrypted = await crypto.subtle.encrypt(algorithm(scope, id, iv), key, plain);
            // 只接受能直接持久化不可导出密钥的浏览器。失败时不降级成明文。
            await transaction(true, store => current()
                ? store.put({ id, key, iv, encrypted }, scope) : null);
            return id;
        });
    }

    forget(id, pauseOnly = false) {
        return serialized(async () => {
            const scope = await profileKey(this.owner);
            await transaction(true, store => {
                if (!id) return store.delete(scope);
                const req = store.get(scope);
                req.onsuccess = () => {
                    if (req.result?.id !== id) return;
                    if (pauseOnly) store.put({ ...req.result, paused: true }, scope);
                    else store.delete(scope);
                };
                return req;
            });
        });
    }
}
