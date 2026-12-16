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
    window.apps = {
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
            let appNameKey;
            document.body.style.cursor = "url('/res/ui/cursors/background.png') 0 0, url('/res/ui/cursors/background.cur'), progress";
            let isVFSJsPath = !1,
                originalPathForMessages = appNameOrPath,
                isStoreAppLaunch = !1;
            const isVFSPathRegex = /^[A-Za-z]:\//;
            if (!("string" != typeof appNameOrPath || appNameOrPath.includes("/") || appNameOrPath.includes(":") || appNameOrPath.toLowerCase().endsWith(".exe") || appNameOrPath.toLowerCase().endsWith(".js") || window.apps.defaultAction.hasOwnProperty(appNameOrPath.toLowerCase()))) {
                let a = null;
                for (let e = 0; e < localStorage.length; e++) {
                    const p = localStorage.key(e);
                    if (p.startsWith("installedApp_DisplayName_")) {
                        const e = localStorage.getItem(p);
                        if (e && e.toLowerCase() === appNameOrPath.toLowerCase()) {
                            a = p.substring(25);
                            break
                        }
                    }
                }
                if (a) {
                    const e = localStorage.getItem(`installedApp_DisplayName_${a}`);
                    appNameOrPath = `C:/Program Files/${e}/${e}.exe`, isStoreAppLaunch = !0
                }
            }
            "string" == typeof appNameOrPath && isVFSPathRegex.test(appNameOrPath) ? appNameOrPath.toLowerCase().endsWith(".js") ? (isVFSJsPath = !0, appNameKey = appNameOrPath) : (appNameKey = appNameOrPath, isVFSJsPath = !1) : appNameKey = appNameOrPath;
            let internalIdForUpdateCheck = null;
            if ("string" != typeof appNameKey || appNameKey.includes("/") || appNameKey.includes(":")) {
                if ("string" == typeof appNameKey && appNameKey.startsWith("C:/Program Files/")) {
                    const a = appNameKey.split("/");
                    if (a.length >= 3) {
                        const e = a[2];
                        for (let a = 0; a < localStorage.length; a++) {
                            const p = localStorage.key(a);
                            if (p.startsWith("installedApp_DisplayName_")) {
                                const a = localStorage.getItem(p);
                                if (a === e) {
                                    internalIdForUpdateCheck = p.replace("installedApp_DisplayName_", "");
                                    break
                                }
                            }
                        }
                    }
                }
            } else internalIdForUpdateCheck = appNameKey;
            if (internalIdForUpdateCheck) {
                const a = await checkAndPromptUpdate(internalIdForUpdateCheck);
                if (a) return document.body.style.cursor = "", null
            }
            if (!(isVFSJsPath || "string" != typeof appNameKey || appNameKey.toLowerCase().endsWith(".exe") || appNameKey.toLowerCase().endsWith(".js") || isStoreAppLaunch) && appNameKey in apps._loadedApps) {
                await new Promise(a => setTimeout(a, 0));
                const a = apps._loadedApps[appNameKey],
                    e = wm._desktop ? wm._desktop.querySelector(`app.${appNameKey}, app[data-app-name="${appNameKey}"]`) : null;
                return "true" != localStorage.getItem("noSingleInstanceLimit") && apps.singleInstance.includes(appNameKey) && e ? (wm.focusWindow(e.id), appOptions && "function" == typeof a.handleNewData && await a.handleNewData(appOptions), document.body.style.cursor = "", null) : (appOptions && "function" == typeof a.handleNewData && (await a.handleNewData(appOptions), e && wm.focusWindow(e.id)), document.body.style.cursor = "", a)
            }
            await new Promise(a => setTimeout(a, 80 * Math.random() + 80));
            let promise = new Promise(resolveOuter => {
                const originalRegisterApp = window.registerApp;
                if (window.registerApp = function(a) {
                        a.setup().then(e => {
                            isVFSJsPath || "string" != typeof appNameKey || appNameKey.toLowerCase().endsWith(".exe") || appNameKey.toLowerCase().endsWith(".js") || "string" != typeof appNameKey || appNameKey.includes("/") || (apps._loadedApps[appNameKey] = a), window.registerApp = originalRegisterApp, window.registerApp || delete window.registerApp, "string" != typeof appNameOrPath || ["msoobe", "template", "tbd", "winver", "repl"].includes(appNameOrPath) || localStorage.setItem(`launchedApp_${appNameOrPath}`, "true"), resolveOuter(a)
                        }).catch(a => {
                            window.registerApp = originalRegisterApp, window.registerApp || delete window.registerApp, resolveOuter(null)
                        })
                    }, isVFSPathRegex.test(appNameOrPath) && appNameOrPath.toLowerCase().endsWith(".exe")) dm.readFile(appNameOrPath).then(async fileContent => {
                    if ("string" != typeof fileContent || "" === fileContent.trim()) return window.registerApp = originalRegisterApp, window._tempAppOptions && delete window._tempAppOptions, void resolveOuter(null);
                    if ("string" == typeof fileContent) try {
                        const parsedJsonAction = JSON.parse(fileContent);
                        if (!parsedJsonAction || !parsedJsonAction.action) throw new Error("VFS .exe 内容不是有效的 JSON 操作。");
                        window._tempAppOptions = { ...appOptions || {}
                        }, parsedJsonAction.windowSettings && !window._tempAppOptions.windowSettings && (window._tempAppOptions.windowSettings = parsedJsonAction.windowSettings), eval(parsedJsonAction.action)
                    } catch (a) {
                        window.registerApp = originalRegisterApp, window.registerApp || delete window.registerApp, window._tempAppOptions && delete window._tempAppOptions, dialogHandler.spawnDialog({
                            icon: "error",
                            text: `${dm.basename(appNameOrPath)} 已损坏或无效。${a.message}`,
                            title: dm.basename(appNameOrPath)
                        }), resolveOuter(null)
                    } else window.registerApp = originalRegisterApp, window.registerApp || delete window.registerApp, window._tempAppOptions && delete window._tempAppOptions, dialogHandler.spawnDialog({
                        icon: "error",
                        text: `${dm.basename(appNameOrPath)} 为空。`,
                        title: dm.basename(appNameOrPath)
                    }), resolveOuter(null)
                }).catch(a => {
                    window.registerApp = originalRegisterApp, window.registerApp || delete window.registerApp, window._tempAppOptions && delete window._tempAppOptions, dialogHandler.spawnDialog({
                        icon: "error",
                        text: `无法访问应用程序 ${dm.basename(appNameOrPath)}。${a.message}`,
                        title: dm.basename(appNameOrPath)
                    }), resolveOuter(null)
                });
                else if (isVFSJsPath) dm.readFile(appNameOrPath).then(async a => {
                    if ("string" == typeof a) {
                        const e = new Blob([a], {
                                type: "text/javascript"
                            }),
                            p = URL.createObjectURL(e);
                        import (p).catch(a => {
                            window.registerApp = originalRegisterApp, window.registerApp || delete window.registerApp, dialogHandler.spawnDialog({
                                icon: "error",
                                text: `${dm.basename(appNameOrPath)} 中出现错误。${a.message}`,
                                title: dm.basename(appNameOrPath)
                            }), resolveOuter(null)
                        }).finally(() => URL.revokeObjectURL(p))
                    } else window.registerApp = originalRegisterApp, window.registerApp || delete window.registerApp, dialogHandler.spawnDialog({
                        icon: "error",
                        text: `${dm.basename(appNameOrPath)} 的内容无效。`,
                        title: dm.basename(appNameOrPath)
                    }), resolveOuter(null)
                }).catch(a => {
                    window.registerApp = originalRegisterApp, window.registerApp || delete window.registerApp, dialogHandler.spawnDialog({
                        icon: "error",
                        text: `无法访问文件 ${dm.basename(appNameOrPath)}。${a.message}`,
                        title: dm.basename(appNameOrPath)
                    }), resolveOuter(null)
                });
                else if ("string" == typeof appNameOrPath) {
                    const a = `./apps/${appNameOrPath}.js?v=3.2.33`;
                    let attempt = 0;
                    const tryImport = () => {
                        import (attempt ? `${a}&retry=${attempt}` : a).then(a => {}).catch(a => {
                            if (attempt < 2) return attempt++, void setTimeout(tryImport, 2000 * attempt);
                            window.registerApp = originalRegisterApp, window.registerApp || delete window.registerApp, dialogHandler.spawnDialog({
                                icon: "error",
                                text: `${originalPathForMessages}.exe 不是有效的 Win32 应用程序，或者找不到该文件。`,
                                title: `${originalPathForMessages}.exe`
                            }), resolveOuter(null)
                        })
                    };
                    tryImport()
                } else window.registerApp = originalRegisterApp, window.registerApp || delete window.registerApp, resolveOuter(null)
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