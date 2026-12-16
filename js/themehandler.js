! function() {
    let e = document.getElementsByTagName("body")[0],
        l = !0,
        t = null;
    const a = {
            luna: {
                name: "Windows XP style",
                cssFolder: "luna",
                schemes: {
                    blue: "Default (blue)",
                    homestead: "Olive Green",
                    metallic: "Silver"
                }
            },
            royale: {
                name: "Royale",
                cssFolder: "luna",
                schemes: {
                    royale: "Royale",
                    noir: "Noir"
                }
            },
            zune: {
                name: "Zune style",
                cssFolder: "luna",
                schemes: {
                    zune: "Zune"
                }
            },
            watercolor: {
                name: "Watercolor",
                cssFolder: "watercolor",
                schemes: {
                    watercolor: "Watercolor"
                }
            },
            classic: {
                name: "Windows Classic style",
                cssFolder: "classic",
                schemes: {
                    winclassic: "Windows Classic",
                    winstandard: "Windows Standard",
                    brick: "Brick",
                    desert: "Desert",
                    eggplant: "Eggplant",
                    highcontr1: "High Contrast #1",
                    highcontr2: "High Contrast #2",
                    highcontrblack: "High Contrast Black",
                    highcontrwhite: "High Contrast White",
                    hotdog: "Hot Dog Stand",
                    lilac: "Lilac",
                    maple: "Maple",
                    marine: "Marine (High Color)",
                    plum: "Plum (High Color)",
                    pumpkin: "Pumpkin",
                    rainyday: "Rainy Day",
                    redwhiteblue: "Red, White, and Blue (VGA)",
                    rose: "Rose",
                    slate: "Slate",
                    spruce: "Spruce",
                    storm: "Storm (VGA)",
                    teal: "Teal (VGA)",
                    wheat: "Wheat",
                    lunaFallback: "Luna Fallback (Classic)"
                }
            }
        },
        o = [
            ["None", "no", null],
            ["Ascent", "jpg", "stock-wallpapers/Ascent.jpg"],
            ["Autumn", "jpg", "stock-wallpapers/Autumn.jpg"],
            ["Azul", "jpg", "stock-wallpapers/Azul.jpg"],
            ["Bliss", "jpg", "stock-wallpapers/Bliss.jpg"],
            ["Blue Lace 16", "bmp", "tiled-wallpapers/BlueLace16.bmp"],
            ["Coffee Bean", "bmp", "tiled-wallpapers/CoffeeBean.bmp"],
            ["Crystal", "jpg", "stock-wallpapers/Crystal.jpg"],
            ["Energy Bliss", "jpg", "stock-wallpapers/Energy_bliss.jpg"],
            ["FeatherTexture", "bmp", "tiled-wallpapers/FeatherTexture.bmp"],
            ["Follow", "jpg", "stock-wallpapers/Follow.jpg"],
            ["Friend", "jpg", "stock-wallpapers/Friend.jpg"],
            ["Gone Fishing", "bmp", "tiled-wallpapers/GoneFishing.bmp"],
            ["Greenstone", "bmp", "tiled-wallpapers/Greenstone.bmp"],
            ["Home", "jpg", "stock-wallpapers/Home.jpg"],
            ["Moon flower", "jpg", "stock-wallpapers/Moon_flower.jpg"],
            ["Peace", "jpg", "stock-wallpapers/Peace.jpg"],
            ["Power", "jpg", "stock-wallpapers/Power.jpg"],
            ["Prairie Wind", "bmp", "tiled-wallpapers/PrairieWind.bmp"],
            ["Purple flower", "jpg", "stock-wallpapers/Purple_flower.jpg"],
            ["Radiance", "jpg", "stock-wallpapers/Radiance.jpg"],
            ["Red moon desert", "jpg", "stock-wallpapers/Red_moon_desert.jpg"],
            ["Rhododendron", "bmp", "tiled-wallpapers/Rhododendron.bmp"],
            ["Ripple", "jpg", "stock-wallpapers/Ripple.jpg"],
            ["River Sumida", "bmp", "tiled-wallpapers/RiverSumida.bmp"],
            ["Santa Fe Stucco", "bmp", "tiled-wallpapers/SantaFeStucco.bmp"],
            ["Soap Bubbles", "bmp", "tiled-wallpapers/SoapBubbles.bmp"],
            ["Stonehenge", "jpg", "stock-wallpapers/Stonehenge.jpg"],
            ["Tulips", "jpg", "stock-wallpapers/Tulips.jpg"],
            ["Vortec space", "jpg", "stock-wallpapers/Vortec_space.jpg"],
            ["Wind", "jpg", "stock-wallpapers/Wind.jpg"],
            ["Windows XP", "jpg", "stock-wallpapers/Windows_XP_Professional.jpg"],
            ["Zapotec", "bmp", "tiled-wallpapers/Zapotec.bmp"]
        ];
    window.themehandler = {
        _isApplyingFullTheme: !1,
        _currentThemeCSSDesktopColor: null,
        getThemesData: function() {
            return a
        },
        getTheme: function() {
            const e = `user_${shell._currentUser}`;
            return [localStorage.getItem(`${e}.userTheme`) || "luna", localStorage.getItem(`${e}.userStyle`) || "blue"]
        },
        getWallpapers: function() {
            return o
        },
        storeAppliedThemeFilePath: function(e) {
            if (!shell._currentUser) return;
            const l = `user_${shell._currentUser}`;
            e ? localStorage.setItem(`${l}.appliedThemeFile`, e) : localStorage.removeItem(`${l}.appliedThemeFile`)
        },
        changeTheme: async function(t = null, o = null) {
            document.body.style.cursor = "url('res/ui/cursors/background.png') 0 0, url('res/ui/cursors/background.cur'), progress";
            let s = t,
                r = o;
            if (!l && "classic" !== s) return void dialogHandler.spawnDialog({
                icon: "error",
                text: "The theme could not be loaded because the theme service is not running.",
                title: "Error Loading Theme"
            });
            const n = a[s];
            if (!n) return void dialogHandler.spawnDialog({
                icon: "error",
                text: `Theme '${s}' is not defined in themesData.`,
                title: "UX Theme Error"
            });
            r && n.schemes[r] || (r = "classic" === s ? "winstandard" : "luna" === s && n.schemes.blue ? "blue" : "royale" === s && n.schemes.royale ? "royale" : "zune" === s && n.schemes.zune ? "zune" : "watercolor" === s && n.schemes.watercolor ? "watercolor" : Object.keys(n.schemes)[0]), document.querySelectorAll(".theme").forEach(e => e.remove()), e.classList.remove(...e.classList);
            const p = n.cssFolder;
            let c = [`css/${p}/controls.css?v=3.2.7`, `css/${p}/modules.css?v=3.2.7`];
            if (r && n.schemes[r]) {
                const e = `css/${p}/${r}.css?v=3.2.7`;
                c.includes(e) || c.push(e)
            }
            this._currentThemeCSSDesktopColor = null;
            for (const e of c) {
                if (!e || e.endsWith("null.css") || e.endsWith("undefined.css")) continue;
                const l = document.createElement("link");
                if (l.classList.add("theme"), l.rel = "stylesheet", l.href = e, e === `css/${p}/${r}.css?v=3.2.7`) try {
                    const l = await fetch(e);
                    if (l.ok) {
                        const e = (await l.text()).match(/--desktop\s*:\s*([^;\}]+)/);
                        e && e[1] && (this._currentThemeCSSDesktopColor = e[1].trim())
                    }
                } catch (e) {}
                document.head.appendChild(l)
            }
            if (e.classList.add(s), r && e.classList.add(r), shell._currentUser) {
                const e = `user_${shell._currentUser}`;
                localStorage.setItem(`${e}.userTheme`, s), localStorage.setItem(`${e}.userStyle`, r), this._isApplyingFullTheme || this.storeAppliedThemeFilePath(null), window.shell.setupStartMenu(shell._currentUser)
            } {
                let e = document.head.appendChild(document.createElement("link"));
                e.classList.add("theme"), e.rel = "stylesheet", e.href = "css/pixeltype.css?v=3.2.7"
            }
            if ("classic" === s) return await this.changeWallpaper("none", "stretch", this._currentThemeCSSDesktopColor), shell._currentUser && localStorage.setItem(`user_${shell._currentUser}.desktopBgColor`, this._currentThemeCSSDesktopColor), void(document.body.style.cursor = "");
            if (!this._isApplyingFullTheme) {
                const e = `user_${shell._currentUser}`,
                    l = localStorage.getItem(`${e}.userWallpaper`),
                    t = localStorage.getItem(`${e}.userWallpaperMode`),
                    a = localStorage.getItem(`${e}.desktopBgColor`);
                let o;
                "none" === l || null === l ? o = a || this._currentThemeCSSDesktopColor || getComputedStyle(document.documentElement).getPropertyValue("--desktop").trim() : (o = this._currentThemeCSSDesktopColor || getComputedStyle(document.documentElement).getPropertyValue("--desktop").trim(), "center" === t && a && (o = a)), await this.changeWallpaper(l, t, o)
            }
            document.body.style.cursor = ""
        },
        changeWallpaper: async function(e, l, t = null) {
            if (!shell._currentUser || !window.wm._desktop) return;
            const a = `user_${shell._currentUser}`,
                o = window.wm._desktop;
            let s;
            if ("none" === e || null === e ? s = t || localStorage.getItem(`${a}.desktopBgColor`) || this._currentThemeCSSDesktopColor || getComputedStyle(document.documentElement).getPropertyValue("--desktop").trim() : (s = t || this._currentThemeCSSDesktopColor || getComputedStyle(document.documentElement).getPropertyValue("--desktop").trim(), "center" === l && localStorage.getItem(`${a}.desktopBgColor`) && (s = localStorage.getItem(`${a}.desktopBgColor`))), o._currentWallpaperObjectURL && (URL.revokeObjectURL(o._currentWallpaperObjectURL), delete o._currentWallpaperObjectURL), o.style.backgroundImage = "none", !e || "null" === e || "none" === e) return o.style.backgroundColor = s, o.style.backgroundSize = "auto", o.style.backgroundRepeat = "no-repeat", o.style.backgroundPosition = "center center", localStorage.setItem(`${a}.userWallpaper`, "none"), localStorage.setItem(`${a}.userWallpaperMode`, l || "stretch"), t && localStorage.setItem(`${a}.desktopBgColor`, t), void(this._isApplyingFullTheme || this.storeAppliedThemeFilePath(null));
            let r = "transparent",
                n = !1;
            if (e.startsWith("C:/") || e.startsWith("D:/") || e.startsWith("E:/")) try {
                const l = await dm.open(e);
                if (!(l && "file" === l.type && l.content instanceof Blob && l.content.type.startsWith("image/"))) throw new Error("Invalid VFS node or not an image."); {
                    const t = URL.createObjectURL(l.content);
                    o._currentWallpaperObjectURL = t, o.style.backgroundImage = `url("${t}")`, localStorage.setItem(`${a}.userWallpaper`, e), localStorage.setItem(`${a}.customWallpaperPath`, e), n = !0
                }
            } catch (e) {
                localStorage.removeItem(`${a}.userWallpaper`), localStorage.removeItem(`${a}.customWallpaperPath`), o.style.backgroundColor = s, localStorage.setItem(`${a}.userWallpaper`, "none")
            } else o.style.backgroundImage = `url("./res/background/${e}")`, localStorage.setItem(`${a}.userWallpaper`, e), localStorage.removeItem(`${a}.customWallpaperPath`), n = !0;
            if (n) {
                let e = "no-repeat",
                    t = "center center",
                    a = "100% 100%";
                switch (l) {
                    case "tile":
                        e = "repeat", t = "top left", a = "auto";
                        break;
                    case "center":
                        a = "auto", r = s;
                        break;
                    default:
                        l = "stretch"
                }
                o.style.backgroundRepeat = e, o.style.backgroundPosition = t, o.style.backgroundSize = a
            }
            o.style.backgroundColor = r, o.setAttribute("wpmode", l), localStorage.setItem(`${a}.userWallpaperMode`, l), !t || "none" !== e && null !== e && "center" !== l || localStorage.setItem(`${a}.desktopBgColor`, t), this._isApplyingFullTheme || this.storeAppliedThemeFilePath(null)
        },
        evalThemeFileAction: async function(e, l) {
            if ("string" != typeof e) return;
            let t, a;
            this._isApplyingFullTheme = !0;
            try {
                const l = e.match(/themehandler\.changeTheme\s*\(\s*['"]([^'"]+)['"]\s*(?:,\s*['"]([^'"]+)['"])?\s*\)/),
                    o = e.match(/themehandler\.changeWallpaper\s*\(\s*['"]([^'"]+)['"]\s*,\s*['"]([^'"]+)['"](?:,\s*['"]([^'"]*)['"])?\s*\)/);
                if (l && (t = l[1], a = l[2] || null, await this.changeTheme(t, a)), o) {
                    const e = o[1],
                        l = o[2];
                    let t = o[3] || null;
                    "none" !== e && null !== e || t || (t = this._currentThemeCSSDesktopColor), await this.changeWallpaper(e, l, t)
                } else e.includes("themehandler.changeWallpaper();") && await this.changeWallpaper("none", "tile", this._currentThemeCSSDesktopColor)
            } catch (e) {} finally {
                this._isApplyingFullTheme = !1
            }
            return l && this.storeAppliedThemeFilePath(l), {
                themeKey: t,
                schemeKey: a
            }
        },
        unload: async function() {
            t = this.getTheme(), await this.changeTheme("classic", "lunaFallback"), l = !1
        },
        reload: async function() {
            l || (l = !0, await this.changeTheme(t[0], t[1]))
        }
    }, "undefined" != typeof dm && dm.addEventListener && dm.addEventListener("fileChanged", async e => {
        if (!shell || !shell._currentUser || !window.themehandler) return;
        const l = `user_${shell._currentUser}`,
            t = localStorage.getItem(`${l}.userWallpaper`);
        if (t && (t.startsWith("C:/") || t.startsWith("D:/") || t.startsWith("E:/"))) {
            let a = !1;
            if ("delete_permanent" !== e.detail.type && "recycle" !== e.detail.type || e.detail.path !== t ? "rename" === e.detail.type && e.detail.oldPath === t && (a = !0) : a = !0, a) {
                const e = localStorage.getItem(`${l}.desktopBgColor`),
                    t = window.themehandler._currentThemeCSSDesktopColor,
                    a = getComputedStyle(document.documentElement).getPropertyValue("--desktop").trim(),
                    o = e || t || a;
                await window.themehandler.changeWallpaper("none", localStorage.getItem(`${l}.userWallpaperMode`) || "stretch", o), localStorage.removeItem(`${l}.customWallpaperPath`)
            }
        }
    })
}();