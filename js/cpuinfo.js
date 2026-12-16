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

    global.__rebornCpu = { parseRenderer: parseRenderer, label: label };
})(typeof window !== "undefined" ? window : globalThis);
