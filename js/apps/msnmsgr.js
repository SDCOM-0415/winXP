import { SimulatedHistory } from "./msn-session.js";
import { MsnOnline, presenceLabels } from "./msn-online.js";
import { setupDisplaySelectors } from "../deskSelect.js";

export default (function() {
    const e = "res/msn-messenger/",
        t = "res/msn-messenger/avatars/",
        n = "res/msn-messenger/sounds/",
        avatarChoices = ["beach", "chess", "dog", "duck", "flower", "horses", "moto", "msn", "palm", "rocket", "skate", "soccer"],
        i = {
            heart: "heart.gif",
            laugh: "laugh.gif",
            break: "break.gif",
            lips: "lips.gif",
            knock: "knock.gif",
            peek: "peek.gif",
            smile: "smile.gif",
            water: "water.gif"
        },
        o = {
            online: "联机",
            busy: "忙碌",
            "be-right-back": "马上回来",
            away: "离开",
            "on-the-phone": "通话中",
            "out-to-lunch": "外出就餐",
            "appear-offline": "显示为脱机"
        },
        a = window.emoticonMap || {
            ":)": {
                file: "smile.png"
            },
            ":D": {
                file: "open-mouthed-smile.png"
            },
            ";)": {
                file: "winking-smile.gif"
            },
            ":-O": {
                file: "surprised-smile.png"
            },
            ":P": {
                file: "smile-with-tongue-out.png"
            },
            "(H)": {
                file: "hot-smile.png"
            },
            ":@": {
                file: "angry-smile.png"
            },
            ":$": {
                file: "embarrassed-smile.png"
            },
            ":S": {
                file: "confused-smile.png"
            },
            ":(": {
                file: "sad-smile.png"
            },
            ":'(": {
                file: "crying-face.gif"
            },
            ":|": {
                file: "disappointed-smile.png"
            },
            "(6)": {
                file: "devil.png"
            },
            "(A)": {
                file: "angel.png"
            },
            "(L)": {
                file: "red-heart.png"
            },
            "(U)": {
                file: "broken-heart.png"
            },
            "(M)": {
                file: "messenger.png"
            },
            "(@)": {
                file: "cat-face.png"
            },
            "(&)": {
                file: "dog-face.png"
            },
            "(S)": {
                file: "sleeping-half-moon.png"
            },
            "(*)": {
                file: "star.png"
            },
            "(~)": {
                file: "filmstrip.png"
            },
            "(E)": {
                file: "e-mail.png"
            },
            "(F)": {
                file: "red-rose.png"
            },
            "(W)": {
                file: "wilted-rose.png"
            },
            "(O)": {
                file: "clock.png"
            },
            "(K)": {
                file: "red-lips.png"
            },
            "(G)": {
                file: "gift-with-a-bow.png"
            },
            "(^)": {
                file: "birthday-cake.gif"
            },
            "(P)": {
                file: "camera.png"
            },
            "(I)": {
                file: "light-bulb.png"
            },
            "(C)": {
                file: "coffee-cup.png"
            },
            "(T)": {
                file: "telephone-receiver.png"
            },
            "(Y)": {
                file: "thumbs-up.png"
            },
            "(N)": {
                file: "thumbs-down.png"
            },
            "(8)": {
                file: "note.png"
            },
            "({)": {
                file: "left-hug.png"
            },
            "(})": {
                file: "right-hug.png"
            },
            "(B)": {
                file: "beer-mug.png"
            },
            "(D)": {
                file: "martini-glass.png"
            },
            "(Z)": {
                file: "boy.png"
            },
            "(X)": {
                file: "girl.png"
            },
            ":[": {
                file: "vampire-bat.gif"
            },
            "(nnh)": {
                file: "goat.png"
            },
            "(#)": {
                file: "sun.png"
            },
            "(R)": {
                file: "rainbow.png"
            },
            ":-#": {
                file: "dont-tell-anyone-smile.png"
            },
            "8o|": {
                file: "baring-teeth-smile.png"
            },
            "8-|": {
                file: "nerd-smile.png"
            },
            "^o)": {
                file: "sarcastic-smile.png"
            },
            ":-*": {
                file: "secret-telling-smile.png"
            },
            "+o(": {
                file: "sick-smile.png"
            },
            "(sn)": {
                file: "snail.png"
            },
            "(tu)": {
                file: "turtle.png"
            },
            "(pl)": {
                file: "plate.png"
            },
            "(||)": {
                file: "bowl.png"
            },
            "(pi)": {
                file: "pizza.png"
            },
            "(so)": {
                file: "soccer-ball.png"
            },
            "(au)": {
                file: "auto.png"
            },
            "(ap)": {
                file: "airplane.png"
            },
            "(um)": {
                file: "umbrella.png"
            },
            "(ip)": {
                file: "island-with-a-palm-tree.png"
            },
            "(co)": {
                file: "computer.png"
            },
            "(mp)": {
                file: "mobile-phone.png"
            },
            "(brb)": {
                file: "be-right-back.png"
            },
            "(st)": {
                file: "storm-cloud.png"
            },
            "(h5)": {
                file: "high-five.png"
            },
            "(mo)": {
                file: "money.png"
            },
            "(bah)": {
                file: "black-sheep.png"
            },
            ":^)": {
                file: "i-dont-know-smile.gif"
            },
            "*-)": {
                file: "thinking-smile.gif"
            },
            "(li)": {
                file: "lightning.gif"
            },
            "<:o)": {
                file: "party-smile.gif"
            },
            "8-)": {
                file: "eye-rolling-smile.gif"
            },
            "|-)": {
                file: "sleepy-smile.gif"
            },
            "('.')": {
                file: "bunny.png"
            }
        };

    function r(e) {
        return e ? e.includes(":") || e.includes("/") ? e : avatarChoices.includes(e) ? `${t}${e}.png` : `${t}chess.png` : `${t}chess.png`
    }

    function l(e) {
        return o[e] || e
    }
    // 图片沿用当前主题的托盘内边距，标记相对图标定位，兼容经典与 Luna 任务栏。
    const trayStyle = `
        traycontain .msn-tray { display:flex; flex:none; position:relative; border:0;
            margin:0; padding:0; background:transparent; color:inherit }
        traycontain .msn-tray:focus-visible { outline:1px dotted currentColor; outline-offset:-1px }
        traycontain .msn-tray img { box-sizing:content-box; pointer-events:none }
        .msn-tray[data-presence="pending"] img,.msn-tray[data-presence="offline"] img { filter:grayscale(1) }
        .msn-tray[data-presence="away"]::after,.msn-tray[data-presence="busy"]::after {
            content:""; position:absolute; right:0; bottom:6px; width:6px; height:6px;
            border:1px solid #663b00; border-radius:50%; background:#ffce19; z-index:2 }
        .msn-tray[data-presence="busy"]::after { background:#e52819; border-color:#920000 }
        .msn-tray sup { position:absolute; right:-2px; top:1px; z-index:3; padding:0 2px;
            border-radius:5px; color:#fff; background:#ba1b0e; font:bold 10px/12px Tahoma,sans-serif }
        .msn-tray sup:empty { display:none }
    `;
    return {
        _loginContactsTemplate: null,
        _chatTemplate: null,
        _contactsHWnd: null,
        _chatHWnd: null,
        _isLoggedIn: !1,
        _currentUserInfo: {
            name: "",
            avatar: "chess",
            id: ""
        },
        _unreadCounts: {},
        _activeConversationId: null,
        _botResponseTimer: null,
        _messageStore: {},
        _isMuted: !1,
        _botsData: {
            contacts: []
        },
        setup: async function() {
            this._loginContactsTemplate = document.createElement("template"), this._loginContactsTemplate.innerHTML = '\n<appcontentholder class="msn-container">\n    <style>\n    .msn-container { height: 100%; background: white linear-gradient(to bottom, white, #EEF2F6, #DFE7EF, #CADAEB, #DFE7EF, #EEF2F6, white); display: flex; flex-direction: column; overflow: hidden; }\n    .msn-login-view { display: flex; flex-direction: column; justify-content: space-between; height: 100%; width: 100%; position: relative; }\n    .login-view-bg { position: absolute; bottom: -65px; right: -5px; width: 150px; height: 210px; background: url(\'res/msn-messenger/ui/login-bg.png\') no-repeat; background-size: contain; opacity: 0.5; z-index: 1; pointer-events: none; }\n    .login-content { flex-grow: 1; display: flex; flex-direction: column; align-items: center; padding-top: 30px; z-index: 2; } \n    .login-box { padding: 15px 25px 20px 25px; width: 300px; text-align: center; }\n    .msn-btn { padding: 0.25em 1.5em; border: 1px solid #064381; color: #064381; border-radius: 3px; font-weight: bold; font-size: 11px; font-family: Tahoma; line-height: 1.5; background: white linear-gradient(to bottom, white, #D9E1FA); cursor: url(\'/res/ui/cursors/link.png\') 4 0, url(\'/res/ui/cursors/link.cur\'), pointer; }\n    .msn-btn.default { box-shadow: inset -1px -2px 0 0 orange, inset 1px 1px 0 0 orange, -2px -1px 3px 0 rgba(0,0,0,0.35); }    \n    .msn-btn:hover { background: #E6EEF7; border-color: #000080; }\n    .passport-footer { padding: 5px 8px; display: flex; align-items: center; flex-shrink: 0; z-index: 2; }\n    .passport-footer img { width: 16px; margin-right: 5px; }\n    .msn-contacts-view { background: #D7E4F5; display: flex; flex-direction: column; height: 100%; background: #D7E4F5 url(res/msn-messenger/ui/main-background.png) bottom right no-repeat; }\n    .msn-user-header { background: linear-gradient(to bottom, #EFF5FB, #E1EAF7); border-bottom: 1px solid #9DB2CE; padding: 5px; color: black; flex-shrink: 0; display: flex; align-items: center; justify-content: space-between; box-shadow: 0 0px 3px #acb8d0, 0 0px 0px #d0d8ec, 0 1px 10px #dce0f2; z-index: 2; }\n    .user-info-main { display: flex; align-items: center; }\n    #msn-contacts-avatar { width: 48px; height: 48px; border: 1px solid #70809C; margin-right: 8px; object-fit: cover; flex-shrink: 0; border-radius: 10px; box-shadow: 0 2px 4px rgba(0, 0, 0, 0.2); }\n    .contacts-body { display: flex; flex-grow: 1; min-height: 0; }\n    .contacts-sidebar { width: 28px; background: linear-gradient(to right, #eeeef7, #ebf0f3, #eceff3, #ebf0f1, #ebeff6, #eaeffb, #e0e7f8); border-right: 0.5px solid #8e92ad; box-shadow: 2px 0 3px #acb8d0, 4px 0 6px #d0d8ec, 6px 0 10px #dce0f2; display: flex; flex-direction: column; align-items: center; gap: 5px; flex-shrink: 0; z-index: 1; }\n    .contacts-sidebar img { width: 32px; }\n    .msn-contacts-list-container { flex-grow: 1; background-color: #fff; overflow-y: auto; border-top: 1px solid white; padding: 10px; z-index: 1; }\n    .contact-group-header { padding: 3px 5px; font-weight: bold; color: #2861A8; border-bottom: 1px solid #DEDEDC; display: flex; align-items: center; gap: 4px; margin-bottom: 5px; cursor:var(--xp-cursor-pointer, pointer);}\n    .msn-contacts-list li { display: flex; align-items: center; cursor: url(\'/res/ui/cursors/link.png\') 4 0, url(\'/res/ui/cursors/link.cur\'), pointer; margin-bottom: 4px; padding-left: 10px; }      \n    .msn-contacts-list li:hover, .msn-contacts-list li.active { background-color: #E9EFF7; }\n    .msn-contacts-list img { width: 24px; height: 24px; margin-right: 8px; object-fit: cover; }\n    .unread-badge { background-color: #f44336; color: white; border-radius: 50%; width: 16px; height: 16px; font-size: 10px; display: flex; justify-content: center; align-items: center; margin-left: auto; margin-right: 5px; font-weight: bold; }\n    .ad-banner { display: flex; justify-content: center; align-items: center; background-color: white; border: 1px solid #9DB2CE; padding: 5px; }\n    .login-input-container { display: flex; flex-direction: column; align-items: center; margin-bottom: 15px; }\n    .label-input { display: flex; flex-direction: column; align-items: flex-start; width: 200px; margin-bottom: 5px; }\n    .label-input label { text-align: left; margin-bottom: 2px; color: #12368D; }\n    .label-input input { width: 100%; box-sizing: border-box; height: 21px; border: 1px solid #7F9DB9; padding: 2px; }\n    .msn-checkbox { display: flex; align-items: center; gap: 4px; min-height: 20px; }\n    .msn-select { width: 200px; margin: 0 auto 15px; text-align: left; }\n    .msn-links { margin-top: 20px; text-align: center; }\n    .msn-links a { color: #12368D; text-decoration: underline; margin: 0 10px; cursor: url(\'/res/ui/cursors/link.png\') 4 0, url(\'/res/ui/cursors/link.cur\'), pointer;}\n    #msn-avatar-preview { width: 96px; height: 96px; border: 2px solid #4C6D9E; border-radius: 15px; background: white; margin-bottom: 20px; object-fit: cover; }\n    #loading-img { display: none; margin: 5px auto; }\n    .group-container { margin-bottom: 5px; }\n    #login-error-msg { color: #d00; margin-bottom: 10px; font-size: 11px; min-height: 1.2em; text-align:center; }\n  </style>\n    <div class="msn-login-view">\n        <div class="login-content">\n            <div class="login-box">\n                <img id="msn-avatar-preview" src="res/msn-messenger/avatars/chess.png">\n                <div class="login-input-container">\n                    <div class="label-input">\n                        <label for="msn-username-input">显示名称:</label>\n                        <input type="text" id="msn-username-input">\n                    </div>\n                </div>\n                <div class="msn-select">\n                    <select id="msn-status-select" aria-label="登录状态">\n                        <option value="online">联机</option> <option value="busy">忙碌</option> <option value="be-right-back">马上回来</option> <option value="away">离开</option> <option value="on-the-phone">通话中</option> <option value="out-to-lunch">外出就餐</option> <option value="appear-offline">显示为脱机</option>\n                    </select>\n                </div>\n                <div style="width: 200px; margin: 0 auto;">\n                    <div class="msn-checkbox"> <input type="checkbox" class="xp-check" id="msn-remember-me"> <label style="color: #12368D;" for="msn-remember-me">记住我</label> </div>\n                    <div class="msn-checkbox"> <input type="checkbox" class="xp-check" id="msn-signin-auto"> <label style="color: #12368D;" for="msn-signin-auto">自动登录</label> </div>\n                </div>\n                <br>\n                <div id="login-error-msg"></div>\n                <button id="msn-login-btn" class="msn-btn default" style="margin-top: 5px;">登录</button>\n                <img id="loading-img" src="res/msn-messenger/signin.gif" width="48" height="36">\n            </div>\n        </div>\n        <div class="login-view-bg"></div>\n        <div class="passport-footer"> <img src="res/msn-messenger/ui/passport.png" alt="Passport 密钥"> <span>Microsoft Passport 网络</span> </div>\n    </div>\n    <div class="msn-contacts-view" style="display: none;">\n        <div class="msn-user-header">\n            <div class="user-info-main">\n                <img id="msn-contacts-avatar" src="res/msn-messenger/avatars/chess.png">        \n                <div style="flex-grow: 1;">\n                    <span id="msn-contacts-username" style="font-weight: bold;">用户</span><br>\n                    <span id="msn-contacts-status" style="color: #70809C;">(联机)</span>\n                </div>\n            </div>\n            <button id="msn-signout-btn" class="msn-btn">注销</button>\n        </div>\n        <div class="contacts-body">\n            <div class="contacts-sidebar"> <img src="res/msn-messenger/ui/contacts.jpg" alt="聊天"> </div>\n            <div class="msn-contacts-list-container">\n                <div class="group-container" id="group-online">\n                    <div class="contact-group-header"> <span style="display: inline-block; width: 10px; height: 10px; background-color: #4CAF50; border-radius: 50%;"></span> <span>机器人 (<span id="online-count">0</span>)</span> </div>\n                    <ul class="msn-contacts-list" style="list-style: none; padding: 0; margin: 0; display: grid; gap: 4px;"></ul>\n                </div>\n            </div>\n        </div>\n        <div class="contacts-footer">\n            <div class="ad-banner">\n                <img src="res/msn-messenger/ui/ad1.gif" style="width: 250px; cursor: url(\'/res/ui/cursors/link.png\') 4 0, url(\'/res/ui/cursors/link.cur\'), pointer;" onclick="window.open(\'https://quenq.com\', \'_blank\')">\n            </div>\n        </div>\n    </div>\n</appcontentholder>\n', this._chatTemplate = document.createElement("template"), this._chatTemplate.innerHTML = '\n        <style> @font-face { font-family: "Verdana"; src: url("res/msn-messenger/fonts/verdana.woff2") format("woff2"), url("res/msn-messenger/fonts/verdana.woff") format("woff"), url("res/msn-messenger/fonts/verdana.ttf") format("truetype"); font-display: swap; } .msn-chat-body { margin: 0; padding: 0; width: 100%; height: 100%; overflow: hidden; } msn-messenger-window { display: block; } </style>\n        <div class="msn-chat-body"> <msn-messenger-window></msn-messenger-window> </div>\n    ';
            try {
                const e = await fetch("res/msn-messenger/bots.json");
                if (!e.ok) throw new Error("网络响应异常");
                this._botsData = await e.json()
            } catch (e) {
                this._botsData = {
                    contacts: []
                }
            }
            window.addEventListener("mousedown", e => {
                e.target.closest("appheader") && (document.body.classList.add("window-dragging"), document.querySelectorAll("msn-messenger-window").forEach(e => {
                    const t = e.shadowRoot.querySelector(".iframe-blocker");
                    t && (t.style.display = "block")
                }))
            }), window.addEventListener("mouseup", () => {
                document.body.classList.remove("window-dragging"), document.querySelectorAll("msn-messenger-window").forEach(e => {
                    const t = e.shadowRoot.querySelector(".iframe-blocker");
                    t && (t.style.display = "none")
                })
            });
            const e = document.createElement("style");
            e.textContent = "body.window-dragging iframe { pointer-events: none !important; }" + trayStyle;
            document.head.appendChild(e);
            window.addEventListener("pagehide", () => {
                if (wm._windows[this._contactsHWnd]) wm.closeWindow(this._contactsHWnd);
            });
        },
        playSound: function(e) {
            if (this._isMuted) return;
            const t = new Audio(n + e);
            t.volume = 1, t.play().catch(e => {})
        },
        start: async function() {
            if (this._contactsHWnd && wm._windows[this._contactsHWnd]) {
                if (this._online?.owner === shell._currentUser) {
                    this.restoreMsn();
                    return this._contactsHWnd;
                }
                wm.closeWindow(this._contactsHWnd);
            }
            const e = this._loginContactsTemplate.content.firstElementChild.cloneNode(!0);
            const id = this._contactsHWnd = wm.createNewWindow("msnmsgr", e);
            const win = wm._windows[id];
            wm.setIcon(id, "messenger.png");
            wm.setCaption(id, "MSN Messenger");
            wm.setSize(id, 316, 552);
            win.addEventListener("wm:closeRequested", event => {
                // 只拦截已登录真人账号的主窗口。模拟体验、登录页和子窗口仍按原方式关闭。
                if (this._contactsHWnd !== id || !this.hasLiveMsn()) return;
                this.syncMsnTray(this._online);
                if (this._tray?.isConnected && wm.hideToTray(id)) event.preventDefault();
            });
            win.addEventListener("wm:windowClosed", () => {
                if (this._contactsHWnd !== id) return;
                this.handleSignOut(true);
                this._contactsHWnd = this._online = null;
            }, { once: true });
            this.initLoginView();
            return id;
        },
        hasLiveMsn() {
            const online = this._online;
            return this._isLoggedIn && online && online.owner === shell._currentUser &&
                (online.session?.active || online.renewing);
        },
        restoreMsn() {
            if (this._online && this._online.owner === shell._currentUser && wm._desktop?.contains(this._online.win)) {
                wm.focusWindow(this._contactsHWnd);
            }
        },
        removeMsnTray() {
            this._trayMenu?.remove();
            this._trayMenu = null;
            this._tray?.remove();
            this._tray = null;
        },
        showMsnTrayMenu(event) {
            if (!this.hasLiveMsn()) return;
            const online = this._online;
            const signOut = clear => {
                this.handleSignOut(false, clear);
                this.restoreMsn();
            };
            const menu = this._trayMenu = shell._showShellMenu(event, [
                { label: "打开 MSN Messenger", default: true, action: () => this.restoreMsn() },
                { type: "divider" },
                ...Array.from(presenceLabels, ([status, label]) => ({
                    label, checked: online.presence === status, checkType: "radio",
                    disabled: !online.connected, action: () => online.setPresence(status)
                })),
                { type: "divider" },
                { label: "退出登录", action: () => signOut(false) },
                { label: "退出登录并清除密码", action: () => signOut(true) },
                { type: "divider" },
                { label: "退出程序", action: () => wm.closeWindow(online.win.id) }
            ]);
            menu.classList.add("msn-tray-menu");
        },
        syncMsnTray(online) {
            if (this._online !== online) return;
            if (!this.hasLiveMsn()) return this.removeMsnTray();
            const area = online.win.closest("scene_desktop")?.querySelector("traycontain");
            if (!area) return;
            if (!this._tray?.isConnected) {
                const tray = this._tray = document.createElement("button");
                tray.type = "button";
                tray.className = "msn-tray";
                const icon = new Image(16, 16);
                icon.alt = "";
                icon.draggable = false;
                icon.src = `res/icons/tray/messenger.png?v=${window.CURRENT_APP_VERSION}`;
                tray.append(icon, document.createElement("sup"));
                tray.onclick = () => this.restoreMsn();
                tray.oncontextmenu = event => this.showMsnTrayMenu(event);
                area.insertBefore(tray, area.querySelector("#clock"));
            }
            const session = online.session;
            const unread = session?.roster.friends.reduce((sum, friend) =>
                sum + (session.history.threads.get(friend.username)?.unread || 0), 0) || 0;
            const status = online.connected ? presenceLabels.get(online.presence)
                : online.outage ? "暂时脱机" : "正在连接…";
            const tray = this._tray;
            tray.dataset.presence = online.connected ? online.presence : "pending";
            tray.dataset.unread = unread;
            tray.querySelector("sup").textContent = unread > 9 ? "9+" : unread || "";
            tray.title = `MSN Messenger - ${status}` + (unread ? `（${unread} 条未读消息）` : "");
            tray.setAttribute("aria-label", tray.title);
        },
        initLoginView: async function() {
            const e = wm._windows[this._contactsHWnd],
                t = e.querySelector("#msn-username-input"),
                n = e.querySelector("#msn-remember-me"),
                s = e.querySelector("#msn-signin-auto"),
                i = e.querySelector("#msn-status-select"),
                o = e.querySelector("#msn-login-btn"),
                l = e.querySelector("#msn-avatar-preview"),
                c = e.querySelector("#login-error-msg");
            window.shell && window.shell._currentUser && (t.value = window.shell._currentUser);
            const d = window.shell && window.shell._currentUser ? localStorage.getItem(`user_${window.shell._currentUser}.userIcon`) : null,
                p = localStorage.getItem("msn_saved_user"),
                m = d || "chess";
            p && (n.checked = !0, t.value = p), i.value = localStorage.getItem("msn_last_status") || "online";
            if (i.selectedIndex < 0) i.value = "online";
            this._online = new MsnOnline(this, e, avatarChoices);
            this._botHistory = new SimulatedHistory(this._online.owner);
            this._botLoad = null;
            this._botHistoryWarned = false;
            this._currentUserInfo = { id: "user_local", name: t.value.trim() || "用户", avatar: m, status: i.value };
            setupDisplaySelectors(e);
            l.src = r(m);
            o.onclick = () => {
                if (!this._online.localMode || this._isLoggedIn) return;
                const name = t.value.trim();
                if (!name) {
                    c.textContent = "请输入显示名称。";
                    return;
                }
                this._currentUserInfo = { id: "user_local", name, avatar: m, status: i.value };
                if (n.checked) {
                    localStorage.setItem("msn_remember", "true");
                    localStorage.setItem("msn_saved_user", name);
                } else {
                    localStorage.removeItem("msn_remember");
                    localStorage.removeItem("msn_saved_user");
                }
                if (s.checked) localStorage.setItem("msn_auto", "true");
                else localStorage.removeItem("msn_auto");
                localStorage.setItem("msn_last_status", i.value);
                this.transitionToLoggedIn();
            };
            if (localStorage.getItem("msn_auto") === "true" && p) {
                s.checked = true;
                if (this._online.localMode) o.click();
            }
        },
        _preloadBotHistories: function() {
            this._messageStore = {}, this._botsData.contacts.forEach(t => {
                this._messageStore[t.id] = [], t.conversation.forEach(n => {
                    let s = {
                        senderId: "currentuser" === n.from ? this._currentUserInfo.id : t.id,
                        senderName: "currentuser" === n.from ? this._currentUserInfo.name : t.display_name,
                        sender: "currentuser" === n.from ? "local" : "remote"
                    };
                    "wink" === n.type && i[n.content] ? (s.type = "wink", s.content = `${e}winks/${i[n.content]}`) : "nudge" === n.type ? s.type = "nudge" : (s.type = "text", s.content = n.text || n.content), this._messageStore[t.id].push(s)
                })
            })
        },
        triggerBotResponse: function(e, t) {
            this._botResponseTimer && clearTimeout(this._botResponseTimer);
            const n = this._botsData.contacts.find(e => e.id === t);
            n && n.fallback_replies && 0 !== n.fallback_replies.length && (this._botResponseTimer = setTimeout(() => {
                let s = n.fallback_replies[Math.floor(Math.random() * n.fallback_replies.length)];
                "nudge" === e && (s = "嘿，别闹了！:@");
                const i = {
                    senderId: n.id,
                    senderName: n.display_name,
                    type: "text",
                    content: s,
                    sender: "remote"
                };
                const win = wm._windows[this._chatHWnd];
                const o = win?.querySelector("msn-messenger-window");
                if (o?.contactId === t) o.receiveMessage(i);
                if (o?.contactId !== t || document.hidden || win?.matches(".inactive,.minimized")) {
                    this._unreadCounts[t] = (this._unreadCounts[t] || 0) + 1;
                    this.populateContactsList();
                }
                this.storeMessage(t, i);
                this.playSound("type.mp3");
            }, 1200 + 1e3 * Math.random()))
        },
        storeMessage: function(e, t) {
            this._messageStore[e] || (this._messageStore[e] = []), this._messageStore[e].push(t), this._messageStore[e].length > 100 && this._messageStore[e].shift();
            this._saveBotHistory();
        },
        _warnBotHistory: function() {
            if (!this._botHistoryWarned) {
                this._botHistoryWarned = true;
                this._online.error("无法读取或保存本地机器人记录。本次聊天仍可继续。");
            }
        },
        _saveBotHistory: function() {
            const owner = this._online;
            this._botHistory.write(this._messageStore, this._unreadCounts).catch(() => {
                if (this._online === owner && this._isLoggedIn) this._warnBotHistory();
            });
        },
        _loadBotHistory: async function() {
            const owner = this._online;
            this._preloadBotHistories();
            try {
                const saved = await this._botHistory.read();
                if (this._online !== owner || !this._isLoggedIn || !saved) return;
                for (const { id } of this._botsData.contacts) {
                    const messages = saved.items?.[id];
                    if (Array.isArray(messages)) {
                        this._messageStore[id] = messages.slice(-100).filter(message =>
                            message && typeof message.senderName === "string" &&
                            (message.sender === "local" || message.sender === "remote") &&
                            (message.type === "nudge" || (message.type === "text" && typeof message.content === "string") ||
                                (message.type === "wink" &&
                                 Object.values(i).some(file => message.content === `${e}winks/${file}`))));
                    }
                    const unread = saved.unread?.[id];
                    if (Number.isSafeInteger(unread) && unread > 0) this._unreadCounts[id] = unread;
                }
            } catch {
                if (this._online === owner && this._isLoggedIn) this._warnBotHistory();
            }
        },
        transitionToLoggedIn: async function(showBot = !this._online.session) {
            const online = this._online;
            this._isLoggedIn = true;
            this._botLoad ||= this._loadBotHistory();
            await this._botLoad;
            const e = wm._windows[this._contactsHWnd];
            if (this._online !== online || !this._isLoggedIn || !e) return;
            e.querySelector(".msn-login-view").style.display = "none", e.querySelector(".msn-contacts-view").style.display = "flex";
            const t = e.querySelector("#loading-img");
            t && (t.style.display = "none"), e.querySelector("#msn-contacts-username").textContent = this._currentUserInfo.name, e.querySelector("#msn-contacts-status").textContent = `(${l(this._currentUserInfo.status)})`, e.querySelector("#msn-contacts-avatar").src = r(this._currentUserInfo.avatar), wm.setCaption(this._contactsHWnd, "MSN Messenger"), this.populateContactsList(), this.initSignOut();
            online.contactsOpened();
            const first = this._botsData.contacts[0];
            if (showBot && first) await this.openPrivateChat({ id: first.id, name: first.display_name, avatar: first.avatar, status: first.status });
        },
        handleSignOut(closing = false, clear = false) {
            const local = this._online?.localMode;
            if (closing) this._online?.close();
            else this._online?.signOut(clear);
            this.removeMsnTray();
            if (!this._isLoggedIn) return;
            this._botLoad = null;
            this._isLoggedIn = this._isMuted = false;
            clearTimeout(this._botResponseTimer);
            this._unreadCounts = {};
            this._messageStore = {};
            const win = wm._windows[this._contactsHWnd];
            if (local) {
                win.querySelector("#msn-signin-auto").checked = false;
                localStorage.removeItem("msn_auto");
            }
            if (!closing) {
                win.querySelector(".msn-contacts-view").style.display = "none";
                win.querySelector(".msn-login-view").style.display = "flex";
                win.querySelector("#msn-login-btn").style.display = "inline-block";
                win.querySelector("#loading-img").style.display = "none";
                wm.setCaption(win.id, "MSN Messenger");
            }
            if (wm._windows[this._chatHWnd]) wm.closeWindow(this._chatHWnd);
        },
        initSignOut() {
            const logout = wm._windows[this._contactsHWnd].querySelector("#msn-signout-btn");
            logout.textContent = this.hasLiveMsn() ? "退出登录" : "注销";
            logout.onclick = () => this.handleSignOut();
        },
        populateContactsList: function() {
            this._isLoggedIn && wm._windows[this._contactsHWnd] && this._botsData.contacts && (wm._windows[this._contactsHWnd].querySelector("#online-count").textContent = this._botsData.contacts.length, this.syncList(wm._windows[this._contactsHWnd].querySelector("#group-online ul"), this._botsData.contacts))
        },
        syncList: function(e, t) {
            e.innerHTML = "", t.forEach(t => {
                let n = document.createElement("li");
                n.dataset.contactId = t.id;
                const s = {
                    id: t.id,
                    name: t.display_name,
                    avatar: t.avatar,
                    status: t.status
                };
                n.onclick = () => this.openPrivateChat(s);
                const i = this._unreadCounts[t.id] || 0,
                    o = i > 0 ? `<span class="unread-badge">${i>9?"9+":i}</span>` : "",
                    a = `${t.display_name} (${l(t.status)})`,
                    c = r(t.avatar);
                n.innerHTML = `<img src="${c}" style="width: 24px; height: 24px; margin-right: 8px; object-fit: cover; border-radius: 3px;"><span class="c-name">${a}</span><div class="c-status" style="margin-left:auto;">${o}</div>`, e.appendChild(n), t.id === this._activeConversationId && n.classList.add("active")
            })
        },
        openChatWindow: async function() {
            if (this._chatHWnd && wm._windows[this._chatHWnd]) return void wm.focusWindow(this._chatHWnd);
            const box = this._chatTemplate.content.cloneNode(true);
            const id = this._chatHWnd = wm.createNewWindow("msnmsgr msn-chat", box, { parent: this._contactsHWnd });
            const win = wm._windows[id];
            wm.setIcon(id, "messenger.png");
            wm.setSize(id, 550, 500);
            const read = () => {
                const peer = win.querySelector("msn-messenger-window")?.contactId;
                if (peer && !document.hidden && !win.matches(".inactive,.minimized")) this._readBotHistory(peer);
            };
            const observer = new MutationObserver(read);
            observer.observe(win, { attributes:true, attributeFilter:["class"] });
            document.addEventListener("visibilitychange", read);
            win.addEventListener("wm:windowClosed", () => {
                observer.disconnect();
                document.removeEventListener("visibilitychange", read);
                if (this._chatHWnd === id) this._chatHWnd = null;
            }, { once:true });
            await this.initChatWindowLogic(id, this);
        },
        _readBotHistory: function(peer) {
            if (!this._unreadCounts[peer]) return;
            this._unreadCounts[peer] = 0;
            this._saveBotHistory();
            this.populateContactsList();
        },
        openPrivateChat: async function(e) {
            if (!this._chatHWnd || !wm._windows[this._chatHWnd]) await this.openChatWindow();
            const t = wm._windows[this._chatHWnd]?.querySelector("msn-messenger-window");
            if (!t) return;
            this._activeConversationId = e.id;
            await t.setContact(e);
            wm.setCaption(this._chatHWnd, `${e.name} - 对话`);
            wm.focusWindow(this._chatHWnd);
            this._readBotHistory(e.id);
            this.populateContactsList();
        },
        initChatWindowLogic: async function(i, o) {
            const r = wm._windows[i];
            if (!customElements.get("msn-messenger-window")) {
                const i = `\n                const assetPath = '${e}';\n                const avatarPath = '${t}';\n                const soundPath = '${n}';\n                const SAFE_AVATARS = ${JSON.stringify(avatarChoices)};\n                \n                const getAvPath = (name) => {\n                    if (!name) return avatarPath + 'chess.png';\n                    if (name.includes(':') || name.includes('/')) return name;\n                    return SAFE_AVATARS.includes(name) ? avatarPath + name + '.png' : avatarPath + 'chess.png';\n                };\n\n
                // 图片错误不会跨越 Shadow DOM；每个图标控件在自己的根节点捕获。
                // 用本地字符兜底，不再发起图片请求，离线或二次加载失败也不会递归。
                const msnIconLabels = {
                    invite: ['邀请', '+'], send: ['发送文件', '↗'], video: ['视频', '▶'],
                    voice: ['语音', '♪'], activities: ['活动', '★'], games: ['游戏', '♠'],
                    'up-down': ['切换工具栏', '↕'], block: ['取消静音', '×'],
                    unblock: ['静音', '♪'], paint: ['画图', '✎'], letter: ['字体', 'A'],
                    happy: ['表情', '☺'], wink: ['传情动漫', '♡'], nudge: ['闪屏振动', '↔']
                };
                class MsnIconControl extends HTMLElement {
                    constructor() {
                        super();
                        const root = this.attachShadow({ mode: 'open' });
                        root.addEventListener('error', ({target: img}) => {
                            if (!(img instanceof HTMLImageElement) || img.classList.contains('picture')) return;
                            const symbol = document.createElement('span');
                            symbol.className = img.className;
                            symbol.setAttribute('role', 'img');
                            symbol.setAttribute('aria-label', img.alt);
                            symbol.title = img.alt;
                            symbol.style.cssText = 'color:#164485;font:bold 12px/16px Tahoma,sans-serif;text-align:center';
                            if (img.classList.contains('expand')) {
                                symbol.textContent = '‹';
                                symbol.style.width = '8px';
                            } else {
                                symbol.textContent = msnIconLabels[this.getAttribute('image')]?.[1] || '•';
                                symbol.style.width = '16px';
                                if (this.localName === 'image-button') symbol.style.lineHeight = '29px';
                            }
                            img.replaceWith(symbol);
                        }, true);
                    }
                }
                class ImageButton extends MsnIconControl { \n                     \n                    static get styles() { return \`.container { display: inline-flex; flex-direction: column; align-items: center; justify-content: center; cursor: url('/res/ui/cursors/link.png') 4 0, url('/res/ui/cursors/link.cur'), pointer; } .text { font-family: Verdana; font-size: 10.5px; letter-spacing: -0.25px; color: #434C4B; } .text span { text-decoration: underline; }\`; } \n                    connectedCallback() { this.image = assetPath + 'toolbar/' + this.getAttribute('image') + '.png'; this.text = this.getAttribute('text') ?? '无文本'; this.bind = this.getAttribute('bind'); this.label = this.bind ? this.text.replace(this.bind, \`<span>\${this.bind}</span>\`) : this.text; this.render(); } \n                    render() { this.shadowRoot.innerHTML = \`<style>\${ImageButton.styles}</style><div class="container"><img src="\${this.image}" alt="\${this.text}"><div class="text">\${this.label}</div></div>\`; } \n                } \n                customElements.define('image-button', ImageButton);\n                \n                class ImageCircularButton extends MsnIconControl { \n                     \n                    static get styles() { return \`.container { width: var(--size, 16px); height: var(--size, 16px); display: flex; justify-content: center; align-items: center; background: url(\${assetPath}ui/small-circle-button.png) no-repeat; background-size: cover; cursor: url('/res/ui/cursors/link.png') 4 0, url('/res/ui/cursors/link.cur'), pointer; } .container img { width: var(--image-size, 11px); height: var(--image-size, 11px); }\`; } \n                    connectedCallback() { this.render(); } \n                    static get observedAttributes() { return ['image']; }\n                    attributeChangedCallback() { this.render(); }\n                    render() { this.text = this.getAttribute('image') ?? 'notext'; this.image = assetPath + 'toolbar/small-' + this.text + '.png'; this.shadowRoot.innerHTML = \`<style>\${ImageCircularButton.styles}</style><div class="container"><img src="\${this.image}" alt="\${msnIconLabels[this.text]?.[0] || this.text}" title="\${msnIconLabels[this.text]?.[0] || this.text}"></div>\`; } \n                } \n                customElements.define('image-circular-button', ImageCircularButton);\n                \n                class MSNMessengerAvatar extends MsnIconControl { \n                     \n                    static get observedAttributes() { return ['image']; } \n                    static get styles() { return \`.container { width: 114px; height: 114px; display: flex; justify-content: center; align-items: center; flex-direction: column; border: 1px solid #586170; border-radius: 8px; position: relative; } .picture { width: 96px; height: 96px; border: 1px solid #586170; border-radius: 8px; transform: translateY(4px); object-fit: cover; } .down { border: 0; background: transparent; color: #4D5967; transform: scaleY(0.5); align-self: flex-end; } .expand { position: absolute; top: 4px; right: -9px; }\`; } \n                    connectedCallback() { this.render(); } \n                    attributeChangedCallback(name, oldValue, newValue) { if (name === 'image' && this.shadowRoot.querySelector('.picture')) this.shadowRoot.querySelector('.picture').src = getAvPath(newValue); } \n                    render() { const imageName = this.getAttribute('image') || 'chess'; this.shadowRoot.innerHTML = \`<style>\${MSNMessengerAvatar.styles}</style><div class="container"><img class="picture" src="\${getAvPath(imageName)}" alt="头像"><button class="down">&#9660;</button><img class="expand" src="\${assetPath}ui/expand-left.png" alt="展开箭头"></div>\`; } \n                } \n                customElements.define('msn-messenger-avatar', MSNMessengerAvatar);\n\n                class SimpleButton extends MsnIconControl {  static get styles() { return \`.container { display: flex; align-items: center; padding: 0 6px; height: 100%; cursor: url('/res/ui/cursors/link.png') 4 0, url('/res/ui/cursors/link.cur'), pointer; } .container:hover { background: #fff6; } .container img { height: 16px; } .container span:not([role]):not(:empty) { font-family: Verdana; font-size: 10px; color: #444; display: inline-block; width: 50px; padding-left: 3px; } .container button { border: 0; background: transparent; transform: scale(0.6); padding: 0; cursor: url('/res/ui/cursors/link.png') 4 0, url('/res/ui/cursors/link.cur'), pointer; }\`; } connectedCallback() { this.imageSrc = assetPath + 'simple/' + this.getAttribute('image') + '.png'; this.text = this.getAttribute('image'); this.label = this.getAttribute('label') ?? ''; this.arrowButton = this.hasAttribute('arrow') ? '<button>&#9660;</button>' : ''; this.render(); this.shadowRoot.querySelector('.container').addEventListener('click', () => this.dispatchEvent(new CustomEvent('simple-button-click', { detail: { type: this.text }, bubbles: true, composed: true }))); } render() { this.shadowRoot.innerHTML = \`<style>\${SimpleButton.styles}</style><div class="container" title="\${this.label || msnIconLabels[this.text]?.[0] || this.text}"><img src="\${this.imageSrc}" alt="\${msnIconLabels[this.text]?.[0] || this.text}" title="\${msnIconLabels[this.text]?.[0] || this.text}"><span>\${this.label}</span>\${this.arrowButton}</div>\`; } } customElements.define('simple-button', SimpleButton);\n                class TabButton extends MsnIconControl {  static get styles() { return \`.container { min-width: 25px; height: 18px; border: 1px solid #ABB0C6; border-top: 0; border-radius: 0 0 6px 6px; display: flex; justify-content: center; background: #EDF2F8; cursor: url('/res/ui/cursors/link.png') 4 0, url('/res/ui/cursors/link.cur'), pointer; } :host([focus]) .container { background: #fff; border-bottom: 3px solid #E2C47B; border-top: 0; transform: translateY(-1px); } img { width: 16px; height: 16px; }\`; } connectedCallback() { this.image = assetPath + 'tabs/' + this.getAttribute('image') + '.png'; this.text = this.getAttribute('image'); this.render(); } render() { this.shadowRoot.innerHTML = \`<style>\${TabButton.styles}</style><div class="container"><img src="\${this.image}" alt="\${this.text === 'letter' ? '键入文字' : '画图'}" title="\${this.text === 'letter' ? '键入文字' : '画图'}"></div>\`; } } customElements.define('tab-button', TabButton);\n                \n                class MSNMessengerChat extends HTMLElement { constructor() { super(); this.attachShadow({ mode: 'open' }); } static get styles() { return \`.container { display: grid; grid-template-rows: 24px 1fr 24px; min-height: 122px; background: #fff; width: 97%; border: 1px solid #586170; border-radius: 6px; } .actionbar, .tabs { background: linear-gradient(#D8E8F7, #F5F2F9, #D8E8F7); } .actionbar { border-bottom: 1px solid #586170; border-radius: 6px 6px 0 0; display: flex; } .tabs { border-top: 1px solid #565F70; border-radius: 0 0 6px 6px; display: flex; justify-content: flex-end; padding-right: 12px; } .chat-area { display: grid; grid-template-columns: 1fr auto; margin: 3px; gap: 5px; } #message-input { border: 0; resize: none; font-family: Verdana; font-size: 13px; outline: none; padding: 5px; } .send-button { border: 1px solid #93989C; background: #FBFBFB; box-shadow: -4px -4px 4px #C0C9E0 inset; width: 58px; border-radius: 5px; font-family: Tahoma; font-weight: bold; font-size: 11px; color: #4f618d; cursor: url('/res/ui/cursors/link.png') 4 0, url('/res/ui/cursors/link.cur'), pointer; height: 30px; } .send-button:hover { background: #fff; } .send-button:active { background: #eee; } .send-button span { text-decoration: underline; } .send-button:disabled { color: #999; cursor: var(--xp-cursor-default, default); }\`; } connectedCallback() { this.render(); this.addEventListeners(); } updateInputStyle(style) { this.shadowRoot.querySelector('#message-input').style.cssText = \`font-weight: \${style.bold ? 'bold' : 'normal'}; font-style: \${style.italic ? 'italic' : 'normal'}; text-decoration: \${style.underline ? 'underline' : 'none'}; \`; }\n                addEventListeners() {\n                    this.shadowRoot.querySelector('#send-button').addEventListener('click', () => this.dispatchEvent(new CustomEvent('sendMessage', { composed: true, bubbles: true })));\n                    this.shadowRoot.querySelector('#message-input').addEventListener('keydown', e => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); this.shadowRoot.querySelector('#send-button').click(); } });\n                    this.shadowRoot.querySelectorAll('simple-button').forEach(btn => {\n                        btn.addEventListener('click', (e) => {\n                            e.stopPropagation();\n                            const type = btn.getAttribute('image');\n                            const popupTypeMap = { 'letter': 'font', 'happy': 'emoticon', 'wink': 'wink' };\n                            if (popupTypeMap[type]) this.dispatchEvent(new CustomEvent('open-popup', { detail: { type: popupTypeMap[type], element: btn }, composed: true, bubbles: true }));\n                            if (type === 'nudge') this.dispatchEvent(new CustomEvent('nudge', { composed: true, bubbles: true }));\n                        });\n                    });\n                    const paintTab = this.shadowRoot.querySelector('tab-button[image="paint"]');\n                    if(paintTab) paintTab.addEventListener('click', () => { apps.load('mspaint').then(a=>a.start()); });\n                } \n                render() { this.shadowRoot.innerHTML = \`<style>\${MSNMessengerChat.styles}</style><div class="container"><div class="actionbar"><simple-button image="letter"></simple-button><simple-button image="happy" arrow></simple-button><simple-button image="wink" arrow></simple-button><simple-button image="nudge"></simple-button></div><div class="chat-area"><textarea id="message-input" placeholder="在此键入消息..."></textarea><div class="buttons"><button id="send-button" class="send-button">发送(<span>S</span>)</button></div></div><div class="tabs"><tab-button image="paint"></tab-button><tab-button image="letter" focus></tab-button></div></div>\`; } } customElements.define('msn-messenger-chat', MSNMessengerChat);\n                \n                class MSNMessengerStatusbar extends HTMLElement { constructor() { super(); this.attachShadow({ mode: 'open' }); } connectedCallback() { this.shadowRoot.innerHTML = \`<style>.container { width: 100%; height: 24px; border-radius: 0 0 var(--border-radius) var(--border-radius); border-top: 1px solid #505E67; background: #FDFDFF; position: relative; display: flex; align-items: center; padding-left: 8px; } .text { font-family: Verdana; font-size: 10px; color: navy; }</style><div class="container"><div class="text">上一条消息发送于：<span id="last-message-time">从未</span></div></div>\`; } updateTime() { this.shadowRoot.querySelector('#last-message-time').textContent = new Date().toLocaleTimeString(); } } customElements.define('msn-messenger-statusbar', MSNMessengerStatusbar);\n                \n                class MSNMessengerToolbar extends HTMLElement { \n                    constructor() { super(); this.attachShadow({ mode: 'open' }); this.isBlocked = false; } \n                    connectedCallback() { this.render(); this.setupListeners(); } \n                    setupListeners() {\n                        this.shadowRoot.querySelector('#btn-paint-small').addEventListener('click', () => { apps.load('mspaint').then(a=>a.start()); });\n                        const blockBtn = this.shadowRoot.querySelector('#btn-block');\n                        blockBtn.addEventListener('click', () => { \n                            this.isBlocked = !this.isBlocked;\n                            blockBtn.setAttribute('image', this.isBlocked ? 'block' : 'unblock');\n                            this.dispatchEvent(new CustomEvent('toggle-mute', { detail: { muted: this.isBlocked }, bubbles: true, composed: true }));\n                        });\n                    }\n                    render() {\n                        this.shadowRoot.innerHTML = \`<style>.container { width: 100%; height: 100%; border-radius: var(--border-radius) var(--border-radius) 0 0; display: grid; grid-template-columns: 310px 1fr; position: relative; } .toolbar-container { display: grid; grid-template-columns: 40px 56px 44px 40px 54px 44px; gap: 0; justify-content: flex-end; align-items: center; background: url(\${assetPath}ui/toolbar-background.png) repeat; background-size: contain; padding-right: 0; } .toolbar-small-container { display: grid; grid-template-columns: 50px 50px 37px 1fr; height: 100%; } .toolbar-small-container .left { background: url(\${assetPath}ui/small-toolbar-left-background.png) no-repeat; } .toolbar-small-container .center { background: url(\${assetPath}ui/msn-logo.png) top left 4px, url(\${assetPath}ui/small-toolbar-center-background.png); background-repeat: no-repeat, repeat-x; } .toolbar-small-container .right { background: url(\${assetPath}ui/small-toolbar-right-background.png) no-repeat; } .toolbar-small-container .end { background: url(\${assetPath}ui/small-toolbar-end-background.png) repeat-x; } .center .buttons { display: flex; gap: 0 4px; transform: translate(2px, 23px); } .center image-circular-button { --size: 19px; --image-size: 13px; } .up-down { --image-size: 15px; position: absolute; top: 2px; left: 2px; }</style><div class="container"><div class="toolbar-container"><image-circular-button class="up-down" image="up-down"></image-circular-button><image-button id="btn-invite" image="invite" text="邀请" bind="I"></image-button><image-button image="send" text="发送文件" bind="l"></image-button><image-button image="video" text="视频" bind="o"></image-button><image-button image="voice" text="语音" bind="c"></image-button><image-button image="activities" text="活动" bind="v"></image-button><image-button image="games" text="游戏" bind="G"></image-button></div><div class="toolbar-small-container"><div class="left"></div><div class="center"><div class="buttons"><image-circular-button id="btn-block" image="unblock"></image-circular-button><image-circular-button id="btn-paint-small" image="paint"></image-circular-button></div></div><div class="right"></div><div class="end"></div></div></div>\`;\n                    }\n                }\n                customElements.define('msn-messenger-toolbar', MSNMessengerToolbar);\n                \n                class MSNMessengerLocalUser extends HTMLElement { constructor() { super(); this.attachShadow({ mode: 'open' }); } static get observedAttributes() { return ['avatar']; } connectedCallback() { this.render(); } attributeChangedCallback(name, oldValue, newValue) { if (name === 'avatar' && this.shadowRoot.querySelector('msn-messenger-avatar')) this.shadowRoot.querySelector('msn-messenger-avatar').setAttribute('image', newValue); } render() { const avatar = this.getAttribute('avatar') || 'chess'; this.shadowRoot.innerHTML = \`<style>.container { width: 100%; height: 100%; display: grid; grid-template-columns: 1fr 140px; margin: 4px 8px; }</style><div class="container"><msn-messenger-chat></msn-messenger-chat><msn-messenger-avatar image="\${avatar}"></msn-messenger-avatar></div>\`; } } customElements.define('msn-messenger-local-user', MSNMessengerLocalUser);\n                \n                class MSNMessengerRemoteUser extends HTMLElement { constructor() { super(); this.attachShadow({ mode: 'open' }); } static get observedAttributes() { return ['avatar', 'contact-name']; } connectedCallback() { this.render(); } attributeChangedCallback(name, oldValue, newValue) { if (oldValue === newValue) return; if (name === 'avatar' && this.shadowRoot.querySelector('msn-messenger-avatar')) { this.shadowRoot.querySelector('msn-messenger-avatar').setAttribute('image', newValue); } if (name === 'contact-name' && this.shadowRoot.querySelector('msn-messenger-history-chat')) { this.shadowRoot.querySelector('msn-messenger-history-chat').setAttribute('contact-name', newValue); } } render() { const avatar = this.getAttribute('avatar') || 'msn'; const contactName = this.getAttribute('contact-name') || ''; this.shadowRoot.innerHTML = \`<style>.container { width: 100%; height: 100%; display: grid; grid-template-columns: 1fr 140px; margin: 4px 8px; box-sizing: border-box; }</style><div class="container"><msn-messenger-history-chat contact-name="\${contactName}"></msn-messenger-history-chat><msn-messenger-avatar image="\${avatar}"></msn-messenger-avatar></div>\`; } } customElements.define('msn-messenger-remote-user', MSNMessengerRemoteUser);    \n\n                class MSNMessengerHistoryChat extends HTMLElement {\n                    constructor() { super(); this.attachShadow({ mode: 'open' }); }\n                    static get styles() { return \`.container { display: flex; flex-direction: column; height: 95%; font-family: Verdana; font-size: 10px; width: 97%; border: 1px solid #586170; border-radius: 8px 8px 0 0; margin: 2px 1px; box-sizing: border-box; } .subject { flex-shrink: 0; height: 28px; border-radius: 8px 8px 0 0; background: #EEF0FD; display: flex; align-items: center; padding-left: 6px; border-bottom: 1px solid #586170; } .subject strong { padding-left: 3px; } .history { flex-grow: 1; overflow-y: auto; min-height: 0; background: #fff; padding: 5px; height: 140px; }\n                    .history::-webkit-scrollbar { width: 10px; }\n                    .history::-webkit-scrollbar-track { background: #E0EBF7; border-left: 1px solid #8FA2C2; }\n                    .history::-webkit-scrollbar-thumb { background: linear-gradient(to right, #D2E0F5, #88A6D9, #D2E0F5); border: 1px solid #7F9DB9; border-radius: 2px; }\n                    .message { margin-bottom: 8px; } \n                    .message.local { color: blue !important; } \n                    .message.remote { color: red !important; } \n                    .message-header { font-weight: bold; } .message-content { padding: 10px; word-wrap: break-word; word-break: break-word; } .emoticon { width: 20px; height: 20px; vertical-align: middle; border: none; } .system-message { color: grey; font-style: italic; text-align: center; margin: 15px 0; }\n                    \`; }\n\n                    addMessage(message) {\n                        const messageEl = document.createElement('div');\n                        if (message.type === 'system') {\n                            messageEl.className = 'system-message';\n                            messageEl.textContent = message.content;\n                        } else {\n                            const senderClass = message.sender === 'local' ? 'local' : 'remote';\n                            messageEl.className = \`message \${senderClass}\`;\n                            let contentHTML = '';\n                            if (message.type === 'text') {\n                                let cleanText = message.content.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");\n                                let styleSpan = '';\n                                if(message.style) {\n                                    let s = [];\n                                    if(message.style.bold) s.push('font-weight:bold');\n                                    if(message.style.italic) s.push('font-style:italic');\n                                    if(message.style.underline) s.push('text-decoration:underline');\n                                    styleSpan = \` style="\${s.join(';')}"\`;\n                                }\n                                Object.entries(window.emoticonMap).forEach(([shortcut, data]) => {\n                                    cleanText = cleanText.split(shortcut).join(\`<img src="\${assetPath}emoticons/\${data.file}" class="emoticon" title="\${shortcut}">\`);\n                                });\n                                contentHTML = \`<span\${styleSpan}>\${cleanText}</span>\`;\n                            } else if (message.type === 'wink') {\n                                contentHTML = \`<img src="\${message.content}" width="128px" style="border-radius: 8px" alt="传情动漫">\`;\n                            }\n                            messageEl.innerHTML = \`<div class="message-header"></div><div class="message-content">\${contentHTML}</div>\`;\n                            messageEl.querySelector('.message-header').textContent = message.senderName + ' 说：';\n                        }\n                        this.history.appendChild(messageEl);\n                        this.scrollToBottom();\n                    }\n                    scrollToBottom() { this.history.scrollTop = this.history.scrollHeight; }\n                    connectedCallback() { this.render(); this.history = this.shadowRoot.querySelector('.history'); }\n                    attributeChangedCallback(name, oldValue, newValue) { if (name === 'contact-name' && this.shadowRoot.querySelector('strong')) this.shadowRoot.querySelector('strong').textContent = newValue; }\n                    render() { const contactName = this.getAttribute('contact-name'); this.shadowRoot.innerHTML = \`<style>\${MSNMessengerHistoryChat.styles}</style><div class="container"><div class="subject">收件人：<strong>\${contactName}</strong></div><div class="history"></div></div>\`; }\n                }\n                customElements.define('msn-messenger-history-chat', MSNMessengerHistoryChat);\n\n                const nudgeSound = new Audio(soundPath + 'nudge.mp3');\n\n                class MSNMessengerWindow extends HTMLElement {\n                    constructor() { super(); this.attachShadow({ mode: 'open' }); this.fontStyle = { bold: false, italic: false, underline: false }; this.lastNudgeTime = 0; this.nudgeCooldown = 5000; this.mainApp = null; this.activePopup = null; }        \n                    static get styles() { return \`:host { display: block; width: 100%; height: 100%; --border-radius: 0; } .container { position: relative; width: 100%; height: 100%; background: #D7E4F5 url(\${assetPath}ui/main-background.png) bottom right no-repeat; background-size: cover; display: grid; grid-template-rows: 60px 1fr 140px 24px; overflow: hidden; } .popup { cursor: var(--xp-cursor-default, inherit); position: absolute; background: #fff; border: 1px solid #aaa; box-shadow: 2px 2px 5px #0005; padding: 5px; border-radius: 3px; z-index: 100; display: flex; gap: 5px; flex-wrap: wrap; } .font-style-btn { border: 1px solid #ccc; background: #eee; cursor: inherit; font-family: 'Times New Roman'; width: 24px; height: 24px; } .font-style-btn.active { background: var(--msn-blue, #0000FF); color: white; border-color: var(--msn-blue, #0000FF); } .emoticon-picker { max-width: 210px; max-height: 90px; overflow-y: auto; } .emoticon-picker img { width: 24px; height: 24px; cursor: inherit; border-radius: 3px; padding: 2px; } .emoticon-picker img:hover { background: #eee; } .wink-overlay { position: absolute; top: 0; left: 0; width: 100%; height: 100%; background: #000a; z-index: 200; display: flex; justify-content: center; align-items: center; } .wink-overlay img { max-width: 80%; max-height: 80%; } .border-window { position: absolute; bottom: 0; left: 0; width: 100%; height: 100%; background-image: url(\${assetPath}ui/main-corner-right.png); background-repeat: no-repeat; background-position: bottom -4.5px right -4.5px; pointer-events: none; }\n                    .iframe-blocker { position:absolute; top:0; left:0; width:100%; height:100%; z-index:9999; display:none; }  \n                    \`; }\n\n                    async connectedCallback() { await Promise.all([ customElements.whenDefined('msn-messenger-chat'), customElements.whenDefined('msn-messenger-local-user'), customElements.whenDefined('msn-messenger-remote-user'), customElements.whenDefined('msn-messenger-statusbar'), customElements.whenDefined('msn-messenger-toolbar') ]); this.render(); this.initComponents(); this.addEventListeners(); }\n                    attributeChangedCallback(name, oldValue, newValue) { if (name === 'my-avatar' && this.shadowRoot.querySelector('msn-messenger-local-user')) this.shadowRoot.querySelector('msn-messenger-local-user').setAttribute('avatar', newValue); }\n\n                    async waitForComponents() {\n                        return new Promise(resolve => {\n                            const check = () => {\n                                const remote = this.shadowRoot.querySelector('msn-messenger-remote-user');\n                                const local = this.shadowRoot.querySelector('msn-messenger-local-user');\n                                if (remote && remote.shadowRoot && local && local.shadowRoot) {\n                                    const hist = remote.shadowRoot.querySelector('msn-messenger-history-chat');\n                                    const chat = local.shadowRoot.querySelector('msn-messenger-chat');\n                                    if (hist && chat) return resolve({ hist, chat, local });\n                                }\n                                requestAnimationFrame(check);\n                            };\n                            check();\n                        });\n                    }\n\n                    async initComponents() {\n                        const comps = await this.waitForComponents();\n                        this.historyChat = comps.hist;\n                        this.chatInputComponent = comps.chat;\n                        this.chatInput = this.chatInputComponent.shadowRoot.querySelector('#message-input');\n                        this.statusbar = this.shadowRoot.querySelector('msn-messenger-statusbar');\n                    }\n\n                    addEventListeners() {\n                        this.addEventListener('sendMessage', this.handleSendMessage.bind(this));\n                        this.addEventListener('nudge', this.handleNudge.bind(this));\n                        this.addEventListener('open-popup', e => { e.stopPropagation(); this.openPopup(e.detail.type, e.detail.element); });\n                        this.addEventListener('toggle-mute', (e) => { if(this.mainApp) this.mainApp._isMuted = e.detail.muted; });\n                        this.shadowRoot.addEventListener('click', () => { if(this.activePopup) this.removePopup(); });\n                    }\n\n                    sendMessage(messagePayload) {\n                        const app = this.mainApp;\n                        messagePayload.sender = 'local';\n                        this.historyChat.addMessage(messagePayload);\n                        app.storeMessage(this.contactId, messagePayload);\n                        const textContent = messagePayload.type === 'text' ? messagePayload.content : messagePayload.type;\n                        app.triggerBotResponse(textContent, this.contactId);\n                    }\n\n                    handleSendMessage() {\n                        let text = this.chatInput?.value.trim();\n                        if (!text || !this.mainApp) return;\n                        if (text.length > 500) text = text.substring(0, 500) + "…（已截断）";\n                        const app = this.mainApp;\n                        const messagePayload = { senderId: app._currentUserInfo.id, senderName: app._currentUserInfo.name, type: 'text', content: text, style: this.fontStyle };\n                        this.sendMessage(messagePayload);\n                        this.chatInput.value = '';\n                        this.chatInput.focus();\n                        this.statusbar.updateTime();\n                        app.playSound('type.mp3');\n                    }\n\n                    handleNudge() {\n                        const now = Date.now();\n                        if (now - this.lastNudgeTime < this.nudgeCooldown) { this.historyChat.addMessage({ type: 'system', content: \`您刚刚发送了闪屏振动，请稍候。\` }); return; }\n                        this.lastNudgeTime = now;\n                        this.nudge();\n                        if (!this.mainApp) return;\n                        this.historyChat.addMessage({ type: 'system', content: '您发送了一个闪屏振动。' });\n                        this.mainApp.triggerBotResponse('nudge', this.contactId);\n                    }\n\n                    openPopup(type, element) {\n                        if(this.activePopup === type) { this.removePopup(); return; }\n                        this.removePopup();\n                        this.activePopup = type;\n                        const popup = document.createElement('div'); popup.className = 'popup'; const btnRect = element.getBoundingClientRect(); const contRect = this.shadowRoot.querySelector('.container').getBoundingClientRect(); popup.style.left = \`\${btnRect.left - contRect.left}px\`; popup.style.top = \`\${btnRect.bottom - contRect.top}px\`; if (type === 'font') { popup.innerHTML = \`<button class="font-style-btn" data-style="bold" style="font-weight:bold;">B</button><button class="font-style-btn" data-style="italic" style="font-style:italic;">I</button><button class="font-style-btn" data-style="underline" style="text-decoration:underline;">U</button>\`; popup.querySelectorAll('button').forEach(btn => { if (this.fontStyle[btn.dataset.style]) btn.classList.add('active'); btn.onclick = (e) => { e.stopPropagation(); this.fontStyle[btn.dataset.style] = !this.fontStyle[btn.dataset.style]; this.chatInputComponent.updateInputStyle(this.fontStyle); btn.classList.toggle('active'); }; }); } else { popup.classList.add('emoticon-picker'); if (type === 'emoticon') { Object.entries(window.emoticonMap).forEach(([shortcut, data]) => { const img = document.createElement('img'); img.src = \`\${assetPath}emoticons/\${data.file}\`; img.title = shortcut; img.onclick = (e) => { e.stopPropagation(); this.chatInput.value += \` \${shortcut} \`; this.chatInput.focus(); this.removePopup(); }; popup.appendChild(img); }); } else if (type === 'wink') { ['heart', 'laugh', 'break', 'lips', 'knock', 'peek', 'smile', 'water'].forEach(name => { const img = document.createElement('img'); img.src = \`\${assetPath}winks/\${name}.gif\`; img.onclick = (e) => { e.stopPropagation(); this.sendWink(\`\${assetPath}winks/\${name}.gif\`); this.removePopup(); }; popup.appendChild(img); }); } }\n                        this.shadowRoot.querySelector('.container').appendChild(popup);\n                        popup.addEventListener('click', e => e.stopPropagation());\n                    }\n\n                    removePopup() { this.shadowRoot.querySelector('.popup')?.remove(); this.activePopup = null; }\n                    sendWink(src) { if (!this.mainApp) return; const app = this.mainApp; const winkPayload = { senderId: app._currentUserInfo.id, senderName: app._currentUserInfo.name, type: 'wink', content: src }; this.sendMessage(winkPayload); this.statusbar.updateTime(); }\n                    nudge() { if(this.mainApp && !this.mainApp._isMuted) nudgeSound.play(); const windowElement = this.closest('app'); if (windowElement) { windowElement.animate([ { transform: 'translate(0, 0)' }, { transform: 'translate(-8px, -8px)' }, { transform: 'translate(8px, 8px)' }, { transform: 'translate(-8px, 8px)' }, { transform: 'translate(8px, -8px)' }, { transform: 'translate(0, 0)' } ], { duration: 300, iterations: 3, easing: 'ease-in-out' }); } }\n\n                    async setContact(contact) {\n                        this.contactId = contact.id;\n                        const comps = await this.waitForComponents();\n                        this.updateContactHeader(contact);\n                        comps.hist.shadowRoot.querySelector('.history').innerHTML = '';\n                        const msgs = this.mainApp._messageStore[this.contactId] || [];\n                        msgs.forEach(m => this.receiveMessage(m));\n                        comps.hist.scrollToBottom();\n                    }\n                    \n                    updateContactHeader(contact) {\n                        const remoteUser = this.shadowRoot.querySelector('msn-messenger-remote-user');\n                        if (remoteUser) {\n                           remoteUser.setAttribute('contact-name', contact.name);\n                           remoteUser.setAttribute('avatar', contact.avatar);\n                        }\n                    }\n\n                    receiveMessage(message) {\n                        if (!this.historyChat) return;\n                        if(message.type === 'nudge') {\n                            this.nudge();\n                            const sysMsg = { type: 'system', content: \`\${message.senderName} 向您发送了一个闪屏振动!\` };\n                            this.historyChat.addMessage(sysMsg);\n                        } else {\n                            this.historyChat.addMessage(message);\n                        }\n                    }\n\n                    render() { const myAvatar = this.getAttribute('my-avatar') || 'chess'; this.shadowRoot.innerHTML = \`<style>\${MSNMessengerWindow.styles}</style><div class="container"><div class="iframe-blocker"></div><msn-messenger-toolbar></msn-messenger-toolbar><msn-messenger-remote-user></msn-messenger-remote-user><msn-messenger-local-user avatar="\${myAvatar}"></msn-messenger-local-user><msn-messenger-statusbar></msn-messenger-statusbar><div class="border-window"></div></div>\`; }\n                }\n                customElements.define('msn-messenger-window', MSNMessengerWindow);`,
                    o = document.createElement("script");
                window.emoticonMap = a, o.textContent = i, r.appendChild(o)
            }
            await customElements.whenDefined("msn-messenger-window");
            const l = r.querySelector("msn-messenger-window");
            l && (l.mainApp = o, l.setAttribute("my-user-name", this._currentUserInfo.name), l.setAttribute("my-avatar", this._currentUserInfo.avatar))
        }
    };
})();
