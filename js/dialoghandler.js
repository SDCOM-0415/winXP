window.dialogHandler = {
    windowTemplate: '\n            <appcontentholder class="dialogsrv-32">\n                <img class="dialogicon" src="res/icons/info.png">\n                <span class="dialogtext">默认消息文本</span>\n                <div class="dialogbuttons" style="padding-top: 8px;"></div>\n            </appcontentholder>\n        ',
    buttonTemplate: "\n            <btnopt>文本</btnopt>\n        ",
    windowTitle: "默认标题",
    windowSize: [300, "auto"],
    spawnDialog: function(t) {
        this.dialogOrigin = document.createElement("template"), this.dialogOrigin.innerHTML = dialogHandler.windowTemplate, this.dialogOrigin = this.dialogOrigin.content.firstElementChild.cloneNode(!0), this.dialogIcon = t.icon || "info";
        const dialogIconImg = this.dialogOrigin.querySelector(".dialogicon");
        dialogIconImg.onerror = function() {
            if (!this.src.includes("/info.png")) this.src = "res/icons/info.png?v=3.2.40";
            else { this.onerror = null; this.src = "res/icons/defaultapp.png?v=3.2.40"; }
        }, dialogIconImg.src = `res/icons/${this.dialogIcon}.png?v=3.2.40`, this.dialogOrigin.querySelector(".dialogtext").innerHTML = t.text;
        let n = this.dialogOrigin.querySelector(".dialogbuttons");
        windowTitle = t.title, windowSize = t.windowSize || this.windowSize;
        let i = null;
        if (t.buttons && t.buttons.length > 0)
            for (const [e, o, a] of t.buttons) {
                let t = document.createElement("winbutton");
                t.innerHTML = dialogHandler.buttonTemplate, t.querySelector("btnopt").innerHTML = e, t.addEventListener("click", o), n.appendChild(t), a && t.classList.add(a), i || (i = t)
            }
        return i && i.classList.add("default"), dialogHandler.playSound(t.icon), dialogHandler.createWindow()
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
    createWindow: function() {
        let t = wm.createNewWindow("dialog", this.dialogOrigin);
        return wm._windows[t].classList.add("dialog"), wm.setCaption(t, windowTitle), wm.setIcon(t, `${this.dialogIcon || "info"}.png`), wm.setSize(t, windowSize[0], windowSize[1]), wm.setDialog(t), t
    },
    positionWindow: function(t, n) {
        let i = n.clientX,
            e = n.clientY,
            o = t.offsetWidth,
            a = t.offsetHeight;
        t.style.top = e - a / 2 + "px", t.style.left = i - o / 2 + "px"
    }
};