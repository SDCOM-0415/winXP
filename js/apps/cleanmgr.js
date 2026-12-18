import { systemTool } from "../systemTool.js?v=3.3.1";

export default {
    async setup() {},
    start() {
        const { id, view, get } = systemTool("cleanmgr", "磁盘清理", "diskclean.png", 395, 235, `
            <style>
                app.cleanmgr input[type=checkbox] {appearance:none;vertical-align:middle;width:13px;height:13px;background:linear-gradient(135deg,#dcdcd7,white);border:1px solid #1c5180}
                app.cleanmgr input[type=checkbox]:checked::after {display:block;content:"";width:7px;height:3px;border:solid #218d24;border-width:0 0 3px 3px;transform:translate(1px,1px) rotate(-45deg)}
                app.cleanmgr input[type=checkbox]:disabled {border-color:#aaa;background:#eee}
            </style>
            <div style="display:flex;align-items:center;gap:12px">
                <img src="res/icons/diskclean.png" width="32" height="32" alt="">
                选择要从回收站中永久删除的项目。
            </div>
            <div style="display:flex;flex-direction:column;background:white;color:black;border:2px inset;padding:6px;gap:6px">
                <label><input type="checkbox" value="C"> 本地磁盘 (C:) 的回收站　<span></span></label>
                <label><input type="checkbox" value="D"> 本地磁盘 (D:) 的回收站　<span></span></label>
            </div>
            <div role="status">正在检查回收站…</div>
            <div>只清理所选虚拟驱动器的回收站，不会删除计算机上的文件。</div>
            <div style="display:flex;justify-content:flex-end;gap:6px">
                <winbutton data-view style="margin-right:auto"><btnopt>查看文件</btnopt></winbutton>
                <winbutton data-ok class="disabled"><btnopt>确定</btnopt></winbutton>
                <winbutton data-cancel><btnopt>取消</btnopt></winbutton>
            </div>`);
        const bin = dm.constructor.RECYCLE_BIN_PATH;
        const drives = [...view.querySelectorAll("input")], ok = get("[data-ok]"), status = get("[role=status]");
        let entries = [], busy = false, revision = 0;
        // C、D 盘共用回收站。原始路径只用于分组，绝不作为删除目标。
        function isRecycled(node) {
            if (!node?.id?.startsWith(bin + "/")) return false;
            const name = node.id.slice(bin.length + 1);
            return name && name !== "." && name !== ".." && !/[\\/:]/.test(name) &&
                typeof node.metadata?.originalPath === "string" && /^[CD]:\//i.test(node.metadata.originalPath);
        }
        function sameEntry(node, expected) {
            return isRecycled(node) && node.id === expected.id && node.type === expected.type &&
                node.metadata.originalPath === expected.metadata.originalPath &&
                node.metadata.recycledAt === expected.metadata.recycledAt && node.modifiedAt === expected.modifiedAt;
        }
        async function readBin() {
            return (await dm.list(bin)).filter(isRecycled);
        }
        function onDrive(item, box) {
            return item.metadata.originalPath[0].toUpperCase() === box.value;
        }
        function selected(items) {
            return items.filter(item => drives.some(box => box.checked && onDrive(item, box)));
        }
        function update() {
            const count = selected(entries).length;
            ok.classList.toggle("disabled", !count || busy);
            ok.setAttribute("aria-disabled", String(!count || busy));
            status.textContent = entries.length ? "已选择 " + count + " 个项目。" : "没有可清理的项目。";
            for (const box of drives) {
                const total = entries.filter(item => onDrive(item, box)).length;
                box.disabled = busy || !total;
                box.nextElementSibling.textContent = total + " 个项目";
            }
        }
        async function refresh() {
            if (busy) return;
            const request = ++revision;
            try {
                const items = await readBin();
                if (request !== revision || !view.isConnected) return;
                entries = items;
                drives.forEach(box => { box.checked = false; });
                update();
            } catch {
                entries = [];
                update();
                status.textContent = "无法读取回收站，请稍后重试。";
            }
        }
        view.onchange = update;
        get("[data-view]").onclick = () => explorer.open(bin);
        get("[data-cancel]").onclick = () => wm.closeWindow(id);
        ok.onclick = async () => {
            const targets = selected(entries);
            if (busy || !targets.length) return;
            busy = true;
            revision++;
            update();
            const labels = drives.filter(box => box.checked).map(box => box.value + ":").join("、");
            try {
                const confirmed = await xpConfirm("确定要永久删除虚拟磁盘 " + labels + " 回收站中的 " + targets.length +
                    " 个项目及其内容吗？此操作无法撤销。", "磁盘清理");
                if (!confirmed || !view.isConnected) return;
                // 确认期间可能发生还原、移入同名文件等操作，此时重新选择。
                const current = selected(await readBin());
                const changed = () => xpAlert("回收站内容已更改，已停止清理。请重新选择剩余项目。", "磁盘清理", "error");
                if (!view.isConnected) return;
                if (current.length !== targets.length || current.some((item, i) => !sameEntry(item, targets[i]))) return changed();
                for (const item of targets) {
                    const node = await dm.open(item.id);
                    if (!view.isConnected) return;
                    if (!sameEntry(node, item)) return changed();
                    await dm.permanentDelete(item.id);
                }
                wm.closeWindow(id);
            } catch {
                xpAlert("未能完成磁盘清理，请检查回收站中的剩余项目。", "磁盘清理", "error");
            } finally {
                busy = false;
                if (view.isConnected) refresh();
            }
        };
        dm.addEventListener("recycleBinChanged", refresh);
        wm._windows[id].addEventListener("wm:windowClosed", () => dm.removeEventListener("recycleBinChanged", refresh), { once: true });
        refresh();
        return id;
    }
};
