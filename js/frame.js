// 同源 iframe 不单独请求版本。直接访问子页面时，和桌面一样只加载一次最新入口。
(() => {
    let install;
    try { install = parent.installXpAssets; } catch { /* 跨域嵌入 */ }
    if (typeof install === "function") install(window);
    else document.write('<script src="/js/index.js?boot=' + Date.now() + '"><\/script>');
})();
