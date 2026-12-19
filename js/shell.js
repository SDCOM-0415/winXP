import {
    DiskManager
} from "./DiskManager.js";
import {
    MimeTypeUtil
} from "./MimeTypeUtil.js";
export class Shell {
    windowTemplate = '\n                <appheader ondblclick="window.wm.toggleMaximizeWindow(this.parentElement.id);" data-has-contextmenu="true">\n                        <img ondblclick="event.stopPropagation();wm.requestCloseWindow(this.closest(\'app\')?.id)" src="res/icons/tray/defaultapp.png"><span>Windows 运行时应用程序</span>\n                        <contextmenu class="hasicons">\n                                <ul>\n                                        <li class="disabled"><img class="windowcontrols" src="res/ui/classic/restore_classic.png"><span>还原</span></li>\n                                        <li onclick="window.wm.setPosition(wm._contextParent.closest(\'app\').id,0,0);"><span>移到原点</span></li>\n                                        <li class="disabled"><span>大小</span></li>\n                                        <li onclick="window.wm.minimizeWindow(wm._contextParent.closest(\'app\').id);"><img class="windowcontrols" src="res/ui/classic/minimize_classic.png"><span>最小化</span></li>\n                                        <li onclick="window.wm.toggleMaximizeWindow(wm._contextParent.closest(\'app\').id);"><img class="windowcontrols" src="res/ui/classic/maximize_classic.png"><span>最大化</span></li>\n                                        <li class="divider"></li>\n                                        <li onclick="window.wm.requestCloseWindow(wm._contextParent.closest(\'app\').id);"><img class="windowcontrols" src="res/ui/classic/close_classic.png"><span>关闭</span></li>\n                                </ul>\n                        </contextmenu>\n                </appheader>\n                <appanimator><img src="res/icons/tray/defaultapp.png"><span>Windows 运行时应用程序</span></appanimator>\n                <appcontrols>\n                        <captionbutton class="help"><div></div></captionbutton>\n                        <captionbutton class="min" onclick="window.wm.minimizeWindow(this.parentElement.parentElement.id);"><div></div></captionbutton>\n                        <captionbutton class="max" onclick="window.wm.toggleMaximizeWindow(this.parentElement.parentElement.id);"><div></div></captionbutton>\n                        <captionbutton class="res" onclick="window.wm.toggleMaximizeWindow(this.parentElement.parentElement.id);"><div></div></captionbutton>\n                        <captionbutton class="closebtn" onclick="window.wm.requestCloseWindow(this.parentElement.parentElement.id);"><div></div></captionbutton>\n                </appcontrols>\n                <appcontents>\n         <div class="iframe-focus-overlay" style="position: absolute; top: 0; left: 0; width: 100%; height: 100%; z-index: 10; display: none;"></div>\n                </appcontents>\n\n                <appresizers>\n                        <grabber id="n" class="resize n"></grabber>\n                        <grabber id="s" class="resize s"></grabber>\n                        <grabber id="w" class="resize w"></grabber>\n                        <grabber id="e" class="resize e"></grabber>\n                        <grabber id="nw" class="resize nw"></grabber>\n                        <grabber id="ne" class="resize ne"></grabber>\n                        <grabber id="sw" class="resize sw"></grabber>\n                        <grabber id="se" class="resize se"></grabber>\n                </appresizers>\n        ';
    taskbarTemplate = `\n    <startbtn>\n      <contextmenu class="taskbar-menu">\n        <ul>\n          <li class="default" onclick="shell.openStartFolder(); wm.closeStartMenu();"><span>打开</span></li>\n          <li onclick="shell.openStartFolder(); wm.closeStartMenu();"><span>资源管理器</span></li>\n          <li class="disabled"><span>搜索...</span></li>\n          <li class="disabled submenuholder"><span>共享到</span></li>\n          <li onclick="apps.load(\'startprops\').then(app => { if(app) app.start(); }); wm.closeStartMenu();"><span>属性</span></li>\n          <li class="divider"></li>\n          <li class="disabled"><span>打开所有用户</span></li>\n          <li class="disabled"><span>浏览所有用户</span></li>\n        </ul>\n      </contextmenu>\n    </startbtn>\n    <quicklaunch><img onclick="wm.minimizeAllWindows()" src="res/icons/tray/desktop.png?v=${window.CURRENT_APP_VERSION}" onerror="this.onerror=null;this.src=\'res/icons/tray/defaultapp.png?v=${window.CURRENT_APP_VERSION}\'"><img onclick="window.explorer.open();" src="res/icons/tray/explorer.png?v=${window.CURRENT_APP_VERSION}" onerror="this.onerror=null;this.src=\'res/icons/tray/defaultapp.png?v=${window.CURRENT_APP_VERSION}\'"><img onclick="apps.load(\'wmp\').then(app => { if(app) app.start(); });" src="res/icons/tray/wmplayer.png?v=${window.CURRENT_APP_VERSION}" onerror="this.onerror=null;this.src=\'res/icons/tray/defaultapp.png?v=${window.CURRENT_APP_VERSION}\'"></quicklaunch>\n    <taskarea>\n      <contextmenu class="taskbar-menu">\n        <ul>\n          <li class="submenuholder disabled" aria-disabled="true"><span>工具栏</span>\n            <ul>\n              <li><span>链接</span></li>\n              <li><span>桌面</span></li>\n              <li><span>快速启动</span></li>\n              <li class="divider"></li>\n              <li><span>新建工具栏...</span></li>\n            </ul>\n          </li>\n          <li class="divider"></li>\n          <li onclick="wm.cascadeWindows();"><span>层叠窗口</span></li>\n          <li class="disabled"><span>横向平铺窗口</span></li>\n          <li class="disabled"><span>纵向平铺窗口</span></li>\n          <li onclick="wm.minimizeAllWindows();"><span>显示桌面</span></li>\n          <li class="divider"></li>\n          <li onclick="apps.load(\'taskmgr\').then(app => { if(app) app.start(); }); wm.closeStartMenu();"><span>任务管理器</span></li>\n          <li class="divider"></li>\n          <li class="disabled"><span>锁定任务栏</span></li>\n          <li onclick="apps.load(\'startprops\').then(app => { if(app) app.start(); }); wm.closeStartMenu();"><span>属性</span></li>\n        </ul>\n      </contextmenu>\n    </taskarea>\n    <trayarea>\n      <balloonpopup>\n        <balloontitle><img class="balloonicon" src="res/icons/tray/info.png">Windows XP 之旅</balloontitle>\n        <closeballoon onclick="this.parentNode.remove();"><img src="res/ui/luna/close.png"></closeballoon><span class="messagetext" onclick="apps.load(\'help\').then(app => { if(app) app.start(); }); this.parentNode.remove(); wm.closeStartMenu();">要了解 Windows XP 的有趣功能，请单击此处。以后要查找这些信息，请单击「开始」菜单上的“帮助和支持”。</span>\n      </balloonpopup>\n      <traycontain><img src="res/icons/tray/xptour.png" onclick="apps.load(\'xptour\').then(app => { if(app) app.start(); });"><img src="res/icons/tray/sound.png" title="音量" onclick="shell.toggleTrayVolume(this, event)" ondblclick="apps.load(\'sndvol32\').then(app => { if(app) app.start(); });"><img src="res/icons/tray/security.png" ondblclick="apps.load(\'tbd\').then(app => { if(app) app.start(); });"><span id="clock"></span></traycontain>\n      <contextmenu class="taskbar-menu">\n        <ul>\n          <li class="submenuholder disabled" aria-disabled="true"><span>工具栏</span>\n            <ul>\n              <li><span>链接</span></li>\n              <li><span>桌面</span></li>\n              <li><span>快速启动</span></li>\n              <li class="divider"></li>\n              <li><span>新建工具栏...</span></li>\n            </ul>\n          </li>\n          <li class="divider"></li>\n          <li onclick="apps.load(\'timedate\').then(app => app?.start()); wm.closeStartMenu();"><span>调整日期/时间</span></li>\n          <li class="disabled" aria-disabled="true"><span>自定义通知...</span></li>\n          <li class="divider"></li>\n          <li class="disabled"><span>层叠窗口</span></li>\n          <li class="disabled"><span>横向平铺窗口</span></li>\n          <li class="disabled"><span>纵向平铺窗口</span></li>\n          <li onclick="wm.minimizeAllWindows();"><span>显示桌面</span></li>\n          <li class="divider"></li>\n          <li onclick="apps.load(\'taskmgr\').then(app => { if(app) app.start(); }); wm.closeStartMenu();"><span>任务管理器</span></li>\n          <li class="divider"></li>\n          <li class="disabled"><span>锁定任务栏</span></li>\n          <li onclick="apps.load(\'startprops\').then(app => { if(app) app.start(); }); wm.closeStartMenu();"><span>属性</span></li>\n        </ul>\n      </contextmenu>\n    </trayarea>\n  `;
    classicStartmenuTemplate = '\n    <div id="banner"></div>\n    <links>\n      <ul id="links">\n        <li class="submenuholder"><img src="res/icons/start/programgroup.png">程序<ul class="submenu" id="start-programs"></ul>\n        </li>\n        <li class="submenuholder"><img src="res/icons/start/recentfiles.png">文档<ul id="start-documents">\n            <li data-action="open-mydocs" class="new"><a><img src="res/icons/tray/mydocuments.png">我的文档</a></li>\n          </ul>\n        </li>\n        <li class="submenuholder"><img src="res/icons/start/control.png">设置<ul id="start-settings">\n            <li data-action="open-control"><a><img src="res/icons/tray/control.png">控制面板</a></li>\n            <li data-action="open-netprops"><a><img src="res/icons/tray/connections.png">网络连接</a></li>\n            <li><a><img src="res/icons/tray/printfax.png">打印机和传真</a></li>\n            <li data-action="open-startprops"><a><img src="res/icons/tray/startmenu.png">任务栏和开始菜单</a></li>\n          </ul>\n        </li>\n        <li class="submenuholder"><img src="res/icons/start/search.png">搜索<ul id="start-find">\n            <li><a><img src="res/icons/tray/rundll.png">文件或文件夹...</a></li>\n            <li><a><img src="res/icons/tray/netsearch.png">在 Internet 上...</a></li>\n            <li><a><img src="res/icons/tray/users.png">用户...</a></li>\n          </ul>\n        </li>\n        <li data-action="open-help"><img src="res/icons/start/help.png">帮助和支持</li>\n        <li data-action="open-run"><img src="res/icons/start/run.png">运行...</li>\n      </ul>\n      <ul id="poweropt">\n        <li onclick="window.wm.openOverlay(); window.wm.openLogoffOptions();"><img src="res/icons/start/logoff.png">注销用户...</li>\n        <li onclick="window.wm.openOverlay(); window.wm.openPowerOptions();"><img src="res/icons/start/shutdown.png">关闭计算机...</li>\n      </ul>\n    </links>\n  ';
    startmenuTemplate = '\n    <userbar>\n      <usericon><img src="res/users/chess.bmp"><span>Administrator</span></usericon>\n    </userbar>\n    <links>\n      <applinks>\n        <ul id="pinnedapps">\n          <li data-app-id="iexplore"><img src="res/icons/iexplore.png"><span class="title">Internet</span><span class="name">Internet Explorer</span></li>\n          <li data-app-id="outlook"><img src="res/icons/outlook.png"><span class="title">电子邮件</span><span class="name">Outlook Express</span></li>\n        </ul>\n        <ul id="userapps">\n          <li data-app-id="msnmsgr"><img src="res/icons/messenger.png">Windows Messenger</li>\n          <li data-app-id="xptour"><img src="res/icons/xptour.png">漫游 Windows XP</li>\n          <li data-app-id="notepad"><img src="res/icons/notepad.png">记事本</li>\n          <li data-app-id="pinball"><img src="res/icons/pinball.png">三维弹球</li>\n          <li data-app-id="cmd"><img src="res/icons/cmd.png">命令提示符</li>\n        </ul>\n        <ul id="allapps">\n          <li class="submenuHolder">所有程序<progarrow></progarrow>\n            <ul class="submenu" id="start-programs"></ul>\n          </li>\n        </ul>\n      </applinks>\n      <syslinks>\n        <ul id="syslocations">\n          <li data-id="userdocs"><img src="res/icons/mydocuments.png">我的文档</li>\n          <li data-id="userrecent" class="disabled"><img src="res/icons/recentfiles.png">我最近的文档</li>\n          <li data-id="userpics"><img src="res/icons/mypictures.png">图片收藏</li>\n          <li data-id="usermusic"><img src="res/icons/mymusic.png">我的音乐</li>\n          <li data-action="open-mycomputer"><img src="res/icons/mycomputer.png">我的电脑</li>\n        </ul>\n        <ul id="settings">\n          <li data-action="open-control"><img src="res/icons/control.png">控制面板</li>\n          <li data-action="open-appwiz"><img src="res/icons/defaults.png">设定程序访问和默认值</li>\n        </ul>\n        <ul id="support">\n          <li data-action="open-help"><img src="res/icons/help.png">帮助和支持</li>\n          <li class="disabled"><img src="res/icons/search.png">搜索</li>\n          <li data-action="open-run"><img src="res/icons/run.png">运行...</li>\n        </ul>\n      </syslinks>\n    </links>\n    <poweropt>\n      <powercontain>\n        <btncontain onclick="window.wm.openOverlay(); window.wm.openLogoffOptions();">\n          <softbutton class="yellow logoff"></softbutton><span>注销(<u>L</u>)</span>\n        </btncontain>\n        <btncontain onclick="window.wm.openOverlay(); window.wm.openPowerOptions();">\n          <softbutton class="red shutdown"></softbutton><span>关闭计算机(<u>U</u>)</span>\n        </btncontain>\n      </powercontain>\n    </poweropt>\n  ';
    desktopTemplate = '\n    <scene_iconspace></scene_iconspace>\n    <scene_windowspace></scene_windowspace>\n    <scene_shell></scene_shell>\n    <contextmenu>\n      <ul>\n        <li class="submenuholder disabled"><span>排列图标</span></li>\n        <li onclick="if (this.closest(\'contextmenu.visible\')) { this.closest(\'contextmenu.visible\').remove(); } window.explorer.setupDesktop();"><span>刷新</span></li>\n        <li class="divider"></li>\n        <li data-action="paste-clipboard" class="disabled"><span>粘贴</span></li>\n        <li data-action="paste-shortcut" class="disabled"><span>粘贴快捷方式</span></li>\n        <li class="divider"></li>\n        <li class="submenuholder" data-action-group="new"><span>新建</span>\n          <ul class="submenu">\n            <li data-action="new-folder"><span>文件夹</span></li>\n            <li data-action="new-txt"><span>文本文档</span></li>\n            <li data-action="new-bmp"><span>位图图像</span></li>\n            <li class="divider"></li>\n            <li data-action="upload-computer"><span>从计算机上传...</span></li>\n          </ul>\n        </li>\n        <li class="divider"></li>\n        <li onclick="apps.load(\'desk\').then(app => { if(app) app.start(); }); if (this.closest(\'contextmenu.visible\')) { this.closest(\'contextmenu.visible\').remove(); }"><span>属性</span></li>\n      </ul>\n    </contextmenu>\n  ';
    menuEntryTemplate = '<a><img src="res/icons/tray/default.png"><span>默认项</span></a>';
    toggleStorage = {
        taskbarAutoHide: ["if(wm._desktop && wm._desktop.querySelector('taskbar')) wm._desktop.querySelector('taskbar').classList.add('autohide');", "if(wm._desktop && wm._desktop.querySelector('taskbar')) wm._desktop.querySelector('taskbar').classList.remove('autohide');"],
        quickLaunch: ["if(wm._desktop && wm._desktop.querySelector('taskbar quicklaunch')) wm._desktop.querySelector('taskbar quicklaunch').style.display='flex';", "if(wm._desktop && wm._desktop.querySelector('taskbar quicklaunch')) wm._desktop.querySelector('taskbar quicklaunch').style.display='none';"],
        classicStart: ["this.setupStartMenu(this._currentUser);", "this.setupStartMenu(this._currentUser);"],
        noClock: ["if(wm._desktop && wm._desktop.querySelector('taskbar #clock')) wm._desktop.querySelector('taskbar #clock').style.display='none';", "if(wm._desktop && wm._desktop.querySelector('taskbar #clock')) wm._desktop.querySelector('taskbar #clock').style.display='unset';"],
        taskbarOnTop: ["if(wm._desktop && wm._desktop.querySelector('taskbar')) wm._desktop.querySelector('taskbar').style.zIndex='999999';", "if(wm._desktop && wm._desktop.querySelector('taskbar')) wm._desktop.querySelector('taskbar').style.zIndex='0';"],
        noExplorerSidebar: ["this.refreshAllExplorersAndDesktop();", "this.refreshAllExplorersAndDesktop();"],
        showHiddenContents: ["this.refreshAllExplorersAndDesktop();", "this.refreshAllExplorersAndDesktop();"],
        showFileExtensions: ["this.refreshAllExplorersAndDesktop();", "this.refreshAllExplorersAndDesktop();"],
        fullPathInTitle: ["this.refreshAllExplorersAndDesktop();", "this.refreshAllExplorersAndDesktop();"]
    };
    _origin = document.querySelector("scene_holder");
    _dither = document.querySelector("#ditherpixels");
    _logon = document.querySelector("scene_logon");
    _boot = document.querySelector("scene_bootscreen");
    _bootPreviewDismissHandler = null;
    _userDesktop;
    _userShell;
    _desktopInsert;
    _taskbarInsert;
    _startmenuInsert;
    _classicStartmenuInsert;
    _currentUser;
    _loggedOnUsers = [];
    _systemDesktop;
    _programInsert;
    _startItemPaths = new WeakMap();
    _submenuInsert;
    _fastlogon = !1;
    _availablePfpsForUserAccounts = ["airplane.bmp", "astronaut.bmp", "ball.bmp", "beach.bmp", "butterfly.bmp", "car.bmp", "cat.bmp", "chess.bmp", "dirt_bike.bmp", "dog.bmp", "drip.bmp", "duck.bmp", "fish.bmp", "frog.bmp", "guest.bmp", "guitar.bmp", "horses.bmp", "kick.bmp", "lift-off.bmp", "palm_tree.bmp", "pink_flower.bmp", "red_flower.bmp", "skater.bmp", "snowflake.bmp"];
    constructor() {
        this.startmenuContents = ""
    }
    _systemEventMap = {
        Asterisk: {
            internalName: "alert",
            defaultFile: "Windows XP Error.wav"
        },
        "Close program": {
            internalName: "ding",
            defaultFile: ""
        },
        "Critical Battery Alarm": {
            internalName: "battcritical",
            defaultFile: "Windows XP Battery Critical.wav"
        },
        "Critical Stop": {
            internalName: "error",
            defaultFile: "Windows XP Critical Stop.wav"
        },
        "Default Beep": {
            internalName: "xpding",
            defaultFile: "Windows XP Ding.wav"
        },
        Exclamation: {
            internalName: "exclamation",
            defaultFile: "Windows XP Exclamation.wav"
        },
        "Exit Windows": {
            internalName: "shutdown",
            defaultFile: "Windows XP Shutdown.wav"
        },
        "Hardware Fail": {
            internalName: "hdw_fail",
            defaultFile: "Windows XP Hardware Fail.wav"
        },
        "Hardware Insert": {
            internalName: "hdw_insert",
            defaultFile: "Windows XP Hardware Insert.wav"
        },
        "Hardware Remove": {
            internalName: "hdw_remove",
            defaultFile: "Windows XP Hardware Remove.wav"
        },
        Logoff: {
            internalName: "logoff",
            defaultFile: "Windows XP Logoff Sound.wav"
        },
        Logon: {
            internalName: "logon",
            defaultFile: "Windows XP Logon Sound.wav"
        },
        "Menu command": {
            internalName: "start",
            defaultFile: "Windows XP Start.wav"
        },
        "Recycle Empty": {
            internalName: "recycle",
            defaultFile: "recycle.wav"
        },
        "Start Windows": {
            internalName: "startup",
            defaultFile: "Windows XP Startup.wav"
        },
        "Windows Balloon": {
            internalName: "balloon",
            defaultFile: "Windows XP Balloon.wav"
        }
    };
    generateCoreJsForWebview_flatfile(e, n, s, t, a, i) {
        const {
            windowWidth: o,
            windowHeight: l,
            startMaximized: r,
            resizable: c,
            immersive: p
        } = a, d = e.replace(/[^a-zA-Z0-9_-]/g, ""), u = n.replace(/'/g, "\\'").replace(/"/g, '\\"'), m = s.replace(/'/g, "\\'").replace(/"/g, '\\"');
        let w = "";
        return p && (w = '\n            const enterImmersiveSVG = `<svg width="24px" height="24px" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg"><g id="SVGRepo_bgCarrier" stroke-width="0"></g><g id="SVGRepo_tracerCarrier" stroke-linecap="round" stroke-linejoin="round"></g><g id="SVGRepo_iconCarrier"> <path d="M21.7092 2.29502C21.8041 2.3904 21.8757 2.50014 21.9241 2.61722C21.9727 2.73425 21.9996 2.8625 22 2.997L22 3V9C22 9.55228 21.5523 10 21 10C20.4477 10 20 9.55228 20 9V5.41421L14.7071 10.7071C14.3166 11.0976 13.6834 11.0976 13.2929 10.7071C12.9024 10.3166 12.9024 9.68342 13.2929 9.29289L18.5858 4H15C14.4477 4 14 3.55228 14 3C14 2.44772 14.4477 2 15 2H20.9998C21.2749 2 21.5242 2.11106 21.705 2.29078L21.7092 2.29502Z" fill="#ffffff"></path> <path d="M10.7071 14.7071L5.41421 20H9C9.55228 20 10 20.4477 10 21C10 21.5523 9.55228 22 9 22H3.00069L2.997 22C2.74301 21.9992 2.48924 21.9023 2.29502 21.7092L2.29078 21.705C2.19595 21.6096 2.12432 21.4999 2.07588 21.3828C2.02699 21.2649 2 21.1356 2 21V15C2 14.4477 2.44772 14 3 14C3.55228 14 4 14.4477 4 15V18.5858L9.29289 13.2929C9.68342 12.9024 10.3166 12.9024 10.7071 13.2929C11.0976 13.6834 11.0976 14.3166 10.7071 14.7071Z" fill="#ffffff"></path> </g></svg>`;\n            const exitImmersiveSVG = `<svg width="24px" height="24px" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg"><g id="SVGRepo_bgCarrier" stroke-width="0"></g><g id="SVGRepo_tracerCarrier" stroke-linecap="round" stroke-linejoin="round"></g><g id="SVGRepo_iconCarrier"> <path d="M21.7071 3.70711L16.4142 9H20C20.5523 9 21 9.44772 21 10C21 10.5523 20.5523 11 20 11H14.0007L13.997 11C13.743 10.9992 13.4892 10.9023 13.295 10.7092L13.2908 10.705C13.196 10.6096 13.1243 10.4999 13.0759 10.3828C13.0273 10.2657 13.0004 10.1375 13 10.003L13 10V4C13 3.44772 13.4477 3 14 3C14.5523 3 15 3.44772 15 4V7.58579L20.2929 2.29289C20.6834 1.90237 21.3166 1.90237 21.7071 2.29289C22.0976 2.68342 22.0976 3.31658 21.7071 3.70711Z" fill="#ffffff"></path> <path d="M9 20C9 20.5523 9.44772 21 10 21C10.5523 21 11 20.5523 11 20V14.0007C11 13.9997 11 13.998 11 13.997C10.9992 13.7231 10.8883 13.4752 10.7092 13.295C10.7078 13.2936 10.7064 13.2922 10.705 13.2908C10.6096 13.196 10.4999 13.1243 10.3828 13.0759C10.2657 13.0273 10.1375 13.0004 10.003 13C10.002 13 10.001 13 10 13H4C3.44772 13 3 13.4477 3 14C3 14.5523 3.44772 15 4 15H7.58579L2.29289 20.2929C1.90237 20.6834 1.90237 21.3166 2.29289 21.7071C2.68342 22.0976 3.31658 22.0976 3.70711 21.7071L9 16.4142V20Z" fill="#ffffff"></path> </g></svg>`;\n            let isInImmersive = false; let immersiveToggleBtn = null;\n            const refocusIframe = () => { const iframe = fullscreenContainer.querySelector(\'iframe\'); if (iframe && iframe.contentWindow) { setTimeout(() => iframe.contentWindow.focus(), 150); } };\n            const createButton = () => { immersiveToggleBtn = document.createElement(\'div\'); immersiveToggleBtn.style.cssText = \'position: absolute; top: 10px; right: 10px; z-index: 10; width: 32px; height: 32px; background: rgba(0,0,0,0.5); border: 1px solid rgba(255,255,255,0.2); border-radius: 5px; user-select: none; display: flex; align-items: center; justify-content: center; cursor: url(\'/res/ui/cursors/link.png\') 4 0, url(\'/res/ui/cursors/link.cur\'), pointer;\'; fullscreenContainer.appendChild(immersiveToggleBtn); };\n            const updateButtonState = () => { if (!immersiveToggleBtn) createButton(); if (isInImmersive) { immersiveToggleBtn.innerHTML = exitImmersiveSVG; immersiveToggleBtn.onclick = (e) => { e.stopPropagation(); exitImmersive(); }; } else { immersiveToggleBtn.innerHTML = enterImmersiveSVG; immersiveToggleBtn.onclick = (e) => { e.stopPropagation(); enterImmersive(); }; } };\n            const enterImmersive = () => { if (isInImmersive || !fullscreenContainer) return; fullscreenContainer.requestFullscreen().catch(err => console.error(err)); };\n            const exitImmersive = () => { if (!isInImmersive) return; if (document.fullscreenElement) document.exitFullscreen().catch(err => console.error(err)); };\n            const handleFullscreenChange = () => { const isNowImmersive = document.fullscreenElement === fullscreenContainer; if (isInImmersive !== isNowImmersive) { isInImmersive = isNowImmersive; updateButtonState(); refocusIframe(); } };\n            setTimeout(() => { if(selfWindow && !selfWindow.classList.contains(\'maximized\')) { wm.toggleMaximizeWindow(hWnd); } setTimeout(enterImmersive, 250); }, 100);\n            document.addEventListener(\'fullscreenchange\', handleFullscreenChange);\n            updateButtonState();\n            selfWindow.addEventListener(\'wm:windowClosed\', () => { document.removeEventListener(\'fullscreenchange\', handleFullscreenChange); if (immersiveToggleBtn) immersiveToggleBtn.remove(); }, { once: true });\n        '), `(function() {\n    const webAppTemplate = \`<appcontentholder class="${d}-webapp" style="display: flex; flex-direction: column; height:100%; position: relative;"><iframe src="" style="width: 100%; height: 100%; border: none; flex-grow:1;" name="${d}Frame" allowfullscreen></iframe></appcontentholder>\`;\n    window.registerApp({\n        _template: null,\n        setup: async function() { this._template = document.createElement("template"); this._template.innerHTML = webAppTemplate; },\n        start: function(options = {}) {\n            var windowContents = this._template.content.firstElementChild.cloneNode(true);\n            var hWnd = wm.createNewWindow("${d}", windowContents);\n            var selfWindow = wm._windows[hWnd];\n            var fullscreenContainer = selfWindow.querySelector('.${d}-webapp');\n            ${i?`\n            const vfsPath = "${t.replace(/"/g,'\\"')}";\n            selfWindow.querySelector('iframe').src = '/vfs/' + vfsPath;\n    `:`\n            selfWindow.querySelector('iframe').src = "${t.replace(/"/g,'\\"')}";\n    `}\n            wm.setIcon(hWnd, "${m}");\n            wm.setCaption(hWnd, "${u}");\n            const winSettings = options.windowSettings || { windowWidth: "${String(o||"800")}", windowHeight: "${String(l||"600")}", startMaximized: ${r?"true":"false"}, resizable: ${c?"true":"false"}, immersive: ${p?"true":"false"} };\n\n            if (winSettings.immersive) {\n                wm.setSize(hWnd, String(winSettings.windowWidth), String(winSettings.windowHeight));\n                ${w}\n            } else {\n                wm.setSize(hWnd, winSettings.startMaximized ? 'auto' : String(winSettings.windowWidth), winSettings.startMaximized ? 'auto' : String(winSettings.windowHeight));\n                if (winSettings.startMaximized) { setTimeout(() => { if(selfWindow) wm.toggleMaximizeWindow(hWnd); }, 200); }\n            }\n            if (!winSettings.resizable) { wm.setNoResize(hWnd); }\n            return hWnd;\n        }\n    });\n})();`
    }
    async setup() {
        if (this._desktopInsert = document.createElement("scene_desktop"), this._desktopInsert.innerHTML = this.desktopTemplate, this._taskbarInsert = document.createElement("taskbar"), this._taskbarInsert.innerHTML = this.taskbarTemplate, this._startmenuInsert = document.createElement("startmenu"), this._startmenuInsert.innerHTML = this.startmenuTemplate, this._startmenuInsert.classList.add("hidden"), this._classicStartmenuInsert = document.createElement("startmenu"), this._classicStartmenuInsert.innerHTML = this.classicStartmenuTemplate, this._classicStartmenuInsert.classList.add("classic"), this._classicStartmenuInsert.classList.add("hidden"), this._programInsert = document.createElement("li"), this._programInsert.innerHTML = this.menuEntryTemplate, this._submenuInsert = document.createElement("ul"), this._submenuInsert.classList.add("submenu"), this._systemDesktop = document.querySelector("scene_desktop[data-env='system']"), this._systemDesktop || (this._systemDesktop = document.createElement("scene_desktop"), this._systemDesktop.dataset.env = "system", this._systemDesktop.style.background = "none", this._systemDesktop.style.zIndex = "2", this._systemDesktop.style.pointerEvents = "none", this._origin.insertBefore(this._systemDesktop, this._origin.querySelector("scene_bootscreen"))), !this._systemDesktop.querySelector("scene_windowspace")) {
            const e = document.createElement("scene_windowspace");
            this._systemDesktop.appendChild(e)
        }
        if (!this._systemDesktop.querySelector("scene_shell")) {
            const e = document.createElement("scene_shell");
            e.style.display = "none", e.innerHTML = "<taskbar><taskarea></taskarea></taskbar>", this._systemDesktop.appendChild(e)
        }
        await this.populateLogonScreen(), (null == localStorage.getItem("bootDelay") || "4000" === localStorage.getItem("bootDelay")) && localStorage.setItem("bootDelay", "1000"), "true" == localStorage.getItem("devMode") && (localStorage.setItem("bootDelay", "0"), this._fastlogon = !0), dm.addEventListener("fileChanged", e => {
            const n = DiskManager.USER_PROFILES_BASE_PATH + "/All Users/Start Menu",
                s = `${DiskManager.USER_PROFILES_BASE_PATH}/All Users/Start Menu/Programs`,
                t = this._currentUser ? `${DiskManager.USER_PROFILES_BASE_PATH}/${this._currentUser}/Start Menu` : null;
            let a = e.detail.path,
                i = e.detail.path;
            if ("rename" === e.detail.type && (e.detail.oldPath && (e.detail.oldPath.startsWith(n) || t && e.detail.oldPath.startsWith(t)) ? a = e.detail.oldPath : e.detail.newPath && (e.detail.newPath.startsWith(n) || t && e.detail.newPath.startsWith(t)) && (a = e.detail.newPath), this._currentUser)) {
                const n = `${DiskManager.USER_PROFILES_BASE_PATH}/${this._currentUser}/Desktop`;
                e.detail.oldPath && e.detail.oldPath.startsWith(n) ? i = e.detail.oldPath : e.detail.newPath && e.detail.newPath.startsWith(n) && (i = e.detail.newPath)
            }
            a && (a.startsWith(s) || t && a.startsWith(t)) && this._currentUser && wm._desktop && wm._desktop.id === this._currentUser && this.setupStartMenu(this._currentUser), this._currentUser && i && i.startsWith(`${DiskManager.USER_PROFILES_BASE_PATH}/${this._currentUser}/Desktop`) && window.explorer && window.explorer.setupDesktop()
        }), dm.addEventListener("drivePopulated", e => {
            "C" === e.detail.drive && "system" === e.detail.type && "success" === e.detail.status && this._currentUser && wm._desktop && wm._desktop.id === this._currentUser && (this.setupStartMenu(this._currentUser), window.explorer && "function" == typeof window.explorer.setupDesktop && window.explorer.setupDesktop())
        }), window.addEventListener("usersUpdated", () => {
            this.populateLogonScreen()
        });
        // 商店页面已移除。只保留桌面内部的更新和卸载入口，不再通过窗口消息操作应用。
        this.handleAppStoreInstallRequest = handleFlatFileAppStoreInstallRequest;
        this.handleAppStoreUninstallRequest = handleFlatFileAppStoreUninstallRequest;
    }
    async populateLogonScreen() {
        const e = this._logon.querySelector("rightcontain");
        if (!e) return;
        e.innerHTML = "";
        const n = JSON.parse(localStorage.getItem("users") || "[]");
        if (0 === n.length && localStorage.getItem("oobepassed")) return localStorage.removeItem("oobepassed"), localStorage.removeItem("cDriveSystemVersion"), localStorage.removeItem("eDriveVersion"), void await this.runOobe();
        await Promise.all(n.map(async u => {
            const profilePath = `${DiskManager.USER_PROFILES_BASE_PATH}/${u.username}`;
            if (!(await dm.open(profilePath).catch(() => null))) await this.setupUserProfilesVFS([u]);
        }));
        n.forEach(n => {
            const s = document.createElement("user");
            s.id = n.username, s.setAttribute("data-theme", n.theme || "luna"), s.setAttribute("data-style", n.style || "blue"), s.setAttribute("data-wallpaper", n.wallpaper || "stock-wallpapers/Bliss.jpg"), s.setAttribute("data-wpmode", n.wpMode || "stretch"), s.onclick = () => this.logonUser(s);
            const t = n.pfp || "res/users/chess.bmp";
            s.innerHTML = `\n    <a>\n        <usericon>\n            <img src="${t}">\n            <span class="name">${n.username}</span>\n            <span class="apps"></span>\n        </usericon>\n        <div class="logon-password-entry">\n            <span>键入您的密码</span>\n            <input type="password" class="logon-password-input">\n            <a class="logon-password-go"><img src="/res/ui/nav/go.png" width="23px" height="23px"></a>\n            <div class="logon-password-error"></div>\n        </div>\n    </a>\n`, e.appendChild(s)
        })
    }
    async setupUserProfilesVFS(e) {
        await dm.ready();
        const n = `${DiskManager.USER_PROFILES_BASE_PATH}/Default User`;
        for (const s of e) {
            const username = s.username;
            const e = `${DiskManager.USER_PROFILES_BASE_PATH}/${s.username}`;
            try {
                await dm.mkdir(e).catch(() => {});
                const s = dm.join(e, "我的文档");
                await dm.mkdir(s).catch(() => {});
                const t = dm.join(n, "我的文档"),
                    a = await dm.list(t);
                for (const e of a) await dm.copy(e.id, s);
                const i = dm.join(e, "Desktop");
                await dm.mkdir(i).catch(() => {});
                const o = dm.join(e, "Start Menu");
                await dm.mkdir(o).catch(() => {}), await dm.mkdir(dm.join(o, "Programs")).catch(() => {});
                const l = dm.join(n, "Desktop"),
                    r = dm.join(n, "Start Menu"),
                    c = await dm.list(l);
                for (const e of c) await dm.copy(e.id, i);
                const p = await dm.list(r);
                for (const e of p) await dm.copy(e.id, o);
                // 首次建档已种默认快捷方式, 之后删掉不再补回。
                localStorage.setItem(`user_${username}.defaultShortcutsSeeded`, "true")
            } catch (e) {}
        }
    }
    async _ensureUserProfile(username) {
        await dm.ready();
        const base = DiskManager.USER_PROFILES_BASE_PATH;
        const profile = `${base}/${username}`;
        const template = `${base}/Default User`;
        // 默认快捷方式只在首次建档时种: 档案已存在 (旧档案/已登录过) 或已种过标志时,
        // 不再从 Default User 模板补 Desktop/Start Menu, 用户删掉的快捷方式不会复活。
        const profileExisted = !!(await dm.open(profile).catch(() => null));
        const seededKey = `user_${username}.defaultShortcutsSeeded`;
        const alreadySeeded = "true" === localStorage.getItem(seededKey);
        await dm.mkdir(profile).catch(() => {});
        await Promise.all(["我的文档", "Desktop", "Start Menu"].map(dir => dm.mkdir(`${profile}/${dir}`).catch(() => {})));
        await Promise.all(["我的文档/图片收藏", "我的文档/我的音乐", "我的文档/我的视频", "Start Menu/Programs"].map(dir => dm.mkdir(`${profile}/${dir}`).catch(() => {})));
        const docs = `${profile}/我的文档`;
        const pictures = `${docs}/图片收藏`;
        const samples = `${base}/All Users/Shared Pictures/Sample Pictures`;
        const mediaDirs = new Map([["My Pictures", "图片收藏"], ["My Music", "我的音乐"], ["My Videos", "我的视频"]]);
        // 旧用户目录只在同盘迁移：同名文件夹递归合并，其余节点由 move 在一个事务内
        // 避让重名、写入目标并删除源。失败项留在原处，绝不递归删除未搬完的目录。
        const migrationFailed = error => console.warn("旧目录迁移未完成，下次登录时重试。", error);
        const migrateDir = async (from, to, aliases) => {
            if ((await dm.open(from))?.type !== "folder" || (await dm.open(to))?.type !== "folder") return;
            for (const item of await dm.list(from)) {
                try {
                    if (item.type === "folder") {
                        const alias = aliases?.get(item.name);
                        const target = dm.join(to, alias || item.name);
                        if (target !== from && (alias || (await dm.open(target))?.type === "folder")) {
                            await migrateDir(item.id, target);
                            continue;
                        }
                    }
                    await dm.move(item.id, to);
                } catch (error) {
                    migrationFailed(error);
                }
            }
            await dm.removeEmptyFolder(from);
        };
        await migrateDir(`${profile}/My Documents`, docs, mediaDirs).catch(migrationFailed);
        for (const [oldName, newName] of mediaDirs)
            await migrateDir(`${docs}/${oldName}`, `${docs}/${newName}`).catch(migrationFailed);

        // 模板仅补缺，不移动原件；直接将英文媒体目录映射到中文目录，避免反复生成副本。
        const mergeDir = async (from, to, aliases) => {
            const existing = new Set((await dm.list(to).catch(() => [])).map(x => x.name));
            await Promise.all((await dm.list(from).catch(() => [])).map(item => {
                const alias = item.type === "folder" && aliases?.get(item.name);
                if (alias) return mergeDir(item.id, dm.join(to, alias));
                // 旧英文模板中的图片快捷方式也走下面的一次性补种，避免登录时复活。
                if (to === pictures && /^(Sample Pictures|Shared Pictures)\.lnk$/i.test(item.name)) return;
                if (!existing.has(item.name)) return dm.copy(item.id, to).catch(() => {});
            }));
        };
        await mergeDir(`${template}/My Documents`, docs, mediaDirs);
        // 模板"我的文档"照常合并 (旧档案迁移); Desktop/Start Menu 默认快捷方式仅首次建档种。
        await mergeDir(`${template}/我的文档`, `${profile}/我的文档`);
        if (!alreadySeeded && !profileExisted) {
            await Promise.all([mergeDir(`${template}/Desktop`, `${profile}/Desktop`), mergeDir(`${template}/Start Menu`, `${profile}/Start Menu`)]);
        }
        alreadySeeded || localStorage.setItem(seededKey, "true");
        // 旧 VFS 兼容: 删除应用商店残留快捷方式, 英文开始菜单/桌面条目改中文名
        const renames = {
            "Accessories": "附件", "Games": "游戏", "Startup": "启动",
            "Entertainment": "娱乐", "System Tools": "系统工具",
            "Calculator.lnk": "计算器.lnk", "Notepad.lnk": "记事本.lnk",
            "Paint.lnk": "画图.lnk", "WordPad.lnk": "写字板.lnk",
            "Command Prompt.lnk": "命令提示符.lnk", "Minesweeper.lnk": "扫雷.lnk",
            "Solitaire.lnk": "纸牌.lnk", "Spider Solitaire.lnk": "蜘蛛纸牌.lnk",
            "Pinball.lnk": "三维弹球.lnk", "Hearts.lnk": "红心大战.lnk",
            "FreeCell.lnk": "空当接龙.lnk", "Sound Recorder.lnk": "录音机.lnk",
            "Volume Control.lnk": "音量控制.lnk", "My Documents.lnk": "我的文档.lnk",
            "Windows Explorer.lnk": "Windows 资源管理器.lnk"
        };
        const cleanup = async (dir, depth) => {
            const items = await dm.list(dir).catch(() => []);
            const names = new Set(items.map(x => x.name));
            for (const item of items) {
                if (/^(Web App Installer|App Market|Set Program Access and Defaults)(\.lnk)?$/i.test(item.name)) {
                    await dm.permanentDelete(item.id).catch(() => {});
                } else if ("Programs" === item.name && "folder" === item.type && dir.endsWith("/Programs")) {
                    // 与中文"程序"重复的英文 Programs 也要保留同名项和失败项。
                    await migrateDir(item.id, dir).catch(migrationFailed);
                } else if (/^(Web App Installer|App Market)\.lnk$/i.test(item.name)) {
                    await dm.permanentDelete(item.id).catch(() => {});
                } else if (renames[item.name] && names.has(renames[item.name]) && item.name.endsWith(".lnk")) {
                    // 中文版快捷方式已存在时删除英文旧名残留 (如桌面 My Documents.lnk 与 我的文档.lnk 并存)
                    await dm.permanentDelete(item.id).catch(() => {});
                } else if (renames[item.name] && !names.has(renames[item.name])) {
                    await dm.rename(item.id, renames[item.name]).catch(() => {});
                    if ("folder" === item.type && depth > 0) await cleanup(`${dir}/${renames[item.name]}`, depth - 1);
                } else if ("folder" === item.type && depth > 0) {
                    await cleanup(item.id, depth - 1);
                }
            }
        };
        await Promise.all([
            cleanup(`${profile}/Desktop`, 0),
            cleanup(`${profile}/Start Menu/Programs`, 3),
            cleanup(`${base}/All Users/Start Menu/Programs`, 3),
            cleanup(`${base}/All Users/Desktop`, 0),
            cleanup(`${profile}/Start Menu`, 0),
            cleanup(`${base}/All Users/Start Menu`, 0),
            cleanup(`${template}/Desktop`, 0)
        ]);
        // 游戏补全: 旧档案一次性补种红心大战/空当接龙快捷方式到 All Users 游戏组,
        // 标志置位后不再补, 用户之后删掉不会复活。
        if ("true" !== localStorage.getItem("gamesShortcutsSeeded324")) {
            try {
                const gamesDir = `${base}/All Users/Start Menu/Programs/游戏`;
                await dm.mkdir(gamesDir).catch(() => {});
                const existing = new Set((await dm.list(gamesDir).catch(() => [])).map(x => x.name));
                for (const [name, app, icon] of [["红心大战.lnk", "hearts", "hearts.png"], ["空当接龙.lnk", "freecell", "freecell.png"]]) {
                    if (!existing.has(name)) {
                        await dm.writeFile(`${gamesDir}/${name}`, JSON.stringify({ action: `app:${app}` }), { metadata: { icon } }).catch(() => {});
                    }
                }
                localStorage.setItem("gamesShortcutsSeeded324", "true");
            } catch (e) {}
        }
        // 兼容空的系统程序占位文件；不覆盖已编辑文件，也不重建用户删除的快捷方式。
        try {
            const tools = [
                ["字符映射表", "charmap", "font.png"],
                ["磁盘清理", "cleanmgr", "diskclean.png"],
                ["磁盘碎片整理程序", "dfrg", "drive.png"]
            ];
            const dir = `${base}/All Users/Start Menu/Programs/附件/系统工具`;
            const seed = !localStorage.getItem("systemToolsSeeded342") && (await dm.open(dir))?.type === "folder";
            for (const [title, id, icon] of tools) {
                const content = JSON.stringify({ action: `app:${id}`, icon });
                const options = { metadata: { icon }, suppressEvents: true };
                const link = `${dir}/${title}.lnk`;
                if (seed && !await dm.open(link)) await dm.writeFile(link, content, options);
                if (id !== "dfrg") {
                    const exe = `C:/WINDOWS/system32/${id}.exe`;
                    const node = await dm.open(exe);
                    if (node?.type === "file" && node.content === "") await dm.writeFile(exe, content, options);
                }
            }
            if (seed) localStorage.setItem("systemToolsSeeded342", "true");
        } catch (error) {
            console.warn("系统工具快捷方式未能初始化。", error);
        }
        // 旧 VFS 兼容: 示例图片/欢迎音乐条目缺失时补种子
        const reseed = async (vfsPath, resPath) => {
            const node = await dm.open(vfsPath).catch(() => null);
            const wantType = resPath.endsWith(".mp3") ? "audio/" : "image/";
            if (node && node.content instanceof Blob && node.content.size > 0 && node.content.type.startsWith(wantType)) return;
            try {
                const blob = await (await fetch(resPath)).blob();
                const parent = vfsPath.substring(0, vfsPath.lastIndexOf("/"));
                const parts = parent.split("/").slice(1);
                let cur = parent.split("/")[0];
                for (const part of parts) { cur += "/" + part; await dm.mkdir(cur).catch(() => {}); }
                await dm.writeFile(vfsPath, blob);
            } catch (e) {}
        };
        await reseed("C:/WINDOWS/system32/oobe/images/title.wma", "res/audio/title.mp3");
        for (const [name, file] of [["Blue Hills.jpg", "bluehills.jpg"], ["Sunset.jpg", "sunset.jpg"], ["Water Lilies.jpg", "waterlilies.jpg"], ["Winter.jpg", "winter.jpg"]]) {
            await reseed(`${samples}/${name}`, `res/pictures/${file}`);
        }
        // 旧档案先创建了空的“图片收藏”，模板合并会跳过同名目录。只补快捷方式，
        // 不复制共享图片，也不覆盖已使用的目录或用户主动删除的入口。
        const sampleKey = `user_${username}.samplePicturesShortcutSeeded331`;
        if (!localStorage.getItem(sampleKey)) {
            try {
                if (!(await dm.list(pictures)).length) {
                    const removed = (await dm.list(DiskManager.RECYCLE_BIN_PATH)).some(item => {
                        const path = item.metadata?.originalPath;
                        return path === docs || path === pictures || path?.startsWith(pictures + "/");
                    });
                    if (!removed) {
                        if (!(await dm.list(samples)).some(item => item.type === "file" && /\.jpg$/i.test(item.name))) return;
                        const link = `${pictures}/Sample Pictures.lnk`;
                        if (!await dm.open(link)) await dm.writeFile(link, samples, { metadata: { icon: "folder.png" }, suppressEvents: true });
                    }
                }
                localStorage.setItem(sampleKey, "true");
            } catch (error) {
                console.warn("示例图片快捷方式未能初始化。", error);
            }
        }
    }
    createWindowManagerLinks(e, n, s) {
        window.initializeScreensaver?.();
        wm._desktop = e;
        wm._windowspace = e.querySelector("scene_windowspace");
        wm._taskholder = n.querySelector("taskarea");
        wm._startButton = n.querySelector("startbtn");
        wm._startMenu = s;
        wm._taskholder.addEventListener("click", event => {
            if (event.target === wm._taskholder) wm.defocusAllWindows()
        });
        window.explorer.addDropHandlers(e);
        e.addEventListener("contextmenu", event => {
            if (event.target === e || event.target.matches("scene_iconspace")) {
                event.preventDefault();
                event.stopPropagation();
                this._showDesktopContextMenu(event)
            }
        })
    }
    _showDesktopContextMenu(e) {
        window.explorer && "function" == typeof window.explorer._showDesktopContextMenu && window.explorer._showDesktopContextMenu(e)
    }
    // 更新标志仍在而 IndexedDB 被清理时，安装流程可能不会重建 All Users。
    // 只读使用随系统分发的开始菜单，不重装 C 盘或写回用户删掉的快捷方式。
    async _stockStartMenu(path) {
        const controller = new AbortController();
        const timeout = setTimeout(() => controller.abort(), 3000);
        try {
            const response = await fetch("res/data/drive_c_system.json", { signal: controller.signal });
            if (!response.ok) return [];
            const disk = await response.json();
            const source = disk.contents["Documents and Settings"].contents["All Users"].contents["Start Menu"];
            const entries = (dir, parent) => Object.entries(dir.contents).map(([name, node]) => {
                const id = dm.join(parent, name);
                const folder = node.type === "directory";
                return {
                    id, name, type: folder ? "folder" : "file", stockMenu: true,
                    metadata: { ...node.metadata, icon: node.icon || node.metadata?.icon },
                    content: folder ? null : typeof node.contents === "string" ? node.contents : JSON.stringify(node.contents),
                    children: folder ? entries(node, id) : null
                };
            });
            return entries(source, path);
        } catch (error) {
            console.warn("无法读取内置开始菜单。", error);
            return [];
        } finally {
            clearTimeout(timeout);
        }
    }
    async _fillProgramGroup(list, entries, user) {
        const showHidden = localStorage.getItem(`user_${user}.showHiddenContents`) === "true";
        const visible = entries.filter(node => showHidden || !node.metadata?.hidden);
        visible.sort((a, b) => Number(b.type === "folder") - Number(a.type === "folder")
            || a.name.toLowerCase().localeCompare(b.name.toLowerCase()));
        // 在原位置并行构造；一个坏链接或子目录不能让后续程序一起消失。
        const items = await Promise.all(visible.map(node => this._programMenuItem(node, user).catch(error => {
            console.warn("未能显示开始菜单项。", error);
            return null;
        })));
        list.append(...items.filter(Boolean));
    }
    async _programMenuItem(node, user) {
        const item = this._programInsert.cloneNode(true);
        if (!node.stockMenu) this._startItemPaths.set(item, node.id);
        item.querySelector("span").textContent = node.name.replace(/\.lnk$/i, "");
        const img = item.querySelector("img");
        img.onerror = () => {
            img.onerror = null;
            img.src = "res/icons/tray/defaultapp.png";
        };
        const icon = await window.ExplorerWindow.determineIconName(node);
        img.src = icon.isVfsObjectUrl ? icon.src : icon.src.replace("res/icons/", "res/icons/tray/");
        if (node.type === "folder") {
            item.classList.add("submenuHolder");
            const group = item.appendChild(this._submenuInsert.cloneNode(true));
            const entries = node.stockMenu ? node.children : await dm.list(node.id).catch(() => []);
            await this._fillProgramGroup(group, entries, user);
            if (!group.children.length) group.innerHTML = '<li class="empty"><a><img src="res/icons/tray/empty.png">(空)</a></li>';
        } else if (node.type === "file") {
            const ext = node.name.split(".").pop().toLowerCase();
            let target = node.id;
            if (ext === "lnk") {
                const text = node.content instanceof Blob ? await node.content.text() : node.content;
                if (typeof text === "string" && text.trim()) {
                    let link;
                    try { link = JSON.parse(text); } catch {}
                    if (typeof node.content === "string" && typeof link?.action === "string") {
                        item.dataset.launchAppId = apps.shortcutId?.(link.action) || "";
                    }
                    if (link?.action === "app:tbd") item.classList.add("disabled");
                    if (link?.target) target = link.target;
                    else if (/^[CDE]:\//.test(text.trim())) target = text.trim();
                }
            }
            const launchedKey = `user_${user}_launchedApp_${target}`;
            if (!localStorage.getItem(launchedKey)) item.classList.add("new");
            item.addEventListener("click", event => {
                event.preventDefault();
                event.stopPropagation();
                if (item.classList.contains("disabled")) return;
                // Safari 冷启动模块时不要等磁盘读取、动态导入和窗口初始化结束才收起菜单。
                wm.closeStartMenu();
                item.classList.remove("new");
                localStorage.setItem(launchedKey, "true");
                window.explorer._handleItemDoubleClick(node.id, node.type, ext, null, null, node);
            });
        }
        return item;
    }
    async setupStartMenuItems(list, user = this._currentUser) {
        if (!list) return;
        await dm.ready();
        const common = `${DiskManager.USER_PROFILES_BASE_PATH}/All Users/Start Menu`;
        const personal = `${DiskManager.USER_PROFILES_BASE_PATH}/${user}/Start Menu`;
        const read = async path => {
            const root = await dm.list(path).catch(() => []);
            if (path === common && !root.length && !await dm.open(path).catch(() => null)) {
                return this._stockStartMenu(path);
            }
            return root;
        };
        const roots = await Promise.all([read(common), read(personal)]);
        const isPrograms = node => node.type === "folder" && /^(Programs|程序)$/i.test(node.name);
        const pinned = document.createDocumentFragment();
        const programs = document.createDocumentFragment();
        for (const root of roots) {
            await this._fillProgramGroup(pinned, root.filter(node => !isPrograms(node)), user);
            for (const dir of root.filter(isPrograms)) {
                const entries = dir.stockMenu ? dir.children : await dm.list(dir.id).catch(() => []);
                await this._fillProgramGroup(programs, entries, user);
            }
        }
        if (pinned.children.length && programs.children.length) {
            pinned.appendChild(document.createElement("li")).className = "divider";
        }
        list.replaceChildren(pinned, programs);
        if (!list.children.length) list.innerHTML = '<li class="empty"><a><img src="res/icons/tray/empty.png">(空)</a></li>';
    }
    openStartFolder() {
        window.explorer.open(`${DiskManager.USER_PROFILES_BASE_PATH}/${this._currentUser}/Start Menu`);
    }
    _bindStartMenu(menu, user) {
        const docs = `${DiskManager.USER_PROFILES_BASE_PATH}/${user}/我的文档`;
        const locations = { userdocs: docs, userpics: `${docs}/图片收藏`, usermusic: `${docs}/我的音乐` };
        for (const item of menu.querySelectorAll("links li.disabled, links li.empty, #start-settings > li:not([data-action]), #start-find > li")) {
            item.classList.add("disabled");
            item.classList.remove("new");
            item.setAttribute("aria-disabled", "true");
        }
        menu.addEventListener("click", event => {
            if (!event.target.closest("li.disabled")) return;
            event.preventDefault();
            event.stopPropagation();
        }, true);
        menu.addEventListener("contextmenu", event => {
            const item = event.target.closest("links li");
            if (!item || item.matches(".disabled, .divider") || item.closest("#poweropt")) return;
            if (item.dataset.action === "open-mycomputer") {
                return this._showShellMenu(event, window.explorer._myComputerMenuItems());
            }
            const path = this._startItemPaths.get(item) || locations[item.dataset.id]
                || (item.dataset.action === "open-mydocs" ? docs : null);
            const group = item.querySelector(":scope > ul");
            const isFolder = group || item.dataset.id || item.dataset.action === "open-mydocs";
            const open = group?.id === "start-programs" ? () => this.openStartFolder()
                : group && path ? () => window.explorer.open(path)
                : group ? () => {
                    // 只读目录没有实际磁盘路径；按祖先顺序展开真实子菜单。
                    const chain = [];
                    for (let row = item; row; row = row.parentElement.closest("li")) chain.unshift(row);
                    wm.toggleStartMenu();
                    chain.forEach(row => row.click());
                } : () => item.click();
            const items = [{ label: "打开", action: open, default: true }];
            if (isFolder) {
                items.push({ label: "资源管理器", action: open, disabled: !path && group?.id !== "start-programs" },
                    { label: "搜索...", disabled: true });
            } else if (item.dataset.appId || item.closest("#start-programs")) {
                items.push({ label: item.closest("#pinnedapps") ? "从「开始」菜单脱离" : "附到「开始」菜单", disabled: true });
            }
            if (item.closest("#start-programs")) {
                items.push({ type: "divider" }, { label: "创建快捷方式", disabled: true },
                    { label: "删除", disabled: true }, { label: "重命名", disabled: true });
            }
            items.push({ type: "divider" }, {
                label: "属性", disabled: !path, action: () => window.explorer._showProperties(path)
            });
            this._showShellMenu(event, items);
        });
    }
    async setupStartMenu(e) {
        const n = this._origin.querySelector(`scene_desktop#${CSS.escape(e)}`);
        if (!n) return null;
        const revision = n._startMenuRevision = (n._startMenuRevision || 0) + 1;
        let t;
        const a = `user_${e}`,
            i = localStorage.getItem(`${a}.userTheme`);
        let o = "true" === localStorage.getItem(`${a}.classicStart`);
        "watercolor" === i && (o = !1);
        const l = "start-programs";
        if (o) {
            t = this._classicStartmenuInsert.cloneNode(!0);
            const n = t.querySelector("ul#poweropt li:first-child");
            n && (n.innerHTML = `<img src="res/icons/start/logoff.png">注销 ${e}...`), t.querySelector("[data-action='open-mydocs']").onclick = () => {
                window.explorer.open(DiskManager.USER_PROFILES_BASE_PATH + "/" + this._currentUser + "/我的文档"), wm.closeStartMenu()
            }, t.querySelector("[data-action='open-control']").onclick = () => {
                apps.load("control").then(e => {
                    e && e.start()
                }), wm.closeStartMenu()
            }, t.querySelector("[data-action='open-netprops']") && (t.querySelector("[data-action='open-netprops']").onclick = () => {
                apps.load("netprops").then(e => {
                    e && e.start()
                }), wm.closeStartMenu()
            }), t.querySelector("[data-action='open-startprops']").onclick = () => {
                apps.load("startprops").then(e => {
                    e && e.start()
                }), wm.closeStartMenu()
            }, t.querySelector("[data-action='open-help']").onclick = () => {
                apps.load("help").then(e => {
                    e && e.start()
                }), wm.closeStartMenu()
            }, t.querySelector("[data-action='open-run']").onclick = () => {
                apps.load("run").then(e => {
                    e && e.start()
                }), wm.closeStartMenu()
            }, await this.setupStartMenuItems(t.querySelector(`#${l}`), e)
        } else {
            t = this._startmenuInsert.cloneNode(!0);
            const n = t.querySelector("userbar");
            if (n) {
                n.querySelector("span").innerText = e;
                const s = localStorage.getItem(`${a}.userIcon`);
                n.querySelector("img").src = s || "res/users/chess.bmp"
            }
            t.querySelectorAll("#pinnedapps li[data-app-id], #userapps li[data-app-id]").forEach(e => {
                e.addEventListener("click", n => {
                    n.stopPropagation();
                    const s = e.dataset.appId;
                    s && apps.load(s).then(e => {
                        e && "function" == typeof e.start && e.start()
                    }), wm.closeStartMenu()
                })
            }), t.querySelector("[data-id='userdocs']").onclick = () => {
                window.explorer.open(`${DiskManager.USER_PROFILES_BASE_PATH}/${e}/我的文档`), wm.closeStartMenu()
            }, t.querySelector("[data-id='userpics']").onclick = () => {
                window.explorer.open(`${DiskManager.USER_PROFILES_BASE_PATH}/${e}/我的文档/图片收藏`), wm.closeStartMenu()
            }, t.querySelector("[data-id='usermusic']").onclick = () => {
                window.explorer.open(`${DiskManager.USER_PROFILES_BASE_PATH}/${e}/我的文档/我的音乐`), wm.closeStartMenu()
            }, t.querySelector("[data-action='open-mycomputer']").onclick = () => {
                window.explorer.open(""), wm.closeStartMenu()
            }, t.querySelector("[data-action='open-control']").onclick = () => {
                apps.load("control").then(e => {
                    e && e.start()
                }), wm.closeStartMenu()
            }, t.querySelector("[data-action='open-appwiz']").onclick = () => {
                apps.load("appwiz").then(e => {
                    e && e.start()
                }), wm.closeStartMenu()
            }, t.querySelector("[data-action='open-help']").onclick = () => {
                apps.load("help").then(e => {
                    e && e.start()
                }), wm.closeStartMenu()
            }, t.querySelector("[data-action='open-run']").onclick = () => {
                apps.load("run").then(e => {
                    e && e.start()
                }), wm.closeStartMenu()
            }, await this.setupStartMenuItems(t.querySelector(`#${l}`), e)
        }
        this._bindStartMenu(t, e);
        // 只提交最新一次重建，避免同时到达的磁盘事件在同一桌面留下两份菜单。
        const previous = n.querySelector("startmenu");
        if (!n.isConnected || revision !== n._startMenuRevision) return previous;
        const r = n.querySelector("scene_shell");
        if (previous) {
            if (wm._desktop === n) wm.closeStartMenu();
            previous.replaceWith(t);
        } else r?.appendChild(t);
        if (wm._desktop === n) wm._startMenu = t;
        return t
    }
    // 隐藏中的桌面不会立即请求 CSS 背景；趁登录动画和图标初始化先解码，慢网不阻塞登录。
    _prepareWallpaper(src) {
        if (!src || !/^(stock-wallpapers\/|tiled-wallpapers\/|blob:)/.test(src)) return;
        const image = new Image();
        image.src = src.startsWith("blob:") ? src : `./res/background/${src}`;
        return Promise.race([
            image.decode().then(() => true, () => false),
            new Promise(resolve => setTimeout(resolve, 1500, false))
        ]);
    }
    async setupUser(e, n, s, t, a = !1, wallpaper = this._prepareWallpaper(s)) {
        const _lu = this._logon && this._logon.querySelector(`user#${CSS.escape(e)}`), _la = _lu && _lu.querySelector(".apps");
        _la && (_la.innerText = "正在加载您的个人设置...");
        await this._ensureUserProfile(e).catch(() => {});
        a || (this._currentUser = e, this._loggedOnUsers.includes(e) || this._loggedOnUsers.push(e));
        let i = this._desktopInsert.cloneNode(!0);
        i.style.display = "none", this._origin.appendChild(i), this._userShell = i.querySelector("scene_shell");
        let o = this._taskbarInsert.cloneNode(!0);
        this._userShell.appendChild(o), i.id = e;
        const l = this._loggedOnUsers.indexOf(e);
        i.setAttribute("userId", String(-1 === l ? this._loggedOnUsers.length : l));
        let r = await this.setupStartMenu(e);
        this.createWindowManagerLinks(i, o, r);
        const c = `user_${e}`,
            p = localStorage.getItem(`${c}.userTheme`) || "luna",
            d = localStorage.getItem(`${c}.userStyle`) || "blue";
        await themehandler.changeTheme(p, d), window.cursorhandler && cursorhandler.applyForUser(e);
        if (i._currentWallpaperObjectURL) wallpaper = this._prepareWallpaper(i._currentWallpaperObjectURL);
        const volume = o.querySelector("traycontain img[title='音量']");
        volume?.addEventListener("contextmenu", event => {
            this._closeVolumePopup?.();
            this._showShellMenu(event, [
                { label: "打开音量控制", default: true, action: () => apps.load("sndvol32").then(app => app?.start()) },
                { label: "调整音频属性", action: () => apps.load("soundprops").then(app => app?.start()) }
            ]);
        });
        const u = this._userShell.querySelector("#clock");
        u && (this._updateClock(u), setInterval(() => this._updateClock(u), 15e3), u.addEventListener("dblclick", () => {
            apps.load("timedate").then(e => {
                e && e.start()
            })
        }));
        // 电池是全机共享的。切换用户后也更新每个已登录桌面，不为每次登录重复注册监听。
        if (this._battery) this._updateTrayBattery(o.querySelector("traycontain"));
        if (window.__rebornHw && !this._batteryWatch) {
            this._batteryWatch = window.__rebornHw.watchBattery(battery => {
                this._battery = battery;
                this._origin.querySelectorAll("taskbar traycontain").forEach(tray => this._updateTrayBattery(tray));
            });
        }
        await window.explorer.setupDesktop();
        if (wallpaper && !await wallpaper && i.style.backgroundColor === "transparent") {
            i.style.backgroundColor = "var(--desktop, #3a6ea5)";
        }
        this._logon.style.display = "none", this._logon.classList.remove("isLoggingOn"), this._logon.style.cursor = "";
        const m = this._logon.querySelector(`user#${CSS.escape(e)}`);
        m && (m.classList.remove("active"), m.querySelector(".apps").innerText = ""), i.style.display = "block", a || this.playSystemSound("startup");
        const w = `${c}.tourSeen`,
            g = o.querySelector("balloonpopup");
        "true" === localStorage.getItem(w) ? g && g.remove() : (localStorage.setItem(w, "true"), setTimeout(() => {
            this.playSystemSound("balloon")
        }, 8e3));
        // 帮助中心不再随更新自启; 清掉旧标志, 入口保留在开始菜单/气泡/资源管理器帮助菜单手动打开。
        localStorage.removeItem("showUpdateChangelog")
    }
    _updateTrayBattery(tray) {
        if (!tray) return;
        const {level, charging} = this._battery;
        const info = window.__rebornHw.batteryText(level, charging);
        let icon = tray.querySelector("#trayBattery");
        if (!icon) {
            // 和音量等托盘图标共用主题的 16px 图片布局，避免套用时钟的 span 样式。
            icon = document.createElement("img");
            icon.id = "trayBattery";
            icon.width = icon.height = 16;
            icon.draggable = false;
            icon.addEventListener("click", () => apps.load("powerprops").then(app => app?.start()));
            tray.insertBefore(icon, tray.querySelector("#clock"));
        }
        // 由 react-legacy 的 Power Options / Power Status 原图导出电池、充电和交流供电图标。
        const state = !charging ? "battery" : level >= 1 ? "acpower" : "charging";
        const src = `res/icons/tray/${state}.png?v=${window.CURRENT_APP_VERSION}`;
        if (icon.getAttribute("src") !== src) icon.src = src;
        icon.alt = icon.title = state === "acpower" ? "电源：100%（交流电源）" : info.tray;
    }
    _showShellMenu(event, items) {
        event.preventDefault();
        event.stopPropagation();
        document.querySelector("contextmenu.visible")?.remove();
        // 开始菜单中的右键菜单是附属弹层，执行命令时才关闭父菜单。
        // 取消弹层、点分隔线或禁用项都应保留原来的程序组。
        const inStart = !!event.target.closest("startmenu");
        const menu = document.createElement("contextmenu");
        menu.className = "visible file-menu";
        if (inStart) {
            menu.classList.add("start-context");
            menu.addEventListener("click", e => e.stopPropagation());
        } else wm.closeStartMenu();
        const list = menu.appendChild(document.createElement("ul"));
        for (const item of items) {
            const command = inStart && item.action ? {
                ...item, action: () => { wm.closeStartMenu(); item.action(); }
            } : item;
            window.explorer._addMenuItemToUl(list, command, menu, null);
        }
        window.explorer._positionContextMenu(event, menu, wm._desktop);
        return menu;
    }
    toggleTrayVolume(icon, event) {
        event && event.stopPropagation();
        if (this._closeVolumePopup) return this._closeVolumePopup();
        const audio = document.getElementById("sound_system");
        if (!audio) return;
        const popup = document.createElement("div");
        popup.id = "tray-volume-popup";
        popup.style.cssText = "position:fixed;z-index:99999999;width:64px;padding:8px 4px 6px;background:var(--dialog-bg,#ECE9D8);color:var(--text-color,#000);border:1px solid var(--border-dark,#716F64);box-shadow:2px 2px 4px rgba(0,0,0,.35);font-size:11px;text-align:center;user-select:none";
        popup.innerHTML = '<div style="margin-bottom:4px">音量</div><input type="range" min="0" max="100" step="1" style="writing-mode:vertical-lr;direction:rtl;width:24px;height:110px;margin:0 auto;display:block"><label style="display:block;margin-top:6px;cursor:var(--xp-cursor-pointer, pointer)"><input type="checkbox" style="vertical-align:-2px"> 静音</label>';
        const slider = popup.querySelector("input[type=range]"),
            mute = popup.querySelector("input[type=checkbox]");
        slider.value = Math.round(audio.volume * 100), mute.checked = audio.muted;
        slider.addEventListener("input", () => {
            audio.volume = slider.value / 100, slider.value > 0 && (audio.muted = !1, mute.checked = !1)
        });
        slider.addEventListener("change", () => this.playSystemSound("ding"));
        mute.addEventListener("change", () => {
            audio.muted = mute.checked
        });
        const rect = icon.getBoundingClientRect(),
            zoom = parseFloat(document.body.style.zoom || 100) / 100 || 1;
        document.body.appendChild(popup);
        popup.style.left = Math.max(4, rect.left / zoom + rect.width / zoom / 2 - 36) + "px";
        popup.style.top = Math.max(4, rect.top / zoom - popup.offsetHeight - 4) + "px";
        const close = e => {
            if (e && (popup.contains(e.target) || e.target === icon)) return;
            popup.remove();
            document.removeEventListener("pointerdown", close, true);
            this._closeVolumePopup = null;
        };
        this._closeVolumePopup = close;
        document.addEventListener("pointerdown", close, true)
    }
    _updateClock(e) {
        if (e) {
            var n = new Date,
                s = n.getHours(),
                t = s > 11,
                a = (t ? s - 12 : s) || 12,
                i = "" + n.getMinutes();
            i.length < 2 && (i = "0" + i);
            var o = (t ? "下午 " : "上午 ") + a + ":" + i;
            e.innerText = o
        }
    }
    switchLogon(e = !1) {
        let n = 0;
        const s = this._currentUser;
        if (s && window.wm._desktop && window.wm._desktop.id === s && window.wm._windowspace && (n = window.wm._windowspace.querySelectorAll("app").length), s) {
            let t = this._logon.querySelector(`#${CSS.escape(s)}`);
            if (t)
                if (e) t.classList.remove("running");
                else {
                    const e = t.querySelector("span.apps");
                    e && (e.innerText = 0 === n ? "已登录" : 1 === n ? `${n} 个程序正在运行。` : `${n} 个程序正在运行。`), t.classList.add("running")
                }
        }
        if (e || this.playSystemSound("logoff"), wm.closeOverlay(), this._logon.style.display = "grid", s) {
            const e = this._origin.querySelector(`scene_desktop#${CSS.escape(s)}`);
            e && (e.style.display = "none")
        }
        if (this._currentUser = "", this._systemDesktop && (this._systemDesktop.style.display = "none"), wm._desktop = this._systemDesktop, wm._desktop) {
            if (wm._windowspace = wm._desktop.querySelector("scene_windowspace"), !wm._windowspace) {
                let e = document.createElement("scene_windowspace");
                wm._desktop.appendChild(e), wm._windowspace = e
            }
            wm._taskholder = null, wm._startButton = null, wm._startMenu = null
        } else wm._windowspace = null, wm._taskholder = null, wm._startButton = null, wm._startMenu = null;
        themehandler.changeTheme("classic", "lunaFallback"), window.dispatchEvent(new CustomEvent("shellUserSwitched", {
            detail: {
                username: null
            }
        }))
    }
    async logonUser(e) {
        const n = e.id,
            s = JSON.parse(localStorage.getItem("users") || "[]").find(e => e.username === n);
        if (!s) return;
        if (this._currentUser && this._currentUser !== n) {
            const e = wm._desktop;
            e && e.querySelectorAll("audio").forEach(e => {
                e.pause(), e.currentTime = 0
            })
        }
        const t = this._logon.querySelector("rightcontain");
        t.querySelectorAll("user.password-mode").forEach(n => {
            n !== e && n.classList.remove("password-mode")
        });
        const a = () => {
            this._currentUser = n;
            const e = `user_${n}`;
            localStorage.getItem(`${e}.isSetUp`) || (localStorage.setItem(`${e}.userWallpaper`, s.wallpaper), localStorage.setItem(`${e}.userWallpaperMode`, s.wpMode), localStorage.setItem(`${e}.userIcon`, s.pfp), localStorage.setItem(`${e}.userName`, s.username), localStorage.setItem(`${e}.userTheme`, s.theme), localStorage.setItem(`${e}.userStyle`, s.style), localStorage.setItem(`${e}.isSetUp`, "true"));
            let t = localStorage.getItem(`${e}.userIcon`) || s.pfp,
                a = (localStorage.getItem(`${e}.userTheme`) || s.theme, localStorage.getItem(`${e}.userStyle`) || s.style, localStorage.getItem(`${e}.userWallpaper`) || s.wallpaper),
                i = localStorage.getItem(`${e}.userWallpaperMode`) || s.wpMode;
            if (this._systemDesktop && (this._systemDesktop.style.display = "none"), this._loggedOnUsers.includes(n)) this.switchUser(n);
            else {
                this._logon.classList.add("isLoggingOn"), this._logon.style.cursor = "url('/res/ui/cursors/background.png') 0 0, url('/res/ui/cursors/background.cur'), progress";
                const e = this._logon.querySelector(`user#${CSS.escape(n)}`);
                if (e) {
                    e.classList.add("active");
                    const n = e.querySelector(".apps");
                    n && (n.innerText = "正在加载您的个人设置...")
                }
                const s = this._fastlogon ? 0 : 800;
                const wallpaper = this._prepareWallpaper(a);
                setTimeout(() => {
                    this.setupUser(n, t, a, i, !1, wallpaper)
                }, s)
            }
        };
        if (s.password) {
            e.classList.add("password-mode"), t.classList.add("password-active");
            const n = e.querySelector(".logon-password-input"),
                i = e.querySelector(".logon-password-go"),
                o = e.querySelector(".logon-password-error"),
                l = c => {
                    c && c.stopPropagation(), n.value === s.password ? (this.playSystemSound("logon"), i.removeEventListener("click", l), n.removeEventListener("keypress", r), e.classList.remove("password-mode"), t.classList.remove("password-active"), a()) : (this.playSystemSound("error"), o.textContent = "您键入的密码不正确。", n.value = "", n.focus(), setTimeout(() => {
                        o && (o.textContent = "")
                    }, 3e3))
                },
                r = e => {
                    "Enter" === e.key && (e.preventDefault(), l(e))
                };
            o.textContent = "", n.value = "", setTimeout(() => n.focus(), 100), i.removeEventListener("click", l), n.removeEventListener("keypress", r), i.addEventListener("click", e => l(e)), n.addEventListener("keypress", r)
        } else t.classList.remove("password-active"), a()
    }
    async logoffUser(e) {
        const n = wm._desktop;
        n && n.id === e && n && n.id === e && wm._windowspace && 0 !== wm._windowspace.querySelectorAll("app").length ? dialogHandler.spawnDialog({
            icon: "warning",
            text: "仍有程序正在运行。确定要退出吗？",
            title: "注销 Windows",
            buttons: [
                ["确定", async n => {
                    wm.closeWindow(n.target.closest("app").id), wm._windowspace && wm._windowspace.querySelectorAll("app").forEach(e => wm.closeWindow(e.id)), await this.performActualLogoff(e)
                }],
                ["取消", e => wm.closeWindow(e.target.closest("app").id)]
            ]
        }) : await this.performActualLogoff(e)
    }
    async performActualLogoff(e) {
        document.body.style.cursor = "url('res/ui/cursors/background.png') 0 0, url('res/ui/cursors/background.cur'), progress", await this.playSystemSound("shutdown"), this.switchLogon(!0);
        this._removeUserDesktop(e)
    }
    _removeUserDesktop(e) {
        const n = document.querySelector(`scene_desktop#${CSS.escape(e)}`);
        n && (n._currentWallpaperObjectURL && (URL.revokeObjectURL(n._currentWallpaperObjectURL), delete n._currentWallpaperObjectURL), n.remove());
        const s = this._logon.querySelector(`user#${CSS.escape(e)}`);
        if (s) {
            s.classList.remove("running");
            const e = s.querySelector(".apps");
            e && (e.innerText = "")
        }
        this._loggedOnUsers = this._loggedOnUsers.filter(n => n !== e), this._currentUser === e && (this._currentUser = ""), document.body.style.cursor = ""
    }
    switchUser(e) {
        if (!this._loggedOnUsers.includes(e)) {
            if (JSON.parse(localStorage.getItem("users") || "[]").find(n => n.username === e)) {
                const n = this._logon.querySelector(`user#${CSS.escape(e)}`);
                n && this.logonUser(n)
            }
            return
        }
        this.playSystemSound("logon"), this._logon.style.display = "none", this._systemDesktop && (this._systemDesktop.style.display = "none");
        const n = this._currentUser;
        if (n && n !== e) {
            const e = document.querySelector(`scene_desktop#${CSS.escape(n)}`);
            e && (e.style.display = "none")
        }
        this._currentUser = e;
        const s = document.querySelector(`scene_desktop#${CSS.escape(e)}`);
        if (s) {
            const n = s.querySelector("taskbar"),
                t = s.querySelector("startmenu");
            this.createWindowManagerLinks(s, n, t);
            const a = `user_${e}`;
            themehandler.changeTheme(localStorage.getItem(`${a}.userTheme`), localStorage.getItem(`${a}.userStyle`)), document.querySelectorAll("scene_desktop:not([data-env='system'])").forEach(e => e.style.display = "none"), s.style.display = "block"
        } else if (JSON.parse(localStorage.getItem("users") || "[]").find(n => n.username === e)) {
            const n = `user_${e}`;
            this.setupUser(e, localStorage.getItem(`${n}.userIcon`), localStorage.getItem(`${n}.userWallpaper`), localStorage.getItem(`${n}.userWallpaperMode`), !0)
        } else this.switchLogon(!1)
    }
    async playSystemSound(e) {
        const n = document.getElementById("sound_system");
        if (!n || (this._powerTransitionPending && e !== "shutdown")) return;
        const s = Object.keys(this._systemEventMap).find(n => this._systemEventMap[n].internalName === e);
        let t = "",
            a = "";
        if (s) {
            const e = this._systemEventMap[s];
            let n = "";
            if (e.defaultFile && (n = `C:/WINDOWS/Media/${e.defaultFile}`), this._currentUser) {
                const e = {
                        schemes: `user_${this._currentUser}.soundSchemes`,
                        activeScheme: `user_${this._currentUser}.activeSoundScheme`
                    },
                    t = localStorage.getItem(e.activeScheme) || "Windows Default";
                if ("Windows Default" !== t) {
                    const a = JSON.parse(localStorage.getItem(e.schemes) || "{}")[t];
                    a && a.sounds && void 0 !== a.sounds[s] && (n = a.sounds[s])
                }
            }
            a = n
        }
        // VFS 文件直接取 Blob 用 objectURL 播放，不依赖 Service Worker 拦截 /vfs/ 请求
        // （HTTP 环境下 SW 无法注册，/vfs/ 会 404 导致系统音无声）；取不到时回退到 res/sounds 内置文件
        if (a) try {
            const e = await dm.open(a);
            e && "file" === e.type && (e.content instanceof Blob ? t = URL.createObjectURL(e.content) : "string" == typeof e.content && e.content && (t = e.content))
        } catch (e) {}
        // 虚拟盘读取可能比关机过渡更慢，断电后不要补播声音。
        if (document.documentElement.dataset.powerState === "SAFE_SHUTDOWN") {
            if (t.startsWith("blob:")) URL.revokeObjectURL(t);
            return
        }
        if (s && !a) return; // 声音方案中设为无声
        t || (t = `res/sounds/${e}.wav`);
        const i = this._soundObjectURL;
        t.startsWith("blob:") ? this._soundObjectURL = t : this._soundObjectURL = null, n.src = t;
        try {
            await n.play(), i && i !== t && URL.revokeObjectURL(i)
        } catch (s) {
            // 自动播放被浏览器拦截时，等用户首次点击/按键后补播一次
            if (s && "NotAllowedError" === s.name && !this._pendingSystemSound) {
                this._pendingSystemSound = e;
                const t = () => {
                    document.removeEventListener("pointerdown", t, !0), document.removeEventListener("keydown", t, !0);
                    const n = this._pendingSystemSound;
                    this._pendingSystemSound = null, n && this.playSystemSound(n)
                };
                document.addEventListener("pointerdown", t, !0), document.addEventListener("keydown", t, !0)
            }
        }
    }
    handleToggle(toggleName, newStatusString) {
        const actions = this.toggleStorage[toggleName],
            isUserSpecific = ["noExplorerSidebar", "showHiddenContents", "showFileExtensions", "fullPathInTitle", "classicStart", "taskbarAutoHide", "taskbarOnTop", "quickLaunch", "noClock"].includes(toggleName);
        let storageKey = toggleName;
        if (isUserSpecific && this._currentUser) storageKey = `user_${this._currentUser}.${toggleName}`;
        else if (isUserSpecific && !this._currentUser) return;
        if (actions) try {
            eval(actions["true" === newStatusString ? 0 : 1])
        } catch (e) {
            !wm._desktop && (toggleName.includes("taskbar") || toggleName.includes("quickLaunch") || toggleName.includes("noClock") || toggleName.includes("taskbarOnTop"))
        }["showHiddenContents", "showFileExtensions", "noExplorerSidebar", "fullPathInTitle"].includes(toggleName) && this.refreshAllExplorersAndDesktop()
    }
    refreshAllExplorersAndDesktop() {
        window.explorer && "function" == typeof window.explorer.setupDesktop && window.explorer.setupDesktop(), document.querySelectorAll("app.explorer").forEach(e => {
            e.explorerWindowInstance && "function" == typeof e.explorerWindowInstance.reload && e.explorerWindowInstance.reload();
            const n = localStorage.getItem(this._currentUser ? `user_${this._currentUser}.noExplorerSidebar` : "noExplorerSidebar"),
                s = e.querySelector("appcontentholder");
            s && ("true" === n ? s.classList.add("nosidebar") : s.classList.remove("nosidebar"))
        })
    }
    reboot({ immediate = false } = {}) {
        return this._powerTransition(true, immediate)
    }
    shutdown() {
        return this._powerTransition(false)
    }
    _powerOff() {
        // ATX 断电仅保留到本页结束；刷新后正常进 BIOS，不改启动设置和虚拟磁盘。
        document.documentElement.dataset.powerState = "SAFE_SHUTDOWN";
        this._pendingSystemSound = null;
        document.querySelectorAll("audio, video").forEach(media => media.pause());
        Object.keys(window.wm?._windows || {}).forEach(id => window.wm.closeWindow(id));
        for (const user of [...this._loggedOnUsers]) this._removeUserDesktop(user)
    }
    async _powerTransition(restart, immediate = false) {
        if (this._powerTransitionPending) return;
        this._powerTransitionPending = true;
        const reload = () => {
            try {
                sessionStorage.setItem("rebornxp_reboot_to_bios", "1")
            } catch (e) {}
            window.location.reload()
        };
        // 蓝屏等强制复位不经过 Windows 关机界面。
        if (immediate) return reload();
        // 只有重新启动才刷新；关机和重启都不等待声音资源加载。
        setTimeout(restart ? reload : () => this._powerOff(), 3000);
        window.wm?.closeOverlay?.();
        this._origin.querySelectorAll("scene_desktop, scene_logon, scene_bootscreen, scene_overlay").forEach(scene => {
            scene.style.display = "none"
        });
        const screen = this._origin.querySelector("scene_updatescreen_xp");
        if (screen) {
            const title = screen.querySelector("#update-xp-text"),
                hint = screen.querySelector("p");
            if (title) title.textContent = restart ? "Windows 正在重新启动..." : "Windows 正在关机...";
            if (hint) hint.style.display = "none";
            screen.classList.add("active")
        }
        try {
            // 不调用普通注销：它会切回登录页，并为每位用户重复播放关机音。
            await this.playSystemSound("shutdown")
        } catch (err) {
            console.warn("关机音播放失败，继续执行电源操作", err)
        }
    }
    async _populateVFSForUpdate(onProgress) {
        const report = pct => { try { onProgress && onProgress(Math.max(0, Math.min(100, Math.round(pct)))) } catch (e) {} };
        const withTimeout = (promise, ms, label) => Promise.race([
            Promise.resolve(promise),
            new Promise((_, reject) => setTimeout(() => reject(new Error(label + " 超时")), ms))
        ]);
        const version = window.APP_VERSION || "0.0.0";
        const markUpdated = () => {
            try {
                localStorage.setItem("cDriveSystemVersion", version);
                "true" === localStorage.getItem("addCdGoodies") && localStorage.setItem("eDriveVersion", version);
                localStorage.setItem("lastKnownAppVersion", version);
            } catch (e) {}
        };
        report(2);
        try {
            await withTimeout(window.dm.ready(), 15000, "虚拟驱动器初始化");
        } catch (e) {
            console.warn("更新: 虚拟驱动器初始化未就绪, 跳过重灌进桌面", e);
            markUpdated(); report(100); return;
        }
        report(6);
        /* 种子哈希: https 用 SHA-256; http 非安全上下文 crypto.subtle 不可用, 用 FNV-1a 兜底, 绝不因哈希失败卡死 */
        const seedHash = async url => {
            const ctrl = "undefined" != typeof AbortController ? new AbortController() : null;
            const timer = ctrl && setTimeout(() => ctrl.abort(), 10000);
            try {
                const res = await fetch(url, ctrl ? { signal: ctrl.signal } : void 0);
                if (!res.ok) throw new Error("获取 " + url + " 失败: " + res.status);
                const buf = await res.arrayBuffer();
                if (window.crypto && crypto.subtle && crypto.subtle.digest) {
                    const digest = await withTimeout(crypto.subtle.digest("SHA-256", buf), 10000, "种子哈希计算");
                    return "sha256:" + [...new Uint8Array(digest)].map(b => b.toString(16).padStart(2, "0")).join("");
                }
                const bytes = new Uint8Array(buf);
                let h1 = 0x811c9dc5, h2 = 0x01000193 ^ bytes.length;
                for (let i = 0; i < bytes.length; i++) {
                    h1 = Math.imul(h1 ^ bytes[i], 0x01000193) >>> 0;
                    h2 = Math.imul(h2 ^ bytes[bytes.length - 1 - i], 0x85ebca6b) >>> 0;
                }
                return "fnv:" + h1.toString(16).padStart(8, "0") + h2.toString(16).padStart(8, "0") + ":" + bytes.length;
            } finally {
                timer && clearTimeout(timer);
            }
        };
        let cHash = null, eHash = null;
        try {
            [cHash, eHash] = await withTimeout(Promise.all([
                seedHash("res/data/drive_c_system.json"),
                seedHash("res/data/drive_e_goodies.json")
            ]), 20000, "种子哈希比对");
        } catch (e) {
            console.warn("更新: 种子哈希比对失败, 走旧重灌路径", e);
            cHash = eHash = null;
        }
        report(12);
        if (cHash && eHash && cHash === localStorage.getItem("vfsSeedHashC") && eHash === localStorage.getItem("vfsSeedHashE")) {
            markUpdated(); report(100); return;
        }
        /* 重灌: 进度由 vfs:progress 实际写入事件驱动 (C 盘 12-70%, E 盘 70-98%), 心跳防长时间停滞 */
        let lastPct = 12;
        const onVfs = (lo, hi) => ev => {
            const { completed, total } = ev.detail || {};
            if (total > 0) { lastPct = Math.max(lastPct, lo + (hi - lo) * completed / total); report(lastPct); }
        };
        const onC = onVfs(12, 70), onE = onVfs(70, 98);
        dm.addEventListener("vfs:progress", onC);
        dm.addEventListener("vfs:progress-e", onE);
        const heartbeat = setInterval(() => { if (lastPct < 95) { lastPct = Math.min(95, lastPct + 1); report(lastPct); } }, 3000);
        try {
            await withTimeout(Promise.all([
                window.dm.populateCoreSystemDrive(!0),
                window.dm.populateEDriveFromJSON(!0)
            ]), 120000, "系统文件重灌");
            if (cHash && eHash) {
                try { localStorage.setItem("vfsSeedHashC", cHash); localStorage.setItem("vfsSeedHashE", eHash); } catch (e) {}
            }
        } catch (e) {
            /* 重灌失败/超时也不卡开机: 保留现有 VFS 进桌面, 不写种子哈希, 下个版本再重试 */
            console.warn("更新: 系统文件重灌未完成, 保留现有虚拟驱动器进桌面", e);
        } finally {
            clearInterval(heartbeat);
            dm.removeEventListener("vfs:progress", onC);
            dm.removeEventListener("vfs:progress-e", onE);
        }
        markUpdated(); report(100);
    }
    async runOobe() {
        if (localStorage.getItem("oobepassed")) {
            const e = JSON.parse(localStorage.getItem("users") || "[]");
            if (1 !== e.length || e[0].password && "" !== e[0].password) await this.populateLogonScreen(), this._logon.style.display = "grid";
            else {
                const n = this._logon.querySelector(`user#${CSS.escape(e[0].username)}`);
                n ? this.logonUser(n) : (await this.populateLogonScreen(), this._logon.style.display = "grid")
            }
        } else {
            const e = await apps.load("msoobe");
            e && e.start()
        }
    }
    showBootScreen() {
        const e = this._boot;
        if (!e) return;
        e.style.zIndex = "1";
        const n = {
            id: "default-xp-pro",
            path: "res/anim/boot.gif",
            style: "contain",
            bgColor: "#000000",
            type: "gif"
        };
        let s = n;
        const t = localStorage.getItem("activeBootSkinConfig");
        if (t) try {
            const e = JSON.parse(t);
            s = { ...n,
                ...e
            }
        } catch (e) {}
        let a;
        e.innerHTML = "", e.style.backgroundImage = "none", e.style.backgroundColor = s.bgColor || "#000000", "video" === s.type ? (a = document.createElement("video"), a.autoplay = !0, a.loop = !0, a.muted = !0, a.playsInline = !0) : a = document.createElement("img"), a.draggable = !1, a.oncontextmenu = () => !1;
        let i = "";
        switch (i = s.path.startsWith("C:/") || s.path.startsWith("D:/") || s.path.startsWith("E:/") ? dm.getVfsUrl(s.path) : s.path, a.src = i, a.style.width = "auto", a.style.height = "auto", a.style.maxWidth = "none", a.style.maxHeight = "none", s.style) {
            case "cover":
                a.style.width = "100%", a.style.height = "100%", a.style.objectFit = "cover";
                break;
            case "stretch":
            case "fill":
                a.style.width = "100%", a.style.height = "100%", a.style.objectFit = "fill";
                break;
            case "center":
                a.style.objectFit = "none";
                break;
            default:
                a.style.maxWidth = "100%", a.style.maxHeight = "100%", a.style.objectFit = "contain"
        }
        a.style.opacity = "0", a.style.transition = "opacity 0.5s ease-in", e.appendChild(a), e.style.display = "flex", setTimeout(() => {
            a.style.opacity = "1"
        }, 50)
    }
    async dismissBoot() {
        const e = parseInt(localStorage.getItem("bootDelay") || "1000");
        setTimeout(async () => {
            const e = this._boot.querySelector("img, video");
            e && (e.style.opacity = "0", e.style.pointerEvents = "none"), setTimeout(async () => {
                const e = document.createElement("div");
                e.id = "boot-cursor-overlay", Object.assign(e.style, {
                    position: "fixed",
                    top: "0",
                    left: "0",
                    width: "100vw",
                    height: "100vh",
                    zIndex: "999999999",
                    cursor: "url('/res/ui/cursors/background.png') 0 0, url('/res/ui/cursors/background.cur'), progress"
                }), document.body.appendChild(e), document.body.style.cursor = "none", requestAnimationFrame(() => {
                    document.body.style.cursor = ""
                }), setTimeout(async () => {
                    const n = localStorage.getItem("lastKnownAppVersion") !== window.APP_VERSION,
                        s = !localStorage.getItem("oobepassed");
                    if (n && !s) {
                        const e = this._origin.querySelector("scene_updatescreen_xp"),
                            n = e.querySelector("#update-xp-text");
                        this._boot.style.display = "none", e.classList.add("active");
                        n && (n.textContent = "正在安装 Windows 更新... 0%");
                        try {
                            await this._populateVFSForUpdate(pct => {
                                n && (n.textContent = `正在安装 Windows 更新... ${pct}%`)
                            })
                        } catch (err) {
                            console.warn("更新流程异常, 直接进桌面", err)
                        } finally {
                            n && (n.textContent = "正在安装 Windows 更新... 100%")
                        }
                        await new Promise(e => setTimeout(e, 150)), e.classList.remove("active")
                    }
                    this._boot.style.display = "none", this._boot.style.cursor = "none", this.setColorDepth(localStorage.getItem("colorDepth")), await this.runOobe(), localStorage.getItem("oobepassed") && (this._logon.style.display = "grid"), e.remove(), document.body.style.cursor = ""
                }, 300)
            }, 250)
        }, e)
    }
    setColorDepth(e) {
        let n = null;
        switch (e) {
            case "1":
                n = "2";
                break;
            case "3":
            case "3+":
                n = "8";
                break;
            case "4":
            case "4+":
                n = "16";
                break;
            case "8":
                n = "256";
                break;
            case "8+":
                n = "256+";
                break;
            case "16":
                n = "15bit";
                break;
            default:
                n = null
        }
        n ? (this._origin.style.filter = `url(#${n}col)`, this._dither.style.display = ["1", "3+", "4+", "8+"].includes(e) ? "block" : "none") : (this._origin.style.filter = "unset", this._dither.style.display = "none"), localStorage.setItem("colorDepth", e || "default")
    }
    showBSOD(e = {}) {
        const n = this._origin.querySelector("scene_bsod");
        if (!n) return;
        this._origin.querySelectorAll("scene_desktop, scene_logon, scene_bootscreen, scene_overlay").forEach(e => {
            e.style.display = "none"
        });
        const s = n.querySelector("pre");
        if (s && e.file) {
            const n = "\nA problem has been detected and Windows XP has been shut down to prevent damage\nto your computer.\n\nThe problem seems to be caused by the following file: FILE_PLACEHOLDER\n\nMESSAGE_PLACEHOLDER\n\nIf this is the first time you've seen this Stop error screen,\nrefresh your browser tab. If this screen appears again, follow\nthese steps:\n\nCheck to make sure any new hardware or software is properly installed.\nIf this is a new installation, ask Quenq or your browser vendor\nfor any Windows XP modifications you might need.\n\nIf problems continue, disable or remove any newly installed hardware\nor software. Disable BIOS memory options such as chaching or shadowing.\nIf you need to use Safe Mode to remove or disable components, refresh\nyour browser tab, press F8 to select Advanced Startup Options, and then\nselect Safe Mode.\n\nTechnical information:\n\n*** STOP: CODE_PLACEHOLDER (0xFD3094C2,0x00000001,0xFBFE7617,0x00000000)\n\n\n*** FILE_PLACEHOLDER - Address FDF23422 base at FDF24000, DateStamp 3d6dd67c\n        ",
                t = e.code || "0x0000007B",
                a = e.message || "INACCESSIBLE_BOOT_DEVICE",
                i = n.replace(/FILE_PLACEHOLDER/g, e.file.toUpperCase()).replace(/MESSAGE_PLACEHOLDER/g, a).replace(/CODE_PLACEHOLDER/g, t);
            s.textContent = i
        }
        n.style.display = "block", n.style.zIndex = "9999999", n.style.cursor = "none", n.setAttribute("tabindex", "0"), n.focus();
        const t = () => {
            this.reboot({ immediate: true })
        };
        n.addEventListener("pointerdown", t, {
            once: !0
        }), n.addEventListener("keydown", t, {
            once: !0
        })
    }
    enterStandby() {
        window.wm && "function" == typeof window.wm.closeOverlay && window.wm.closeOverlay();
        const e = this._origin.querySelector("scene_standby");
        if (!e) return;
        e.style.display = "block", setTimeout(() => {
            e.classList.add("active")
        }, 10);
        const n = () => {
            this.exitStandby(), document.removeEventListener("pointermove", n, {
                once: !0
            }), document.removeEventListener("keydown", n, {
                once: !0
            }), document.removeEventListener("touchstart", n, {
                once: !0
            })
        };
        setTimeout(() => {
            document.addEventListener("pointermove", n, {
                once: !0
            }), document.addEventListener("keydown", n, {
                once: !0
            }), document.addEventListener("touchstart", n, {
                once: !0
            })
        }, 500)
    }
    exitStandby() {
        const e = this._origin.querySelector("scene_standby");
        e && (e.classList.remove("active"), e.addEventListener("transitionend", () => {
            e.style.display = "none"
        }, {
            once: !0
        })), this.switchLogon(!1)
    }
}
async function handleFlatFileAppStoreInstallRequest(e) {
    const {
        appData: n,
        appNameInternal: s,
        isUpdate: t
    } = e, {
        displayName: a,
        bundleUrl: i,
        config: o,
        fileAssociations: l,
        version: r
    } = n;
    const p = { success: false, message: "" };
    const d = document.createElement("div");
    d.innerHTML = `<p>正在${t?"更新":"安装"} ${a}...</p><progress value="0" max="100" style="width: 100%;"></progress><p id="install-status-text" style="font-size:11px; margin-top:5px; min-height:1.2em;"></p>`;
    const u = dialogHandler.spawnDialog({
            icon: "info",
            title: t ? "正在更新应用程序" : "正在安装应用程序",
            text: d.innerHTML,
            buttons: [],
            noClose: !0
        }),
        m = wm._windows[u] ?.querySelector("progress"),
        w = wm._windows[u] ?.querySelector("#install-status-text");
    try {
        const e = `C:/Program Files/${a}`,
            c = `${e}/icon.png`;
        let d;
        if (!i) throw new Error("所有应用市场提交都必须包含 bundleUrl。");
        w && (w.textContent = "正在连接...");
        const u = await fetch(`${i}?v=${r}`);
        if (!u.ok) throw new Error(`下载失败：${u.statusText}`);
        const g = +u.headers.get("Content-Length");
        let h = 0;
        const f = [],
            b = u.body.getReader();
        for (;;) {
            const {
                done: e,
                value: n
            } = await b.read();
            if (e) break;
            if (f.push(n), h += n.length, g > 0) {
                const e = Math.round(h / g * 100);
                m && (m.value = e), w && (w.textContent = `正在下载... ${e}%`)
            } else w && (w.textContent = `正在下载...（${(h/1024).toFixed(1)} KB）`)
        }
        const S = new Blob(f);
        m && (m.value = 100), w && (w.textContent = "正在提取文件...");
        const k = await JSZip.loadAsync(S);
        await dm.mkdir(e, {
            suppressEvents: !0
        }).catch(() => {});
        for (const n in k.files) {
            const s = k.files[n],
                t = dm.join(e, n);
            if (s.dir) await dm.mkdir(t, {
                suppressEvents: !0
            }).catch(() => {});
            else {
                const e = dm.dirname(t);
                await dm.mkdir(e, {
                    suppressEvents: !0
                }).catch(() => {});
                const a = await s.async("uint8array");
                if (n.toLowerCase().endsWith(".js")) {
                    const e = (new TextDecoder).decode(a);
                    await dm.writeFile(t, e, {
                        suppressEvents: !0
                    })
                } else {
                    const e = MimeTypeUtil.getMimeType(s.name),
                        n = new Blob([a], {
                            type: e
                        });
                    await dm.writeFile(t, n, {
                        suppressEvents: !0
                    })
                }
            }
        }
        if (w && (w.textContent = "正在下载图标..."), n.iconUrl) try {
            const e = await fetch(n.iconUrl);
            if (!e.ok) throw new Error("获取图标失败"); {
                const n = await e.blob();
                await dm.writeFile(c, new Blob([n], {
                    type: n.type
                }), {
                    suppressEvents: !0
                })
            }
        } catch (e) {
            const n = await fetch("/res/icons/defaultapp.png");
            n.ok && await dm.writeFile(c, await n.blob(), {
                suppressEvents: !0
            })
        } else {
            const e = await fetch("/res/icons/defaultapp.png");
            e.ok && await dm.writeFile(c, await e.blob(), {
                suppressEvents: !0
            })
        }
        m && (m.value = 85), w && (w.textContent = "正在配置应用程序..."), d = `\n            apps.load('${e}/${o.coreJsFilename}').then(app => {\n                if (app && app.start) {\n                    const runtimeOptions = window._tempAppOptions || {};\n                    const installTimeOptions = {\n                        installPath: '${e}',\n                        icon: '${c}'\n                    };\n                    const finalOptions = { ...installTimeOptions, ...runtimeOptions };\n                    app.start(finalOptions);\n                }\n            });\n        `.replace(/\s+/g, " ").trim(), w && (w.textContent = "正在创建快捷方式...");
        const y = `${e}/${a}.exe`,
            v = JSON.stringify({
                action: d,
                icon: c
            });
        await dm.writeFile(y, v, {
            suppressEvents: !0,
            metadata: {
                icon: c
            }
        });
        const _ = JSON.stringify({
                target: y,
                vfsIconPath: c
            }),
            x = JSON.parse(localStorage.getItem("users") || "[]");
        for (const e of x) {
            const n = `C:/Documents and Settings/${e.username}/Desktop`,
                s = `${n}/${a}.lnk`;
            try {
                await dm.mkdir(n, {
                    suppressEvents: !0
                }), await dm.writeFile(s, _, {
                    suppressEvents: !0,
                    metadata: {
                        icon: c
                    }
                })
            } catch (e) {
                if (e.message.includes("already exists")) try {
                    await dm.writeFile(s, _, {
                        suppressEvents: !0,
                        metadata: {
                            icon: c
                        }
                    })
                } catch (e) {}
            }
        }
        const $ = "C:/Documents and Settings/All Users/Start Menu/Programs";
        try {
            await dm.mkdir($, {
                suppressEvents: !0
            })
        } catch (e) {}
        const C = `${$}/${a}.lnk`;
        await dm.writeFile(C, _, {
            suppressEvents: !0,
            metadata: {
                icon: c
            }
        }), l && Array.isArray(l) && (w && (w.textContent = "正在注册文件类型..."), localStorage.setItem(`installedApp_${s}_associations`, JSON.stringify(l))), localStorage.setItem(`installedApp_${s}`, "true"), localStorage.setItem(`installedApp_DisplayName_${s}`, a), localStorage.setItem(`installedAppVersion_${s}`, r), p.success = !0, p.message = `${a} 已成功${t?"更新":"安装"}。`, window.explorer && window.explorer.setupDesktop(), window.shell && window.shell._currentUser && window.shell.setupStartMenu(window.shell._currentUser)
    } catch (e) {
        p.message = `${t?"更新":"安装"}失败：${e.message}`
    } finally {
        m && (m.value = 100), w && (w.textContent = "已完成。"), wm._windows[u] && wm.closeWindow(u), dialogHandler.spawnDialog({
            icon: p.success ? "info" : "error",
            text: p.message,
            title: p.success ? t ? "更新完成" : "安装完成" : "错误",
            buttons: [
                ["确定", e => wm.closeWindow(e.target.closest("app").id)]
            ]
        })
    }
}
async function handleFlatFileAppStoreUninstallRequest(e) {
    const n = e.appNameInternal;
    const t = { success: false, message: "" };
    const a = localStorage.getItem(`installedApp_DisplayName_${n}`) || n,
        i = document.createElement("div");
    i.innerHTML = `<p>正在卸载 ${a}...</p><progress value="0" max="100" style="width: 100%;"></progress><p id="uninstall-status-text" style="font-size:11px; margin-top:5px; min-height:1.2em;"></p>`;
    const o = dialogHandler.spawnDialog({
            icon: "info",
            title: "正在卸载应用程序",
            text: i.innerHTML,
            buttons: [],
            noClose: !0
        }),
        l = wm._windows[o] ?.querySelector("progress"),
        r = wm._windows[o] ?.querySelector("#uninstall-status-text");
    try {
        r && (r.textContent = "正在移除文件关联...");
        const e = `installedApp_${n}_associations`,
            s = localStorage.getItem(e);
        if (s) try {
            JSON.parse(s).forEach(e => {
                localStorage.removeItem(`fileAssoc_${e.toLowerCase()}`)
            }), localStorage.removeItem(e)
        } catch (e) {}
        l && (l.value = 10), r && (r.textContent = "正在删除应用程序文件...");
        const i = `C:/Program Files/${a}`,
            o = await dm.open(i);
        o && "folder" === o.type && await dm.permanentDelete(i, {
            suppressEvents: !0
        }), l && (l.value = 40), r && (r.textContent = "正在移除快捷方式...");
        const c = JSON.parse(localStorage.getItem("users") || "[]");
        let p = 0;
        for (const e of c) {
            const n = `C:/Documents and Settings/${e.username}/Desktop/${a}.lnk`;
            try {
                await dm.permanentDelete(n, {
                    suppressEvents: !0
                })
            } catch (e) {}
            const s = `C:/Documents and Settings/${e.username}/Start Menu/Programs/${a}.lnk`;
            try {
                await dm.permanentDelete(s, {
                    suppressEvents: !0
                })
            } catch (e) {}
            p++, l && (l.value = 40 + p / c.length * 40)
        }
        const d = `C:/Documents and Settings/All Users/Start Menu/Programs/${a}.lnk`;
        try {
            await dm.permanentDelete(d, {
                suppressEvents: !0
            })
        } catch (e) {}
        l && (l.value = 85), r && (r.textContent = "正在完成..."), localStorage.removeItem(`installedApp_${n}`), localStorage.removeItem(`installedApp_DisplayName_${n}`), localStorage.removeItem(`installedAppVersion_${n}`), l && (l.value = 95), t.success = !0, t.message = `${a} 已成功卸载。`, window.explorer && window.explorer.setupDesktop(), window.shell && window.shell._currentUser && window.shell.setupStartMenu(window.shell._currentUser)
    } catch (e) {
        t.message = `卸载失败：${e.message}`
    } finally {
        l && (l.value = 100), wm._windows[o] && wm.closeWindow(o), dialogHandler.spawnDialog({
            icon: t.success ? "info" : "error",
            text: t.message,
            title: t.success ? "卸载完成" : "卸载错误",
            buttons: [
                ["确定", e => wm.closeWindow(e.target.closest("app").id)]
            ]
        })
    }
}