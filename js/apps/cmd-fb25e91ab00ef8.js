export default (function() {
    const cmdTemplate = '\n        <appcontentholder>\n            <div class="cmd-main cmd-bg-0 cmd-fg-7">\n                <div class="cmd-backlog">\n                </div>\n            </div>\n        </appcontentholder>\n    ',
        cmdCss = "\n        @font-face {\n            font-family: vga8x14;\n            src: url('res/fonts/Web437_IBM_VGA_8x14.woff');\n        }\n        .cmd-main {\n            font-family: vga8x14, \"IBM VGA 8x14\", Fixedsys, SimSun, Monaco, monospace;\n            font-size: 14px;\n            line-height: 14px;\n            letter-spacing: 0;\n            height: 100%;\n            overflow-x: hidden;\n            overflow-y: scroll;\n        }\n        .cmd-line {\n            min-height: 14px;\n            white-space: pre-wrap;\n            word-break: normal;\n            overflow-wrap: break-word;\n        }\n        .cmd-editor {\n            display: inline-block;\n            outline: 0px transparent;\n            user-select: text;\n            -webkit-user-select: text;\n            min-width: 1px;\n        }\n        .cmd-fg-0 { color: #000000; } .cmd-fg-1 { color: #000080; }\n        .cmd-fg-2 { color: #008000; } .cmd-fg-3 { color: #008080; }\n        .cmd-fg-4 { color: #800000; } .cmd-fg-5 { color: #800080; }\n        .cmd-fg-6 { color: #808000; } .cmd-fg-7 { color: #c0c0c0; }\n        .cmd-fg-8 { color: #808080; } .cmd-fg-9 { color: #0000ff; }\n        .cmd-fg-a { color: #00ff00; } .cmd-fg-b { color: #00ffff; }\n        .cmd-fg-c { color: #ff0000; } .cmd-fg-d { color: #ff00ff; }\n        .cmd-fg-e { color: #ffff00; } .cmd-fg-f { color: #ffffff; }\n        .cmd-bg-0 { background-color: #000000; } .cmd-bg-1 { background-color: #000080; }\n        .cmd-bg-2 { background-color: #008000; } .cmd-bg-3 { background-color: #008080; }\n        .cmd-bg-4 { background-color: #800000; } .cmd-bg-5 { background-color: #800080; }\n        .cmd-bg-6 { background-color: #800000; } .cmd-bg-7 { background-color: #c0c0c0; }\n        .cmd-bg-8 { background-color: #808080; } .cmd-bg-9 { background-color: #0000ff; }\n        .cmd-bg-a { background-color: #00ff00; } .cmd-bg-b { background-color: #00ffff; }\n        .cmd-bg-c { background-color: #ff0000; } .cmd-bg-d { background-color: #ff00ff; }\n        .cmd-bg-e { background-color: #ffff00; } .cmd-bg-f { background-color: #ffffff; }\n    ",
        VERSION_STR = "Microsoft Windows XP [版本 5.1.2600]",
        COPYRIGHT_STR = "(C) 版权所有 1985-2001 Microsoft Corp.",
        initializeCmdState = (t, e) => {
            const i = shell._currentUser || "Administrator",
                n = {
                    hWnd: e,
                    currentPath: `C:/Documents and Settings/${i}`,
                    backlogElement: t.querySelector(".cmd-backlog"),
                    mainElement: t.querySelector(".cmd-main"),
                    editorElement: null,
                    envVars: {
                        PROMPT: "$P$G",
                        PATH: "C:/WINDOWS/system32;C:/WINDOWS;",
                        TEMP: "C:/WINDOWS/Temp",
                        TMP: "C:/WINDOWS/Temp",
                        USERNAME: i,
                        USERPROFILE: `C:/Documents and Settings/${i}`,
                        SystemDrive: "C:",
                        SystemRoot: "C:/WINDOWS",
                        WINDIR: "C:/WINDOWS",
                        ComSpec: "C:/WINDOWS/system32/cmd.exe",
                        ERRORLEVEL: "0"
                    },
                    commandHistory: [],
                    historyIndex: -1,
                    isExecutingBat: !1,
                    batScriptLines: [],
                    batLabelMap: {},
                    batLinePointer: 0,
                    echoOn: !0,
                    currentColors: {
                        fg: "7",
                        bg: "0"
                    },
                    _eventListenersAttached: !1
                };
            return t._cmdState = n, n
        },
        getCmdState = t => {
            const e = wm._windows[t];
            return e ? e._cmdState : null
        },
        utils = {
            escapeHtml: t => ("string" != typeof t && (t = String(t)), t.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;")),
            clear: t => {
                t.backlogElement.innerHTML = "", utils.newLine(t, !1)
            },
            print: (t, e, i = !1) => {
                if (!t || !t.backlogElement) return;
                let n = t.backlogElement.lastElementChild;
                n || (n = utils.newLine(t, !1));
                const s = n.querySelector(".cmd-editor");
                s && n.removeChild(s);
                const o = (i ? e : utils.escapeHtml(e)).split("\n");
                o.forEach((e, i) => {
                    n.innerHTML += e, i < o.length - 1 && (n = utils.newLine(t, !1))
                }), s && n && n.appendChild(s), utils.scrollToBottom(t)
            },
            println: (t, e, i = !1) => {
                t && (null == e && (e = ""), utils.print(t, e, i), -1 === String(e).indexOf("\n") && utils.newLine(t))
            },
            newLine: (t, e = !0) => {
                if (!t || !t.backlogElement || !t.editorElement) return null;
                t.editorElement.parentElement && t.editorElement.parentElement.removeChild(t.editorElement);
                const i = document.createElement("div");
                return i.classList.add("cmd-line"), t.backlogElement.appendChild(i), i.appendChild(t.editorElement), e && utils.scrollToBottom(t), i
            },
            getPrompt: t => {
                let e = t.envVars.PROMPT || "$P$G";
                return e = e.replace(/\$P/gi, t.currentPath.replace(/\//g, "\\")), e = e.replace(/\$G/gi, ">"), e = e.replace(/\$T/gi, (new Date).toLocaleTimeString()), e = e.replace(/\$D/gi, (new Date).toLocaleDateString()), e = e.replace(/\$V/gi, VERSION_STR), e = e.replace(/\$N/gi, t.currentPath.split(":")[0]), e = e.replace(/\$Q/gi, "="), e = e.replace(/\$\$/gi, "$"), e = e.replace(/\$_/gi, "\n"), e
            },
            printPrompt: t => {
                if (t && t.editorElement && t.echoOn && !t.isExecutingBat) {
                    let e = t.editorElement.parentElement;
                    e && e.classList.contains("cmd-line") || (e = utils.newLine(t, !1)), e.insertBefore(document.createTextNode(utils.getPrompt(t)), t.editorElement), utils.scrollToBottom(t)
                }
            },
            scrollToBottom: t => {
                t && t.mainElement && (t.mainElement.scrollTop = t.mainElement.scrollHeight)
            },
            sleep: async t => new Promise(e => setTimeout(e, t)),
            resolvePath: (t, e) => {
                if (!e) return t.currentPath;
                const i = utils.expandEnvVars(t, e);
                if (/^[A-Za-z]:/.test(i.substring(0, 2))) try {
                    return dm._normalizeAndSplitPath(i).fullPath
                } catch {
                    return i
                }
                return dm.join(t.currentPath, i)
            },
            expandEnvVars: (t, e) => "string" != typeof e ? e : e.replace(/%([^%]+)%/gi, (e, i) => {
                const n = i.toUpperCase();
                return void 0 !== t.envVars[n] ? t.envVars[n] : e
            }),
            parseArgs: t => (t.match(/(?:[^\s"]+|"[^"]*")+/g) || []).map(t => t.replace(/"/g, ""))
        },
        builtins = {
            cd: async (t, e) => {
                const i = (e.trim().replace(/^"|"$/g, "") || "");
                if (!i || "." === i || "./" === i) return void utils.println(t, t.currentPath.replace(/\//g, "\\"));
                if (".." === i) {
                    const e = dm.dirname(t.currentPath);
                    return void(e !== t.currentPath && (t.currentPath = e))
                }
                const n = utils.resolvePath(t, i);
                try {
                    const e = await dm.open(n);
                    e && "folder" === e.type ? t.currentPath = e.id : e && "file" === e.type ? utils.println(t, "目录名称无效。") : utils.println(t, "系统找不到指定的路径。")
                } catch {
                    utils.println(t, "系统找不到指定的路径。")
                }
            },
            chdir: async (t, e) => builtins.cd(t, e),
            cls: async t => {
                // 只清屏, 不在此打印提示符: 交互路径 finally 与批处理结束处都会统一打印,
                // 这里再打一次会拼出 "C:\...>C:\...>" 双提示符。
                utils.clear(t)
            },
            color: async (t, e) => {
                const i = e.trim();
                if (!i) return t.mainElement.className = "cmd-main cmd-bg-0 cmd-fg-7", void(t.currentColors = {
                    bg: "0",
                    fg: "7"
                });
                if ("me surprised" === i.toLowerCase()) {
                    for (let e = 0; e < 16; e++) {
                        let i = Number(e).toString(16).toLowerCase(),
                            n = "";
                        for (let t = 0; t < 16; t++) {
                            let e = Number(t).toString(16).toLowerCase();
                            n += `<span class="cmd-bg-${e} cmd-fg-${i}"> ${e}${i} </span>`
                        }
                        utils.println(t, n, !0)
                    }
                    return
                }
                let n = t.currentColors.bg,
                    s = t.currentColors.fg;
                if (1 === i.length && /^[0-9a-f]$/i.test(i)) s = i.toLowerCase();
                else {
                    if (2 !== i.length || !/^[0-9a-f]{2}$/i.test(i)) return void utils.println(t, "指定的颜色属性无效。");
                    n = i[0].toLowerCase(), s = i[1].toLowerCase()
                }
                t.mainElement.className = `cmd-main cmd-bg-${n} cmd-fg-${s}`, t.currentColors = {
                    bg: n,
                    fg: s
                }
            },
            dir: async (t, e) => {
                const i = utils.parseArgs(e).filter(a => !a.startsWith("/"))[0] || "",
                    n = i ? utils.resolvePath(t, i) : t.currentPath;
                let s;
                try {
                    s = await dm.open(n)
                } catch {}
                if (!s) return void utils.println(t, "找不到文件");
                if ("file" === s.type) return utils.println(t, ` ${new Date(s.modifiedAt).toLocaleDateString()}  ${new Date(s.modifiedAt).toLocaleTimeString([],{hour:"2-digit",minute:"2-digit"})} ${s.content instanceof Blob?String(s.content.size).padStart(14):String(s.content?.length||0).padStart(14)} ${s.name}`), utils.println(t, `\n${String(1).padStart(8)} 个文件 ${String(s.content instanceof Blob?s.content.size:s.content?.length||0).padStart(12)} 字节`), void utils.println(t, `${String(0).padStart(8)} 个目录 ${String("2,147,483,648").padStart(12)} 可用字节`);
                utils.println(t, ` 驱动器 ${n.charAt(0)} 中的卷没有标签。`), utils.println(t, " 卷的序列号是 FAKE-BEEF"), utils.println(t, `\n ${n.replace(/\//g,"\\")} 的目录\n`);
                const o = await dm.list(n);
                let a = 0,
                    c = 0,
                    r = 0;
                [...o.filter(t => "folder" === t.type), ...o.filter(t => "file" === t.type)].forEach(e => {
                    const i = new Date(e.modifiedAt).toLocaleDateString(),
                        n = new Date(e.modifiedAt).toLocaleTimeString([], {
                            hour: "2-digit",
                            minute: "2-digit"
                        });
                    if ("folder" === e.type) utils.println(t, ` ${i}  ${n}    <DIR>        ${""===e.name?".":e.name}`), c++;
                    else {
                        const s = e.content instanceof Blob ? e.content.size : e.content ? (new TextEncoder).encode(e.content).length : 0;
                        utils.println(t, ` ${i}  ${n} ${String(s).padStart(14)} ${e.name}`), a++, r += s
                    }
                }), utils.println(t, `\n${String(a).padStart(8)} 个文件 ${String(r).padStart(12)} 字节`), utils.println(t, `${String(c).padStart(8)} 个目录 ${String("2,147,483,648").padStart(12)} 可用字节`)
            },
            echo: async (t, e) => {
                const i = utils.expandEnvVars(t, e);
                "off" === i.toLowerCase() ? t.echoOn = !1 : "on" === i.toLowerCase() ? t.echoOn = !0 : (t.echoOn || e.length > 0) && utils.println(t, i)
            },
            exit: async t => wm.closeWindow(t.hWnd),
            help: async (t, e) => {
                const i = (e || "").trim().toLowerCase();
                i && helpTopics[i] ? utils.println(t, helpTopics[i]) : i ? utils.println(t, "帮助实用程序不支持此命令。") : (utils.println(t, "有关某个命令的详细信息，请键入 HELP 命令名\n"), Object.keys(builtins).sort().forEach(e => {
                    const i = helpTopics[e] ? helpTopics[e].split("\n")[0] : `执行 ${e.toUpperCase()} 命令。`;
                    utils.println(t, ` ${e.toUpperCase().padEnd(12)} ${i}`)
                }))
            },
            md: async (t, e) => {
                const i = utils.parseArgs(e)[0];
                if (!i) return void utils.println(t, "命令语法不正确。");
                const n = utils.resolvePath(t, i);
                try {
                    await dm.mkdir(n), t.envVars.ERRORLEVEL = "0"
                } catch (e) {
                    utils.println(t, e.message.includes("already exists") ? `子目录或文件 ${dm.basename(n)} 已经存在。` : e.message), t.envVars.ERRORLEVEL = "1"
                }
            },
            mkdir: async (t, e) => builtins.md(t, e),
            rd: async (t, e) => {
                const i = utils.parseArgs(e)[0];
                if (!i) return void utils.println(t, "命令语法不正确。");
                const n = utils.resolvePath(t, i);
                try {
                    const e = await dm.open(n);
                    if (!e) return utils.println(t, "系统找不到指定的文件。"), void(t.envVars.ERRORLEVEL = "1");
                    if ("folder" !== e.type) return utils.println(t, "目录名称无效。"), void(t.envVars.ERRORLEVEL = "1");
                    if ((await dm.list(n)).length > 0) return utils.println(t, "目录不是空的。"), void(t.envVars.ERRORLEVEL = "1");
                    await dm.permanentDelete(n), t.envVars.ERRORLEVEL = "0"
                } catch (e) {
                    utils.println(t, `错误：${e.message}`), t.envVars.ERRORLEVEL = "1"
                }
            },
            rmdir: async (t, e) => builtins.rd(t, e),
            del: async (t, e) => {
                const i = utils.parseArgs(e)[0];
                if (!i) return void utils.println(t, "命令语法不正确。");
                const n = utils.resolvePath(t, i);
                try {
                    const e = await dm.open(n);
                    if (!e) return utils.println(t, `找不到 ${n.replace(/\//g,"\\")}`), void(t.envVars.ERRORLEVEL = "1");
                    if ("folder" === e.type) return utils.println(t, `${n.replace(/\//g,"\\")} 是目录。请使用 RMDIR。`), void(t.envVars.ERRORLEVEL = "1");
                    await dm.permanentDelete(n), t.envVars.ERRORLEVEL = "0"
                } catch (e) {
                    utils.println(t, `错误：${e.message}`), t.envVars.ERRORLEVEL = "1"
                }
            },
            erase: async (t, e) => builtins.del(t, e),
            rem: async () => {},
            start: async (state, argsInput) => {
                const args = utils.parseArgs(argsInput);
                if (0 === args.length) return void utils.println(state, "未指定应用程序。");
                let appToRun = args[0];
                const appParams = args.slice(1).join(" ");
                if (window.apps.defaultAction.hasOwnProperty(appToRun.toLowerCase())) {
                    const action = window.apps.defaultAction[appToRun.toLowerCase()];
                    if (action) try {
                        eval(action)
                    } catch (t) {
                        utils.println(state, `执行“${appToRun}”时出错：${t.message}`)
                    } else apps.load(appToRun, {
                        arguments: appParams
                    }).then(t => {
                        t && "function" == typeof t.start && t.start({
                            arguments: appParams
                        })
                    })
                } else if (appToRun.toLowerCase().endsWith(".exe") || appToRun.toLowerCase().endsWith(".com")) {
                    const t = appToRun.replace(/\.(exe|com)$/i, ""),
                        e = utils.resolvePath(state, appToRun);
                    apps.load(t, {
                        filePath: e,
                        arguments: appParams
                    }).then(t => {
                        t && "function" == typeof t.start && t.start({
                            filePath: e,
                            arguments: appParams
                        })
                    })
                } else {
                    const t = utils.resolvePath(state, appToRun),
                        e = await dm.open(t);
                    if (e && "file" === e.type) {
                        const i = e.name.split(".").pop().toLowerCase();
                        window.explorer && window.explorer.handlers[i] ? window.explorer.handlers[i](t) : utils.println(state, `“${appToRun}”不是可识别的命令。`)
                    } else utils.println(state, `“${appToRun}”不是可识别的命令。`)
                }
                state.envVars.ERRORLEVEL = "0"
            },
            title: async (t, e) => {
                const i = e || "C:\\WINDOWS\\System32\\cmd.exe";
                wm.setCaption(t.hWnd, i)
            },
            type: async (t, e) => {
                const i = utils.parseArgs(e)[0];
                if (!i) return void utils.println(t, "命令语法不正确。");
                const n = utils.resolvePath(t, i);
                try {
                    const e = await dm.open(n);
                    if (!e) return void utils.println(t, "系统找不到指定的文件。");
                    if ("folder" === e.type) return void utils.println(t, "拒绝访问。");
                    let i = e.content;
                    i instanceof Blob && (i = await i.text()), utils.println(t, i || "")
                } catch (e) {
                    utils.println(t, "系统找不到指定的文件。")
                }
            },
            ver: async t => utils.println(t, `\n${VERSION_STR}\n`),
            call: async (t, e) => {
                const i = utils.parseArgs(e)[0];
                if (!i) return void utils.println(t, "命令语法不正确。未指定批处理文件。");
                const n = utils.resolvePath(t, i);
                try {
                    const e = await dm.open(n);
                    if (!e || "file" !== e.type || !e.name.toLowerCase().endsWith(".bat")) return void utils.println(t, `找不到批处理文件 ${dm.basename(n)}。`);
                    let i = e.content;
                    i instanceof Blob && (i = await i.text()), t.batScriptLines = i.split(/\r\n|\r|\n/), t.batLinePointer = 0, t.batLabelMap = {}, t.batScriptLines.forEach((e, i) => {
                        const n = e.trim();
                        n.startsWith(":") && (t.batLabelMap[n.substring(1).toLowerCase()] = i)
                    }), await processBatQueue(t)
                } catch (e) {
                    utils.println(t, `加载批处理文件时出错：${e.message}`)
                }
            },
            goto: async (t, e) => {
                if (!t.isExecutingBat) return void utils.println(t, "“goto”仅在批处理文件中有效。");
                const i = e.trim().toLowerCase();
                void 0 !== t.batLabelMap[i] ? t.batLinePointer = t.batLabelMap[i] : (utils.println(t, `找不到标签 ${e.trim()}。`), t.batLinePointer = t.batScriptLines.length)
            },
            set: async (t, e) => {
                const i = e.trim();
                if (!i) return void Object.entries(t.envVars).sort((t, e) => t[0].localeCompare(e[0])).forEach(([e, i]) => utils.println(t, `${e}=${i}`));
                const n = i.split("=");
                if (n.length >= 1) {
                    const e = n[0].trim().toUpperCase();
                    if (!e) return void utils.println(t, "环境变量名不能为空。");
                    if (1 === n.length) void 0 !== t.envVars[e] ? utils.println(t, `${e}=${t.envVars[e]}`) : utils.println(t, `环境变量 ${e} 没有定义`);
                    else {
                        const i = n.slice(1).join("=").trim();
                        t.envVars[e] = i
                    }
                }
            },
            path: async (t, e) => {
                e.trim() ? t.envVars.PATH = e.trim() : utils.println(t, `PATH=${t.envVars.PATH||""}`)
            },
            prompt: async (t, e) => {
                const i = e.trim();
                i ? t.envVars.PROMPT = i : utils.println(t, `当前提示符为：${t.envVars.PROMPT||"$P$G"}`)
            },
            date: async t => utils.println(t, `当前日期是：${(new Date).toLocaleDateString()}`),
            time: async t => utils.println(t, `当前时间是：${(new Date).toLocaleTimeString()}`),
            copy: async (t, e) => {
                const i = utils.parseArgs(e);
                if (i.length < 2) return void utils.println(t, "命令语法不正确。");
                const n = utils.resolvePath(t, i[0]),
                    s = i.slice(1).join(" ");
                let o = utils.resolvePath(t, s);
                try {
                    const e = await dm.open(n);
                    if (!e || "folder" === e.type) return void utils.println(t, "系统找不到指定的文件。");
                    let i = await dm.open(o);
                    if (i && "folder" === i.type) o = dm.join(o, dm.basename(n));
                    else if (!i && (s.endsWith("/") || s.endsWith("\\"))) return void utils.println(t, "系统找不到指定的路径。");
                    await dm.copy(n, dm.dirname(o)), utils.println(t, "        已复制 1 个文件。")
                } catch (e) {
                    utils.println(t, e.message)
                }
            },
            move: async (t, e) => {
                const i = utils.parseArgs(e);
                if (i.length < 2) return void utils.println(t, "命令语法不正确。");
                const n = utils.resolvePath(t, i[0]),
                    s = i.slice(1).join(" ");
                let o = utils.resolvePath(t, s);
                try {
                    if (!await dm.open(n)) return void utils.println(t, "系统找不到指定的文件。");
                    let e = await dm.open(o),
                        i = dm.dirname(o),
                        a = dm.basename(o);
                    e && "folder" === e.type ? (i = o, a = dm.basename(n)) : e || !s.endsWith("/") && !s.endsWith("\\") || (await dm.mkdir(o), i = o, a = dm.basename(n)), dm.dirname(n) === i && dm.basename(n) !== a ? await dm.rename(n, a) : (await dm.move(n, i), dm.basename(n) !== a && i !== dm.dirname(n) && await dm.rename(dm.join(i, dm.basename(n)), a)), utils.println(t, "        已移动 1 个文件。")
                } catch (e) {
                    utils.println(t, e.message)
                }
            },
            ren: async (t, e) => {
                const i = utils.parseArgs(e);
                if (2 !== i.length) return void utils.println(t, "命令语法不正确。");
                const n = utils.resolvePath(t, i[0]),
                    s = i[1];
                try {
                    await dm.rename(n, s)
                } catch (e) {
                    utils.println(t, e.message)
                }
            },
            rename: async (t, e) => builtins.ren(t, e),
            ping: async (t, e) => {
                const i = utils.parseArgs(e);
                let n = 4,
                    s = "127.0.0.1";
                for (let t = 0; t < i.length; t++) "-n" === i[t].toLowerCase() && i[t + 1] ? (n = parseInt(i[t + 1]) || 4, t++) : i[t].startsWith("-") || (s = i[t]);
                utils.println(t, `\n正在 Ping ${s} 具有 32 字节的数据:`);
                for (let e = 0; e < n; e++) await utils.sleep(1e3), utils.println(t, `来自 ${s} 的回复: 字节=32 时间<1ms TTL=128`);
                utils.println(t, `\n${s} 的 Ping 统计信息:\n    数据包: 已发送 = ${n}，已接收 = ${n}，丢失 = 0 (0% 丢失)，`)
            },
            mode: async (t, e) => {
                utils.println(t, `模拟的 MODE 命令：${e}`)
            }
        },
        helpTopics = {
            cd: "显示当前目录的名称或将其更改。",
            chdir: "显示当前目录的名称或将其更改。",
            cls: "清除屏幕。",
            color: "设置默认的控制台前景和背景颜色。",
            copy: "将一份或多份文件复制到另一个位置。",
            date: "显示或设置日期。",
            del: "删除一个或数个文件。",
            dir: "显示一个目录中的文件和子目录。",
            echo: "显示信息，或将命令回显打开或关上。",
            erase: "删除一个或数个文件。（与 DEL 相同）",
            exit: "退出 CMD.EXE 程序（命令解释程序）。",
            help: "提供 Windows XP 命令的帮助信息。",
            md: "创建一个目录。",
            mkdir: "创建一个目录。",
            move: "移动文件并重命名文件和目录。",
            path: "显示或设置可执行文件的搜索路径。",
            ping: "向网络主机发送 ICMP ECHO_REQUEST 数据包。",
            prompt: "更改 cmd.exe 命令提示符。",
            rd: "删除一个目录。",
            rem: "在批处理文件或 CONFIG.SYS 中记录注释（批注）。",
            ren: "重命名文件。",
            rename: "重命名文件。",
            rmdir: "删除一个目录。",
            set: "显示、设置或删除 cmd.exe 环境变量。",
            start: "启动一个单独的窗口以运行指定的程序或命令。",
            time: "显示或设置系统时间。",
            title: "设置 CMD.EXE 会话的窗口标题。",
            type: "显示文本文件的内容。",
            ver: "显示 Windows XP 的版本。",
            call: "从另一个批处理程序调用这一个。",
            goto: "将 cmd.exe 指向批处理程序中某个带标签的行。",
            mode: "配置系统设备（在此模拟中仅作外观）。"
        };
    async function executeLine(state, line) {
        if (!state) return;
        state.envVars.ERRORLEVEL = "0";
        const expandedLine = utils.expandEnvVars(state, line),
            commandParts = expandedLine.match(/(?:[^\s"]+|"[^"]*")+/g) || [];
        if (0 === commandParts.length) return;
        let commandName = commandParts[0].replace(/"/g, "").toLowerCase();
        if (commandName.startsWith("cd..")) { commandParts.splice(1, 0, ".."); commandName = "cd"; } else if (commandName.startsWith("cd\\")) { commandParts.splice(1, 0, commandName.slice(2)); commandName = "cd"; }
        const args = commandParts.slice(1).map(t => t.replace(/"/g, "")).join(" ");
        if ("format" === commandName && args.toLowerCase().trim().startsWith("c:")) window.apps && "function" == typeof window.apps.load && apps.load("bsod", {
            file: "format.com",
            message: "ATTEMPTED_WRITE_TO_READONLY_MEMORY",
            code: "0x000000BE"
        }).then(t => t.start({
            file: "format.com",
            message: "ATTEMPTED_WRITE_TO_READONLY_MEMORY",
            code: "0x000000BE"
        }));
        else if (0 !== commandName.trim().length) {
            state.echoOn && state.isExecutingBat && !line.toLowerCase().startsWith("@") && (utils.print(state, utils.getPrompt(state) + line), utils.newLine(state));
            try {
                if (builtins[commandName]) await builtins[commandName](state, args);
                else if (window.apps.defaultAction.hasOwnProperty(commandName)) {
                    const action = window.apps.defaultAction[commandName];
                    action ? eval(action) : apps.load(commandName, {
                        arguments: args
                    }).then(t => {
                        t && "function" == typeof t.start && t.start({
                            arguments: args
                        })
                    })
                } else if (commandName.endsWith(".exe") || commandName.endsWith(".com") || commandName.endsWith(".bat")) {
                    const t = commandName.replace(/\.(exe|com|bat)$/i, ""),
                        e = utils.resolvePath(state, commandName),
                        i = await dm.open(e);
                    i && "file" === i.type ? commandName.endsWith(".bat") ? await builtins.call(state, commandName) : apps.load(t, {
                        filePath: e,
                        arguments: args
                    }).then(t => {
                        t && "function" == typeof t.start && t.start({
                            filePath: e,
                            arguments: args
                        })
                    }) : (utils.println(state, `“${commandName}”不是内部或外部命令，也不是可运行的程序\n或批处理文件。\n`), state.envVars.ERRORLEVEL = "1")
                } else utils.println(state, `“${commandName}”不是内部或外部命令，也不是可运行的程序\n或批处理文件。\n`), state.envVars.ERRORLEVEL = "1"
            } catch (t) {
                utils.println(state, `执行期间出错：${t.message}`), state.envVars.ERRORLEVEL = "1"
            }
        }
    }
    async function processBatQueue(t) {
        if (t) {
            for (t.isExecutingBat = !0; t.batLinePointer < t.batScriptLines.length && t.isExecutingBat;) {
                const e = t.batScriptLines[t.batLinePointer];
                t.batLinePointer++;
                const i = e.trim();
                if (i && !i.toLowerCase().startsWith("rem") && !i.startsWith("::"))
                    if (i.toLowerCase().startsWith("@echo off")) t.echoOn = !1;
                    else if (i.toLowerCase().startsWith("@echo on")) t.echoOn = !0;
                else if (!i.toLowerCase().startsWith(":") && (await executeLine(t, i.startsWith("@") ? i.substring(1) : i), await utils.sleep(10), t.batLinePointer >= t.batScriptLines.length)) break
            }
            t.isExecutingBat = !1, t.batScriptLines = [], t.batLabelMap = {}, utils.printPrompt(t), t.editorElement && t.editorElement.focus()
        }
    }
    const keydownHandler = async t => {
        const e = t.target.closest("app");
        if (!e) return;
        const i = getCmdState(e.id);
        if (i && i.editorElement)
            if (!i.isExecutingBat || t.ctrlKey && ("c" === t.key.toLowerCase() || "Break" === t.key))
                if (!t.ctrlKey || "c" !== t.key.toLowerCase() && "Break" !== t.key || (t.preventDefault(), i.isExecutingBat && (utils.println(i, "^C"), i.isExecutingBat = !1, i.batScriptLines = [], i.batLabelMap = {}, i.batLinePointer = 0)), "Enter" === t.key) {
                    t.preventDefault();
                    const e = i.editorElement.innerText.trimEnd();
                    i.editorElement.innerText = "", (i.echoOn && !i.isExecutingBat || i.isExecutingBat && i.echoOn && !e.toLowerCase().startsWith("@")) && utils.print(i, e), utils.newLine(i);
                    try {
                        e.trim().length > 0 && (i.commandHistory.unshift(e), i.commandHistory.length > 20 && i.commandHistory.pop(), i.historyIndex = -1, await executeLine(i, e))
                    } catch (t) {
                        utils.println(i, `运行时错误：${t.message}`), i.envVars.ERRORLEVEL = "1"
                    } finally {
                        if (!i.isExecutingBat && (utils.printPrompt(i), i.editorElement)) {
                            i.editorElement.focus();
                            const t = document.createRange(),
                                e = window.getSelection();
                            try {
                                i.editorElement.firstChild ? t.setStart(i.editorElement.firstChild, i.editorElement.innerText.length) : t.selectNodeContents(i.editorElement), t.collapse(!1), e.removeAllRanges(), e.addRange(t)
                            } catch (t) {}
                        }
                    }
                } else if ("ArrowUp" === t.key) {
            if (t.preventDefault(), i.commandHistory.length > 0 && i.historyIndex < i.commandHistory.length - 1) {
                i.historyIndex++, i.editorElement.innerText = i.commandHistory[i.historyIndex];
                const t = document.createRange(),
                    e = window.getSelection();
                t.selectNodeContents(i.editorElement), t.collapse(!1), e.removeAllRanges(), e.addRange(t)
            }
        } else if ("ArrowDown" === t.key)
            if (t.preventDefault(), i.historyIndex > 0) {
                i.historyIndex--, i.editorElement.innerText = i.commandHistory[i.historyIndex];
                const t = document.createRange(),
                    e = window.getSelection();
                t.selectNodeContents(i.editorElement), t.collapse(!1), e.removeAllRanges(), e.addRange(t)
            } else 0 !== i.historyIndex && -1 !== i.historyIndex || (i.historyIndex = -1, i.editorElement.innerText = "");
        else "Tab" === t.key && t.preventDefault();
        else t.preventDefault()
    };
    return {
        _template: null,
        _cssInjected: !1,
        setup: async function() {
            if (this._template = document.createElement("template"), this._template.innerHTML = cmdTemplate, !this._cssInjected) {
                const t = document.createElement("style");
                t.id = "cmd-styling", t.innerText = cmdCss, document.head.appendChild(t), this._cssInjected = !0
            }
        },
        start: function() {
            const t = this._template.content.firstElementChild.cloneNode(!0),
                e = wm.createNewWindow("cmd", t),
                i = wm._windows[e],
                n = initializeCmdState(i, e);
            wm.setIcon(e, "cmd.png"), wm.setCaption(e, "C:\\WINDOWS\\System32\\cmd.exe"), wm.setSize(e, 680, 350);
            const s = document.createElement("span");
            return s.classList.add("cmd-editor"), s.contentEditable = !0, n.editorElement = s, utils.println(n, VERSION_STR), utils.println(n, COPYRIGHT_STR), utils.newLine(n), utils.printPrompt(n), n.editorElement && n.editorElement.focus(), n._eventListenersAttached || (n.mainElement.addEventListener("click", t => {
                const i = getCmdState(e);
                i && i.editorElement && !String(window.getSelection() || "") && (i.editorElement.focus(), (() => { const r = document.createRange(), sel = window.getSelection(); try { r.selectNodeContents(i.editorElement); r.collapse(!1); sel.removeAllRanges(); sel.addRange(r) } catch (t) {} })())
            }), i._boundKeydownHandler = t => keydownHandler(t), n.mainElement.addEventListener("keydown", i._boundKeydownHandler), n._eventListenersAttached = !0), i.addEventListener("wm:windowClosed", () => {
                const t = getCmdState(e);
                t && i._boundKeydownHandler && t.mainElement.removeEventListener("keydown", i._boundKeydownHandler), i._cmdState && delete i._cmdState
            }, {
                once: !0
            }), e
        }
    };
})();