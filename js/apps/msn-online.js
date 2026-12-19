import { gatewayConfigured, gatewayRequest } from "../winxp-gateway.js";
import { MsnSession, msnUnavailable, validUser } from "./msn-session.js";
import { MsnCredentials } from "./msn-credentials.js";
import { MsnAccount, displayNameError, passwordError } from "./msn-account.js";

const title = "MSN Messenger";
export const presenceLabels = new Map([["online", "联机"], ["busy", "忙碌"], ["away", "离开"], ["offline", "显示为脱机"]]);
const notice = "真人聊天由第三方服务提供。运营者不保存聊天历史；未送达消息最多暂存 7 天，确认送达即删除。";
const about = `真人聊天服务由第三方提供，本站仅提供接入入口，不参与该服务的运营，也不提供相关支持；因接入或使用该第三方服务产生的任何责任，均与本站及本站点运营者无关。本站与微软及微软 MSN 聊天服务无关。

运营者不保存聊天历史；未送达消息最多暂存 7 天，确认送达后即删除。聊天记录只保存在本机浏览器的 XP 虚拟磁盘中，同一设备的其他使用者可能看到，请勿在公用设备上聊天。举报只提交账号和原因，不附带聊天内容。`;
const avatars = ["海滩", "国际象棋", "小狗", "鸭子", "鲜花", "骏马", "摩托车", "MSN", "棕榈树", "火箭", "滑板", "足球"];

function element(tag, cls, text) {
    const node = document.createElement(tag);
    node.className = cls;
    if (text != null) node.textContent = text;
    return node;
}

function button(label, action, cls = "msn-link") {
    const btn = element("button", cls, label);
    btn.type = "button";
    btn.onclick = action;
    return btn;
}

const style = `
.msn-container .login-content { min-height:0; overflow:auto; padding-top:14px }
.msn-container .login-box { box-sizing:border-box; max-width:100% }
.msn-container [hidden] { display:none!important }
.msn-container .passport-footer { font:12px/1.5 Tahoma,SimSun,sans-serif; gap:6px; color:#284678;
    border-top:1px solid #acc0d9; background:#f4f7fc }
.msn-container .msn-offline-notice { padding:6px 7px; color:#304367; background:#fffbdc;
    border-bottom:1px solid #b7ae7d; font:12px/1.45 Tahoma,SimSun,sans-serif }
.msn-actions button:disabled,.msn-live-head button:disabled,.msn-friends button:disabled {
    color:#707a85; text-decoration:none
}
.msn-container .passport-footer button { flex:none }
.msn-container .user-info-main,.msn-container .user-info-main > div { min-width:0 }
#msn-contacts-username,.msn-cut { display:inline-block; white-space:nowrap; overflow:hidden; text-overflow:ellipsis; max-width:100% }
.msn-modes,.msn-actions,.msn-contact,.msn-live-head,.msn-live-input { display:flex; align-items:center; gap:6px }
.msn-link,.msn-contact { font:inherit; color:#164790; background:transparent; border:none; padding:3px }
.msn-link:hover,.msn-link[aria-pressed=true] { color:#00337e; text-decoration:underline }
.msn-link[aria-pressed=true] { font-weight:bold }
.msn-modes { padding-bottom:5px; border-bottom:1px solid #a6bbd8; margin-bottom:10px }
.msn-modes .msn-link { padding:4px 8px }
.msn-auth { display:flex; flex-direction:column; align-items:center; gap:5px; width:228px; color:#12368d }
.msn-auth > img { width:64px; height:64px; border:2px solid #4c6d9e; border-radius:10px; margin-bottom:6px }
.msn-auth label { display:flex; align-items:center; width:100%; justify-content:space-between }
.msn-auth label input:not([type=checkbox]) { box-sizing:border-box; border:1px solid #7f9db9; padding:3px; width:168px; height:23px }
.msn-remember { display:flex; gap:16px; padding:3px 0 }
.msn-auth .msn-remember label { width:auto; justify-content:flex-start; white-space:nowrap }
.msn-auth small { font:12px/1.4 Tahoma,SimSun,sans-serif; color:#3a5a82 }
.msn-avatars { display:grid; grid-template-columns:repeat(6,1fr); gap:3px; margin:3px auto }
.msn-avatars button { padding:2px; background:white; border:1px solid #95acca; border-radius:4px }
.msn-avatars button[aria-pressed=true] { border-color:#003c74; background:#63a0f0 }
.msn-avatars img { width:26px; height:26px; display:block }
.msn-auth .msn-btn { margin:7px }
.msn-actions { flex-wrap:wrap; padding:2px 5px; background:linear-gradient(#edf6ff,#cbdaf1); border-bottom:1px solid #98afd1 }
.msn-contact { width:100%; color:#15355f; text-align:left; margin-bottom:2px }
button.msn-contact:hover { background:#e9eff7 }
.msn-contact img { width:25px; height:25px; border-radius:3px }
.msn-contact span.msn-cut { flex:1; min-width:0 }
.msn-contact small { flex:none; font-size:11px; color:#45658c }
.msn-request { padding:0 3px 6px; border-bottom:1px solid #e6edf7; margin-bottom:5px }
.msn-live { height:100%; box-sizing:border-box; padding:8px; display:flex; flex-direction:column;
    gap:8px; color:#17437a; background:linear-gradient(#f1f6fd,#cadcf3 15%,#e6eef8 75%,#c0d5ee) }
.msn-live-head img { width:42px; height:42px; border-radius:5px; border:1px solid #7696bb }
.msn-live-head .msn-cut { flex:1 }
.msn-live-head .msn-link { flex:none }
.msn-live-log,.msn-live-input textarea { color:#111; background:white; border:1px solid #7897bb;
    border-radius:6px; overflow:auto; padding:8px; user-select:text; -webkit-user-select:text;
    font:13px/1.5 Tahoma,SimSun,sans-serif; overflow-wrap:anywhere }
.msn-live-log { flex:1; min-height:0 }
.msn-live-log p { padding:0 0 0 14px; margin:1px 0 8px; white-space:pre-wrap }
.msn-live-log .msn-who { color:#405b79; font-size:12px }
.msn-live-log .mine { color:#126711 }
.msn-live-input textarea { resize:none; height:68px; flex:1; min-width:0 }
.msn-live-input button { height:44px }
.msn-live-input button:disabled { color:#718197; opacity:.75 }
.msn-report { padding:14px; display:flex; flex-direction:column; gap:8px; overflow-wrap:anywhere }
`;

export class MsnOnline {
    constructor(app, win, choices) {
        this.app = app;
        this.win = win;
        this.choices = choices;
        this.owner = shell._currentUser;
        this.credentials = new MsnCredentials(this.owner);
        this.revision = 0;
        this.presence = "online";
        const leaveDesktop = () => {
            if (shell._currentUser !== this.owner && wm._windows[win.id]) wm.closeWindow(win.id);
        };
        window.addEventListener("shellUserSwitched", leaveDesktop);
        window.addEventListener("usersUpdated", leaveDesktop);
        win.addEventListener("wm:windowClosed", () => {
            window.removeEventListener("shellUserSwitched", leaveDesktop);
            window.removeEventListener("usersUpdated", leaveDesktop);
        }, { once: true });
        this.chats = new Map();
        this.selfService = new MsnAccount(this, avatars);
        this.local = win.querySelector(".login-box");
        this.list = element("div", "msn-friends");
        win.querySelector("#group-online").before(this.list);
        const actions = this.actions = element("div", "msn-actions");
        this.addFriend = button("添加好友", () => this.add());
        this.accountButton = button("账号设置", () => this.selfService.open());
        this.connectButton = button("联机登录", () => this.retry());
        this.connectButton.hidden = !gatewayConfigured();
        actions.append(this.addFriend, this.accountButton, this.connectButton, button("关于 MSN", () => this.about()));
        this.banner = element("div", "msn-offline-notice");
        this.banner.setAttribute("role", "status");
        this.banner.hidden = actions.hidden = true;
        win.querySelector(".contacts-body").before(actions, this.banner);
        win.querySelector(".passport-footer").replaceChildren(
            element("span", "", notice), button("关于", () => this.about())
        );
        win.querySelector(".msn-container").append(element("style", "", style));
        this.local.before(this.createLogin());
        this.mode(gatewayConfigured() ? "login" : "local");
        if (this.form) this.fillSaved(true);
    }

    about() { xpAlert(about, "关于 " + title, "info", null, this.win.id); }
    error(text) { xpAlert(text, title, "error", null, this.win.id); }

    avatarUrl(name) {
        const key = this.choices.includes(name) ? name : "msn";
        return `res/msn-messenger/avatars/${key}.png?v=${window.CURRENT_APP_VERSION}`;
    }

    avatar(name) {
        const img = element("img", "");
        img.alt = "";
        img.src = this.avatarUrl(name);
        return img;
    }

    setAvatar(img, name) {
        const url = this.avatarUrl(name);
        if (img.getAttribute("src") !== url) img.src = url;
    }

    createLogin() {
        const box = element("div", "");
        if (!gatewayConfigured()) {
            box.textContent = "尚未配置在线服务，可使用本地机器人。";
            return box;
        }
        const modes = this.modes = element("div", "msn-modes");
        for (const [key, label] of [["login", "联机登录"], ["register", "注册账号"], ["local", "本地体验"]]) {
            const ctrl = button(label, () => {
                if (key === "local" && this.app._isLoggedIn) this.contactsOpened();
                else {
                    this.mode(key);
                    if (key === "login") this.fillSaved();
                }
            });
            ctrl.dataset.mode = key;
            modes.append(ctrl);
        }
        const form = this.form = element("form", "msn-auth");
        form.autocomplete = "off";
        form.noValidate = true;
        form.append(this.avatar("msn"));
        const field = (text, type = "text") => {
            const label = element("label", "", text);
            const input = element("input", "");
            input.type = type;
            input.autocomplete = "off";
            label.append(input);
            form.append(label);
            return input;
        };
        this.username = field("用户名");
        this.password = field("密码", "password");
        this.name = field("显示名称");
        this.invite = field("邀请码", "password");
        this.invite.maxLength = 128;
        const picker = element("div", "msn-avatars");
        this.choices.forEach((key, index) => {
            const ctrl = button("", () => {
                this.selected = key;
                for (const el of picker.children) el.setAttribute("aria-pressed", el === ctrl);
            }, "");
            ctrl.title = avatars[index];
            ctrl.setAttribute("aria-label", ctrl.title);
            ctrl.append(this.avatar(key));
            picker.append(ctrl);
            if (key === "msn") ctrl.click();
        });
        const options = this.options = element("div", "msn-remember");
        const option = (text, id) => {
            const label = element("label", "");
            const input = element("input", "xp-check");
            input.type = "checkbox";
            input.id = id;
            label.append(input, text);
            options.append(label);
            return input;
        };
        this.save = option("保存密码", "msn-save-password");
        this.auto = option("自动登录", "msn-auto-login");
        form.oninput = () => { this.revision++; };
        this.username.oninput = () => {
            if (!this.prefill || this.prefill.username === this.username.value.trim().toLowerCase()) return;
            // 换账号时不能沿用上一位的密码或保存授权。
            this.password.value = "";
            this.save.checked = this.auto.checked = false;
            this.prefill = null;
        };
        this.save.onchange = () => {
            if (!this.save.checked) {
                this.auto.checked = false;
                this.forget(this.prefill?.id);
                if (this.prefill) this.password.value = "";
                this.prefill = null;
            }
        };
        this.auto.onchange = () => {
            if (this.auto.checked) this.save.checked = true;
            else if (this.prefill) this.forget(this.prefill.id, true);
        };
        this.description = element("small", "");
        this.registration = [this.name.parentNode, this.invite.parentNode, picker];
        this.submit = element("button", "msn-btn default");
        this.submit.type = "submit";
        form.append(picker, options, this.description, this.submit);
        form.onsubmit = event => {
            event.preventDefault();
            this.signIn();
        };
        this.back = button("返回联系人", () => this.contactsOpened());
        this.back.hidden = true;
        box.append(modes, form, this.back);
        return box;
    }

    current() {
        return this.win.isConnected && this.app._online === this && shell._currentUser === this.owner;
    }

    async forget(id, pauseOnly = false) {
        try { await this.credentials.forget(id, pauseOnly); }
        catch {
            if (this.current()) this.error("无法更新本机保存的密码。请检查浏览器的站点存储设置。");
        }
    }

    async fillSaved(onOpen = false, expectedId) {
        const revision = this.revision;
        let saved;
        try { saved = await this.credentials.read(); }
        catch {
            if (this.current() && revision === this.revision) {
                this.description.textContent = "无法读取本机保存的密码，请手动登录。请勿在公用设备上保存密码。";
            }
            return;
        }
        // 只填入尚未被编辑的登录页。切换用户、关闭窗口、进入注册或本地体验后立即作废。
        if (!this.current() || revision !== this.revision || !saved || (expectedId && saved.id !== expectedId)) return;
        this.username.value = saved.username;
        this.save.checked = true;
        this.auto.checked = saved.auto;
        this.prefill = { username: saved.username, id: saved.id };
        if (onOpen && saved.auto) return this.signIn(saved);
        this.password.value = saved.password;
    }

    mode(key) {
        this.revision++;
        this.localMode = key === "local";
        this.local.hidden = !this.localMode;
        if (!this.form) return;
        this.form.hidden = this.localMode;
        this.password.value = this.invite.value = "";
        this.register = key === "register";
        this.options.hidden = this.register;
        this.save.checked = this.auto.checked = false;
        this.prefill = null;
        for (const tab of this.modes.children) tab.setAttribute("aria-pressed", tab.dataset.mode === key);
        for (const item of this.registration) item.hidden = !this.register;
        this.description.textContent = this.register
            ? "用户名为 5 至 32 位，以英文字母或数字开头，可含点、下划线或短横线。显示名称为 5 至 32 个字符，密码为 8 至 128 位。"
            : "请使用独立的 MSN 账号。密码只保存在本机浏览器中，同一设备的其他使用者可能使用已保存的账号。";
        this.submit.textContent = this.register ? "注册并登录" : "登录";
    }

    contactsOpened() {
        this.revision++;
        this.win.querySelector(".msn-login-view").style.display = "none";
        this.win.querySelector(".msn-contacts-view").style.display = "flex";
        this.actions.hidden = false;
        if (this.back) {
            this.back.hidden = false;
            this.password.value = this.invite.value = "";
        }
        this.updateConnection();
    }

    retry() {
        if (this.selfService.revoking || this.renewing) return;
        if (this.session?.active) {
            this.session.connect();
        } else if (this.form) {
            this.showLogin();
            this.fillSaved();
        }
    }

    showLogin() {
        this.selfService.close();
        this.mode("login");
        this.win.querySelector(".msn-login-view").style.display = "flex";
        this.win.querySelector(".msn-contacts-view").style.display = "none";
        this.app.restoreMsn?.();
        this.username.focus();
    }

    busy(value) {
        for (const ctrl of [...this.form.elements, ...this.modes.children, this.back]) ctrl.disabled = value;
        if (value) this.submit.textContent = "正在登录…";
    }

    async signIn(saved = null) {
        if (!this.current() || this.request || this.localMode || this.session?.active) return;
        this.revision++;
        const data = saved ? { username: saved.username, password: saved.password }
            : { username: this.username.value.trim(), password: this.password.value };
        if (!validUser(data.username.toLowerCase()) || (this.register && data.username.length < 5)) {
            return this.error(this.register
                ? "用户名应为 5 至 32 位，以英文字母或数字开头，可包含点、下划线或短横线。"
                : "请输入正确的 MSN 用户名。");
        }
        const error = passwordError(data.password, { existing: !this.register }) ||
            (this.register && displayNameError(this.name.value));
        if (error) return this.error(error);
        if (this.register) Object.assign(data, {
            invite: this.invite.value.trim(), avatar: this.selected, displayName: this.name.value.trim()
        });
        const request = this.request = new AbortController();
        const timer = setTimeout(() => request.abort(), 25000);
        this.password.value = this.invite.value = "";
        this.busy(true);
        const current = () => this.current() && this.request === request;
        let refillId;
        try {
            const result = await gatewayRequest(this.register ? "/msn/register" : "/msn/login", data, { signal: request.signal });
            clearTimeout(timer);
            if (!current()) return;
            if (request.signal.aborted) throw new Error("登录超时，请重试。");
            if (!MsnSession.validLogin(result) || result.profile.username !== data.username.toLowerCase()) {
                throw new Error("登录信息无效或已过期，请检查本机时间。");
            }
            let id = saved?.id;
            if (!saved && !this.register && this.save.checked) {
                try { id = await this.credentials.save(result.profile.username, data.password, this.auto.checked, current); }
                catch {
                    if (current()) this.error("无法安全保存密码，本次仅登录。请检查浏览器的站点存储设置。");
                }
                if (!current()) return;
            }
            const previous = this.session;
            const session = new MsnSession(result, this);
            session.credentialId = id;
            session.autoLogin = !!id && (saved?.auto || this.auto.checked);
            if (session.user.username === previous?.user.username) {
                session.history = previous.history;
                session.roster = previous.roster;
            } else {
                this.presence = "online";
                for (const chat of this.chats.values()) wm.closeWindow(chat.win.id);
            }
            this.session = session;
            this.connected = false;
            this.outage = null;
            // 续期不重建联系人页、不切换焦点、不改变托盘驻留和聊天草稿。
            if (!this.renewing) await this.app.transitionToLoggedIn(false);
            if (current() && this.session === session) {
                this.renewing = false;
                session.connect();
            }
        } catch (error) {
            if (!current()) return;
            const timeout = request.signal.aborted;
            this.connected = false;
            const serviceDown = timeout || msnUnavailable(error);
            this.outage = error.code === "BUDGET_EXHAUSTED"
                ? "本月服务额度已达上限。您仍可和机器人聊天。"
                : serviceDown ? "真人聊天服务暂不可用，您仍可和机器人聊天。"
                    : "未能登录真人服务，您仍可和机器人聊天。";
            if (saved) {
                const denied = error.status === 401 || error.status === 403;
                if (denied) await this.forget(saved.id);
                else refillId = saved.id;
                if (!current()) return;
                this.renewing = false;
                this.showLogin();
                this.updateConnection();
                this.error(serviceDown ? this.outage : denied
                    ? "自动登录已停止。请检查密码或账号状态后重新登录。"
                    : "自动登录失败，请手动登录。");
            } else {
                await this.app.transitionToLoggedIn(false);
                if (!serviceDown && current()) this.error(error.message);
            }
        } finally {
            clearTimeout(timer);
            if (current()) {
                this.request = null;
                this.renewing = false;
                this.busy(false);
                this.mode("login");
                // 服务暂不可用不等于密码失效。保留手动登录和取消保存的入口，不自动重试。
                if (refillId) this.fillSaved(false, refillId);
            }
        }
    }

    signOut(clear = false) {
        this.close();
        if (clear) this.forget();
        else if (this.form) this.fillSaved(); // 退出后只预填，不能立即重新登录。
    }

    close() {
        this.request?.abort();
        this.request = null;
        this.renewing = false;
        this.selfService.close();
        this.session?.close();
        this.session = null;
        this.presence = "online";
        this.connected = false;
        this.outage = null;
        if (this.form) {
            this.busy(false);
            this.form.reset();
            this.back.hidden = true;
            this.mode("login");
        }
        for (const chat of this.chats.values()) wm.closeWindow(chat.win.id);
        if (this.reportId) wm.closeWindow(this.reportId);
        this.list.replaceChildren();
        this.banner.hidden = this.actions.hidden = true;
    }

    async expired(text, { renew = false, replaced = false, accountChange = false } = {}) {
        const session = this.session;
        if (!this.current() || !session || (!session.active && !accountChange)) return;
        // 改密、注销时可能先收到 WS 撤销，随后 HTTP 才能确认操作结果。
        // 此时只关闭连接，提示和登录页由账号窗口在收到结果后统一处理。
        session.close({ keepHistory: true });
        this.renewing = renew && session.autoLogin && !this.selfService.revoking &&
            !this.request && session.outage?.code !== "BUDGET_EXHAUSTED";
        this.connection(false, { message: this.renewing ? "正在重新登录…" : text + " 您仍可和机器人聊天。" });
        if (this.selfService.revoking) return;
        if (this.renewing) {
            // 每次到期都重新核实本机的授权和身份；其他标签可能已清除或替换该账号。
            const saved = await this.credentials.read().catch(() => null);
            if (!this.current() || this.session !== session || !this.renewing) return;
            if (saved?.auto && saved.id === session.credentialId && saved.username === session.user.username) {
                return this.signIn(saved);
            }
            this.renewing = false;
            this.connection(false, { message: text + " 您仍可和机器人聊天。" });
        }
        if (!renew && !replaced && session.credentialId) this.forget(session.credentialId);
        this.showLogin();
        if (renew && session.credentialId) this.fillSaved(false, session.credentialId);
        if (!accountChange) this.error(text);
    }

    setPresence(status) {
        if (!presenceLabels.has(status) || !this.connected || this.presence === status) return;
        if (!this.session?.setPresence(status)) return this.error("暂时无法切换状态，请稍后重试。");
        this.presence = status;
        this.updateConnection();
    }

    presenceRejected(status, message) {
        this.presence = presenceLabels.has(status) ? status : "online";
        this.updateConnection();
        this.error(message || "暂时无法切换状态，请稍后重试。");
    }

    connection(online, detail) {
        this.connected = online;
        this.outage = online ? null : detail?.message || null;
        this.updateConnection();
    }

    updateConnection() {
        if (!this.connected && this.reportId) wm.closeWindow(this.reportId);
        const user = this.session?.user;
        this.win.querySelector("#msn-contacts-username").textContent = user?.displayName ?? this.app._currentUserInfo.name;
        if (user) this.setAvatar(this.win.querySelector("#msn-contacts-avatar"), user.avatar);
        this.win.querySelector("#msn-contacts-status").textContent = this.connected ? `(${presenceLabels.get(this.presence)})`
            : this.outage ? "(脱机（服务不可用）)" : user ? "(正在连接…)" : "(本地体验)";
        this.banner.hidden = !this.outage;
        this.banner.textContent = this.outage || "";
        this.addFriend.hidden = !this.session;
        this.addFriend.disabled = !this.connected;
        this.accountButton.hidden = !this.session;
        this.accountButton.disabled = !this.connected;
        this.connectButton.disabled = !!this.session?.socket || this.selfService.revoking || this.renewing;
        this.selfService.updateControls();
        this.connectButton.hidden = !gatewayConfigured() || this.connected;
        this.connectButton.textContent = this.session?.active ? "重试连接" : this.outage ? "重新登录" : "联机登录";
        this.rosterChanged();
    }

    async action(key, peer, reason) {
        const session = this.session;
        if (!this.connected || !session) return;
        try {
            await session.action(key, peer, reason);
            if (session === this.session && key === "report") {
                xpAlert("已提交举报。未上传任何聊天内容。", title, "info", null, this.win.id);
            }
        } catch (error) {
            if (session !== this.session) return;
            if (error.status === 401) return session.endToken();
            if (!msnUnavailable(error)) this.error(error.message);
        }
    }

    async add() {
        if (!this.connected) return;
        const session = this.session;
        const peer = await xpPrompt("请输入对方的 MSN 用户名。对方同意后才能开始聊天。", "", "添加好友");
        if (peer?.trim() && session === this.session) this.action("request", peer.trim());
    }

    async block(peer) {
        if (!this.connected) return;
        const session = this.session;
        const ok = await xpConfirm(`要拉黑 ${peer} 吗？将解除好友关系，清除双方未送达的消息。本机记录仍会保留。`,
            title, { parentHWnd: this.win.id });
        if (ok && session === this.session) this.action("block", peer);
    }

    report(peer) {
        if (!this.connected) return;
        if (this.reportId) return wm.focusWindow(this.reportId);
        const body = element("appcontentholder", "msn-report");
        body.append(element("span", "", `举报 ${peer} 的原因（不上传聊天记录）：`));
        const id = this.reportId = wm.createNewWindow("msn-report-window", body, {
            parent: this.win.id, messageDialog: true, noTaskbarButton: true
        });
        for (const [key, label] of [["spam","垃圾信息"], ["harassment","骚扰"], ["fraud","诈骗"], ["other","其他"]]) {
            body.append(button(label, () => {
                wm.closeWindow(id);
                this.action("report", peer, key);
            }, "msn-btn"));
        }
        body.append(button("取消", () => wm.closeWindow(id), "msn-btn"));
        wm._windows[id].addEventListener("wm:windowClosed", () => { this.reportId = null; }, { once:true });
        wm.setCaption(id, "举报联系人");
        wm.setSize(id, 265, 225);
        wm.setDialog(id);
    }

    rosterChanged() {
        this.app.syncMsnTray?.(this);
        if (!this.session) {
            this.list.textContent = this.outage ? "真人好友暂不可用" : "";
            return;
        }
        const { friends, incoming, outgoing, blocked } = this.session.roster;
        const list = this.list;
        const heading = text => list.append(element("div", "contact-group-header", text));
        const liveButton = (label, action) => {
            const ctrl = button(label, action);
            ctrl.disabled = !this.connected;
            return ctrl;
        };
        list.replaceChildren();
        if (incoming.length) heading(`好友申请 (${incoming.length})`);
        for (const user of incoming) {
            const peer = user.username;
            const item = element("div", "msn-request");
            item.append(element("div", "msn-cut", `${user.displayName} (${peer})`),
                liveButton("同意", () => this.action("accept", peer)), liveButton("拒绝", () => this.action("reject", peer)),
                liveButton("拉黑", () => this.block(peer)), liveButton("举报", () => this.report(peer)));
            list.append(item);
        }
        heading(`真人好友 (${friends.length})`);
        let total = 0;
        for (const user of friends) {
            const peer = user.username;
            const row = button("", () => this.openChat(user), "msn-contact");
            const unread = this.session.history.threads.get(peer)?.unread || 0;
            total += unread;
            row.title = peer;
            row.append(this.avatar(user.avatar), element("span", "msn-cut", user.displayName),
                element("small", "", this.status(user)));
            if (unread) row.append(element("span", "unread-badge", unread > 9 ? "9+" : unread));
            list.append(row);
        }
        if (!friends.length) list.append(liveButton("添加您的第一位好友…", () => this.add()));
        if (outgoing.length) heading("等待对方同意");
        for (const { username } of outgoing) list.append(element("div", "msn-contact", username));
        if (blocked.length) heading("已拉黑");
        for (const peer of blocked) {
            const item = element("div", "msn-contact");
            item.append(element("span", "msn-cut", peer), liveButton("取消拉黑", () => this.action("unblock", peer)),
                liveButton("举报", () => this.report(peer)));
            list.append(item);
        }
        wm.setCaption(this.win.id, total ? `(${total}) ${title}` : title);
        for (const [peer, chat] of this.chats) {
            const user = friends.find(item => item.username === peer);
            if (!user) wm.closeWindow(chat.win.id);
            else {
                chat.send.disabled = !this.connected || chat.input.readOnly;
                chat.status.textContent = this.status(user);
                chat.label.title = chat.label.textContent = `${user.displayName} (${peer})`;
                this.setAvatar(chat.image, user.avatar);
                chat.notice.hidden = this.connected;
                for (const control of chat.controls) control.disabled = !this.connected;
            }
        }
    }

    status(user) {
        if (!this.connected) return "脱机（服务不可用）";
        if (!user.online || user.status === "offline") return "脱机";
        return presenceLabels.get(user.status) || "联机";
    }

    reading(peer) {
        const chat = this.chats.get(peer);
        return !!chat && !document.hidden && !chat.win.matches(".inactive,.minimized");
    }

    historyChanged(peer, incoming) {
        const thread = this.session.history.threads.get(peer);
        if (incoming && thread.unread) this.app.playSound("type.mp3");
        const chat = this.chats.get(peer);
        if (chat) {
            wm.setCaption(chat.win.id, (thread.unread ? `(${thread.unread}) ` : "") + peer + " - 对话");
            const log = chat.log;
            const atBottom = log.scrollHeight - log.clientHeight - log.scrollTop < 25;
            for (const item of thread.items.slice(chat.rendered)) {
                const mine = item.from === this.session.user.username;
                const time = new Date(item.at).toLocaleString("zh-CN");
                log.append(element("div", "msn-who" + (mine ? " mine" : ""), `${mine ? "我" : peer}  ${time}`),
                    element("p", "", item.text));
            }
            chat.rendered = thread.items.length;
            if (atBottom) log.scrollTop = log.scrollHeight;
        }
        this.rosterChanged();
    }

    openChat(user) {
        const peer = user.username;
        if (this.chats.has(peer)) return wm.focusWindow(this.chats.get(peer).win.id);
        const body = element("appcontentholder", "msn-live");
        const head = element("div", "msn-live-head");
        const status = element("span", "", this.status(user));
        const label = element("strong", "msn-cut", `${user.displayName} (${peer})`);
        label.title = label.textContent;
        const controls = [button("举报", () => this.report(peer)), button("拉黑", () => this.block(peer))];
        for (const control of controls) control.disabled = !this.connected;
        const image = this.avatar(user.avatar);
        head.append(image, label, status, ...controls);
        const log = element("div", "msn-live-log");
        log.setAttribute("role", "log");
        const row = element("div", "msn-live-input");
        const input = element("textarea", "");
        input.setAttribute("aria-label", "输入消息");
        input.maxLength = 1000;
        const send = button("发送", async () => {
            if (!this.connected || input.readOnly || !input.value.trim()) return;
            const session = this.session;
            input.readOnly = send.disabled = true;
            try {
                await session.send(peer, input.value);
                input.value = "";
            } catch (error) {
                if (this.session === session && this.connected && !msnUnavailable(error)) this.error(error.message);
            } finally {
                input.readOnly = false;
                send.disabled = !this.connected;
                if (this.reading(peer)) input.focus();
            }
        }, "msn-btn default");
        send.disabled = !this.connected;
        input.onkeydown = event => {
            if (!event.isComposing && event.key === "Enter" && !event.shiftKey) {
                event.preventDefault();
                send.click();
            }
        };
        row.append(input, send);
        const notice = element("div", "msn-offline-notice", "真人聊天暂不可用。草稿不会自动发送，可查看本机历史或返回联系人与机器人聊天。");
        notice.setAttribute("role", "status");
        notice.hidden = this.connected;
        body.append(head, notice, log, row, element("span", "", "按 Enter 发送，Shift+Enter 换行。聊天记录仅保留在本机。"));
        const id = wm.createNewWindow("msn-realtime", body, { parent:this.win.id });
        wm.setIcon(id, "messenger.png");
        wm.setSize(id, 500, 415);
        wm.setCaption(id, peer + " - 对话");
        const win = wm._windows[id];
        this.chats.set(peer, { win, send, input, status, label, image, log, notice, controls, rendered:0 });
        const read = () => {
            if (this.reading(peer) && this.session.history.threads.get(peer)?.unread) this.session.update(peer);
        };
        const observer = new MutationObserver(read);
        observer.observe(win, { attributes:true, attributeFilter:["class"] });
        document.addEventListener("visibilitychange", read);
        win.addEventListener("wm:windowClosed", () => {
            observer.disconnect();
            document.removeEventListener("visibilitychange", read);
            this.chats.delete(peer);
        }, { once:true });
        input.focus();
        this.session.update(peer);
    }
}
