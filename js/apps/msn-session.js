import { gatewayRequest, gatewaySocket } from "../winxp-gateway.js";

const username = /^[a-z0-9][a-z0-9_.-]{2,31}$/;
const validUser = name => typeof name === "string" && username.test(name);
const profile = user => validUser(user?.username) && typeof user.displayName === "string";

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

export class MsnSession {
    #token;

    constructor({ profile: user, expiresAt, token }, ui) {
        if (!profile(user) || !token || !Number.isFinite(expiresAt)) throw new Error("登录响应无效。");
        this.user = user;
        this.#token = token;
        this.ui = ui;
        this.requests = new AbortController();
        this.history = new LocalHistory(user.username);
        this.pending = new Map();
        this.roster = { friends: [], incoming: [], outgoing: [], blocked: [] };
        this.retry = 0;
        this.expiry = setTimeout(() => this.ui.expired("登录已过期，请重新登录。"), Math.max(0, expiresAt - Date.now()));
    }

    async action(action, peer, reason) {
        const current = this.roster;
        const result = await gatewayRequest("/msn/" + action, { peer, reason }, {
            signal: this.requests.signal, token: this.#token
        });
        // 请求往返期间可能已经从 WS 收到更新的联系人或在线状态。
        if (this.#token && this.roster === current) this.setRoster(result);
    }

    setRoster(data) {
        if (data.profile?.username !== this.user.username) return;
        this.roster = {
            friends: data.friends.filter(profile),
            incoming: data.incoming.filter(profile),
            outgoing: data.outgoing.filter(profile),
            blocked: data.blocked.filter(validUser)
        };
        this.ui.rosterChanged();
        for (const { username: peer } of this.roster.friends) {
            if (!this.history.threads.has(peer)) this.update(peer);
        }
    }

    async update(peer, message = null, socket = null) {
        const incoming = message && message.from === peer;
        let appended;
        try {
            appended = await onDisk(() => this.history.change(peer, message, this.ui.reading(peer)));
        } catch {
            if (!this.#token || this.warned) return;
            this.warned = true;
            this.ui.error("无法读写本机的聊天记录。未保存的来信不会确认送达。请检查虚拟磁盘后重新登录。");
            return;
        }
        if (!this.#token) return;
        // 重连时可能收到相同 ID。已经写入但 ACK 丢失的消息也必须重新确认。
        if (incoming && socket === this.socket && socket.readyState === WebSocket.OPEN) {
            socket.send(JSON.stringify({ type: "ack", from: peer, id: message.id }));
        }
        this.ui.historyChanged(peer, appended && incoming);
    }

    connect() {
        if (!this.#token) return;
        this.ui.connection(false);
        let socket;
        try {
            socket = this.socket = gatewaySocket("/msn/ws", ["msn-v1", "auth." + this.#token]);
        } catch {
            this.ui.expired("无法连接聊天服务，请检查网关设置。");
            return;
        }
        socket.onopen = () => {
            if (socket !== this.socket) return;
            this.retry = 0;
            this.ui.connection(true);
            // 仅浏览器发心跳，Worker 用 WebSocket 自动应答，不轮询联系人。
            let alive = true;
            this.ping = setInterval(() => {
                if (socket.readyState !== WebSocket.OPEN) return;
                if (!alive) return socket.close(4000);
                alive = false;
                socket.send("ping");
            }, 45000);
            socket.onmessage = event => {
                if (socket !== this.socket) return;
                alive = true;
                if (event.data === "pong") return;
                let frame;
                try { frame = JSON.parse(event.data); } catch { return; }
                this.receive(frame, socket);
            };
        };
        socket.onclose = ({ code }) => {
            if (socket !== this.socket) return;
            this.socket = null;
            clearInterval(this.ping);
            this.rejectPending();
            if (code === 4001 || code === 4003) {
                this.ui.expired(code === 4001 ? "此账号已在其他窗口登录。" : "登录已过期，请重新登录。");
                return;
            }
            this.ui.connection(false);
            this.reconnect = setTimeout(() => this.connect(), Math.min(60000, 2000 * 2 ** this.retry++));
        };
    }

    receive(frame, socket) {
        if (!frame || typeof frame !== "object") return;
        if (frame.type === "roster") return this.setRoster(frame);
        const pending = this.pending.get(frame.clientId);
        if (frame.type === "error") {
            const text = frame.error || "无法完成操作。";
            if (!pending) return this.ui.error(text);
            pending.reject(new Error(text));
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
        if (this.socket?.readyState !== WebSocket.OPEN) throw new Error("连接已断开，正在重新连接。");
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

    close() {
        this.#token = null;
        this.requests.abort();
        clearTimeout(this.expiry);
        clearTimeout(this.reconnect);
        clearInterval(this.ping);
        this.rejectPending();
        const socket = this.socket;
        this.socket = null;
        socket?.close(1000);
    }
}
