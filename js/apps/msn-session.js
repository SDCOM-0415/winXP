import { gatewayRequest, gatewaySocket } from "../winxp-gateway.js";

const username = /^[a-z0-9][a-z0-9_.-]{2,31}$/;
// 登录、联系人和本地历史继续识别 3 至 4 位旧用户名，只有注册要求至少 5 位。
export const validUser = name => typeof name === "string" && username.test(name);
const profile = user => validUser(user?.username) && typeof user.displayName === "string";

const unavailable = new Set([
    "BUDGET_EXHAUSTED", "BUDGET_UNAVAILABLE", "GATEWAY_UNREACHABLE", "GATEWAY_EDGE_UNAVAILABLE",
    "INTERNAL_ERROR", "SERVICE_NOT_CONFIGURED", "MSN_PAID_ONLY",
]);
export function msnUnavailable(error) {
    return unavailable.has(error?.code) || error?.status >= 500;
}

const disconnected = "真人聊天服务暂不可用，您仍可和机器人聊天。";
const budgetText = "本月服务额度已达上限";
const budgetCheckText = "暂时无法确认本月服务额度，请稍后再试。";

// 以 XP 用户、MSN 账号和对方账号分区。联系人名称和消息内容绝不参与路径拼接。
// 文件内包含消息 ID 和本地未读标志，两个状态由同一次 VFS 写入一起提交。
class LocalHistory {
    constructor(account) {
        if (!validUser(account) || !shell._currentUser) throw new Error("无法识别当前用户。");
        this.home = dm.constructor.USER_PROFILES_BASE_PATH + "/" + shell._currentUser;
        this.account = account;
        this.threads = new Map();
    }

    async change(peer, message = null, read = false) {
        if (!validUser(peer)) throw new Error("联系人无效。");
        let directory = this.home;
        for (const part of ["Application Data", "MSN Messenger", "user-" + this.account]) {
            directory += "/" + part;
            if (!await dm.open(directory)) await dm.mkdir(directory, { suppressEvents: true });
        }
        const path = directory + "/chat-" + peer + ".json";
        const raw = await dm.readFile(path);
        const items = raw == null ? [] : JSON.parse(raw);
        if (!Array.isArray(items)) throw new Error("本地历史格式错误。");
        const append = !!message && !items.some(item => item.id === message.id);
        if (append) items.push(message);
        const unread = items.reduce((n, item) => n + (item.unread === true ? 1 : 0), 0);
        if (read && unread) for (const item of items) item.unread = false;
        if (append || (read && unread)) {
            const contents = JSON.stringify(items);
            await dm.writeFile(path, contents, { suppressEvents: true });
            // putNode 在 IDBRequest 成功时返回，事务本身仍可能因磁盘配额失败。
            // 新事务读回成功后再确认送达，不能让服务器提前删掉仅有的副本。
            if (append && message.from === peer && await dm.readFile(path) !== contents) {
                throw new Error("本地记录未提交。");
            }
        }
        this.threads.set(peer, { items, unread: read ? 0 : unread });
        return append;
    }
}

// 同一设备登出后马上切换账号也须等前一个写入完成。支持 Web Locks 时同时覆盖多标签页。
let diskQueue = Promise.resolve();
function onDisk(operation) {
    const run = () => navigator.locks
        ? navigator.locks.request("winxp-msn-history", operation) : operation();
    const result = diskQueue.then(run);
    diskQueue = result.catch(() => {});
    return result;
}

export class SimulatedHistory {
    constructor(owner) {
        this.home = dm.constructor.USER_PROFILES_BASE_PATH + "/" + owner;
    }

    async path() {
        let dir = this.home;
        for (const part of ["Application Data", "MSN Messenger", "simulated"]) {
            dir += "/" + part;
            if (!await dm.open(dir)) await dm.mkdir(dir, { suppressEvents: true });
        }
        return dir + "/chats.json";
    }

    read() {
        return onDisk(async () => JSON.parse(await dm.readFile(await this.path())));
    }

    write(items, unread) {
        const snapshot = JSON.stringify({ items, unread });
        return onDisk(async () => dm.writeFile(await this.path(), snapshot, { suppressEvents: true }));
    }
}

export class MsnSession {
    #token;

    static validLogin(data) {
        return profile(data?.profile) && typeof data.token === "string" && !!data.token &&
            Number.isSafeInteger(data.expiresAt) && data.expiresAt > Date.now();
    }

    constructor(data, ui) {
        if (!MsnSession.validLogin(data)) throw new Error("登录响应无效。");
        const { profile: user, expiresAt, token } = data;
        this.user = user;
        this.#token = token;
        this.ui = ui;
        this.requests = new AbortController();
        this.history = new LocalHistory(user.username);
        this.pending = new Map();
        this.roster = { friends: [], incoming: [], outgoing: [], blocked: [] };
        this.retry = 0;
        this.networkOnline = () => {
            if (this.outage?.code !== "BUDGET_EXHAUSTED") this.connect();
        };
        this.networkOffline = () => {
            if (this.outage?.code !== "BUDGET_EXHAUSTED") this.pause();
        };
        window.addEventListener("online", this.networkOnline);
        window.addEventListener("offline", this.networkOffline);
        this.expiresAt = expiresAt;
        const check = () => {
            if (!this.active) return;
            const remaining = expiresAt - Date.now();
            if (remaining > 0) this.expiry = setTimeout(check, Math.min(remaining, 2147483647));
            else this.endToken();
        };
        this.expiry = setTimeout(check, Math.max(0, Math.min(expiresAt - Date.now(), 2147483647)));
    }

    endToken() {
        if (!this.active || this.ui.session !== this) return;
        // 4003 / HTTP 401 也可能表示管理员提前撤销会话，不能靠保存的密码绕过。
        const renew = Date.now() >= this.expiresAt;
        this.ui.expired(renew ? "登录已过期，请重新登录。" : "会话已失效，请检查账号状态并重新登录。", { renew });
    }

    get active() { return !!this.#token; }

    async action(action, peer, reason) {
        if (!this.ready) throw new Error(disconnected);
        const current = this.roster;
        try {
            const result = await gatewayRequest("/msn/" + action, { peer, reason }, {
                signal: this.requests.signal, token: this.#token
            });
            // 请求往返期间可能已经从 WS 收到更新的联系人或在线状态。
            if (this.#token && this.roster === current) this.setRoster(result);
        } catch (error) {
            if (this.active && msnUnavailable(error)) this.pause(error);
            throw error;
        }
    }

    async account(operation, payload, signal) {
        if (!["profile", "change-password", "delete-account"].includes(operation)) throw new Error("未知账号操作。");
        if (!this.ready || !this.#token) throw new Error(disconnected);
        // 改密/注销后服务端可能先断开 WS、后返回确认。HTTP 请求由界面单独管理，
        // 不随旧连接关闭而取消，更不能使用备用网关或自动重试。
        try {
            return await gatewayRequest("/msn/" + operation, payload, { signal, token: this.#token });
        } catch (error) {
            if (this.active && msnUnavailable(error)) this.pause(error);
            throw error;
        }
    }

    setRoster(data) {
        if (data.profile?.username !== this.user.username) return;
        if (profile(data.profile)) this.user = { ...this.user, ...data.profile };
        this.roster = {
            friends: data.friends.filter(profile),
            incoming: data.incoming.filter(profile),
            outgoing: data.outgoing.filter(profile),
            blocked: data.blocked.filter(validUser)
        };
        this.ui.updateConnection();
        for (const { username: peer } of this.roster.friends) {
            if (!this.history.threads.has(peer)) this.update(peer);
        }
    }

    async update(peer, message = null, socket = null) {
        if (!this.active && !this.keepHistory) return;
        const incoming = message && message.from === peer;
        let appended;
        try {
            appended = await onDisk(() => this.history.change(peer, message, this.ui.reading(peer)));
        } catch {
            if (this.ui.session !== this || this.warned) return;
            this.warned = true;
            this.ui.error("无法读写本机的聊天记录。未保存的来信不会确认送达。请检查虚拟磁盘后重新登录。");
            return;
        }
        if (this.ui.session !== this) return;
        // 重连时可能收到相同 ID。已经写入但 ACK 丢失的消息也必须重新确认。
        if (incoming && socket === this.socket && socket.readyState === WebSocket.OPEN) {
            socket.send(JSON.stringify({ type: "ack", from: peer, id: message.id }));
        }
        this.ui.historyChanged(peer, appended && incoming);
    }

    // 握手失败（包括 HTTP 429）时 JS 看不到状态码，降级为通用离线状态。
    // 只重连同一个主网关。额度错误停止自动尝试，其它问题指数退避，不重放写请求。
    connect() {
        if (!this.active || this.socket) return;
        if (Date.now() >= this.expiresAt) return this.endToken();
        clearTimeout(this.reconnect);
        if (navigator.onLine === false) return this.pause(this.outage);
        let socket;
        try {
            socket = this.socket = gatewaySocket("/msn/ws", ["msn-v1", "auth." + this.#token]);
        } catch {
            this.pause();
            return;
        }
        this.ui.connection(false, this.outage);
        this.handshake = setTimeout(() => this.pause(this.outage), 12000);
        let alive = true;
        socket.onopen = () => {
            if (socket !== this.socket) return;
            // 仅浏览器发心跳，Worker 用 WebSocket 自动应答，不轮询联系人。
            this.ping = setInterval(() => {
                if (socket.readyState !== WebSocket.OPEN) return;
                if (!alive) return this.pause();
                alive = false;
                socket.send("ping");
            }, 45000);
        };
        socket.onmessage = event => {
            if (socket !== this.socket) return;
            alive = true;
            if (event.data === "pong") return;
            let frame;
            try { frame = JSON.parse(event.data); } catch { return; }
            this.receive(frame, socket);
        };
        socket.onclose = ({ code }) => {
            if (socket !== this.socket) return;
            if (code === 4001) return this.ui.expired("此账号已在其他窗口登录。", { replaced: true });
            if (code === 4003) return this.endToken();
            this.pause(this.outage);
        };
    }

    disconnect() {
        clearTimeout(this.reconnect);
        clearTimeout(this.handshake);
        clearInterval(this.ping);
        this.ready = false;
        this.rejectPending();
        const socket = this.socket;
        this.socket = null;
        socket?.close(1000);
    }

    pause(error) {
        this.disconnect();
        if (!this.active) return;
        this.outage = {
            code: error?.code,
            message: error?.code === "BUDGET_EXHAUSTED" ? budgetText + "。您仍可和机器人聊天。" : disconnected
        };
        this.ui.connection(false, this.outage);
        if (this.outage.code !== "BUDGET_EXHAUSTED" && navigator.onLine !== false) {
            this.reconnect = setTimeout(() => this.connect(), Math.min(60000, 2000 * 2 ** this.retry++));
        }
    }

    setPresence(status) {
        if (!this.ready || this.socket?.readyState !== WebSocket.OPEN) return false;
        try {
            this.socket.send(JSON.stringify({ type: "presence", status }));
            return true;
        } catch { return false; }
    }

    receive(frame, socket) {
        if (!frame || typeof frame !== "object") return;
        if (frame.type === "session-ended") return this.ui.expired("会话已结束，请检查密码或账号状态并重新登录。");
        if (frame.type === "presence-error") return this.ui.presenceRejected(frame.status, frame.error);
        if (frame.type === "roster") {
            if (frame.profile?.username !== this.user.username ||
                !["friends", "incoming", "outgoing", "blocked"].every(key => Array.isArray(frame[key]))) return;
            if (!this.ready) {
                this.ready = true;
                this.retry = 0;
                this.outage = null;
                clearTimeout(this.handshake);
                // 仅在新连接的首个联系人列表恢复一次，避免把状态回包当作新请求。
                if (this.ui.presence && this.ui.presence !== (frame.status || "online")) {
                    this.setPresence(this.ui.presence);
                }
                this.ui.connection(true);
            }
            return this.setRoster(frame);
        }
        const pending = this.pending.get(frame.clientId);
        if (frame.type === "error") {
            const message = frame.error || "无法完成操作。";
            // 同时兼容还未提供 code 的旧版网关。
            const code = frame.code || ({
                [budgetText]: "BUDGET_EXHAUSTED", [budgetText + "。"]: "BUDGET_EXHAUSTED",
                [budgetCheckText]: "BUDGET_UNAVAILABLE"
            })[message];
            const error = Object.assign(new Error(message), { code });
            if (pending) pending.reject(error);
            if (msnUnavailable(error)) return this.pause(error);
            if (!pending) this.ui.error(message);
            return;
        }
        if (typeof frame.id !== "string" || !frame.id || !Number.isSafeInteger(frame.at)) return;
        const { id, from, to, text, at } = frame;
        if (frame.type === "message" && to === this.user.username && validUser(from) &&
            typeof text === "string" && text.length <= 1000) {
            this.update(from, { id, from, text, at, unread: true }, socket);
        } else if (frame.type === "sent" && pending && pending.peer === to) {
            this.update(to, { id, from: this.user.username, text: pending.text, at, unread: false });
            pending.resolve();
        }
    }

    async send(peer, text) {
        if (!this.ready || this.socket?.readyState !== WebSocket.OPEN) throw new Error(disconnected);
        if (!text.trim() || text.length > 1000) throw new Error("请发送 1 至 1000 个字符的文本。");
        const clientId = crypto.randomUUID();
        let timer;
        try {
            await new Promise((resolve, reject) => {
                this.pending.set(clientId, { peer, text, resolve, reject });
                timer = setTimeout(() => reject(new Error("未能确认发送结果，请先核实再重发。")), 20000);
                this.socket.send(JSON.stringify({ type: "send", to: peer, text, clientId }));
            });
        } finally {
            clearTimeout(timer);
            this.pending.delete(clientId);
        }
    }

    rejectPending() {
        for (const item of this.pending.values()) item.reject(new Error("连接已断开，未能确认发送结果。"));
    }

    close({ keepHistory = false } = {}) {
        this.keepHistory = keepHistory;
        this.#token = null;
        this.requests.abort();
        clearTimeout(this.expiry);
        window.removeEventListener("online", this.networkOnline);
        window.removeEventListener("offline", this.networkOffline);
        this.disconnect();
    }
}
