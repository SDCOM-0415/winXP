import { systemTool } from "../systemTool.js?v=3.2.42";

export default {
    async setup() {},
    start() {
        const { id, view, get } = systemTool("dfrg", "磁盘碎片整理程序", "drive.png", 445, 224, `
            <table style="background:white;color:black;border:2px inset;text-align:center;line-height:22px">
                <thead style="background:var(--mainColor)"><tr><th>卷</th><th>文件数</th><th>文件夹数</th></tr></thead>
                <tbody>
                    <tr><td>本地磁盘 (C:)</td><td>未分析</td><td>未分析</td></tr>
                    <tr><td>本地磁盘 (D:)</td><td>未分析</td><td>未分析</td></tr>
                </tbody>
            </table>
            <div>虚拟磁盘由浏览器管理，没有可整理的物理扇区。分析只统计文件和文件夹，不会修改数据。</div>
            <div role="status">单击“分析”查看虚拟磁盘中的项目数量。</div>
            <div style="display:flex;gap:6px">
                <winbutton data-analyze><btnopt>分析</btnopt></winbutton>
                <winbutton class="disabled" aria-disabled="true"><btnopt>碎片整理</btnopt></winbutton>
                <winbutton data-close style="margin-left:auto"><btnopt>关闭</btnopt></winbutton>
            </div>`);
        const analyze = get("[data-analyze]"), status = get("[role=status]");
        get("[data-close]").onclick = () => wm.closeWindow(id);
        analyze.onclick = async () => {
            if (analyze.classList.contains("disabled")) return;
            analyze.classList.add("disabled");
            status.textContent = "正在分析虚拟磁盘…";
            try {
                await dm.ready();
                const rows = view.querySelectorAll("tbody tr");
                for (const [i, letter] of ["C", "D"].entries()) {
                    if (!view.isConnected) return;
                    const nodes = await dm.storages[letter].getAllNodes();
                    rows[i].cells[1].textContent = nodes.filter(item => item.type === "file").length;
                    rows[i].cells[2].textContent = nodes.filter(item => item.type === "folder" && item.id !== letter + ":/").length;
                }
                status.textContent = "分析完毕。虚拟磁盘不需要碎片整理。";
            } catch {
                status.textContent = "无法读取虚拟磁盘，请稍后重试。";
            } finally {
                analyze.classList.remove("disabled");
            }
        };
        analyze.focus();
        return id;
    }
};
