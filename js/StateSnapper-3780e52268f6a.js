import {
    MimeTypeUtil
} from "./MimeTypeUtil.js?v=3.2.40";

/* 备份/还原（ntbackup、文件和设置转移向导共用）。
   口径：只备份用户文件（各用户配置文件目录 + D: 盘，排除系统种子、
   Default User 模板、回收站与 .bkf 本身）与外观/偏好设置白名单；
   不导出账号、密码等凭据类数据。还原先完整校验再写入，
   同名文件与设置被覆盖，其它现有文件保留，不清空系统。 */
export class StateSnapper {
    static SETTING_KEY_PATTERNS = [
        /^(user_)?[^.]+\.(userTheme|userStyle|userTheme_before_hotdog|userStyle_before_hotdog|userWallpaper|userWallpaperMode|desktopBgColor|customWallpaperPath|appliedThemeFile|userIcon|classicStart|wmpVersion|cursorScheme|screensaverType|screensaverDelay|screensaverOnResumeLogon|showFileExtensions|showHiddenContents|noExplorerSidebar|fullPathInTitle|preferredView|desktopSettings)$/,
        /^user_[^.]+\.screensaver\..+$/,
        /^(notepadWordWrap|notepadZoomLevel|notepadDefaultFontFamily|notepadDefaultFontSize|notepadDefaultFontStyle|notepadDefaultFontWeight|colorDepth|userPreferredZoom|openFoldersInNewWindow|hideXFrameNotice)$/,
    ];
    static SETTING_KEY_DENY = /password|passwd|token|secret|credential|^users$|^msn_/i;

    static isSettingKey(key) {
        return typeof key === "string" &&
            !StateSnapper.SETTING_KEY_DENY.test(key) &&
            StateSnapper.SETTING_KEY_PATTERNS.some(re => re.test(key));
    }

    static filterSettings(obj) {
        const out = {};
        if (obj && typeof obj === "object")
            for (const key of Object.keys(obj))
                if (StateSnapper.isSettingKey(key) && typeof obj[key] === "string")
                    out[key] = obj[key];
        return out;
    }

    // 是否属于备份范围内的用户文件路径
    static isUserPath(path) {
        if (typeof path !== "string" || path.includes("..")) return false;
        if (/^D:\/.+/.test(path)) return !/\.bkf$/i.test(path);
        const m = path.match(/^C:\/Documents and Settings\/([^/]+)(\/.*)?$/);
        if (!m) return false;
        const profile = m[1];
        if (profile === "Default User") return false;
        if (/\.bkf$/i.test(path)) return false;
        // All Users 下的系统示例媒体是种子文件，不备份
        if (profile === "All Users" && /^C:\/Documents and Settings\/All Users\/Shared (Music|Pictures)(\/|$)/.test(path))
            return false;
        return true;
    }

    // 校验 manifest 结构；zipNames 为 Set 时同时校验文件条目齐全。失败抛中文错误。
    static validateManifest(manifest, zipNames) {
        if (!manifest || typeof manifest !== "object")
            throw new Error("备份文件无效：清单损坏。");
        if (manifest.format !== "winxp-backup" || manifest.version !== 2)
            throw new Error("备份文件无效：不是受支持的备份格式。");
        if (!Array.isArray(manifest.files))
            throw new Error("备份文件无效：缺少文件清单。");
        for (const f of manifest.files) {
            if (!f || typeof f.id !== "string" || !["file", "folder"].includes(f.type))
                throw new Error("备份文件无效：文件清单条目损坏。");
            if (!StateSnapper.isUserPath(f.id))
                throw new Error(`备份文件无效：包含不允许还原的路径「${f.id}」。`);
            if (zipNames && f.type === "file" && f.hasContent &&
                !zipNames.has(`${f.id[0]}/${f.id.substring(3)}`))
                throw new Error(`备份文件不完整：缺少「${f.id}」的内容。`);
        }
        if (manifest.settings !== undefined &&
            (typeof manifest.settings !== "object" || manifest.settings === null || Array.isArray(manifest.settings)))
            throw new Error("备份文件无效：设置数据损坏。");
        return manifest;
    }

    static async createSnapshotBlob(onProgress = () => {}) {
        onProgress({ percent: 5, message: "正在准备备份..." });
        const zip = new JSZip();

        const settings = {};
        for (let i = 0; i < localStorage.length; i++) {
            const key = localStorage.key(i);
            if (StateSnapper.isSettingKey(key)) settings[key] = localStorage.getItem(key);
        }
        onProgress({ percent: 10, message: "已收集外观与偏好设置。" });

        const nodes = [];
        for (const drive of ["C", "D"]) {
            const storage = window.dm && window.dm.storages[drive];
            if (!storage || !storage.db) continue;
            for (const node of await storage.getAllNodes())
                if (StateSnapper.isUserPath(node.id)) nodes.push(node);
        }
        nodes.sort((a, b) => a.id.localeCompare(b.id));

        const files = [];
        let done = 0;
        for (const node of nodes) {
            const { content, ...meta } = node;
            meta.hasContent = node.type === "file" && content != null;
            if (meta.hasContent) meta._isString = typeof content === "string";
            if (content instanceof Blob) meta._mimeType = content.type;
            files.push(meta);
            if (meta.hasContent) zip.file(`${node.id[0]}/${node.id.substring(3)}`, content);
            done++;
            onProgress({
                percent: 10 + Math.round(done / Math.max(nodes.length, 1) * 80),
                message: `正在备份：${node.id}`,
            });
        }

        const manifest = {
            format: "winxp-backup",
            version: 2,
            createdAt: new Date().toISOString(),
            scope: "user-files-and-appearance",
            settings,
            files,
        };
        zip.file("manifest.json", JSON.stringify(manifest));
        onProgress({ percent: 95, message: "正在创建备份文件..." });
        const blob = await zip.generateAsync({
            type: "blob",
            compression: "DEFLATE",
            compressionOptions: { level: 1 },
        });
        onProgress({ percent: 100, message: "备份完成。" });
        return blob;
    }

    // 旧版 .bkf（registry.json + metadata.json）转换为 v2 manifest，只取用户数据
    static _legacyToManifest(registry, metadata) {
        const files = [];
        for (const drive of Object.keys(metadata || {})) {
            if (!Array.isArray(metadata[drive])) continue;
            for (const node of metadata[drive]) {
                if (!node || !StateSnapper.isUserPath(node.id)) continue;
                files.push({ ...node, hasContent: node.type === "file" });
            }
        }
        return {
            format: "winxp-backup",
            version: 2,
            createdAt: null,
            scope: "user-files-and-appearance",
            settings: StateSnapper.filterSettings(registry),
            files,
        };
    }

    static async restoreFromBlob(blob, onProgress = () => {}) {
        onProgress({ percent: 5, message: "正在读取备份文件..." });
        let zip;
        try {
            zip = await JSZip.loadAsync(blob);
        } catch (e) {
            throw new Error("备份文件无效：无法读取，可能已损坏或不是 .bkf 文件。");
        }
        const zipNames = new Set(Object.keys(zip.files));

        // ---- 先完整校验，校验通过前不写入任何数据 ----
        let manifest;
        const manifestEntry = zip.file("manifest.json");
        if (manifestEntry) {
            let parsed;
            try {
                parsed = JSON.parse(await manifestEntry.async("string"));
            } catch (e) {
                throw new Error("备份文件无效：清单无法解析。");
            }
            manifest = StateSnapper.validateManifest(parsed, zipNames);
        } else if (zip.file("registry.json") && zip.file("metadata.json")) {
            let registry, metadata;
            try {
                registry = JSON.parse(await zip.file("registry.json").async("string"));
                metadata = JSON.parse(await zip.file("metadata.json").async("string"));
            } catch (e) {
                throw new Error("备份文件无效：旧版备份数据无法解析。");
            }
            manifest = StateSnapper._legacyToManifest(registry, metadata);
            // 旧版备份中个别文件可能本就无内容，缺失条目按空文件处理，不判整包无效
            StateSnapper.validateManifest(manifest, null);
        } else {
            throw new Error("备份文件无效：找不到备份清单。");
        }
        const settings = StateSnapper.filterSettings(manifest.settings);
        onProgress({ percent: 15, message: "备份文件校验通过，正在还原..." });

        // ---- 校验通过，开始写入（合并覆盖，不清空现有数据） ----
        const folders = manifest.files.filter(f => f.type === "folder")
            .sort((a, b) => a.id.length - b.id.length);
        const files = manifest.files.filter(f => f.type === "file");
        const total = Math.max(folders.length + files.length, 1);
        let done = 0;
        const report = id => onProgress({
            percent: 15 + Math.round(++done / total * 80),
            message: `正在还原：${id}`,
        });

        for (const folder of folders) {
            await StateSnapper._ensureFolder(folder.id);
            const storage = window.dm.storages[folder.id[0]];
            const { hasContent, _isString, _mimeType, ...node } = folder;
            await storage.putNode({ ...node, content: null });
            report(folder.id);
        }
        const textExts = ["txt", "json", "ini", "bat", "js", "css", "html", "htm", "xml", "theme", "lnk", "exe", "log", "md", "rtf", "url"];
        for (const file of files) {
            await StateSnapper._ensureFolder(file.id.substring(0, file.id.lastIndexOf("/")));
            const entry = zip.file(`${file.id[0]}/${file.id.substring(3)}`);
            // 旧版备份会省略空字符串对应的 ZIP 条目。
            let content = file._isString === true ? "" : null;
            if (entry) {
                if (file._isString === true) {
                    content = await entry.async("string");
                } else {
                    const bytes = await entry.async("uint8array");
                    // 旧版 Blob 只记了 MIME 类型（可能为空字符串），不能按扩展名转码。
                    const hasMime = typeof file._mimeType === "string";
                    const ext = file.name && file.name.includes(".")
                        ? file.name.split(".").pop().toLowerCase() : "";
                    if (file._isString === undefined && !hasMime && textExts.includes(ext)) {
                        try {
                            content = new TextDecoder("utf-8", { fatal: true, ignoreBOM: true }).decode(bytes);
                        } catch {
                            // 无类型标记且不是有效的 UTF-8，按原始字节还原。
                        }
                    }
                    if (content === null) content = new Blob([bytes], {
                        type: hasMime ? file._mimeType : MimeTypeUtil.getMimeType(file.name) || "application/octet-stream",
                    });
                }
            }
            const { hasContent, _isString, _mimeType, ...node } = file;
            await window.dm.storages[file.id[0]].putNode({ ...node, content });
            report(file.id);
        }

        for (const key of Object.keys(settings)) localStorage.setItem(key, settings[key]);
        onProgress({ percent: 100, message: "还原完成。重新登录或重新启动后生效。" });
    }

    static async _ensureFolder(path) {
        if (!path || /^[A-Z]:$/.test(path)) return;
        const storage = window.dm.storages[path[0]];
        if (!storage) return;
        const parts = path.split("/");
        let current = parts[0];
        for (const part of parts.slice(1)) {
            current += "/" + part;
            if (!await storage.getNode(current))
                await storage.putNode({
                    id: current,
                    name: part,
                    type: "folder",
                    content: null,
                    createdAt: Date.now(),
                    modifiedAt: Date.now(),
                    metadata: {},
                });
        }
    }
}
