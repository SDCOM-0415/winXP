// Best-effort CPU model inference from browser-exposed signals.
// Browsers expose no CPU model API; we only show a model/family name when a
// signal determines it (Apple chip name in the WebGL renderer, integrated
// GPU family, or mobile device model). Otherwise cores + architecture.
// Never invent a specific SKU.
(function (global) {
    function parseRenderer(renderer) {
        if (!renderer) return null;
        var r = String(renderer).replace(/\((?:R|TM)\)/gi, "");
        var m = r.match(/\bApple\s+((?:M[1-4]|A1[0-9])(?:\s+(?:Pro|Max|Ultra))?)\b/i);
        if (m) {
            var chip = "Apple " + m[1].replace(/\s+/g, " ");
            return { en: chip, zh: chip };
        }
        m = r.match(/Intel[^,)]*?\b(UHD Graphics(?:\s+\d+)?|Iris Xe Graphics|Iris Plus Graphics(?:\s+\d+)?|Iris Graphics(?:\s+\d+)?|HD Graphics(?:\s+\d+)?)\b/i);
        if (m) {
            var igpu = m[1].replace(/\s+/g, " ");
            return {
                en: "Intel Core Processor, " + igpu,
                zh: "Intel Core 处理器 " + igpu
            };
        }
        if (!/Radeon\s+RX/i.test(r)) {
            m = r.match(/\bRadeon(?:\(TM\))?\s+(\d{3}M|Vega\s+(?:3|6|7|8|11)\s+Graphics|Graphics)\b/i);
            if (m && /AMD|Radeon/i.test(r)) {
                var agpu = "Radeon " + m[1].replace(/\s+/g, " ");
                return {
                    en: "AMD Ryzen Processor, " + agpu,
                    zh: "AMD Ryzen 处理器 " + agpu
                };
            }
        }
        return null;
    }

    function readRenderer() {
        try {
            var canvas = document.createElement("canvas");
            var gl = canvas.getContext("webgl") || canvas.getContext("experimental-webgl");
            if (!gl) return null;
            var ext = gl.getExtension("WEBGL_debug_renderer_info");
            var renderer = ext
                ? gl.getParameter(ext.UNMASKED_RENDERER_WEBGL)
                : gl.getParameter(gl.RENDERER);
            var lose = gl.getExtension("WEBGL_lose_context");
            if (lose) lose.loseContext();
            return renderer || null;
        } catch (e) {
            return null;
        }
    }

    // Returns a display name like "Apple M2 (8 Core)" / "Apple M2（8 核）",
    // or null when nothing can be determined (caller keeps its fallback).
    function label(lang, arch, model) {
        var cores = (typeof navigator !== "undefined" && navigator.hardwareConcurrency) || 0;
        var suffix = cores
            ? lang === "zh"
                ? "（" + cores + " 核）"
                : " (" + cores + " Core)"
            : "";
        var parsed = parseRenderer(readRenderer());
        if (parsed) return (lang === "zh" ? parsed.zh : parsed.en) + suffix;
        if (model && String(model).trim() && !/^(unknown|generic)/i.test(String(model).trim()))
            return String(model).trim() + suffix;
        if (cores)
            return lang === "zh"
                ? cores + " 核处理器" + (arch ? " (" + arch + ")" : "")
                : cores + " Core Processor" + (arch ? " (" + arch + ")" : "");
        return null;
    }

    // Clean a raw WebGL renderer string into a displayable GPU name:
    // drop the ANGLE wrapper, API suffixes (Direct3D/OpenGL/Vulkan/Metal),
    // device-id hex in parentheses, and (R)/(TM) marks.
    function cleanRenderer(renderer) {
        if (!renderer) return null;
        var r = String(renderer).trim();
        var angle = r.match(/^ANGLE\s*\((.*)\)\s*$/i);
        if (angle) {
            var inner = angle[1];
            var comma = inner.indexOf(",");
            if (comma !== -1) inner = inner.slice(comma + 1);
            r = inner;
        }
        r = r
            .replace(/ANGLE\s+Metal\s+Renderer:\s*/i, "")
            .replace(/,\s*(?:D3D\d+|Direct3D[^,]*|OpenGL[^,]*|Vulkan[^,]*|Metal[^,]*|Unspecified Version|[^,]*\bdriver)$/i, "")
            .replace(/\s+(?:Direct3D\d*|OpenGL(?:\s+ES)?|Vulkan|Metal)\b.*$/i, "")
            .replace(/\s*\(0x[0-9a-f]+\)/gi, "")
            .replace(/\((?:R|TM)\)/gi, "")
            .replace(/^Mesa\s+/i, "")
            .replace(/\s*\((?:KBL|SKL|CFL|ICL|TGL|ADL|RPL|MTL)[^)]*\)\s*$/i, "")
            .replace(/\s+/g, " ")
            .trim();
        if (!r || /^(unknown|generic|swiftshader|llvmpipe)/i.test(r)) return null;
        // Generic-only names ("WebGL (ANGLE)", "ANGLE", "WebGL Renderer")
        // carry no device info; treat as undetermined so callers fall back.
        var generic = {
            webgl: 1, angle: 1, generic: 1, renderer: 1, opengl: 1,
            es: 1, version: 1, unspecified: 1, mesa: 1, swiftshader: 1,
            llvmpipe: 1, google: 1, inc: 1, unknown: 1, basic: 1,
            render: 1, driver: 1, software: 1, hardware: 1,
        };
        var tokens = r
            .toLowerCase()
            .replace(/[^a-z0-9]+/g, " ")
            .split(" ")
            .filter(Boolean);
        if (
            tokens.length &&
            tokens.every(function (t) {
                return generic[t] || /^\d+$/.test(t);
            })
        )
            return null;
        return r;
    }

    function gpuName() {
        return cleanRenderer(readRenderer());
    }

    // CPU display name without the core-count suffix (device manager lists
    // one entry per core). Null when nothing can be determined.
    function cpuName(lang, arch, model) {
        var parsed = parseRenderer(readRenderer());
        if (parsed) return lang === "zh" ? parsed.zh : parsed.en;
        if (model && String(model).trim() && !/^(unknown|generic)/i.test(String(model).trim()))
            return String(model).trim();
        var cores = (typeof navigator !== "undefined" && navigator.hardwareConcurrency) || 0;
        if (cores)
            return lang === "zh"
                ? "处理器" + (arch ? " (" + arch + ")" : "")
                : "Processor" + (arch ? " (" + arch + ")" : "");
        return null;
    }

    function formatGB(bytes) {
        if (!bytes || bytes <= 0) return null;
        var gb = bytes / 1073741824;
        return (gb >= 100 ? Math.round(gb) : gb.toFixed(1)) + " GB";
    }

    // performance.memory (Chrome family) -> MB figures, or null.
    function heapStats(mem) {
        var m =
            mem ||
            (typeof performance !== "undefined" ? performance.memory : null);
        if (!m || !m.usedJSHeapSize) return null;
        return {
            usedMB: m.usedJSHeapSize / 1048576,
            totalMB: (m.totalJSHeapSize || m.usedJSHeapSize) / 1048576,
            limitMB: (m.jsHeapSizeLimit || 0) / 1048576,
        };
    }

    function batteryText(level, charging) {
        var pct = Math.round(Math.max(0, Math.min(1, level)) * 100);
        return {
            pct: pct,
            text:
                "剩余电量 " +
                pct +
                "%（" +
                (charging ? "正在充电" : "使用电池") +
                "）",
            tray:
                "电源：" +
                pct +
                "% 剩余（" +
                (charging ? "正在充电" : "使用电池") +
                "）",
        };
    }

    function connectionLabel(conn, online) {
        if (online === false) return "已断开连接";
        if (!conn) return "已连接";
        var parts = [];
        if (conn.effectiveType)
            parts.push(String(conn.effectiveType).toUpperCase());
        if (conn.downlink) parts.push("下行约 " + conn.downlink + " Mbps");
        if (conn.rtt) parts.push("延迟约 " + conn.rtt + " ms");
        return parts.length ? "已连接（" + parts.join("，") + "）" : "已连接";
    }

    // Map measured main-thread lag / frame interval to a 0-100 CPU figure.
    // activity (0-1) reflects recent pointer/keyboard/window activity and
    // lifts the idle baseline to 1.5-5% so the graph is never a dead line;
    // lag uses a saturating curve so small jank is visible (5ms lag ~12%,
    // 30ms ~50%, 200ms stall ~83%) instead of rounding to 0.
    function cpuUsageFromLag(lagMs, frameMs, activity) {
        var act = Math.max(0, Math.min(1, activity || 0));
        var baseline = 1.5 + act * 3.5;
        var lag = Math.max(0, lagMs || 0);
        var lagPow = Math.pow(lag, 1.2);
        var lagPct = (90 * lagPow) / (lagPow + Math.pow(25, 1.2));
        var framePct =
            frameMs > 18 ? Math.min(70, (frameMs - 16.7) * 2.2) : 0;
        return Math.max(
            0,
            Math.min(100, baseline + Math.max(lagPct, framePct)),
        );
    }

    // Scale a raw JS heap figure (often >1 GB in a long-lived tab) down to
    // an XP-plausible page-file usage: a few hundred MB, growing slowly
    // with heap size and process count, capped relative to physical RAM.
    function pfUsageMB(heapUsedMB, totalMB, procCount) {
        var procs = Math.max(0, procCount || 0);
        var scaled =
            heapUsedMB && heapUsedMB > 0
                ? 140 + procs * 8 + Math.sqrt(heapUsedMB) * 6
                : 180 + procs * 12;
        var cap = totalMB && totalMB > 0 ? Math.max(256, totalMB * 0.35) : 512;
        return Math.min(scaled, cap, 640);
    }

    // cb(battery) now and on level/charging changes; resolves false when
    // the Battery API is unavailable (Safari/Firefox/desktop without one).
    function watchBattery(cb) {
        if (typeof navigator === "undefined" || !navigator.getBattery)
            return Promise.resolve(false);
        return navigator
            .getBattery()
            .then(function (battery) {
                var update = function () {
                    cb(battery);
                };
                battery.addEventListener("levelchange", update);
                battery.addEventListener("chargingchange", update);
                update();
                return true;
            })
            .catch(function () {
                return false;
            });
    }

    function storageQuotaGB() {
        if (
            typeof navigator === "undefined" ||
            !navigator.storage ||
            !navigator.storage.estimate
        )
            return Promise.resolve(null);
        return navigator.storage
            .estimate()
            .then(function (est) {
                return est && est.quota ? formatGB(est.quota) : null;
            })
            .catch(function () {
                return null;
            });
    }

    global.__rebornCpu = {
        parseRenderer: parseRenderer,
        label: label,
        readRenderer: readRenderer,
        cleanRenderer: cleanRenderer,
        gpuName: gpuName,
        cpuName: cpuName,
    };
    global.__rebornHw = {
        cleanRenderer: cleanRenderer,
        gpuName: gpuName,
        cpuName: cpuName,
        formatGB: formatGB,
        heapStats: heapStats,
        batteryText: batteryText,
        connectionLabel: connectionLabel,
        cpuUsageFromLag: cpuUsageFromLag,
        pfUsageMB: pfUsageMB,
        watchBattery: watchBattery,
        storageQuotaGB: storageQuotaGB,
    };
})(typeof window !== "undefined" ? window : globalThis);
