import {
    DiskManager
} from "./DiskManager.js";
import {
    MimeTypeUtil
} from "./MimeTypeUtil.js";

// 直接内嵌现有的 res/icons/tray/defaultapp.png，网络不可用时占位图也能立即显示。
const iconPlaceholder = "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAABAAAAAQCAYAAAAf8/9hAAABhGlDQ1BJQ0MgcHJvZmlsZQAAKJF9kT1Iw1AUhU9TpaIVh3YQcchQnSyIijhqFYpQIdQKrTqYvPQPmjQkKS6OgmvBwZ/FqoOLs64OroIg+APi5uak6CIl3pcUWsR44fE+zrvn8N59gNCoMM3qGgc03TbTyYSYza2KoVf0IYAwIgjIzDLmJCkF3/q6p16quzjP8u/7s/rVvMWAgEg8ywzTJt4gnt60Dc77xFFWklXic+Ixky5I/Mh1xeM3zkWXBZ4ZNTPpeeIosVjsYKWDWcnUiKeIY6qmU76Q9VjlvMVZq9RY6578heG8vrLMdVrDSGIRS5AgQkENZVRgI067ToqFNJ0nfPxDrl8il0KuMhg5FlCFBtn1g//B79lahckJLymcALpfHOdjBAjtAs2643wfO07zBAg+A1d6219tADOfpNfbWuwIGNgGLq7bmrIHXO4Ag0+GbMquFKQlFArA+xl9Uw6I3AK9a97cWuc4fQAyNKvUDXBwCIwWKXvd5909nXP7t6c1vx/ax3JqwPNUqAAAAAZiS0dEAP8A/wD/oL2nkwAAAAlwSFlzAAALEwAACxMBAJqcGAAAAAd0SU1FB+ULAQwbI0d6NWkAAABmSURBVDjL7ZIxDoAwDAMvqA/Lz+r+LD8LQ4WgC1IpEgteMuVkJ4ZFmaRcARQAd59ejAgkdUCHzBmRLg7ulOmYGZk5TNB5A3cnIqZjDBFqrVPLrTUAttU3/oAXAOWo5ZMeABiQfKkdGtUh4UmhUCwAAAAASUVORK5CYII=";
function setFileIcon(img, src) {
    const sameSource = img.getAttribute("src") === src;
    if (sameSource && img.complete && img.naturalWidth) return;
    const fallback = [];
    if (src.startsWith("res/icons/tray/")) fallback.push(src.replace("/tray/", "/"));
    else if (src.startsWith("res/icons/") && !src.slice("res/icons/".length).includes("/"))
        fallback.push(src.replace("res/icons/", "res/icons/tray/"));
    const defaultIcon = `res/icons/default.png?v=${window.CURRENT_APP_VERSION}`;
    if (src !== defaultIcon && !fallback.includes(defaultIcon)) fallback.push(defaultIcon);
    img.onerror = () => {
        if (fallback.length) img.src = fallback.shift();
        else {
            img.onerror = null;
            img.src = iconPlaceholder
        }
    };
    img.onload = () => img.style.removeProperty("background");
    // 模板中已有的图片仍在加载时只补占位和回退，不重复发起请求。
    if (!sameSource || img.complete) img.src = src;
    if (!img.naturalWidth) img.style.background = `url("${iconPlaceholder}") center / contain no-repeat`
}

export class Explorer {
    windowContent = '\n    <appcontentholder class="explorer">\n        <appnavigation class="rich">\n            <ul class="appmenus">\n                <li>文件\n                    <ul class="submenu">\n                        <li class="submenuholder" data-action-group="new"><span>新建</span>\n                            <ul class="submenu">\n                                <li data-action="new-folder"><span>文件夹</span></li>\n                                <li data-action="new-txt"><span>文本文档</span></li>\n                                <li data-action="new-bmp"><span>位图图像</span></li>\n                                <li class="divider"></li>\n                                <li data-action="upload-computer"><span>从计算机上传...</span></li>\n                            </ul>\n                        </li>\n                        <li data-action="create-shortcut" class="disabled"><span>创建快捷方式</span></li>\n                        <li data-action="delete-selected" class="disabled"><span>删除</span></li>\n                        <li data-action="rename-selected" class="disabled"><span>重命名</span></li>\n                        <li data-action="properties-selected" class="disabled"><span>属性</span></li>\n                        <li class="divider"></li>\n                        <li onclick="const app = this.closest(\'app\'); if(app) window.wm.closeWindow(app.id);"><span>关闭</span></li>\n                    </ul>\n                </li>\n                <li>编辑\n                    <ul class="submenu">\n                        <li data-action="undo" class="disabled"><span>撤销</span></li>\n                        <li class="divider"></li>\n                        <li data-action="cut-selected" class="disabled"><span>剪切</span></li>\n                        <li data-action="copy-selected" class="disabled"><span>复制</span></li>\n                        <li data-action="paste-clipboard" class="disabled"><span>粘贴</span></li>\n                        <li data-action="paste-shortcut" class="disabled"><span>粘贴快捷方式</span></li>\n                        <li class="divider"></li>\n                        <li data-action="select-all"><span>全选</span></li>\n                    </ul>\n                </li>\n                <li>查看\n                    <ul class="submenu">\n                        <li class="submenuholder disabled"><span>工具栏</span> <ul class="submenu"><li class="disabled"><span>标准按钮</span></li><li class="disabled"><span>地址栏</span></li><li class="disabled"><span>链接</span></li></ul></li>\n                        <li class="disabled"><span>状态栏</span></li>\n                        <li class="submenuholder disabled"><span>浏览器栏</span> <ul class="submenu"><li class="disabled"><span>搜索</span></li><li class="disabled"><span>收藏夹</span></li><li class="disabled"><span>历史记录</span></li><li class="disabled"><span>文件夹</span></li></ul></li>\n                        <li class="divider"></li>\n                        <li data-view-action="thumbview"><span>缩略图</span></li>\n                        <li data-view-action="tileview"><span>平铺</span></li>\n                        <li data-view-action="iconview"><span>图标</span></li>\n                        <li data-view-action="listview"><span>列表</span></li>\n                        <li class="divider"></li>\n                        <li class="submenuholder disabled"><span>排列图标</span></li>\n                        <li class="divider"></li>\n                        <li data-action="refresh-view"><span>刷新</span></li>\n                    </ul>\n                </li>\n                <li>收藏夹 <ul class="submenu"><li class="disabled"><span>添加到收藏夹...</span></li><li class="disabled"><span>整理收藏夹...</span></li></ul></li>\n                <li>工具 <ul class="submenu"><li class="disabled"><span>映射网络驱动器...</span></li><li class="disabled"><span>断开网络驱动器...</span></li><li class="divider"></li><li id="folderopt" onclick="if(window.apps && apps.load) apps.load(\'folderopt\').then(app => { if(app && typeof app.start === \'function\') app.start(); else console.error(\'Folder Options app could not be started.\'); })"><span>文件夹选项...</span></li></ul></li>\n                <li>帮助 <ul class="submenu">\n                <li id="help" onclick="if(window.apps && apps.load) apps.load(\'help\').then(app => { if(app && typeof app.start === \'function\') app.start(); else console.error(\'Help app could not be started.\'); })">\n                <span>帮助和支持中心</span>\n                </li>\n                <li class="divider"></li>\n                <li data-action="about-explorer" onclick="if(window.apps && apps.load) apps.load(\'winver\').then(app => app.start());">\n                <span>关于 Windows</span>\n                </li>\n                </ul>\n                </li>\n            </ul>\n            <navflag></navflag>\n            <ul class="navbuttons">\n                <li name="go-previous" class="disabled"><img src="res/ui/nav/back.png">后退 <pointer>▼</pointer></li>\n                <li name="go-next" class="disabled"><img src="res/ui/nav/forward.png"> <pointer>▼</pointer></li>\n                <li name="go-up"><img src="res/ui/nav/up.png"></li>\n                <li class="divider"></li>\n                <li name="search-button" class="disabled"><img src="res/ui/nav/search.png">搜索</li>\n                <li name="folders-button" class="disabled"><img src="res/ui/nav/folders.png">文件夹</li>\n                <li class="divider"></li>\n                <li name="viewsmenu"><img src="res/ui/nav/views.png"><pointer>▼</pointer>\n                    <xp-popup class="viewpicker"><ul>\n                        <li id="thumbview"><span>•</span>缩略图</li>\n                        <li id="tileview" class="activeView"><span>•</span>平铺</li>\n                        <li id="iconview"><span>•</span>图标</li>\n                        <li id="listview"><span>•</span>列表</li>\n                    </ul></xp-popup>\n                </li>\n            </ul>\n            <ul class="addressbar">\n                <li>地址</li>\n                <li><combobox id="explorer-addressbar-combo"><img src="res/icons/tray/folder.png"> <span id="explorer-addressbar-text">C:/</span></combobox></li>\n                <li id="explorer-go-btn"><img src="res/ui/nav/go.png">转到</li>\n            </ul>\n        </appnavigation>\n        <sidebarcontents>\n            <div class="sidebargroup">\n                <div class="groupheader"><span id="sidebar-tasks-header">文件和文件夹任务</span><div class="collapser"><span>»</span></div></div>\n                <ul>\n                    <li id="sidebar-newfolder"><img src="res/icons/tray/newfolder.png">创建一个新文件夹</li>\n                    <li id="sidebar-newtext"><img src="res/icons/tray/mydocuments.png">创建一个新的文本文档</li>\n                    <li id="sidebar-renameitem" class="disabled"><img src="res/icons/tray/rename.png">重命名所选项目</li>\n                    <li id="sidebar-deleteitem" class="disabled"><img src="res/icons/tray/delete.png">删除所选项目</li><li id="sidebar-restoreitem" class="disabled" style="display:none;"><img src="res/icons/tray/rename.png">还原此项目</li><li id="sidebar-restoreall" style="display:none;"><img src="res/icons/tray/rename.png">还原所有项目</li><li id="sidebar-emptyrecycle" style="display:none;"><img src="res/icons/tray/delete.png">清空回收站</li>\n                </ul>\n            </div>\n            <div class="sidebargroup">\n                <div class="groupheader"><span>其它位置</span><div class="collapser"><span>»</span></div></div>\n                <ul>\n                    <li id="sidebar-desktop"><img src="res/icons/tray/desktop.png">桌面</li>\n                    <li id="sidebar-mydocuments"><img src="res/icons/tray/mydocuments.png">我的文档</li>\n                    <li id="sidebar-mycomputer"><img src="res/icons/tray/mycomputer.png">我的电脑</li>\n                    <li id="sidebar-parentfolder" style="display:none;"><img src="res/icons/tray/folder.png"><path>上一级文件夹</path></li>\n                </ul>\n            </div>\n            <div class="sidebargroup details collapsed">\n                <div class="groupheader"><span>详细信息</span><div class="collapser"><span>»</span></div></div>\n                <ul id="sidebar-details-list">\n                    <li class="name"></li>\n                    <li class="type"></li>\n                    <li class="modified"></li>\n                </ul>\n            </div>\n        </sidebarcontents>\n        <fscontents class="tileview">\n            <div class="loading-overlay-explorer" style="display:none;">正在加载...</div>\n            <items></items>\n        </fscontents>\n    </appcontentholder>\n    ';
    iconContent = '<fsicon draggable="false"><icon><img alt=""></icon><icontitle>无标题文档</icontitle></fsicon>';
    template;
    itemTemplate;
    clipboard = null;
    _isSettingUpDesktop = !1;
    _desktopSetupQueued = !1;
    _recycleBinIconElement = null;
    handlers = {};
    icons = {
        avi: "mediafile.png",
        bat: "batch.png",
        bmp: "bmp.png",
        cpl: "default.png",
        dat: "default.png",
        dll: "dll.png",
        exe: "defaultapp.png",
        fon: "font.png",
        gif: "gif.png",
        html: "webpage.png",
        htm: "webpage.png",
        ini: "config.png",
        jpg: "jpg.png",
        jpeg: "jpg.png",
        lnk: "shortcut.png",
        log: "text.png",
        mid: "mplay32.png",
        mkv: "mediafile.png",
        mp3: "mediafile.png",
        mp4: "mediafile.png",
        msi: "install.png",
        msstyles: "theme.png",
        otf: "opentype.png",
        png: "gif.png",
        sdb: "dll.png",
        sys: "default.png",
        theme: "theme.png",
        ttf: "truetype.png",
        txt: "text.png",
        url: "webpage.png",
        vbs: "script.png",
        vmc: "virtualmachine.png",
        wsz: "winamp_file.png",
        xml: "xml.png",
        wav: "mediafile.png",
        webm: "mediafile.png",
        wma: "mediafile.png",
        wpl: "playlist.png",
        wmz: "wmskin.png",
        zip: "zip.png",
        imgviewer: "imgviewer.png",
        folder: "folder.png",
        drive: "drive.png",
        rtf: "wordpad1.png",
        swf: "swf.png",
        "folder_gear.png": "folder_gear.png",
        "recycler empty.png": "recycler empty.png",
        "recycler full.png": "recycler full.png",
        "defaults.png": "defaults.png",
        "catalog.png": "catalog.png",
        "winupdate.png": "winupdate.png"
    };
    hiddenFiles = ["thumbs.db"];
    openWithDialogTemplate = '<appcontentholder class="openwith-dialog" style="padding: 12px; font-size: 13px; display: flex; flex-direction: column; height: 100%; box-sizing: border-box;"><div style="flex-grow: 1; overflow-y: auto;"><div style="display: flex; align-items: center; margin-bottom: 10px;"><img src="res/icons/openwith_doc.png" alt="" style="width: 32px; height: 32px; margin-right: 10px; object-fit: contain;" class="ow-file-icon"><div style="line-height: 1.4;">选择您想用来打开此文件的程序：<br>文件： <span id="ow-filename" style="font-weight: bold;"></span></div></div><div style="margin-bottom: 10px;"><label style="display: block; margin-bottom: 3px; font-weight: normal;">程序</label><div style="border: 1px solid var(--input-border-color, #7F9DB9); background-color: var(--input-bg, white); padding: 5px; height: 180px; overflow-y: auto;" class="ow-program-list-box-inline"><p style="margin: 0 0 3px 0; font-weight: bold; color: var(--text-color, black);">推荐的程序：</p><ul id="ow-recommended-programs" style="list-style: none; padding: 0; margin: 0;"></ul><hr style="border: none; border-top: 1px solid var(--border-light, #DFDFDF); margin: 5px 0;"><p style="margin: 0 0 3px 0; font-weight: bold; color: var(--text-color, black);">其他程序：</p><ul id="ow-other-programs" style="list-style: none; padding: 0; margin: 0;"></ul></div></div><form style="margin: 10px 5px;"><li><label for="ow-always-use-checkbox">始终使用选择的程序打开这种文件<input type="checkbox" id="ow-always-use-checkbox" checked><wincheckbox></wincheckbox></label></li></form><div style="line-height: 1.4;">如果您想使用的程序不在列表中或您的计算机上，您可以<a href="#" id="ow-look-on-web" style="color: var(--link-color, #003399); text-decoration: underline; cursor: url(\'/res/ui/cursors/link.png\') 4 0, url(\'/res/ui/cursors/link.cur\'), pointer;">在 Web 上查找合适的程序</a>。</div></div><btncontainer style="padding-top: 10px; margin-top: 10px; border-top: 1px solid var(--border-light); flex-shrink: 0; text-align: right;"><winbutton id="ow-ok-btn" class="default" disabled><btnopt>确定</btnopt></winbutton><winbutton id="ow-cancel-btn"><btnopt>取消</btnopt></winbutton></btncontainer></appcontentholder>';
    constructor() {
        // 开机时预取常用图标。最多并发两张，避免在 HTTP/1.1 慢连接上挤占启动资源。
        const desktop = ["mycomputer", "recycler-empty", "mydocuments", "iexplore", "wmplayer"];
        const folders = ["folder", "drive", "cddrive", "mypictures", "mymusic", "myvideos"];
        const preloadNext = () => {
            if (!desktop.length && !folders.length) return;
            const icon = new Image();
            icon.fetchPriority = desktop.length ? "high" : "low";
            icon.onload = icon.onerror = preloadNext;
            icon.src = `res/icons/${desktop.shift() || folders.shift()}.png?v=${window.CURRENT_APP_VERSION}`
        };
        preloadNext();
        preloadNext();
        this.template = document.createElement("template"), this.template.innerHTML = this.windowContent, this.itemTemplate = document.createElement("template"), this.itemTemplate.innerHTML = this.iconContent, this.appDisplayInfo = {
            notepad: {
                name: "记事本",
                icon: "notepad.png"
            },
            wordpad: {
                name: "WordPad",
                icon: "wordpad.png"
            },
            iexplore: {
                name: "Internet Explorer",
                icon: "iexplore.png"
            },
            imgviewer: {
                name: "Windows 图片和传真查看器",
                icon: "imgviewer.png"
            },
            mspaint: {
                name: "画图",
                icon: "mspaint.png"
            },
            wmp: {
                name: "Windows Media Player",
                icon: "wmplayer.png"
            },
            cmd: {
                name: "命令提示符",
                icon: "cmd.png"
            },
            regedit: {
                name: "注册表编辑器",
                icon: "regedit.png"
            },
            fontview: {
                name: "字体查看器",
                icon: "font.png"
            },
            sndrec32: {
                name: "录音机",
                icon: "sound.png"
            }
        }, this.openWithDefinitions = {
            html: {
                defaultApp: "iexplore",
                recommended: ["iexplore", "notepad", "wordpad"],
                other: []
            },
            htm: {
                defaultApp: "iexplore",
                recommended: ["iexplore", "notepad", "wordpad"],
                other: []
            },
            txt: {
                defaultApp: "notepad",
                recommended: ["notepad", "wordpad"],
                other: ["iexplore"]
            },
            log: {
                defaultApp: "notepad",
                recommended: ["notepad"],
                other: []
            },
            ini: {
                defaultApp: "notepad",
                recommended: ["notepad"],
                other: []
            },
            js: {
                defaultApp: "notepad",
                recommended: ["notepad"],
                other: []
            },
            css: {
                defaultApp: "notepad",
                recommended: ["notepad"],
                other: []
            },
            json: {
                defaultApp: "notepad",
                recommended: ["notepad"],
                other: []
            },
            xml: {
                defaultApp: "notepad",
                recommended: ["notepad", "iexplore"],
                other: []
            },
            bmp: {
                defaultApp: "imgviewer",
                recommended: ["imgviewer", "mspaint", "iexplore"],
                other: []
            },
            jpg: {
                defaultApp: "imgviewer",
                recommended: ["imgviewer", "mspaint", "iexplore"],
                other: []
            },
            jpeg: {
                defaultApp: "imgviewer",
                recommended: ["imgviewer", "mspaint", "iexplore"],
                other: []
            },
            png: {
                defaultApp: "imgviewer",
                recommended: ["imgviewer", "mspaint", "iexplore"],
                other: []
            },
            gif: {
                defaultApp: "imgviewer",
                recommended: ["imgviewer", "mspaint", "iexplore"],
                other: []
            },
            rtf: {
                defaultApp: "wordpad",
                recommended: ["wordpad", "notepad"],
                other: []
            },
            mp3: {
                defaultApp: "wmp",
                recommended: ["wmp", "sndrec32"],
                other: []
            },
            wav: {
                defaultApp: "wmp",
                recommended: ["wmp", "sndrec32"],
                other: []
            },
            wma: {
                defaultApp: "wmp",
                recommended: ["wmp", "sndrec32"],
                other: []
            },
            ogg: {
                defaultApp: "wmp",
                recommended: ["wmp", "sndrec32"],
                other: []
            },
            opus: {
                defaultApp: "wmp",
                recommended: ["wmp", "sndrec32"],
                other: []
            },
            flac: {
                defaultApp: "wmp",
                recommended: ["wmp", "sndrec32"],
                other: []
            },
            mkv: {
                defaultApp: "wmp",
                recommended: ["wmp"],
                other: []
            },
            mp4: {
                defaultApp: "wmp",
                recommended: ["wmp"],
                other: []
            },
            wmv: {
                defaultApp: "wmp",
                recommended: ["wmp"],
                other: []
            },
            avi: {
                defaultApp: "wmp",
                recommended: ["wmp"],
                other: []
            },
            webm: {
                defaultApp: "wmp",
                recommended: ["wmp"],
                other: []
            },
            url: {
                defaultApp: "iexplore",
                recommended: ["iexplore"],
                other: []
            },
            theme: {
                defaultApp: "themehandler",
                recommended: [],
                other: []
            },
            msstyles: {
                defaultApp: "themehandler",
                recommended: [],
                other: []
            },
            fon: {
                defaultApp: "fontview",
                recommended: ["fontview"],
                other: []
            },
            ttf: {
                defaultApp: "fontview",
                recommended: ["fontview"],
                other: []
            },
            otf: {
                defaultApp: "fontview",
                recommended: ["fontview"],
                other: []
            },
            zip: {
                defaultApp: "explorer",
                recommended: [],
                other: []
            },
            _unknown_: {
                recommended: [],
                other: Object.keys(this.appDisplayInfo)
            }
        }, this._setupGlobalEventHandlers(), this._setupAppHandlers(), window.addEventListener("shellUserSwitched", () => {
            this._fileUndo = null;
            this._setClipboard([]);
            shell._currentUser && this.setupDesktop()
        }), window.addEventListener("usersUpdated", () => {
            shell._currentUser && this.setupDesktop()
        }), window.addEventListener("storage", e => {
            shell._currentUser && e.key === `user_${shell._currentUser}.userWallpaper` && e.oldValue !== e.newValue && "none" === e.newValue && e.oldValue && e.oldValue.startsWith("C:/"), ("openFoldersInNewWindow" === e.key || shell._currentUser && e.key === `user_${shell._currentUser}.noExplorerSidebar` || shell._currentUser && e.key === `user_${shell._currentUser}.fullPathInTitle` || shell._currentUser && e.key === `user_${shell._currentUser}.showHiddenContents` || shell._currentUser && e.key === `user_${shell._currentUser}.showFileExtensions`) && (document.querySelectorAll("app.explorer").forEach(e => {
                const t = e.explorerWindowInstance;
                t && t.reload()
            }), shell._currentUser && (e.key.includes("showHiddenContents") || e.key.includes("showFileExtensions")) && this.setupDesktop())
        })
    }
    _setupGlobalEventHandlers() {
        dm.addEventListener("fileChanged", e => {
            this._fileUndo = null;
            if (document.querySelectorAll("app.explorer").forEach(t => {
                    const i = t.explorerWindowInstance;
                    if (i && i.hWnd && wm._windows[i.hWnd]) {
                        let t = e.detail.path,
                            n = null;
                        "rename" === e.detail.type ? (t = e.detail.newPath, n = e.detail.oldPath) : ["delete", "recycle", "delete_permanent", "restore"].includes(e.detail.type) && (t = e.detail.path, "restore" === e.detail.type && e.detail.oldPath && (n = e.detail.oldPath)), !t && n && (t = n);
                        const o = i.pwd;
                        let s = !1;
                        if (t) {
                            const a = dm.dirname(t);
                            (o || "" === o) && (o === a || n && o === dm.dirname(n) || o === DiskManager.RECYCLE_BIN_PATH && ["restore", "delete_permanent", "recycle"].includes(e.detail.type) || !["delete", "recycle", "rename", "delete_permanent", "restore"].includes(e.detail.type) && o === t || "rename" === e.detail.type && o === e.detail.oldPath || "" === o && (t.match(/^[A-Z]:\/?$/) || n && n.match(/^[A-Z]:\/?$/))) && ("rename" === e.detail.type && o === e.detail.oldPath ? i.navigate(e.detail.newPath, {
                                modifyHistory: !1
                            }) : s = !0)
                        }
                        s && i.reload()
                    }
                }), shell._currentUser) {
                const t = `C:/Documents and Settings/${shell._currentUser}/Desktop`;
                let i = e.detail.path;
                "rename" === e.detail.type ? (e.detail.oldPath && e.detail.oldPath.startsWith(t) || e.detail.newPath && e.detail.newPath.startsWith(t)) && this.setupDesktop() : ["recycle", "restore"].includes(e.detail.type) ? (i && i.startsWith(t) || "restore" === e.detail.type && e.detail.path ?.startsWith(t) || "recycle" === e.detail.type && i ?.startsWith(t)) && this.setupDesktop() : (i ?.startsWith(t) && ("create" === e.detail.type || "write" === e.detail.type || "delete" === e.detail.type && dm.dirname(i) === t || "delete_permanent" === e.detail.type && dm.dirname(i) === t) || "populate" === e.detail.type && "C" === e.detail.drive) && this.setupDesktop()
            }
        }), dm.addEventListener("recycleBinChanged", () => {
            this.updateRecycleBinIconState(), document.querySelectorAll("app.explorer").forEach(e => {
                const t = e.explorerWindowInstance;
                t && t.pwd === DiskManager.RECYCLE_BIN_PATH && t.reload()
            })
        }), dm.addEventListener("drivePopulated", e => {
            "E" === e.detail.drive && "success" === e.detail.status && document.querySelectorAll("app.explorer").forEach(e => {
                const t = e.explorerWindowInstance;
                t && "" === t.pwd && t.reloadDrives()
            })
        }), document.addEventListener("clipboardUpdated", e => {
            this.clipboard = e.detail, this._updateContextMenuPasteStates()
        })
    }
    _gridSize = {
        w: 75,
        h: 75
    };
    _gridMargin = {
        top: 10,
        left: 10
    };
    _getDesktopSettings() {
        if (!shell._currentUser) return {
            sort: "name",
            autoArrange: !1,
            alignGrid: !0,
            showIcons: !0
        };
        const e = `user_${shell._currentUser}.desktopSettings`;
        try {
            return {
                sort: "name",
                autoArrange: !1,
                alignGrid: !0,
                showIcons: !0,
                ...JSON.parse(localStorage.getItem(e))
            }
        } catch (e) {
            return {
                sort: "name",
                autoArrange: !1,
                alignGrid: !0,
                showIcons: !0
            }
        }
    }
    _saveDesktopSettings(e) {
        shell._currentUser && (localStorage.setItem(`user_${shell._currentUser}.desktopSettings`, JSON.stringify(e)), this.setupDesktop())
    }
    _getSavedIconPositions() {
        if (!shell._currentUser) return {};
        const e = `user_${shell._currentUser}.desktopIconsLayout`;
        try {
            return JSON.parse(localStorage.getItem(e)) || {}
        } catch (e) {
            return {}
        }
    }
    _saveIconPosition(e, t, i) {
        if (!shell._currentUser) return;
        const n = `user_${shell._currentUser}.desktopIconsLayout`,
            o = this._getSavedIconPositions();
        o[e] = {
            x: t,
            y: i
        }, localStorage.setItem(n, JSON.stringify(o))
    }
    _sortNodes(e, t) {
        return e.sort((e, i) => {
            switch (t) {
                case "size":
                    return (e.content instanceof Blob ? e.content.size : e.content ? e.content.length : 0) - (i.content instanceof Blob ? i.content.size : i.content ? i.content.length : 0);
                case "type":
                    const t = "folder" === e.type ? "folder" : e.name.split(".").pop() || "",
                        n = "folder" === i.type ? "folder" : i.name.split(".").pop() || "";
                    return t.localeCompare(n);
                case "modified":
                    return i.modifiedAt - e.modifiedAt;
                default:
                    return e.name.toLowerCase().localeCompare(i.name.toLowerCase())
            }
        })
    }
    _desktopGrid(space) {
        // 所有坐标都用桌面的布局像素，缩放时不能混用屏幕像素。
        const taskbar = wm._desktop?.querySelector("taskbar"),
            workTop = taskbar?.offsetTop === 0 ? taskbar.offsetHeight : 0,
            top = this._gridMargin.top + workTop,
            bottom = Math.min(space?.clientHeight || window.innerHeight, taskbar?.offsetTop || Infinity),
            rows = Math.max(1, Math.floor((bottom - top) / this._gridSize.h));
        return {top, workTop, bottom, rows, width: space?.clientWidth || window.innerWidth}
    }
    _calculateAutoPosition(index, {top, rows}) {
        return {
            x: this._gridMargin.left + this._gridSize.w * Math.floor(index / rows),
            y: top + this._gridSize.h * (index % rows)
        }
    }
    _positionDesktopIcons(space, icons, settings) {
        const grid = this._desktopGrid(space),
            {w, h} = this._gridSize,
            left = this._gridMargin.left,
            saved = this._getSavedIconPositions(),
            current = new Map(Array.from(space.children, icon => [icon.dataset.filePath, {
                x: icon.offsetLeft, y: icon.offsetTop
            }])),
            occupied = new Set(),
            placed = new Map();
        const reserve = (icon, {x, y}) => {
            placed.set(icon.dataset.filePath, {x, y});
            icon.style.left = x + "px";
            icon.style.top = y + "px";
            // 未对齐的图标可能同时压住相邻的几个网格。
            const col = (x - left) / w, row = (y - grid.top) / h;
            for (let i = Math.floor(col); i <= Math.ceil(col); i++)
                for (let j = Math.floor(row); j <= Math.ceil(row); j++)
                    if (j >= 0 && j < grid.rows) occupied.add(i * grid.rows + j)
        };
        // 先保留已有图标的位置，再安放新项目；不能让文件名排序挤走 IE 等快捷方式。
        if (!settings.autoArrange) for (const icon of icons) {
            const path = icon.dataset.filePath;
            if (current.size && !current.has(path)) continue;
            let {x, y} = saved[path] || current.get(path) || {};
            if (!Number.isFinite(x) || !Number.isFinite(y)) continue;
            if (settings.alignGrid) {
                const col = Math.max(0, Math.round((x - left) / w)),
                    row = Math.max(0, Math.round((y - grid.top) / h));
                if (row >= grid.rows || occupied.has(col * grid.rows + row)) continue;
                x = left + col * w;
                y = grid.top + row * h
            } else if (Array.from(placed.values()).some(pos => Math.abs(x - pos.x) < w && Math.abs(y - pos.y) < h)) continue;
            if (x >= 0 && y >= grid.workTop && x + w <= grid.width && y + h <= grid.bottom) reserve(icon, {x, y})
        }
        let next = 0, changed = false;
        for (const icon of icons) {
            const path = icon.dataset.filePath;
            if (placed.has(path)) continue;
            while (occupied.has(next)) next++;
            reserve(icon, this._calculateAutoPosition(next++, grid));
            if (!current.has(path)) changed = true
        }
        if (current.size && changed && !settings.autoArrange) {
            // 连同尚未手动移动的图标一起记住，刷新后仍留在原位。
            try {
                localStorage.setItem(`user_${shell._currentUser}.desktopIconsLayout`, JSON.stringify({...saved, ...Object.fromEntries(placed)}))
            } catch (error) {
                console.warn("无法保存桌面图标位置", error)
            }
        }
    }
    // 资源管理器和控制面板共用窗口模板，工具栏、侧栏和项目都要在首帧显示占位。
    prepareWindowIcons(win) {
        for (const img of win.querySelectorAll("appnavigation img[src], sidebarcontents img[src], fscontents img[src]"))
            setFileIcon(img, img.getAttribute("src"))
    }
    // 桌面和每个资源管理器的选区相互独立。指针与键盘共用同一选区，
    // 不在 click 时清空选区：拖动、右键和框选后浏览器仍可能派发 click。
    _anchors = new WeakMap();
    addDropHandlers(desktop) {
        desktop.addEventListener("pointerdown", this._beginIconDrag, true);
        document.addEventListener("keydown", this._fileSelectionKey)
    }
    _selectionPaths(container, editableOnly = false) {
        const icons = [...container.querySelectorAll("fsicon.selected")];
        if (editableOnly && !icons.every(icon => this._canRecycle(icon))) return [];
        return icons.map(icon => icon.dataset.filePath)
    }
    _copySelectionPaths(container) {
        // 虚拟光盘中的文件和目录只可作为复制源，盘符入口本身不可复制。
        const folder = container.closest("app.explorer")?.explorerWindowInstance?.pwd;
        if (!folder?.startsWith("E:/")) return this._selectionPaths(container, true);
        const icons = [...container.querySelectorAll("fsicon.selected")];
        if (!icons.every(icon => icon.dataset.isSystem !== "true" && /^E:\/.+/.test(icon.dataset.filePath) &&
            dm.dirname(icon.dataset.filePath) === folder)) return [];
        return icons.map(icon => icon.dataset.filePath)
    }
    _fileVersion(node) {
        return node && [node.type, node.createdAt, node.modifiedAt].join(":")
    }
    _canRecycle(icon) {
        const path = icon.dataset.filePath, bin = DiskManager.RECYCLE_BIN_PATH, base = DiskManager.USER_PROFILES_BASE_PATH;
        const directory = icon.closest("scene_iconspace") ? base + "/" + shell._currentUser + "/Desktop" :
            icon.closest("app.explorer")?.explorerWindowInstance?.pwd;
        // 虚拟入口、只读光盘、回收站、用户配置根目录不能当成普通可写文件。
        return icon.dataset.isSystem !== "true" && /^[CD]:\/.+/.test(path) && dm.dirname(path) === directory &&
            directory !== base && !path.startsWith(bin + "/") && ![bin, base, "C:/WINDOWS", "C:/Program Files", "C:/BOOT.INI"]
                .some(item => item.toUpperCase() === path.toUpperCase())
    }
    _select(container, chosen, focus = null, anchor = focus) {
        const selected = new Set(chosen);
        for (const icon of container.querySelectorAll("fsicon.selected"))
            if (!selected.has(icon)) icon.classList.remove("selected");
        for (const icon of selected) if (!icon.classList.contains("selected")) {
            icon.classList.add("selected");
            // 不再共享最后一次点击的图片蒙版。
            icon.style.setProperty("--icon-mask", "url(" + JSON.stringify(icon.querySelector("img").src) + ")")
        }
        if (focus) {
            if (!focus.hasAttribute("tabindex")) focus.tabIndex = -1;
            focus.focus({ preventScroll: true })
        }
        this._anchors.set(container, anchor);
        container.closest("app.explorer")?.explorerWindowInstance?.updateSidebarTasks()
    }
    _selectRange(container, target) {
        const icons = [...container.querySelectorAll("fsicon")];
        const anchor = this._anchors.get(container);
        // 桌面支持手动移动，以实际列、行排序；资源管理器按目录的显示顺序选择。
        if (container.matches("scene_iconspace"))
            icons.sort((a, b) => a.offsetLeft - b.offsetLeft || a.offsetTop - b.offsetTop);
        const start = Math.max(0, icons.indexOf(anchor)), end = icons.indexOf(target);
        this._select(container, icons.slice(Math.min(start, end), Math.max(start, end) + 1), target, icons[start])
    }
    _selectAll(container) {
        const icons = [...container.querySelectorAll("fsicon")];
        this._select(container, icons, icons[0] || container)
    }
    _moveSelection(container, event) {
        const icons = [...container.querySelectorAll("fsicon")];
        const current = icons.includes(event.target) ? event.target : container.querySelector("fsicon.selected");
        let next = icons[0];
        if (current) {
            const horizontal = /Left|Right/.test(event.key), direction = /Left|Up/.test(event.key) ? -1 : 1;
            const rect = current.getBoundingClientRect();
            let best = Infinity;
            next = current;
            for (const icon of icons) {
                const box = icon.getBoundingClientRect(), dx = box.left - rect.left, dy = box.top - rect.top;
                const forward = direction * (horizontal ? dx : dy);
                if (forward < 1) continue;
                const distance = forward + 4 * Math.abs(horizontal ? dy : dx);
                if (distance < best) {
                    best = distance;
                    next = icon
                }
            }
            // 平铺、图标、缩略图按行排列，列表按列排列；到行/列尾继续下一行/列。
            if (next === current && container.matches("items") && horizontal !== container.parentElement.matches(".listview"))
                next = icons[icons.indexOf(current) + direction] || current
        }
        if (!next) return;
        if (event.shiftKey && current) this._selectRange(container, next);
        else this._select(container, [next], next);
        if (container.matches("items")) next.scrollIntoView({ block: "nearest", inline: "nearest" })
    }
    _fileSelectionKey = async event => {
        const desktop = wm._desktop;
        if (event.key === "Escape" && !event.isComposing && this._fileMenu && desktop?.contains(this._fileMenu)) {
            event.preventDefault();
            this._fileMenu.remove();
            this._fileMenu = null;
            return
        }
        if (!desktop?.getClientRects().length || !shell._currentUser || event.defaultPrevented || event.isComposing ||
            event.altKey || event.target.isContentEditable || event.target !== document.activeElement ||
            document.querySelector("contextmenu.visible, scene_overlay:not(.inactive), .xp-dialog-mask, scene_standby.active, #screensaver-active-container") ||
            desktop.querySelector("startmenu:not(.hidden), .submenu.visible, app.wm-message-dialog")) return;
        const active = desktop.querySelector("app:not(.inactive, .minimized)");
        const owner = active?.explorerWindowInstance;
        if (active && (!owner || wm.getOwnedMessage(active.id))) return;
        const container = owner ? active.querySelector("fscontents > items") : desktop.querySelector("scene_iconspace");
        if (!container || (event.target !== document.body && event.target !== container &&
            !(event.target.matches("fsicon") && container.contains(event.target)))) return;
        if (event.key === "F5" && !event.ctrlKey && !event.metaKey && !event.shiftKey) {
            // 长按也不能触发宿主浏览器整页重载；组合键及输入区交给浏览器。
            event.preventDefault();
            if (!event.repeat && !owner?._isReloading) await this._refreshView(owner);
            return
        }
        if (owner?._isReloading) return;
        if (this._handleFileShortcut?.(event, container, owner)) return;
        if (wm.primaryModifier(event) && !event.shiftKey && event.key.toLowerCase() === "a") {
            event.preventDefault();
            return this._selectAll(container)
        }
        if (event.ctrlKey || event.metaKey) return;
        if (event.key.startsWith("Arrow")) {
            event.preventDefault();
            return this._moveSelection(container, event)
        }
        if (event.shiftKey || event.repeat) return;
        const focused = event.target.matches("fsicon.selected");
        if (event.key === "F2" && focused && this._selectionPaths(container, true).length === 1) {
            event.preventDefault();
            return this._initiateRename(event.target, event.target.dataset.filePath, !owner)
        }
        if (wm.isDeleteKey(event)) {
            // 收起文件菜单后焦点可能退回 body 或列表。仅当前回收站窗口可沿用其可见选区；
            // 其他窗口、桌面、编辑框和菜单仍遵循原焦点限制，永久删除仍须确认。
            if (!focused && !(owner?._isRecycleBin() && (event.target === document.body || event.target === container)
                && container.querySelector("fsicon.selected"))) return;
            event.preventDefault();
            await this._handleDelete(container, owner)
        }
    };
    _beginMarquee(down, surface, container) {
        const desktop = wm._desktop, origin = desktop.getBoundingClientRect(), scale = origin.width / desktop.offsetWidth || 1;
        const view = surface.getBoundingClientRect(), box = document.getElementById("selection-rectangle");
        const previous = [...container.querySelectorAll("fsicon.selected")], anchor = this._anchors.get(container);
        const keep = wm.primaryModifier(down) || down.shiftKey ? previous : [];
        const icons = [...container.querySelectorAll("fsicon")];
        this._select(container, keep, container, keep.length ? anchor : null);
        if (!box || !icons.length || down.button !== 0) return;
        const controller = new AbortController(), options = { capture: true, signal: controller.signal };
        surface.setPointerCapture(down.pointerId);
        let last = keep;
        const update = event => {
            if (event.pointerId !== down.pointerId) return;
            const x = Math.max(view.left, Math.min(event.clientX, view.right));
            const y = Math.max(view.top, Math.min(event.clientY, view.bottom));
            const left = Math.min(x, down.clientX), right = Math.max(x, down.clientX),
                top = Math.min(y, down.clientY), bottom = Math.max(y, down.clientY);
            if (box.style.display === "none" && right - left <= 3 && bottom - top <= 3) return;
            if (box.parentElement !== desktop) desktop.appendChild(box);
            Object.assign(box.style, {
                display: "block", left: (left - origin.left) / scale + "px", top: (top - origin.top) / scale + "px",
                width: (right - left) / scale + "px", height: (bottom - top) / scale + "px"
            });
            // 命中判定和鼠标均使用视口坐标；只有绘制矩形时才换算桌面缩放。
            const hit = icons.filter(icon => {
                if (!container.contains(icon)) return false;
                const r = icon.getBoundingClientRect();
                return r.left < right && r.right > left && r.top < bottom && r.bottom > top
            });
            const selected = [...new Set([...keep, ...hit])];
            if (last.length !== selected.length || selected.some((icon, i) => last[i] !== icon)) {
                this._select(container, selected, null, selected[0]);
                last = selected
            }
        };
        const finish = event => {
            if (event.pointerId !== undefined && event.pointerId !== down.pointerId) return;
            controller.abort();
            if (surface.hasPointerCapture(down.pointerId)) surface.releasePointerCapture(down.pointerId);
            const commit = event.type === "pointerup";
            if (commit) update(event);
            box.style.display = "none";
            if (!container.isConnected || desktop !== wm._desktop) return;
            const result = (commit ? last : previous).filter(icon => container.contains(icon));
            const focus = result.at(-1);
            this._select(container, result, document.activeElement === container ? focus : null, commit ? result[0] : anchor)
        };
        document.addEventListener("pointermove", update, options);
        for (const type of ["pointerup", "pointercancel", "lostpointercapture"])
            document.addEventListener(type, finish, options);
        document.addEventListener("keydown", event => { if (event.key === "Escape") finish(event) }, options);
        window.addEventListener("blur", finish, options);
        window.addEventListener("shellUserSwitched", finish, options)
    }
    _iconDragHit({ clientX, clientY }) {
        const hit = document.elementFromPoint(clientX, clientY);
        if (!hit?.matches("app.explorer .iframe-focus-overlay")) return hit;
        // 未激活的资源管理器有透明聚焦层，只查找同一窗口内其下方的内容。
        const owner = hit.closest("app.explorer");
        return document.elementsFromPoint(clientX, clientY).find(item => item !== hit && owner.contains(item))
    }
    _beginIconDrag = down => {
        const desktop = down.currentTarget;
        if (desktop !== wm._desktop || ![0, 2].includes(down.button) || !down.isPrimary || down.target.isContentEditable) return;
        const hit = this._iconDragHit(down);
        if (!hit || hit.isContentEditable) return;
        const surface = hit.closest("app.explorer fscontents, scene_iconspace") || (hit === desktop ? desktop : null);
        if (!surface) return;
        const owner = surface.closest("app.explorer")?.explorerWindowInstance;
        if (owner && (owner._isReloading || wm.getOwnedMessage(owner.hWnd))) return;
        const onDesktop = !owner;
        const container = onDesktop ? desktop.querySelector("scene_iconspace") : surface.querySelector("items");
        if (!container || !desktop.contains(container)) return;
        const icon = hit.closest("fsicon");
        if (!icon && hit !== surface && !container.contains(hit)) return;
        // 保留滚动条原有拖动行为。
        if (owner && hit === surface) {
            const rect = surface.getBoundingClientRect(), scale = rect.width / surface.offsetWidth;
            if ((down.clientX - rect.left) / scale >= surface.clientWidth ||
                (down.clientY - rect.top) / scale >= surface.clientHeight) return
        }
        down.preventDefault();
        if (onDesktop) wm.defocusAllWindows();
        else if (owner.window.classList.contains("inactive")) wm.focusWindow(owner.hWnd);
        if (!icon) return this._beginMarquee(down, surface, container);
        const selected = [...container.querySelectorAll("fsicon.selected")];
        const already = selected.includes(icon);
        if (down.button === 0 && wm.primaryModifier(down)) {
            const chosen = already ? selected.filter(item => item !== icon) : [...selected, icon];
            this._select(container, chosen, already ? chosen.at(-1) || container : icon);
            if (already) return
        } else if (down.button === 0 && down.shiftKey) this._selectRange(container, icon);
        else this._select(container, already ? selected : [icon], icon);
        if (down.button !== 0) return;
        const binSelector = 'scene_iconspace > fsicon[data-file-path="RECYCLE_BIN_VIRTUAL"]',
            group = [...container.querySelectorAll("fsicon.selected")],
            canRecycle = group.some(item => this._canRecycle(item));
        icon.setPointerCapture(down.pointerId);
        const bounds = desktop.getBoundingClientRect(),
            scale = bounds.width / desktop.offsetWidth || 1,
            controller = new AbortController(),
            options = { capture: true, signal: controller.signal };
        let ghost, highlight;
        const cancel = () => {
            controller.abort();
            if (icon.hasPointerCapture(down.pointerId)) icon.releasePointerCapture(down.pointerId);
            ghost?.remove();
            highlight?.classList.remove("drop-target-active")
        };
        // 捕获指针后 event.target 始终是源图标，按松手坐标只取最上层，不能穿透遮挡窗口。
        const recycleTarget = hit => {
            if (!hit || !desktop.contains(hit)) return null;
            const binIcon = hit.closest(binSelector);
            if (binIcon) return binIcon;
            const contents = hit.closest("fscontents");
            return contents?.closest("app.explorer")?.explorerWindowInstance?._isRecycleBin() ? contents : null
        };
        document.addEventListener("pointermove", event => {
            if (event.pointerId !== down.pointerId) return;
            if (!icon.isConnected || !(event.buttons & 1)) return cancel();
            if (!ghost) {
                if (Math.max(Math.abs(event.clientX - down.clientX), Math.abs(event.clientY - down.clientY)) <= 3) return;
                ghost = document.createElement("div");
                ghost.style.cssText = "position:absolute;width:32px;height:32px;pointer-events:none;opacity:.65;z-index:999999";
                const image = new Image(32, 32);
                image.src = icon.querySelector("img").src;
                ghost.append(image);
                if (group.length > 1) {
                    const count = document.createElement("span");
                    count.style.cssText = "position:absolute;right:-6px;bottom:-2px;padding:0 3px;background:#316ac5;color:white;border:1px solid white";
                    count.textContent = group.length;
                    ghost.append(count)
                }
                desktop.appendChild(ghost)
            }
            ghost.style.left = (event.clientX - bounds.left) / scale - 16 + "px";
            ghost.style.top = (event.clientY - bounds.top) / scale - 16 + "px";
            const target = canRecycle ? recycleTarget(this._iconDragHit(event)) : null;
            if (target !== highlight) {
                highlight?.classList.remove("drop-target-active");
                highlight = target;
                highlight?.classList.add("drop-target-active")
            }
        }, options);
        document.addEventListener("pointerup", event => {
            if (event.pointerId !== down.pointerId) return;
            cancel();
            if (!icon.isConnected || desktop !== wm._desktop) return;
            if (!ghost) {
                // 拖动前保留组；只有确实单击松手才收为单项，且不触发重命名。
                if (already && selected.length > 1 && !wm.primaryModifier(down) && !down.shiftKey)
                    this._select(container, [icon], icon);
                if (owner && already && selected.length === 1 && hit.closest("icontitle"))
                    owner._requestLabelRename(icon, down);
                if (owner) owner._lastItemClick = event.timeStamp;
                return
            }
            const drop = this._iconDragHit(event);
            if (recycleTarget(drop)) {
                if (canRecycle && group.length === container.querySelectorAll("fsicon.selected").length &&
                    group.every(item => container.contains(item) && item.classList.contains("selected")))
                    this._handleDelete(container, owner);
                return
            }
            if (!onDesktop || !drop || (drop !== desktop && !drop.closest("scene_iconspace"))) return;
            const settings = this._getDesktopSettings();
            if (settings.autoArrange) return;
            let x = Math.max(0, icon.offsetLeft + (event.clientX - down.clientX) / scale),
                y = Math.max(0, icon.offsetTop + (event.clientY - down.clientY) / scale);
            if (settings.alignGrid) {
                x = this._gridMargin.left + Math.max(0, Math.round((x - this._gridMargin.left) / this._gridSize.w)) * this._gridSize.w;
                const {top} = this._desktopGrid(icon.parentElement);
                y = top + Math.max(0, Math.round((y - top) / this._gridSize.h)) * this._gridSize.h
            }
            // 松在图标边缘外时，网格吸附也不能让源图标盖住回收站。
            const grid = this._desktopGrid(container);
            const destinations = group.map(item => ({ item, x: x + item.offsetLeft - icon.offsetLeft, y: y + item.offsetTop - icon.offsetTop }));
            const others = [...container.querySelectorAll("fsicon:not(.selected)")];
            if (destinations.some(pos => pos.x < 0 || pos.y < grid.workTop ||
                pos.x + this._gridSize.w > grid.width || pos.y + this._gridSize.h > grid.bottom ||
                others.some(item => Math.abs(item.offsetLeft - pos.x) < this._gridSize.w &&
                    Math.abs(item.offsetTop - pos.y) < this._gridSize.h))) return;
            for (const pos of destinations) {
                pos.item.style.left = pos.x + "px";
                pos.item.style.top = pos.y + "px";
                this._saveIconPosition(pos.item.dataset.filePath, pos.x, pos.y)
            }
        }, options);
        for (const name of ["pointercancel", "lostpointercapture"]) {
            document.addEventListener(name, event => { if (event.pointerId === down.pointerId) cancel() }, options)
        }
        document.addEventListener("keydown", event => { if (event.key === "Escape") cancel() }, options);
        window.addEventListener("blur", cancel, options);
        window.addEventListener("shellUserSwitched", cancel, options)
    };
    async _refreshView(owner) {
        const desktop = wm._desktop, navigation = owner?._navigationId;
        if (owner) await owner.reload();
        else {
            document.body.style.cursor = "url('res/ui/cursors/background.png') 0 0, url('res/ui/cursors/background.cur'), progress";
            try {
                await this.setupDesktop()
            } finally {
                document.body.style.cursor = ""
            }
        }
        // 对齐旧版：只在手动刷新后闪动新图标，不影响文件名、初次加载或后台同步。
        if (desktop !== wm._desktop || navigation !== owner?._navigationId ||
            matchMedia("(prefers-reduced-motion: reduce)").matches) return;
        const view = owner ? owner.window?.querySelector("fscontents > items") : desktop?.querySelector("scene_iconspace");
        const icons = view?.querySelectorAll("fsicon > icon");
        if (!icons?.length) return;
        // WebKit 首次绘制新列表可能耗尽整个动画；等新图标先上屏，再从首帧计时。
        requestAnimationFrame(() => requestAnimationFrame(() => {
            if (desktop !== wm._desktop || navigation !== owner?._navigationId || !icons[0].isConnected) return;
            const frames = [{ opacity: 1, easing: "ease" }, { opacity: .2, easing: "ease" }, { opacity: 1 }];
            for (const icon of icons) icon.animate?.(frames, 500)
        }))
    }
    async setupDesktop() {
        if (this._isSettingUpDesktop) return void(this._desktopSetupQueued = !0);
        this._isSettingUpDesktop = !0;
        try {
            await this._renderDesktop()
        } finally {
            this._isSettingUpDesktop = !1;
            if (this._desktopSetupQueued) {
                this._desktopSetupQueued = !1;
                setTimeout(() => this.setupDesktop(), 0)
            }
        }
    }
    async _renderDesktop() {
        const e = wm._desktop?.querySelector("scene_iconspace"),
            user = shell._currentUser,
            t = this._getDesktopSettings();
        if (!e) return;
        if (!user || !t.showIcons) return e.replaceChildren();
        await dm.ready();
        const i = "true" === localStorage.getItem(`user_${user}.showHiddenContents`),
            n = `C:/Documents and Settings/${user}/Desktop`,
            g = document.createDocumentFragment(),
            f = (e, i, n, s, m, f, b = null) => {
                const y = this.itemTemplate.content.firstElementChild.cloneNode(!0);
                b && b.name.toLowerCase().endsWith(".lnk") && y.classList.add("shortcut"), y.querySelector("icontitle").textContent = e, setFileIcon(y.querySelector("img"), i), y.addEventListener("dblclick", m), y.dataset.filePath = n, y.dataset.isSystem = String(f), y.dataset.itemType = s, f ? ("回收站" === e && (this._recycleBinIconElement = y.querySelector("img")), y.addEventListener("contextmenu", t => {
                    t.preventDefault(), t.stopPropagation(), "回收站" === e ? this._showRecycleBinContextMenu(t, DiskManager.RECYCLE_BIN_PATH, y, !0) : this._showItemContextMenu(t, n, y, !0)
                })) : y.addEventListener("contextmenu", e => {
                    e.preventDefault(), e.stopPropagation(), this._showItemContextMenu(e, n, y, !0)
                });
                // 外层负责两行截断，内层保留文件名本身的逐行选区。
                const label = document.createElement("span");
                label.className = "desktop-label";
                label.append(y.querySelector("icontitle"));
                y.append(label);
                y.fileVersion = this._fileVersion(b);
                g.appendChild(y)
            };
        f("我的电脑", `res/icons/mycomputer.png?v=${window.CURRENT_APP_VERSION}`, "MY_COMPUTER_VIRTUAL", "folder", () => this.open(""), !0), f("回收站", `res/icons/recycler-empty.png?v=${window.CURRENT_APP_VERSION}`, "RECYCLE_BIN_VIRTUAL", "folder", () => this.open(DiskManager.RECYCLE_BIN_PATH), !0), await this.updateRecycleBinIconState();
        try {
            let e = await dm.open(n);
            if (!e || "folder" !== e.type) try {
                await dm.mkdir(n), e = await dm.open(n)
            } catch (e) {
                return
            }
            let o = await dm.list(n);
            o = o.filter(e => !(this.hiddenFiles.includes(e.name) && !i || e.metadata && e.metadata.hidden && !i)), o = this._sortNodes(o, t.sort);
            for (const e of o) {
                const t = await ExplorerWindow.determineIconName(e),
                    i = "true" === localStorage.getItem(`user_${shell._currentUser}.showFileExtensions`);
                let n = e.name;
                const o = e.name.includes(".") ? e.name.substring(e.name.lastIndexOf(".") + 1).toLowerCase() : "";
                if ("file" === e.type && !i && this.icons[o]) {
                    const e = n.lastIndexOf(".");
                    e > 0 && (n = n.substring(0, e))
                }
                f(n, t.src, e.id, e.type, async () => this._handleItemDoubleClick(e.id, e.type, o, null, null, e), !1, e)
            }
        } catch (e) {}
        if (user !== shell._currentUser || !wm._desktop?.contains(e)) return;
        this._positionDesktopIcons(e, g.children, t);
        e.replaceChildren(g)
    }
    async _reorganizeAndSave(e = null) {
        if (!shell._currentUser) return;
        const t = this._getDesktopSettings(),
            i = e || t.sort,
            n = `C:/Documents and Settings/${shell._currentUser}/Desktop`,
            o = "true" === localStorage.getItem(`user_${shell._currentUser}.showHiddenContents`);
        let s = await dm.list(n);
        s = s.filter(e => !(this.hiddenFiles.includes(e.name) && !o || e.metadata ?.hidden && !o)), this._sortNodes(s, i);
        const a = wm._desktop ?.querySelector("scene_iconspace"),
            l = this._desktopGrid(a),
            r = {};
        let d = 0;
        ["MY_COMPUTER_VIRTUAL", "RECYCLE_BIN_VIRTUAL"].forEach(e => {
            r[e] = this._calculateAutoPosition(d++, l)
        }), s.forEach(e => {
            r[e.id] = this._calculateAutoPosition(d++, l)
        });
        const c = `user_${shell._currentUser}.desktopIconsLayout`;
        localStorage.setItem(c, JSON.stringify(r)), e ? (t.sort = e, this._saveDesktopSettings(t)) : this.setupDesktop()
    }
    _showDesktopContextMenu(e) {
        wm._desktop.querySelectorAll("contextmenu.visible:not(.taskbar-menu)").forEach(e => e.remove());
        const t = this._getDesktopSettings(),
            i = (e, t, i = "normal", n = !1, o = "checkbox") => "divider" === i ? {
                type: "divider"
            } : {
                label: e,
                action: t,
                checked: n,
                checkType: o
            },
            n = e => {
                this._reorganizeAndSave(e)
            },
            o = e => {
                t[e] = !t[e], "autoArrange" === e && !0 === t[e] || "alignGrid" === e && !0 === t[e] ? (this._saveDesktopSettings(t), this._reorganizeAndSave(null)) : this._saveDesktopSettings(t)
            },
            s = [{
                label: "排列图标",
                submenu: [i("名称", () => n("name"), "normal", "name" === t.sort, "radio"), i("大小", () => n("size"), "normal", "size" === t.sort, "radio"), i("类型", () => n("type"), "normal", "type" === t.sort, "radio"), i("修改时间", () => n("modified"), "normal", "modified" === t.sort, "radio"), i("", null, "divider"), i("自动排列", () => o("autoArrange"), "normal", t.autoArrange, "checkbox"), i("对齐到网格", () => o("alignGrid"), "normal", t.alignGrid, "checkbox"), i("", null, "divider"), i("显示桌面图标", () => o("showIcons"), "normal", t.showIcons, "checkbox")],
                isSubmenuHolder: !0
            }, {
                label: "刷新",
                action: () => this._refreshView()
            }, {
                type: "divider"
            }, {
                label: "粘贴",
                action: () => this._handlePaste(`C:/Documents and Settings/${shell._currentUser}/Desktop`, null),
                disabled: !this.clipboard
            }, {
                label: "粘贴快捷方式",
                action: () => {},
                disabled: !0
            }, {
                type: "divider"
            }, {
                label: "新建",
                submenu: [{
                    label: "文件夹",
                    action: () => this._handleNewItem("new-folder", `C:/Documents and Settings/${shell._currentUser}/Desktop`, null)
                }, {
                    label: "文本文档",
                    action: () => this._handleNewItem("new-txt", `C:/Documents and Settings/${shell._currentUser}/Desktop`, null)
                }, {
                    label: "位图图像",
                    action: () => this._handleNewItem("new-bmp", `C:/Documents and Settings/${shell._currentUser}/Desktop`, null)
                }, {
                    type: "divider"
                }, {
                    label: "从计算机上传...",
                    action: () => this._handleNewItem("upload-computer", `C:/Documents and Settings/${shell._currentUser}/Desktop`, null)
                }],
                isSubmenuHolder: !0
            }, {
                type: "divider"
            }, {
                label: "属性",
                action: () => apps.load("desk").then(e => {
                    e && e.start()
                })
            }],
            a = document.createElement("contextmenu");
        a.classList.add("visible"), wm._contextParent = wm._desktop;
        const l = document.createElement("ul");
        s.forEach(e => this._addMenuItemToUl(l, e, a, null)), a.appendChild(l), wm._desktop.appendChild(a), this._positionContextMenu(e, a, wm._desktop)
    }
    async updateRecycleBinIconState() {
        if (!this._recycleBinIconElement) {
            const e = wm._desktop ?.querySelector("scene_iconspace");
            if (e) {
                const t = Array.from(e.querySelectorAll('fsicon[data-is-system="true"]')).find(e => "回收站" === e.querySelector("icontitle") ?.textContent);
                t && (this._recycleBinIconElement = t.querySelector("img"))
            }
            if (!this._recycleBinIconElement) return
        }
        try {
            const e = await dm.getRecycleBinStatus();
            setFileIcon(this._recycleBinIconElement, "res/icons/" + (e.isEmpty ? "recycler-empty.png" : "recycler-full.png") + `?v=${window.CURRENT_APP_VERSION}`)
        } catch (e) {
            setFileIcon(this._recycleBinIconElement, `res/icons/recycler-empty.png?v=${window.CURRENT_APP_VERSION}`)
        }
    }
    _updateContextMenuPasteStates() {
        document.querySelectorAll("app.explorer").forEach(e => {
            const t = e.explorerWindowInstance;
            if (t ?.window) {
                const e = t.window.querySelector("contextmenu.visible");
                if (e) {
                    const t = e.querySelector('li[data-action="paste-clipboard"]');
                    t && t.classList.toggle("disabled", !this.clipboard)
                }
            }
        });
        const e = wm._desktop ?.querySelector("scene_desktop > contextmenu.visible");
        if (e) {
            const t = e.querySelector('li[data-action="paste-clipboard"]');
            t && t.classList.toggle("disabled", !this.clipboard)
        }
    }
    async _getEffectiveFileAssociation(e) {
        const t = `fileAssoc_${e.toLowerCase()}`,
            i = localStorage.getItem(t);
        let n = null,
            o = "未知应用程序",
            s = "default.png";
        if (i) try {
            const e = JSON.parse(i);
            if (e && e.exePath && e.appName) {
                if (n = e.exePath, o = e.appName, n.startsWith("C:/")) try {
                    const e = await dm.open(n);
                    if (e && e.content) {
                        let t = e.content instanceof Blob ? await e.content.text() : e.content;
                        s = JSON.parse(t).icon || "defaultapp.png"
                    }
                } catch (e) {
                    s = "defaultapp.png"
                } else {
                    const e = this.appDisplayInfo[n];
                    e && (s = e.icon)
                }
                return {
                    appId: n,
                    appName: o,
                    icon: s
                }
            }
        } catch (e) {}
        const a = this.openWithDefinitions[e.toLowerCase()];
        if (!a || !a.defaultApp) {
            const t = [];
            for (let i = 0; i < localStorage.length; i++) {
                const n = localStorage.key(i);
                if (n.endsWith("_associations") && JSON.parse(localStorage.getItem(n) || "[]").includes(e.toLowerCase())) {
                    const e = n.replace("installedApp_", "").replace("_associations", ""),
                        i = localStorage.getItem(`installedApp_DisplayName_${e}`);
                    if (i) {
                        const e = `C:/Program Files/${i}/${i}.exe`;
                        t.push({
                            appId: e,
                            appName: i
                        })
                    }
                }
            }
            if (1 === t.length) {
                const e = t[0];
                try {
                    const t = await dm.open(e.appId),
                        i = JSON.parse(await t.content.text());
                    e.icon = i.icon || "defaultapp.png"
                } catch (t) {
                    e.icon = "defaultapp.png"
                }
                return e
            }
        }
        const l = this.openWithDefinitions[e.toLowerCase()];
        if (l && l.defaultApp) {
            const e = l.defaultApp,
                t = this.appDisplayInfo[e];
            if (t) return {
                appId: e,
                appName: t.name,
                icon: t.icon
            }
        }
        return {
            appId: null,
            appName: "未知应用程序",
            icon: "default.png"
        }
    }
    _setupAppHandlers() {
        this.handlers = {};
        const genericExeRunner = async (e, t, i) => {
            await apps.load(e, {
                filePath: e,
                fileNode: i
            })
        };
        this.handlers.exe = this.handlers.cpl = this.handlers.com = this.handlers.bat = genericExeRunner;
        this.handlers.zip = (e, t) => this._handleExtract(e, t ? t.pwd : null);
        this.handlers.theme = this.handlers.msstyles = async (path, _, fileNode) => {
            // 仅接受系统预置的主题、配色与壁纸格式，不把操作文本交给脚本引擎。
            try {
                const content = fileNode ? fileNode.content : await dm.readFile(path);
                if (typeof content !== "string") throw new Error();
                const action = JSON.parse(content)?.action;
                const match = /^themehandler\.changeTheme\('([a-z]+)', '([a-z0-9]+)'\);?(?: themehandler\.changeWallpaper\('(stock-wallpapers\/[a-zA-Z_ ]+\.jpg)', 'stretch'\);)?$/.exec(action);
                if (!match || !Object.hasOwn(themehandler.getThemesData()[match[1]]?.schemes || {}, match[2])) throw new Error();
                await themehandler.changeTheme(match[1], match[2]);
                if (match[3]) await themehandler.changeWallpaper(match[3], "stretch");
            } catch {
                dialogHandler.spawnDialog({ title: "加载主题时出错", text: "此文件不是有效的主题或视觉样式。", icon: "error" });
            }
        };
        this.handlers.lnk = async (filePath, windowReference, fileNode) => {
            const node = fileNode || await dm.open(filePath);
            if (node && "file" === node.type) try {
                let contentStr = node.content;
                if (contentStr instanceof Blob && (contentStr = await contentStr.text()), "string" != typeof contentStr || !contentStr.trim()) return;
                let targetToOpen = null,
                    parsedLinkData = null;
                try {
                    parsedLinkData = JSON.parse(contentStr)
                } catch (e) {}
                if (parsedLinkData ?.action) {
                    if (typeof node.content !== "string") throw new Error("不支持导入的应用程序快捷方式。");
                    await apps.runBuiltinAction(parsedLinkData.action);
                    return;
                }
                if (parsedLinkData ?.target ? targetToOpen = parsedLinkData.target : "string" == typeof contentStr && (contentStr.startsWith("C:/") || contentStr.startsWith("D:/") || contentStr.startsWith("E:/") || contentStr.startsWith("http:") || contentStr.startsWith("https:")) && (targetToOpen = contentStr.trim()), !targetToOpen) throw new Error("快捷方式内容无效或未指定目标。"); {
                    if (shell._currentUser) targetToOpen = targetToOpen.replace("/Default User/", "/" + shell._currentUser + "/").replace("/My Documents/My Pictures", "/我的文档/图片收藏").replace("/My Documents/My Music", "/我的文档/我的音乐").replace("/My Documents", "/我的文档"); const e = targetToOpen.split(".").pop().toLowerCase(),
                        t = "true" === localStorage.getItem("openFoldersInNewWindow"),
                        i = await dm.open(targetToOpen).catch(() => null);
                    if (!i || "file" !== i.type || "exe" !== e && "com" !== e && "bat" !== e)
                        if (i && "file" === i.type) this._handleItemDoubleClick(targetToOpen, i.type, e, null, windowReference, i);
                        else if (i && "folder" === i.type) t || !windowReference ? this.open(targetToOpen) : windowReference ?.navigate ? windowReference.navigate(targetToOpen) : this.open(targetToOpen);
                    else {
                        if (!targetToOpen.startsWith("http:") && !targetToOpen.startsWith("https:")) throw new Error("快捷方式目标不是有效的文件、文件夹或 URL，或者不存在。");
                        await apps.load("iexplore").then(e => {
                            e ?.start && e.start({
                                contents: targetToOpen
                            })
                        })
                    } else await apps.load(targetToOpen, {
                        filePath: targetToOpen,
                        fileNode: i
                    })
                }
            } catch (e) {
                dialogHandler.spawnDialog({
                    title: "打开快捷方式时出错",
                    text: `无法打开快捷方式："${dm.basename(filePath)}"。${e.message}`,
                    icon: "error",
                    buttons: [
                        ["确定", e => wm.closeWindow(e.target.closest("app").id)]
                    ]
                })
            } else dialogHandler.spawnDialog({
                title: "错误",
                text: `找不到快捷方式目标"${dm.basename(filePath)}"，或者它不是文件。`,
                icon: "error",
                buttons: [
                    ["确定", e => wm.closeWindow(e.target.closest("app").id)]
                ]
            })
        };
        for (const e in this.openWithDefinitions) {
            if ("_unknown_" === e || this.handlers[e]) continue;
            const t = this.openWithDefinitions[e];
            t.defaultApp && (this.handlers[e] = async (t, i, n) => {
                const o = (await this._getEffectiveFileAssociation(e)).appId;
                if (!o) return void this._showOpenWithDialog(t, e, n);
                let s = {
                    filePath: t,
                    fileNode: n
                };
                const a = await apps.load(o, s);
                a && "function" == typeof a.start && !a._handledNewDataInLoad && await a.start(s)
            })
        }
    }
    async _handleItemDoubleClick(itemPath, itemType, extension, itemElement, explorerWindowInstance = null, fileNode = null) {
        if ("true" !== itemElement ?.dataset.isSystem)
            if ("folder" === itemType) {
                const e = "true" === localStorage.getItem("openFoldersInNewWindow");
                e || !explorerWindowInstance ? this.open(itemPath) : explorerWindowInstance.navigate(itemPath)
            } else if ("file" === itemType) {
            const extLower = extension.toLowerCase(),
                nodeToPass = fileNode || await dm.open(itemPath);
            // 普通文档只交给关联应用，双击前不读取或解释文件内容。
            if (this.handlers[extLower] && ["exe", "cpl", "com", "bat", "lnk", "theme", "msstyles", "zip", "wsz"].includes(extLower)) return this.handlers[extLower](itemPath, explorerWindowInstance, nodeToPass);
            const association = await this._getEffectiveFileAssociation(extLower);
            if (association && association.appId) {
                const e = await apps.load(association.appId, {
                    filePath: itemPath,
                    fileNode: nodeToPass
                });
                e && "function" == typeof e.start && e.start({
                    filePath: itemPath,
                    fileNode: nodeToPass
                })
            } else this._showOpenWithDialog(itemPath, extLower, nodeToPass)
        }
    }
    open(e = "") {
        const t = this.template.content.firstElementChild.cloneNode(!0),
            i = new ExplorerWindow(t, this.itemTemplate, this, e);
        return wm._windows[i.hWnd] && (wm._windows[i.hWnd].explorerWindowInstance = i), i
    }
    _handleFileShortcut(event, container, owner) {
        // 只由活动的图标视图调用。文字编辑（包括重命名）不走虚拟文件剪贴板。
        if (!wm.primaryModifier(event) || event.altKey || event.shiftKey || event.isComposing) return false;
        const key = event.key.toLowerCase();
        if (!["c", "x", "v", "z"].includes(key)) return false;
        event.preventDefault();
        if (!event.repeat) this._fileCommand(key, container, owner);
        return true
    }
    _fileCommand(key, container, owner) {
        if (this._fileBusy) return;
        if (key === "z") this._undoFiles(owner);
        else if (key === "v") {
            const folder = owner ? owner.pwd : `C:/Documents and Settings/${shell._currentUser}/Desktop`;
            this._handlePaste(folder, owner)
        } else {
            const paths = key === "x" ? this._selectionPaths(container, true) : this._copySelectionPaths(container);
            if (paths.length) this._setClipboard(paths, key === "x" ? "cut" : "copy");
            else if (container.querySelector("fsicon.selected")) {
                this._setClipboard([]);
                xpAlert("选区中包含受保护的项目。请仅选择可操作的文件或文件夹。", key === "x" ? "剪切" : "复制", "error")
            }
        }
    }
    _setClipboard(selection, operation = "copy") {
        const paths = Array.isArray(selection) ? selection.slice() : [selection];
        this.clipboard = paths.length ? { paths, operation, user: shell._currentUser } : null;
        document.dispatchEvent(new CustomEvent("clipboardUpdated", { detail: this.clipboard }))
    }
    _canPaste(folder) {
        const bin = DiskManager.RECYCLE_BIN_PATH;
        return this.clipboard?.user === shell._currentUser && /^[CD]:\//.test(folder) &&
            folder !== bin && !folder.startsWith(bin + "/")
    }
    async _handlePaste(folder, owner) {
        if (this._fileBusy || !this._canPaste(folder)) return;
        const clip = this.clipboard, desktop = wm._desktop;
        const cut = clip.operation === "cut", completed = [];
        this._fileBusy = true;
        document.body.style.cursor = "url('res/ui/cursors/background.png') 0 0, url('res/ui/cursors/background.cur'), progress";
        try {
            owner?.showLoadingOverlay?.(`正在粘贴 ${clip.paths.length} 个项目...`);
            for (const path of clip.paths) {
                if (desktop !== wm._desktop || clip.user !== shell._currentUser) break;
                const destination = cut ? await dm.move(path, folder) : await dm.copy(path, folder);
                completed.push(destination)
            }
        } catch (error) {
            if (desktop === wm._desktop) xpAlert(error.message, "粘贴错误", "error")
        } finally {
            this._fileBusy = false;
            document.body.style.cursor = "";
            if (owner?.window) owner.hideLoadingOverlay?.();
            // 中途失败时只保留尚未移动的部分，不再移动已成功的项目。
            if (cut && clip === this.clipboard) this._setClipboard(clip.paths.slice(completed.length), "cut");
            if (completed.length === clip.paths.length && (!cut || completed.every((path, i) =>
                path !== clip.paths[i] && dm.basename(path) === dm.basename(clip.paths[i]))))
                this._rememberFileUndo(clip.operation, completed, desktop, clip.paths)
        }
    }
    // 仅保留本桌面最近一步可逆操作。新的文件变化、切换用户或重载均作废。
    _rememberFileUndo(operation, paths, desktop, originals = []) {
        if (desktop !== wm._desktop || !paths.length) return;
        const versions = Promise.all(paths.map(async path => {
            const node = await dm.open(path);
            return node && { created: node.createdAt, modified: node.modifiedAt, type: node.type }
        })).catch(() => null);
        this._fileUndo = { operation, paths, desktop, originals, versions }
    }
    async _undoFiles(owner) {
        const undo = this._fileUndo;
        if (!undo || undo.desktop !== wm._desktop || this._fileBusy) return;
        const { operation, paths, originals, desktop } = undo;
        this._fileBusy = true;
        try {
            if (operation === "copy" && !await xpConfirm(`要将刚复制的 ${paths.length} 个项目放入回收站吗？`,
                "确认撤销复制", { center: true, parentHWnd: owner?.hWnd })) return;
            const versions = await undo.versions;
            // 同名项目可能已被其他标签页替换。先校验整组，不覆盖原位，也不永久删除。
            for (const [i, path] of paths.entries()) {
                if (undo !== this._fileUndo || desktop !== wm._desktop) return;
                const node = await dm.open(path), version = versions?.[i];
                if (!node || !version || version.created !== node.createdAt ||
                    version.modified !== node.modifiedAt || version.type !== node.type ||
                    (operation === "cut" && (await dm.open(originals[i]) ||
                        (await dm.open(dm.dirname(originals[i])))?.type !== "folder")))
                    throw new Error("文件或原位置已发生变化，无法撤销。")
            }
            if (undo !== this._fileUndo || desktop !== wm._desktop) return;
            this._fileUndo = null;
            for (const [i, path] of paths.entries()) {
                if (desktop !== wm._desktop) break;
                if (operation === "delete") await dm.restoreFromRecycleBin(path);
                else if (operation === "cut") await dm.move(path, dm.dirname(originals[i]));
                else if (operation === "copy") await dm.moveToRecycleBin(path)
            }
        } catch (error) {
            if (desktop === wm._desktop) xpAlert(error.message, "无法撤销", "error")
        } finally {
            this._fileBusy = false
        }
    }
    _refreshAfterUpload(t, i) {
        let refreshed = !1;
        document.querySelectorAll("app.explorer").forEach(el => {
            const inst = el.explorerWindowInstance;
            if (inst && inst.pwd === t) { inst.reload(); refreshed = !0; }
        });
        if (i && !refreshed) i.reload();
        if (!i || (shell._currentUser && t === `C:/Documents and Settings/${shell._currentUser}/Desktop`)) this.setupDesktop();
    }
    async _uploadFiles(e, t, i) {
        // e: FileList / File[] / [{file, relPath}]（拖放文件夹时 relPath 带子目录）
        const items = Array.from(e || []).map(x => x && x.file ? x : { file: x, relPath: x && x.name });
        if (!items.length) return;
        const destName = dm.basename(t) || t;
        const hb = window.HostBridge || {};
        const maxFile = hb.MAX_FILE_SIZE || 50 * 1024 * 1024;
        const maxTotal = hb.MAX_TOTAL_SIZE || 200 * 1024 * 1024;
        const fmt = hb.formatSize || (n => Math.round(n / 1024 / 1024) + " MB");
        const skipped = [];
        let total = 0;
        const accepted = items.filter(({ file, relPath }) => {
            const reason = hb.checkFileSize ? hb.checkFileSize(file, total) : (file.size > maxFile ? "文件超过单个 " + fmt(maxFile) + " 上限" : total + file.size > maxTotal ? "本次总大小超过 " + fmt(maxTotal) + " 上限" : null);
            if (reason) { skipped.push(relPath + "（" + reason + "）"); return false; }
            total += file.size;
            return true;
        });
        if (!accepted.length) {
            dialogHandler.spawnDialog({
                icon: "error",
                title: "无法复制",
                text: "以下文件未复制：<br>" + skipped.join("<br>"),
                buttons: [["确定", e => wm.closeWindow(e.target.closest("app").id)]]
            });
            return;
        }
        const progressBox = document.createElement("div");
        progressBox.innerHTML = `<p>正在复制到 ${destName}...</p><progress value="0" max="100" style="width: 100%;"></progress><p id="upload-status-text" style="font-size: 11px; margin-top: 5px; min-height: 1.2em;"></p>`;
        const progressWnd = dialogHandler.spawnDialog({
            title: "正在复制...",
            text: progressBox.innerHTML,
            icon: "info",
            noClose: !0,
            buttons: []
        });
        const progressEl = wm._windows[progressWnd] ?.querySelector("progress");
        const statusEl = wm._windows[progressWnd] ?.querySelector("#upload-status-text");
        let done = 0;
        try {
            // 自动编号时为同批的原名留位；只有目录能复用已分配的路径。
            const incoming = new Set(accepted.map(({ relPath }) => relPath.split("/")[0]));
            const reserved = new Set();
            const directories = new Map();
            const reservePath = async (dir, name) => {
                const dot = name.lastIndexOf(".");
                const base = dot > 0 ? name.slice(0, dot) : name;
                const ext = dot > 0 ? name.slice(dot) : "";
                for (let n = 0; ; n++) {
                    const candidate = n ? `${base} (${n})${ext}` : name;
                    if (n && dir === t && incoming.has(candidate)) continue;
                    const path = dm.join(dir, candidate);
                    if (reserved.has(path) || await dm.open(path)) continue;
                    reserved.add(path);
                    return path;
                }
            };
            for (const { file, relPath } of accepted) {
                statusEl && (statusEl.textContent = `正在复制：${relPath}`);
                const parts = relPath.split("/");
                const filename = parts.pop();
                let dir = t, sourceDir = "";
                for (const part of parts) {
                    sourceDir += "/" + part;
                    if (!directories.has(sourceDir)) {
                        const path = await reservePath(dir, part);
                        await dm.mkdir(path, { suppressEvents: !0 });
                        directories.set(sourceDir, path);
                    }
                    dir = directories.get(sourceDir);
                }
                await dm.writeFile(await reservePath(dir, filename), file, { suppressEvents: !0 });
                done++;
                progressEl && (progressEl.value = Math.round(done / accepted.length * 100));
            }
            this._refreshAfterUpload(t, i);
            wm._windows[progressWnd] && wm.closeWindow(progressWnd);
            dialogHandler.spawnDialog({
                icon: skipped.length ? "warning" : "info",
                title: "复制完成",
                text: `已将 ${done} 个文件复制到 ${destName}。` + (skipped.length ? "<br><br>以下文件未复制：<br>" + skipped.join("<br>") : ""),
                buttons: [["确定", e => wm.closeWindow(e.target.closest("app").id)]]
            });
        } catch (err) {
            wm._windows[progressWnd] && wm.closeWindow(progressWnd);
            this._refreshAfterUpload(t, i);
            dialogHandler.spawnDialog({
                icon: "error",
                text: `无法复制文件：${err.message}`,
                title: "复制错误"
            });
        }
    }
    async _handleNewItem(e, t, i) {
        const n = () => i ?.hideLoadingOverlay ?.();
        document.body.style.cursor = "url('res/ui/cursors/background.png') 0 0, url('res/ui/cursors/background.cur'), progress";
        try {
            let s, a, l, r = !1;
            switch (e) {
                case "new-folder":
                    s = "新建文件夹", a = "", l = null;
                    break;
                case "new-txt":
                    s = "新建文本文档", a = ".txt", l = "";
                    break;
                case "new-bmp":
                    s = "新建位图图像", a = ".bmp", l = new Blob([], {
                        type: "image/bmp"
                    });
                    break;
                case "upload-computer":
                    r = !0;
                    break;
                default:
                    return
            }
            if (r) {
                const e = document.createElement("input");
                e.type = "file", e.multiple = !0, e.onchange = e => {
                    this._uploadFiles(e.target.files, t, i)
                }, e.click()
            } else {
                let r = s + a,
                    d = 1,
                    c = dm.join(t, r);
                for (; await dm.open(c);) r = `${s} (${d})${a}`, c = dm.join(t, r), d++;
                o = `正在创建"${r}"...`, i ?.showLoadingOverlay ?.(o), "new-folder" === e ? await dm.mkdir(c) : await dm.writeFile(c, l), n();
                const p = !i && t.startsWith(`C:/Documents and Settings/${shell._currentUser}/Desktop`);
                this._deferRename(250, () => {
                    if (!p && (i?.pwd !== t || !i.window?.matches(":not(.inactive, .minimized)"))) return;
                    const items = p ? wm._desktop.querySelector("scene_iconspace") : i.window.querySelector("items");
                    const icon = Array.from(items.querySelectorAll("fsicon")).find(item => item.dataset.filePath === c);
                    if (icon) this._initiateRename(icon, c, p)
                })
            }
        } catch (e) {
            n(), dialogHandler.spawnDialog({
                icon: "error",
                text: `无法创建项目：${e.message}`,
                title: "错误"
            })
        } finally {
            document.body.style.cursor = ""
        }
        var o
    }
    // 等待新建项目渲染或排除双击时，后续操作优先，不能事后抢回编辑焦点。
    _deferRename(delay, run) {
        const controller = new AbortController(), options = { capture: true, signal: controller.signal };
        const timer = setTimeout(() => {
            controller.abort();
            run()
        }, delay);
        const cancel = () => {
            clearTimeout(timer);
            controller.abort()
        };
        for (const name of ["pointerdown", "keydown", "dblclick", "contextmenu"])
            document.addEventListener(name, cancel, options);
        window.addEventListener("blur", cancel, { signal: controller.signal });
        window.addEventListener("shellUserSwitched", cancel, options)
    }
    async _initiateRename(e, t, i = !1) {
        const n = e.querySelector("icontitle"),
            o = n.textContent,
            s = dm.basename(t);
        n.style.pointerEvents = "auto", n.spellcheck = !1, n.contentEditable = !0, n.textContent = s, n.focus();
        const a = window.getSelection(),
            l = document.createRange();
        let r = s.length;
        if ("true" !== localStorage.getItem(shell._currentUser ? `user_${shell._currentUser}.showFileExtensions` : "showFileExtensions") && s.includes(".")) {
            const e = s.lastIndexOf(".");
            e > 0 && (r = e)
        }
        try {
            l.setStart(n.firstChild || n, 0), l.setEnd(n.firstChild || n, r)
        } catch (e) {
            l.selectNodeContents(n)
        }
        a.removeAllRanges(), a.addRange(l);
        const d = async event => {
                n.removeEventListener("blur", d), n.removeEventListener("keydown", c), document.removeEventListener("pointerdown", p, !0), n.contentEditable = !1, n.style.pointerEvents = "";
                const e = n.textContent.trim();
                if (event?.key !== "Escape" && e && e !== s) try {
                    await dm.rename(t, e)
                } catch (e) {
                    n.textContent = o, dialogHandler.spawnDialog({
                        title: "重命名错误",
                        text: e.message,
                        icon: "error",
                        buttons: [
                            ["确定", e => wm.closeWindow(e.target.closest("app").id)]
                        ]
                    })
                } else n.textContent = o
            },
            c = e => {
                if (e.isComposing || (e.key !== "Enter" && e.key !== "Escape")) return;
                e.preventDefault();
                d(e);
                const icon = n.closest("fsicon.selected");
                if (icon?.closest("app.explorer:not(.inactive, .minimized), scene_iconspace")) icon.focus({preventScroll: true})
            },
            p = e => {
                e.target !== n && d()
            };
        n.addEventListener("blur", d), n.addEventListener("keydown", c), document.addEventListener("pointerdown", p, !0)
    }
    _canPermanentlyDelete(icon, owner) {
        const path = icon.dataset.filePath, bin = DiskManager.RECYCLE_BIN_PATH;
        // 只接受回收站当前窗口的直属项目，不放宽剪切、复制、重命名共用的 _canRecycle。
        return owner?._isRecycleBin() && icon.closest("app.explorer") === owner.window &&
            icon.dataset.isSystem !== "true" && path?.startsWith(bin + "/") && dm.dirname(path) === bin
    }
    async _handleDelete(container, owner) {
        if (this._fileBusy || !container?.isConnected) return;
        const desktop = wm._desktop, selected = [...container.querySelectorAll("fsicon.selected")];
        const permanent = owner?._isRecycleBin();
        const eligible = icon => permanent ? this._canPermanentlyDelete(icon, owner) : this._canRecycle(icon);
        const icons = selected.filter(eligible);
        if (!icons.length || (permanent && icons.length !== selected.length)) return;
        const paths = icons.map(icon => icon.dataset.filePath);
        const skipped = selected.length - paths.length;
        const target = selected.length === 1 ? "“" + dm.basename(paths[0]) + "”" : "这 " + paths.length + " 个项目";
        const title = permanent ? "确认永久删除" : "确认删除文件";
        const message = permanent ? "确定要永久删除" + target + "吗？此操作无法撤销。" :
            "确定要将" + target + "放入回收站吗？" + (skipped ? "（另有 " + skipped + " 个受保护项目将保留。）" : "");
        const focus = selected.includes(document.activeElement) ? document.activeElement : icons[0];
        const recycled = [];
        let deleted = 0;
        this._fileBusy = true;
        try {
            const yes = await xpConfirm(message, title, { center: true, parentHWnd: owner?.hWnd });
            if (desktop !== wm._desktop || !container.isConnected) return;
            if (!yes) {
                // 取消后保留整组选区，且不抢走其他前台应用的焦点。
                const active = desktop.querySelector("app:not(.inactive, .minimized)");
                if (document.activeElement === document.body && (!active || active === owner?.window) && container.contains(focus))
                    focus.focus({ preventScroll: true });
                return
            }
            // 提示期间可能刷新、切换目录或改变选区。先复核全部，再按快照串行处理，
            // 不能在第一项触发 fileChanged 并重绘视图后重新查找选区。
            const versions = await Promise.all(paths.map(async path => this._fileVersion(await dm.open(path))));
            if (desktop !== wm._desktop || !container.isConnected) return;
            if (selected.length !== container.querySelectorAll("fsicon.selected").length ||
                selected.some(icon => !container.contains(icon) || !icon.classList.contains("selected")) ||
                icons.some((icon, i) => !versions[i] || versions[i] !== icon.fileVersion ||
                    icon.dataset.filePath !== paths[i] || !eligible(icon)))
                return xpAlert("所选项目已更改，请重新选择。", title, "error");
            document.body.style.cursor = "url('res/ui/cursors/background.png') 0 0, url('res/ui/cursors/background.cur'), progress";
            owner?.showLoadingOverlay(permanent ? "正在永久删除" + target + "..." : "正在将" + target + "放入回收站...");
            for (const [i, path] of paths.entries()) {
                if (desktop !== wm._desktop) break;
                if (permanent) {
                    // 前一项可能耗时较长，不能永久删除期间被同名替换的后续项目。
                    if (i && this._fileVersion(await dm.open(path)) !== versions[i])
                        throw new Error("所选项目已更改，请重新选择。");
                    if (desktop !== wm._desktop || !container.isConnected || !owner._isRecycleBin()) break;
                    await dm.permanentDelete(path);
                    deleted++
                } else recycled.push(await dm.moveToRecycleBin(path))
            }
        } catch (error) {
            const progress = deleted ? "已永久删除 " + deleted + " 个项目。" :
                recycled.length ? "已将 " + recycled.length + " 个项目放入回收站。" : "";
            xpAlert(progress + error.message, "错误", "error")
        } finally {
            this._fileBusy = false;
            if (owner?.window) owner.hideLoadingOverlay();
            document.body.style.cursor = "";
            if (recycled.length) this._rememberFileUndo?.("delete", recycled, desktop)
        }
    }
    async _showOpenWithDialog(e, t, i = null) {
        const n = document.createElement("template");
        n.innerHTML = this.openWithDialogTemplate;
        const o = n.content.firstElementChild.cloneNode(!0),
            s = o.querySelector("#ow-filename"),
            a = o.querySelector(".ow-file-icon"),
            l = o.querySelector("#ow-recommended-programs"),
            r = o.querySelector("#ow-other-programs"),
            d = o.querySelector("#ow-ok-btn"),
            c = o.querySelector("#ow-cancel-btn"),
            p = o.querySelector("#ow-look-on-web"),
            m = i || await dm.open(e);
        if (s.textContent = m ? m.name : dm.basename(e), m) {
            const e = await ExplorerWindow.determineIconName(m);
            a.src = e.src
        } else a.src = "res/icons/default.png";
        let u = null,
            h = null;
        const w = (t || "").toLowerCase(),
            g = this.openWithDefinitions[w] || this.openWithDefinitions._unknown_;
        if ("exe" === w || "lnk" === w) {
            const e = o.querySelector("form");
            e && (e.style.display = "none")
        }
        const f = new Map;
        for (let e = 0; e < localStorage.length; e++) {
            const t = localStorage.key(e);
            if (t.startsWith("installedApp_DisplayName_")) {
                t.substring(25);
                const e = localStorage.getItem(t);
                if (e) {
                    const t = `C:/Program Files/${e}`;
                    f.set(e, {
                        name: e,
                        exePath: `${t}/${e}.exe`,
                        icon: `${t}/icon.png`
                    })
                }
            }
        }
        const b = async (e, t) => {
                const i = document.createElement("li");
                i.style.cssText = "display: flex; align-items: center; padding: 3px 5px; cursor: url('/res/ui/cursors/default.png') 0 0, url('/res/ui/cursors/default.cur'), default; user-select: none; border: 1px solid transparent;";
                const n = document.createElement("img"),
                    s = t.icon.startsWith("C:/") ? dm.getVfsUrl(t.icon) : `res/icons/${t.icon}`;
                n.src = s, n.alt = "", n.style.cssText = "width: 16px; height: 16px; margin-right: 5px; object-fit: contain;";
                const a = document.createElement("span");
                return a.textContent = t.name, i.appendChild(n), i.appendChild(a), i.dataset.appId = e, i.onclick = () => {
                    o.querySelectorAll(".ow-program-list-box-inline li.selected").forEach(e => {
                        e.classList.remove("selected"), e.style.backgroundColor = "", e.style.color = "";
                        const t = e.querySelector("img");
                        t && (t.style.filter = "")
                    }), i.classList.add("selected"), i.style.backgroundColor = "var(--selected-bg, #316AC5)", i.style.color = "var(--selected-text, white)", n.style.filter = "brightness(0) invert(1)", u = e, h = t, d.classList.remove("disabled")
                }, i.ondblclick = () => {
                    u = e, h = t, d.click()
                }, i
            },
            y = { ...this.appDisplayInfo
            };
        f.forEach((e, t) => {
            y[e.exePath] = e
        });
        const x = new Set(g.recommended || []);
        for (const e in y) {
            const t = y[e],
                i = await b(e, t);
            i && (x.has(e) || g === this.openWithDefinitions._unknown_ && this.appDisplayInfo[e] ? l.appendChild(i) : r.appendChild(i))
        }
        const v = wm.createNewWindow("openWithDialog", o, {
            skipIteratedPosition: !0,
            noTaskbarButton: !0
        });
        wm.setCaption(v, "打开方式"), wm.setSize(v, 380, "auto"), wm.setDialog(v), wm.removeIcon(v), d.onclick = async () => {
            if (u && h) {
                const t = o.querySelector("#ow-always-use-checkbox");
                if (t && t.checked && "exe" !== w && "lnk" !== w) {
                    const e = `fileAssoc_${w}`,
                        t = {
                            appName: h.name,
                            exePath: u
                        },
                        i = localStorage.getItem(e),
                        n = JSON.stringify(t);
                    localStorage.setItem(e, n), window.dispatchEvent(new StorageEvent("storage", {
                        key: e,
                        oldValue: i,
                        newValue: n,
                        storageArea: localStorage
                    }))
                }
                const i = await apps.load(u, {
                    filePath: e,
                    fileNode: m
                });
                i && "function" == typeof i.start && i.start({
                    filePath: e,
                    fileNode: m
                }), wm.closeWindow(v)
            }
        }, c.onclick = () => wm.closeWindow(v), p.onclick = e => {
            e.preventDefault(), apps.load("iexplore").then(e => {
                e ?.start && e.start({
                    contents: `https://www.google.com/search?q=open+${t}+file+online`
                })
            })
        }
    }
    _myComputerMenuItems() {
        // “我的电脑”是虚拟根目录，不对它执行普通文件的删除、重命名等命令。
        const open = () => this.open("");
        return [
            { label: "打开", default: true, action: open },
            { label: "资源管理器", action: open },
            { label: "搜索...", disabled: true },
            { label: "管理", disabled: true },
            { type: "divider" },
            { label: "映射网络驱动器...", disabled: true },
            { label: "断开网络驱动器...", disabled: true },
            { type: "divider" },
            { label: "创建快捷方式", disabled: true },
            { label: "删除", disabled: true },
            { label: "重命名", disabled: true },
            { type: "divider" },
            { label: "属性", action: () => this._showProperties("MY_COMPUTER_VIRTUAL") }
        ]
    }
    async _showItemContextMenu(e, t, i, n = !1) {
        wm._desktop.querySelectorAll("contextmenu.visible:not(.taskbar-menu)").forEach(e => e.remove());
        const o = document.createElement("contextmenu");
        o.classList.add("visible");
        const s = document.createElement("ul"),
            a = i.dataset.itemType,
            l = "true" === i.dataset.isSystem,
            r = n ? null : i.closest("app.explorer") ?.explorerWindowInstance,
            d = !n && r && r.pwd === DiskManager.RECYCLE_BIN_PATH,
            c = "file" === a ? dm.basename(t).split(".").pop().toLowerCase() : "",
            p = ["jpg", "jpeg", "png", "gif", "bmp"].includes(c);
        let m;
        const container = i.closest("items, scene_iconspace");
        if (!i.classList.contains("selected")) this._select(container, [i], i);
        const paths = this._selectionPaths(container);
        const editable = this._selectionPaths(container, true);
        const copyable = this._copySelectionPaths(container);
        const u = paths.length === 1 && "file" === a ? await dm.open(t) : null;
        if (paths.length > 1 && d) {
            m = [
                { label: "还原", default: true, action: () => r._restoreRecycleItems(paths) },
                { type: "divider" },
                { label: "删除", action: () => this._handleDelete(container, r) }
            ]
        } else if (paths.length > 1 && (!r || r.pwd)) {
            m = [
                { label: "剪切", action: () => this._setClipboard(editable, "cut"), disabled: !editable.length },
                { label: "复制", action: () => this._setClipboard(copyable, "copy"), disabled: !copyable.length },
                { type: "divider" },
                { label: "删除", action: () => this._handleDelete(container, r),
                    disabled: ![...container.querySelectorAll("fsicon.selected")].some(icon => this._canRecycle(icon)) },
                { label: "重命名", disabled: true }
            ]
        } else if (l && t === "MY_COMPUTER_VIRTUAL") {
            m = this._myComputerMenuItems()
        } else if (l && r?.pwd === "") {
            m = [{ label: "打开", default: true, action: i.ondblclick },
                 { type: "divider" },
                 { label: "属性", action: () => this._showProperties(t) }]
        } else if (d) m = [{
            label: "还原",
            action: async () => {
                r && r.showLoadingOverlay(`正在还原"${dm.basename(t)}"...`), document.body.style.cursor = "url('res/ui/cursors/background.png') 0 0, url('res/ui/cursors/background.cur'), progress";
                try {
                    await dm.restoreFromRecycleBin(t)
                } catch (e) {
                    dialogHandler.spawnDialog({
                        title: "还原错误",
                        text: e.message,
                        icon: "error"
                    })
                } finally {
                    r && r.hideLoadingOverlay(), document.body.style.cursor = ""
                }
            },
            default: !0
        }, {
            type: "divider"
        }, {
            label: "剪切",
            disabled: !0
        }, {
            label: "复制",
            disabled: !0
        }, {
            type: "divider"
        }, {
            label: "删除",
            action: () => this._handleDelete(container, r)
        }, {
            label: "重命名",
            disabled: !0
        }, {
            type: "divider"
        }, {
            label: "属性",
            action: async () => {
                const e = await dm.open(t);
                e ?.metadata ?.originalPath ? dialogHandler.spawnDialog({
                    title: `${e.name} 属性`,
                    text: `原始位置：${e.metadata.originalPath}<br>删除日期：${new Date(e.metadata.recycledAt||0).toLocaleString()}<br>类型：${"folder"===e.type?"文件夹":"文件"}`,
                    icon: "info"
                }) : this._showProperties(t)
            }
        }];
        else {
            if (l && "RECYCLE_BIN_VIRTUAL" === t) return void this._showRecycleBinContextMenu(e, DiskManager.RECYCLE_BIN_PATH, i, n);
            let o = [],
                s = [];
            if ("file" === a) {
                const e = this.openWithDefinitions[c] || this.openWithDefinitions._unknown_,
                    i = await this._getEffectiveFileAssociation(c),
                    n = new Set(e.recommended || []);
                for (let e = 0; e < localStorage.length; e++) {
                    const t = localStorage.key(e);
                    if (t.endsWith("_associations") && JSON.parse(localStorage.getItem(t) || "[]").includes(c)) {
                        const e = t.replace("installedApp_", "").replace("_associations", ""),
                            i = localStorage.getItem(`installedApp_DisplayName_${e}`);
                        if (i) {
                            const e = `C:/Program Files/${i}/${i}.exe`;
                            n.add(e)
                        }
                    }
                }
                for (const e of n) {
                    let n = this.appDisplayInfo[e];
                    if (!n && e.startsWith("C:/") && e.toLowerCase().endsWith(".exe")) try {
                        const t = await dm.open(e);
                        let i = "string" == typeof t.content ? t.content : await t.content.text();
                        const o = JSON.parse(i);
                        n = {
                            name: dm.basename(e).replace(/\.exe$/i, ""),
                            icon: o.icon || "defaultapp.png"
                        }
                    } catch (e) {
                        continue
                    }
                    if (n) {
                        const s = async () => {
                            const i = await apps.load(e, {
                                filePath: t,
                                fileNode: u
                            });
                            i && "function" == typeof i.start && i.start({
                                filePath: t,
                                fileNode: u
                            })
                        };
                        o.push({
                            label: n.name,
                            action: s,
                            default: i.appId === e
                        })
                    }
                }
                o.length > 0 && o.push({
                    type: "divider"
                }), o.push({
                    label: "选择程序...",
                    action: () => this._showOpenWithDialog(t, c, u)
                })
            }
            m = "zip" === c ? [{
                label: "全部提取...",
                action: () => this._handleExtract(t, n ? `C:/Documents and Settings/${shell._currentUser}/Desktop` : r.pwd),
                default: !0
            }, {
                type: "divider"
            }] : [{
                label: "打开",
                action: () => this._handleItemDoubleClick(t, a, c, i, r, u),
                default: !0
            }], "file" === a && o.length > 0 && m.push({
                label: "打开方式",
                submenu: o,
                isSubmenuHolder: !0
            }), "folder" !== a || l || m.push({
                label: "资源管理器",
                action: () => this.open(t)
            }), s.push({
                label: "压缩(zipped)文件夹",
                action: () => this._handleCompress(t, n ? `C:/Documents and Settings/${shell._currentUser}/Desktop` : r.pwd)
            }), s.push({
                label: "本地计算机（下载）",
                action: () => this._handleDownload(t)
            }), m.push({
                label: "发送到",
                submenu: s,
                isSubmenuHolder: !0
            }), p && !l && "file" === a && (m.push({
                type: "divider"
            }), m.push({
                label: "设为桌面背景",
                action: async () => {
                    if (document.body.style.cursor = "url('res/ui/cursors/background.png') 0 0, url('res/ui/cursors/background.cur'), progress", !shell._currentUser) return;
                    const e = `user_${shell._currentUser}`;
                    localStorage.setItem(`${e}.customWallpaperPath`, t), localStorage.setItem(`${e}.userWallpaper`, t), localStorage.setItem(`${e}.userWallpaperMode`, "stretch");
                    const i = localStorage.getItem(`${e}.desktopBgColor`) || getComputedStyle(document.documentElement).getPropertyValue("--desktop").trim();
                    await themehandler.changeWallpaper(t, "stretch", i), document.body.style.cursor = ""
                }
            })), m.push({
                type: "divider"
            }), m.push({
                label: "剪切",
                action: () => this._setClipboard(editable, "cut"),
                disabled: !editable.length
            }, {
                label: "复制",
                action: () => this._setClipboard(copyable, "copy"),
                disabled: !copyable.length
            }, {
                type: "divider"
            }, {
                label: "删除",
                action: () => this._handleDelete(container, r),
                disabled: !editable.length
            }, {
                label: "重命名",
                action: () => this._initiateRename(i, t, n),
                disabled: !editable.length
            }, {
                type: "divider"
            }, {
                label: "属性",
                action: () => this._showProperties(t)
            }), m = m.filter(Boolean)
        }
        m.forEach(e => this._addMenuItemToUl(s, e, o, r)), o.appendChild(s);
        const h = n ? wm._desktop : r.window;
        h.appendChild(o), this._positionContextMenu(e, o, h)
    }
    _showRecycleBinContextMenu(e, t, i, n = !1) {
        wm._desktop.querySelectorAll("contextmenu.visible:not(.taskbar-menu)").forEach(e => e.remove());
        const o = document.createElement("contextmenu");
        o.classList.add("visible");
        const s = document.createElement("ul");
        [{
            label: "打开",
            action: () => this.open(t),
            default: !0
        }, {
            label: "资源管理器",
            action: () => this.open(t)
        }, {
            type: "divider"
        }, {
            label: "清空回收站",
            action: async () => {
                const e = await dm.getRecycleBinStatus();
                e.isEmpty ? dialogHandler.spawnDialog({
                    title: "回收站",
                    text: "回收站已经是空的。",
                    icon: "info",
                    buttons: [
                        ["确定", e => wm.closeWindow(e.target.closest("app").id)]
                    ]
                }) : dialogHandler.spawnDialog({
                    title: "确认操作",
                    center: true,
                    text: `确定要永久删除回收站中的全部 ${e.count} 个项目吗？`,
                    icon: "warning",
                    buttons: [
                        ["是", async e => {
                            wm.closeWindow(e.target.closest("app").id), document.body.style.cursor = "url('res/ui/cursors/background.png') 0 0, url('res/ui/cursors/background.cur'), progress";
                            try {
                                const e = await dm.list(t);
                                for (const t of e) await dm.permanentDelete(t.id);
                                shell.playSystemSound("recycle")
                            } catch (e) {
                                dialogHandler.spawnDialog({
                                    title: "错误",
                                    text: `无法清空回收站：${e.message}`,
                                    icon: "error",
                                    buttons: [
                                        ["确定", e => wm.closeWindow(e.target.closest("app").id)]
                                    ]
                                })
                            } finally {
                                document.body.style.cursor = ""
                            }
                        }],
                        ["否", e => wm.closeWindow(e.target.closest("app").id)]
                    ]
                })
            }
        }, {
            type: "divider"
        }, {
            label: "属性",
            action: () => this._showProperties("RECYCLE_BIN_VIRTUAL")
        }].forEach(e => this._addMenuItemToUl(s, e, o, null)), o.appendChild(s);
        const a = wm._desktop;
        a.appendChild(o), this._positionContextMenu(e, o, a)
    }
    async _showFolderBackgroundContextMenu(e, t, i) {
        wm._desktop.querySelectorAll("contextmenu.visible:not(.taskbar-menu)").forEach(e => e.remove());
        const n = document.createElement("contextmenu");
        n.classList.add("visible");
        const o = document.createElement("ul"),
            s = i && i.pwd === DiskManager.RECYCLE_BIN_PATH;
        let a;
        if (i && i.pwd === "") a = [
            { label: "刷新", action: () => this._refreshView(i) },
            { type: "divider" },
            { label: "属性", action: () => this._showProperties("MY_COMPUTER_VIRTUAL") }
        ];
        else if (s) a = [{
            label: "清空回收站",
            action: async () => {
                const e = await dm.getRecycleBinStatus();
                e.isEmpty ? dialogHandler.spawnDialog({
                    title: "回收站",
                    text: "回收站已经是空的。",
                    icon: "info",
                    buttons: [
                        ["确定", e => wm.closeWindow(e.target.closest("app").id)]
                    ]
                }) : dialogHandler.spawnDialog({
                    title: "确认操作",
                    center: true,
                    parentHWnd: i?.hWnd,
                    text: `确定要永久删除回收站中的全部 ${e.count} 个项目吗？`,
                    icon: "warning",
                    buttons: [
                        ["是", async e => {
                            wm.closeWindow(e.target.closest("app").id), document.body.style.cursor = "url('res/ui/cursors/background.png') 0 0, url('res/ui/cursors/background.cur'), progress", i && i.showLoadingOverlay("正在清空回收站...");
                            try {
                                const e = await dm.list(DiskManager.RECYCLE_BIN_PATH);
                                for (const t of e) await dm.permanentDelete(t.id);
                                shell.playSystemSound("recycle")
                            } catch (e) {
                                dialogHandler.spawnDialog({
                                    title: "错误",
                                    text: `无法清空回收站：${e.message}`,
                                    icon: "error",
                                    buttons: [
                                        ["确定", e => wm.closeWindow(e.target.closest("app").id)]
                                    ]
                                })
                            } finally {
                                document.body.style.cursor = "", i && i.hideLoadingOverlay()
                            }
                        }],
                        ["否", e => wm.closeWindow(e.target.closest("app").id)]
                    ]
                })
            }
        }, {
            type: "divider"
        }, {
            label: "刷新",
            action: () => this._refreshView(i)
        }, {
            type: "divider"
        }, {
            label: "粘贴",
            action: () => {},
            disabled: !0
        }, {
            type: "divider"
        }, {
            label: "新建",
            submenu: [],
            isSubmenuHolder: !0,
            disabled: !0
        }, {
            type: "divider"
        }, {
            label: "属性",
            action: () => this._showProperties(DiskManager.RECYCLE_BIN_PATH)
        }];
        else {
            const e = [{
                    label: "压缩(zipped)文件夹",
                    action: () => this._handleCompress(t, t)
                }, {
                    label: "本地计算机（下载）",
                    action: () => this._handleDownload(t)
                }],
                n = [{
                    label: "文件夹",
                    action: () => this._handleNewItem("new-folder", t, i)
                }, {
                    label: "文本文档",
                    action: () => this._handleNewItem("new-txt", t, i)
                }, {
                    label: "位图图像",
                    action: () => this._handleNewItem("new-bmp", t, i)
                }, {
                    type: "divider"
                }, {
                    label: "从计算机上传...",
                    action: () => this._handleNewItem("upload-computer", t, i)
                }];
            a = [{
                label: "刷新",
                action: () => this._refreshView(i)
            }, {
                type: "divider"
            }, {
                label: "粘贴",
                action: () => this._handlePaste(t, i),
                disabled: !this._canPaste(t),
                id: "contextmenu-paste-item"
            }, {
                type: "divider"
            }, {
                label: "新建",
                submenu: n,
                isSubmenuHolder: !0
            }, {
                label: "发送到",
                submenu: e,
                isSubmenuHolder: !0
            }, {
                type: "divider"
            }, {
                label: "属性",
                action: () => this._showProperties(t)
            }]
        }
        a.forEach(e => this._addMenuItemToUl(o, e, n, i)), n.appendChild(o);
        const l = i ? i.window : wm._desktop;
        l.appendChild(n), this._positionContextMenu(e, n, l), s || this._updateContextMenuPasteStates()
    }
    _addMenuItemToUl(e, t, i, n) {
        if (!t) return;
        const o = document.createElement("li");
        if ("divider" === t.type) o.className = "divider";
        else {
            if (t.id) o.id = t.id;
            if (t.disabled) {
                o.classList.add("disabled");
                o.setAttribute("aria-disabled", "true")
            }
            if (t.default) o.style.fontWeight = "bold";
            if (t.checked) {
                const e = document.createElement("div");
                e.style.gridColumn = "1", e.style.gridRow = "1", e.style.display = "flex", e.style.alignItems = "center", e.style.justifyContent = "center", e.style.fontSize = "radio" === t.checkType ? "14px" : "12px", e.innerHTML = "radio" === t.checkType ? "&#x2022;" : "&#x2713;", o.appendChild(e)
            } else if (t.icon) {
                const e = document.createElement("img");
                e.src = t.icon, o.appendChild(e)
            }
            const e = document.createElement("span");
            if (e.textContent = t.label, o.appendChild(e), t.isSubmenuHolder) {
                i.classList.add("file-menu");
                o.classList.add("submenuholder");
                const e = document.createElement("ul");
                e.className = "submenu", t.submenu.forEach(t => {
                    this._addMenuItemToUl(e, t, i, n)
                }), o.appendChild(e)
            } else !t.disabled && t.action && (o.onclick = e => {
                e.stopPropagation(), i.remove(), t.action()
            })
        }
        e.appendChild(o)
    }
    _bindContextSubmenus(menu) {
        let active = null, pointer, timer;
        const show = row => {
            if (!menu.isConnected || active === row) return;
            active?.classList.remove("expanded");
            active = row;
            if (row) {
                row.classList.add("expanded");
                wm.fitSubmenu(row);
            }
        };
        const hover = event => {
            clearTimeout(timer);
            const row = event.target.closest("li.submenuholder:not(.disabled)");
            const from = pointer;
            pointer = { x: event.clientX, y: event.clientY };
            if (active === row) return;
            // 斜向移入时容许短暂划过相邻行或分隔线；直移到其他分支、点击均立即切换。
            if (event.type === "pointermove" && active && (!row || (from && wm.headingToSubmenu(active, from, pointer)))) {
                timer = setTimeout(() => show(row), 180);
            } else show(row);
        };
        menu.addEventListener("pointermove", hover);
        menu.addEventListener("pointerdown", hover);
        menu.addEventListener("pointerleave", () => {
            clearTimeout(timer);
            timer = setTimeout(() => show(null), 180);
        });
    }
    _positionContextMenu(e, t, i) {
        const n = parseFloat(document.body.style.zoom || 100) / 100,
            o = i.closest("taskbar") || i.matches("taskbar") || i.matches("startbtn"),
            s = "none" === t.style.display || !t.parentElement;
        s && (document.body.appendChild(t), t.style.visibility = "hidden", t.style.display = "block");
        const rect = t.getBoundingClientRect();
        s && (t.remove(), t.style.display = "none", t.style.visibility = ""), i.appendChild(t), t.style.display = "block";
        const origin = i.getBoundingClientRect();
        const fileMenu = t.classList.contains("file-menu");
        const bar = fileMenu ? wm._desktop.querySelector("taskbar")?.getBoundingClientRect() : null;
        const top = bar?.top <= 0 ? bar.bottom : 0;
        const bottom = bar?.top > 0 ? bar.top : window.innerHeight;
        // client 坐标与 DOMRect 均已缩放，只在写入样式时换算一次。
        const x = e.clientX + rect.width > window.innerWidth ? e.clientX - rect.width : e.clientX;
        const y = o || e.clientY + rect.height > bottom ? e.clientY - rect.height : e.clientY;
        t.style.left = (Math.max(0, x) - origin.left) / n + "px";
        t.style.top = (Math.max(top, y) - origin.top) / n + "px";
        this._fileMenu = t;
        if (fileMenu) this._bindContextSubmenus(t);
        const h = e => {
            t.contains(e.target) || (t.remove(), document.removeEventListener("click", h, !0), document.removeEventListener("contextmenu", h, !0))
        };
        setTimeout(() => {
            document.addEventListener("click", h, !0), document.addEventListener("contextmenu", h, !0)
        }, 0)
    }
    async _showProperties(e) {
        if ("MY_COMPUTER_VIRTUAL" === e) return void apps.load("systemprops").then(e => {
            e && e.start()
        });
        if ("RECYCLE_BIN_VIRTUAL" === e || e === DiskManager.RECYCLE_BIN_PATH) {
            const e = await dm.getRecycleBinStatus(),
                t = `<appcontentholder class="properties-dialog"><tab_ui class="nomargin"><tabholder><ul class="tabs"><li id="general" class="selected">常规</li></ul></tabholder><tabcontent id="tab_general" class="selected"><div style="text-align:center; margin-bottom:15px; margin-top:10px;"><img src="res/icons/${e.isEmpty?"recycler-empty.png":"recycler-full.png"}?v=${window.CURRENT_APP_VERSION}" style="width:32px; height:32px; margin-bottom:5px;"><p style="font-weight:bold; margin:0;">回收站</p></div><hr><p>项目总数：${e.count}</p><p>回收您删除的文件和文件夹。</p><div style="text-align:center; margin-top:20px;"><winbutton id="empty-recycle-bin"><btnopt>清空回收站</btnopt></winbutton></div></tabcontent></tab_ui><btncontainer class="right"><winbutton id="prop-ok" class="default"><btnopt>确定</btnopt></winbutton><winbutton id="prop-cancel"><btnopt>取消</btnopt></winbutton><winbutton id="prop-apply" class="disabled"><btnopt>应用</btnopt></winbutton></btncontainer></appcontentholder>`,
                i = document.createElement("template");
            i.innerHTML = t;
            const n = i.content.firstElementChild.cloneNode(!0),
                o = wm.createNewWindow("properties", n);
            wm.setCaption(o, "回收站 属性"), wm.setIcon(o, e.isEmpty ? "recycler empty.png" : "recycler full.png"), wm.setSize(o, 360, 300), wm.setDialog(o), wm.setupTabs(o);
            const s = wm._windows[o];
            return s.querySelector("#prop-ok").onclick = () => wm.closeWindow(o), s.querySelector("#prop-cancel").onclick = () => wm.closeWindow(o), void(s.querySelector("#empty-recycle-bin").onclick = () => {
                this._showRecycleBinContextMenu({
                    preventDefault: () => {},
                    stopPropagation: () => {}
                }, DiskManager.RECYCLE_BIN_PATH, null, !0);
                const e = document.querySelector('contextmenu.visible li[onclick*="清空回收站"]');
                e && e.click(), wm.closeWindow(o)
            })
        }
        if (e ?.endsWith("_VIRTUAL")) {
            const t = dm.basename(e).replace("_VIRTUAL", "").replace(/_/g, " ");
            return void dialogHandler.spawnDialog({
                title: t,
                text: "类型：系统对象\n位置：系统",
                icon: "info"
            })
        }
        const t = e => {
                if (0 === e) return "0 字节";
                const t = Math.floor(Math.log(e) / Math.log(1024));
                return parseFloat((e / Math.pow(1024, t)).toFixed(2)) + ` ${["字节","KB","MB","GB"][t]}`
            },
            i = await dm.open(e);
        if (!i) return void dialogHandler.spawnDialog({
            title: "错误",
            text: "找不到该项目。",
            icon: "error"
        });
        const n = i.name.split(".").pop().toLowerCase(),
            o = await this._getEffectiveFileAssociation(n),
            s = "folder" === i.type ? "文件夹" : (e => ({
                txt: "文本文档",
                log: "文本文档",
                ini: "配置设置",
                rtf: "RTF 文档",
                doc: "Microsoft Word 文档",
                bmp: "位图图像",
                jpg: "JPG 文件",
                jpeg: "JPEG 文件",
                png: "PNG 文件",
                gif: "GIF 文件",
                mp3: "MP3 音频文件",
                wav: "WAV 音频文件",
                wma: "Windows Media 音频文件",
                mp4: "MP4 视频文件",
                wmv: "Windows Media 视频文件",
                avi: "AVI 视频文件",
                exe: "应用程序",
                com: "MS-DOS 应用程序",
                bat: "MS-DOS 批处理文件",
                zip: "压缩(zipped)文件夹",
                html: "HTML 文档",
                htm: "HTML 文档",
                url: "Internet 快捷方式",
                lnk: "快捷方式",
                fon: "字体文件",
                ttf: "TrueType 字体文件",
                otf: "OpenType 字体文件",
                theme: "Windows 主题文件",
                msstyles: "Windows 视觉样式文件",
                wsz: "Winamp 皮肤",
                swf: "Shockwave Flash 对象"
            }[e.toLowerCase()] || `${e.toUpperCase()} 文件`))(n),
            a = o.icon.startsWith("C:/") ? dm.getVfsUrl(o.icon) : `res/icons/${o.icon}`,
            l = i.content instanceof Blob ? i.content.size : i.content ? (new TextEncoder).encode(i.content).length : 0,
            r = l > 0 ? 4096 * Math.ceil(l / 4096) : 0,
            d = `<appcontentholder class="properties-dialog"><tab_ui class="nomargin"><tabholder><ul class="tabs"><li id="general" class="selected">常规</li><li class="disabled">安全</li><li class="disabled">摘要</li></ul></tabholder><tabcontent id="tab_general" class="selected"><div style="display:flex; align-items:center; margin-bottom:10px; margin-top:5px;"><img id="prop-icon" src="" style="width:32px; height:32px; margin-right:10px;"><div id="prop-filename" style="width:100%; padding: 3px; border: 1px inset #ccc; background-color: #fff; overflow:hidden; white-space:nowrap; text-overflow:ellipsis;">${i.name}</div></div><hr><table style="width:100%; border-spacing: 0 5px; border-collapse: separate;"><tr><td style="width:80px;">文件类型：</td><td id="prop-filetype">${s}</td></tr><tr><td>打开方式：</td><td style="display:flex; align-items:center;"><img src="${a}" style="width:16px; height:16px; margin-right:5px;">${o.appName} <winbutton id="prop-change-openwith" style="margin-left:8px;"><btnopt>更改...</btnopt></winbutton></td></tr></table><hr><table style="width:100%; border-spacing: 0 5px; border-collapse: separate;"><tr><td style="width:80px;">位置：</td><td id="prop-location">${dm.dirname(i.id)}</td></tr><tr><td>大小：</td><td id="prop-size">${t(l)} (${l.toLocaleString()} 字节)</td></tr><tr><td>占用空间：</td><td id="prop-size-disk">${t(r)} (${r.toLocaleString()} 字节)</td></tr></table><hr><table style="width:100%; border-spacing: 0 5px; border-collapse: separate;"><tr><td style="width:80px;">创建时间：</td><td id="prop-created">${new Date(i.createdAt).toLocaleString()}</td></tr><tr><td>修改时间：</td><td id="prop-modified">${new Date(i.modifiedAt).toLocaleString()}</td></tr><tr><td>访问时间：</td><td id="prop-accessed">${new Date(i.modifiedAt).toLocaleString()}</td></tr></table><hr><div style="display:flex; align-items:center;"><span style="margin-right:10px;">属性：</span><input type="checkbox" id="prop-readonly" disabled><label for="prop-readonly" style="margin-right:15px;">只读</label><input type="checkbox" id="prop-hidden" disabled><label for="prop-hidden" style="margin-right:auto;">隐藏</label><winbutton class="disabled"><btnopt>高级...</btnopt></winbutton></div></tabcontent></tab_ui><btncontainer class="right"><winbutton id="prop-ok" class="default"><btnopt>确定</btnopt></winbutton><winbutton id="prop-cancel"><btnopt>取消</btnopt></winbutton><winbutton id="prop-apply" class="disabled"><btnopt>应用</btnopt></winbutton></btncontainer></appcontentholder>`,
            c = document.createElement("template");
        c.innerHTML = d;
        const p = wm.createNewWindow("properties", c.content.firstElementChild.cloneNode(!0));
        wm.setCaption(p, `${i.name} 属性`), wm.setSize(p, 365, 430), wm.setDialog(p), wm.setupTabs(p);
        const m = await ExplorerWindow.determineIconName(i);
        wm.setIcon(p, m.iconNameForWM);
        const u = wm._windows[p].querySelector("#prop-icon");
        u && (u.src = m.src);
        const h = wm._windows[p];
        h.querySelector("#prop-ok").onclick = () => wm.closeWindow(p), h.querySelector("#prop-cancel").onclick = () => wm.closeWindow(p), h.querySelector("#prop-change-openwith").onclick = () => {
            this._showOpenWithDialog(e, n, i)
        };
        const w = async () => {
            wm._windows[p] && (await this._showProperties(e), wm.closeWindow(p))
        };
        window.addEventListener("storage", e => {
            e.key === `fileAssoc_${n}` && w()
        }), h.addEventListener("wm:windowClosed", () => window.removeEventListener("storage", w), {
            once: !0
        })
    }
    async _handleDownload(e, t = null, i = null) {
        let n, o;
        const s = document.createElement("div");
        s.innerHTML = '<p>正在准备下载...</p><progress value="0" max="100" style="width: 100%;"></progress><p id="download-status-text" style="font-size: 11px; margin-top: 5px; min-height: 1.2em;"></p>';
        const a = dialogHandler.spawnDialog({
                title: "正在下载...",
                text: s.innerHTML,
                icon: "info",
                noClose: !0,
                buttons: []
            }),
            l = wm._windows[a],
            r = l ?.querySelector("progress"),
            d = l ?.querySelector("#download-status-text");
        try {
            if (t && i) n = t, o = i, d && (d.textContent = `正在准备 ${o}...`), r && (r.value = 50);
            else {
                const t = await dm.open(e);
                if (!t) throw new Error("找不到文件或文件夹。");
                if ("file" === t.type) d && (d.textContent = `正在读取 ${t.name}...`), n = t.content instanceof Blob ? t.content : new Blob([t.content], {
                    type: "text/plain"
                }), o = t.name, r && (r.value = 100);
                else if ("folder" === t.type) {
                    d && (d.textContent = `正在压缩 ${t.name}...`);
                    const e = new JSZip;
                    await this._zipFolderRecursive(e, t.id, t.name), n = await e.generateAsync({
                        type: "blob",
                        compression: "DEFLATE",
                        streamFiles: !0,
                        onUpdate: e => {
                            r && (r.value = e.percent), d && (d.textContent = e.currentFile ? `正在压缩：${e.currentFile}` : `正在压缩... ${e.percent.toFixed(0)}%`)
                        }
                    }), o = `${t.name}.zip`
                }
            }
            d && (d.textContent = "正在保存到您的设备..."), r && (r.value = 100);
            const s = URL.createObjectURL(n),
                l = document.createElement("a");
            l.href = s, l.download = o, document.body.appendChild(l), l.click(), document.body.removeChild(l), URL.revokeObjectURL(s), wm._windows[a] && wm.closeWindow(a), dialogHandler.spawnDialog({
                icon: "info",
                title: "下载完成",
                text: `"${o}" 已成功下载到您的设备。`,
                buttons: [
                    ["确定", e => wm.closeWindow(e.target.closest("app").id)]
                ]
            })
        } catch (e) {
            wm._windows[a] && wm.closeWindow(a), dialogHandler.spawnDialog({
                title: "下载错误",
                text: e.message || "无法完成下载。",
                icon: "error"
            })
        }
    }
    async _zipFolderRecursive(e, t, i) {
        const n = await dm.list(t);
        for (const t of n) {
            const n = i ? `${i}/${t.name}` : t.name;
            if ("folder" === t.type) await this._zipFolderRecursive(e, t.id, n);
            else {
                const i = await dm.readFile(t.id);
                e.file(n, i)
            }
        }
    }
    async _handleCompress(e, t) {
        const i = await dm.open(e);
        if (!i) return void dialogHandler.spawnDialog({
            title: "压缩错误",
            text: "找不到文件或文件夹。",
            icon: "error"
        });
        const n = document.createElement("div");
        n.innerHTML = `<p>正在压缩"${i.name}"...</p><progress value="0" max="100" style="width: 100%;"></progress><p id="compress-status-text" style="font-size: 11px; margin-top: 5px; min-height: 1.2em;"></p>`;
        const o = dialogHandler.spawnDialog({
                title: "正在压缩...",
                text: n.innerHTML,
                icon: "info",
                noClose: !0
            }),
            s = wm._windows[o],
            a = s ? s.querySelector("progress") : null,
            l = s ? s.querySelector("#compress-status-text") : null,
            r = new JSZip;
        try {
            l && (l.textContent = "正在准备文件..."), "folder" === i.type ? await this._zipFolderRecursive(r.folder(i.name), i.id, "") : r.file(i.name, i.content);
            const e = e => {
                    a && (a.value = e.percent), l && e.currentFile ? l.textContent = `正在添加：${e.currentFile}` : l && (l.textContent = `正在压缩... ${e.percent.toFixed(0)}%`)
                },
                n = await r.generateAsync({
                    type: "blob",
                    compression: "DEFLATE",
                    streamFiles: !0,
                    onUpdate: e
                });
            l && (l.textContent = "正在保存压缩文件...");
            const o = i.name.split(".")[0];
            let s = `${o}.zip`,
                d = 1,
                c = dm.join(t, s);
            for (; await dm.open(c);) s = `${o} (${d++}).zip`, c = dm.join(t, s);
            await dm.writeFile(c, n)
        } catch (e) {
            dialogHandler.spawnDialog({
                title: "压缩错误",
                text: `创建 zip 文件失败：${e.message}`,
                icon: "error"
            })
        } finally {
            wm._windows[o] && wm.closeWindow(o)
        }
    }
    async _handleExtract(e, t = null) {
        const i = await dm.open(e);
        if (!(i && i.content instanceof Blob)) return void dialogHandler.spawnDialog({
            title: "提取错误",
            text: "ZIP 文件无效或为空。",
            icon: "error"
        });
        const n = document.createElement("div");
        n.innerHTML = `<p>正在提取"${i.name}"...</p><progress value="0" max="100" style="width: 100%;"></progress><p id="extract-status" style="font-size: 11px; margin-top: 5px; min-height: 1.2em;"></p>`;
        const o = dialogHandler.spawnDialog({
                title: "正在提取...",
                text: n.innerHTML,
                icon: "info",
                noClose: !0
            }),
            s = wm._windows[o],
            a = s ? s.querySelector("progress") : null,
            l = s ? s.querySelector("#extract-status") : null;
        try {
            t = t || dm.dirname(e);
            const n = i.name.replace(/\.zip$/i, "");
            let o = dm.join(t, n),
                s = 1;
            for (; await dm.open(o);) o = dm.join(t, `${n} (${s++})`);
            await dm.mkdir(o);
            const r = await JSZip.loadAsync(i.content),
                d = Object.values(r.files).filter(e => !e.dir).length;
            let c = 0;
            for (const e in r.files) {
                const t = r.files[e],
                    i = dm.join(o, e);
                if (t.dir) await dm.mkdir(i, {
                    suppressEvents: !0
                }).catch(e => {});
                else {
                    const e = dm.dirname(i);
                    await dm.mkdir(e, {
                        suppressEvents: !0
                    }).catch(e => {});
                    const n = await t.async("uint8array"),
                        o = MimeTypeUtil.getMimeType(t.name),
                        s = new Blob([n], {
                            type: o
                        });
                    await dm.writeFile(i, s, {
                        suppressEvents: !0
                    }), c++;
                    const r = d > 0 ? c / d * 100 : 100;
                    a && (a.value = r), l && (l.textContent = `正在提取：${t.name}`)
                }
            }
            const p = wm._desktop ? null : Object.values(wm._windows).find(e => e.explorerWindowInstance && e.explorerWindowInstance.pwd === t) ?.explorerWindowInstance;
            p ? p.reload() : this.setupDesktop()
        } catch (e) {
            dialogHandler.spawnDialog({
                title: "提取错误",
                text: `提取 zip 文件失败：${e.message}`,
                icon: "error"
            })
        } finally {
            wm._windows[o] && wm.closeWindow(o)
        }
    }
    async traverseFileTree(e, t) {}
}
class ExplorerWindow {
    static _iconCache = new Map;
    itemTemplate;
    hWnd;
    history = {
        previous: [],
        next: []
    };
    pwd = "";
    explorer;
    _isReloading = !1;
    _reloadQueued = !1;
    _navigationId = 0;
    constructor(e, t, i, n) {
        this.itemTemplate = t, this.explorer = i, this.hWnd = wm.createNewWindow("explorer", e), wm._windows[this.hWnd].explorerWindowInstance = this, this._setupEventListeners();
        this.explorer.prepareWindowIcons(this.window);
        const o = shell._currentUser ? `user_${shell._currentUser}.noExplorerSidebar` : "noExplorerSidebar",
            s = "true" === localStorage.getItem(o);
        this.window.querySelector("appcontentholder") && this.window.querySelector("appcontentholder").classList.toggle("nosidebar", s);
        const a = shell._currentUser ? `user_${shell._currentUser}.preferredView` : "preferredView";
        this.changeFileView(localStorage.getItem(a) || "tileview", false), this.navigate(n || ""), wm.setSize(this.hWnd, 656, 480)
    }
    get window() {
        return wm._windows[this.hWnd]
    }
    _setupEventListeners() {
        this.window.querySelectorAll(".sidebargroup .collapser").forEach(e => e.onclick = e => e.target.closest(".sidebargroup").classList.toggle("collapsed")), this.window.querySelector("[name=go-previous]").onclick = () => this.goBack(), this.window.querySelector("[name=go-next]").onclick = () => this.goForward(), this.window.querySelector("[name=go-up]").onclick = () => this.goUp(), this.window.querySelector('[name="viewsmenu"]').addEventListener("click", e => {
            e.preventDefault(), e.stopPropagation(), this.toggleViewPicker()
        }), this.window.querySelector("xp-popup.viewpicker").querySelectorAll("li").forEach(e => e.addEventListener("click", t => {
            t.preventDefault(), t.stopPropagation(), this.changeFileView(e.id), this.toggleViewPicker()
        }));
        this.window.querySelectorAll("[data-view-action]").forEach(item => {
            item.onclick = () => this.changeFileView(item.dataset.viewAction)
        });
        this.window.querySelector('[data-action="refresh-view"]').onclick = () => this.explorer._refreshView(this);
        // 编辑菜单和快捷键调用同一批文件命令；展开时从当前选区刷新可用状态。
        const edit = this.window.querySelector('[data-action="undo"]').parentElement;
        const commands = { "cut-selected": "x", "copy-selected": "c", "paste-clipboard": "v", undo: "z" };
        edit.parentElement.addEventListener("click", event => {
            if (edit.contains(event.target)) return;
            const editable = this.explorer._selectionPaths(items, true).length;
            const copyable = this.explorer._copySelectionPaths(items).length;
            for (const [action, key] of Object.entries(commands)) {
                const item = edit.querySelector(`[data-action="${action}"]`);
                const allowed = key === "z" ? this.explorer._fileUndo?.desktop === wm._desktop :
                    key === "v" ? this.explorer._canPaste(this.pwd) : key === "c" ? copyable : editable;
                item.classList.toggle("disabled", !allowed || this._isReloading || !!this.explorer._fileBusy)
            }
        });
        for (const [action, key] of Object.entries(commands)) {
            const item = edit.querySelector(`[data-action="${action}"]`);
            item.onclick = () => {
                if (!item.classList.contains("disabled")) this.explorer._fileCommand(key, items, this)
            }
        }
        const e = this.window.querySelector("#explorer-addressbar-combo"),
            t = e.querySelector("#explorer-addressbar-text");
        const go = this.window.querySelector("#explorer-go-btn");
        let submitting = false;
        const submit = async () => {
            if (submitting || wm.getOwnedMessage(this.hWnd)) return;
            const input = e.querySelector("input");
            const path = input ? input.value.trim() : this.pwd;
            submitting = true;
            input?.blur();
            try {
                await this.navigate(path === "我的电脑" ? "" : path === "回收站" ? DiskManager.RECYCLE_BIN_PATH : path)
            } finally {
                submitting = false
            }
        };
        // 单击“转到”时保留编辑框直到 click，避免长按或慢帧导致 blur 提前丢弃地址。
        go.addEventListener("mousedown", event => {
            if (event.button === 0 && e.querySelector("input")) event.preventDefault()
        });
        go.onclick = submit;
        e.onclick = () => {
            if (e.querySelector("input")) return;
            const input = document.createElement("input");
            input.type = "text";
            input.value = this._displayPath() || "我的电脑";
            Object.assign(input.style, {
                width: "calc(100% - 20px)",
                border: "none",
                outline: "none",
                backgroundColor: "var(--input-bg, white)",
                color: "var(--input-text, black)",
                fontFamily: "inherit",
                fontSize: "inherit"
            });
            input.onblur = () => {
                input.remove();
                t.textContent = this._displayPath() || "我的电脑";
                t.style.display = ""
            };
            input.onkeydown = event => {
                if (event.isComposing || event.key !== "Enter" && event.key !== "Escape") return;
                event.preventDefault();
                event.stopPropagation();
                if (event.key === "Escape") input.blur();
                else if (!event.repeat) submit()
            };
            t.style.display = "none";
            e.appendChild(input);
            input.focus();
            input.select()
        };
        const create = action => {
            if (this.pwd && !this._isRecycleBin()) this.explorer._handleNewItem(action, this.pwd, this)
        };
        this.window.querySelector("#sidebar-newfolder").onclick = () => create("new-folder");
        this.window.querySelector("#sidebar-newtext").onclick = () => create("new-txt");
        this.window.querySelector("#sidebar-desktop").onclick = () => this.navigate(`C:/Documents and Settings/${shell._currentUser}/Desktop`), this.window.querySelector("#sidebar-mydocuments").onclick = () => this.navigate(`C:/Documents and Settings/${shell._currentUser}/我的文档`), this.window.querySelector("#sidebar-mycomputer").onclick = () => this.navigate(""), this.window.querySelector("#sidebar-parentfolder").onclick = () => this.goUp(), this.window.querySelector("#sidebar-renameitem").onclick = () => {
            const paths = this.explorer._selectionPaths(items, true);
            if (paths.length === 1) this.explorer._initiateRename(items.querySelector("fsicon.selected"), paths[0])
        }, this.window.querySelector("#sidebar-deleteitem").onclick = () => {
            this.explorer._handleDelete(items, this)
        }, this.window.querySelector("#sidebar-restoreitem").onclick = async () => {
            const paths = this.explorer._selectionPaths(items);
            if (this._isRecycleBin() && paths.length) await this._restoreRecycleItems(paths)
        }, this.window.querySelector("#sidebar-restoreall").onclick = async () => {
            const e = await dm.list(DiskManager.RECYCLE_BIN_PATH);
            e.length ? await this._restoreRecycleItems(e.map(e => e.id)) : dialogHandler.spawnDialog({
                title: "回收站",
                text: "回收站已经是空的。",
                icon: "info",
                buttons: [
                    ["确定", e => wm.closeWindow(e.target.closest("app").id)]
                ]
            })
        }, this.window.querySelector("#sidebar-emptyrecycle").onclick = async () => {
            const e = await dm.getRecycleBinStatus();
            e.isEmpty ? dialogHandler.spawnDialog({
                title: "回收站",
                text: "回收站已经是空的。",
                icon: "info",
                buttons: [
                    ["确定", e => wm.closeWindow(e.target.closest("app").id)]
                ]
            }) : dialogHandler.spawnDialog({
                title: "确认操作",
                center: true,
                parentHWnd: this.hWnd,
                text: `确定要永久删除回收站中的全部 ${e.count} 个项目吗？`,
                icon: "warning",
                buttons: [
                    ["是", async e => {
                        wm.closeWindow(e.target.closest("app").id), this.showLoadingOverlay("正在清空回收站...");
                        try {
                            const e = await dm.list(DiskManager.RECYCLE_BIN_PATH);
                            for (const t of e) await dm.permanentDelete(t.id);
                            shell.playSystemSound("recycle")
                        } catch (e) {
                            dialogHandler.spawnDialog({
                                title: "错误",
                                text: `无法清空回收站：${e.message}`,
                                icon: "error",
                                buttons: [
                                    ["确定", e => wm.closeWindow(e.target.closest("app").id)]
                                ]
                            })
                        } finally {
                            this.hideLoadingOverlay(), this.reload()
                        }
                    }],
                    ["否", e => wm.closeWindow(e.target.closest("app").id)]
                ]
            })
        }, this.window.querySelector("fscontents").addEventListener("contextmenu", e => {
            e.preventDefault(), e.stopPropagation(), this.explorer._showFolderBackgroundContextMenu(e, this.pwd, this)
        });
        const items = this.window.querySelector("fscontents > items");
        items.tabIndex = -1;
        items.focus({ preventScroll: true });
        this.window.querySelector('[data-action="rename-selected"]').onclick = this.window.querySelector("#sidebar-renameitem").onclick;
        this.window.querySelector('[data-action="delete-selected"]').onclick = this.window.querySelector("#sidebar-deleteitem").onclick;
        this.window.querySelector('[data-action="select-all"]').onclick = () => this.explorer._selectAll(items);
        items.addEventListener("dblclick", event => {
            if (event.target.isContentEditable) event.stopPropagation()
        }, true);
        this.updateSidebarTasks()
    }
    _canEditSelection(icon) {
        if (!this.pwd || this._isReloading || !this.window?.matches(":not(.inactive, .minimized)") ||
            icon !== document.activeElement || !icon.matches("items > fsicon.selected") ||
            icon.dataset.isSystem === "true" || wm.getOwnedMessage(this.hWnd) ||
            document.querySelector("contextmenu.visible, startmenu:not(.hidden), scene_overlay:not(.inactive), .xp-dialog-mask")) return false;
        return this.explorer._selectionPaths(icon.parentElement, true).length === 1
    }
    _requestLabelRename(icon, down) {
        const delay = 500;
        if (down.ctrlKey || down.metaKey || down.shiftKey || down.altKey ||
            down.timeStamp - (this._lastItemClick ?? down.timeStamp) < delay || !this._canEditSelection(icon)) return;
        this.explorer._deferRename(delay, () => {
            if (this._canEditSelection(icon)) this.explorer._initiateRename(icon, icon.dataset.filePath)
        })
    }
    _isRecycleBin() {
        return this.pwd === DiskManager.RECYCLE_BIN_PATH
    }
    _displayPath() {
        return this._isRecycleBin() ? "回收站" : this.pwd
    }
    async _restoreRecycleItems(e) {
        this.showLoadingOverlay("正在还原项目...");
        try {
            for (const t of e) await dm.restoreFromRecycleBin(t)
        } catch (e) {
            dialogHandler.spawnDialog({
                title: "还原错误",
                text: `无法还原项目：${e.message}`,
                icon: "error",
                buttons: [
                    ["确定", e => wm.closeWindow(e.target.closest("app").id)]
                ]
            })
        } finally {
            this.hideLoadingOverlay(), this.reload()
        }
    }
    _updateRecycleSidebar() {
        const e = this._isRecycleBin(),
            t = this.window.querySelector("#sidebar-tasks-header"),
            i = this.window.querySelector("#sidebar-newfolder"),
            n = this.window.querySelector("#sidebar-renameitem"),
            o = this.window.querySelector("#sidebar-deleteitem"),
            s = this.window.querySelector("#sidebar-restoreitem"),
            a = this.window.querySelector("#sidebar-restoreall"),
            l = this.window.querySelector("#sidebar-emptyrecycle");
        const root = this.pwd === "";
        const holder = this.window.querySelector("appcontentholder");
        if (root && !holder.classList.contains("computer-root")) holder.querySelector(".sidebargroup.details").classList.remove("collapsed");
        holder.classList.toggle("computer-root", root);
        holder.querySelector('[data-action-group="new"]').classList.toggle("disabled", root || e);
        for (const task of [i, holder.querySelector("#sidebar-newtext")]) {
            task.style.display = e ? "none" : "";
            task.classList.toggle("disabled", root)
        }
        t && (t.textContent = e ? "回收站任务" : "文件和文件夹任务"), n && (n.style.display = e ? "none" : ""), o && (o.style.display = e ? "none" : ""), s && (s.style.display = e ? "" : "none"), a && (a.style.display = e ? "" : "none"), l && (l.style.display = e ? "" : "none")
    }
    updateSidebarTasks() {
        const items = this.window.querySelector("fscontents > items");
        const selection = [...items.querySelectorAll("fsicon.selected")];
        const first = selection[0], count = selection.length;
        const canRecycle = selection.some(icon => this.explorer._canRecycle(icon));
        const canDelete = this._isRecycleBin() ? count > 0 &&
            selection.every(icon => this.explorer._canPermanentlyDelete(icon, this)) : canRecycle;
        const canRename = count === 1 && canRecycle;
        const restore = this.window.querySelector("#sidebar-restoreitem");
        restore.classList.toggle("disabled", !this._isRecycleBin() || !count);
        restore.lastChild.textContent = count > 1 ? "还原所选项目" : "还原此项目";
        this.window.querySelector("#sidebar-renameitem").classList.toggle("disabled", !canRename);
        this.window.querySelector("#sidebar-deleteitem").classList.toggle("disabled", !canDelete);
        this.window.querySelector('[data-action="rename-selected"]').classList.toggle("disabled", !canRename);
        this.window.querySelector('[data-action="delete-selected"]').classList.toggle("disabled", !canDelete);

        const details = this.window.querySelector(".sidebargroup.details");
        const name = details.querySelector(".name"), type = details.querySelector(".type"), modified = details.querySelector(".modified");
        name.textContent = type.textContent = modified.textContent = "";
        details.classList.toggle("collapsed", !count && this.pwd !== "");
        if (count > 1) {
            name.textContent = "已选择 " + count + " 个项目";
            return
        }
        if (this.pwd === "") {
            name.textContent = first?.querySelector("icontitle").textContent || "我的电脑";
            type.textContent = first?.dataset.detailType || "";
            return
        }
        if (!first) return;
        dm.open(first.dataset.filePath).then(node => {
            if (!node || !first.isConnected || !first.classList.contains("selected") ||
                items.querySelectorAll("fsicon.selected").length !== 1) return;
            name.textContent = node.name || "未知";
            type.textContent = node.type === "folder" ? "文件夹" : "文件";
            modified.textContent = "修改时间：" + new Date(node.modifiedAt).toLocaleDateString()
        })
    }
    showLoadingOverlay(e = "正在加载...") {
        const t = this.window.querySelector(".loading-overlay-explorer");
        t && (t.textContent = e, t.style.display = "flex")
    }
    hideLoadingOverlay() {
        const e = this.window.querySelector(".loading-overlay-explorer");
        e && (e.style.display = "none")
    }
    refreshHistoryButtons() {
        this.window.querySelector("[name=go-previous]").classList.toggle("disabled", 0 === this.history.previous.length), this.window.querySelector("[name=go-next]").classList.toggle("disabled", 0 === this.history.next.length)
    }
    historyPush(e) {
        this.history.previous.push(e), this.history.next = [], this.refreshHistoryButtons()
    }
    historyPopPrevious(e) {
        if (0 === this.history.previous.length) return null;
        this.history.next.unshift(e);
        const t = this.history.previous.pop();
        return this.refreshHistoryButtons(), t
    }
    historyPopNext(e) {
        if (0 === this.history.next.length) return null;
        this.history.previous.push(e);
        const t = this.history.next.shift();
        return this.refreshHistoryButtons(), t
    }
    async goBack() {
        const e = this.historyPopPrevious(this.pwd);
        null !== e && await this.navigate(e, {
            modifyHistory: !1
        })
    }
    async goForward() {
        const e = this.historyPopNext(this.pwd);
        null !== e && await this.navigate(e, {
            modifyHistory: !1
        })
    }
    async goUp() {
        const e = this.pwd ?.substring(0, 2);
        "" !== this.pwd && this.pwd !== `${e}/` ? await this.navigate(dm.dirname(this.pwd)) : "" !== this.pwd && await this.navigate("")
    }
    toggleViewPicker() {
        const e = this.window.querySelector("xp-popup.viewpicker");
        e.style.display = "block" === e.style.display ? "none" : "block"
    }
    changeFileView(e, reload = true) {
        const t = this.window.querySelector("fscontents");
        t.className = "fscontents", t.classList.add(e);
        const i = this.window.querySelector("xp-popup.viewpicker");
        i.querySelectorAll("li.activeView").forEach(e => e.classList.remove("activeView"));
        const n = i.querySelector(`li#${e}`);
        n && n.classList.add("activeView");
        const o = shell._currentUser ? `user_${shell._currentUser}.preferredView` : "preferredView";
        localStorage.setItem(o, e);
        if (reload) this.reload()
    }
    static async determineIconName(e) {
        if (!e) return {
            src: "res/icons/default.png",
            isVfsObjectUrl: !1,
            iconNameForWM: "default.png"
        };
        const t = this._iconCache.get(e.id);
        if (t && t.modifiedAt === e.modifiedAt) return t.iconInfo;
        let i = "default.png",
            n = !1,
            o = "",
            s = "default.png";
        if (e.metadata ?.icon && window.explorer.icons[e.metadata.icon]) i = e.metadata.icon, s = i;
        else if (e.metadata ?.icon) {
            const t = e.metadata.icon.toLowerCase();
            t.startsWith("c:/") || t.startsWith("e:/") || t.startsWith("d:/") ? (i = e.metadata.icon, s = i, n = !0) : (i = e.metadata.icon, s = i)
        } else if ("folder" === e.type) {
            const t = e.name.toLowerCase();
            i = "my documents" === t || "我的文档" === t ? "mydocuments.png" : "my music" === t || "我的音乐" === t ? "mymusic.png" : "my pictures" === t || "图片收藏" === t ? "mypictures.png" : "my videos" === t || "我的视频" === t ? "myvideos.png" : e.id && e.id.match(/^[A-Z]:\/$/) && "" === e.name ? "E:/" === e.id ? "cddrive.png" : "drive.png" : "folder.png", s = i
        } else {
            const t = e.name.includes(".") ? e.name.substring(e.name.lastIndexOf(".") + 1).toLowerCase() : "";
            s = window.explorer.icons[t] || "default.png";
            const o = 1048576,
                a = e.content instanceof Blob,
                l = a ? e.content.size : e.content ?.length || 0;
            if (("lnk" === t || "exe" === t) && l < o) try {
                let o = e.content;
                if (a && (o = await o.text()), "string" == typeof o && o.trim().startsWith("{")) {
                    const e = JSON.parse(o);
                    if ("lnk" === t) e ?.vfsIconPath ? (i = e.vfsIconPath, s = e.vfsIconPath, n = !0) : e ?.icon && window.explorer.icons[e.icon] ? (i = e.icon, s = i) : i = window.explorer.icons.lnk || "shortcut.png";
                    else if ("exe" === t)
                        if (e ?.icon) {
                            const t = e.icon.toLowerCase();
                            t.startsWith("c:/") || t.startsWith("e:/") || t.startsWith("d:/") ? (i = e.icon, s = e.icon, n = !0) : window.explorer.icons[e.icon] ? (i = e.icon, s = i) : i = window.explorer.icons.exe || "defaultapp.png"
                        } else i = window.explorer.icons.exe || "defaultapp.png"
                } else i = window.explorer.icons[t] || "default.png"
            } catch (e) {
                i = window.explorer.icons[t] || "default.png"
            } else i = window.explorer.icons[t] || "default.png", s = i
        }
        o = n ? dm.getVfsUrl(i) : `res/icons/${i}?v=${window.CURRENT_APP_VERSION}`;
        const a = {
            src: o,
            isVfsObjectUrl: n,
            iconNameForWM: s
        };
        return this._iconCache.set(e.id, {
            modifiedAt: e.modifiedAt,
            iconInfo: a
        }), a
    }
    async navigateRoot({
        modifyHistory: e = !0
    } = {}) {
        const navigation = ++this._navigationId;
        document.body.style.cursor = "url('res/ui/cursors/background.png') 0 0, url('res/ui/cursors/background.cur'), progress", this.window.querySelector("[name=go-up]").classList.add("disabled"), e && void 0 !== this.pwd && "" !== this.pwd && this.historyPush(this.pwd), this.pwd = "", this.window.querySelector("#sidebar-parentfolder").style.display = "none";
        this._updateRecycleSidebar();
        const t = this.window.querySelector("#explorer-addressbar-combo img"),
            i = this.window.querySelector("#explorer-addressbar-combo #explorer-addressbar-text");
        t && setFileIcon(t, "res/icons/tray/mycomputer.png"), i && (i.textContent = "我的电脑"), wm.setIcon(this.hWnd, "mycomputer.png"), wm.setCaption(this.hWnd, "我的电脑"), this.showLoadingOverlay("正在加载驱动器...");
        await dm.ready();
        if (navigation !== this._navigationId || !this.window) return;
        shell && "function" == typeof shell.playSystemSound && shell.playSystemSound("start"), await this.reloadDrives()
    }
    async navigate(e, {
        modifyHistory: t = !0
    } = {}) {
        if (!e || "my computer" === e.toLowerCase()) return this.navigateRoot({ modifyHistory: t });
        const navigation = ++this._navigationId;
        document.body.style.cursor = "url('res/ui/cursors/background.png') 0 0, url('res/ui/cursors/background.cur'), progress";
        await dm.ready();
        if (navigation !== this._navigationId || !this.window) return;
        this.showLoadingOverlay("正在加载...");
        // 无效格式、未挂载的盘符或不存在的多级目录，统一只为输入地址报错一次。
        const n = await dm.open(e).catch(() => null);
        if (navigation !== this._navigationId || !this.window) return;
        if (!n) {
            this.hideLoadingOverlay();
            document.body.style.cursor = "";
            // 不再递归尝试每一级父目录，保留原视图和历史。新窗没有旧视图才回到“我的电脑”。
            if (!this.pwd && !this.window.querySelector("fscontents > items").childElementCount)
                this.navigateRoot({ modifyHistory: false });
            if (!wm.getOwnedMessage(this.hWnd))
                return xpAlert(`Windows 找不到 '${e}'。请检查拼写是否正确。`, "错误", "error", null, this.hWnd);
            return
        }
        const i = n.id;
        if ("file" === n.type) {
            this.hideLoadingOverlay(), document.body.style.cursor = "";
            const e = n.name.includes(".") ? n.name.substring(n.name.lastIndexOf(".") + 1).toLowerCase() : "";
            return void this.explorer._handleItemDoubleClick(i, n.type, e, null, this, n)
        }
        this.window.querySelector("[name=go-up]").classList.remove("disabled");
        t && void 0 !== this.pwd && this.pwd !== i && this.historyPush(this.pwd), this.pwd = i;
        const o = await ExplorerWindow.determineIconName(n);
        if (navigation !== this._navigationId || !this.window) return;
        const s = this.window.querySelector("#explorer-addressbar-combo img"),
            a = this.window.querySelector("#explorer-addressbar-combo #explorer-addressbar-text");
        s && setFileIcon(s, o.isVfsObjectUrl ? o.src : `res/icons/tray/${o.iconNameForWM}?v=${window.CURRENT_APP_VERSION}`), a && (a.textContent = this._displayPath()), this._updateRecycleSidebar();
        const l = this.window.querySelector("#sidebar-parentfolder"),
            r = this.pwd.substring(0, 1);
        if (this.pwd === `${r}:/`) {
            l && (l.style.display = "none");
            const drive = ExplorerWindow.driveItem(r);
            wm.setCaption(this.hWnd, drive.label), wm.setIcon(this.hWnd, drive.icon)
        } else {
            if (l) {
                l.style.display = "block";
                const e = dm.basename(dm.dirname(this.pwd));
                l.querySelector("path").textContent = e || `${r}:\\`
            }
            this._isRecycleBin() ? wm.setCaption(this.hWnd, "回收站") : "true" === localStorage.getItem(shell._currentUser ? `user_${shell._currentUser}.fullPathInTitle` : "fullPathInTitle") ? wm.setCaption(this.hWnd, this.pwd.replace(/\//g, "\\")) : wm.setCaption(this.hWnd, n.name || `${r}:`), wm.setIcon(this.hWnd, o.iconNameForWM)
        }
        shell && "function" == typeof shell.playSystemSound && shell.playSystemSound("start"), await this.reload()
    }
    static driveItem(letter) {
        const removable = letter === "A" || letter === "E";
        const type = letter === "A" ? "3½ 软盘" : letter === "E" ? "CD 驱动器" : "本地磁盘";
        const icon = letter === "A" ? "floppy.png" : letter === "E" ? "cddrive.png" : "drive.png";
        return { path: letter + ":/", label: type + " (" + letter + ":)", type, icon, removable }
    }
    _computerGroup(title, entries) {
        const group = document.createElement("section");
        group.className = "computer-group";
        const header = document.createElement("div");
        header.className = "computer-group-title";
        header.textContent = title;
        const contents = document.createElement("div");
        contents.className = "computer-group-items";
        const small = this.window.querySelector("fscontents").classList.contains("listview");
        for (const entry of entries) {
            const item = this.itemTemplate.content.firstElementChild.cloneNode(true);
            item.dataset.filePath = entry.path;
            item.dataset.itemType = "folder";
            item.dataset.isSystem = "true";
            item.dataset.detailType = entry.type;
            setFileIcon(item.querySelector("img"), "res/icons/" + (small ? "tray/" : "") + entry.icon + `?v=${window.CURRENT_APP_VERSION}`);
            item.querySelector("icontitle").textContent = entry.label;
            if (entry.hidden) item.style.opacity = "0.7";
            item.tabIndex = 0;
            item.setAttribute("role", "button");
            item.ondblclick = () => this.navigate(entry.path);
            item.onkeydown = event => {
                if (event.key === "Enter" && !event.repeat) {
                    event.preventDefault();
                    item.ondblclick()
                }
            };
            item.oncontextmenu = event => {
                event.preventDefault();
                event.stopPropagation();
                this.explorer._showItemContextMenu(event, entry.path, item)
            };
            contents.appendChild(item)
        }
        group.append(header, contents);
        return group
    }
    async reloadDrives() {
        const navigation = this._navigationId;
        const items = this.window?.querySelector("items");
        if (!items) return;
        // react-legacy 的入口是虚拟项目。共享音乐、图片和视频在当前 VFS 的 All Users 下。
        const profiles = DiskManager.USER_PROFILES_BASE_PATH;
        const documents = [
            { label: "共享文档", type: "文件夹", icon: "folder.png", path: profiles + "/All Users" },
            { label: "用户文档", type: "文件夹", icon: "folder.png", path: profiles + "/" + shell._currentUser + "/我的文档" }
        ];
        const showHidden = shell._currentUser ? `user_${shell._currentUser}.showHiddenContents` : "showHiddenContents";
        if (localStorage.getItem(showHidden) === "true") {
            const bin = await dm.open(DiskManager.RECYCLE_BIN_PATH);
            if (bin?.metadata?.hidden) documents.push({
                label: "回收站", type: "系统文件夹", icon: "recycler-empty.png", path: bin.id, hidden: true
            })
        }
        if (navigation !== this._navigationId || this.pwd !== "" || !this.window) return;
        const drives = Object.keys(dm.storages).sort().map(ExplorerWindow.driveItem);
        items.replaceChildren(
            this._computerGroup("在这台计算机上存储的文件", documents),
            this._computerGroup("硬盘驱动器", drives.filter(drive => !drive.removable)),
            this._computerGroup("可移动存储设备", drives.filter(drive => drive.removable))
        );
        this.updateSidebarTasks();
        this.hideLoadingOverlay();
        document.body.style.cursor = ""
    }
    async reload() {
        if (!this.window) return;
        if (this._isReloading) return void(this._reloadQueued = !0);
        this._isReloading = !0, document.body.style.cursor = "url('res/ui/cursors/background.png') 0 0, url('res/ui/cursors/background.cur'), progress";
        // 切回“我的电脑”时，旧目录的异步列表和图标不能再写进已替换的分组。
        const navigation = this._navigationId, path = this.pwd;
        const stale = () => navigation !== this._navigationId || path !== this.pwd || !this.window;
        try {
            const e = shell._currentUser ? `user_${shell._currentUser}.noExplorerSidebar` : "noExplorerSidebar",
                t = "true" === localStorage.getItem(e);
            this.window.querySelector("appcontentholder") && this.window.querySelector("appcontentholder").classList.toggle("nosidebar", t);
            const i = shell._currentUser ? `user_${shell._currentUser}.fullPathInTitle` : "fullPathInTitle",
                n = localStorage.getItem(i);
            if (this.pwd && "" !== this.pwd) {
                const e = await dm.open(path);
                if (stale()) return;
                if (e)
                    if (this._isRecycleBin()) wm.setCaption(this.hWnd, "回收站");
                    else if ("true" === n) wm.setCaption(this.hWnd, this.pwd.replace(/\//g, "\\"));
                    else {
                        const t = this.pwd.substring(0, 1);
                        wm.setCaption(this.hWnd, e.name || ExplorerWindow.driveItem(t).label)
                    }
            } else "" === this.pwd && wm.setCaption(this.hWnd, "我的电脑");
            this._updateRecycleSidebar();
            if ("" === this.pwd) await this.reloadDrives();
            else {
                this.showLoadingOverlay(`正在加载"${this.pwd}"...`);
                const e = this.window.querySelector("items");
                if (!e) return this.hideLoadingOverlay();
                e.replaceChildren(), this.updateSidebarTasks();
                const t = await dm.list(path);
                if (stale()) return;
                const i = shell._currentUser ? `user_${shell._currentUser}.showHiddenContents` : "showHiddenContents",
                    n = "true" === localStorage.getItem(i),
                    o = shell._currentUser ? `user_${shell._currentUser}.showFileExtensions` : "showFileExtensions",
                    s = "true" === localStorage.getItem(o),
                    a = t.filter(e => !(window.explorer.hiddenFiles.includes(e.name) && !n || e.metadata && e.metadata.hidden && !n)).sort((e, t) => "folder" === e.type && "folder" !== t.type ? -1 : "folder" !== e.type && "folder" === t.type ? 1 : e.name.toLowerCase().localeCompare(t.name.toLowerCase())),
                    l = document.createDocumentFragment();
                for (const e of a) {
                    const t = e.id;
                    let i = this.itemTemplate.content.firstElementChild.cloneNode(!0);
                    i.dataset.filePath = t, i.dataset.itemType = e.type;
                    i.fileVersion = this.explorer._fileVersion(e);
                    const o = await ExplorerWindow.determineIconName(e);
                    if (stale()) return;
                    const a = this.window.querySelector("fscontents").classList.contains("listview") ? o.isVfsObjectUrl ? o.src : `res/icons/tray/${o.iconNameForWM}?v=${window.CURRENT_APP_VERSION}` : o.src;
                    setFileIcon(i.querySelector("img"), a), e.metadata && e.metadata.hidden && n && (i.style.opacity = "0.7");
                    let r = e.name;
                    if (path.endsWith("/我的文档/图片收藏")) {
                        const shared = `${DiskManager.USER_PROFILES_BASE_PATH}/All Users/Shared Pictures`;
                        if (r === "Sample Pictures.lnk" && e.content === shared + "/Sample Pictures") r = "示例图片.lnk";
                        if (r === "Shared Pictures.lnk" && e.content === shared) r = "共享图片.lnk";
                    }
                    const d = e.name.includes(".") ? e.name.substring(e.name.lastIndexOf(".") + 1).toLowerCase() : "";
                    if ("file" === e.type && !s && this.explorer.icons[d]) {
                        const e = r.lastIndexOf(".");
                        e > 0 && (r = r.substring(0, e))
                    }
                    i.querySelector("icontitle").textContent = r, "lnk" === d && i.classList.add("shortcut"), i.addEventListener("dblclick", () => this.explorer._handleItemDoubleClick(t, e.type, d, i, this, e)), i.addEventListener("contextmenu", e => {
                        e.preventDefault(), e.stopPropagation(), this.explorer._showItemContextMenu(e, t, i)
                    }), l.appendChild(i)
                }
                e.replaceChildren(l), this.hideLoadingOverlay()
            }
        } catch (e) {
            if (stale()) return;
            this.hideLoadingOverlay(), dialogHandler.spawnDialog({
                title: "错误",
                text: `无法加载文件夹内容：${e.message}`,
                icon: "error",
                buttons: [
                    ["确定", e => wm.closeWindow(e.target.closest("app").id)]
                ]
            })
        } finally {
            document.body.style.cursor = "", this._isReloading = !1, this._reloadQueued && (this._reloadQueued = !1, setTimeout(() => this.reload(), 0))
        }
    }
}
window.ExplorerWindow = ExplorerWindow;
