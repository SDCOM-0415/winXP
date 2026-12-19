import { setupDisplaySelectors } from "./deskSelect.js";
import { gatewayConfigured, gatewayRequest } from "./winxp-gateway.js";

// 路由由共享客户端决定。窗口只显示状态，不在应用内重发请求。
let fallback = false;
document.addEventListener("winxp-mail-gateway-route", ({ detail }) => {
    if (!["free", "paid"].includes(detail?.mode)) return;
    fallback = detail.mode === "free";
    for (const banner of document.querySelectorAll(".outlook-live .oe-route")) banner.hidden = !fallback;
});

const title = "Outlook Express";
const roles = { inbox: "收件箱", sent: "已发送邮件", drafts: "草稿", trash: "已删除邮件", junk: "垃圾邮件", archive: "归档" };
const folderLabel = folder => Object.hasOwn(roles, folder.role) ? roles[folder.role] : folder.name;
const notice = (owner, text, icon = "error") => xpAlert(text, title, icon, null, owner);

function node(tag, text, className) {
    const item = document.createElement(tag);
    item.textContent = text;
    if (className) item.className = className;
    return item;
}

function enable(item, enabled) {
    item.classList.toggle("disabled", !enabled);
    item.setAttribute("aria-disabled", String(!enabled));
    if (item.matches("winbutton")) item.tabIndex = enabled ? 0 : -1;
}

function button(text, action) {
    const item = document.createElement("winbutton");
    item.tabIndex = 0;
    item.setAttribute("role", "button");
    item.append(node("btnopt", text));
    item.onclick = action;
    return item;
}

function filename(name) {
    // 清除路径、双向控制符和末尾句点，下载仅用本地二进制 Blob，不访问发件人给出的 URL。
    return (name || "").replace(/[\x00-\x1f\x7f\\/:*?"<>|\u202a-\u202e\u2066-\u2069]/g, "_").replace(/[. ]+$/, "") || "附件";
}

function download(blob, name) {
    const link = document.createElement("a");
    link.href = URL.createObjectURL(blob.slice(0, blob.size, "application/octet-stream"));
    link.download = filename(name);
    document.body.append(link);
    link.click();
    link.remove();
    setTimeout(() => URL.revokeObjectURL(link.href), 30000);
}

function encodeFile(file, signal) {
    return new Promise((resolve, reject) => {
        if (signal.aborted) return reject(signal.reason);
        const reader = new FileReader();
        const cancel = () => reader.abort();
        signal.addEventListener("abort", cancel, { once: true });
        reader.onloadend = () => {
            signal.removeEventListener("abort", cancel);
            if (reader.error || !reader.result) return reject(new Error("读取附件失败，请重新选择文件。"));
            resolve({ name: file.name, type: file.type, base64: reader.result.split(",")[1] });
        };
        reader.readAsDataURL(file);
    });
}

// 答复只预填明确的地址，忽略带引号的显示名。最终收件人仍由用户核对。
function addresses(value = "") {
    const plain = value.replace(/"(?:[^"\\]|\\.)*"/g, "");
    return plain.split(/[,;]/).map(item => {
        const email = (item.match(/<([^<>]+)>/)?.[1] || item).trim();
        return /^[^@<>\s]+@[^@<>\s]+\.[^@<>\s]+$/.test(email) ? email : "";
    }).filter(Boolean);
}

// 模板只接受应用内的固定文字；所有邮件内容、文件名与服务端数据都用文本节点。
function dialog(owner, caption, markup, width = 430) {
    const holder = document.createElement("appcontentholder");
    holder.className = "oe-dialog xp-scroll";
    holder.innerHTML = markup;
    const get = selector => holder.querySelector(selector);
    const previous = document.activeElement;
    const id = wm.createNewWindow("outlook-dialog", holder, { parent: owner, noTaskbarButton: true, messageDialog: true });
    const win = wm._windows[id];
    wm.setDialog(id);
    wm.setCaption(id, caption);
    wm.setIcon(id, "outlook.png");
    wm.setSize(id, width, "auto");
    setupDisplaySelectors(win, holder);
    for (const button of holder.querySelectorAll("winbutton")) {
        button.tabIndex = 0;
        button.setAttribute("role", "button");
    }
    const close = () => { if (wm._windows[id]) wm.closeWindow(id); };
    get(".oe-cancel").onclick = close;
    win.addEventListener("wm:windowClosed", () => {
        for (const field of holder.querySelectorAll("input, textarea")) field.value = "";
        if (previous?.isConnected) previous.focus({ preventScroll: true });
    }, { once: true });
    win.addEventListener("keydown", event => {
        if (event.defaultPrevented || event.isComposing || wm.getOwnedMessage(id)) return;
        const button = event.target.closest("winbutton");
        if (event.key === "Escape") close();
        else if (event.key === " " && button || event.key === "Enter" && !event.target.matches("textarea")) {
            if (!event.repeat) (button || get(".default"))?.click();
        } else if (event.key === "Tab") {
            const controls = [...holder.querySelectorAll("input, textarea, [tabindex='0']")].filter(el => el.offsetWidth && !el.disabled);
            const index = controls.indexOf(event.target);
            controls[(index + (event.shiftKey ? -1 : 1) + controls.length) % controls.length]?.focus();
        } else return;
        event.preventDefault();
    });
    dialogHandler.centerWindow(win, wm._windows[owner]);
    get("input:not([hidden]), textarea, .default, .oe-cancel")?.focus();
    return { id, win, get, close };
}

// 关闭进度窗口即主动中止，包括关闭上级窗口时。延迟到达的响应不再更新页面。
async function progress(owner, label, work, sending = false) {
    if (!wm._windows[owner] || wm.getOwnedMessage(owner)) return;
    const controller = new AbortController();
    const box = dialog(owner, "发送和接收邮件", `
        <p role="status"></p><div role="progressbar" aria-label="正在处理" class="oe-progress"></div>
        <div class="oe-actions"><winbutton class="oe-cancel"><btnopt>取消</btnopt></winbutton></div>`, 370);
    const update = text => box.get("p").textContent = text;
    update(label);
    const cancel = () => controller.abort();
    box.win.addEventListener("wm:windowClosed", cancel, { once: true });
    let result, error;
    try {
        result = await work(controller.signal, update);
    } catch (e) {
        error = e;
    } finally {
        box.win.removeEventListener("wm:windowClosed", cancel);
        box.close();
    }
    if (!wm._windows[owner]) return;
    if (error || controller.signal.aborted) {
        const message = controller.signal.aborted ? "操作已取消。" : error?.message || "邮件操作失败。";
        if (error?.code === "FREE_OPERATION_UNAVAILABLE") await notice(owner, message, "warning");
        else if (sending) await notice(owner, message + "\n如果已开始发送，请先核对已发送邮件，避免重复发送。", "warning");
        else if (!controller.signal.aborted) await notice(owner, message);
        return;
    }
    return result;
}

function invitation(owner, renew = false) {
    return new Promise(resolve => {
        const box = dialog(owner, "Internet 连接向导", `
            <div class="oe-banner"><strong>${renew ? "访问会话已过期" : "设置电子邮件帐户（1/2）"}</strong></div>
            <p>此服务仅限受邀成员使用。请输入管理员提供的邮件邀请码。</p>
            <label>邀请码：<input type="password" autocomplete="off" maxlength="256"></label>
            <div class="oe-actions">
                <winbutton class="default"><btnopt>下一步 &gt;</btnopt></winbutton>
                <winbutton class="oe-cancel"><btnopt>取消</btnopt></winbutton>
            </div>`);
        const input = box.get("input");
        box.win.addEventListener("wm:windowClosed", () => resolve(null), { once: true });
        box.get(".default").onclick = async () => {
            const invite = input.value.trim();
            if (!invite) return notice(box.id, "请输入邮件邀请码。", "warning");
            const session = await progress(box.id, "正在验证邀请码…",
                signal => gatewayRequest("/access/session", { invite }, { signal }));
            if (!session) return;
            resolve(session);
            box.close();
        };
    });
}

async function connect(owner, ready) {
    if (!gatewayConfigured()) return notice(owner, "管理员尚未设置邮件网关。您仍可以查看本地示例邮件。", "info");
    const session = await invitation(owner);
    if (!session || !wm._windows[owner]) return;
    const box = dialog(owner, "Internet 连接向导", `
        <div class="oe-banner"><strong>连接电子邮件帐户（2/2）</strong></div>
        <p>请先在邮箱中开启 IMAP 和 SMTP 服务。连接使用加密端口 993 和 465。</p>
        <label>邮件服务商：<select aria-label="邮件服务商" style="width:100%">
            <option value="aliyun">阿里企业邮箱</option><option value="qq">QQ 邮箱</option>
            <option value="163">163 邮箱</option><option value="gmail">Gmail</option>
        </select></label>
        <label>电子邮件地址：<input type="text" name="email" autocomplete="off" maxlength="254" spellcheck="false"></label>
        <label>授权码：<input type="password" autocomplete="off" maxlength="512"></label>
        <p>填写第三方客户端授权码或应用专用密码，不要填写网页登录密码。收发邮件时，地址和授权码经 HTTPS 交给邮件网关。仅在本窗口内暂用，断开或关闭即清除。</p>
        <div class="oe-actions">
            <winbutton class="default"><btnopt>完成</btnopt></winbutton>
            <winbutton class="oe-cancel"><btnopt>取消</btnopt></winbutton>
        </div>`, 470);
    box.get(".default").onclick = async () => {
        const credentials = {
            provider: box.get("select").value,
            email: box.get("[name=email]").value.trim(),
            password: box.get("[type=password]").value
        };
        if (!credentials.email || !credentials.password) return notice(box.id, "请填写邮箱地址和授权码。", "warning");
        const account = await progress(box.id, "正在验证帐户并读取文件夹…", signal =>
            gatewayRequest("/mail/verify", { credentials }, { signal, token: session.token }));
        if (!account) return;
        if (!account.folders?.length) return notice(box.id, "未找到可用的邮件文件夹。");
        box.close();
        ready(session, credentials, account.folders);
    };
}

export function mountOutlookGateway(root, owner, local) {
    const get = selector => root.querySelector(selector);
    const all = selector => root.querySelectorAll(selector);
    const tree = get("[data-live-folders]");
    const list = get("#outlookEmailListUL");
    const preview = get("#outlookEmailPreviewContent");
    const status = get(".oe-status > span");
    const move = get("[data-action=outlook-move]");
    const search = get(".outlook-find input");
    const demoStatus = status.textContent;
    const pageSize = 20;
    let credentials, session, folders, folder, page, selected;

    async function request(path, payload, signal, binary = false) {
        const result = await gatewayRequest("/mail/" + path, { credentials, ...payload }, { token: session.token, signal, binary });
        return binary ? result.blob() : result;
    }

    async function run(label, work, windowId = owner, sending = false) {
        if (!credentials || wm.getOwnedMessage(windowId)) return;
        if (session.expiresAt <= Date.now() + 5000) {
            const renewed = await invitation(windowId, true);
            if (!renewed) return;
            session = renewed;
        }
        return progress(windowId, label, work, sending);
    }

    function setMode(online) {
        root.classList.toggle("outlook-live", online);
        get(".oe-route").hidden = !online || !fallback;
        get("#outlookFolderTree").hidden = online;
        tree.hidden = !online;
        get(".oe-status > div").hidden = !online;
        get(".outlook-find").setAttribute("aria-label", online ? "搜索当前页邮件" : "搜索本地邮件");
        get(".outlook-find label span").textContent = online ? "搜索当前页：" : "搜索当前文件夹：";
        search.value = "";
        search.placeholder = online ? "发件人、收件人或主题" : "发件人、主题或正文";
        get("winbutton[data-mail=account] btnopt").textContent = online ? "断开连接" : "帐户...";
        for (const item of all("[data-action=outlook-address]")) enable(item, !online);
        for (const item of all("[data-mail=sync], [data-mail=compose]")) enable(item, online);
        for (const item of all("[data-mail=reply], [data-mail=replyAll], [data-mail=forward]")) enable(item, false);
    }

    function clear() {
        credentials = session = selected = folders = folder = page = null;
        tree.replaceChildren();
        preview.replaceChildren();
        list.replaceChildren();
        status.textContent = demoStatus;
        status.title = "";
    }

    // 切换用户事件发生时，窗口管理器已指向另一个桌面，不能靠它级联关闭旧桌面的子窗口。
    const user = shell._currentUser;
    function closeFamily(id) {
        for (const win of Object.values(wm._windows)) {
            if (win.getAttribute("parent") === id) closeFamily(win.id);
        }
        wm.closeWindow(id);
    }
    function leaveDesktop() {
        if (shell._currentUser !== user) closeFamily(owner);
    }
    if (gatewayConfigured()) window.addEventListener("shellUserSwitched", leaveDesktop);
    wm._windows[owner].addEventListener("wm:windowClosed", () => {
        window.removeEventListener("shellUserSwitched", leaveDesktop);
        clear();
    }, { once: true });

    async function account() {
        if (credentials) {
            if (await xpConfirm("要断开邮箱连接并清除本窗口的授权码吗？", title, { parentHWnd: owner })) {
                clear();
                setMode(false);
                local();
            }
            return;
        }
        connect(owner, (access, login, items) => {
            credentials = login;
            session = access;
            folders = items;
            folder = folders.find(item => item.role === "inbox") || folders[0];
            setMode(true);
            render();
            load(folder);
        });
    }

    function render() {
        const query = search.value.trim().toLowerCase();
        const rows = (page?.messages || []).filter(row =>
            !query || [row.from, row.to, row.subject].some(value => value?.toLowerCase().includes(query)));
        if (!rows.some(row => row.uid === selected?.uid)) selected = null;
        tree.replaceChildren(...folders.map(item => {
            const li = node("li", folderLabel(item), item === folder ? "active" : "");
            li.title = item.name;
            li.tabIndex = 0;
            li.onclick = () => load(item);
            return li;
        }));
        get(".outlook-find [role=status]").textContent = `${rows.length} 封邮件`;
        get("#emailListHeader").textContent = folderLabel(folder);
        list.replaceChildren(...rows.map(row => {
            const li = node("li", "", row.seen ? "" : "unread");
            li.classList.toggle("active", row.uid === selected?.uid);
            const address = folder.role === "sent" ? row.to : row.from;
            const subject = row.subject || "（无主题）";
            const time = Date.parse(row.date);
            const date = Number.isFinite(time) ? new Date(time).toLocaleDateString("zh-CN") : "";
            li.append(node("span", address, "oe-line"), node("span", subject, "oe-line"), node("span", date));
            li.tabIndex = 0;
            li.title = [address, subject, row.date].join(" · ");
            li.onclick = () => read(row);
            return li;
        }));
        if (!rows.length) list.textContent = !page ? "请单击“发送/接收”获取邮件。" :
            query ? "当前页没有匹配的邮件。" : "此文件夹中没有邮件。";
        get("[data-page]").textContent = `${page?.page || 1} / ${Math.max(1, Math.ceil((page?.total || 0) / pageSize))}`;
        enable(get("[data-mail=prev]"), page?.page > 1);
        enable(get("[data-mail=next]"), page?.page * pageSize < page?.total);
        enable(get("[data-mail=seen]"), !!selected);
        for (const item of all("[data-mail=reply], [data-mail=replyAll], [data-mail=forward]")) enable(item, !!selected);
        get("[data-mail=seen] btnopt").textContent = selected?.seen ? "标为未读" : "标为已读";
        const restore = folder.role === "trash";
        enable(move, !!selected && (!restore || folders.some(item => item.role === "inbox")));
        move.title = restore ? "移回收件箱" : "移到已删除邮件";
        move.querySelector("btnopt").textContent = restore ? "还原" : "删除";
        status.title = status.textContent = `${credentials.email}  |  ${folderLabel(folder)}  |  共 ${page?.total ?? "—"} 封`;
        get("#emailPreviewHeader").textContent = "预览";
        preview.replaceChildren();
        if (!selected) {
            preview.textContent = "选择一封邮件进行预览。预览不会更改已读状态。";
            return;
        }
        const { from, to, cc, subject, date, text } = selected;
        preview.append(node("h3", subject || "（无主题）"), node("div", "发件人：" + from), node("div", "收件人：" + to));
        if (cc) preview.append(node("div", "抄送：" + cc));
        preview.append(node("div", "日期：" + date));
        for (const file of selected.attachments || []) {
            const line = node("div", "", "oe-file");
            const label = node("bdi", filename(file.name), "oe-line");
            label.title = label.textContent;
            line.append(label, button("保存附件", () => receive(file)));
            const inline = file.cid && /^image\/(png|gif|jpeg|webp)$/i.test(file.type);
            if (inline) line.append(button("显示图片", () => receive(file, line)));
            preview.append(line);
        }
        preview.append(document.createElement("hr"), node("div", text, "oe-text"));
    }

    async function receive(file, inline) {
        const message = selected;
        const blob = await run("正在接收附件…", signal =>
            request("attachment", { ...ref(message), part: file.part }, signal, true));
        if (!blob || selected !== message) return;
        if (!inline) return download(blob, file.name);
        // 仅显式请求后才显示当前邮件的 CID 位图；不解析 HTML、SVG 或外部图片。
        const img = document.createElement("img");
        const url = URL.createObjectURL(blob.slice(0, blob.size, file.type));
        img.alt = filename(file.name);
        img.className = "oe-inline";
        img.onload = img.onerror = event => {
            URL.revokeObjectURL(url);
            if (event.type === "error") img.replaceWith("图片无法显示，请将附件保存到本地查看。");
        };
        img.src = url;
        const body = preview.querySelector(".oe-text");
        const marker = `[内嵌图片：${file.cid}]`;
        const match = [...body.childNodes].find(item => item.nodeType === Node.TEXT_NODE && item.data.includes(marker));
        if (match) {
            const suffix = match.splitText(match.data.indexOf(marker));
            suffix.splitText(marker.length);
            suffix.replaceWith(img);
        } else body.append(img);
        inline.querySelector("winbutton:last-child").remove();

    }

    async function load(target, number = 1, refresh = false) {
        const result = await run("正在接收邮件…", async signal => {
            const entries = refresh ? (await request("folders", {}, signal)).folders : folders;
            const next = entries.find(entry => entry.id === target.id) || entries[0];
            if (!next) throw new Error("未找到可用的邮件文件夹。");
            const data = await request("list", { folder: next.id, page: number, pageSize }, signal);
            return { entries, next, data };
        });
        if (!result) return;
        folders = result.entries;
        folder = result.next;
        page = result.data;
        selected = null;
        search.value = "";
        list.closest("scrollbox").scrollTop = 0;
        render();
    }

    // UID 必须和文件夹、UIDVALIDITY 一同提交，不能按列表下标修改远端邮件。
    const ref = message => ({ folder: folder.id, uidValidity: page.uidValidity, uid: message.uid });

    async function read(row) {
        const data = await run("正在接收邮件正文…", signal => request("read", ref(row), signal));
        if (!data) return;
        selected = { ...row, ...data };
        row.seen = selected.seen;
        if (root.classList.contains("no-preview")) get("[data-action=outlook-preview]").click();
        preview.closest("scrollbox").scrollTop = 0;
        render();
    }

    async function seen() {
        const message = selected;
        const changed = await run("正在同步已读状态…", signal =>
            request("flags", { ...ref(message), seen: !message.seen }, signal));
        if (!changed) return;
        message.seen = !message.seen;
        page.messages.find(row => row.uid === message.uid).seen = message.seen;
        render();
    }

    async function remove() {
        if (!selected || wm.getOwnedMessage(owner)) return;
        const message = selected;
        const restore = folder.role === "trash";
        const action = restore ? "移回收件箱" : "移到已删除邮件";
        if (!await xpConfirm(`确定要将本邮件${action}吗？此操作会同步到服务器。`, title, { parentHWnd: owner })) return;
        if (selected !== message) return;
        const moved = await run("正在同步邮件夹…", signal => restore
            ? request("move", { ...ref(message), destination: folders.find(item => item.role === "inbox").id }, signal)
            : request("delete", ref(message), signal));
        if (!moved) return;
        page.messages = page.messages.filter(row => row.uid !== message.uid);
        page.total--;
        selected = null;
        render();
        // 删除后更早的邮件会前移一格，补齐被挤到下一页的那一封。
        if (page.total && (!page.messages.length || page.total >= page.page * pageSize)) {
            load(folder, Math.min(page.page, Math.ceil(page.total / pageSize)));
        }
    }

    function compose(mode = "compose") {
        const original = mode === "compose" ? null : selected;
        const reply = mode === "reply" || mode === "replyAll";
        const box = dialog(owner, reply ? "答复邮件" : original ? "转发邮件" : "新邮件", `
            <div class="oe-banner oe-line"></div>
            <label>收件人：<input type="text" name="to" autocomplete="off" placeholder="多个邮箱地址用分号隔开"></label>
            <label>抄送：<input type="text" name="cc" autocomplete="off"></label>
            <label>密件抄送：<input type="text" name="bcc" autocomplete="off"></label>
            <label>主题：<input type="text" name="subject" autocomplete="off" maxlength="250"></label>
            <textarea class="xp-scroll" aria-label="邮件正文" autocomplete="off" spellcheck="false"></textarea>
            <div class="oe-files xp-scroll"></div>
            <input type="file" hidden multiple>
            <winbutton class="oe-attach"><btnopt>添加附件...</btnopt></winbutton> 最多 10 个，共 10 MB
            <div class="oe-actions"><winbutton class="oe-send"><btnopt>发送</btnopt></winbutton>
                <winbutton class="oe-cancel"><btnopt>取消</btnopt></winbutton></div>`, 585);
        const field = key => box.get("[name=" + key + "]");
        const body = box.get("textarea");
        const picker = box.get("[type=file]");
        const attached = box.get(".oe-files");
        const files = [];
        box.get(".oe-banner").textContent = "发件人：" + credentials.email;
        if (original) {
            const prefix = reply ? "答复：" : "转发：";
            field("subject").value = (prefix + original.subject).slice(0, 250);
            body.value = "\n\n----- 原始邮件 -----\n发件人：" + original.from + "\n日期：" + original.date +
                "\n收件人：" + original.to + "\n主题：" + original.subject + "\n\n" + original.text;
            body.setSelectionRange(0, 0);
            if (reply) {
                const to = addresses(original.replyTo || original.from);
                field("to").value = to.join("; ");
                if (mode === "replyAll") {
                    const omit = new Set([credentials.email, ...to].map(email => email.toLowerCase()));
                    const cc = addresses(original.to + "," + original.cc).filter(email => !omit.has(email.toLowerCase()));
                    field("cc").value = [...new Set(cc)].join("; ");
                }
                if (to.length) body.focus();
            } else if (original.attachments?.length) {
                box.get(".oe-banner").append("（仅转发正文，原附件需另行添加）");
            }
        }
        function renderFiles() {
            attached.replaceChildren(...files.map((file, index) => {
                const row = node("div", "", "oe-file");
                const name = node("bdi", file.name, "oe-line");
                name.title = file.name;
                row.append(name, node("span", Math.ceil(file.size / 1024) + " KB"), button("移除", () => {
                    files.splice(index, 1);
                    renderFiles();
                }));
                return row;
            }));
        }
        function checkFiles(items) {
            if (items.length > 10 || items.reduce((n, file) => n + file.size, 0) > 10 * 1024 * 1024) {
                return "附件不能超过 10 个，总大小不能超过 10 MB。";
            }
            if (items.some(file => !file.name || file.name.length > 160 || /[\x00-\x1f\x7f/\\]/.test(file.name))) {
                return "附件文件名过长或包含不支持的字符，请重命名后再试。";
            }
        }
        box.get(".oe-attach").onclick = () => picker.click();
        picker.onchange = () => {
            const added = [...picker.files];
            picker.value = "";
            const error = checkFiles(files.concat(added));
            if (error) return notice(box.id, error, "warning");
            files.push(...added);
            renderFiles();
        };
        box.get(".oe-send").onclick = async () => {
            if (wm.getOwnedMessage(box.id)) return;
            const payload = { subject: field("subject").value, text: body.value, attachments: [] };
            for (const key of ["to", "cc", "bcc"]) {
                payload[key] = field(key).value.split(/[,;，；]/).map(item => item.trim()).filter(Boolean);
            }
            const recipients = [...payload.to, ...payload.cc, ...payload.bcc];
            if (!payload.to.length || recipients.length > 20 || recipients.some(item => !/^[^\s<>@]+@[^\s<>@]+\.[^\s<>@]+$/.test(item))) {
                return notice(box.id, "请填写有效的收件人地址（不含姓名），收件人总数不能超过 20 人。", "warning");
            }
            if (new TextEncoder().encode(payload.text).byteLength > 512 * 1024) {
                return notice(box.id, "正文不能超过 512 KB。", "warning");
            }
            if (reply && /^<[^<>\x00-\x20\x7f]{1,250}>$/.test(original.messageId)) payload.inReplyTo = original.messageId;
            const batch = [...files];
            const summary = "确定要发送这封邮件吗？\n主题：" + (payload.subject || "（无主题）") +
                "\n收件人（含抄送、密件抄送）：" + recipients.join("；") + "\n附件：" + batch.length + " 个";
            if (!await xpConfirm(summary, title, { parentHWnd: box.id })) return;
            const result = await run("正在准备邮件…", async (signal, update) => {
                for (const file of batch) {
                    update("正在读取附件 " + (payload.attachments.length + 1) + " / " + batch.length + "…");
                    payload.attachments.push(await encodeFile(file, signal));
                }
                update("正在发送邮件并保存副本…");
                return request("send", payload, signal);
            }, box.id, true);
            if (!result?.sent) return;
            box.close();
            await notice(owner, result.saved ? "邮件已发送并保存到已发送邮件。" :
                result.warning || "邮件已发送，但副本未保存，请勿重复发送。", result.saved ? "info" : "warning");
            if (folder?.role === "sent" && result.saved) load(folder);
        };
    }

    root.addEventListener("keydown", event => {
        if (credentials && event.key === "Enter" && event.target.matches("[data-live-folders] li, #outlookEmailListUL li")) {
            event.preventDefault();
            if (!event.repeat) event.target.click();
        }
    });
    const actions = {
        account, seen, compose,
        reply: () => compose("reply"), replyAll: () => compose("replyAll"), forward: () => compose("forward"),
        sync: () => load(folder, 1, true),
        prev: () => load(folder, page.page - 1),
        next: () => load(folder, page.page + 1)
    };
    for (const button of all("[data-mail]")) {
        button.onclick = () => {
            if (!button.classList.contains("disabled") && !wm.getOwnedMessage(owner)) actions[button.dataset.mail]();
        };
    }
    return { get connected() { return !!credentials; }, render, remove };
}
