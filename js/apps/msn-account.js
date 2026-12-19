const title = "MSN 账号设置";
const help = "改密码和注销账号都需要当前密码。本服务不提供忘记密码找回，请妥善保管密码。";

// 与网关一致，按 Unicode 码点计数。原生 maxlength 按 UTF-16 截断，
// 可能把粘贴进来的密码静默改成另一个密码，故在提交前检查完整值。
function inRange(value, min, max) {
    if (value.length > max * 2) return false;
    const length = Array.from(value).length;
    return length >= min && length <= max;
}

export function displayNameError(value) {
    if (/[\u0000-\u001f\u007f]/.test(value)) return "显示名称不能包含控制字符。";
    if (!inRange(value.trim(), 5, 32)) return "显示名称应为 5 至 32 个字符，不计首尾空白。";
}

export function passwordError(value, { existing = false, label = "密码" } = {}) {
    if (existing) {
        if (!value) return `请输入${label}。`;
        if (!inRange(value, 1, 128)) return `${label}不能超过 128 位。`;
    } else if (!inRange(value, 8, 128)) return `${label}应为 8 至 128 位。`;
}

function element(tag, cls, text) {
    const node = document.createElement(tag);
    if (cls) node.className = cls;
    if (text != null) node.textContent = text;
    return node;
}

function button(text, click) {
    const ctrl = element("button", "msn-btn", text);
    ctrl.type = "button";
    ctrl.onclick = click;
    return ctrl;
}

function field(container, text, type) {
    const label = element("label", "msn-account-field", text);
    const input = element("input");
    input.type = type;
    input.autocomplete = "off";
    label.append(input);
    container.append(label);
    return input;
}

const styles = `
.msn-account,.msn-credential { height:100%; box-sizing:border-box; overflow:auto; padding:12px;
    background:#ece9d8; color:#171717; font:12px/1.5 Tahoma,SimSun,sans-serif }
.msn-account fieldset { border:1px solid #a7a69f; padding:9px 12px; margin:8px 0 }
.msn-account legend { padding:0 4px; color:#143c80 }
.msn-account-meta { display:grid; grid-template-columns:max-content 1fr; gap:4px 14px; overflow-wrap:anywhere; margin:0 }
.msn-account-meta dd { margin:0 }
.msn-account-field { display:grid; grid-template-columns:7em minmax(140px,1fr); gap:8px;
    align-items:center; margin:6px 0 }
.msn-account-field input { box-sizing:border-box; border:1px solid #7f9db9; padding:3px; min-width:0;
    background:white; color:inherit; font:inherit }
.msn-account .msn-avatars { grid-template-columns:repeat(6,auto); justify-content:start; gap:5px; margin:8px 0 }
.msn-account-actions { display:flex; align-items:center; gap:6px; flex-wrap:wrap; margin-top:8px }
.msn-account .msn-btn:disabled,.msn-credential .msn-btn:disabled { color:#686a66; opacity:.65 }
.msn-account-help,.msn-account-status { margin:8px 0 }
.msn-account-status { min-height:1.5em; color:#17447b }
`;

function formatTime(value) {
    if (!Number.isFinite(value) || value < 1) return "未记录";
    const date = new Date(value);
    return Number.isFinite(date.getTime()) ? date.toLocaleString("zh-CN") : "未记录";
}

export class MsnAccount {
    constructor(online, avatarNames) {
        this.online = online;
        this.avatarNames = avatarNames;
    }

    configureWindow(cls, body, caption, options) {
        const id = wm.createNewWindow(cls, body, options);
        wm.setIcon(id, "messenger.png");
        wm.setCaption(id, caption);
        wm.setSize(id, 440, options.messageDialog ? 278 : 430);
        wm.setDialog(id);
        return wm._windows[id];
    }

    get revoking() { return this.request?.credentials; }

    open() {
        if (!this.online.connected) return;
        if (this.panel) return wm.focusWindow(this.panel.id);
        const body = element("appcontentholder", "msn-account");
        body.append(element("style", "", styles));
        const account = element("fieldset");
        const meta = this.meta = element("dl", "msn-account-meta");
        account.append(element("legend", "", "账号资料"), meta);
        const details = element("fieldset");
        details.append(element("legend", "", "编辑个人资料"));
        this.name = field(details, "显示名称", "text");
        this.name.placeholder = "新显示名称为 5 至 32 个字符";
        const avatars = element("div", "msn-avatars");
        avatars.setAttribute("role", "group");
        avatars.setAttribute("aria-label", "预设头像");
        this.avatarList = avatars;
        this.online.choices.forEach((key, index) => {
            const option = button("", () => this.selectAvatar(key));
            option.className = "";
            option.dataset.avatar = key;
            option.title = this.avatarNames[index];
            option.setAttribute("aria-label", option.title);
            option.append(this.online.avatar(key));
            avatars.append(option);
        });
        const save = button("保存资料", () => this.save());
        details.append(avatars, save);
        const actions = element("div", "msn-account-actions");
        const password = button("修改密码…", () => this.openCredentials(false));
        const remove = button("注销真人账号…", () => this.openCredentials(true));
        actions.append(password, remove, button("关闭", () => this.dismissPanel()));
        this.editable = [save, password, remove, this.name, ...avatars.children];
        this.status = element("p", "msn-account-status");
        this.status.setAttribute("role", "status");
        body.append(account, details, actions, element("p", "msn-account-help", help), this.status);
        this.profile = null;
        this.panel = this.configureWindow("msn-account-window", body, title, {
            parent: this.online.win.id,
        });
        this.panel.addEventListener("wm:windowClosed", () => {
            this.panel = null;
            this.profile = null;
            this.editable = [];
            if (this.request?.operation === "profile") this.request.controller.abort();
        }, { once: true });
        this.profileView(this.online.session.user);
        this.updateControls();
        this.perform("profile", {}, result => this.profileView(result.profile));
    }

    profileView(user) {
        if (!this.panel || this.online.session?.user.username !== user?.username ||
            typeof user.displayName !== "string") return;
        this.profile = user;
        this.meta.replaceChildren();
        const rows = [
            ["用户名", user.username], ["账号 ID", user.userId || "未记录"],
            ["注册时间", formatTime(user.registeredAt)], ["最近登录", formatTime(user.lastLoginAt)],
            ["邀请状态", user.inviteStatus === "accepted" ? "已通过邀请注册" : "未记录"]
        ];
        for (const [key, value] of rows) this.meta.append(element("dt", "", key), element("dd", "", value));
        this.name.value = user.displayName;
        this.selectAvatar(user.avatar);
    }

    selectAvatar(key) {
        this.selected = this.online.choices.includes(key) ? key : "msn";
        for (const item of this.avatarList.children) {
            item.setAttribute("aria-pressed", item.dataset.avatar === this.selected);
        }
    }

    async save() {
        const displayName = this.name.value.trim();
        const payload = { avatar: this.selected };
        // 仅更换头像时不重写昵称，既有短昵称仍可保留。
        if (displayName !== this.profile?.displayName) {
            const error = displayNameError(this.name.value);
            if (error) return this.error(error);
            payload.displayName = displayName;
        }
        await this.perform("profile", payload, result => {
            if (this.online.session?.user.username === result.profile?.username) {
                this.online.session.user = { ...this.online.session.user, ...result.profile };
                this.online.updateConnection();
            }
            this.profileView(result.profile);
            if (this.panel) this.status.textContent = "资料已保存。";
        });
    }

    dismissPanel() {
        if (this.panel) wm.closeWindow(this.panel.id);
    }

    updateControls() {
        const disabled = !this.online.connected || !!this.request;
        for (const ctrl of this.editable || []) ctrl.disabled = disabled;
        if (this.credentialSubmit) this.credentialSubmit.disabled = disabled;
        if (!this.online.connected && !this.request) this.credentialWindow?.querySelector("form")?.reset();
        if (this.panel) {
            if (this.request) this.status.textContent = "正在处理，请稍候…";
            else if (!this.online.connected) this.status.textContent = "真人服务暂不可用。";
            else this.status.textContent = "";
        }
    }

    error(message) {
        const owner = this.credentialWindow?.id ?? this.panel?.id ?? this.online.win.id;
        xpAlert(message, title, "error", null, owner);
    }

    openCredentials(deleting) {
        if (!this.panel || this.request || !this.online.connected) return;
        if (this.credentialWindow) return wm.focusWindow(this.credentialWindow.id);
        const body = element("appcontentholder", "msn-credential");
        const form = element("form");
        form.autocomplete = "off";
        form.noValidate = true;
        body.append(form);
        const username = this.online.session.user.username;
        const description = deleting
            ? `将永久注销真人账号 ${username}、解除好友关系并清除服务端未送达消息。此操作无法撤销。`
            : `修改 ${username} 的密码后，需要在所有设备重新登录。`;
        form.append(element("p", "", description));
        const current = field(form, "当前密码", "password");
        const next = deleting ? null : field(form, "新密码", "password");
        const again = deleting ? null : field(form, "确认新密码", "password");
        const controls = element("div", "msn-account-actions");
        const send = this.credentialSubmit = element("button", "msn-btn", deleting ? "继续注销…" : "确认修改");
        send.type = "submit";
        controls.append(send, button("取消", () => this.dismissCredentials()));
        form.append(controls, element("p", "msn-account-help", deleting
            ? "本机虚拟磁盘中的聊天记录和机器人不受影响。"
            : "新密码须为 8 至 128 位，并且不同于当前密码。"));
        this.credentialWindow = this.configureWindow("msn-credential-window", body,
            deleting ? "注销真人账号" : "修改密码", {
                parent: this.panel.id, messageDialog: true, noTaskbarButton: true
            });
        this.credentialWindow.addEventListener("wm:windowClosed", () => {
            form.reset();
            this.credentialWindow = this.credentialSubmit = null;
        }, { once: true });
        const credentialWindow = this.credentialWindow;
        form.onsubmit = async event => {
            event.preventDefault();
            if (this.request || !this.online.connected || send.disabled) return;
            const currentError = passwordError(current.value, { existing: true, label: "当前密码" });
            if (currentError) return this.error(currentError);
            if (next) {
                const error = passwordError(next.value, { label: "新密码" });
                if (error) return this.error(error);
                if (next.value === current.value) return this.error("新密码不能与当前密码相同。");
                if (next.value !== again.value) return this.error("两次输入的新密码不一致。");
            }
            const payload = { oldPassword: current.value };
            if (next) payload.newPassword = next.value;
            form.reset();
            if (deleting) {
                send.disabled = true;
                const ok = await xpConfirm(`确定永久注销真人账号 ${username}？此操作无法撤销。机器人和磁盘历史不受影响。`,
                    "注销真人账号", { parentHWnd: credentialWindow.id });
                send.disabled = !this.online.connected;
                if (!ok || this.credentialWindow !== credentialWindow || !this.online.connected) return;
            }
            await this.perform(deleting ? "delete-account" : "change-password", payload, result => {
                const message = deleting
                    ? result.cleanupPending ? "账号已注销，服务端仍在清理未送达消息。" : "真人账号已注销。"
                    : "密码已修改，请使用新密码重新登录。";
                this.dismissCredentials();
                this.dismissPanel();
                this.online.expired(message, { accountChange: true });
                xpAlert(message, title, "info", null, this.online.win.id);
            });
        };
        current.focus();
    }

    dismissCredentials() {
        if (this.credentialWindow) wm.closeWindow(this.credentialWindow.id);
    }

    async perform(operation, payload, done) {
        if (this.request || !this.online.connected) return;
        const session = this.online.session;
        const controller = new AbortController();
        const request = this.request = { operation, controller, credentials: operation !== "profile" };
        const timer = setTimeout(() => controller.abort("timeout"), 25000);
        this.online.updateConnection();
        try {
            const result = await session.account(operation, payload, controller.signal);
            if (controller.signal.aborted || this.online.session !== session) return;
            if (request.credentials && result.ok !== true) throw new Error("服务未确认操作结果。");
            if (this.request === request) this.request = null;
            this.online.updateConnection();
            done(result);
        } catch (error) {
            if (this.online.session !== session ||
                (controller.signal.aborted && controller.signal.reason !== "timeout")) return;
            if (error.status === 401 && !request.credentials) return session.endToken();
            const ambiguous = controller.signal.reason === "timeout" || error.code === "GATEWAY_UNREACHABLE" ||
                error.code === "GATEWAY_EDGE_UNAVAILABLE" || error.code === "INTERNAL_ERROR";
            if (request.credentials && (ambiguous || !session.active || error.status === 401)) {
                this.request = null;
                const message = "无法确认操作是否完成。请重新登录核对，勿重复提交。";
                this.online.expired(message, { accountChange: true });
                this.error(message);
            } else if (controller.signal.reason === "timeout") {
                this.error("获取账号资料超时，请稍后重试。");
            } else {
                this.error(error.message || "无法完成账号操作。");
            }
        } finally {
            clearTimeout(timer);
            if (this.request === request) {
                this.request = null;
                this.online.updateConnection();
            }
        }
    }

    close() {
        this.request?.controller.abort();
        this.request = null;
        this.dismissCredentials();
        this.dismissPanel();
    }
}
