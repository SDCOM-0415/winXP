// IE 与 Outlook Express 的本地选项窗口。只接收应用内固定的标记，用户值通过表单属性读写。
export function openAppOptions(ownerId, { title, content, init, save, unavailableTabs = [] }) {
    const existing = wm.getOwnedMessage(ownerId);
    if (existing) return wm.focusWindow(existing.id);
    const holder = document.createElement("appcontentholder");
    holder.className = "app-options";
    holder.innerHTML = `
        <tab_ui class="nomargin">
            <tabholder><ul class="tabs" role="tablist"><li id="general" class="selected" role="tab" aria-selected="true">常规</li></ul></tabholder>
            <tabcontent id="tab_general" class="selected" role="tabpanel" aria-label="常规">${content}</tabcontent>
        </tab_ui>
        <div style="text-align:right">
            <winbutton class="default" data-action="ok"><btnopt>确定</btnopt></winbutton>
            <winbutton data-action="cancel"><btnopt>取消</btnopt></winbutton>
            <winbutton data-action="apply"><btnopt>应用(A)</btnopt></winbutton>
        </div>`;
    const id = wm.createNewWindow("app-options-window", holder, {
        parent: ownerId, noTaskbarButton: true, messageDialog: true
    });
    // 只为已实现的常规页注册切换事件；保留其他页签，但不创建空白面板。
    const tabs = holder.querySelector("ul.tabs");
    if (unavailableTabs.length >= 8) tabs.classList.add("two-rows");
    for (const label of unavailableTabs) {
        const tab = document.createElement("li");
        tab.textContent = label;
        tab.className = "disabled";
        tab.setAttribute("role", "tab");
        tab.setAttribute("aria-selected", "false");
        tab.setAttribute("aria-disabled", "true");
        tabs.append(tab);
    }
    const win = wm._windows[id];
    wm.setDialog(id);
    wm.setCaption(id, title);
    wm.removeIcon(id);
    wm.setSize(id, 410, "auto");
    // 让 label、空格键原生切换一次，避免窗口创建时的手动切换器再次反转。
    for (const check of holder.querySelectorAll('input[type="checkbox"]')) {
        check.after(document.createElement("wincheckbox"));
    }
    for (const button of holder.querySelectorAll("winbutton")) {
        button.tabIndex = 0;
        button.setAttribute("role", "button");
    }
    const ok = holder.querySelector('[data-action="ok"]');
    const apply = holder.querySelector('[data-action="apply"]');
    const cancel = holder.querySelector('[data-action="cancel"]');
    function setChanged(changed) {
        apply.classList.toggle("disabled", !changed);
        apply.tabIndex = changed ? 0 : -1;
        apply.setAttribute("aria-disabled", String(!changed));
    }
    const change = () => setChanged(true);
    init(holder, change);
    setChanged(false);
    holder.addEventListener("input", change);
    apply.onclick = () => {
        if (!apply.classList.contains("disabled") && save(holder)) setChanged(false);
    };
    ok.onclick = () => { if (save(holder)) wm.closeWindow(id); };
    cancel.onclick = () => wm.closeWindow(id);
    win.addEventListener("keydown", event => {
        if (event.isComposing || event.defaultPrevented) return;
        const button = event.target.closest("winbutton");
        if (event.key === "Escape") cancel.click();
        else if (event.key === "Enter") (button || ok).click();
        else if (event.key === " " && button) button.click();
        else if (event.key === "Tab") {
            const controls = [...holder.querySelectorAll("input:not(:disabled), winbutton:not(.disabled)")];
            const index = controls.indexOf(event.target);
            controls[(index + (event.shiftKey ? -1 : 1) + controls.length) % controls.length].focus();
        } else return;
        event.preventDefault();
    });
    dialogHandler.centerWindow(win, wm._windows[ownerId]);
    ok.focus();
}
