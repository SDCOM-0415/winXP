import { systemTool } from "../systemTool.js?v=3.2.45";

export default {
    async setup() {},
    start() {
        const { id, get } = systemTool("charmap", "字符映射表", "font.png", 490, 353, `
            <style>
                app.charmap .glyphs {display:grid;grid-template-columns:repeat(16,1fr);border:1px inset;overflow:auto;background:white}
                app.charmap .glyphs button {font:18px/28px "宋体",serif;min-width:0;padding:0;border:1px solid #ddd;border-radius:0;background:white;color:black}
                app.charmap .glyphs button[aria-pressed=true] {background:#316ac5;color:white}
                app.charmap .glyphs button:focus {outline:1px dotted black;outline-offset:-2px}
            </style>
            <div style="display:flex;align-items:center;gap:6px">
                <label>转到 Unicode：U+<input name="point" type="text" maxlength="6" style="width:58px"></label>
                <winbutton data-go><btnopt>转到</btnopt></winbutton>
                <winbutton data-prev style="margin-left:auto"><btnopt>上一页</btnopt></winbutton>
                <winbutton data-next><btnopt>下一页</btnopt></winbutton>
            </div>
            <div class="glyphs" aria-label="字符"></div>
            <div style="display:flex;align-items:center;gap:6px">
                <label style="display:flex;align-items:center;flex:1">复制字符：<input name="chars" type="text" style="flex:1"></label>
                <winbutton data-add><btnopt>选择</btnopt></winbutton>
                <winbutton data-copy><btnopt>复制</btnopt></winbutton>
            </div>
            <div role="status"></div>`);
        const point = get("[name=point]"), chars = get("[name=chars]");
        const grid = get(".glyphs"), status = get("[role=status]");
        const pageSize = 112;
        const hex = value => value.toString(16).toUpperCase().padStart(4, "0");
        // 跳过控制区和 UTF-16 代理区，避免输出孤立代理项。
        const valid = value => value >= 32 && value <= 0x10ffff &&
            !(value >= 127 && value < 160) && !(value >= 0xd800 && value <= 0xdfff);
        let first, next, current;
        function select(button, value) {
            grid.querySelector("[aria-pressed=true]")?.setAttribute("aria-pressed", "false");
            button.setAttribute("aria-pressed", "true");
            current = button.textContent;
            point.value = hex(value);
            status.textContent = "U+" + point.value + "　双击字符或单击“选择”，然后单击“复制”。";
        }
        function show(start) {
            grid.replaceChildren();
            first = start;
            for (next = start; next <= 0x10ffff && grid.childElementCount < pageSize; next++) {
                if (!valid(next)) continue;
                const value = next;
                const button = document.createElement("button");
                button.type = "button";
                button.textContent = String.fromCodePoint(value);
                button.title = "U+" + hex(value);
                button.onclick = () => select(button, value);
                button.ondblclick = () => { chars.value += button.textContent; };
                grid.appendChild(button);
                if (value === first) select(button, value);
            }
        }
        get("[data-go]").onclick = () => {
            const value = parseInt(point.value, 16);
            if (/^[a-f\d]{1,6}$/i.test(point.value) && valid(value)) return show(value);
            status.textContent = "请输入有效的 Unicode 十六进制字符代码，例如 4E2D。";
        };
        point.onkeydown = event => { if (event.key === "Enter") get("[data-go]").click(); };
        get("[data-prev]").onclick = () => {
            let value = first;
            for (let i = 0; value > 32 && i < pageSize;) if (valid(--value)) i++;
            show(value);
        };
        get("[data-next]").onclick = () => {
            while (next <= 0x10ffff && !valid(next)) next++;
            if (valid(next)) show(next);
        };
        get("[data-add]").onclick = () => { chars.value += current; };
        get("[data-copy]").onclick = async () => {
            if (!chars.value) chars.value = current;
            chars.focus();
            chars.select();
            try {
                await navigator.clipboard.writeText(chars.value);
                status.textContent = "已复制到剪贴板。";
            } catch {
                status.textContent = "字符已选中，请按 Ctrl+C 复制。";
            }
        };
        show(32);
        point.focus();
        point.select();
        return id;
    }
};
