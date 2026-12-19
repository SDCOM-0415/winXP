// 唯一发布版本。页面和 Service Worker 共用此文件；这里不要直接执行开机逻辑。
self.CURRENT_APP_VERSION = "3.3.11";

if (typeof document !== "undefined") {
    // 同源子页面复用桌面版本，避免一次开机里混用两次发布的资源。
    window.installXpAssets = function installXpAssets(target) {
        const doc = target.document;
        const version = target.CURRENT_APP_VERSION = window.CURRENT_APP_VERSION;
        target.installXpAssets = installXpAssets;

        // import map 必须先于首个 module / modulepreload。原文件仍是普通相对导入，
        // 直接跑 Node 测试、无 import map 的浏览器也能解析它们。
        const modules = [
            "/js/DiskManager.js", "/js/VFS/IDBStorage.js", "/js/MimeTypeUtil.js",
            "/js/shell.js", "/js/explorer.js", "/js/screensave.js", "/js/StateSnapper.js",
            "/js/deskSelect.js", "/js/systemTool.js", "/js/appOptions.js",
            "/js/winxp-gateway.js", "/js/outlookGateway.js", "/js/apps/msn-online.js", "/js/apps/msn-session.js", "/js/apps/msn-account.js",
            "/js/apps/msn-credentials.js",
            "/res/sites/stillplay/card-table.js", "/res/sites/stillplay/cards.js",
            "/res/sites/solitaire/verified-deals.js", "/res/sites/solitaire/deal-pools.js",
            ...["freecell", "hearts", "solitaire", "spider"].map(id => `/res/sites/${id}/${id}-core.js`)
        ];
        const imports = {};
        for (const path of modules) imports[path] = `${path}?v=${version}`;
        // 同一补丁版补充声明时，只更新此模块的缓存键，不触及其他静态或用户数据。
        imports["/js/apps/msn-online.js"] += "&notice=non-affiliation";
        const map = doc.createElement("script");
        map.type = "importmap";
        map.textContent = JSON.stringify({ imports });
        doc.head.appendChild(map);

        // CSS 的 url() 不解析拼接变量，传入完整值；保留样式表中的独立预览回退。
        const style = doc.documentElement.style;
        style.setProperty("--xp-win", `url("/res/icons/tray/win.png?v=${version}")`);
        for (const theme of ["blue", "metallic"]) {
            for (const state of ["", "_hover", "_press"]) {
                style.setProperty(`--xp-${theme}-start${state}`,
                    `url("/res/ui/luna/${theme}/start${state}.png?v=${version}")`);
            }
        }

        // 仅用于解析网页时紧邻的、项目自带的静态 template。先改 URL 再交给解析器，
        // 不触发无版本的预请求，也保留经典脚本、defer、module 及依赖之间的顺序。
        target.xpAssets = function () {
            const script = doc.currentScript;
            const template = script?.previousElementSibling;
            if (doc.readyState !== "loading" || template?.localName !== "template") {
                throw new Error("xpAssets 必须紧跟静态资源模板");
            }
            for (const el of template.content.querySelectorAll("link[href], script[src], img[src]")) {
                const key = el.localName === "link" ? "href" : "src";
                const url = new URL(el.getAttribute(key), doc.baseURI);
                if (url.origin !== target.location.origin || url.pathname.startsWith("/vfs/")) continue;
                url.searchParams.set("v", version);
                el.setAttribute(key, url.href);
            }
            doc.write(template.innerHTML);
            template.remove();
        };
    };
    window.installXpAssets(window);
}
