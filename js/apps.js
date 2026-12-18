(function() {
    async function checkAndPromptUpdate(a) {
        if (!window.shell || !window.dialogHandler) return !1;
        if ("true" !== localStorage.getItem(`installedApp_${a}`)) return !1;
        const e = localStorage.getItem(`installedAppVersion_${a}`);
        if (!e) return !1;
        if (!window.apps.manifestCache) return !1;
        try {
            const p = window.apps.manifestCache.find(e => e.id === a);
            if (p && p.version > e) return new Promise(e => {
                window.dialogHandler.spawnDialog({
                    icon: "info",
                    title: "需要更新",
                    text: `<b>${p.displayName}</b> 的新版本已可用，必须安装后才能继续。`,
                    buttons: [
                        ["立即更新", async t => {
                            const n = t.target.closest("app").id;
                            window.wm.closeWindow(n), window.shell.handleAppStoreInstallRequest({
                                appData: p,
                                appNameInternal: a,
                                isUpdate: !0
                            }), e(!0)
                        }],
                        ["取消", a => {
                            const p = a.target.closest("app").id;
                            window.wm.closeWindow(p), e(!0)
                        }]
                    ]
                })
            })
        } catch (a) {}
        return !1
    }
    // 新快捷方式只存动作 ID。旧存档的操作文本仅用作完整匹配的键，
    // 应用名、参数和调用方式均由本站定义，不解析或执行文件中的脚本。
    const builtinActions = new Map();
    function defineAction(id, run, ...legacyKeys) {
        const action = { run, appId: id.startsWith("app:") ? id.slice(4) : null };
        builtinActions.set(id, action);
        for (const key of legacyKeys) builtinActions.set(key, action);
    }
    async function startApp(id, options) {
        const app = await window.apps.load(id);
        if (app) await app.start(options);
    }
    const shortcutApps = [
        "appwiz", "calc", "charmap", "cleanmgr", "cmd", "desk", "dfrg", "fakeformat", "freecell", "genius", "gonnacry",
        "hearts", "help", "hotdog", "iexplore", "logonprompt", "migwiz", "msnmsgr",
        "mspaint", "notepad", "ntbackup", "outlook", "pinball", "regedit", "repl",
        "sndrec32", "sndvol32", "sol", "spider", "systemprops", "taskmgr", "tbd",
        "userprops", "winmine", "winver", "wmp", "wordpad", "xptour"
    ];
    // “运行”不能靠请求一个不存在的模块来判断命令是否有效。
    // 其余内置窗口可直接启动，但不因此开放为磁盘快捷方式动作。
    const bundledApps = new Set([
        ...shortcutApps, "bsod", "control", "folderopt", "imgviewer", "mouseprops",
        "msoobe", "netprops", "powerprops", "run", "soundprops", "startprops", "timedate"
    ]);
    bundledApps.delete("logonprompt"); // 旧快捷方式名称，当前版本没有对应模块。
    for (const id of shortcutApps) {
        const load = `apps.load('${id}')`;
        defineAction(`app:${id}`, () => startApp(id),
            `${load}.then(app => app.start())`,
            `${load}.then(app => app.start());`,
            `${load}.then(app => app.start({contents: ' '}))`,
            `${load}.then(app => { if(app) app.start({}); })`,
            `${load}.then((app) => {if(app) app.start()});`);
    }
    const catalog = "https://web.archive.org/web/20020601221159/http://microsoft.com/windows/catalog/Catalogshell/shell.asp?page=1&pgn=about&subid=22";
    defineAction("windows:catalog", () => startApp("iexplore", { contents: catalog }),
        `apps.load('iexplore').then(app => { if (app?.start) app.start({ contents: \`${catalog}\` }); });`);
    defineAction("windows:update", () => startApp("help", { page: "updates" }),
        "apps.load('help').then(app => { if (app && app.start) app.start({ page: 'updates' }); })");
    defineAction("explorer:open", () => window.explorer.open(), "explorer.open()");
    defineAction("explorer:root", () => window.explorer.open("C:/"), 'window.explorer.open("C:/")');
    defineAction("themes:off", () => window.themehandler.unload(), "themehandler.unload()");
    defineAction("extras:picture", () => startApp("bsod", { file: "trojan.sys", message: "TOTALLY_UNSAFE_PICTURE" }),
        "apps.load('bsod').then(app => app.start({ file: 'trojan.sys', message: 'TOTALLY_UNSAFE_PICTURE' }))");

    async function runBuiltinAction(action) {
        const builtin = builtinActions.get(action);
        if (!builtin) throw new Error("不支持此快捷方式操作。");
        await builtin.run();
    }

    // 命令别名由“运行”、CMD 和 START 共用，不把来自输入框的字符串拼成脚本。
    const commandAliases = new Map([
        ["mmsys.cpl", "soundprops"],
        ["msmsgs", "msnmsgr"], ["msmsgs.exe", "msnmsgr"],
        ["msimn", "outlook"], ["msimn.exe", "outlook"]
    ]);
    const resolveCommand = name => commandAliases.get(name.toLowerCase()) || name;
    const loadingApps = new Map();
    let activeLoads = 0;

    const appUrl = id => `./apps/${id}.js?v=${window.CURRENT_APP_VERSION}`;
    const warmedApps = new Set();
    let hoverTimer;
    // 只预载准备启动的内置模块，不执行 setup、不记录“已使用”，也不提前挂载窗口或启动画面。
    function prepareStartApp(event) {
        if (wm.isStartMenuHidden()) return;
        const item = event.target.closest("startmenu li");
        if (item?.contains(event.relatedTarget)) return;
        clearTimeout(hoverTimer);
        if (!item || item.matches(".disabled, [aria-disabled=true]") || navigator.connection?.saveData) return;
        const id = item.dataset.launchAppId || item.dataset.appId || item.dataset.action?.replace(/^open-/, "");
        if (!bundledApps.has(id) || warmedApps.has(id) || loadingApps.has(id) || Object.hasOwn(window.apps._loadedApps, id)) return;
        // 浏览器共用 modulepreload 与 import 的模块映射；快速掠过菜单时不拉取沿途所有程序。
        hoverTimer = setTimeout(() => {
            if (wm.isStartMenuHidden() || !wm._startMenu.contains(item) || !item.matches(":hover, :focus-within") || loadingApps.has(id)) return;
            const link = document.createElement("link");
            if (!link.relList.supports?.("modulepreload")) return;
            link.rel = "modulepreload";
            link.href = new URL(appUrl(id), import.meta.url).href;
            link.onload = link.onerror = () => link.remove();
            warmedApps.add(id);
            document.head.append(link);
        }, 65);
    }

    async function initializeApp(id) {
        const url = appUrl(id);
        let module;
        for (let attempt = 0; ; attempt++) {
            try {
                module = await import(attempt ? `${url}&retry=${attempt}` : url);
                break;
            } catch (error) {
                if (attempt >= 2) throw error;
                await new Promise(resolve => setTimeout(resolve, 2000 * (attempt + 1)));
            }
        }
        const app = module.default;
        await app.setup();
        if (!["msoobe", "template", "tbd", "winver", "repl"].includes(id)) {
            localStorage.setItem(`launchedApp_${id}`, "true");
        }
        window.apps._loadedApps[id] = app;
        return app;
    }

    function warmWordpad() {
        // 只有用户首次启动写字板时，才利用加载系统模块和 iframe 的两段等待时间。
        // 普通请求交给现有 SW 缓存；预取失败不影响编辑器随后自行加载、报告错误或重试。
        if (!navigator.serviceWorker?.controller || !navigator.onLine || navigator.connection?.saveData) return;
        // 内嵌编辑区的两张样式表常被浏览器串行、低优先级地加载，和核心资源一起并行。
        for (const path of ["tinymce.min.js", "themes/silver/theme.min.js", "skins/ui/oxide/skin.min.css",
            "skins/ui/oxide/content.min.css", "skins/content/default/content.min.css"]) {
            fetch(`res/sites/tinymce/${path}?v=${window.CURRENT_APP_VERSION}`, {priority: "low"}).catch(() => {});
        }
    }

    async function loadApp(id, options) {
        // 首次加载按应用共享导入和初始化；出错后清除占位，允许重试。
        if (!loadingApps.has(id) && !Object.hasOwn(window.apps._loadedApps, id)) {
            const pending = initializeApp(id).catch(() => {
                xpAlert(`${id}.exe 不是有效的 Win32 应用程序，或者找不到该文件。`, `${id}.exe`, "error");
                return null;
            }).finally(() => loadingApps.delete(id));
            loadingApps.set(id, pending);
            if (id === "wordpad") warmWordpad();
            return pending;
        }
        const app = await (loadingApps.get(id) || window.apps._loadedApps[id]);
        if (!app) return null;
        // 首个调用者在 load 返回后才创建窗口。让同批后续请求也能复用单实例。
        await new Promise(resolve => setTimeout(resolve, 0));
        const existing = wm._desktop?.querySelector(`app.${id}, app[data-app-name="${id}"]`);
        const single = existing && window.apps.singleInstance.includes(id)
            && localStorage.getItem("noSingleInstanceLimit") !== "true";
        if (single) wm.focusWindow(existing.id);
        if (options && typeof app.handleNewData === "function") {
            await app.handleNewData(options);
            if (!single && existing) wm.focusWindow(existing.id);
        }
        return single ? null : app;
    }

    window.apps = {
        runBuiltinAction,
        hasAppModule: id => typeof id === "string" && bundledApps.has(resolveCommand(id)),
        _loadedApps: {},
        manifestCache: null,
        shortcutId: action => builtinActions.get(action)?.appId,
        setup: function() {
            document.addEventListener("pointerover", prepareStartApp);
            document.addEventListener("focusin", prepareStartApp);
            this.updateManifest()
        },
        updateManifest: async function() {
            if (!navigator.onLine) return null;
            try {
                const a = new Date,
                    e = `${a.getFullYear()}${String(a.getMonth()+1).padStart(2,"0")}${String(a.getDate()).padStart(2,"0")}`,
                    p = null;
                if (p.ok) return this.manifestCache = await p.json(), this.manifestCache
            } catch (a) {}
            return null
        },
        load: async function(appNameOrPath, appOptions = null) {
            if (typeof appNameOrPath !== "string") return null;
            appNameOrPath = resolveCommand(appNameOrPath);
            // CMD、START 和“运行”使用相同的系统工具模块名。
            if (/^(?:winver|charmap|cleanmgr|dfrg)(?:\.exe)?$/i.test(appNameOrPath)) {
                appNameOrPath = appNameOrPath.toLowerCase().replace(/\.exe$/, "");
            } else if (/^dfrg\.msc$/i.test(appNameOrPath)) appNameOrPath = "dfrg";
            // 虚拟磁盘只提供数据，不能充当脚本或模块来源。
            if (/^[A-Za-z]:\//.test(appNameOrPath)) {
                try {
                    if (!/\.(exe|cpl)$/i.test(appNameOrPath)) throw new Error();
                    const data = await dm.readFile(appNameOrPath);
                    if (typeof data !== "string") throw new Error();
                    await runBuiltinAction(JSON.parse(data)?.action);
                } catch {
                    if (typeof appOptions?.onInvalidPath === "function") appOptions.onInvalidPath();
                    else xpAlert("此文件不是有效的内置应用程序。", "无法启动应用程序", "error");
                }
                return null;
            }
            if (!/^[a-z][a-z0-9]*$/i.test(appNameOrPath)) {
                xpAlert("应用程序名称无效。", "无法启动应用程序", "error");
                return null;
            }
            if (await checkAndPromptUpdate(appNameOrPath)) return null;
            activeLoads++;
            document.body.style.cursor = "url('/res/ui/cursors/background.png') 0 0, url('/res/ui/cursors/background.cur'), progress";
            try {
                return await loadApp(appNameOrPath, appOptions);
            } finally {
                if (--activeLoads === 0) document.body.style.cursor = "";
            }
        },
        defaultAction: {
            ...Object.fromEntries([...commandAliases.keys()].map(alias => [alias, null])),
            accessprops: null,
            calc: null,
            charmap: null,
            "charmap.exe": null,
            cleanmgr: null,
            "cleanmgr.exe": null,
            dfrg: null,
            "dfrg.msc": null,
            cmd: "apps.load('cmd').then(app => { if(app && app.start) app.start() })",
            console: null,
            control: null,
            "mouse.cpl": "apps.load('mouseprops').then(app => { if(app && app.start) app.start() })",
            "desk.cpl": "apps.load('desk').then(app => { if(app && app.start) app.start() })",
            soundprops: "apps.load('soundprops').then(app => { if(app && app.start) app.start() })",
            "nusrmgr.cpl": "apps.load('userprops').then(app => { if(app && app.start) app.start() })",
            displayprops: null,
            explorer: "window.explorer.open()",
            folderopt: null,
            help: null,
            iexplore: null,
            imgviewer: "return false",
            logonprompt: "return false",
            minesweeper: "apps.load('winmine').then(app => { if(app && app.start) app.start() })",
            mspaint: null,
            notepad: "apps.load('notepad').then(app => { if(app && app.start) app.start({contents: ''}) });",
            pinball: null,
            regedit: null,
            run: null,
            sndvol32: null,
            sol: null,
            hearts: "apps.load('hearts').then(app => { if(app && app.start) app.start() })",
            mshearts: "apps.load('hearts').then(app => { if(app && app.start) app.start() })",
            freecell: "apps.load('freecell').then(app => { if(app && app.start) app.start() })",
            spider: "apps.load('spider').then(app => { if(app && app.start) app.start() })",
            startprops: null,
            taskmgr: null,
            winmine: null,
            winver: null,
            "winver.exe": null,
            wmp: "apps.load('wmp').then(app => { if(app && app.start) app.start() })",
            wmplayer: "apps.load('wmp').then(app => { if(app && app.start) app.start() })",
            "appwiz.cpl": "apps.load('appwiz').then(app => { if(app && app.start) app.start() })",
            
            
            ntbackup: "apps.load('ntbackup').then(app => { if(app) app.start(); })",
            migwiz: "apps.load('migwiz').then(app => { if(app) app.start(); })"
        },
        singleInstance: ["accessprops", "cleanmgr", "desk", "mouseprops", "soundprops", "displayprops", "folderopt", "startprops", "sndvol32", "wmp", "taskmgr", "regedit", "appwiz", "webappinstaller-disabled"]
    }
})();