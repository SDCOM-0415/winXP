! function() {
    const t = "res/ui/minesweeper/minesweeper_sprites.png";
    registerApp({
        _template: null,
        setup: async function() {
            this._template = document.createElement("template"), this._template.innerHTML = '\n        <appcontentholder class="minesweeper-app">\n            <style>\n                .minesweeper-app {\n                    background-color: #C0C0C0;\n                    display: flex;\n                    flex-direction: column;\n                }\n                .minesweeper-app table {\n                    border-collapse: collapse;\n                }\n                .minesweeper-app td {\n                    padding: 0;\n                }\n                .minesweeper-app .game-container {\n                    padding: 5px;\n                }\n            </style>\n            <appnavigation>\n                <ul class="appmenus">\n                    <li id="gamemenu">Game\n                        <ul class="submenu">\n                            <li value="0">Beginner</li>\n                            <li value="1">Intermediate</li>\n                            <li value="2">Expert</li>\n                        </ul>\n                    </li>\n                </ul>\n            </appnavigation>\n            <div class="game-container"></div>\n        </appcontentholder>\n    '
        },
        start: function() {
            const i = this._template.content.firstElementChild.cloneNode(!0),
                s = wm.createNewWindow("minesweeper", i),
                e = wm._windows[s];
            wm.setNoResize(s), wm.setIcon(s, "mines.png"), wm.setCaption(s, "Minesweeper");
            const h = e.querySelector(".game-container"),
                n = e.querySelector("#gamemenu");
            let r;
            var o;
            (o = Math).seedrandom = function(t) {
                const i = new function(t) {
                    let i = 0,
                        s = 0,
                        e = [];
                    for (let t = 0; t < 256; t++) e[t] = t;
                    for (let i = 0; i < 256; i++) s = s + e[i] + t.charCodeAt(i % t.length) & 255, [e[i], e[s]] = [e[s], e[i]];
                    this.g = function(t) {
                        let h = 0;
                        for (; t--;) i = i + 1 & 255, s = s + e[i] & 255, [e[i], e[s]] = [e[s], e[i]], h = 256 * h + e[e[i] + e[s] & 255];
                        return h
                    }
                }(t = function(t, i) {
                    t += "";
                    let s = 0;
                    for (let e = 0; e < t.length; e++) i[255 & e] = (s ^= 19 * i[255 & e]) + t.charCodeAt(e) & 255;
                    return String.fromCharCode.apply(0, i)
                }(t, []));
                return o.random = function() {
                    let t = i.g(6),
                        s = 281474976710656,
                        e = 0;
                    for (; t < 4503599627370496;) t = 256 * (t + e), s *= 256, e = i.g(1);
                    for (; t >= 9007199254740992;) t /= 2, s /= 2, e >>>= 1;
                    return (t + e) / s
                }, t
            };
            class a {
                constructor() {
                    this.element = document.createElement("div"), this.element.style.cssText = `width: 13px; height: 23px; background-image: url('${t}'); background-repeat: no-repeat; background-position: 0px -32px;`
                }
                getElement() {
                    return this.element
                }
                setState(t) {
                    let i = 0;
                    "-" === t ? i = -130 : isNaN(t) || (i = 13 * -t), this.element.style.backgroundPosition = `${i}px -32px`
                }
            }
            class l {
                constructor(i, s) {
                    this.value = 0;
                    const e = document.createElement("div");
                    e.style.cssText = `width: 39px; height: 23px; background-image: url('${t}'); background-repeat: no-repeat; background-position: -46px -81px; padding: 1px; margin: auto;`;
                    const h = document.createElement("table");
                    h.cellSpacing = 0, h.cellPadding = 0;
                    const n = document.createElement("tr");
                    this.ssd_digits = [];
                    for (let t = 0; t < 3; t++) {
                        const t = new a;
                        this.ssd_digits.push(t);
                        const i = document.createElement("td");
                        i.appendChild(t.getElement()), n.appendChild(i)
                    }
                    h.appendChild(n), e.appendChild(h), i.appendChild(e), this.setValue(s)
                }
                setValue(t) {
                    this.value = Math.min(Math.max(t, -99), 999);
                    let i = Math.abs(this.value).toString();
                    this.value < 0 ? (i = i.padStart(2, "0"), this.ssd_digits[0].setState("-"), this.ssd_digits[1].setState(i[0]), this.ssd_digits[2].setState(i[1])) : (i = this.value.toString().padStart(3, "0"), this.ssd_digits[0].setState(i[0]), this.ssd_digits[1].setState(i[1]), this.ssd_digits[2].setState(i[2]))
                }
                increment() {
                    this.setValue(this.value + 1)
                }
                decrement() {
                    this.setValue(this.value - 1)
                }
            }
            class c {
                constructor(i, s) {
                    this.minesweeper = i, this.state = "", this.element = document.createElement("div"), this.element.style.cssText = `width: 26px; height: 26px; margin: auto; background-image: url('${t}'); background-repeat: no-repeat; cursor: url('/res/ui/cursors/link.png') 4 0, url('/res/ui/cursors/link.cur'), pointer;`, this.element.addEventListener("mousedown", t => {
                        t.stopPropagation(), this.setState("depressed_smile")
                    }), this.element.addEventListener("mouseup", () => {
                        "depressed_smile" === this.state && (this.setState("smile"), this.minesweeper.restart())
                    }), this.element.addEventListener("mouseout", () => {
                        "depressed_smile" === this.state && this.setState(this.minesweeper.isGameOver ? this.minesweeper.hasWon ? "sunglasses" : "dead" : "smile")
                    }), this.setState("smile"), s.appendChild(this.element)
                }
                setState(t) {
                    this.state = t;
                    const i = {
                        smile: "0px -55px",
                        depressed_smile: "-26px -55px",
                        scared: "-52px -55px",
                        dead: "-78px -55px",
                        sunglasses: "-104px -55px"
                    };
                    this.element.style.backgroundPosition = i[t] || i.smile
                }
            }
            class p {
                constructor(i) {
                    this.isMine = i, this.isRevealed = !1, this.state = "", this.mineCount = 0, this.element = document.createElement("td"), this.element.style.cssText = `width: 16px; height: 16px; background-image: url('${t}'); background-repeat: no-repeat;`, this.setState("covered")
                }
                getElement() {
                    return this.element
                }
                reveal(t) {
                    if (this.isRevealed) return !0;
                    if ("flag" === this.state) {
                        if (!t || this.isMine) return "flag";
                        this.setState("mine_x")
                    } else this.isMine ? this.setState(t ? "mine" : "mine_red") : this.setState("count_" + this.mineCount);
                    return this.isRevealed = !0, !this.isMine || "mine"
                }
                highlight() {
                    return !this.isRevealed && ("covered" === this.state ? this.setState("highlighted") : "question" === this.state && this.setState("question_highlighted"), !0)
                }
                unhighlight() {
                    if (this.isRevealed) return !1;
                    "highlighted" === this.state ? this.setState("covered") : "question_highlighted" === this.state && this.setState("question")
                }
                mark() {
                    return !this.isRevealed && ("covered" === this.state ? this.setState("flag") : "flag" === this.state ? this.setState("question") : "question" === this.state && this.setState("covered"), this.state)
                }
                setState(t) {
                    this.state = t;
                    const i = {
                        covered: "0px -16px",
                        flag: "-48px -16px",
                        question: "-96px -16px",
                        question_highlighted: "-112px -16px",
                        highlighted: "-16px -16px",
                        count_0: "-16px -16px",
                        count_1: "0px 0px",
                        count_2: "-16px 0px",
                        count_3: "-32px 0px",
                        count_4: "-48px 0px",
                        count_5: "-64px 0px",
                        count_6: "-80px 0px",
                        count_7: "-96px 0px",
                        count_8: "-112px 0px",
                        mine_red: "-80px -16px",
                        mine_x: "-64px -16px",
                        mine: "-32px -16px"
                    };
                    this.element.style.backgroundPosition = i[t] || i.covered
                }
            }
            class d {
                constructor(t, i, s, e, h) {
                    this.minesweeper = t, this.gridArea = i, this.width = s, this.height = e, this.face = h, this.tiles = [], this.tdToTileMap = new WeakMap, this.highlightedTiles = []
                }
                generate(t, i) {
                    Math.seedrandom(i || Math.random());
                    let s = Array(t).fill(!0).concat(Array(this.width * this.height - t).fill(!1));
                    for (let t = s.length - 1; t > 0; t--) {
                        const i = Math.floor(Math.random() * (t + 1));
                        [s[t], s[i]] = [s[i], s[t]]
                    }
                    this.tiles = Array.from({
                        length: this.width
                    }, () => []);
                    for (let t = 0; t < s.length; t++) {
                        const i = Math.floor(t / this.height),
                            e = t % this.height,
                            h = new p(s[t]);
                        this.tiles[i][e] = h, this.tdToTileMap.set(h.getElement(), {
                            tile: h,
                            x: i,
                            y: e
                        })
                    }
                    this.calculateNeighborMines(), this.print()
                }
                calculateNeighborMines() {
                    for (let t = 0; t < this.width; t++)
                        for (let i = 0; i < this.height; i++)
                            if (!this.tiles[t][i].isMine) {
                                let s = 0;
                                this.getSurroundingTiles(t, i).forEach(t => {
                                    t.isMine && s++
                                }), this.tiles[t][i].mineCount = s
                            }
                }
                print() {
                    const t = document.createElement("table");
                    t.cellSpacing = 0, t.cellPadding = 0;
                    for (let i = 0; i < this.height; i++) {
                        const s = document.createElement("tr");
                        for (let t = 0; t < this.width; t++) s.appendChild(this.tiles[t][i].getElement());
                        t.appendChild(s)
                    }
                    this.gridArea.innerHTML = "", this.gridArea.appendChild(t)
                }
                getSurroundingTiles(t, i) {
                    const s = [];
                    for (let e = -1; e <= 1; e++)
                        for (let h = -1; h <= 1; h++) {
                            if (0 === e && 0 === h) continue;
                            const n = t + e,
                                r = i + h;
                            n >= 0 && n < this.width && r >= 0 && r < this.height && s.push(this.tiles[n][r])
                        }
                    return s
                }
                revealArea(t, i, s = !1) {
                    const e = this.tiles[t][i];
                    if (!e.isRevealed && "flag" !== e.state) {
                        if (s && e.isMine) {
                            let t = !1;
                            for (let i = 0; i < this.width * this.height; i++) {
                                const s = Math.floor(i / this.height),
                                    h = i % this.height;
                                if (!this.tiles[s][h].isMine) {
                                    this.tiles[s][h].isMine = !0, e.isMine = !1, this.calculateNeighborMines(), t = !0;
                                    break
                                }
                            }
                            if (!t) return
                        }
                        if ("mine" === e.reveal(!1)) return this.revealGrid(e), void this.minesweeper.gameOver();
                        0 === e.mineCount && this.getSurroundingTiles(t, i).forEach(t => {
                            const i = this.getCoordsForTile(t);
                            i && this.revealArea(i.x, i.y)
                        }), this.minesweeper.checkWin()
                    }
                }
                revealGrid(t) {
                    this.tiles.flat().forEach(i => {
                        i !== t && i.reveal(!0)
                    })
                }
                getCoordsForTile(t) {
                    for (let i = 0; i < this.width; i++)
                        for (let s = 0; s < this.height; s++)
                            if (this.tiles[i][s] === t) return {
                                x: i,
                                y: s
                            };
                    return null
                }
            }
            return r = new class {
                constructor(t, i, s, e) {
                    this.playArea = t, this.mouse = {
                        left: !1,
                        right: !1
                    }, this.isGameOver = !1, this.hasWon = !1, this.isFirstClick = !0, this.timerInterval = null, this.newGame(i, s, e)
                }
                newGame(t, i, s) {
                    this.width = t, this.height = i, this.numMines = s, this.isGameOver = !1, this.hasWon = !1, this.isFirstClick = !0, this.timerInterval && clearInterval(this.timerInterval), this.playArea.innerHTML = "", this.buildFrame(), this.face = new c(this, this.headerFaceTd), this.mineCounter = new l(this.headerMineCountTd, s), this.timer = new l(this.headerTimerTd, 0), this.grid = new d(this, this.gridArea, t, i, this.face), this.grid.generate(s), this.attachListeners()
                }
                restart() {
                    this.newGame(this.width, this.height, this.numMines)
                }
                startTimer() {
                    this.timerInterval && clearInterval(this.timerInterval);
                    let t = 0;
                    this.timer.setValue(t), this.timerInterval = setInterval(() => {
                        this.isGameOver ? clearInterval(this.timerInterval) : (t++, this.timer.setValue(t))
                    }, 1e3)
                }
                buildFrame() {
                    const t = 16 * this.width + 24,
                        i = 16 * this.height + 68;
                    wm.setSize(s, t, i + 22), this.playArea.innerHTML = '\n                        <div style="display: flex; justify-content: center; align-items: center; width: 100%; height: 100%;">\n                            <table cellpadding="0" cellspacing="0" style="border-collapse: separate; border-spacing: 0; border: 2px inset #7B7B7B;">\n                                <tbody style="background: #C0C0C0;">\n                                    <tr>\n                                        <td style="border: 2px solid; border-color: #fff #7B7B7B #7B7B7B #fff; padding: 4px;">\n                                            <table style="width: 100%; border-collapse: separate; border-spacing: 0;">\n                                                <tr>\n                                                    <td class="header-mine-count" style="width: 41px;"></td>\n                                                    <td class="header-face" style="text-align: center;"></td>\n                                                    <td class="header-timer" style="width: 41px;"></td>\n                                                </tr>\n                                            </table>\n                                        </td>\n                                    </tr>\n                                    <tr>\n                                        <td style="border: 2px solid; border-color: #7B7B7B #fff #fff #7B7B7B;" class="grid-area"></td>\n                                    </tr>\n                                </tbody>\n                            </table>\n                        </div>\n                    ', this.gameTable = this.playArea.querySelector("table"), this.headerMineCountTd = this.gameTable.querySelector(".header-mine-count"), this.headerFaceTd = this.gameTable.querySelector(".header-face"), this.headerTimerTd = this.gameTable.querySelector(".header-timer"), this.gridArea = this.gameTable.querySelector(".grid-area")
                }
                attachListeners() {
                    this.gridArea.addEventListener("mousedown", t => {
                        if (this.isGameOver) return;
                        0 === t.button && (this.mouse.left = !0), 2 === t.button && (this.mouse.right = !0), this.face.setState("scared");
                        const i = this.grid.tdToTileMap.get(t.target);
                        if (!i) return;
                        const {
                            tile: s
                        } = i;
                        if (this.mouse.right && !this.mouse.left) {
                            const t = s.mark();
                            "flag" === t ? this.mineCounter.decrement() : "question" === t && this.mineCounter.increment()
                        }
                        if (this.mouse.left) {
                            const t = [s];
                            this.mouse.right && this.getChordTiles(s).forEach(i => t.push(i)), this.grid.highlightedTiles = t.filter(t => t.highlight())
                        }
                    }), e.addEventListener("mouseup", t => {
                        if (this.isGameOver) return this.mouse.left = !1, void(this.mouse.right = !1);
                        "scared" === this.face.state && this.face.setState("smile");
                        const i = this.grid.tdToTileMap.get(t.target);
                        if (this.mouse.left && i) {
                            const {
                                tile: t,
                                x: s,
                                y: e
                            } = i;
                            this.isFirstClick ? (this.startTimer(), this.isFirstClick = !1, this.grid.revealArea(s, e, !0)) : this.mouse.right ? this.handleChord(t) : this.grid.revealArea(s, e)
                        }
                        this.grid.highlightedTiles.forEach(t => t.unhighlight()), this.grid.highlightedTiles = [], 0 === t.button && (this.mouse.left = !1), 2 === t.button && (this.mouse.right = !1)
                    }), this.gridArea.addEventListener("contextmenu", t => t.preventDefault()), this.gridArea.addEventListener("mouseleave", () => {
                        this.grid.highlightedTiles.forEach(t => t.unhighlight()), this.grid.highlightedTiles = []
                    })
                }
                handleChord(t) {
                    if (!t.isRevealed || 0 === t.mineCount) return;
                    const i = this.grid.getSurroundingTiles(this.grid.getCoordsForTile(t).x, this.grid.getCoordsForTile(t).y);
                    i.filter(t => "flag" === t.state).length === t.mineCount && i.forEach(t => {
                        const i = this.grid.getCoordsForTile(t);
                        i && this.grid.revealArea(i.x, i.y)
                    })
                }
                getChordTiles(t) {
                    const i = this.grid.getCoordsForTile(t);
                    return i ? this.grid.getSurroundingTiles(i.x, i.y) : []
                }
                gameOver() {
                    this.isGameOver = !0, this.hasWon = !1, this.face.setState("dead"), clearInterval(this.timerInterval)
                }
                checkWin() {
                    this.isGameOver || this.grid.tiles.flat().filter(t => t.isRevealed).length === this.width * this.height - this.numMines && (this.isGameOver = !0, this.hasWon = !0, this.face.setState("sunglasses"), clearInterval(this.timerInterval), this.mineCounter.setValue(0), this.grid.tiles.flat().forEach(t => {
                        t.isMine && "flag" !== t.state && t.mark()
                    }))
                }
            }(h, 9, 9, 10), n.addEventListener("click", () => n.querySelector("ul").classList.toggle("open")), n.querySelectorAll("li").forEach(t => {
                t.addEventListener("click", function() {
                    const t = parseInt(this.value);
                    0 === t && r.newGame(9, 9, 10), 1 === t && r.newGame(16, 16, 40), 2 === t && r.newGame(30, 16, 99)
                })
            }), e.addEventListener("wm:windowClosed", () => {
                r && r.timerInterval && clearInterval(r.timerInterval)
            }, {
                once: !0
            }), s
        }
    })
}();