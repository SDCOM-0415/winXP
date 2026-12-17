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
        builtinActions.set(id, run);
        for (const key of legacyKeys) builtinActions.set(key, run);
    }
    async function startApp(id, options) {
        const app = await window.apps.load(id);
        if (app) await app.start(options);
    }
    const shortcutApps = [
        "appwiz", "calc", "cmd", "desk", "fakeformat", "freecell", "genius", "gonnacry",
        "hearts", "help", "hotdog", "iexplore", "logonprompt", "migwiz", "msnmsgr",
        "mspaint", "notepad", "ntbackup", "outlook", "pinball", "regedit", "repl",
        "sndrec32", "sndvol32", "sol", "spider", "systemprops", "taskmgr", "tbd",
        "userprops", "winmine", "winver", "wmp", "wordpad", "xptour"
    ];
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
        const run = builtinActions.get(action);
        if (!run) throw new Error("不支持此快捷方式操作。");
        await run();
    }

    window.apps = {
        runBuiltinAction,
        _loadedApps: {},
        manifestCache: null,
        setup: function() {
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
            // 虚拟磁盘只提供数据，不能充当脚本或模块来源。
            if (/^[A-Za-z]:\//.test(appNameOrPath)) {
                try {
                    if (!/\.(exe|cpl)$/i.test(appNameOrPath)) throw new Error();
                    const data = await dm.readFile(appNameOrPath);
                    if (typeof data !== "string") throw new Error();
                    await runBuiltinAction(JSON.parse(data)?.action);
                } catch {
                    dialogHandler.spawnDialog({
                        icon: "error",
                        title: "无法启动应用程序",
                        text: "此文件不是有效的内置应用程序。"
                    });
                }
                return null;
            }
            const appNameKey = appNameOrPath;
            if (!/^[a-z][a-z0-9]*$/i.test(appNameKey)) {
                dialogHandler.spawnDialog({ icon: "error", title: "无法启动应用程序", text: "应用程序名称无效。" });
                return null;
            }
            if (await checkAndPromptUpdate(appNameKey)) return null;
            document.body.style.cursor = "url('/res/ui/cursors/background.png') 0 0, url('/res/ui/cursors/background.cur'), progress";
            if (Object.hasOwn(apps._loadedApps, appNameKey)) {
                await new Promise(a => setTimeout(a, 0));
                const a = apps._loadedApps[appNameKey],
                    e = wm._desktop ? wm._desktop.querySelector(`app.${appNameKey}, app[data-app-name="${appNameKey}"]`) : null;
                return "true" != localStorage.getItem("noSingleInstanceLimit") && apps.singleInstance.includes(appNameKey) && e ? (wm.focusWindow(e.id), appOptions && "function" == typeof a.handleNewData && await a.handleNewData(appOptions), document.body.style.cursor = "", null) : (appOptions && "function" == typeof a.handleNewData && (await a.handleNewData(appOptions), e && wm.focusWindow(e.id)), document.body.style.cursor = "", a)
            }
            await new Promise(a => setTimeout(a, 80 * Math.random() + 80));
            let promise = new Promise(resolveOuter => {
                const originalRegisterApp = window.registerApp;
                window.registerApp = function(a) {
                        a.setup().then(e => {
                            apps._loadedApps[appNameKey] = a, window.registerApp = originalRegisterApp, window.registerApp || delete window.registerApp, "string" != typeof appNameOrPath || ["msoobe", "template", "tbd", "winver", "repl"].includes(appNameOrPath) || localStorage.setItem(`launchedApp_${appNameOrPath}`, "true"), resolveOuter(a)
                        }).catch(a => {
                            window.registerApp = originalRegisterApp, window.registerApp || delete window.registerApp, resolveOuter(null)
                        })
                    };
                {
                    const a = `./apps/${appNameOrPath}.js?v=3.2.33`;
                    let attempt = 0;
                    const tryImport = () => {
                        import (attempt ? `${a}&retry=${attempt}` : a).then(a => {}).catch(a => {
                            if (attempt < 2) return attempt++, void setTimeout(tryImport, 2000 * attempt);
                            window.registerApp = originalRegisterApp, window.registerApp || delete window.registerApp, dialogHandler.spawnDialog({
                                icon: "error",
                                text: `${appNameOrPath}.exe 不是有效的 Win32 应用程序，或者找不到该文件。`,
                                title: `${appNameOrPath}.exe`
                            }), resolveOuter(null)
                        })
                    };
                    tryImport()
                }
            });
            const loadedApp = await promise;
            if (loadedApp && "string" == typeof appNameKey && !appNameKey.includes("/")) {
                const a = appNameKey.split("/").pop().replace(/\.js$/i, "").replace(/\.exe$/i, ""),
                    e = document.querySelector(`app[data-app-name="${a}"]`) || document.querySelector(`app.${a}`);
                e && !e.dataset.appName && (e.dataset.appName = a)
            }
            return document.body.style.cursor = "", loadedApp
        },
        defaultAction: {
            accessprops: null,
            calc: null,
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
            wmp: "apps.load('wmp').then(app => { if(app && app.start) app.start() })",
            wmplayer: "apps.load('wmp').then(app => { if(app && app.start) app.start() })",
            "appwiz.cpl": "apps.load('appwiz').then(app => { if(app && app.start) app.start() })",
            
            
            ntbackup: "apps.load('ntbackup').then(app => { if(app) app.start(); })",
            migwiz: "apps.load('migwiz').then(app => { if(app) app.start(); })"
        },
        singleInstance: ["accessprops", "desk", "mouseprops", "soundprops", "displayprops", "folderopt", "startprops", "sndvol32", "wmp", "taskmgr", "regedit", "appwiz", "webappinstaller-disabled"]
    }
})();