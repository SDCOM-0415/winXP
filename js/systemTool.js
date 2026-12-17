// 系统工具共用的窗口与键盘操作。窗口内的选择器只作用于当前实例。
export function systemTool(name, title, icon, width, height, markup) {
    const view = document.createElement("appcontentholder");
    view.style.cssText = "display:flex;flex-direction:column;box-sizing:border-box;gap:10px;padding:12px;height:100%;overflow:auto;background:var(--mainColor);color:var(--mainText)";
    view.innerHTML = markup;
    const id = wm.createNewWindow(name, view);
    wm.setIcon(id, icon);
    wm.setCaption(id, title);
    wm.setSize(id, width, height);
    wm.setNoResize(id);
    const get = selector => view.querySelector(selector);
    view.querySelectorAll("winbutton").forEach(button => {
        button.setAttribute("role", "button");
        button.tabIndex = 0;
    });
    view.addEventListener("keydown", event => {
        if (event.defaultPrevented || event.isComposing) return;
        if (event.key === "Escape") {
            event.preventDefault();
            wm.closeWindow(id);
        } else if (event.target.matches("winbutton") && [" ", "Enter"].includes(event.key)) {
            event.preventDefault();
            if (!event.target.classList.contains("disabled")) event.target.click();
        }
    });
    return { id, view, get };
}
