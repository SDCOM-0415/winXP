window.dialogHandler = {
    windowTemplate: '\n            <appcontentholder class="dialogsrv-32">\n                <img class="dialogicon" src="res/icons/info.png">\n                <span class="dialogtext">默认消息文本</span>\n                <div class="dialogbuttons" style="padding-top: 8px;"></div>\n            </appcontentholder>\n        ',
    buttonTemplate: "\n            <btnopt>文本</btnopt>\n        ",
    windowTitle: "默认标题",
    windowSize: [300, "auto"],
    spawnDialog: function(options) {
        const template = document.createElement("template");
        template.innerHTML = this.windowTemplate;
        const content = template.content.firstElementChild;
        const icon = options.icon || "info";
        const image = content.querySelector(".dialogicon");
        image.onerror = function() {
            if (!this.src.includes("/info.png")) this.src = `res/icons/info.png?v=${window.CURRENT_APP_VERSION}`;
            else { this.onerror = null; this.src = `res/icons/defaultapp.png?v=${window.CURRENT_APP_VERSION}`; }
        };
        image.src = `res/icons/${icon}.png?v=${window.CURRENT_APP_VERSION}`;
        content.querySelector(".dialogtext").innerHTML = options.text;
        const buttons = content.querySelector(".dialogbuttons");
        for (const [label, action, style] of options.buttons || []) {
            const button = document.createElement("winbutton");
            button.innerHTML = this.buttonTemplate;
            button.querySelector("btnopt").textContent = label;
            if (!buttons.children.length) button.classList.add("default");
            if (style) button.classList.add(style);
            button.addEventListener("click", action);
            buttons.appendChild(button);
        }
        const owner = options.parentHWnd ? wm._windows[options.parentHWnd] : null;
        const id = wm.createNewWindow("dialog", content, {
            messageDialog: true,
            parent: owner?.id,
            noTaskbarButton: !!owner
        });
        this.playSound(icon);
        wm.setCaption(id, options.title || this.windowTitle);
        wm.setIcon(id, `${icon}.png`);
        wm.setSize(id, ...(options.windowSize || this.windowSize));
        wm.setDialog(id);
        if (owner || options.center || icon === "error") this.centerWindow(wm._windows[id], owner);
        return id
    },
    playSound: function(t) {
        let n = null;
        switch (t) {
            case "error":
                n = "error";
                break;
            case "info":
                n = "alert";
                break;
            case "question":
            case "warning":
                n = "exclamation"
        }
        n ? shell.playSystemSound(n) : "undefined" != typeof dataTable && dataTable.sound && shell.playSystemSound(dataTable.sound)
    },
    centerWindow: function(dialog, owner) {
        const viewport = wm._desktop;
        const space = dialog?.offsetParent;
        if (!viewport || !space) return;
        const bounds = viewport.getBoundingClientRect();
        const origin = space.getBoundingClientRect();
        const scaleX = origin.width / space.offsetWidth || 1;
        const scaleY = origin.height / space.offsetHeight || 1;
        const bar = viewport.querySelector("taskbar");
        const barBounds = bar?.getBoundingClientRect();
        const barVisible = barBounds?.height > 0;
        const barAtTop = barVisible && barBounds.top <= bounds.top + 2;
        const top = barAtTop ? barBounds.bottom : bounds.top;
        const bottom = barVisible && !barAtTop ? barBounds.top : bounds.bottom;
        const anchor = owner?.getClientRects().length ? owner.getBoundingClientRect() : {
            left: bounds.left, right: bounds.right, top, bottom
        };
        const size = dialog.getBoundingClientRect();
        const clamp = (v, min, max) => Math.max(min, Math.min(v, max));
        const x = clamp((anchor.left + anchor.right - size.width) / 2, bounds.left, bounds.right - size.width);
        const y = clamp((anchor.top + anchor.bottom - size.height) / 2, top, bottom - size.height);
        wm.setPosition(dialog.id, (x - origin.left) / scaleX, (y - origin.top) / scaleY)
    },
    positionWindow: function(t, n) {
        let i = n.clientX,
            e = n.clientY,
            o = t.offsetWidth,
            a = t.offsetHeight;
        t.style.top = e - a / 2 + "px", t.style.left = i - o / 2 + "px"
    }
};